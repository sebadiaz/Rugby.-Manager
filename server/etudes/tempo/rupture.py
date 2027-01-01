"""Comparer la limite à droite de zéro à la dernière phase sur le même tirage."""
import tempo as t

for margin in (-2, -4):
    # Ancienne convention : prolonger la logistique jusqu'à zéro seconde positive.
    def live(points):
        return t.logistic((margin + points) / 1.5)

    before = (.25 * live(5) + .75 * live(7), live(3), live(1.6), live(-.8))
    last = t.weights(0, margin)
    pairs = [(t.best(t.values(s, before)), t.best(t.values(s, last))) for s in t.scenarios()]
    print(margin, len(pairs), sum(i == 5 for i, j in pairs),
          sum(j == 5 for i, j in pairs), sum(i != j for i, j in pairs))
