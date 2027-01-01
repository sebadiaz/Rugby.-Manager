import unittest
import numpy as np
from mesures_pied import geometrie
from diversite import avant, diversite, attendue


class TestMesures(unittest.TestCase):
    def test_geometrie(self):
        a = dict(x_coord=20,y_coord=62,x_coord_end=17,y_coord_end=66)
        self.assertEqual(geometrie(a),dict(profondeur=-3,decalage=4,distance=5,marge=2))
        self.assertIsNone(geometrie(dict(a,x_coord_end=0,y_coord_end=0)))
        self.assertIsNone(geometrie(dict(a,y_coord_end=70)))

    def test_diversite(self):
        self.assertEqual(diversite(['a','a']),0)
        self.assertAlmostEqual(diversite(['a','a','b']),2/3)
        self.assertAlmostEqual(attendue(np.array([[1.,0.],[1.,0.],[0.,1.]])),2/3)
        self.assertAlmostEqual(attendue(np.full((4,2),.5)),.5)

    def test_avant(self):
        self.assertEqual(avant(dict(x=5,pied='346',interaction='346_0')),dict(x=5))


if __name__=='__main__':
    unittest.main()
