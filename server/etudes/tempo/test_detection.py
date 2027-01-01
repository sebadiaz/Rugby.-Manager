import csv
import unittest
import detection as d
import tempo as t


class TestDetection(unittest.TestCase):
    def test_scale_and_sign(self):
        for factor in (1, 25, 75):
            self.assertAlmostEqual(d.signal([factor]*9 + [3*factor]*3), d.log(3))
            self.assertAlmostEqual(d.signal([3*factor]*9 + [factor]*3), -d.log(3))

    def test_confirmation_and_reset(self):
        reader = d.Reader((.2, .2))
        for _ in range(11):
            self.assertIsNone(reader.observe(25))
        self.assertEqual(reader.observe(75)[1], [1, 0])
        self.assertEqual(reader.observe(75)[1], [1, 1])
        for _ in range(12):
            state = reader.observe(75)
        self.assertEqual(state[1], [0, 0])
        self.assertEqual(state[2][-2:], [75, 75])
        self.assertEqual(reader.observe(5)[1], [-1, 0])
        self.assertEqual(reader.observe(5)[1], [-1, -1])

    def test_prefix_independent_of_future(self):
        a = (12, [1.] * 20)
        b = (12, [1.] * 15 + [.01] * 5)
        limits = (.7, .5)
        self.assertEqual(list(d.replay(a, 25, 75, limits))[:3],
                         list(d.replay(b, 25, 75, limits))[:3])

    def test_invalid(self):
        for x in (0, -1, float("nan"), float("inf")):
            with self.assertRaises(ValueError):
                d.Reader((1, 1)).observe(x)

    def test_outputs(self):
        with (t.HERE / "detection.csv").open(encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), 10)
        for r in rows:
            hits = sum(int(r[f"premier_{i}"]) for i in range(1, 9))
            self.assertEqual(hits + int(r["sans_signal"]), int(r["n"]))
            for i in range(1, 9):
                self.assertLessEqual(int(r[f"actif_{i}"]), hits)
        with (t.HERE / "decision.csv").open(encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), 200)
        for r in rows:
            self.assertGreaterEqual(float(r["regret_pp"]), 0)
            if r["politique"] == "long":
                self.assertEqual(float(r["gain_sur_long_pp"]), 0)
