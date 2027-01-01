"""Études 134–135. Le 9 peut-il choisir le bon moment pour changer ?"""
import csv
from collections import deque
from random import Random
from statistics import mean
from reciproque import Defender, Nine, HERE, draws, interval

RULES = ("recent", "inverser", "decaler", "pause", "hasard", "attendre", "toujours")
N = 5000


def alarm(history):
    """Réponse stéréotypée et au moins trois erreurs sur quatre duels vus."""
    if len(history) < 4:
        return False
    follows = sum(f for f, ok in history)
    return follows != 2 and sum(ok for f, ok in history) <= 1


def play(seq, coins, rule, opponent, visibility, mask=None):
    nine, defender = Nine(), Defender()
    history = deque(maxlen=4)
    events = []
    next_change = 0
    for i, (closed, flip, cue, seen, _) in enumerate(seq):
        p = defender.probability() if opponent == "adaptatif" else float(opponent)
        early = closed ^ int(flip < p)
        base = nine.forecast("recent", early, .8, .10)
        trigger = alarm(history)
        reverse = ((rule == "inverser" and trigger) or
                   (rule == "decaler" and mask[i]) or
                   (rule == "pause" and trigger and i >= next_change) or
                   (rule == "hasard" and coins[i] < .5))
        if rule == "pause" and reverse:
            next_change = i + 5
        wait = rule == "toujours" or (rule == "attendre" and trigger)
        guess = (closed ^ int(cue >= .80)) if wait else (base ^ int(reverse))
        ok = int(guess == closed)
        events.append((ok, int(wait), int(reverse), int(trigger)))
        if seen < visibility:
            history.append((int(guess == early), ok))
            nine.update(early, closed)
        defender.observe(early, guess)
    return events


def evaluate(seed, opponent, visibility, n=N):
    if n < 2 or n % 2:
        raise ValueError("Nombre pair de séquences requis")
    rng = Random(seed + 1000)
    data = [(seq, [rng.random() for _ in seq]) for seq in draws(seed, n)]
    results = {}
    masks = []
    for rule in RULES:
        rows = []
        for i, (seq, coins) in enumerate(data):
            events = play(seq, coins, rule, opponent, visibility,
                          masks[i ^ 1] if rule == "decaler" else None)
            if rule == "inverser":
                masks.append([e[3] for e in events])
            rows.append(tuple(sum(c)/len(seq) for c in zip(*events)))
        results[rule] = rows
    for cost in (.10, .35):
        values = {k: [ok - cost*w for ok, w, _, _ in rows] for k, rows in results.items()}
        for rule, rows in results.items():
            summary = [mean(c) for c in zip(*rows)]
            for ref in ("recent", "decaler"):
                diff = [x-y for x, y in zip(values[rule], values[ref])]
                paired = [(diff[i]+diff[i+1])/2 for i in range(0,n,2)]
                yield [seed, opponent, visibility, cost, rule, ref,
                       *(round(x, 6) for x in (*summary, mean(values[rule]), *interval(paired)))]


def main():
    with (HERE / "variation.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(["graine","defenseur","visibilite","cout","regle","reference",
                         "lecture","attente","inversion","alerte","utilite","gain","bas95","haut95"])
        writer.writerows(evaluate(13409, "adaptatif", 1.))
        for opp, vis in [("adaptatif", 1.), ("adaptatif", .4), (.15, 1.), (.50, 1.), (.85, 1.)]:
            writer.writerows(evaluate(13509, opp, vis))


if __name__ == "__main__":
    main()
