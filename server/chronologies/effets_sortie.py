"""Attribution conditionnelle au premier intervenant après le ruck."""
from collections import Counter
from datetime import datetime
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.sparse import csr_matrix, hstack
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from decisions_neuf import chronologie
from dynamique_spatiale import situations, inversion, ecrire
from prediction_inversion import variables, par_match, pertes, comparer
from profils import joueur, sortie
from pls import holm


def extraire(xml):
    vus = set()
    for path in sorted(xml.glob('*.xml')):
        root = ET.parse(path)
        f = root.find('.//FixData/Data').attrib
        date = datetime.strptime(f['FxDate'], '%d/%m/%Y')
        saison = date.year - (date.month < 7)
        actions = [e.attrib for e in root.iter('ActionRow')]
        fx = actions[0]['FXID']
        if fx in vus or saison not in (2017, 2018):
            raise ValueError(path)
        vus.add(fx)
        scores, ok = chronologie(actions, f)
        if not ok:
            continue
        joueurs = {p.get('PLID'): p.attrib for p in root.iter('Player')}
        index = {a['ID']: i for i, a in enumerate(actions) if a['action']=='23'}
        for r in situations(actions, joueurs):
            j = sortie(actions, index[r['action_id']])
            if j is None or not joueur(actions[j], joueurs):
                continue
            pid = actions[j]['PLID']
            p = joueurs[pid]
            score, adv, dom = scores[fx+'-'+r['action_id']]
            yield dict(**r, saison=saison, score=score, dom=dom, adversaire=adv,
                       poste=p['PosID'], joueur=pid)


def contexte(r):
    a, b = variables(dict(r, marge=34 if r['marge'] is None else r['marge'],
                          passes_recent=str(r['passes_recent'])))
    x = r['x']
    return a+b+[int(r['marge'] is None), min(r['y'], 68-r['y']), x<=22, x>=78,
                max(0, x-50), r['score'], r['dom']]


def donnees(rows, cible, saison):
    selection = []
    for r in rows:
        if r['saison'] != saison:
            continue
        y = inversion(r, 5) if cible=='inversion' else int(r['cible_sortie']=='4')
        if y is not None:
            selection.append((contexte(r), [r['equipe'], r['adversaire'], r['poste'], r['joueur']],
                              y, r['match']))
    return tuple(map(np.asarray, zip(*selection)))


def matrices(train, test):
    norm = StandardScaler().fit(train[0])
    a, b = [[csr_matrix(norm.transform(data[0]))] for data in (train, test)]
    for cols in (slice(0,2), slice(2,3), slice(3,4)):
        enc = OneHotEncoder(handle_unknown='ignore').fit(train[1][:, cols])
        a.append(enc.transform(train[1][:, cols]))
        b.append(enc.transform(test[1][:, cols]))
    return a, b


def predire(a, b, y, sigmas):
    def matrice(blocs):
        return hstack([x*s for x,s in zip(blocs, sigmas) if s], format='csr')
    clf = LogisticRegression(C=1., tol=1e-7, max_iter=1500)
    clf.fit(matrice(a), y)
    if clf.n_iter_[0] >= clf.max_iter:
        raise ArithmeticError('Convergence')
    return clf.predict_proba(matrice(b))[:,1]


def evaluer(train, test, cible):
    x, cats, y, g = train
    if set(g) & set(test[3]):
        raise ValueError('Match partagé')
    folds = []
    for i, j in GroupKFold(5).split(x, y, g):
        folds.append((*matrices((x[i], cats[i]), (x[j], cats[j])), i, j))
    a, b = matrices(train, test)
    connus = np.isin(test[1][:,3], cats[:,3])
    print(cible, 'joueurs train, test, connus', len(set(cats[:,3])), len(set(test[1][:,3])),
          connus.sum(), 'postes', Counter(test[1][:,2]))
    sigmas = []
    precedent = None
    for niveau in ('contexte','clubs','poste','joueur'):
        def score(s):
            p = np.zeros(len(y))
            for u, v, i, j in folds:
                p[j] = predire(u, v, y[i], sigmas+[s])
            return par_match(pertes(y, p), g).mean()
        cv, sigma = min((score(s), s) for s in ((.316227766,) if not sigmas else (0.,.1,.3,.6,1.,2.)))
        sigmas.append(sigma)
        pred = predire(a, b, y, sigmas)
        loss = par_match(pertes(test[2], pred), test[3])
        r = dict(cible=cible, niveau=niveau, sigma=sigma, cv=cv, train=len(y),
                 matchs_train=len(set(g)), test=len(pred), matchs_test=len(loss),
                 positifs=int(test[2].sum()), connus=int(connus.sum()), logloss=loss.mean(),
                 brier=par_match((pred-test[2])**2, test[3]).mean(),
                 delta='', bas='', haut='', p='', p_holm='')
        if precedent is not None:
            r.update(comparer(loss-precedent))
        precedent = loss
        yield r


def analyse(rows, out):
    bilan = []
    for cible in ('inversion','pied'):
        bilan.extend(evaluer(donnees(rows, cible, 2017), donnees(rows, cible, 2018), cible))
    tests = [r for r in bilan if r['p']!='']
    for r, q in zip(tests, holm([r['p'] for r in tests])):
        r['p_holm'] = q
    with open(out, 'w', newline='') as f:
        ecrire(f, bilan)


if __name__ == '__main__':
    analyse(list(extraire(Path(sys.argv[1]))), sys.argv[2])
