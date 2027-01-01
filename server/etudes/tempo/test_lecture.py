import unittest
from random import Random
import pression_ligne as p
import retours as r


class TestLecture(unittest.TestCase):
    def test_totaux(self):
        rows = r.load()
        for year, n in [(2017, 12816), (2018, 11167)]:
            group = [x for x in rows if x["an"] == year]
            self.assertEqual(len(group), 12)
            self.assertEqual(sum(x["n"] for x in group), n)
            self.assertTrue(all(0 <= x["retours"] <= x["n"] for x in group))

    def test_prevision(self):
        rows = r.load()
        train = [x for x in rows if x["an"] == 2017]
        test = [x for x in rows if x["an"] == 2018]
        result = r.score(train, test, r.MODELS["temps_echec"])
        self.assertEqual(result[:2], (11167, 512))
        self.assertAlmostEqual(result[3], .1815050254)

    def test_matched_time(self):
        for case in p.CASES:
            for a, b in p.sample(999, case, 100):
                self.assertEqual(a[0], b[0])
                if case == "imitée":
                    self.assertEqual(a, b)

    def test_motion(self):
        for a, b in zip(p.pair(Random(4), "normal"), p.pair(Random(4), "attaque_rapide")):
            for x, y in zip(a[3:], b[3:]):
                self.assertAlmostEqual(x, y)

    def test_missing(self):
        self.assertEqual(p.read([(30, 2, None, 0)] * 3)[5], float("-inf"))
        self.assertEqual(p.read([(30, 2, 1, 0)] * 2 + [(30, 2, None, 0)])[5], 1)

    def test_prevalence(self):
        data = [((1,), (1,)), ((0,), (1,))]
        self.assertAlmostEqual(p.metrics(data, 0, .5)[-1], .1 / .55)
        self.assertIsNone(p.metrics(data, 0, 2)[-1])
