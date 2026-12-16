"""GLMM logistique par premier intervenant déclaré au poste 9."""
from pathlib import Path
import sys

import numpy as np
from scipy.optimize import minimize
from scipy.special import expit, logsumexp, roots_hermitenorm
from scipy.sparse import csr_matrix
from sklearn.linear_model import LogisticRegression

from effets_sortie import extraire, donnees, matrices
from dynamique_spatiale import ecrire
from prediction_inversion import comparer, par_match, pertes
from pls import holm


def grille(n, constante_seule=False):
    z, w = roots_hermitenorm(n)
    if constante_seule:
        return z, np.zeros_like(z), w/np.sqrt(2*np.pi)
    u, v = np.meshgrid(z, z)
    return u.ravel(), v.ravel(), np.outer(w, w).ravel()/(2*np.pi)


def ajuster(x, y, ids, z, n, depart, constante_seule=False):
    """Intégration jointe des deux effets gaussiens indépendants par PLID."""
    joueurs, idx = np.unique(ids, return_inverse=True)
    groupe = csr_matrix((np.ones(len(y)), (idx, np.arange(len(y)))))
    u, v, poids = grille(n, constante_seule)
    zv = z[:, None]*v
    signe = 2*y[:, None]-1

    def objectif(theta, posterior=False):
        beta = theta[:-2]
        eta = (x@beta)[:, None]+theta[-2]*u+theta[-1]*zv
        joint = groupe @ (-np.logaddexp(0., -signe*eta)) + np.log(poids)
        ll = logsumexp(joint, axis=1)
        post = np.exp(joint-ll[:, None])
        if posterior:
            return dict(zip(joueurs, post))
        residu = (expit(eta)-y[:, None])*post[idx]
        grad = x.T@residu.sum(axis=1)
        grad[1:] += beta[1:]
        perte = -ll.sum()+.5*(beta[1:]@beta[1:])
        return perte, np.r_[grad, residu.sum(axis=0)@u, (residu*zv).sum()]

    res = minimize(objectif, depart, jac=True, method='L-BFGS-B',
                   bounds=[(None,None)]*x.shape[1]+[(0,None),(0,None)],
                   options=dict(ftol=1e-11, maxiter=500))
    if not res.success:
        raise ArithmeticError(res.message)
    return res.x, objectif(res.x, True)


def prevoir(x, ids, z, n, theta, post, constante_seule=False):
    u, v, prior = grille(n, constante_seule)
    poids = np.array([post.get(pid, prior) for pid in ids])
    eta = (x@theta[:-2])[:, None]+theta[-2]*u+theta[-1]*z[:, None]*v
    return (poids*expit(eta)).sum(axis=1)


def plan(blocs, cible):
    contexte, clubs = [b.toarray() for b in blocs[:2]]
    return np.c_[np.ones(len(contexte)), contexte*np.sqrt(.1),
                 clubs*(.3 if cible=='inversion' else .1)]


def etude(rows, cible, n):
    train, test = [donnees(rows, cible, an) for an in (2017,2018)]
    _, cats, y, matchs = train
    _, cats2, y2, matchs2 = test
    if set(matchs) & set(matchs2):
        raise ValueError('Match partagé')
    ids, ids2 = cats[:,3], cats2[:,3]
    connus = np.isin(ids2, ids)
    a, b = matrices(train, test)
    x, x2 = plan(a, cible), plan(b, cible)
    init = LogisticRegression(tol=1e-8, max_iter=1000).fit(x[:,1:], y)
    depart = np.r_[init.intercept_, init.coef_[0], .15, 0.]
    base, post = ajuster(x, y, ids, np.zeros(len(y)), n, depart)
    ref = prevoir(x2, ids2, np.zeros(len(y2)), n, base, post)
    def loss(p):
        return par_match(pertes(y2[connus], p[connus]), matchs2[connus])
    fixe = init.predict_proba(x2[:,1:])[:,1]
    if base[-2] < 1e-5:
        base = np.r_[depart[:-2], 0., 0.]
        ref = fixe
    comparaison = loss(ref)-loss(fixe)
    stats = comparer(comparaison) if base[-2]>1e-5 else dict(delta=0.,bas='',haut='',p='')
    commun = dict(cible=cible, noeuds=n, train=len(y), joueurs_train=len(set(ids)),
                  test=len(y2), connus=int(connus.sum()), joueurs_communs=len(set(ids)&set(ids2)),
                  matchs=len(comparaison), positifs=int(y2[connus].sum()), sd_base=base[-2])
    yield dict(**commun, pente='intercept', sd_intercept=base[-2], sd_pente='',
               reference=loss(fixe).mean(), logloss=loss(ref).mean(), **stats, p_holm='')
    # Colonnes du contexte du chapitre 54, standardisées sur la première saison.
    for nom, col in [('score',-2), ('blocage',8), ('ralentissement',11)]:
        z = a[0][:,col].toarray().ravel()
        z2 = b[0][:,col].toarray().ravel()
        theta, post = ajuster(x, y, ids, z, n, np.r_[base[:-1],.12])
        if theta[-1] < 1e-5:
            theta = base.copy()
            pred = ref
        else:
            pred = prevoir(x2, ids2, z2, n, theta, post)
        diff = loss(pred)-loss(ref)
        stats = comparer(diff) if theta[-1] else dict(delta=0.,bas='',haut='',p='')
        yield dict(**commun, pente=nom, sd_intercept=theta[-2], sd_pente=theta[-1],
                   reference=loss(ref).mean(), logloss=loss(pred).mean(), **stats, p_holm='')


def analyse(rows, out, n=11):
    neuf = [r for r in rows if r['poste']=='9']
    bilan = [r for c in ('inversion','pied') for r in etude(neuf, c, n)]
    for r, q in zip(bilan, holm([1 if v['p']=='' else v['p'] for v in bilan])):
        if r['p']!='':
            r['p_holm'] = q
    with open(out,'w',newline='') as f:
        ecrire(f, bilan)


if __name__ == '__main__':
    analyse(list(extraire(Path(sys.argv[1]))), sys.argv[2], int(sys.argv[3]))
