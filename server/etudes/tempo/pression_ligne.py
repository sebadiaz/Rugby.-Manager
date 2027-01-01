"""128–129. Scènes appariées. Les unités de vitesse sont standardisées et synthétiques."""
import csv
from math import sqrt
from random import Random
from statistics import mean, stdev
from pathlib import Path

HERE = Path(__file__).resolve().parent
N = 10000
METHODS = ("delai", "proche", "ligne", "corrige", "trois_phases", "deux_voisins")
CASES = ("normal", "attaque_rapide", "isolé", "vision_partielle", "imitée", "pression_faible")


def read(phases):
    """Trois phases déjà terminées. Aucune étiquette de cause dans les entrées."""
    corrected = []
    for delay, near, far, approach in phases:
        line = min(near, far) if far is not None else near
        corrected.append(line - approach)
    # Exiger un signal moyen des deux défenseurs. S'abstenir si trop peu de vues.
    both = [(a - v, b - v) for _, a, b, v in phases if b is not None]
    guard = min(mean(col) for col in zip(*both)) if len(both) >= 2 else float("-inf")
    return (delay, near, line, corrected[-1], mean(corrected), guard)


def pair(rng, case):
    # Même délai, mêmes erreurs, mêmes conditions de jeu dans les deux classes.
    bias = rng.gauss(0, .35)
    sides = [[], []]
    for _ in range(3):
        delay = rng.gammavariate(2, 30)
        attack = rng.gauss(1.2 if case == "attaque_rapide" else 0, .65)
        perceived = attack + rng.gauss(0, .35)
        common = bias + attack + rng.gauss(0, .35)
        near = common + rng.gauss(0, .7)
        far = common + rng.gauss(0, .7)
        hidden = case == "vision_partielle" and rng.random() < .7
        for label in (0, 1):
            shift = (1.2 if case != "pression_faible" else .45) * label
            if label == 0 and case == "imitée":
                shift = 1.2
            solo = 1.2 if label == 0 and case == "isolé" else 0
            sides[label].append((delay, near + shift + solo, None if hidden else far + shift, perceived))
    return tuple(read(side) for side in sides)


def sample(seed, case, n=N):
    rng = Random(seed)
    return [pair(rng, case) for _ in range(n)]


def calibrate():
    negatives = [a for a, _ in sample(12801, "normal")]
    return [sorted(col)[int(.95 * len(col)) - 1] for col in zip(*negatives)]


def metrics(data, j, limit, prevalence=.1):
    false = [a[j] > limit for a, b in data]
    true = [b[j] > limit for a, b in data]
    delta = [int(y) - int(x) for x, y in zip(false, true)]
    half = 1.96 * stdev(delta) / sqrt(len(delta))
    f, s = mean(false), mean(true)
    rate = prevalence * s + (1 - prevalence) * f
    precision = prevalence * s / rate if rate else None
    return [f, s, mean(delta), mean(delta) - half, mean(delta) + half, precision]


def main():
    limits = calibrate()
    with (HERE / "pression_ligne.csv").open("w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["cas", "indice", "seuil", "fausse_alerte", "sensibilite", "ecart",
                      "bas95", "haut95", "precision_si_10pct", "abstention"])
        for case in CASES:
            data = sample(12802, case)
            for i, method in enumerate(METHODS):
                out.writerow([case, method, limits[i], *metrics(data, i, limits[i]),
                              mean(a[i] == float("-inf") for a, _ in data)])


if __name__ == "__main__":
    main()
