"""Poisson par équipe. Erreurs-types regroupées par rencontre."""
import csv
from pathlib import Path
import sys

import numpy as np
from scipy.stats import t
from scipy.special import xlogy
from pls import holm
from markov import intervalle

NOMS = ('domicile','club_pen5','adv_pen5','forme_relative_10','arbitre_pen','arbitre_cartons')


def donnees(path):
    with path.open() as f:
        rows = list(csv.DictReader(f,delimiter=';'))
    for i in range(0,len(rows),2):
        couple = rows[i:i+2]
        if len(couple)!=2 or couple[0]['match']!=couple[1]['match']:
            raise ValueError('Deux équipes attendues par match')
        for j,r in enumerate(couple):
            if min(int(r[k]) for k in ('club_n5','adv_n5','arbitre_matchs'))<3:
                continue
            # Ordre d'export fixé par FxHTID puis FxATID dans discipline.rencontres.
            x = [1,1-j,float(r['club_pen5']),float(r['adv_pen5']),
                 (float(r['club_marge5'])-float(r['adv_marge5']))/10,
                 float(r['arbitre_pen']),float(r['arbitre_cartons'])]
            yield r['date']<'2018-07-01',r['match'],x,int(r['pen'])


def poisson(x,y,match):
    b = np.zeros(x.shape[1])
    b[0] = np.log(y.mean())
    for _ in range(60):
        mu = np.exp(x@b)
        h = (x.T*mu)@x
        pas = np.linalg.solve(h,x.T@(y-mu))
        b += pas
        if np.max(abs(pas))<1e-10:
            break
    else:
        raise RuntimeError('Non convergence')
    mu = np.exp(x@b)
    inv = np.linalg.inv((x.T*mu)@x)
    ids,ix = np.unique(match,return_inverse=True)
    g,n,d = len(ids),*x.shape
    scores = np.zeros((g,d))
    np.add.at(scores,ix,x*(y-mu)[:,None])
    v = inv@scores.T@scores@inv * (g/(g-1))*((n-1)/(n-d))
    return b,np.sqrt(np.diag(v)),g-1


def deviance(y,mu):
    return 2*(xlogy(y,y/mu)-y+mu)


def main(dest):
    tr,match,x,y = map(np.array,zip(*donnees(dest/'discipline_equipes.csv')))
    print([(len(set(match[m])),int(m.sum())) for m in (tr,~tr)])
    b,se,df = poisson(x[tr],y[tr],match[tr])
    p = 2*t.sf(abs(b[1:]/se[1:]),df)
    with (dest/'penalites_coefficients.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('variable beta ratio inf95 sup95 p p_holm'.split())
        for k,coef,s,pv,ph in zip(NOMS,b[1:],se[1:],p,holm(p)):
            largeur = t.ppf(.975,df)*s
            out.writerow([k,*np.round([coef,np.exp(coef),np.exp(coef-largeur),np.exp(coef+largeur),pv,ph],7)])
    with (dest/'penalites_validation.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('modele matchs deviance gain_absolu inf95 sup95'.split())
        for n,nom in [(2,'domicile'),(5,'equipes'),(7,'avec_arbitre')]:
            coef,_,_ = poisson(x[tr,:n],y[tr],match[tr])
            pertes = deviance(y[~tr],np.exp(x[~tr,:n]@coef))
            if n==2:
                ref = pertes
            delta = ref-pertes
            out.writerow([nom,len(set(match[~tr])),*np.round([pertes.mean(),delta.mean(),
                          *intervalle(delta,match[~tr])],7)])


if __name__=='__main__':
    main(Path(sys.argv[1]))
