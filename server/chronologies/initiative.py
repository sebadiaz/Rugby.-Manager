"""Premier porteur après ruck, parmi les quinze titulaires encore présumés présents."""
from collections import Counter, defaultdict
import csv
from datetime import datetime
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.optimize import minimize
from scipy.special import softmax
from scipy.stats import spearmanr
from sklearn.feature_extraction import DictVectorizer

from adaptation import extraire, choix, sortie
from decisions_neuf import chronologie
from markov import intervalle
from reseau import chrono


def effectif(actions, players, club):
    equipe = [p for p in players if p['Club']==club]
    xv = sorted((p for p in equipe if int(p['ShirtNo'])<=15),key=lambda p:int(p['ShirtNo']))
    ids = tuple(p['PLID'] for p in xv)
    if len(set(ids))!=15 or [int(p['ShirtNo']) for p in xv]!=list(range(1,16)):
        return (), 0
    limite = min(40,min(int(p['MINS']) for p in xv))*60
    banc = {p['PLID'] for p in equipe}-set(ids)
    for a in actions:
        if a['period']=='1' and a['team_id']==club and (a['action'] in ('21','41','42') or a['PLID'] in banc):
            limite = min(limite,chrono(a) or 0)
    return ids, limite


def porteur(actions,i):
    if choix(actions,i) not in (0,1,2):
        return None
    j = sortie(actions,i)
    return next(b for b in actions[j:j+32] if b['action']=='1')


