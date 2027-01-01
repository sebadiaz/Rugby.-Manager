"""127. Prédiction temporelle du retour du même plaqueur, sur données agrégées."""
from collections import Counter
import csv
from math import log
from pathlib import Path

HERE = Path(__file__).resolve().parent
MODELS = {"base": (), "echec": ("manque",), "temps": ("rapide",),
          "temps_echec": ("rapide", "manque"),
          "retrospectif": ("rapide", "manque", "min_m")}


def load():
    with (HERE / "distance_zones.csv").open(encoding="utf-8") as f:
        return [{k: int(v) for k, v in r.items() if v} for r in csv.DictReader(f)]


def fit(rows, fields):
    totals, positives = Counter(), Counter()
    for row in rows:
        key = tuple(row[k] for k in fields)
        totals[key] += row["n"]
        positives[key] += row["retours"]
    return {k: (positives[k] + .5) / (n + 1) for k, n in totals.items()}


def score(train, test, fields):
    probs = fit(train, fields)
    ll = brier = predicted = 0.
    n = sum(r["n"] for r in test)
    for r in test:
        p = probs[tuple(r[k] for k in fields)]
        yes, no = r["retours"], r["n"] - r["retours"]
        predicted += p * r["n"]
        ll -= yes * log(p) + no * log(1 - p)
        brier += yes * (1 - p)**2 + no * p**2
    return n, sum(r["retours"] for r in test), predicted / n, ll / n, brier / n


def main():
    rows = load()
    train = [r for r in rows if r["an"] == 2017]
    test = [r for r in rows if r["an"] == 2018]
    with (HERE / "retours.csv").open("w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["modele", "rapide", "manque", "n", "retours", "prediction", "logloss", "brier"])
        for name, fields in MODELS.items():
            out.writerow([name, "tous", "tous", *score(train, test, fields)])
        for fast in (0, 1):
            for missed in (0, 1):
                subset = [r for r in test if r["rapide"] == fast and r["manque"] == missed]
                out.writerow(["temps_echec", fast, missed, *score(train, subset, MODELS["temps_echec"])])


if __name__ == "__main__":
    main()
