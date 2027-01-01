"""Validation intersaison des probabilités d'inversion au ruck (chapitre 53)."""
import csv
import gzip
import sys
import warnings

import numpy as np
from scipy.stats import t
from sklearn.cross_decomposition import PLSRegression
from sklearn.exceptions import ConvergenceWarning
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import GroupKFold
from sklearn.preprocessing import StandardScaler

from dynamique_spatiale import inversion, ecrire
from pls import holm


def variables(r):
    m = float(r['marge'])
    # Effet non linéaire de la marge, identique pour les deux jeux de variables.
    contexte = [m, (m-34)**2, float(r['x']), float(r['seconde']), int(r['periode']=='2')]
    historique = [float(r[k]) for k in ('phases','gain_2','gain_recent','bloque',
                  'lateral_cumule','duree_2','variation_duree','progression_s')]
    dy = float(r['lateral_recent'])
    historique.extend([abs(dy), np.sign(dy)*float(r['lateral_net']),
                       int(r['passes_recent']=='1'), int(r['passes_recent']=='2'),
                       float(r['meme_porteur'] or 0), int(not r['meme_porteur'])])
    return contexte, historique


def lire(path):
    data = {2017: [], 2018: []}
    with gzip.open(path, 'rt') as f:
        for r in csv.DictReader(f):
            r['lateral_recent'] = int(r['lateral_recent'])
            r['cible_dy'] = int(r['cible_dy']) if r['cible_dy'] else None
            y = inversion(r, 5)
            if y is not None:
                a, b = variables(r)
                data[int(r['saison'])].append((a, b, y, r['match']))
    train, test = [tuple(map(np.asarray, zip(*rows))) for rows in data.values()]
    if set(train[3]) & set(test[3]):
        raise ValueError('Match dans les deux saisons')
    return train, test


def predire(x, y, z, modele, reglage):
    scale = StandardScaler().fit(x)
    x, z = scale.transform(x), scale.transform(z)
    if modele == 'PLS':
        pls = PLSRegression(n_components=reglage, scale=False).fit(x, y)
        x, z = pls.transform(x), pls.transform(z)
        clf = LogisticRegression(C=1e8)
    elif modele == 'ElasticNet':
        clf = LogisticRegression(C=reglage, solver='saga', l1_ratio=.5, random_state=53)
    else:
        clf = LogisticRegression(C=reglage)
    clf.set_params(max_iter=5000, tol=1e-6)
    return clf.fit(x, y).predict_proba(z)[:, 1]


def pertes(y, p):
    return -np.log(np.clip(np.where(y, p, 1-p), 1e-15, 1))


def par_match(v, groupes):
    _, idx = np.unique(groupes, return_inverse=True)
    return np.bincount(idx, weights=v)/np.bincount(idx)


def valider(x, y, g, z, modele):
    folds = list(GroupKFold(5).split(x, y, g))
    def score(param):
        p = np.zeros(len(y))
        for tr, va in folds:
            p[va] = predire(x[tr], y[tr], x[va], modele, param)
        return par_match(pertes(y, p), g).mean()
    grille = range(1, min(10, np.linalg.matrix_rank(x-x.mean(axis=0)))+1) if modele=='PLS' else (.001,.01,.1,1,10)
    cv, choix = min((score(param), param) for param in grille)
    return choix, cv, predire(x, y, z, modele, choix)


def bilan(train, test):
    a, b, y, g = train
    c, d, cible, groupes = test
    lignes = []
    refs = {}
    for modele in ('Ridge','ElasticNet','PLS'):
        for nom, x, z in [('contexte', a, c), ('enrichi', np.c_[a,b], np.c_[c,d])]:
            choix, cv, p = valider(x, y, g, z, modele)
            loss = par_match(pertes(cible, p), groupes)
            r = dict(modele=modele, variables=nom, reglage=choix, cv=cv,
                     logloss=loss.mean(), brier=par_match((p-cible)**2, groupes).mean(),
                     auc=roc_auc_score(cible, p), delta='', bas='', haut='', p='', p_holm='')
            refs[modele, nom] = loss
            if nom=='contexte':
                ref = loss
            else:
                r.update(comparer(loss-ref))
            lignes.append(r)
    lignes.append(dict(modele='PLS-Ridge', variables='enrichi',
                       **comparer(refs['PLS','enrichi']-refs['Ridge','enrichi'])))
    tests = [r for r in lignes if r['p'] != '']
    for r, p in zip(tests, holm([r['p'] for r in tests])):
        r['p_holm'] = p
    return lignes


def comparer(diff):
    se = diff.std(ddof=1)/np.sqrt(len(diff))
    q = t.ppf(.975, len(diff)-1)*se
    delta = diff.mean()
    p = 2*t.sf(abs(delta)/se, len(diff)-1) if se else float(delta == 0)
    return dict(delta=delta, bas=delta-q, haut=delta+q, p=p)


if __name__ == '__main__':
    warnings.simplefilter('error', ConvergenceWarning)
    train, test = lire(sys.argv[1])
    print([(len(y), len(set(g))) for _, _, y, g in (train, test)])
    with open(sys.argv[2], 'w', newline='') as f:
        ecrire(f, bilan(train, test))
