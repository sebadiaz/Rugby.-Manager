import unittest
import reciproque as r


class ReciprocalTest(unittest.TestCase):
    def test_defender(self):
        d = r.Defender(2)
        self.assertAlmostEqual(d.probability(), .5)
        d.observe(0, None)
        self.assertAlmostEqual(d.probability(), .5)
        d.observe(0, 0)
        self.assertGreater(d.probability(), .5)
        d.observe(1, 0)
        d.observe(0, 1)
        self.assertLess(d.probability(), .5)

    def test_no_visibility(self):
        for s in r.draws(13, 30):
            for rule in r.RULES:
                self.assertEqual(r.play(s, rule, True, vd=0), r.play(s, rule, False))
            self.assertEqual(r.play(s, "recent", True, v9=0), r.play(s, "premier", True))

    def test_first_duel(self):
        for s in r.draws(14, 30):
            for rule in r.RULES:
                self.assertEqual(r.play(s, rule, True)[0], r.play(s, rule, False)[0])
                self.assertEqual(r.play(s, rule, True)[:10], r.play(s[:10], rule, True))

    def test_replay(self):
        for s in r.draws(15, 20):
            for rule in r.RULES:
                events = r.play(s, rule, True)
                self.assertEqual(events, r.play(s, rule, False, replay=[e[0] for e in events]))

    def test_permutation_complete_visibility(self):
        for row in r.evaluate(111, n=20):
            if row[4] in ("premier", "recent", "attente"):
                self.assertEqual(row[-3:], [0., 0., 0.])
