"""Premier plaqueur principal par course, effets croisés plaqueur et porteur."""
from collections import Counter, defaultdict
from datetime import datetime
import csv
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.special import expit
from scipy.optimize import minimize
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from profils import joueur
from markov import intervalle


def apparier(actions,audit):
    actions = list(actions)
    courses = defaultdict(list)
    def cle(a):
        x,y = int(a['x_coord']),int(a['y_coord'])
        if a['action']=='2':
            x,y = 100-x,68-y
        return a['period'],a['sequence_id'],a['SetNum'],a['PlayNum'],x,y
    for a in actions:
        if a['action']=='1':
            courses[cle(a)].append(a)
    utilises = set()
    for a in actions:
        if a['action']=='12':
            audit['code12_ignore'] += 1
        if a['action']!='2':
            continue
        audit['code2'] += 1
        if a['qualifier3']=='441':
            audit['assistance'] += 1
            continue
        k = cle(a)
        candidats = [c for c in courses[k] if c['team_id']!=a['team_id']]
        if len(candidats)!=1:
            audit['ambigu' if candidats else 'sans_course'] += 1
            continue
        if k in utilises:
            audit['secondaire'] += 1
            continue
        utilises.add(k)
        yield candidats[0],a


def lire(dossier,audit):
    vus = set()
    for path in sorted(dossier.glob('*.xml')):
        r = ET.parse(path)
        date = datetime.strptime(r.find('.//FixData/Data').get('FxDate'),'%d/%m/%Y')
        saison = date.year-(date.month<7)
        fx = r.find('.//ActionRow').get('FXID')
        if fx in vus or saison not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        effectif = {e.get('PLID'):e.attrib for e in r.iter('Player')}
        for c,a in apparier((e.attrib for e in r.iter('ActionRow')),audit):
            x,y = int(c['x_coord']),int(c['y_coord'])
            if (c['period'] not in ('1','2') or not (0<=x<=100 and 0<=y<=68)
                or not all(joueur(e,effectif) and 1<=int(effectif[e['PLID']]['PosID'])<=15 for e in (c,a))):
                audit['hors_perimetre'] += 1
                continue
            def nom(e):
                p = effectif[e['PLID']]
                return ' '.join((p['PLFORN']+' '+p['PLSURN']).split())
            v = dict(zone=str(x//10),bord=str(min(y,68-y)//5),periode=c['period'],
                     attaque=c['team_id'],defense=a['team_id'],rang=str(min(5,int(c['PlayNum']))),
                     poste_p=effectif[c['PLID']]['PosID'],poste_d=effectif[a['PLID']]['PosID'],
                     course=c['ActionType'],score=int(c['score_advantage'])/7)
            yield dict(an=saison,match=fx,x=x,y=y,porteur=c['PLID'],plaqueur=a['PLID'],
                       nom_p=nom(c),nom_d=nom(a),contexte=v,resultat=a['Actionresult'],
                       chrono_c=c['MatchTime'],chrono_d=a['MatchTime'],
                       phase=(c['sequence_id'],c['SetNum'],c['PlayNum']))


def ajuster(rows,penalite=10):
    tr = np.array([r['an']==2017 for r in rows])
    te = ~tr
    y = np.array([float(r['resultat']=='161') for r in rows])
    vec = DictVectorizer()
    vec.fit(r['contexte'] for r in rows if r['an']==2017)
    X = vec.transform(r['contexte'] for r in rows)
    m = LogisticRegression(C=.25,max_iter=2000,tol=1e-8).fit(X[tr],y[tr])
    if m.n_iter_.max()>=2000:
        raise RuntimeError('Contexte non convergé')
    base = m.decision_function(X)
    bilan = dict(train=int(tr.sum()),test=int(te.sum()),rates_train=int(y[tr].sum()),
                 rates_test=int(y[te].sum()))
    preds = {'contexte':expit(base)}
    roles = ('plaqueur','porteur')
    for groupe in (roles[:1],roles[1:],roles):
        vect = DictVectorizer()
        donnees = [{k:r[k] for k in groupe} for r in rows]
        vect.fit(d for d,t in zip(donnees,tr) if t)
        Z = vect.transform(donnees)
        A = Z[tr]
        def objectif(b):
            z = base[tr]+A@b
            return ((np.logaddexp(0,z)-y[tr]*z).sum()+penalite*(b@b)/2,
                    A.T@(expit(z)-y[tr])+penalite*b)
        opt = minimize(objectif,np.zeros(A.shape[1]),jac=True,method='L-BFGS-B',
                       options={'ftol':1e-12,'maxiter':500})
        if not opt.success:
            raise RuntimeError(opt.message)
        preds['_'.join(groupe)] = expit(base+Z@opt.x)
    effets = dict(zip(vect.get_feature_names_out(),opt.x))
    erreurs = {nom:(p[te]-y[te])**2 for nom,p in preds.items()}
    bilan['brier'] = {k:v.mean() for k,v in erreurs.items()}
    for nom in ('contexte','plaqueur','porteur'):
        d = erreurs[nom]-erreurs['plaqueur_porteur']
        bilan['gain_sur_'+nom] = dict(gain=d.mean(),**{
            k:intervalle(d,[r[k] for r in rows if r['an']==2018])
            for k in ('match','plaqueur','porteur')})
    # Les seuils de difficulté proviennent de la seule saison d'apprentissage.
    seuils = np.quantile(base[tr],[.2,.4,.6,.8])
    classes = np.searchsorted(seuils,base)
    bilan['difficulte'] = []
    for niveau in range(5):
        ix = te & (classes==niveau)
        bilan['difficulte'].append(dict(n=int(ix.sum()),prevu=expit(base[ix]).mean(),
                                        observe=y[ix].mean(),manques=int(y[ix].sum())))
    profils = []
    for role,nom,signe in [('plaqueur','nom_d',-1),('porteur','nom_p',1)]:
        groupes = defaultdict(list)
        for i,r in enumerate(rows):
            if tr[i]:
                groupes[r[role]].append(i)
        for ident,idx in sorted(groupes.items()):
            if len(idx)<30:
                continue
            effet = effets[role+'='+ident]
            profils.append(dict(role=role,id=ident,nom=rows[idx[0]][nom],duels=len(idx),
                manques=int(y[idx].sum()),attendus_contexte=round(expit(base[idx]).sum(),2),
                effet_favorable_logit=round(signe*effet,4)))
    return bilan,profils


def analyser(rows,audit,dest):
    strict = [r for r in rows if r['resultat'] in ('153','161')]
    bilan = dict(audit=audit,resultats=Counter(r['resultat'] for r in rows))
    bilan['strict'],profils = ajuster(strict)
    bilan['tous_codes'] = ajuster(rows)[0]
    dest.mkdir(exist_ok=True,parents=True)
    (dest/'duels.json').write_text(json.dumps(bilan,indent=2,allow_nan=False)+'\n')
    with (dest/'duels.csv').open('w',newline='',encoding='utf-8') as f:
        w = csv.DictWriter(f,fieldnames=profils[0].keys(),lineterminator='\n')
        w.writeheader()
        w.writerows(profils)


if __name__=='__main__':
    audit = Counter()
    analyser(list(lire(Path(sys.argv[1]),audit)),audit,Path(sys.argv[2]))
