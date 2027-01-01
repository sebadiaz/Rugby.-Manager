import unittest
from itertools import islice
import tempo as t


class TestTempo(unittest.TestCase):
    def test_clock(self):
        for tau in (25, 45, 75):
            p = [t.another_window(s, tau) for s in range(121)]
            self.assertEqual(p, sorted(p))
            self.assertEqual(p[0], 0)
            self.assertLessEqual(max(p), 1)
            for margin in (-4, -2):
                for a, b in zip(t.weights(0, margin, tau), t.weights(.001, margin, tau)):
                    self.assertAlmostEqual(a, b, places=7)

    def test_last_phase(self):
        self.assertEqual(t.weights(0, -2), (1, 1, .25, 0))
        self.assertEqual(t.weights(0, -4), (1, 0, .25, 0))
        for scene in t.scenarios():
            self.assertNotEqual(t.best(t.values(scene, t.weights(0, -4))), 5)

    def test_probabilities(self):
        for scene in t.scenarios():
            for score, keep in scene:
                self.assertTrue(0 <= score <= score + keep <= 1)
            for v in t.values(scene, t.weights(30, -2)):
                self.assertTrue(0 <= v <= 1)

    def test_paired(self):
        sample = list(islice(t.scenarios(), 2 * t.PER_GROUP))
        for seconds in (0, 30, 120):
            for margin in (-2, -4):
                self.assertEqual(sum(t.study121(sample, seconds, margin)[5:11]), len(sample))
                for tau in (25, 45, 75):
                    r = t.study122(sample, seconds, margin, tau, 45)
                    self.assertGreaterEqual(r[7], 0)
                    self.assertLessEqual(r[5] + r[6], r[4])
                    if tau == 45 or seconds == 0:
                        self.assertEqual(r[4:], [0] * 6)

    def test_invalid_inputs(self):
        for s, tau in [(-1, 45), (15, 0)]:
            with self.assertRaises(ValueError):
                t.another_window(s, tau)
        with self.assertRaises(ValueError):
            t.weights(0, -3)
