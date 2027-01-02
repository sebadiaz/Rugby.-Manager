"""Contrôle de la marge sur de nouveaux tirages après exploration."""
from math import sqrt
from statistics import mean, stdev
import mouvement as m

def main():
    scenes = list(m.scenes(13910, 5000))
    for case in m.CASES:
        delta = []
        for s in scenes:
            a, b = [m.simulate(s, mode, case) == "accessible" for mode in ("acceleration", "marge")]
            delta.append(100 * (b - a))
        g = mean(delta)
        h = 1.96 * stdev(delta) / sqrt(len(delta))
        print(case, delta.count(100), delta.count(-100), round(g, 3), round(g-h, 3), round(g+h, 3))

if __name__ == "__main__":
    main()
