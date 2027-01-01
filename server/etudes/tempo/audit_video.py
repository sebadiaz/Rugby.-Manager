"""Audit facultatif des annotations de la révision 2458f8c. Voir étude 127."""
import csv
import sys

def runs(rows, strict):
    last = None
    lengths = []
    for row in rows:
        if strict and row["strict"] != "1":
            last = None
            continue
        if last != (row["match"], row["debut"]):
            lengths.append(0)
        lengths[-1] += 1
        last = row["match"], row["suivant"]
    return lengths

if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for strict in (False, True):
        lengths = runs(rows, strict)
        print(strict, sum(lengths), len(lengths), max(lengths), sum(n >= 12 for n in lengths))
