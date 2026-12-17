import unittest
import numpy as np
from facteurs import hierarchie, parallele, af, residus


class Facteurs(unittest.TestCase):
    def test_effets_et_symetrie(self):
        def ligne(k,y):
            return (2017,'m',k,'club',{},y)
        x = [ligne('a',1),ligne('b',0)]*12
        z = [ligne(k,0) for k in ('a','b','c')]
        p,ic = hierarchie(x,np.zeros(len(x)),z,np.zeros(3))
        self.assertGreater(p[0],.5)
        self.assertAlmostEqual(p[0]+p[1],1.)
        self.assertAlmostEqual(p[2],.5)
        self.assertTrue(ic[0]<=ic[1]<=ic[2])
        q,_ = hierarchie(x,np.zeros(len(x)),[ligne(k,1) for k in ('a','b','c')],np.zeros(3),pas=.005)
        np.testing.assert_allclose(q,p,atol=1e-6)

    def test_residus(self):
        x = [(2017,'m','a','c',{},y) for y in (0,1)]
        self.assertEqual(residus(x,np.zeros(2))['a'],(2,0.))

    def test_facteur_commun(self):
        rng = np.random.default_rng(42)
        latent = rng.normal(size=(500,1))
        x = latent+rng.normal(size=(500,9))*.5
        k,_,_,_ = parallele(x,n=300)
        self.assertEqual(k,1)
        m,_ = af(x,k)
        self.assertGreater(abs(np.corrcoef(latent[:,0],m.transform(x)[:,0])[0,1]),.95)


if __name__=='__main__':
    unittest.main()
