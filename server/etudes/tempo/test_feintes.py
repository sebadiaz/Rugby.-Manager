import unittest
import feintes as f


class TestFeintes(unittest.TestCase):
    def test_invisible(self):
        agent = f.Nine()
        agent.update(0, None)
        self.assertEqual((agent.all_seen, len(agent.memory)), (0, 0))

    def test_change(self):
        agent = f.Nine()
        for i in range(12):
            agent.update(0, 0)
        for i in range(4):
            agent.update(0, 1)
        self.assertEqual(agent.forecast("recent", 0, .8, .1), 1)
        self.assertEqual(agent.forecast("cumul", 0, .8, .1), 0)

    def test_temporal(self):
        seq = next(f.draws(42, 1))
        self.assertEqual(f.play(seq, (.15, .85))[:12], f.play(seq, (.15, .15))[:12])

    def test_hidden_intent(self):
        # Même indice initial, même décision sans accès au couloir réellement fermé.
        a = f.play([(0, .9, .1, .1)], (.5, .5))[0]
        b = f.play([(1, .1, .1, .1)], (.5, .5))[0]
        for j in (0, 1, 2):
            self.assertEqual(a[j][0] + b[j][0], 1)
        self.assertEqual(a[4][1], b[4][1])

    def test_cost(self):
        agent = f.Nine()
        self.assertIsNone(agent.forecast("selectif", 0, .8, .1))
        self.assertEqual(agent.forecast("selectif", 0, .8, .25), 0)

    def test_reference(self):
        for row in f.run("inverse", n=30):
            if row[7] == "cumul":
                self.assertEqual(row[-3:], [0, 0, 0])
