"""PLS2 et Ridge en validation imbriquée, inférence séparée sur les gestes."""
from collections import Counter
import csv
from pathlib import Path
import sys

import numpy as np
from scipy.stats import rankdata, t
from sklearn.cross_decomposition import PLSRegression
from sklearn.model_selection import KFold, RepeatedKFold

from multivariee import predictions
from profils_croises import COMMUNS, donnees, matrices, permutations, standardiser

FORCES = (.01,.1,1.,10.,100.)
MODELES = ('moyenne','geste','acp3','pls3','pls2_cv','ridge_cv','ridge_croise_cv')


def holm(p):
    ordre = np.argsort(p)
    corriges = np.empty(len(p))
    corriges[ordre] = np.minimum(1,np.maximum.accumulate(np.asarray(p)[ordre]*np.arange(len(p),0,-1)))
    return corriges


def chemin(x,y,test):
    """Les k premières directions de la déflation PLS2 ne dépendent pas des suivantes."""
    pls = PLSRegression(n_components=x.shape[1],scale=False,max_iter=2000,tol=1e-9).fit(x,y)
    contributions = (test@pls.x_rotations_)[:,:,None]*pls.y_loadings_.T[None,:,:]
    return np.cumsum(contributions,axis=1).transpose(1,0,2)


def candidats(x,y,test):
    a,c = standardiser(x),standardiser(y)
    b = (test-x.mean(0))/x.std(0)
    n,d = x.shape
    gram,cov = a.T@a/n,a.T@c/n
    ridge,croise = [],[]
    for force in FORCES:
        penalite = np.eye(d)*force
        ridge.append(b@np.linalg.solve(gram+penalite,cov))
        cols = []
        for j in range(d):
            p = penalite.copy()
            p[j,j] = 0.
            cols.append(b@np.linalg.solve(gram+p,cov[:,j]))
        croise.append(np.column_stack(cols))
    return chemin(a,c,b),np.array(ridge),np.array(croise)


def selection(x,y,seed):
    erreurs = [np.zeros(k) for k in (x.shape[1],len(FORCES),len(FORCES))]
    for tr,va in KFold(5,shuffle=True,random_state=seed).split(x):
        cible = (y[va]-y[tr].mean(0))/y[tr].std(0)
        for e,p in zip(erreurs,candidats(x[tr],y[tr],x[va])):
            e += ((p-cible)**2).sum((1,2))
    return [int(np.argmin(e)) for e in erreurs]


def valider(x,y,repetitions=20):
    pertes = np.zeros((len(MODELES),*x.shape))
    choix = [Counter() for _ in range(3)]
    cv = RepeatedKFold(n_splits=5,n_repeats=repetitions,random_state=47)
    for i,(tr,va) in enumerate(cv.split(x)):
        ref,m,s = predictions(x[tr],y[tr],x[va])
        indices = selection(x[tr],y[tr],4800+i)
        variantes = candidats(x[tr],y[tr],x[va])
        preds = [*ref[:3],variantes[0][2]]
        for j,k in enumerate(indices):
            choix[j][k+1 if j==0 else FORCES[k]] += 1
            preds.append(variantes[j][k])
        pertes[:,va,:] += (np.array(preds)-(y[va]-m)/s)**2
    return pertes/repetitions,choix


def inference(x,y,postes):
    """Tests bilatéraux de rang puis coefficients OLS standardisés et covariance HC3."""
    a,b = [standardiser(rankdata(m,axis=0)) for m in (x,y)]
    rho = a.T@b/len(a)
    comptes = np.ones_like(rho)
    for ix in np.array_split(permutations(postes,49999),250):
        comptes += (abs(a.T@b[ix]/len(a))>=abs(rho)-1e-12).sum(0)
    p = comptes/50000
    X = np.column_stack((np.ones(len(x)),standardiser(x)))
    Y = standardiser(y)
    inv = np.linalg.pinv(X)
    coef = inv@Y
    h = (X*inv.T).sum(1)
    erreurs = (Y-X@coef)/(1-h[:,None])
    se = np.sqrt((inv**2)@(erreurs**2))[1:]
    coef = coef[1:]
    ddl = len(X)-X.shape[1]
    largeur = t.ppf(.975,ddl)*se
    pc = 2*t.sf(abs(coef/se),ddl)
    return rho,p,coef,coef-largeur,coef+largeur,pc


def vip(x,y):
    """Importance descriptive dans la projection à trois composantes."""
    modele = PLSRegression(n_components=3,scale=False,tol=1e-9,max_iter=2000)
    modele.fit(standardiser(x),standardiser(y))
    w = modele.x_weights_**2
    importance = (modele.x_scores_**2).sum(0)*(modele.y_loadings_**2).sum(0)
    return np.sqrt(x.shape[1]*(w/w.sum(0))@importance/importance.sum())


def familles(p):
    diag = np.eye(len(p),dtype=bool)
    corr = np.zeros_like(p)
    for g in (diag,~diag):
        corr[g] = holm(p[g])
    return corr


def main(xml,initiative,dest):
    profils,postes = donnees(xml,initiative)
    dest.mkdir(exist_ok=True,parents=True)
    ids,(x,y) = matrices(profils,COMMUNS,20)
    rho,p,b,lo,hi,pc = inference(x,y,[postes[i] for i in ids])
    poids = vip(x,y)
    donnees_tests = (rho,p,familles(p),b,lo,hi,pc,familles(pc))
    with (dest/'pls_variables.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('source cible rho p_permutation p_holm beta_hc3 inf sup p_hc3 p_hc3_holm vip_pls3_source'.split())
        for i,nom in enumerate(COMMUNS):
            for j,cible in enumerate(COMMUNS):
                out.writerow([nom,cible,*[format(v[i,j],'.7g') for v in donnees_tests],round(poids[i],6)])
    with (dest/'pls_comparaison.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('seuil joueurs cible modele erreur gain_vs_geste_pct inf sup reglages_sur_100'.split())
        for seuil in (20,10,30):
            ids,(x,y) = matrices(profils,COMMUNS,seuil)
            pertes,choix = valider(x,y)
            ix = np.random.default_rng(47).integers(len(ids),size=(10000,len(ids)))
            for j,cible in enumerate(['ensemble',*COMMUNS]):
                e = pertes.mean(2) if j==0 else pertes[:,:,j-1]
                for k,modele in enumerate(MODELES):
                    gain = 100*(1-e[k].mean()/e[1].mean())
                    sims = 100*(1-e[k,ix].mean(1)/e[1,ix].mean(1))
                    reg = str(dict(sorted(choix[k-4].items()))) if k>=4 and j==0 else ''
                    out.writerow([seuil,len(ids),cible,modele,*np.round([e[k].mean(),gain,
                                 *np.quantile(sims,[.025,.975])],6),reg])
            f.flush()


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
