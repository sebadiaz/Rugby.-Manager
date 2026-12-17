import unittest
import numpy as np
from scipy.optimize import check_grad
from markov import Sequences, precedents, enrichir


class TestMarkov(unittest.TestCase):
    def setUp(self):
        self.rows = [dict(match='m', periode=1, cle='1-9', club='c', t=i*10,
                          temps_geste=i*10+1, geste=i%3, x=10, y=30,
                          rang=i+1, possession='1', sequence='1') for i in range(8)]
        self.base = np.tile([.7,.1,.2], (8,1))
        self.theta = np.array([.1,-.8,1.,.2,-1.,-.3,1.])

    def test_liens(self):
        a,b = self.rows[:2]
        for champ in ('match','periode','cle','club'):
            self.assertEqual(precedents([a,dict(b,**{champ:2})])[1], -1)
        for t in (-1,0,1,121):
            self.assertEqual(precedents([a,dict(b,t=t)])[1], -1)
        self.assertEqual(precedents([a,dict(b,t=120)])[1], 0)

    def test_gradient(self):
        self.rows[3]['cle'] = '2-9'
        s = Sequences(self.rows,self.base)
        self.assertLess(check_grad(lambda t:s.objectif(t)[0],lambda t:s.objectif(t)[1],
                                   self.theta),1e-4)
        np.testing.assert_allclose(s.filtrer(np.zeros(7))[0],self.base)

    def test_causalite(self):
        avant = Sequences(self.rows,self.base)
        v = list(enrichir(self.rows,2,120))
        self.rows[3]['geste'] = 2
        apres = Sequences(self.rows,self.base)
        self.assertEqual(v[:4],list(enrichir(self.rows,2,120))[:4])
        p,q = (s.filtrer(self.theta)[0] for s in (avant,apres))
        np.testing.assert_allclose(p.sum(1),1)
        np.testing.assert_allclose(p[:4],q[:4])
        self.assertFalse(np.allclose(p[4],q[4]))
        np.testing.assert_allclose(avant.filtrer(self.theta,False)[0],
                                   apres.filtrer(self.theta,False)[0])


if __name__ == '__main__':
    unittest.main()
