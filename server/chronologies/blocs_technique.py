"""CCA, CCA régularisée et PLS-SVD entre gestes et réseau de passes."""
from pathlib import Path
import sys

import numpy as np
from dynamique_spatiale import ecrire
from facteurs_reseau import COMMUNS, RESEAU, centrer, cohorte, extraire, corriger
from profils_croises import permutations


def blanchir(x, methode):
    if methode == 'PLS':
        return np.eye(x.shape[1])
    val, vec = np.linalg.eigh(x.T@x/len(x))
    if methode == 'CCA_ridge':
        val = val+.1
    elif methode != 'CCA':
        raise ValueError(methode)
    if val.min()<1e-10:
        raise ValueError('Bloc singulier')
    return (vec/np.sqrt(val))@vec.T


def preparer(a, b, postes):
    train, test = [centrer(x,postes) for x in (a,b)]
    scale = train.std(0)
    if np.any(scale==0):
        raise ValueError('Variable constante')
    return tuple(np.split(x/scale,[len(COMMUNS)],axis=1) for x in (train,test))


def correlations(a,b):
    # Chaque colonne contient un tirage, déjà centré par poste.
    return (a*b).sum(0)/np.sqrt((a*a).sum(0)*(b*b).sum(0))


def simuler(train,test,methode,indices):
    x,y = train
    z,w = test
    a,b = blanchir(x,methode),blanchir(y,methode)
    # L'identité est le premier tirage. La même permutation de joueurs est
    # appliquée au réseau des deux saisons, jamais aux variables techniques.
    ordre = np.vstack([np.arange(len(x)),indices])
    resultats = []
    for debut in range(0,len(ordre),256):
        ix = ordre[debut:debut+256]
        u,_,vt = np.linalg.svd(a@(x.T@y[ix])@b,full_matrices=False)
        gauche = a@u[:,:,0].T
        droite = b@vt[:,0,:].T
        if debut==0:
            gx,dy = gauche[:,0],droite[:,0]
            sens = 1 if dy[np.argmax(abs(dy))]>=0 else -1
            poids = gx*sens,dy*sens
        t1,t2 = x@gauche,z@gauche
        r1 = np.einsum('ijk,ki->ji',y[ix],droite)
        r2 = np.einsum('ijk,ki->ji',w[ix],droite)
        resultats.append(np.column_stack([correlations(t1,r1),correlations(t2,r2),
                                          correlations(t1,r2)]))
    return poids,np.vstack(resultats)


def analyse(data,out,n=20000):
    tests,charges = [],[]
    for seuil in (10,20):
        ids,postes,(a,b) = cohorte(data,seuil)
        train,test = preparer(a,b,postes)
        indices = permutations(postes,n)
        for methode in ('CCA','CCA_ridge','PLS'):
            poids,sim = simuler(train,test,methode,indices)
            for k,periode in enumerate(('17_17','18_18','17_18')):
                rho = sim[0,k]
                p = (1+np.sum(abs(sim[1:,k])>=abs(rho)-1e-12))/(n+1)
                tests.append(dict(seuil=seuil,n=len(ids),methode=methode,
                                  technique_reseau=periode,r=rho,p=p))
            for j,noms in enumerate((COMMUNS,RESEAU)):
                v = poids[j]
                def liens(x):
                    return correlations(x,(x@v)[:,None])
                for nom,coef,r,s in zip(noms,v,liens(train[j]),liens(test[j])):
                    charges.append(dict(seuil=seuil,methode=methode,
                                   bloc=('technique','reseau')[j],variable=nom,
                                   poids=coef,charge17=r,charge18=s))
    corriger(tests)
    out.mkdir(exist_ok=True,parents=True)
    for suffixe,table in [('tests',tests),('charges',charges)]:
        with (out/('blocs_'+suffixe+'.csv')).open('w',newline='') as f:
            ecrire(f,table)


def prevoir(train, cible, postes):
    """Prédictions pour un joueur exclu de l'ajustement entre saisons."""
    d = len(COMMUNS)
    pertes = []
    for i,poste in enumerate(postes):
        masque = np.arange(len(postes))!=i
        voisins = masque & (postes==poste)
        if not voisins.any():
            raise ValueError('Poste sans témoin')
        x = train-train[voisins].mean(0)
        y = cible[:,d:]-cible[voisins,d:].mean(0)
        x[masque] = centrer(train[masque],postes[masque])
        y[masque] = centrer(cible[masque,d:],postes[masque])
        x /= x[masque].std(0)
        y /= y[masque].std(0)
        erreurs = [y[i]**2]
        for bloc in (x[:,:d],x[:,d:],x):
            a = bloc[masque]
            coef = np.linalg.solve(a.T@a+len(a)*np.eye(a.shape[1]),a.T@y[masque])
            erreurs.append((y[i]-bloc[i]@coef)**2)
        pertes.append(erreurs)
    return np.array(pertes)


def validation(data,out):
    table = []
    for seuil in (10,20):
        _,postes,(a,b) = cohorte(data,seuil)
        pertes = prevoir(a,b,postes)
        for j,nom in enumerate(['ensemble']+RESEAU):
            v = pertes.mean(2) if j==0 else pertes[:,:,j-1]
            m,t,r,c = v.mean(0)
            table.append(dict(seuil=seuil,n=len(a),indicateur=nom,poste=m,technique=t,
                              reseau=r,combine=c,gain_pct=100*(1-c/r)))
    with (out/'blocs_prevision.csv').open('w',newline='') as f:
        ecrire(f,table)


if __name__ == '__main__':
    data = extraire(Path(sys.argv[1]),Path(sys.argv[2]))
    out = Path(sys.argv[3])
    analyse(data,out)
    validation(data,out)
