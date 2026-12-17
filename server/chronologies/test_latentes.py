import unittest
import numpy as np
from latentes import ajuster, intervalle


class Effets(unittest.TestCase):
    def test_population_et_joueur_inconnu(self):
        def ligne(k,y):
            return (2017,'m',k,'a',{'poste':'9'},y)
        train = [ligne('a',1),ligne('b',0)]*50
        test = [ligne(k,0) for k in ('a','b','c')]
        p,q,var,effets = ajuster(train,test)
        self.assertGreater(var,0)
        self.assertGreater(q[0],p[0])
        self.assertLess(q[1],p[1])
        self.assertEqual(p[2],q[2])
        self.assertNotIn('c',effets)
        # Changer les résultats de test ne peut pas modifier la prévision.
        p2,q2,_,_ = ajuster(train,[ligne(k,1) for k in ('a','b','c')])
        np.testing.assert_array_equal(q,q2)
        np.testing.assert_array_equal(p,p2)

    def test_pas_de_dispersion(self):
        rows = [(2017,'m',k,'a',{'poste':'9'},y) for k in ('a','b') for y in (0,1)]*20
        p,q,var,_ = ajuster(rows,rows)
        self.assertEqual(var,0)
        np.testing.assert_array_equal(p,q)

    def test_groupes_entiers(self):
        bornes = intervalle(np.array([1.,-1.,2.,-2.]),['a','a','b','b'],np.random.default_rng(7))
        np.testing.assert_array_equal(bornes,np.zeros(4))


if __name__=='__main__':
    unittest.main()
