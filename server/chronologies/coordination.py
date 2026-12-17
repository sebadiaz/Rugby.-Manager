"""Continuité des rôles autour du ruck. Les actions futures servent de cibles uniquement."""
import json
from pathlib import Path
import sys
from collections import Counter
import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression
from logistique import observations
from relais import suite, features
from profils import joueur
from markov import intervalle


def poste(a,effectif):
    cle = joueur(a,effectif)
    return cle.split('-')[1] if cle else '?'


def phase(a,b):
    return all(a[k]==b[k] for k in ('period','SetNum','sequence_id','PlayNum'))


def extraire(actions,i,j,effectif):
    info = suite(actions,i,j,effectif)
    r,neuf = actions[i],actions[j]
    porteur = '?'
    passes = []
    tardif = False
    for k in range(i-1,-1,-1):
        a = actions[k]
        if not phase(r,a) or a['action'] in ('23','24'):
            break
        if a['team_id']!=r['team_id'] or a['action'] not in ('1','3'):
            continue
        if int(a['MatchTime'])>int(r['MatchTime']):
            tardif = True
        if a['action']=='1' and porteur=='?':
            porteur = poste(a,effectif)
        if a['action']=='3':
            passes.append(poste(a,effectif))
    suivant = '?'
    if neuf['action']=='3' and j+1<len(actions):
        b = actions[j+1]
        if (phase(neuf,b) and neuf['team_id']==b['team_id'] and
                b['action'] in ('1','3','4') and b['PLID']!=neuf['PLID']):
            suivant = poste(b,effectif)
    return dict(info,porteur=porteur,passes=passes,tardif=tardif,suivant=suivant)


def variables(r,niveau):
    v = features(r,4)
    if niveau>=1:
        v.update(porteur=r['porteur'])
    if niveau>=2:
        v.update(volume=str(min(len(r['passes']),3)))
        for p in ('8','9','10'):
            v['passe_'+p] = int(p in r['passes'])
    return v


def valide(r):
    return not r['tardif'] and r['temps_geste']>=r['t']


def compter(data):
    groupes = {}
    for nom,condition in [
        ('tous',lambda r:True),('porte8',lambda r:r['porteur']=='8'),
        ('porte10',lambda r:r['porteur']=='10'),
        ('autre',lambda r:r['porteur'] not in ('8','10','?')),
        ('passe10',lambda r:'10' in r['passes'] and r['porteur']!='10'),
        ('sans10',lambda r:'10' not in r['passes'] and r['porteur']!='10')]:
        g = [r for r in data if condition(r)]
        s = Counter(r['suivant'] for r in g if r['geste']==0)
        groupes[nom] = dict(n=len(g),passes=sum(s.values()),inconnus=s['?'],
            suite8=s['8'],suite10=s['10'],pied9=sum(r['geste']==2 for r in g),
            pied10=sum(r['relais']=='10' for r in g))
    return groupes


def comparer(rows,cible):
    if cible=='suite':
        rows = [r for r in rows if r['geste']==0 and r['suivant']!='?']
        y = np.array([{'8':1,'10':2}.get(r['suivant'],0) for r in rows])
    else:
        y = np.array([int(r['geste']==2 or bool(r['relais'])) for r in rows])
    train = np.array([r['saison']==2017 for r in rows])
    test = [r for r in rows if r['saison']==2018]
    bilan = dict(train=int(train.sum()),test=len(test))
    for n,nom in enumerate(('contexte','porteur','passes')):
        vec = DictVectorizer()
        X = vec.fit_transform(variables(r,n) for r in rows if r['saison']==2017)
        m = LogisticRegression(C=.25,max_iter=3000,tol=1e-8).fit(X,y[train])
        if m.n_iter_.max()>=3000:
            raise RuntimeError(nom)
        p = m.predict_proba(vec.transform(variables(r,n) for r in test))
        err = ((np.eye(p.shape[1])[y[~train]]-p)**2).sum(1)
        if cible=='pied':
            err /= 2
        bilan[nom] = dict(brier=err.mean())
        if n:
            d = precedent-err
            bilan[nom].update(gain=d.mean(),match=intervalle(d,[r['match'] for r in test]),
                              joueur=intervalle(d,[r['cle'] for r in test]))
        precedent = err
    return bilan


def analyser(rows):
    propres = [r for r in rows if valide(r)]
    bilan = {an:compter([r for r in propres if r['saison']==an]) for an in (2017,2018)}
    for cible in ('suite','pied'):
        bilan[cible] = comparer(propres,cible)
    bilan['sans_porteur_8_10'] = comparer([r for r in propres if r['porteur'] not in ('8','10','?')],'suite')
    return bilan


if __name__=='__main__':
    print(json.dumps(analyser(list(observations(Path(sys.argv[1]),extraire))),indent=2,allow_nan=False))
