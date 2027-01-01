import unittest

import numpy as np
from sklearn.metrics import adjusted_rand_score

from profils_croises import ari_permute, matrices, permutations, reconnaissance, stabilite


class Croises(unittest.TestCase):
    def test_cohorte(self):
        p = {2017:{'a':{'a':(20,1),'b':(20,2)}},2018:{'a':{'a':(20,3),'b':(19,4)}}}
        ids,(x,y) = matrices(p,['a'],20)
        self.assertEqual(ids,['a'])
        self.assertEqual((x.item(),y.item()),(1,3))

    def test_postes(self):
        postes = np.array(['9','10','9','8','10'])
        ix = permutations(postes,100)
        self.assertTrue(np.all(postes[ix]==postes))
        self.assertTrue(np.all(np.sort(ix,axis=1)==np.arange(len(postes))))

    def test_ari(self):
        a,b = np.array([0,1,1,2,2]),np.array([1,0,1,2,2])
        ix = permutations(['a']*5,120)
        obs,p = ari_permute(a,b,ix)
        self.assertAlmostEqual(obs,adjusted_rand_score(a,b))
        self.assertAlmostEqual(p,(1+sum(adjusted_rand_score(a,b[i])>=obs for i in ix))/121)

    def test_distances(self):
        x = np.arange(3)[:,None]
        self.assertEqual(reconnaissance(x,x,['9','9','8']),(2,1.))
        self.assertEqual(reconnaissance(x,x[::-1],['9','8','9']),(2,0.))

    def test_liens(self):
        x = np.arange(10).reshape(5,2)
        obs,p = stabilite(x,x[::-1],permutations(['a']*5,100))
        self.assertTrue(np.allclose(obs,-1))
        self.assertTrue(np.all(p>0))

    def test_egalites(self):
        x = np.zeros((4,2))
        roles = ['9','9','9','8']
        self.assertEqual(reconnaissance(x,x,roles,permutations(roles,100)),(3,.5,1.))

    def test_taux_hasard(self):
        x = np.arange(6)[:,None]
        post = ['a']*6
        ix = np.array([np.roll(np.arange(6),i) for i in range(6)])
        n,t,p = reconnaissance(x,x,post,ix)
        self.assertEqual((n,t),(6,1.))
        self.assertAlmostEqual(p,2/7)
