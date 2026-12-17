import unittest
import numpy as np
from fiches import distribution, estimer


class Fiches(unittest.TestCase):
    def test_symetrie(self):
        n,y,ref,p,lo,hi = estimer(np.zeros(20),10,.5)
        self.assertEqual((n,y,ref,p),(20,10,5000,5000))
        self.assertEqual(lo+hi,10000)

    def test_information(self):
        petit = estimer(np.zeros(2),1,.4)
        grand = estimer(np.zeros(200),100,.4)
        self.assertLess(grand[-1]-grand[-2],petit[-1]-petit[-2])
        self.assertTrue(5000 < estimer(np.zeros(10),10,.4)[3] < 10000)

    def test_ruck(self):
        p = distribution([0,2,0],[90,5,5])
        self.assertLessEqual(abs(sum(v[3] for v in p)-10000),1)
        self.assertGreater(p[0][3],p[1][3])
        self.assertGreater(p[1][3],p[2][3])
