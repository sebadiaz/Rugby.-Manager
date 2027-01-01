import unittest
import numpy as np
from memoire_passes import variables, separer, modele


def passe(i,t,src,dest,jour=1):
    return dict(ids=tuple(map(str,range(15))),an=2017 if jour==1 else 2018,
                match=str(jour),jour=jour,index=i,t=t,fin=t+1,src=src,dest=dest,
                contexte=dict(club='a'))


class TestMemoire(unittest.TestCase):
    def test_horloge(self):
        rows = [passe(0,0,1,2),passe(1,1,2,1),passe(2,5,1,3),passe(3,70,1,2)]
        x = variables(rows,np.full((4,15),1/15))
        self.assertEqual(x[1].sum(),0)
        self.assertEqual(x[2,2,1],1)
        self.assertEqual(x[2,2,2],1)
        self.assertEqual(x[3].sum(),0)

    def test_ordre_et_gel(self):
        rows = [passe(0,1,1,2,j) for j in (3,1,2)]
        p = np.full((3,15),1/15)
        x = variables(rows,p)
        self.assertGreater(x[0,2,0],x[2,2,0])
        self.assertEqual(variables(rows,p,True)[0,2,0],x[2,2,0])
        rows[0]['dest'] = 3
        np.testing.assert_equal(x,variables(rows,p))

    def test_coupure(self):
        rows = [dict(passe(0,0,1,2,j),an=2017,match=str(k)) for k,j in enumerate((1,2,2,3))]
        a,b = separer(rows)
        self.assertLess(max(r['jour'] for r in a),min(r['jour'] for r in b))

    def test_cible_test_ignoree(self):
        x = np.ones((3,15,1))
        x[:,2,0] = 0
        p = np.ones((3,15))/15
        tr = np.array([True,True,False])
        def pred(y):
            return modele(p,x,np.array([1,2,y]),tr)[1]
        np.testing.assert_allclose(pred(1),pred(2))
