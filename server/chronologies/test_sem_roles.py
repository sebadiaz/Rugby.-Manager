import unittest
import numpy as np
from scipy.optimize import approx_fprime
from sem_roles import SIX,RESEAU,COLS,structure,decomposer,objectif,ajuster,indices


class TestSem(unittest.TestCase):
    def test_identification(self):
        noms,_,i = structure(SIX)
        self.assertCountEqual(noms,COLS)
        self.assertEqual(len(set(i)),11)

    def test_gradient(self):
        rng = np.random.default_rng(65)
        theta = np.r_[rng.normal(.4,.1,11),np.full(15,.7),rng.normal(0,.3,15)]
        s = np.eye(15)
        exact = objectif(theta,SIX,s)[1]
        approx = approx_fprime(theta,lambda t:objectif(t,SIX,s)[0],1e-7)
        np.testing.assert_allclose(approx,exact,atol=1e-5)

    def test_recuperation(self):
        theta = np.r_[np.full(6,.8),np.full(6,.36),.75]
        _,_,_,phi,s = decomposer(theta,RESEAU)
        _,est,fit,k = ajuster(RESEAU,s)
        self.assertEqual(k,13)
        np.testing.assert_allclose(est,phi,atol=1e-4)
        self.assertLess(indices(s,fit,134,k)['srmr'],1e-5)

    def test_effets_poste(self):
        from sem_roles import longitudinal
        rng = np.random.default_rng(42)
        postes = np.repeat([1,2],40)
        a,b = rng.normal(size=(2,80,len(COLS)))
        j = COLS.index('reception')
        b[:,j] += 3*a[:,j]
        ref = list(longitudinal([a,b],postes,10))
        self.assertGreater(ref[0]['beta'],.85)
        autre = list(longitudinal([a+postes[:,None]*20,b-postes[:,None]*10],postes,10))
        np.testing.assert_allclose([r['beta'] for r in ref],[r['beta'] for r in autre])
