"""Diversité des choix au pied à contexte comparable."""
import json
import sys
from pathlib import Path
from collections import Counter
import numpy as np
from scipy.stats import spearmanr, rankdata
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression
from mesures_pied import lire


def avant(v):
    return {k:x for k,x in v.items() if k not in ('pied','interaction')}


def diversite(types):
    n = len(types)
    return 1-sum(k*(k-1) for k in Counter(types).values())/(n*(n-1))


def attendue(p):
    n = len(p)
    meme = (p.sum(0)**2).sum()-(p*p).sum()
    return 1-meme/(n*(n-1))


def analyse(rows):
    saison,match,ids,noms,v,_ = zip(*rows)
    train = np.array(saison)==2017
    vec = DictVectorizer()
    vec.fit(avant(x) for x,t in zip(v,train) if t)
    X = vec.transform(avant(x) for x in v)
    y = np.array([x['pied'] for x in v])
    m = LogisticRegression(C=.25,max_iter=3000,tol=1e-8).fit(X[train],y[train])
    if m.n_iter_.max()>=3000 or not set(y)<=set(m.classes_):
        raise ValueError('Convergence ou catégories')
    p = m.predict_proba(X)
    surprise = -np.log2(p[np.arange(len(y)),np.searchsorted(m.classes_,y)])
    residu = surprise + (p*np.log2(p)).sum(1)
    ids = np.asarray(ids)
    bilan = {}
    for seuil in (20,40):
        g = []
        for i in sorted(set(ids)):
            a,b = [(ids==i)&mask for mask in (train,~train)]
            if min(a.sum(),b.sum())>=seuil:
                g.append([[diversite(y[z]),residu[z].mean(),diversite(y[z])-attendue(p[z])] for z in (a,b)])
        t = np.array(g)
        tirages = np.random.default_rng(42).integers(len(g),size=(5000,len(g)))
        bilan[seuil] = dict(n=len(g))
        for j,cle in enumerate(('diversite','surprise_corrigee','diversite_corrigee')):
            a,b = t[:,0,j],t[:,1,j]
            def ranks(x):
                z = rankdata(x[tirages],axis=1)
                z -= z.mean(axis=1,keepdims=True)
                return z/np.linalg.norm(z,axis=1,keepdims=True)
            rho = (ranks(a)*ranks(b)).sum(1)
            bilan[seuil][cle] = dict(medianes=np.median(t[:,:,j],axis=0).tolist(),
                rho=spearmanr(a,b).statistic,ic=np.quantile(rho,[.025,.975]).tolist())
    return bilan


if __name__=='__main__':
    print(json.dumps(analyse(list(lire(Path(sys.argv[1])))),indent=2,allow_nan=False))
