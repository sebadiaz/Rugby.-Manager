"""Analyse factorielle et effets logistiques hiérarchiques conditionnels."""
import csv
import sys
import warnings
from collections import defaultdict
from pathlib import Path

import numpy as np
from scipy.special import expit, softmax
from scipy.stats import spearmanr
from sklearn.decomposition import FactorAnalysis
from sklearn.exceptions import ConvergenceWarning
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from latentes import lignes, intervalle

COMMUNS = ['gain_ligne','offload','soutien','pick_go','erreur_course',
           'incomplete','assistance','dominant','couverture']


def contexte(train, test):
    enc = DictVectorizer()
    X = enc.fit_transform(r[4] for r in train)
    y = np.array([r[5] for r in train])
    m = LogisticRegression(C=.25,max_iter=2000,tol=1e-7).fit(X,y)
    return m.decision_function(X),m.decision_function(enc.transform(r[4] for r in test))


def residus(rows, logits):
    ids,inv = np.unique([r[2] for r in rows],return_inverse=True)
    p = expit(logits)
    u = np.bincount(inv,weights=np.array([r[5] for r in rows])-p)
    info = np.bincount(inv,weights=p*(1-p))
    return dict(zip(ids,zip(np.bincount(inv),u/np.sqrt(info))))


def hierarchie(train, eta, test, pred, pas=.01, echelle=.5, sensibilite=None):
    """Intégration des intercepts et de leur dispersion par quadrature discrète."""
    ids,inv = np.unique([r[2] for r in train],return_inverse=True)
    y = np.array([r[5] for r in train])
    u = np.arange(-round(6/pas),round(6/pas)+1)*pas
    sigma = np.arange(1,201)*.01
    # Centrage par joueur pour éviter les sous-flux numériques.
    logv = np.empty((len(ids),len(u)))
    for i,b in enumerate(u):
        z = eta+b
        logv[:,i] = np.bincount(inv,weights=y*z-np.logaddexp(0,z))
    vraisemblance = np.exp(logv-logv.max(axis=1,keepdims=True))
    prior = softmax(-.5*(u[None,:]/sigma[:,None])**2,axis=1)
    marginale = vraisemblance @ prior.T
    def integrer(scale):
        poids = softmax(np.log(marginale).sum(axis=0)-.5*(sigma/scale)**2)
        quantiles = sigma[np.searchsorted(poids.cumsum(),[.025,.5,.975])]
        posterior = vraisemblance*((poids/marginale) @ prior)
        # Pour un joueur inconnu, distribution de population apprise sur la saison 1.
        posterior = np.vstack([posterior,poids @ prior])
        assert np.allclose(posterior.sum(axis=1),1)
        rang = {ident:i for i,ident in enumerate(ids)}
        ind = np.array([rang.get(r[2],len(ids)) for r in test])
        q = np.empty(len(test))
        for debut in range(0,len(q),512):
            sl = slice(debut,debut+512)
            q[sl] = np.sum(posterior[ind[sl]]*expit(pred[sl,None]+u),axis=1)
        return q,quantiles
    if sensibilite is not None:
        for scale in (.25,1.):
            sensibilite[scale] = integrer(scale)[0]
    return integrer(echelle)


