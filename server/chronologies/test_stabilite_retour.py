import unittest
import numpy as np
from stabilite_retour import profils, correlation, contexte


class TestStabiliteRetour(unittest.TestCase):
    def test_joueurs_communs(self):
        def paire(i,an,a,b):
            return dict(joueur=i,an=an,immediat=a), dict(immediat=b)
        p = [paire('a',2017,1,0), paire('a',2017,0,0), paire('a',2018,0,1),
             paire('b',2017,1,0), paire('c',2018,0,1)]
        np.testing.assert_allclose(profils(p,1),[[.5,-1]])
        self.assertEqual(len(profils(p,2)),0)

    def test_ex_aequo(self):
        x = np.arange(30)//3
        r = correlation(np.c_[x,x],np.random.default_rng(59))
        self.assertAlmostEqual(r['rho'],1.)
        self.assertLess(r['p'],.001)
        with self.assertRaises(ValueError):
            correlation(np.c_[x,x*0],np.random.default_rng(59))

    def test_aucun_resultat_dans_contexte(self):
        r = dict(distance=2,delai=4,manque=1,meme_possession=1,poste='8',club='a',rapide=1)
        self.assertEqual(contexte(r),contexte(dict(r,immediat=1,retour=1,complet=1)))
