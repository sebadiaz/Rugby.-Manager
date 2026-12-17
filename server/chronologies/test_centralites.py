import unittest
import numpy as np
from centralites import chemins, mesurer, communautes, communs, stabilite


class TestCentralites(unittest.TestCase):
    def test_pont(self):
        a = np.array([[0,1,0],[0,0,1],[0,0,0]])
        v = mesurer(a)
        np.testing.assert_allclose(v[:,4], [0,.5,0])
        np.testing.assert_allclose(v[:,5], [0,.5,0])
        np.testing.assert_allclose(v[:,:4].sum(axis=0),1.)
        self.assertTrue(np.isnan(v[:,6:]).all())

    def test_chemins_egaux(self):
        a = np.array([[0,1,1,0],[0,0,0,1],[0,0,0,1],[0,0,0,0]])
        np.testing.assert_allclose(chemins(a),[0,1/12,1/12,0])

    def test_diversite(self):
        a = np.array([[0,2,1],[3,0,0],[1,1,0]])
        v = mesurer(a)
        np.testing.assert_allclose(v[:,7],[2/3,0,1])
        np.testing.assert_allclose(v[1:,6],[0,1])

    def test_groupes(self):
        a = np.array([[0,1,0,0],[1,0,0,0],[0,0,0,1],[0,0,1,0]])
        labels,q = communautes(a)
        self.assertEqual(len(set(labels)),2)
        self.assertAlmostEqual(q,.5)

    def test_maillot_unique(self):
        g = {('a',i,y):np.ones((i,1)) for i in (3,4) for y in (2017,2018)}
        self.assertEqual(communs(g,3,0)['a'][1],4)
        self.assertFalse(communs(g,5,0))

    def test_rangs_par_poste(self):
        choix = {(p,i):(None,p,[p+i,-p+i],None) for i in range(5) for p in (1,10)}
        r = stabilite(choix,np.random.default_rng(62),1000)
        self.assertAlmostEqual(r['rho'],1.)
