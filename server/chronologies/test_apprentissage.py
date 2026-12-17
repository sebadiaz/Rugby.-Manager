import unittest
from datetime import date
from unittest.mock import patch

import numpy as np

from apprentissage import observations, profils, rangs


class Apprentissage(unittest.TestCase):
    def test_rangs_par_joueur(self):
        dates = {'a': date(2018, 1, 1), 'b': date(2018, 8, 1), 'c': date(2019, 1, 1)}
        presences = [('c','1','x'), ('a','1','x'), ('b','1','x'), ('c','2','x')]
        self.assertEqual(rangs(presences, dates),
                         {('1', dates['b']): 1, ('1', dates['c']): 2, ('2', dates['c']): 1})

    def test_contraste_pondere(self):
        ancien, trois, six, tendance = profils([(0,1), (1,2), (3,6)], 1)
        self.assertEqual(ancien, 0)
        self.assertEqual(trois, .25)
        self.assertAlmostEqual(six, 4/10)
        self.assertEqual(six, tendance)
        self.assertIsNone(profils([(0,1), (1,2), (0,0)], 1))

    def test_direction(self):
        a = profils([(0,1), (-1,2), (1,2)], .5)
        b = profils([(0,1), (1,2), (-1,2)], .5)
        self.assertEqual(a[2], b[2])
        self.assertGreater(a[3], b[3])

    def test_aucun_retour_des_matchs_futurs(self):
        def calcul(y):
            futur = [(2018, n, 'i', 'c', {}, int(n == 7)*y) for n in range(8, 0, -1)]
            pli = ([(2017, 0, 'i', 'c', {}, 1)], [.5], 1, futur, np.zeros(8), set())
            with patch('apprentissage.plis', return_value=[pli]):
                return list(observations([], {'i':'change'}, {n:n for n in range(1,9)},
                                         {('i',n):n for n in range(1,9)}))
        a, b = calcul(0), calcul(1)
        self.assertEqual([r[2] for r in a], [8,7])
        np.testing.assert_array_equal(a[0][-1], b[0][-1])