def lire(dossier, noms):
    vus = set()
    for path in sorted(dossier.glob('*.xml')):
        xml = ET.parse(path)
        f = xml.find('.//FixData/Data').attrib
        d = datetime.strptime(f['FxDate'],'%d/%m/%Y')
        an = d.year-(d.month<7)
        actions = [e.attrib for e in xml.iter('ActionRow')]
        fx = actions[0]['FXID']
        if fx in vus or an not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        ctx, ok = chronologie(actions,f)
        if not ok:
            continue
        players = [p.attrib for p in xml.iter('Player')]
        for p in players:
            noms[p['PLID']] = ' '.join((p['PLFORN']+' '+p['PLSURN']).split())
        equipes = {c:effectif(actions,players,c) for c in (f['FxHTID'],f['FxATID'])}
        series = {r['id']:int(max(r['gains'][-2:])<=0) for r in extraire(actions,Counter())}
        for i,a in enumerate(actions):
            if a['period']!='1' or a['action']!='23' or a['team_id'] not in equipes:
                continue
            ids, limite = equipes[a['team_id']]
            b = porteur(actions,i)
            if not b or b['PLID'] not in ids or None in (chrono(a),chrono(b)):
                continue
            x,y = int(a['x_coord']),int(a['y_coord'])
            if not (chrono(a)<=chrono(b)<limite and 0<=x<=100 and 0<=y<=68):
                continue
            cle = fx+'-'+a['ID']
            score, adv, dom = ctx[cle]
            yield dict(an=an,match=fx,ids=ids,cible=ids.index(b['PLID']),club=a['team_id'],
                       adv=adv, dom=dom, zone=str(x//10), bord=str(min(y,68-y)//10),
                       rang=str(min(5,int(a['PlayNum']))),temps=str(chrono(a)//600),
                       retard=int(score<0), blocage=series.get(cle))


def vecteurs(r, axe, individuel):
    z = r[axe]-.5
    for j,ident in enumerate(r['ids']):
        v = {'joueur_'+ident:1., 'poste_'+str(j):1., 'pression_'+str(j):z,
             'club_pression_'+r['club']+'_'+str(j):z}
        for k in ('club','adv','dom','zone','bord','rang','temps','retard','blocage'):
            if k!=axe:
                v[k+'_'+str(j)] = str(r[k])
        if individuel:
            v['reaction_'+ident] = z
        yield v


def modele(train,test,axe,individuel):
    enc = DictVectorizer()
    def lignes(rows):
        for r in rows:
            yield from vecteurs(r,axe,individuel)
    x = enc.fit_transform(lignes(train))
    y = np.eye(15)[[r['cible'] for r in train]]
    def objectif(w):
        p = softmax((x@w).reshape(-1,15),axis=1)
        return -np.log(p[y==1]).sum()+2*(w@w), x.T@(p-y).ravel()+4*w
    opt = minimize(objectif,np.zeros(x.shape[1]),method='L-BFGS-B',jac=True,
                   options={'maxiter':500,'ftol':1e-11})
    if not opt.success:
        raise RuntimeError(opt.message)
    def prediction(mat):
        return softmax((mat@opt.x).reshape(-1,15),axis=1)
    return prediction(x), prediction(enc.transform(lignes(test)))


def profils(rows,p,axe):
    stats = defaultdict(lambda:np.zeros((2,3)))
    for r,prob in zip(rows,p):
        for j,ident in enumerate(r['ids']):
            stats[ident][r[axe]] += (1,int(j==r['cible']),prob[j])
    return stats


def contraste(s):
    return 100*((s[1,1]-s[1,2])/s[1,0]-(s[0,1]-s[0,2])/s[0,0])


def analyser(rows,axe,noms,profils_csv):
    train,test = [[r for r in rows if r[axe] is not None and r['an']==an] for an in (2017,2018)]
    a,b = modele(train,test,axe,False)
    _,c = modele(train,test,axe,True)
    y = np.eye(15)[[r['cible'] for r in test]]
    base = ((y-b)**2).sum(1)
    delta = base-((y-c)**2).sum(1)
    # Diagnostic séparé, jamais réinjecté dans les prévisions.
    propre, _ = modele(test, test, axe, False)
    s,t = profils(train,a,axe),profils(test,propre,axe)
    commun = sorted(i for i in s.keys() & t.keys() if min(*s[i][:,0],*t[i][:,0])>=20)
    for i in commun:
        valeurs = []
        for u in (s[i],t[i]):
            valeurs.extend([int(u[0,0]),int(u[0,1]),int(u[1,0]),int(u[1,1]),round(contraste(u),4)])
        profils_csv.writerow([axe,i,noms[i],*valeurs])
    rho = spearmanr([contraste(s[i]) for i in commun],[contraste(t[i]) for i in commun])
    def brut(u):
        return u[1,1]/u[1,0]-u[0,1]/u[0,0]
    brut_rho = spearmanr([brut(s[i]) for i in commun],[brut(t[i]) for i in commun])
    print(axe,len(commun),rho,brut_rho)
    for z in (0,1):
        g = [r for r in test if r[axe]==z]
        print(z,len(g), Counter(r['cible']+1 for r in g))
    return [axe,len(train),len(test),sum(r[axe] for r in test),len({r['match'] for r in test}),
            len(commun),*np.round([rho.statistic,brut_rho.statistic,base.mean(),base.mean()-delta.mean(),
                                  100*delta.mean()/base.mean(),delta.mean(),
                                  *intervalle(delta,[r['match'] for r in test]),
                                  *intervalle(delta,[r['club'] for r in test])],9)]


def main(dossier,dest):
    noms = {}
    rows = list(lire(dossier,noms))
    dest.mkdir(exist_ok=True,parents=True)
    with (dest/'initiative_postes.csv').open('w',newline='') as h:
        out = csv.writer(h,delimiter=';',lineterminator='\n')
        out.writerow('axe an expose occasions poste courses part_pct'.split())
        for axe in ('retard','blocage'):
            for an in (2017,2018):
                for z in (0,1):
                    g = [r for r in rows if r['an']==an and r[axe]==z]
                    n = Counter(r['cible']+1 for r in g)
                    for j in range(1,16):
                        out.writerow([axe,an,z,len(g),j,n[j],round(100*n[j]/len(g),4)])
    with (dest/'initiative.csv').open('w',newline='') as f, (dest/'initiative_joueurs.csv').open('w',newline='') as g:
        out,ind = [csv.writer(h,delimiter=';',lineterminator='\n') for h in (f,g)]
        out.writerow('axe train test exposes matchs joueurs rho rho_brut brier_base brier_reaction gain_pct gain match_inf match_sup club_inf club_sup'.split())
        ind.writerow(['axe','plid','nom']+[k+'_'+an for an in ('2017','2018')
                      for k in ('occasions_ref','courses_ref','occasions_expose','courses_expose','contraste_pp')])
        for axe in ('retard','blocage'):
            out.writerow(analyser(rows,axe,noms,ind))


if __name__ == '__main__':
    main(*map(Path,sys.argv[1:]))
