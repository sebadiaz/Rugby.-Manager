import unittest
import variation as v
from reciproque import play as reference


class VariationTest(unittest.TestCase):
    def test_alarm(self):
        self.assertFalse(v.alarm([(1, 0)] * 3))
        self.assertFalse(v.alarm([(1, 0), (0, 0)] * 2))
        self.assertFalse(v.alarm([(1, 0), (1, 1)] * 2))
        self.assertTrue(v.alarm([(0, 0)] * 3 + [(1, 1)]))

    def test_prefix(self):
        for seq in v.draws(13, 10):
            for rule in ("inverser", "attendre"):
                def run(s):
                    return v.play(s, [], rule, "adaptatif", 1.)
                self.assertEqual(run(seq)[:10], run(seq[:10]))
                self.assertFalse(any(row[3] for row in run(seq)[:4]))

    def test_blind(self):
        for seq in v.draws(9, 10):
            baseline = v.play(seq, [], "recent", "adaptatif", 0)
            for rule in ("inverser", "attendre"):
                self.assertEqual(baseline, v.play(seq, [], rule, "adaptatif", 0))

    def test_reference(self):
        for seq in v.draws(15, 20):
            for rule, old in [("recent","recent"), ("toujours","attente")]:
                observed = v.play(seq, [], rule, "adaptatif", .4)
                self.assertEqual([x[0] for x in observed],
                                 [x[2] for x in reference(seq, old, True, v9=.4)])

    def test_timing_control(self):
        rows = list(v.evaluate(9, "adaptatif", 1., 100))
        by_rule = {r[4]: r for r in rows}
        self.assertEqual(by_rule["inverser"][8], by_rule["decaler"][8])
        self.assertEqual(by_rule["decaler"][-3:], [0., 0., 0.])
        with self.assertRaises(ValueError):
            list(v.evaluate(9, "adaptatif", 1., 3))

    def test_pause(self):
        changes = 0
        for seq in v.draws(19, 100):
            events = v.play(seq, [], "pause", "adaptatif", 1.)
            indices = [i for i, row in enumerate(events) if row[2]]
            changes += len(indices)
            self.assertTrue(all(b-a >= 5 for a, b in zip(indices, indices[1:])))
        self.assertGreater(changes, 0)