def analyser(groupes, dossier):
    dossier.mkdir(exist_ok=True,parents=True)
    profils = {2017:{},2018:{}}
    with (dossier/'bayes.csv').open('w',encoding='utf8',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('indicateur train test sigma025 sigma50 sigma975 brier_base brier_bayes gain ic_match_inf ic_match_sup ic_joueur_inf ic_joueur_sup simult_match_inf simult_match_sup simult_joueur_inf simult_joueur_sup gain_prior025 gain_prior1'.split())
        for nom,rows in sorted(groupes.items()):
            train = [r for r in rows if r[0]==2017]
            test = [r for r in rows if r[0]==2018]
            assert not {r[1] for r in train} & {r[1] for r in test}
            eta,pred = contexte(train,test)
            if nom in COMMUNS:
                profils[2017][nom] = residus(train,eta)
                profils[2018][nom] = residus(test,pred)
            sensibilite = {}
            q,s = hierarchie(train,eta,test,pred,sensibilite=sensibilite)
            y = np.array([r[5] for r in test])
            base,modele = (y-expit(pred))**2,(y-q)**2
            d = base-modele
            rng = np.random.default_rng(7)
            m = intervalle(d,[r[1] for r in test],rng)
            j = intervalle(d,[r[2] for r in test],rng)
            out.writerow([nom,len(train),len(test),*np.round(s,4),*np.round([base.mean(),modele.mean(),d.mean(),*m[:2],*j[:2],*m[2:],*j[2:],*[base.mean()-np.mean((y-v)**2) for v in sensibilite.values()]],9)])
            f.flush()
    return profils


def matrice(profil,seuil):
    ids = sorted(set.intersection(*[{p for p,(n,_) in profil[k].items() if n>=seuil} for k in COMMUNS]))
    x = np.array([[profil[k][p][1] for k in COMMUNS] for p in ids])
    return ids,x


def spectre(x):
    r = np.corrcoef(x.T)
    prec = np.linalg.inv(r)
    np.fill_diagonal(r,1-1/np.diag(prec))
    return np.linalg.eigvalsh(r)[::-1]


def parallele(x,n=2000):
    rng = np.random.default_rng(42)
    obs = spectre(x)
    seuil = np.quantile([spectre(rng.permuted(x,axis=0)) for _ in range(n)],.95,axis=0)
    k = int(np.cumprod(obs>np.maximum(seuil,0)).sum())
    corr = np.corrcoef(x.T)
    inv = np.linalg.inv(corr)
    part = inv/np.sqrt(np.outer(np.diag(inv),np.diag(inv)))
    np.fill_diagonal(corr,0)
    np.fill_diagonal(part,0)
    kmo = (corr**2).sum()/((corr**2).sum()+(part**2).sum())
    return k,kmo,obs,seuil


def af(x,k):
    z = (x-x.mean(0))/x.std(0)
    mod = FactorAnalysis(n_components=k,rotation='varimax' if k>1 else None,
                         svd_method='lapack',max_iter=6000,tol=.0001).fit(z)
    return mod,mod.components_.T


def analyse_factorielle(profils,dossier):
    from scipy.optimize import linear_sum_assignment
    with (dossier/'dimension.csv').open('w',encoding='utf8',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('minimum saison joueurs kmo facteurs rang valeur seuil95'.split())
        for minimum in (10,20,30):
            for saison in (2017,2018):
                ids,x = matrice(profils[saison],minimum)
                k,kmo,valeurs,seuils = parallele(x)
                for i,(v,s) in enumerate(zip(valeurs,seuils),1):
                    out.writerow([minimum,saison,len(ids),round(kmo,4),k,i,round(v,5),round(s,5)])
                if minimum==20 and saison==2017:
                    rang = max(1,k)
    a,x = matrice(profils[2017],20)
    b,y = matrice(profils[2018],20)
    m,L = af(x,rang)
    _,R = af(y,rang)
    congruence = L.T@R/np.outer(np.linalg.norm(L,axis=0),np.linalg.norm(R,axis=0))
    _,permutation = linear_sum_assignment(-np.abs(congruence))
    commun = sorted(set(a)&set(b))
    with (dossier/'cohorte.csv').open('w',encoding='utf8',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('saison joueurs kmo facteurs valeur1 seuil95 charges_pick_go congruence_avec_2017'.split())
        for saison,subset in [(2017,x[[a.index(i) for i in commun]]),(2018,y[[b.index(i) for i in commun]])]:
            k,kmo,obs,lim = parallele(subset)
            _,charge = af(subset,1)
            vecteur = charge[:,0]
            if saison==2017:
                premier = vecteur
            similarite = abs(premier@vecteur)/(np.linalg.norm(premier)*np.linalg.norm(vecteur))
            out.writerow([saison,len(commun),round(kmo,4),k,round(obs[0],5),round(lim[0],5),
                          round(abs(vecteur[COMMUNS.index('pick_go')]),4),round(similarite,4)])
    scores1 = m.transform((x-x.mean(0))/x.std(0))[[a.index(i) for i in commun]]
    scores2 = m.transform((y-x.mean(0))/x.std(0))[[b.index(i) for i in commun]]
    with (dossier/'charges.csv').open('w',encoding='utf8',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('facteur indicateur charge2017 charge2018'.split())
        for i,j in enumerate(permutation):
            sens = np.sign(L[np.argmax(abs(L[:,i])),i])
            for nom,v,w in zip(COMMUNS,L[:,i],R[:,j]):
                out.writerow([i+1,nom,round(sens*v,5),round(sens*np.sign(congruence[i,j])*w,5)])
    with (dossier/'stabilite.csv').open('w',encoding='utf8',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('facteur communs congruence rho borne025 borne975'.split())
        for i,j in enumerate(permutation):
            rng = np.random.default_rng(7)
            from scipy.stats import rankdata
            indices = rng.integers(len(commun),size=(3000,len(commun)))
            u,v = scores1[:,i],scores2[:,i]
            ru,rv = [rankdata(t[indices],axis=1) for t in (u,v)]
            ru -= ru.mean(1,keepdims=True)
            rv -= rv.mean(1,keepdims=True)
            ic = np.quantile((ru*rv).sum(1)/np.sqrt((ru**2).sum(1)*(rv**2).sum(1)),[.025,.975])
            out.writerow([i+1,len(commun),round(abs(congruence[i,j]),4),round(spearmanr(u,v).statistic,4),*np.round(ic,4)])


if __name__=='__main__':
    warnings.simplefilter('error',ConvergenceWarning)
    groupes = defaultdict(list)
    for k,r in lignes(Path(sys.argv[1])):
        groupes[k].append(r)
    if len(groupes)!=14:
        raise ValueError('14 indicateurs attendus')
    cible = Path(sys.argv[2])
    analyse_factorielle(analyser(groupes,cible),cible)
