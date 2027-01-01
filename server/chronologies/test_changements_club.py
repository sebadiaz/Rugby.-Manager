import unittest

import numpy as np

from changements_club import bilan, cohortes, effets, previsions


class Changements(unittest.TestCase):
    def test_feuilles(self):
        clubs = {(2017, i): {'a'} for i in range(5)}
        clubs.update({(2018, i): c for i, c in enumerate([{'b'}, {'a'}, {'a','b'}, {'b'}])})
        noms = {i: {'nom'} for i in range(5)}
        noms[3].add('variante')
        self.assertEqual(cohortes(clubs, noms),
                         {0: 'change', 1: 'stable', 2: 'ambigu', 3: 'ambigu'})

    def test_reduction(self):
        d, _ = effets(['1','2','2'], np.ones(3), np.full(3, .5), 1.)
        self.assertTrue(0 < d['1'] < d['2'])
        self.assertEqual(effets(['1'], np.ones(1), np.array([.5]), 0.)[0]['1'], 0.)

    def test_joueur_exclu_du_contexte(self):
        def calcul(cible):
            rows = [(2017, 'a', str(i), 'a', {'poste':'8'}, i % 2)
                    for i in range(1, 5) for _ in range(10)]
            rows.extend([(2017, 'a', '5', 'a', {'poste':'8'}, cible)]*10)
            rows.append((2018, 'b', '5', 'b', {'poste':'7'}, 1))
            return list(previsions(rows, {'5':'change'}))[0]
        a, b = calcul(0), calcul(1)
        self.assertEqual(a[4:6], (False, False))
        self.assertEqual(a[7], b[7])
        self.assertGreater(a[8], b[8])

    def test_ponderations(self):
        a = ('change','1','m','a',True,True,1,.4,.1)
        b = ('change','2','n','b',True,True,0,.1,.2)
        r = bilan([a,a,b])
        self.assertAlmostEqual(r[7], .5/3)
        self.assertAlmostEqual(r[9], .1)
        self.assertAlmostEqual(r[10], -.1)
