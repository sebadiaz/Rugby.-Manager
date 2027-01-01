"""Études 121 et 122. Python >= 3.10, bibliothèque standard uniquement."""
import csv
from math import exp, sqrt
from pathlib import Path
from random import Random
from statistics import mean, stdev

ACTIONS = ("huit", "large", "neuf", "conserver", "pied", "drop")
SEED = 12109
GROUPS = 100
PER_GROUP = 200
HERE = Path(__file__).resolve().parent


def logistic(x):
    return 1 / (1 + exp(-x))


def scenarios(seed=SEED):
    """Un groupe partage le niveau du jeu à la main et du buteur."""
    rng = Random(seed)
    for _ in range(GROUPS):
        hand, boot = rng.gauss(0, .35), rng.gauss(0, .55)
        for _ in range(PER_GROUP):
            space = rng.gauss(0, .45)
            options = []
            # Log-cotes de marquer puis de garder si l'action ne marque pas.
            for attack, keep in [(-2, 1.2), (-1.85, .95), (-2.15, 1.05),
                                 (-3.9, 2.7), (-2, -1.2)]:
                skill = boot if keep < 0 else hand
                score = logistic(attack + skill + space + rng.gauss(0, .85))
                retain = (1 - score) * logistic(keep + rng.gauss(0, .55))
                options.append((score, retain))
            options.append((logistic(-.5 + boot + rng.gauss(0, .7)), 0.))
            yield tuple(options)


def another_window(seconds, tau):
    """Probabilité de finir deux étapes exponentielles de durée moyenne tau/2."""
    if seconds < 0 or tau <= 0:
        raise ValueError("Durées invalides")
    x = 2 * seconds / tau
    return max(0., 1 - (1 + x) * exp(-x))


def weights(seconds, margin, tau=45, retained=.25):
    """Valeurs d'un essai, drop, ballon gardé ou perdu, près des 22 adverses."""
    if margin not in (-2, -4) or not 0 <= retained <= 1:
        raise ValueError("Scénario hors étude")
    w = another_window(seconds, tau)

    def mix(points, last):
        return (1 - w) * last + w * logistic((margin + points) / (1.5 + sqrt(seconds / 60)))

    return (.25 * mix(5, 1) + .75 * mix(7, 1), mix(3, int(margin + 3 > 0)),
            mix(1.6, retained), mix(-.8, 0))


def values(scene, w):
    attempt, drop, kept, lost = w
    return [p * (drop if i == 5 else attempt) + r * kept + (1 - p - r) * lost
            for i, (p, r) in enumerate(scene)]


def best(v):
    return max(range(len(v)), key=v.__getitem__)


def study121(scenes, seconds, margin, tau=45, retained=.25):
    w = weights(seconds, margin, tau, retained)
    counts = [0] * len(ACTIONS)
    total = 0.
    for scene in scenes:
        v = values(scene, w)
        i = best(v)
        counts[i] += 1
        total += v[i]
    return [seconds, margin, tau, retained, round(another_window(seconds, tau), 7),
            *counts, round(100 * total / len(scenes), 6)]


def study122(scenes, seconds, margin, true_tau, assumed_tau):
    """Même situation et mêmes probabilités pour les deux politiques."""
    actual = weights(seconds, margin, true_tau)
    perceived = weights(seconds, margin, assumed_tau)
    losses = []
    changes = extra_drop = missed_drop = 0
    for scene in scenes:
        v = values(scene, actual)
        i, j = best(v), best(values(scene, perceived))
        losses.append(100 * (v[i] - v[j]))
        changes += i != j
        extra_drop += j == 5 and i != 5
        missed_drop += i == 5 and j != 5
    groups = [mean(losses[k:k + PER_GROUP]) for k in range(0, len(losses), PER_GROUP)]
    avg = mean(groups)
    half = 1.96 * stdev(groups) / sqrt(len(groups))
    return [seconds, margin, true_tau, assumed_tau, changes, extra_drop, missed_drop,
            round(avg, 6), round(avg - half, 6), round(avg + half, 6)]


def main():
    scenes = list(scenarios())
    with (HERE / "horloge.csv").open("w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["secondes", "marge", "tau", "q", "fenetre", *ACTIONS, "valeur_pct"])
        for margin in (-2, -4):
            for seconds in (120, 90, 60, 45, 30, 20, 15, 10, 5, 1, 0):
                out.writerow(study121(scenes, seconds, margin))
            for q in (.10, .40):
                for seconds in (30, 0):
                    out.writerow(study121(scenes, seconds, margin, retained=q))
    with (HERE / "lecture.csv").open("w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["secondes", "marge", "tau_vrai", "tau_percu", "changements",
                      "drops_en_trop", "drops_manques", "regret_pp", "bas95", "haut95"])
        for margin in (-2, -4):
            for tau in (25, 45, 75):
                for seconds in (120, 60, 45, 30, 15, 5, 0):
                    out.writerow(study122(scenes, seconds, margin, tau, 45))


if __name__ == "__main__":
    main()
