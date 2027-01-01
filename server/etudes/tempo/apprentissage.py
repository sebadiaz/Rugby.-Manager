"""Études 123–124. Exécuter depuis server/etudes/tempo."""
import csv
from math import sqrt
from random import Random
from statistics import mean, stdev
import tempo as t

SEED = 12309
N = 12


def estimates(history):
    """Les entrées sont les seules durées déjà observées, de la plus ancienne à la plus récente."""
    if len(history) != N or any(d <= 0 for d in history):
        raise ValueError("Il faut douze durées positives")
    return {"fixe": 45., "moyenne": sum(history) / N,
            "recent": sum(history[-3:]) / 3,
            "prudent": (sum(history[-3:]) + 3 * 45) / 6}


def samples():
    rng = Random(SEED)
    for scene in t.scenarios():
        yield scene, tuple(rng.gammavariate(2, .5) for _ in range(N))


def evaluate(data, old, current, n_new, margin, seconds):
    # Le rythme courant intervient dans la notation et la génération, jamais dans estimates.
    truth = t.weights(seconds, margin, current)
    loss = {k: [] for k in estimates([45] * N)}
    drops = dict.fromkeys(loss, 0)
    for scene, noise in data:
        history = [z * (old if i < N - n_new else current) for i, z in enumerate(noise)]
        scores = t.values(scene, truth)
        for k, tau in estimates(history).items():
            choice = t.best(t.values(scene, t.weights(seconds, margin, tau)))
            loss[k].append(100 * (max(scores) - scores[choice]))
            drops[k] += choice == 5
    for k, series in loss.items():
        delta = [a - b for a, b in zip(loss["fixe"], series)]
        groups = [mean(delta[i:i+t.PER_GROUP]) for i in range(0, len(delta), t.PER_GROUP)]
        gain = mean(groups)
        half = 1.96 * stdev(groups) / sqrt(len(groups))
        yield [old, current, n_new, margin, seconds, k, drops[k],
               *(round(x, 6) for x in (mean(series), gain, gain-half, gain+half))]


def main():
    data = list(samples())
    with (t.HERE / "apprentissage.csv").open("w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["avant", "actuel", "n_apres", "marge", "secondes", "politique",
                      "drops", "regret_pp", "gain_pp", "bas95", "haut95"])
        for margin in (-2, -4):
            for old, current in [(25, 25), (45, 45), (75, 75), (25, 75), (75, 25)]:
                for n in ([12] if old == current else [0, 1, 2, 3, 6, 9]):
                    out.writerows(evaluate(data, old, current, n, margin, 45))


if __name__ == "__main__":
    main()
