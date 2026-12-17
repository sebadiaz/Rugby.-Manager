"""Modèles de mesure confirmatoires des rôles et comportements."""
from pathlib import Path
import sys

import numpy as np
from scipy.optimize import minimize
from scipy.stats import chi2, t
from dynamique_spatiale import ecrire
from facteurs_reseau import COLS, centrer, cohorte, extraire, corriger

RESEAU = dict(reception=['reception','vecteur','pagerank'],
               relais=['intermediaire','rupture','emission'])
SIX = dict(influence=['intermediaire','rupture'],
           distribution=['emission','offload'],
           percussion=['gain_ligne','pick_go'],
           disponibilite=['reception','vecteur','pagerank','soutien'],
           maitrise=['erreur_course','incomplete'],
           defense=['assistance','dominant','couverture'])
MODELES = {'reseau_1':dict(global_reseau=sum(RESEAU.values(),[])),
           'reseau_2':RESEAU,'six':SIX}


def structure(blocs):
    noms, facteurs, indices = [],[],[]
    nlibre = 0
    for j,g in enumerate(blocs.values()):
        noms.extend(g)
        facteurs.extend([j]*len(g))
        # Charges égales pour un facteur à deux indicateurs standardisés.
        indices.extend([nlibre]*2 if len(g)==2 else range(nlibre,nlibre+len(g)))
        nlibre += 1 if len(g)==2 else len(g)
    return noms,np.array(facteurs),np.array(indices)


def decomposer(theta,blocs):
    noms,f,i = structure(blocs)
    p,k = len(noms),len(blocs)
    q = i.max()+1
    l = np.eye(k)[f]*theta[i,None]
    t = np.eye(k)
    t[np.tril_indices(k,-1)] = theta[q+p:]
    u = t/np.linalg.norm(t,axis=1,keepdims=True)
    phi = u@u.T
    sigma = l@phi@l.T+np.diag(theta[q:q+p])
    return l,t,u,phi,sigma


def objectif(theta,blocs,s):
    noms,f,i = structure(blocs)
    l,t,u,phi,sigma = decomposer(theta,blocs)
    inv = np.linalg.inv(sigma)
    val = np.linalg.slogdet(sigma)[1]+np.trace(s@inv)
    grad = inv-inv@s@inv
    gl = 2*grad@l@phi
    gu = 2*l.T@grad@l@u
    gt = (gu-u*(u*gu).sum(1,keepdims=True))/np.linalg.norm(t,axis=1,keepdims=True)
    return val,np.r_[np.bincount(i,weights=gl[np.arange(len(i)),f]),
                     np.diag(grad),gt[np.tril_indices(len(blocs),-1)]]


def ajuster(blocs,s):
    noms,f,i = structure(blocs)
    p,k,q = len(noms),len(blocs),i.max()+1
    libres = k*(k-1)//2
    bornes = [(None,None)]*q+[(.0001,None)]*p+[(-10.,10.)]*libres
    rng = np.random.default_rng(65)
    solutions = []
    for j in range(5):
        depart = np.r_[np.full(q,.6) if not j else rng.normal(.3,.5,q),
                       np.full(p,.6),rng.normal(0,.15,libres)]
        fit = minimize(objectif,depart,args=(blocs,s),jac=True,method='L-BFGS-B',
                       bounds=bornes,options=dict(ftol=1e-12,maxiter=3000))
        if fit.success:
            solutions.append(fit)
    if not solutions:
        raise ArithmeticError('Aucune convergence')
    fit = min(solutions,key=lambda r:r.fun)
    l,_,_,phi,sigma = decomposer(fit.x,blocs)
    signe = np.sign(l[np.abs(l).argmax(0),np.arange(k)])
    signe[signe==0] = 1
    return l*signe,phi*np.outer(signe,signe),sigma,len(fit.x)


