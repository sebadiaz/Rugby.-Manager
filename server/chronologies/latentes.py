"""Recherche exploratoire de tendances individuelles persistantes, hors moteur."""
import csv
from collections import defaultdict, Counter
from datetime import datetime
import sys
from pathlib import Path
import xml.etree.ElementTree as ET

import numpy as np
from scipy.special import expit
from scipy.stats import spearmanr
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from profils import joueur, sortie

def evenements(dossier, preparer=None):
    vus = set()
    for path in sorted(dossier.glob('*.xml')):
        r = ET.parse(path)
        f = r.find('.//FixData/Data').attrib
        date = datetime.strptime(f['FxDate'],'%d/%m/%Y')
        saison = date.year - (date.month < 7)
        effectif = {p.get('PLID'):p.attrib for p in r.iter('Player')}
        actions = [e.attrib for e in r.iter('ActionRow')]
        fx = actions[0]['FXID']
        if fx in vus or saison not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        complement = preparer(date,fx,effectif,actions) if preparer else None
        for i,a in enumerate(actions):
            if a['period'] not in ('1','2') or a['action'] not in ('1','2','3','4','23'):
                continue
            x,y = int(a['x_coord']),int(a['y_coord'])
            if not (0<=x<=100 and 0<=y<=68):
                continue
            j = sortie(actions,i) if a['action']=='23' else i
            if j is None:
                continue
            cle = joueur(actions[j],effectif)
            if not cle:
                continue
            ident,poste = cle.split('-')
            if not 1<=int(poste)<=15:
                continue
            minute, sec = divmod(int(a['MatchTime']),100)
            if sec>=60:
                continue
            club = a['team_id']
            adv = f['FxATID'] if club==f['FxHTID'] else f['FxHTID']
            v = dict(poste=poste,club=club,adversaire=adv,periode=a['period'],
                     temps=(minute+sec/60)/80, x=x/50, largeur=min(y,68-y)/34,
                     bande=str(x//10), domicile=int(club==f['FxHTID']))
            code,typ,res = a['action'],a['ActionType'],a['Actionresult']
            cibles = {}
            if code=='23' and poste=='9':
                cibles['9_pied'] = actions[j]['action']=='4'
                cibles['9_course'] = actions[j]['action']=='1'
            elif code=='1':
                cibles['pick_go'] = typ=='102'
                cibles['soutien'] = typ=='106'
                cibles['offload'] = res=='122'
                cibles['erreur_course'] = res=='119'
                if a['qualifier3'] in ('109','110','111'):
                    cibles['gain_ligne'] = a['qualifier3']=='109'
            elif code=='2':
                cibles['couverture'] = typ=='143'
                cibles['assistance'] = a['qualifier3']=='441'
                cibles['dominant'] = a['qualifier4']=='473'
            elif code=='3' and typ!='151':
                cibles['incomplete'] = typ=='174'
            elif code=='4' and a['qualifier3'] in ('185','186'):
                cibles['box'] = typ=='346'
                cibles['occupation'] = typ=='190'
                cibles['rasant'] = typ=='191'
            if cibles:
                ajout = complement(i,ident,club) if complement else {}
                yield saison,fx,ident,club,v,typ,cibles,ajout,a['ID']


def lignes(dossier, preparer=None):
    for saison,fx,ident,club,v,typ,cibles,ajout,_ in evenements(dossier,preparer):
        if ajout:
            v = dict(v)
            for k,valeur in ajout.items():
                if valeur is None:
                    v[k+'_absent'] = 1
                else:
                    v[k] = valeur
        for nom,cible in cibles.items():
            contexte = v
            if nom in ('offload','erreur_course','gain_ligne','assistance','dominant'):
                contexte = dict(v,type_geste=typ)
            yield nom,(saison,fx,ident,club,contexte,int(cible))


def ajuster(train,test):
    enc = DictVectorizer()
    X = enc.fit_transform(r[4] for r in train)
    y = np.array([r[5] for r in train])
    m = LogisticRegression(C=.25,max_iter=1500,tol=1e-7).fit(X,y)
    logits = m.decision_function(X)
    p = expit(logits)
    # Approximation locale du modèle logit avec intercept individuel gaussien.
    ids,inv = np.unique([r[2] for r in train],return_inverse=True)
    u = np.bincount(inv,weights=y-p)
    info = np.bincount(inv,weights=p*(1-p))
    variance = max(0.,float(np.sum(u*u-info)/np.sum(info*info)))
    effets = dict(zip(ids,variance*u/(1+variance*info)))
    xi = enc.transform(r[4] for r in test)
    base = m.decision_function(xi)
    corr = np.array([effets.get(r[2],0.) for r in test])
    return expit(base),expit(base+corr),variance,effets


def intervalle(delta, groupes, rng):
    _,index = np.unique(groupes,return_inverse=True)
    n = np.bincount(index)
    d = np.bincount(index,weights=delta)
    valeurs = []
    for _ in range(40):
        tirages = rng.integers(len(n),size=(500,len(n)))
        valeurs.extend(d[tirages].sum(axis=1)/n[tirages].sum(axis=1))
    return np.quantile(valeurs,[.025,.975,.025/14,1-.025/14])


def mesurer(nom,rows,axes):
    train = [r for r in rows if r[0]==2017]
    test = [r for r in rows if r[0]==2018]
    p,q,var,effets = ajuster(train,test)
    y = np.array([r[5] for r in test])
    joueurs = np.array([r[2] for r in test])
    commun = np.isin(joueurs,list(effets))
    delta = (p-y)**2-(q-y)**2
    if nom in ('gain_ligne','offload','soutien'):
        _,_,_,effets2 = ajuster(test,train)
        c1 = Counter(r[2] for r in train)
        c2 = Counter(joueurs)
        axes[nom] = {k:(effets[k],effets2[k]) for k in effets if min(c1[k],c2[k])>=20}
    rng = np.random.default_rng(7)
    im = intervalle(delta,[r[1] for r in test],rng)
    ij = intervalle(delta,joueurs,rng)
    clubs = {(r[2],r[3]) for r in train}
    change = np.array([r[2] in effets and (r[2],r[3]) not in clubs for r in test])
    return [nom,len(train),len(test),int(y.sum()),len(set(joueurs[commun])),int(commun.sum()),
            var**.5,np.mean((p-y)**2),np.mean((q-y)**2),delta.mean(),*im,*ij,
            int(change.sum()),len(set(joueurs[change])),delta[change].mean() if change.any() else '']


def main(dossier, correlations):
    groupes = defaultdict(list)
    for nom,r in lignes(dossier):
        groupes[nom].append(r)
    if not groupes:
        raise ValueError('Aucune observation')
    axes = {}
    out = csv.writer(sys.stdout,delimiter=';',lineterminator='\n')
    out.writerow('indicateur train test positifs joueurs_revus gestes_revus sigma brier_base brier_individu gain ic_match_inf ic_match_sup simult_match_inf simult_match_sup ic_joueur_inf ic_joueur_sup simult_joueur_inf simult_joueur_sup gestes_nouveau_club joueurs_nouveau_club gain_nouveau_club'.split())
    for nom,rows in sorted(groupes.items()):
        out.writerow([round(x,9) if isinstance(x,float) else x for x in mesurer(nom,rows,axes)])
    if len(groupes)!=14:
        raise ValueError('14 indicateurs attendus')
    # Calcul descriptif séparé, après les prévisions. Aucun retour vers le modèle testé.
    commun = sorted(set.intersection(*(set(d) for d in axes.values())))
    print('indicateur_2017;indicateur_2018;joueurs;rho_spearman',file=correlations)
    for a,d in axes.items():
        for b,e in axes.items():
            rho = spearmanr([d[k][0] for k in commun],[e[k][1] for k in commun]).statistic
            print(a,b,len(commun),round(rho,4),sep=';',file=correlations)


if __name__=='__main__':
    with Path(sys.argv[2]).open('x',encoding='utf8') as flux:
        main(Path(sys.argv[1]),flux)
