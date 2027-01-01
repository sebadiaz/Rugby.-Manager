"""Horizons de progression depuis un ruck gagné, dans une seule possession."""
from collections import Counter
import json
from pathlib import Path
import sys
import numpy as np
from valeur import observations,issue,valide,modele,contraste,cible


def trajectoire(actions,i,j,effectif):
    r = issue(actions,i,j,effectif)
    depart = actions[i]
    points = []
    indices = []
    regulier = True
    for k in range(j+1,len(actions)):
        a = actions[k]
        if any(a[f]!=depart[f] for f in ('period','sequence_id','SetNum')):
            break
        if a['action'] in ('4','8','14','17','26'):
            break
        if a['action'] not in ('23','9'):
            continue
        if a['team_id']!=depart['team_id']:
            break
        regulier &= int(a['PlayNum'])==int(depart['PlayNum'])+len(points)+1
        if a['action']=='9':
            points.append('essai')
            break
        if a['Actionresult']!='401' or not 0<=int(a['x_coord'])<=100:
            break
        points.append(int(a['x_coord'])-int(depart['x_coord']))
        indices.append(depart['FXID']+'-'+a['ID'])
        if len(points)==3:
            break
    return dict(r,points=points,indices=indices,regulier=regulier)


def atteint(points,h,seuil=3):
    return int(any(x=='essai' or x>=seuil for x in points[:h]))


def maintenu(points,h,seuil=3):
    return int('essai' in points[:h] or (len(points)>=h and points[h-1]>=seuil))


def reculs(rows):
    g = [r for r in rows if r['points'] and r['points'][0]!='essai' and r['points'][0]<0]
    return dict(n=len(g),retour=sum(atteint(r['points'],3,0) for r in g),
                plus3=sum(atteint(r['points'],3) for r in g),
                plus5=sum(atteint(r['points'],3,5) for r in g),
                plus10=sum(atteint(r['points'],3,10) for r in g))


def analyser(rows):
    train,test = [[r for r in rows if r['saison']==s and valide(r) and r['geste'] in (0,1)]
                  for s in (2017,2018)]
    assert not {r['match'] for r in train} & {r['match'] for r in test}
    assert all(atteint(r['points'],1)==cible(r,3) for r in train+test)
    p = modele(train,test,[r['geste'] for r in train],False)[0]
    g = np.array([r['geste'] for r in test])
    matchs = np.array([r['match'] for r in test])
    bilan = dict(train=len(train),test=len(test))
    for an,data in [(2017,train),(2018,test)]:
        bilan[an] = {}
        for a,nom in enumerate(('passe','course')):
            sub = [r for r in data if r['geste']==a]
            bilan[an][nom] = dict(n=len(sub),reculs=reculs(sub),
                premier_gain=dict(Counter(next((h for h in (1,2,3) if atteint(r['points'],h)),0)
                                          for r in sub)))
    premiers = {}
    for i,r in enumerate(test):
        premiers.setdefault((r['match'],r['periode'],r['sequence'],r['possession'],r['club']),i)
    masque = np.zeros(len(test),dtype=bool)
    masque[list(premiers.values())] = True
    passes = [r for r,m in zip(test,masque) if m and r['geste']==0]
    bilan['premieres_passes'] = dict(n=len(passes),immediat=sum(atteint(r['points'],1) for r in passes),
                                    cumule=sum(atteint(r['points'],3) for r in passes),reculs=reculs(passes))
    for h in (1,2,3):
        for f in (atteint,maintenu):
            y = np.array([f(r['points'],h) for r in test])
            resultat = contraste(y,g,p,matchs)
            resultat['brut'] = [int(y[g==a].sum()) for a in (0,1)]
            if h==3:
                for k,mask in [('premiere',masque),('regulier',np.array([r['regulier'] for r in test])),
                               ('milieu',np.array([22<r['x']<78 for r in test]))]:
                    resultat[k] = dict(n=int(mask.sum()),**contraste(y[mask],g[mask],p[mask],matchs[mask]))
            bilan[f.__name__+str(h)] = resultat
    return bilan


if __name__=='__main__':
    rows = list(observations(Path(sys.argv[1]),trajectoire))
    print(json.dumps(analyser(rows),indent=2,allow_nan=False))
