"""125–126. Détection séquentielle sans connaissance du point de rupture."""
import csv
from math import log, sqrt
from random import Random
from statistics import mean, stdev
import tempo as t

CAL, TEST, SCENES = 12501, 12502, 12503
HORIZON = 8
RULES = ("direct", "confirme")
POLICIES = ("long", "court", "prudent", *RULES)


def signal(history):
    """Deux fenêtres disjointes. Un délai plus grand indique un ralentissement."""
    if len(history) < 12 or min(history[-12:]) <= 0:
        raise ValueError("Douze délais positifs sont nécessaires")
    return log(3 * sum(history[-3:]) / sum(history[-12:-3]))


class Reader:
    def __init__(self, limits):
        self.limits = limits
        self.history = []
        self.previous = 0.

    def observe(self, delay):
        if not 0 < delay < float("inf"):
            raise ValueError("Délai invalide")
        self.history = (self.history + [delay])[-12:]
        if len(self.history) < 12:
            return None
        z = signal(self.history)
        pair = min(self.previous, z) if min(self.previous, z) > 0 else max(
            self.previous, z) if max(self.previous, z) < 0 else 0.
        self.previous = z
        recent = sum(self.history[-3:]) / 3
        long = sum(self.history) / 12
        estimates = [long, recent, (recent + 45) / 2]
        alerts = []
        for stat, limit in zip((z, pair), self.limits):
            alert = int(stat > limit) - int(stat < -limit)
            alerts.append(alert)
            estimates.append(recent if alert else long)
        return (z, pair), alerts, estimates


def histories(seed, count):
    rng = Random(seed)
    for _ in range(count):
        prefix = rng.randint(12, 18)
        yield prefix, [rng.gammavariate(2, .5) for _ in range(prefix + HORIZON)]


def replay(sample, old, new, limits):
    prefix, noise = sample
    reader = Reader(limits)
    for i, x in enumerate(noise):
        state = reader.observe(x * (old if i < prefix else new))
        if i >= prefix:
            yield state


def calibrate(n=10000):
    maxima = [[], []]
    for sample in histories(CAL, n):
        series = list(replay(sample, 45, 45, (0, 0)))
        for j in range(2):
            maxima[j].append(max(abs(s[0][j]) for s in series))
    return tuple(sorted(col)[int(.95 * n) - 1] for col in maxima)


def evaluate(old, new, limits, scenes):
    first = [[0] * (HORIZON + 1) for _ in RULES]
    active = [[0] * HORIZON for _ in RULES]
    wrong = [0, 0]
    direction = 1 if new >= old else -1
    losses = {}
    truth = {m: t.weights(45, m, new) for m in (-2, -4)}
    for scene, sample in zip(scenes, histories(TEST, len(scenes))):
        series = list(replay(sample, old, new, limits))
        for j in range(2):
            alerts = [s[1][j] * direction for s in series]
            hits = [i for i, x in enumerate(alerts) if x == 1 or (old == new and x)]
            first[j][min(hits) + 1 if hits else 0] += 1
            wrong[j] += int(old != new and -1 in alerts)
            for i in hits:
                active[j][i] += 1
        for margin, w in truth.items():
            v = t.values(scene, w)
            optimum = max(v)
            for step in (1, 3, 6, 8):
                columns = losses.setdefault((margin, step), [[] for _ in POLICIES])
                for group, tau in zip(columns, series[step-1][2]):
                    choice = t.best(t.values(scene, t.weights(45, margin, tau)))
                    group.append(100 * (optimum - v[choice]))
    return first, active, wrong, losses


def summary(columns):
    for policy, col in zip(POLICIES, columns):
        delta = [x - y for x, y in zip(columns[0], col)]
        blocks = [mean(delta[i:i+t.PER_GROUP]) for i in range(0, len(col), t.PER_GROUP)]
        gain = mean(blocks)
        half = 1.96 * stdev(blocks) / sqrt(len(blocks))
        yield [policy, *(round(x, 6) for x in (mean(col), gain, gain-half, gain+half))]


def main():
    limits = calibrate()
    scenes = list(t.scenarios(SCENES))
    with (t.HERE / "detection.csv").open("w", newline="", encoding="utf-8") as f, (
            t.HERE / "decision.csv").open("w", newline="", encoding="utf-8") as g:
        det = csv.writer(f, lineterminator="\n")
        val = csv.writer(g, lineterminator="\n")
        det.writerow(["avant", "apres", "regle", "seuil", "n", "sans_signal", "sens_inverse"]
                     + [f"premier_{i}" for i in range(1, 9)] + [f"actif_{i}" for i in range(1, 9)])
        val.writerow(["avant", "apres", "marge", "rang", "politique", "regret_pp",
                      "gain_sur_long_pp", "bas95", "haut95"])
        for old, new in [(45, 45), (25, 75), (75, 25), (45, 60), (60, 45)]:
            first, active, wrong, losses = evaluate(old, new, limits, scenes)
            for j, rule in enumerate(RULES):
                det.writerow([old, new, rule, limits[j], len(scenes), first[j][0],
                              wrong[j], *first[j][1:], *active[j]])
            for key, columns in losses.items():
                for row in summary(columns):
                    val.writerow([old, new, *key, *row])


if __name__ == "__main__":
    main()
