"""Tester si les profils multivariés se retrouvent chez les mêmes joueurs."""
import csv
from contextlib import ExitStack
from collections import Counter, defaultdict
from pathlib import Path
import sys

import numpy as np
from scipy.stats import rankdata
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import adjusted_rand_score

from facteurs import COMMUNS, contexte, residus
from latentes import lignes


def donnees(xml, initiative):
    groupes = defaultdict(list)
    postes = defaultdict(Counter)
    for nom,r in lignes(xml):
        if nom in COMMUNS:
            groupes[nom].append(r)
            if nom=='offload' and r[0]==2017:
                postes[r[2]][r[4]['poste']] += 1
    profils = {2017:{},2018:{}}
    for nom in COMMUNS:
        train,test = [[r for r in groupes[nom] if r[0]==an] for an in profils]
        a,b = contexte(train,test)
        for an,rows,eta in [(2017,train,a),(2018,test,b)]:
            profils[an][nom] = residus(rows,eta)
    with initiative.open() as f:
        for r in csv.DictReader(f,delimiter=';'):
            for an in profils:
                profils[an].setdefault(r['axe'],{})[r['plid']] = (20,float(r['contraste_pp_'+str(an)]))
    return profils,{i:c.most_common(1)[0][0] for i,c in postes.items()}


def matrices(profils, noms, seuil):
    ids = sorted(set.intersection(*[{i for i,(n,_) in p[k].items() if n>=seuil}
                                    for p in profils.values() for k in noms]))
    return ids, [np.array([[p[k][i][1] for k in noms] for i in ids]) for p in profils.values()]


def standardiser(x):
    return (x-x.mean(0))/x.std(0)


def permutations(postes,n=5000):
    rng = np.random.default_rng(45)
    indices = np.tile(np.arange(len(postes)),(n,1))
    for poste in sorted(set(postes)):
        g = np.flatnonzero(np.asarray(postes)==poste)
        indices[:,g] = rng.permuted(indices[:,g],axis=1)
    return indices


def stabilite(a,b,indices):
    # Corrélations de rang, contrôle simultané sur toutes les paires hors diagonale.
    x,y = [standardiser(rankdata(m,axis=0)) for m in (a,b)]
    obs = x.T@y/len(x)
    masque = ~np.eye(x.shape[1],dtype=bool)
    maxima = []
    for bloc in np.array_split(indices,50):
        sims = x.T@y[bloc]/len(x)
        maxima.extend(np.max(abs(sims[:,masque]),axis=1))
    p = (1+(np.array(maxima)[:,None,None]>=abs(obs)).sum(0))/(1+len(indices))
    return obs,p


def reconnaissance(a,b,postes,indices=None):
    # Rang de la distance au vrai partenaire parmi ceux du même poste.
    dist = ((a[:,None,:]-b[None,:,:])**2).mean(2)
    scores = np.full(dist.shape,np.nan)
    for i,poste in enumerate(postes):
        g = np.flatnonzero(np.asarray(postes)==poste)
        if len(g)>1:
            scores[i,g] = (len(g)-rankdata(dist[i,g]))/(len(g)-1)
    valides = np.isfinite(scores.diagonal())
    n,score = int(valides.sum()),scores.diagonal()[valides].mean()
    if indices is None:
        return n,score
    simul = scores[np.arange(len(a)),indices][:,valides].mean(1)
    return n,score,(1+np.sum(simul>=score-1e-12))/(1+len(indices))


def ari_permute(a,b,indices):
    # Le nombre de paires par classe est invariant par permutation.
    k = max(max(a),max(b))+1
    def paires(x):
        return (x*(x-1)).sum(axis=-1)/2
    sa,sb = [paires(np.bincount(v)) for v in (a,b)]
    attendu = sa*sb/(len(a)*(len(a)-1)/2)
    comptes = np.array([np.bincount(a*k+b[ix],minlength=k*k) for ix in indices])
    scores = (paires(comptes)-attendu)/((sa+sb)/2-attendu)
    obs = adjusted_rand_score(a,b)
    return obs,(1+np.sum(scores>=obs-1e-12))/(1+len(indices))


def analyser(profils,postes,noms,seuil,sorties):
    ids,(x,y) = matrices(profils,noms,seuil)
    roles = [postes[i] for i in ids]
    indices = permutations(roles)
    a,b = [(m-x.mean(0))/x.std(0) for m in (x,y)]
    n,score = reconnaissance(a,b,roles)
    for nb in sorted({9,len(noms)}):
        for methode in ('standard','rangs'):
            m1,m2 = a[:,:nb],b[:,:nb]
            if methode=='rangs':
                m1,m2 = rankdata(m1,axis=0),rankdata(m2,axis=0)
            taille,taux,pval = reconnaissance(m1,m2,roles,indices)
            sorties['distances'].writerow([len(noms),seuil,len(ids),nb,methode,taille,
                                            round(taux,6),round(pval,6)])
    cle = [len(noms),seuil,len(ids)]
    print(cle,n,score)
    obs,p = stabilite(x,y,indices)
    for i,nom in enumerate(noms):
        for j,cible in enumerate(noms):
            sorties['liens'].writerow([*cle,nom,cible,round(obs[i,j],5),round(p[i,j],5) if i!=j else ''])
    modele = PCA().fit(a)
    for i,v in enumerate(modele.components_[:3]):
        rho = np.corrcoef(rankdata(a@v),rankdata(b@v))[0,1]
        sorties['axes'].writerow([*cle,i+1,round(modele.explained_variance_ratio_[i],5),
                                   round(rho,5),*np.round(v,5),*(['']*(11-len(noms)))])
    for k in (2,3,4,5):
        km = KMeans(n_clusters=k,n_init=50,random_state=45).fit(a)
        u,v = km.labels_,km.predict(b)
        ari,prob = ari_permute(u,v,indices)
        sorties['groupes'].writerow([*cle,n,round(score,5),k,min(np.bincount(u)),
                                     min(np.bincount(v,minlength=k)),round(np.mean(u==v),5),
                                     round(ari,5),round(prob,5)])


def main(xml,initiative,dest):
    profils,postes = donnees(xml,initiative)
    dest.mkdir(exist_ok=True,parents=True)
    noms = COMMUNS+['retard','blocage']
    entetes = dict(distances='inclus methode comparables taux p',liens='source cible rho p_max',axes='axe variance rho '+' '.join(noms),
                   groupes='comparables reconnaissance k min_train min_test accord ari p')
    with ExitStack() as stack:
        sorties = {}
        for cle,colonnes in entetes.items():
            f = stack.enter_context((dest/('croises_'+cle+'.csv')).open('w',newline=''))
            sorties[cle] = csv.writer(f,delimiter=';',lineterminator='\n')
            sorties[cle].writerow(('variables seuil joueurs '+colonnes).split())
        for seuil in (10,20,30):
            analyser(profils,postes,COMMUNS,seuil,sorties)
        analyser(profils,postes,noms,20,sorties)


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
