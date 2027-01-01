import unittest
import numpy as np
from blocs_technique import blanchir, simuler, preparer, prevoir


class TestBlocs(unittest.TestCase):
    def setUp(self):
        rng = np.random.default_rng(64)
        self.a,self.b = rng.normal(size=(2,60,15))
        self.postes = np.repeat([9,10,12],20)
        self.train,self.test = preparer(self.a,self.b,self.postes)
        self.ix = np.array([np.arange(60)[::-1]])

    def test_blanchiment(self):
        x,_ = self.train
        z = x@blanchir(x,'CCA')
        np.testing.assert_allclose(z.T@z/len(x),np.eye(9),atol=1e-10)

    def test_aucun_ajustement_en_test(self):
        x,y = self.test
        for methode in ('CCA','CCA_ridge','PLS'):
            w,v = simuler(self.train,(x,y),methode,self.ix)
            u,r = simuler(self.train,(x,-y),methode,self.ix)
            for a,b in zip(w,u):
                np.testing.assert_allclose(a,b)
            np.testing.assert_allclose(v[:,1:],-r[:,1:])
            self.assertAlmostEqual(v[0,1],np.corrcoef(x@w[0],y@w[1])[0,1])

    def test_permutation_reajustee(self):
        x,y = self.train
        z,w = self.test
        ix = self.ix[0]
        _,a = simuler(self.train,self.test,'PLS',self.ix)
        _,b = simuler((x,y[ix]),(z,w[ix]),'PLS',self.ix)
        np.testing.assert_allclose(a[1],b[0])

    def test_technique_future_ignoree(self):
        a = prevoir(self.a,self.b,self.postes)
        self.b[:,:9] += 1000
        np.testing.assert_allclose(a,prevoir(self.a,self.b,self.postes))
