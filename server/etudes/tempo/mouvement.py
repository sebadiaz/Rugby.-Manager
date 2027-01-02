"""138–139. Projection 2D indépendante, sans dépendance externe."""
from math import hypot, sqrt
from random import Random
from statistics import mean, stdev
from pathlib import Path
import csv

HERE = Path(__file__).resolve().parent
MODES = ("actuelle", "vitesse", "acceleration", "marge")
CASES = {"reference": (1., 1., .35), "sans_erreur": (1., 1., 0.),
         "attaque_fatiguee": (.8, 1., .35), "defense_fatiguee": (1., .8, .35),
         "imprecision": (1., 1., .85), "cumul": (.8, 1., .85)}


def flight(x, y):
    return min(1., max(.12, hypot(x, y) / 20))


def scenes(seed, n):
    rng = Random(seed)
    for i in range(n):
        yield (rng.choice((5, 10, 15, 20)), rng.uniform(1, 5), rng.uniform(3, 12),
               rng.uniform(.2, .8), rng.uniform(1, 4), rng.uniform(2, 5),
               rng.uniform(3, 6), rng.uniform(0, 2), rng.uniform(0, 1.5),
               rng.gauss(0, 1), rng.gauss(0, 1))


def target(mode, x, width, v, a):
    if mode == "actuelle":
        return x
    if mode == "vitesse":
        a = 0.
    cap = -.4 if mode == "marge" else 0.
    aim = x
    for _ in range(16):
        t = flight(aim, width)
        aim = min(cap, x + v*t + .5*a*t*t)
    return aim


def closest(x, y, v, a, end_x, end_y, duration, steps=32):
    # Approximation par segments, position exacte aux extrémités.
    # Erreur maximale par corde : a*(duration/steps)^2/8.
    vx, vy = v + end_x / duration, end_y / duration
    dt = duration / steps
    best = float("inf")
    for k in range(steps):
        t = k * dt
        rx, ry = x - vx*t - .5*a*t*t, y - vy*t
        sx = vx + a*(t + .5*dt)
        u = max(0., min(dt, (rx*sx + ry*vy) / (sx*sx + vy*vy)))
        best = min(best, hypot(rx - sx*u, ry - vy*u))
    return best


def simulate(scene, mode, condition, delay=.2, radius=1.5, reach=1., steps=32):
    width, depth, gap, fraction, vp, vr, vd, ar, ad, ex, ey = scene
    attack, defense, sigma = CASES[condition]
    release = attack * vp * delay
    x = -depth + attack*(vr*delay + .5*ar*delay**2) - release
    if x > 0:
        return "devant"
    v, a = attack*(vr + ar*delay), attack*ar
    goal = target(mode, x, width, v, a)
    bx, by = goal + sigma*ex, width + sigma*ey
    duration = flight(bx, by)
    if bx > 0:
        return "cible_avancee"
    dx = gap - defense*(vd*delay + .5*ad*delay**2) - release
    distance = closest(dx, width*fraction, defense*(vd+ad*delay), defense*ad,
                       bx, by, duration, steps)
    miss = hypot(x + v*duration + .5*a*duration**2 - bx, width - by)
    if distance <= radius:
        return "proximite"
    return "accessible" if miss <= reach else "hors_portee"


def main():
    from collections import Counter
    with (HERE / "resultats_mouvement.csv").open("w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        labels = ["devant", "cible_avancee", "proximite", "hors_portee", "accessible"]
        out.writerow(["graine","cas","delai","rayon","portee","mode","largeur","n",
                      *labels,"gain_pp","bas95","haut95"])
        for seed in (13809, 13909):
            data = list(scenes(seed, 5000))
            settings = [(case,.2,1.5,1.) for case in CASES]
            settings += [("reference", d, r, h) for d,r,h in
                         [(0,1.5,1.),(.4,1.5,1.),(.2,1.,1.),(.2,2.,1.),(.2,1.5,.75),(.2,1.5,1.25)]]
            for case,d,r,h in settings:
                for mode in MODES:
                    results = [simulate(s,mode,case,d,r,h) for s in data]
                    if mode == "actuelle":
                        baseline = results
                    for width in (0,5,10,15,20):
                        ids = [i for i,s in enumerate(data) if not width or s[0]==width]
                        counts = Counter(results[i] for i in ids)
                        delta = [100*((results[i]=="accessible")-(baseline[i]=="accessible")) for i in ids]
                        gain = mean(delta)
                        half = 1.96*stdev(delta)/sqrt(len(ids))
                        out.writerow([seed,case,d,r,h,mode,width,len(ids),*(counts[k] for k in labels),
                                      *(round(z,5) for z in (gain,gain-half,gain+half))])


if __name__ == "__main__":
    main()
