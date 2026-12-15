"""Comparer des représentations du profil pour des joueurs tenus à l'écart."""
import csv
from pathlib import Path
import sys

import numpy as np
from sklearn.model_selection import RepeatedKFold

from profils_croises import COMMUNS, donnees, matrices

MODELES = ('moyenne','geste','acp3','ridge_0.1','ridge_1','ridge_10')


def predictions(x, y, test):
    centre, ecart = x.mean(0), x.std(0)
    a, b = (x-centre)/ecart, (test-centre)/ecart
    cible = (y-y.mean(0))/y.std(0)
    n, d = a.shape
    # Une régression par geste, sans les autres variables.
    diag = b*(a*cible).mean(0)
    axes = np.linalg.svd(a,full_matrices=False)[2][:3].T
    acp = (b@axes)@np.linalg.lstsq(a@axes,cible,rcond=None)[0]
    variantes = [np.zeros_like(diag),diag,acp]
    for force in (.1,1.,10.):
        # La pente du même geste est libre. Les huit autres sont pénalisées.
        pred = np.empty_like(diag)
        for j in range(d):
            penalite = np.eye(d)*force
            penalite[j,j] = 0.
            coeff = np.linalg.solve(a.T@a/n+penalite,a.T@cible[:,j]/n)
            pred[:,j] = b@coeff
        variantes.append(pred)
    return np.array(variantes),y.mean(0),y.std(0)


def pertes(x,y,repetitions=20):
    scores = np.zeros((len(MODELES),*x.shape))
    cv = RepeatedKFold(n_splits=5,n_repeats=repetitions,random_state=47)
    for train,test in cv.split(x):
        pred,m,s = predictions(x[train],y[train],x[test])
        scores[:,test,:] += (pred-(y[test]-m)/s)**2
    return scores/repetitions


def bilan(scores,seuil):
    rng = np.random.default_rng(47)
    ix = rng.integers(scores.shape[1],size=(10000,scores.shape[1]))
    for j,nom in enumerate(['ensemble',*COMMUNS]):
        erreurs = scores.mean(2) if j==0 else scores[:,:,j-1]
        for k,modele in enumerate(MODELES):
            ref = 0 if k<=1 else 1
            base,mode = erreurs[ref],erreurs[k]
            gain = 100*(1-mode.mean()/base.mean())
            simulations = 100*(1-mode[ix].mean(1)/base[ix].mean(1))
            yield [seuil,len(base),nom,modele,MODELES[ref],
                   *np.round([mode.mean(),gain,*np.quantile(simulations,[.025,.975])],6)]


def main(xml,initiative,dest):
    profils,_ = donnees(xml,initiative)
    dest.mkdir(exist_ok=True,parents=True)
    with (dest/'multivariee.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('seuil joueurs cible modele reference erreur gain_pct inf_pct sup_pct'.split())
        for seuil in (10,20,30):
            _,(x,y) = matrices(profils,COMMUNS,seuil)
            out.writerows(bilan(pertes(x,y),seuil))


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
