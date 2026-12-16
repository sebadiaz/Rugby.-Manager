import unittest
import numpy as np
from scipy.special import expit
from pentes_neuf import ajuster, prevoir, grille


class TestPentes(unittest.TestCase):
    def test_quadrature(self):
        u, v, w = grille(9)
        np.testing.assert_allclose([w.sum(), w@(u*u), w@(v*v)], [1.,1.,1.])
        self.assertAlmostEqual(w@(u*v), 0.)

    def test_inconnu(self):
        p = prevoir(np.ones((2,1)), ['a','b'], np.array([1.,-2.]), 9,
                    np.array([0., .3, .7]), {})
        np.testing.assert_allclose(p, .5)

    def test_pentes_simulees(self):
        rng = np.random.default_rng(55)
        ids = np.repeat(np.arange(36), 80)
        z = np.tile([-1.,1.], len(ids)//2)
        x = np.c_[np.ones(len(z)), z]
        vrai = rng.normal(0, .8, 36)
        y = rng.binomial(1, expit(z*vrai[ids]))
        theta, post = ajuster(x, y, ids, z, 9, np.array([0.,0.,.1,.2]))
        self.assertGreater(theta[-1], .3)
        p = prevoir(np.ones((36,2)), np.arange(36), np.ones(36), 9, theta, post)
        self.assertGreater(np.corrcoef(p, vrai)[0,1], .8)
