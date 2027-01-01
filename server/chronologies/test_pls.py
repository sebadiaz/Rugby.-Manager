import unittest
import numpy as np
from sklearn.cross_decomposition import PLSRegression

from pls import chemin, familles, holm, standardiser, valider


class TestPLS(unittest.TestCase):
    def test_holm(self):
        np.testing.assert_allclose(holm([.03,.005,.9,.025]),[.075,.02,.9,.075])
        np.testing.assert_allclose(familles(np.array([[.01,.04],[.06,.02]])),[[.02,.08],[.08,.02]])

    def test_chemin(self):
        rng = np.random.default_rng(42)
        a,b = [standardiser(rng.normal(size=(65,9))) for _ in range(2)]
        test = rng.normal(size=(10,9))
        for k,p in enumerate(chemin(a,b,test),1):
            ref = PLSRegression(n_components=k,scale=False,max_iter=2000,tol=1e-9)
            np.testing.assert_allclose(p,ref.fit(a,b).predict(test),atol=1e-9)

    def test_validation(self):
        x = np.random.default_rng(30).normal(size=(60,4))
        pertes,choix = valider(x,np.roll(x,1,axis=1),1)
        self.assertTrue(np.all(np.isfinite(pertes)))
        self.assertLess(pertes[4].mean(),pertes[1].mean())
        self.assertEqual([sum(c.values()) for c in choix],[5,5,5])

    def test_vip(self):
        from pls import vip
        x = np.random.default_rng(42).normal(size=(80,9))
        poids = vip(x,x)
        self.assertAlmostEqual(np.sum(poids**2),9.)
