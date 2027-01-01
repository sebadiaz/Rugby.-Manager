import unittest
import numpy as np
from multivariee import predictions, pertes, MODELES


class Multivariee(unittest.TestCase):
    def setUp(self):
        self.x = np.random.default_rng(4).normal(size=(50,9))

    def test_identite(self):
        e = pertes(self.x,self.x,2)
        self.assertEqual(e.shape,(len(MODELES),50,9))
        self.assertTrue(np.allclose(e[[1,3,4,5]],0))
        self.assertGreater(e[2].mean(),.1)

    def test_aucun_effet_du_lot_test(self):
        x = self.x
        y = x[:,::-1]
        a,m,s = predictions(x[:40],y[:40],x[40:])
        b,_,_ = predictions(x[:40],y[:40],x[40:41])
        np.testing.assert_allclose(a[:,0],b[:,0])
        np.testing.assert_allclose(m,y[:40].mean(0))
        np.testing.assert_allclose(s,y[:40].std(0))

    def test_liens_croises(self):
        e = pertes(self.x,np.roll(self.x,1,axis=1),2)
        self.assertLess(e[3].mean(),e[1].mean())