def indices(s,sigma,n,param):
    p = len(s)
    ddl = p*(p+1)//2-param
    d = n*(np.linalg.slogdet(sigma)[1]-np.linalg.slogdet(s)[1]
           +np.trace(np.linalg.solve(sigma,s))-p)
    nul = -n*np.linalg.slogdet(s)[1]-p*(p-1)/2
    corr = sigma/np.sqrt(np.outer(sigma.diagonal(),sigma.diagonal()))
    residu = abs(s-corr)
    a,b = np.unravel_index(residu.argmax(),residu.shape)
    return dict(chi2=d,ddl=ddl,p=chi2.sf(d,ddl),
                cfi=1-max(d-ddl,0)/max(d-ddl,nul,1e-12),
                rmsea=np.sqrt(max(0,(d-ddl)/(n*ddl))),
                srmr=np.sqrt(np.mean(residu[np.tril_indices(p)]**2)),
                ecart_max=residu[a,b],a=int(a),b=int(b))


def longitudinal(xs,postes,seuil):
    """Deux équations à effets de poste, coefficients standardisés et covariance HC3."""
    noms = ['reception','intermediaire']
    def mesures(x):
        a = centrer(x[:,[COLS.index(c) for c in noms]],postes)
        return a/a.std(0)
    x,y = map(mesures,xs)
    indicatrices = (postes[:,None]==np.unique(postes)[None,:]).astype(float)
    plan = np.column_stack((x,indicatrices))
    inverse = np.linalg.inv(plan.T@plan)@plan.T
    h = np.sum(plan*inverse.T,axis=1)
    if np.max(h)>=1-1e-10:
        raise ValueError('Levier unitaire')
    beta = inverse@y
    residu = (y-plan@beta)/(1-h[:,None])
    df = len(plan)-plan.shape[1]
    se = np.sqrt((inverse**2)@(residu**2))
    for i,source in enumerate(noms):
        for j,cible in enumerate(noms):
            b,e = beta[i,j],se[i,j]
            intervalle = t.ppf(.975,df)*e
            yield dict(seuil=seuil,n=len(x),source17=source,cible18=cible,
                       beta=b,bas=b-intervalle,haut=b+intervalle,
                       p=2*t.sf(abs(b/e),df))


def analyse(data,out):
    tests,charges,relations,chemins = [],[],[],[]
    for seuil in (10,20):
        ids,postes,xs = cohorte(data,seuil)
        chemins.extend(longitudinal(xs,postes,seuil))
        n = len(ids)-len(set(postes))
        for an,x in zip((2017,2018),xs):
            for nom,blocs in MODELES.items():
                noms,f,_ = structure(blocs)
                a = centrer(x,postes)[:,[COLS.index(c) for c in noms]]
                s = np.corrcoef(a.T)
                l,phi,sigma,k = ajuster(blocs,s)
                v = indices(s,sigma,n,k)
                cle = dict(seuil=seuil,saison=an,modele=nom,joueurs=len(ids))
                couple = noms[v.pop('a')]+' / '+noms[v.pop('b')]
                unique = np.diag(sigma-l@phi@l.T)
                tests.append(dict(**cle,**v,couple=couple,min_variance=unique.min(),
                                  min_valeur_propre=np.linalg.eigvalsh(phi).min()))
                for i,c in enumerate(noms):
                    charges.append(dict(**cle,facteur=list(blocs)[f[i]],variable=c,
                                        charge=l[i,f[i]]/np.sqrt(sigma[i,i]),residu=unique[i]))
                for i,j in zip(*np.tril_indices(len(blocs),-1)):
                    relations.append(dict(**cle,a=list(blocs)[i],b=list(blocs)[j],r=phi[i,j]))
    corriger(tests)
    corriger(chemins)
    out.mkdir(exist_ok=True,parents=True)
    for nom,table in [('ajustement',tests),('charges',charges),('relations',relations),('chemins',chemins)]:
        with (out/('sem_'+nom+'.csv')).open('w',newline='') as f:
            ecrire(f,table)


if __name__ == '__main__':
    analyse(extraire(Path(sys.argv[1]),Path(sys.argv[2])),Path(sys.argv[3]))
