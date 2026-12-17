"""Comparer profil historique, mises à jour et tendance sur les mêmes matchs futurs."""
import csv
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
from scipy.special import expit

from changements_club import CIBLES, bilan, cohortes, feuilles, plis
from latentes import lignes


def rangs(presences, dates):
    jours = defaultdict(set)
    for fx, ident, _ in presences:
        date = dates[fx]
        if date.year - (date.month < 7) == 2018:
            jours[ident].add(date)
    return {(ident, date): i for ident, ds in jours.items()
            for i, date in enumerate(sorted(ds), 1)}


def profils(blocs, var):
    # Chaque bloc contient la somme des résidus et l'information logistique.
    (u, i), (a, j), (b, k) = blocs
    ancien = var*u/(1+var*i)
    trois = var*(u+a)/(1+var*(i+j))
    six = var*(u+a+b)/(1+var*(i+j+k))
    # Contraste centré sur l'information, indépendant du niveau au premier ordre.
    if min(j, k) <= 0:
        return None
    pente = var*(j*b-k*a)/(j+k+var*j*k)
    return ancien, trois, six, six+pente*j/(j+k)


def observations(rows, groupes, dates, rang):
    for hist, ph, var, futur, logits, _ in plis(rows, groupes):
        stats = defaultdict(lambda: np.zeros((3, 2)))
        for r, p in zip(hist, ph):
            stats[r[2]][0] += (r[5]-p, p*(1-p))
        suite = []
        for r, z in zip(futur, logits):
            _, fx, ident, club, _, y = r
            n = rang[ident, dates[fx]]
            if n <= 6:
                p = expit(z)
                stats[ident][1+(n > 3)] += (y-p, p*(1-p))
            else:
                suite.append((ident, fx, club, y, z))
        for ident, fx, club, y, z in suite:
            offsets = profils(stats[ident], var)
            if offsets is not None:
                pertes = (expit(z + np.array(offsets))-y)**2
                yield groupes[ident], ident, fx, club, y, pertes


def main(dossier, destination):
    dates = {}
    clubs, noms, presences = feuilles(dossier, dates)
    groupes = cohortes(clubs, noms)
    rang = rangs(presences, dates)
    donnees = defaultdict(list)
    for nom, r in lignes(dossier):
        if nom in CIBLES and r[1:4] in presences:
            donnees[nom].append(r)
    sorties = []
    for nom in CIBLES:
        obs = list(observations(donnees[nom], groupes, dates, rang))
        for groupe in ('change', 'stable'):
            for test, a, b in [('trois_vs_ancien', 0, 1), ('six_vs_ancien', 0, 2),
                               ('six_vs_trois', 1, 2), ('tendance_vs_six', 2, 3)]:
                lignes_test = [(g, i, f, c, None, None, y, pertes[a], pertes[b])
                               for g, i, f, c, y, pertes in obs if g == groupe]
                sorties.append([nom, groupe, test, *bilan(lignes_test)])
    destination.mkdir(parents=True, exist_ok=True)
    with (destination/'apprentissage.csv').open('w', newline='') as f:
        out = csv.writer(f, delimiter=';', lineterminator='\n')
        out.writerow(('indicateur groupe comparaison joueurs matchs clubs occasions positifs '
                      'brier_reference brier_variante gain gain_pct gain_poids_egal gain_min_sans_un_joueur '
                      'ic_joueur_inf ic_joueur_sup ic_match_inf ic_match_sup ic_club_inf ic_club_sup').split())
        for row in sorties:
            out.writerow([round(x, 9) if isinstance(x, float) else x for x in row])


if __name__ == '__main__':
    main(*map(Path, sys.argv[1:]))
