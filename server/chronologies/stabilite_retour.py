"""Reproductibilité du surcroît de retour défensif après un manqué."""
from collections import Counter, defaultdict
from pathlib import Path
import sys

import numpy as np
from scipy.stats import rankdata
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from distance_defense import apparier
from duels import lire
from dynamique_spatiale import ecrire
from pentes_neuf import ajuster, prevoir
from pls import holm
from prediction_inversion import comparer, par_match, pertes
from retour_defense import fenetres


def contexte(r):
    d, t = np.log1p(r['distance']), np.log(r['delai'])
    m, p = r['manque'], r['meme_possession']
    return dict(poste=r['poste'],club=r['club'],distance=d,temps=t,continuite=p,
                manque=m,rapide=r['rapide'],interaction=d*t,md=m*d,mt=m*t,mp=m*p)


def previsions(rows, n=9):
    train = [r for r in rows if r['an']==2017]
    connus = {r['joueur'] for r in train}
    test = [r for r in rows if r['an']==2018 and r['joueur'] in connus]
    if {r['match'] for r in train} & {r['match'] for r in test}:
        raise ValueError('Match partagé')
    enc = DictVectorizer().fit(map(contexte,train))

    def donnees(jeu):
        x = np.c_[np.ones(len(jeu)), .5*enc.transform(map(contexte,jeu)).toarray()]
        return (x, *(np.array([r[k] for r in jeu]) for k in ('immediat','joueur','manque')))

    x,y,ids,z = donnees(train)
    b,t,pids,w = donnees(test)
    init = LogisticRegression(tol=1e-8,max_iter=1500).fit(x[:,1:],y)
    base, h = ajuster(x,y,ids,z,n,np.r_[init.intercept_,init.coef_[0],.25,0.],
                      constante_seule=True)
    ref = prevoir(b,pids,w,n,base,h,constante_seule=True)
    theta, post = ajuster(x,y,ids,z,n,np.r_[base[:-2],max(.15,base[-2]),.4])
    pred = prevoir(b,pids,w,n,theta,post) if theta[-1]>=1e-5 else ref
    for filtre, masque in [('manque',w==1),('ensemble',w>=0)]:
        def score(p):
            return par_match(pertes(t[masque],p[masque]),pids[masque])
        diff = score(pred)-score(ref)
        stats = comparer(diff) if np.any(diff) else dict(delta=0.,bas='',haut='',p='')
        yield dict(filtre=filtre,n=int(masque.sum()),retours=int(t[masque].sum()),
                   joueurs=len(diff),sigma_base=base[-2],sigma_constante=theta[-2],
                   sigma_pente=theta[-1],reference=score(ref).mean(),
                   logloss=score(pred).mean(),**stats)


def profils(paires, minimum):
    par_id = defaultdict(lambda: [[],[]])
    for a,b in paires:
        par_id[a['joueur']][a['an']-2017].append(a['immediat']-b['immediat'])
    return np.array([[np.mean(x),np.mean(y)] for x,y in par_id.values()
                     if min(len(x),len(y))>=minimum])


def correlation(scores, rng):
    n = len(scores)
    if n < 3 or np.any(np.ptp(scores,axis=0)==0):
        raise ValueError('Rangs insuffisants ou constants')
    rangs = rankdata(scores,axis=0)-(n+1)/2
    a,b = (rangs/np.linalg.norm(rangs,axis=0)).T
    rho = a@b
    perms = rng.permuted(np.broadcast_to(b,(20000,n)),axis=1)@a
    p = (1+np.sum(abs(perms)>=abs(rho)-1e-12))/20001
    tirages = scores[rng.integers(n,size=(5000,n))]
    r = rankdata(tirages,axis=1)-(n+1)/2
    denom = np.prod(np.linalg.norm(r,axis=1),axis=1)
    ok = denom>0
    bas,haut = np.quantile((r[:,:,0]*r[:,:,1]).sum(axis=1)[ok]/denom[ok],[.025,.975])
    return dict(joueurs=n,non_nuls_17=int(np.count_nonzero(scores[:,0])),
                non_nuls_18=int(np.count_nonzero(scores[:,1])),
                deux_non_nuls=int(np.all(scores!=0,axis=1).sum()),
                rho=rho,bas=bas,haut=haut,p=p)


def exporter(rows,out):
    out.mkdir(exist_ok=True,parents=True)
    rng = np.random.default_rng(59)
    tests = []
    for m,s in [(5,3),(2,2),(10,5)]:
        paires = list(apparier(rows,m,s))
        for minimum in (1,2):
            scores = profils(paires,minimum)
            tests.append(dict(metres=m,secondes=s,minimum=minimum,**correlation(scores,rng)))
    pred = list(previsions(rows))
    for r,q in zip(tests+pred,holm([1 if r['p']=='' else r['p'] for r in tests+pred])):
        r['p_holm'] = q if r['p']!='' else ''
    for nom,table in [('stabilite_retour',tests),('prevision_retour',pred)]:
        with (out/(nom+'.csv')).open('w',newline='') as f:
            ecrire(f,table)


if __name__ == '__main__':
    exporter(list(fenetres(lire(Path(sys.argv[1]),Counter()))),Path(sys.argv[2]))
