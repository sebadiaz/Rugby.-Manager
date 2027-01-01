"""132–133. Deux mémoires locales et un témoin par permutation des trajectoires."""
from collections import deque
from math import sqrt
from random import Random
from statistics import mean, stdev
import csv
from feintes import Nine, HERE

N = 5000
BLOCKS = [(0, 4), (4, 12), (12, 24), (0, 24)]
RULES = ("premier", "recent", "selectif", "attente")


class Defender:
    def __init__(self, window=4):
        self.history = deque(maxlen=window)

    def probability(self):
        # Suit-il l'indication initiale ? Ne connaît pas la décision du duel courant.
        return .15 + .7 * (1 + sum(self.history)) / (2 + len(self.history))

    def observe(self, early, estimated_closed):
        if estimated_closed is not None:
            self.history.append(int(estimated_closed == early))


def draws(seed, n):
    rng = Random(seed)
    for _ in range(n):
        yield [(rng.randrange(2), rng.random(), rng.random(), rng.random(), rng.random())
               for _ in range(24)]


def play(seq, rule, adaptive, v9=1., vd=1., window=4, replay=None):
    nine, defender = Nine(), Defender(window)
    events = []
    for i, (closed, flip, cue, seen9, seen_d) in enumerate(seq):
        p = defender.probability() if adaptive else .5
        fake = flip < p if replay is None else replay[i]
        early = closed ^ int(fake)
        guess = nine.forecast(rule, early, .80, .10)
        wait = guess is None
        if wait:
            guess = closed ^ int(cue >= .80)
        # Avec deux options, le couloir joué révèle le couloir jugé fermé.
        events.append((fake, wait, int(guess == closed), int(guess == closed) - .10 * wait))
        nine.update(early, closed if seen9 < v9 else None)
        defender.observe(early, guess if seen_d < vd else None)
    return events


def interval(xs):
    mid = mean(xs)
    half = 1.96 * stdev(xs) / sqrt(len(xs))
    return mid, mid - half, mid + half


def evaluate(seed, v9=1., vd=1., window=4, n=N):
    sequences = list(draws(seed, n))
    for rule in RULES:
        active = [play(s, rule, True, v9, vd, window) for s in sequences]
        fixed = [play(s, rule, False, v9, vd, window) for s in sequences]
        # Permutation sans point fixe au sein de paires indépendantes.
        # Chaque trajectoire de feintes est utilisée exactement une fois.
        shuffled = [play(s, rule, False, v9, vd, window,
                         [e[0] for e in active[i ^ 1]]) for i, s in enumerate(sequences)]
        for lo, hi in BLOCKS:
            def utilities(paths):
                return [sum(r[3] for r in path[lo:hi]) / (hi-lo) for path in paths]
            a, b, c = map(utilities, (active, fixed, shuffled))
            gap = [x-y for x, y in zip(a, c)]
            pairs = [(gap[i]+gap[i+1])/2 for i in range(0, n, 2)]
            rates = [sum(e[j] for path in active for e in path[lo:hi]) / (n*(hi-lo))
                     for j in range(3)]
            yield [seed, v9, vd, window, rule, lo+1, hi,
                   *(round(x, 6) for x in (*rates, mean(a), mean(b), mean(c),
                       *interval([x-y for x,y in zip(a,b)]), *interval(pairs)))]


def main():
    with (HERE / "reciproque.csv").open("w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["graine","vision9","vision_def","memoire_def","regle","debut","fin",
                      "feinte","attente","lecture","utilite","fixe","permutation",
                      "gain_fixe","bas_f","haut_f","gain_perm","bas_p","haut_p"])
        out.writerows(evaluate(13209))
        for args in [(1,1,4), (.4,1,4), (1,.4,4), (.4,.4,4), (1,1,1), (1,1,12)]:
            out.writerows(evaluate(13309, *args))


if __name__ == "__main__":
    main()
