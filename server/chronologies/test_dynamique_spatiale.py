import unittest
from dynamique_spatiale import inversion, situations
from test_motifs import actions


def exemple():
    rows = actions('012')
    for r in rows:
        k = int(r['PlayNum'])-1
        r.update(MatchTime=str(10*k), PLID='p', x_coord=str([40, 39, 39, 42][k]),
                 y_coord=str([40, 33, 38, 30][k]))
    return rows


class TestDynamique(unittest.TestCase):
    def test_sens(self):
        r = next(situations(exemple(), {'p': dict(Club='a', PosID='10')}))
        self.assertEqual((r['bloque'], r['gain_2'], r['marge'], r['meme_porteur']), (1,-1,30,1))
        self.assertEqual((r['lateral_cumule'], r['lateral_net'], r['duree_2']), (12,-2,20))
        self.assertEqual(inversion(r, 5), 1)
        self.assertIsNone(inversion(r, 6))
        self.assertEqual(inversion(dict(r, cible_dy=-4), 5), 0)

    def test_prefixe(self):
        rows = exemple()
        r = next(situations(rows, {}))
        s = next(situations(rows[:6], {}))
        self.assertIsNone(inversion(s, 5))
        self.assertIsNone(s['meme_porteur'])
        for key in r:
            if not key.startswith('cible_'):
                self.assertEqual(r[key], s[key])

    def test_rupture(self):
        for attr, value in [('period','2'), ('y_coord','69'), ('MatchTime','20'),
                            ('sequence_id','2'), ('team_id','b')]:
            rows = exemple()
            rows[2][attr] = value
            self.assertEqual(list(situations(rows, {})), [])
