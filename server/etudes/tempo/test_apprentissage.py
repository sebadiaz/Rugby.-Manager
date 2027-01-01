import csv
import unittest
from itertools import islice
import apprentissage as a
import tempo as t


class TestApprentissage(unittest.TestCase):
    def test_history(self):
        self.assertEqual(a.estimates([25] * 9 + [75] * 3),
                         dict(fixe=45, moyenne=37.5, recent=75, prudent=60))
        for bad in ([25] * 11, [25] * 11 + [0]):
            with self.assertRaises(ValueError):
                a.estimates(bad)

    def test_no_future_information(self):
        data = list(islice(a.samples(), 2 * t.PER_GROUP))
        def counts(old, current, n):
            return [r[6] for r in a.evaluate(data, old, current, n, -2, 45)]
        self.assertEqual(counts(25, 75, 0), counts(25, 25, 12))
        self.assertEqual(counts(25, 75, 3)[2:], counts(75, 75, 12)[2:])

    def test_zero_seconds(self):
        data = list(islice(a.samples(), 2 * t.PER_GROUP))
        for row in a.evaluate(data, 25, 75, 2, -4, 0):
            self.assertEqual(row[6:], [0] * 5)

    def test_reference_122(self):
        with (t.HERE / "lecture.csv").open(encoding="utf-8") as f:
            reference = {(r["marge"], r["tau_vrai"]): float(r["regret_pp"])
                         for r in csv.DictReader(f) if r["secondes"] == "45"}
        with (t.HERE / "apprentissage.csv").open(encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), 120)
        for r in rows:
            expected = reference[r["marge"], r["actuel"]]
            self.assertAlmostEqual(expected - float(r["regret_pp"]), float(r["gain_pp"]), delta=2e-6)
            if r["politique"] == "fixe":
                self.assertEqual(float(r["regret_pp"]), expected)
