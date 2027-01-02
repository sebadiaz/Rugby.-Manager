import csv
import unittest
from math import hypot
import mouvement as m


class TestMovement(unittest.TestCase):
    def test_flight(self):
        self.assertEqual(m.flight(0, 1), .12)
        self.assertEqual(m.flight(0, 10), .5)
        self.assertEqual(m.flight(0, 24), 1.)

    def test_crossing_137(self):
        self.assertAlmostEqual(m.closest(4, 10, 8, 0, 0, 20, 1), 0)

    def test_acceleration(self):
        # x(0.5) = 2.25 - 4*0.5 - 0.5*2*0.5**2
        self.assertAlmostEqual(m.closest(2.25, 10, 4, 2, 0, 20, 1), 0)

    def test_target(self):
        for scene in m.scenes(44, 100):
            w, depth, _, _, _, v, _, a = scene[:8]
            for mode, cap in [("acceleration", 0), ("marge", -.4)]:
                x = m.target(mode, -depth, w, v, a)
                t = m.flight(x, w)
                self.assertAlmostEqual(x, min(cap, -depth + v*t + .5*a*t*t), places=6)

    def test_stationary(self):
        s = (10, 2, 10, .5, 0, 0, 0, 0, 0, 0, 0)
        for mode in m.MODES:
            self.assertEqual(m.simulate(s, mode, "reference"), "accessible")

    def test_convergence(self):
        for s in m.scenes(77, 100):
            for mode in m.MODES:
                self.assertEqual(m.simulate(s, mode, "reference"),
                                 m.simulate(s, mode, "reference", steps=256))

    def test_counts(self):
        with (m.HERE / "resultats_mouvement.csv").open() as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), 480)
        for r in rows:
            self.assertEqual(sum(int(r[k]) for k in ("devant","cible_avancee","proximite",
                                                     "hors_portee","accessible")), int(r["n"]))
            if r["mode"] == "actuelle":
                self.assertEqual(float(r["gain_pp"]), 0)
