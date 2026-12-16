"""Historique des destinataires probables, avant chaque passe retenue."""
from collections import Counter, defaultdict
from itertools import groupby
from pathlib import Path
import sys

import numpy as np
from scipy.optimize import minimize
from scipy.special import softmax
from dynamique_spatiale import ecrire
from pls import holm
from prediction_inversion import comparer, par_match
from reseau import lire, ajuster

AXES = ('historique','repetition','reciprocite')


def variables(rows, p, figer=False):
    """Décalage du duo entre matchs puis deux indicatrices propres au match."""
    x = np.zeros((len(rows),15,3))
    ecarts, info = Counter(), Counter()
    ordre = sorted(range(len(rows)), key=lambda i:(rows[i]['jour'],rows[i]['match'],
                                                  rows[i]['contexte']['club'],rows[i]['index']))
    for _, indices in groupby(ordre,key=lambda i:rows[i]['jour']):
        journal = defaultdict(list)
        jour = list(indices)
        for i in jour:
            r = rows[i]
            club = r['contexte']['club']
            a = r['ids'][r['src']]
            for j,b in enumerate(r['ids']):
                k = club,a,b
                x[i,j,0] = ecarts[k]/(4+info[k])
            historique = journal[r['match'],club]
            for axe, role, autre in [(1,'src','dest'),(2,'dest','src')]:
                for prec in reversed(historique):
                    if (prec[role]==r['src'] and 0 < r['t']-prec['fin'] <= 60):
                        x[i,prec[autre],axe] = 1
                        break
            historique.append(r)
        for i in jour:
            r = rows[i]
            if figer and r['an']!=2017:
                continue
            for j,b in enumerate(r['ids']):
                k = r['contexte']['club'], r['ids'][r['src']], b
                ecarts[k] += int(r['dest']==j)-p[i,j]
                info[k] += p[i,j]*(1-p[i,j])
    return x


def modele(p, x, y, train):
    logits = np.full_like(p,-np.inf)
    np.log(p,out=logits,where=p>0)
    def objectif(beta):
        proba = softmax(logits[train]+x[train]@beta,axis=1)
        idx = np.arange(len(proba)),y[train]
        perte = -np.log(proba[idx]).sum()+.5*beta@beta
        proba[idx] -= 1
        return perte, np.einsum('ij,ijk->k',proba,x[train])+beta
    res = minimize(objectif,np.zeros(x.shape[2]),jac=True,method='L-BFGS-B',
                   options=dict(ftol=1e-12))
    if not res.success:
        raise ArithmeticError(res.message)
    return res.x, softmax(logits+x@res.x,axis=1)


def separer(rows):
    jours = Counter({r['match']:r['jour'] for r in rows if r['an']==2017})
    limite = sorted(jours.values())[len(jours)//2]
    base = [r for r in rows if r['jour']<limite]
    suite = [r for r in rows if r['jour']>=limite]
    if any(r['an']!=2017 for r in base):
        raise ValueError('Saisons incohérentes')
    return base, suite


def reference(rows):
    base, suite = separer(rows)
    # Le modèle des rôles ignore toutes les destinations des deux segments suivants.
    p = ajuster(base+[dict(r,an=2018) for r in suite],2)[len(base):]
    for segment in (base, [r for r in suite if r['an']==2017], [r for r in suite if r['an']==2018]):
        print(len(segment),len({r['match'] for r in segment}))
    return suite,p,ajuster(base+suite,2)[len(base):]


def bilan(rows,p,ref_complete):
    train = np.array([r['an']==2017 for r in rows])
    y = np.array([r['dest'] for r in rows])
    test = [r for r in rows if r['an']==2018]
    if {r['match'] for r in rows if r['an']==2017} & {r['match'] for r in test}:
        raise ValueError('Match partagé')
    groupes = dict(match=[r['match'] for r in test],passeur=[r['ids'][r['src']] for r in test])
    x = variables(rows,p)
    beta, complet = modele(p,x,y,train)
    _, fige = modele(p,variables(rows,p,True),y,train)
    # Transfert sans réajustement. Seuls les matchs de test déjà terminés alimentent les duos.
    transfert = ref_complete.copy()
    tr_test = ref_complete[~train]
    nouveaux = variables(test,tr_test)
    poids = tr_test*np.exp(nouveaux@beta)
    transfert[~train] = poids/poids.sum(axis=1,keepdims=True)
    comparaisons = [('transfert_128',transfert,ref_complete,''),('ensemble',complet,p,''),('contre_128',complet,ref_complete,''),('historique_fige',fige,
                     modele(p,x[:,:,1:],y,train)[1],beta[0])]
    for j,nom in enumerate(AXES):
        _, reduit = modele(p,np.delete(x,j,axis=2),y,train)
        comparaisons.append((nom,complet,reduit,beta[j]))
    tests = []
    for nom,avec,sans,coef in comparaisons:
        for unite,g in groupes.items():
            def perte(q):
                v = -np.log(q[~train][np.arange(len(test)),y[~train]])
                return par_match(v,g)
            a,b = perte(avec),perte(sans)
            tests.append(dict(axe=nom,unite=unite,n=len(a),passes=len(test),coef=coef,
                              sans=b.mean(),avec=a.mean(),**comparer(a-b)))
    for r,q in zip(tests,holm([r['p'] for r in tests])):
        r['p_holm'] = q
    descriptif = []
    for j in (1,2):
        flags = x[~train,:,j].astype(bool)
        selection = flags.any(axis=1)
        descriptif.append(dict(axe=AXES[j],occasions=int(selection.sum()),
             observe=int(flags[np.arange(len(test)),y[~train]].sum()),
             attendu=p[~train][flags].sum(),avec_memoire=complet[~train][flags].sum()))
    return tests, descriptif


def exporter(rows,p,ref_complete,out):
    out.mkdir(exist_ok=True,parents=True)
    for nom,table in zip(('memoire_passes','memoire_frequences'),bilan(rows,p,ref_complete)):
        with (out/(nom+'.csv')).open('w',newline='') as f:
            ecrire(f,table)


if __name__ == '__main__':
    rows = list(lire(Path(sys.argv[1]),Counter(),{}))
    exporter(*reference(rows),Path(sys.argv[2]))
