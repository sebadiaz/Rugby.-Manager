"""Études 130 et 131. Choix binaire du 9 sur séquences appariées."""
import csv
from collections import deque
from math import sqrt
from pathlib import Path
from random import Random
from statistics import mean, stdev

HERE = Path(__file__).resolve().parent
N = 5000
CASES = {"franc": (.15, .15), "feinte": (.85, .85),
         "inverse": (.15, .85), "retour": (.85, .15), "aleatoire": (.5, .5)}
RULES = ("premier", "cumul", "recent", "attente", "selectif")
BLOCKS = ((0, 4), (4, 12), (12, 16), (16, 20), (20, 24))


class Nine:
    def __init__(self):
        self.all_seen = 0
        self.all_false = 0
        self.memory = deque(maxlen=4)

    def update(self, early, closed):
        if closed is None:
            return
        mismatch = int(early != closed)
        self.all_seen += 1
        self.all_false += mismatch
        self.memory.append(mismatch)

    def forecast(self, rule, early, late_accuracy, cost):
        """Renvoie le couloir estimé fermé, ou None si le 9 attend."""
        if rule == "premier":
            return early
        if rule == "attente":
            return None
        if rule == "cumul":
            p = (1 + self.all_false) / (3 + self.all_seen)
        elif rule in ("recent", "selectif"):
            p = (1 + sum(self.memory)) / (3 + len(self.memory))
        else:
            raise ValueError(rule)
        if rule == "selectif" and late_accuracy - cost > max(p, 1 - p):
            return None
        return 1 - early if p > .5 else early


def draws(seed, n):
    rng = Random(seed)
    for _ in range(n):
        yield [(rng.randrange(2), rng.random(), rng.random(), rng.random()) for _ in range(24)]


def play(sequence, rates, visibility=1., cost=.10, accuracy=.80):
    nine = Nine()
    rows = []
    for i, (closed, flip, cue, seen) in enumerate(sequence):
        early = closed ^ int(flip < rates[i >= 12])
        row = []
        for rule in RULES:
            guess = nine.forecast(rule, early, .80, cost)
            wait = guess is None
            if wait:
                guess = closed ^ int(cue >= accuracy)
            correct = int(guess == closed)
            row.append((correct, int(wait), correct - cost * wait))
        rows.append(row)
        nine.update(early, closed if seen < visibility else None)
    return rows


def run(case, visibility=1., cost=.10, accuracy=.80, seed=13009, n=N):
    stats = {(lo, hi, rule): [] for lo, hi in BLOCKS for rule in RULES}
    for sequence in draws(seed, n):
        rows = play(sequence, CASES[case], visibility, cost, accuracy)
        for lo, hi in BLOCKS:
            ref = sum(row[1][2] for row in rows[lo:hi]) / (hi - lo)
            for j, rule in enumerate(RULES):
                good, waits, value = (sum(c) / (hi - lo) for c in
                                      zip(*(r[j] for r in rows[lo:hi])))
                stats[lo, hi, rule].append((good, waits, value, value - ref))
    for (lo, hi, rule), sample in stats.items():
        good, waits, value, delta = zip(*sample)
        gain = mean(delta)
        half = 1.96 * stdev(delta) / sqrt(n)
        yield [seed, case, visibility, cost, accuracy, lo+1, hi, rule,
               *(round(x, 6) for x in (mean(good), mean(waits), mean(value),
                                      gain, gain-half, gain+half))]


def main():
    with (HERE / "feintes.csv").open("w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["graine", "profil", "visibilite", "cout", "fiabilite", "debut", "fin",
                      "regle", "bonne_lecture", "attente", "utilite", "gain_cumul", "bas95", "haut95"])
        for case in CASES:
            out.writerows(run(case))
        for params in ({}, {"visibility": .4}, {"accuracy": .6}, {"cost": .25}):
            out.writerows(run("inverse", seed=13109, **params))


if __name__ == "__main__":
    main()
