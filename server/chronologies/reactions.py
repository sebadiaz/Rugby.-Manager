"""Recherche exploratoire de réactions stables des défenseurs entre saisons."""
import json
from pathlib import Path
import sys
from collections import Counter, defaultdict

import numpy as np
from scipy.stats import rankdata, spearmanr
from sklearn.cluster import KMeans
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import adjusted_rand_score
from sklearn.preprocessing import StandardScaler

from dynamique import enrichir, lire, intervalle

AXES = ('apres_echec','charge','fin_serree')


def situations(r):
    # +1 exposé, -1 comparateur, 0 hors comparaison.
    return ({'161':1,'153':-1}.get(r['precedent'],0),
            1 if r['charge']>=2 else -1,
            (1 if r['serre'] else -1) if r['minute']>=60 else 0)


def vecteur(r,axes):
    v = dict(r['contexte'])
    for role in ('plaqueur','porteur'):
        v[role+'_'+r[role]] = np.sqrt(.4)
    for bloc in r['blocs'].values():
        v.update(bloc)
    for k,s in zip(AXES,situations(r)):
        if k in axes and s:
            v[k+'_'+r['plaqueur']] = s*.5
    return v


def modele(rows,tr,y,axes):
    v = DictVectorizer()
    v.fit(vecteur(r,axes) for r in rows if r['an']==2017)
    X = v.transform(vecteur(r,axes) for r in rows)
    m = LogisticRegression(C=.25,max_iter=2000,tol=1e-8).fit(X[tr],y[tr])
    if m.n_iter_.max()>=2000:
        raise RuntimeError('Non convergence')
    return m.predict_proba(X)[:,1]


def contrastes(rows,residus):
    groupes = defaultdict(list)
    for i,r in enumerate(rows):
        groupes[r['plaqueur'],r['an']].append(i)
    s = np.array([situations(r) for r in rows])
    valeurs = {}
    for cle,idx in groupes.items():
        if len(idx)<20:
            continue
        for j,k in enumerate(AXES):
            x = residus[idx]
            a,b = [x[s[idx,j]==etat] for etat in (1,-1)]
            if len(a) and len(b):
                valeurs[cle+(k,)] = min(len(a),len(b)),a.mean()-b.mean()
    return valeurs


def stabilite(a,b):
    if len(a)<10:
        return dict(n=len(a))
    tirages = np.random.default_rng(42).integers(len(a),size=(5000,len(a)))
    def rangs(z):
        v = rankdata(z[tirages],axis=1)
        v -= v.mean(axis=1,keepdims=True)
        return v/np.linalg.norm(v,axis=1,keepdims=True)
    rho = (rangs(a)*rangs(b)).sum(1)
    return dict(n=len(a),rho=spearmanr(a,b).statistic,ic=np.quantile(rho,[.025,.975]).tolist())


def classer(a,b):
    echelle = StandardScaler().fit(a)
    sortie = {}
    for k in (2,3,4):
        m = KMeans(n_clusters=k,n_init=30,random_state=42).fit(echelle.transform(a))
        x,z = m.labels_,m.predict(echelle.transform(b))
        sortie[k] = dict(ari=adjusted_rand_score(x,z),accord=float(np.mean(x==z)),
                         effectifs_train=np.bincount(x,minlength=k).tolist(),
                         effectifs_test=np.bincount(z,minlength=k).tolist())
    return sortie


def bilan_profils(valeurs,seuil):
    ids = sorted({i for i,_,_ in valeurs})
    cohortes = {}
    stats = {}
    for k in AXES:
        cohortes[k] = {i for i in ids if all(valeurs.get((i,an,k),(0,))[0]>=seuil
                                            for an in (2017,2018))}
        stats[k] = stabilite(*(np.array([valeurs[i,an,k][1] for i in sorted(cohortes[k])])
                               for an in (2017,2018)))
    communs = sorted(set.intersection(*cohortes.values()))
    stats['communs'] = len(communs)
    if len(communs)>=20:
        stats['classes'] = classer(*(np.array([[valeurs[i,an,k][1] for k in AXES] for i in communs])
                                      for an in (2017,2018)))
    return stats


def analyser(rows):
    tr = np.array([r['an']==2017 for r in rows])
    y = np.array([int(r['resultat']=='161') for r in rows])
    test = [r for r in rows if r['an']==2018]
    assert len(test)==sum(~tr)
    ref = modele(rows,tr,y,[])
    err = (y-ref)**2
    bilan = dict(train=int(sum(tr)),test=len(test),brier=err[~tr].mean())
    valeurs = contrastes(rows,y-ref)
    bilan['stabilite'] = {s:bilan_profils(valeurs,s) for s in (1,2,3,5)}
    for k in (*AXES,'ensemble'):
        p = modele(rows,tr,y,AXES if k=='ensemble' else [k])
        d = (err-(y-p)**2)[~tr]
        bilan[k] = dict(brier=err[~tr].mean()-d.mean(),gain=d.mean(),
                        **{g:intervalle(d,[r[g] for r in test]) for g in ('match','plaqueur','porteur')})
    return bilan


if __name__=='__main__':
    rows = list(enrichir(lire(Path(sys.argv[1]),Counter())))
    print(json.dumps(analyser(rows),indent=2,allow_nan=False))
