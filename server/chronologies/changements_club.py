"""Transport des profils individuels entre clubs, saisons anglaises 2017 et 2018."""
import csv
import sys
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

import numpy as np
from scipy.special import expit
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from latentes import lignes

CIBLES = ('offload', 'gain_ligne', 'soutien')


def feuilles(dossier, dates=None):
    clubs = defaultdict(set)
    noms = defaultdict(set)
    presences = set()
    for path in sorted(dossier.glob('*.xml')):
        r = ET.parse(path)
        date = datetime.strptime(r.find('.//FixData/Data').get('FxDate'), '%d/%m/%Y')
        saison = date.year - (date.month < 7)
        fx = next(r.iter('ActionRow')).get('FXID')
        if dates is not None:
            dates[fx] = date
        for p in r.iter('Player'):
            if int(p.get('MINS')) <= 0:
                continue
            ident, club = p.get('PLID'), p.get('Club')
            noms[ident].add((p.get('PLFORN'), p.get('PLSURN')))
            clubs[saison, ident].add(club)
            presences.add((fx, ident, club))
    return clubs, noms, presences


def cohortes(clubs, noms):
    groupes = {}
    for ident in noms:
        a, b = [clubs.get((s, ident), set()) for s in (2017, 2018)]
        if a and b:
            if len(a) != 1 or len(b) != 1 or len(noms[ident]) != 1:
                groupes[ident] = 'ambigu'
            else:
                groupes[ident] = 'stable' if a == b else 'change'
    return groupes


def effets(ids, y, p, variance=None):
    joueurs, index = np.unique(ids, return_inverse=True)
    u = np.bincount(index, weights=y-p)
    info = np.bincount(index, weights=p*(1-p))
    if variance is None:
        variance = max(0., (u @ u - info.sum()) / (info @ info))
    return dict(zip(joueurs, variance*u/(1+variance*info))), variance


def plis(rows, groupes):
    # Même règle de partition pour les deux cohortes, déterminée par le PLID seul.
    train = [r for r in rows if r[0] == 2017]
    test = [r for r in rows if r[0] == 2018 and groupes.get(r[2]) in ('stable', 'change')]
    for pli in range(5):
        base = [r for r in train if int(r[2]) % 5 != pli]
        hist = [r for r in train if int(r[2]) % 5 == pli]
        connus = {r[2] for r in hist}
        futur = [r for r in test if r[2] in connus]
        if not futur:
            continue
        enc = DictVectorizer()
        X = enc.fit_transform(r[4] for r in base)
        y = np.array([r[5] for r in base])
        modele = LogisticRegression(C=.25, max_iter=1500, tol=1e-7).fit(X, y)
        _, var = effets([r[2] for r in base], y, modele.predict_proba(X)[:, 1])
        ph = modele.predict_proba(enc.transform(r[4] for r in hist))[:, 1]
        logits = modele.decision_function(enc.transform(r[4] for r in futur))
        clubs = {r[3] for r in base}
        yield hist, ph, var, futur, logits, clubs


def previsions(rows, groupes):
    for hist, ph, var, futur, logits, clubs in plis(rows, groupes):
        postes = {(r[2], r[4]['poste']) for r in hist}
        corr, _ = effets([r[2] for r in hist], np.array([r[5] for r in hist]), ph, var)
        for r, z in zip(futur, logits):
            _, fx, ident, club, contexte, cible = r
            yield (groupes[ident], ident, fx, club, (ident, contexte['poste']) in postes,
                   club in clubs, cible, (expit(z)-cible)**2, (expit(z+corr[ident])-cible)**2)


def bilan(rows):
    _, ids, matchs, clubs, _, _, y, a, b = zip(*rows)
    delta = np.subtract(a, b)
    result = [len(set(ids)), len(set(matchs)), len(set(clubs)), len(y), sum(y),
              np.mean(a), np.mean(b), delta.mean(), 100*delta.mean()/np.mean(a)]
    rng = np.random.default_rng(39)
    for cle in (ids, matchs, clubs):
        _, ix = np.unique(cle, return_inverse=True)
        tot = np.bincount(ix, weights=delta)
        n = np.bincount(ix)
        if len(n) < 2:
            raise ValueError('Trop peu de groupes')
        if cle is ids:
            result.extend([np.mean(tot/n), np.min((tot.sum()-tot)/(n.sum()-n))])
        tirages = rng.integers(len(n), size=(20000, len(n)))
        gains = tot[tirages].sum(axis=1)/n[tirages].sum(axis=1)
        result.extend(np.quantile(gains, [.025, .975]))
    return result


def main(dossier, destination):
    clubs, noms, presences = feuilles(dossier)
    groupes = cohortes(clubs, noms)
    print(Counter(groupes.values()))
    donnees = defaultdict(list)
    for nom, r in lignes(dossier):
        if nom in CIBLES and r[1:4] in presences:
            donnees[nom].append(r)
    sorties = []
    for nom in CIBLES:
        predictions = list(previsions(donnees[nom], groupes))
        for groupe in ('change', 'stable'):
            obs = [r for r in predictions if r[0] == groupe]
            for filtre, echantillon in [('tous', obs), ('poste_deja_joue', [r for r in obs if r[4]]),
                                         ('poste_non_observe', [r for r in obs if not r[4]]),
                                         ('club_connu', [r for r in obs if r[5]])]:
                sorties.append([nom, groupe, filtre, *bilan(echantillon)])
    destination.mkdir(parents=True, exist_ok=True)
    with (destination/'changements_club.csv').open('w', newline='') as f:
        out = csv.writer(f, delimiter=';', lineterminator='\n')
        out.writerow(('indicateur groupe filtre joueurs matchs clubs occasions positifs brier_contexte '
                      'brier_joueur gain gain_pct gain_poids_egal gain_min_sans_un_joueur '
                      'ic_joueur_inf ic_joueur_sup ic_match_inf ic_match_sup ic_club_inf ic_club_sup').split())
        for row in sorties:
            out.writerow([round(x, 9) if isinstance(x, float) else x for x in row])


if __name__ == '__main__':
    main(*map(Path, sys.argv[1:]))
