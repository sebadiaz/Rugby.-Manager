import unittest
from collections import Counter
from adaptation import choix,extraire,sans_gain,variables


def flux(gestes):
    def ligne(code,phase,x):
        return dict(action=code,PlayNum=str(phase),team_id='a',sequence_id='1',SetNum='1',
                    period='1',FXID='m',ID=str(phase),x_coord=str(x),y_coord='21',Actionresult='401',
                    MatchTime='1510',score_advantage='0')
    a = [ligne('23',1,44)]
    for h in (2,3):
        a.extend([ligne('3',h,44),ligne('1',h,44),ligne('23',h,44-h)])
    return a+[ligne(c,4,41) for c in gestes]


class TestAdaptation(unittest.TestCase):
    def test_sans_gain(self):
        r = dict(gains=[3,-5,0])
        self.assertTrue(sans_gain(r,2))
        self.assertFalse(sans_gain(r,3))
        self.assertFalse(sans_gain(dict(gains=[0]),2))

    def test_choix(self):
        for gestes,c in [(['1'],0),(['3','1'],1),(['3','3','1'],2),(['4'],3),(['3','4'],3)]:
            self.assertEqual(choix(flux(gestes),6),c)
        a = flux(['3','10','1'])
        self.assertEqual(choix(a,6),1)
        self.assertIsNone(choix(a,6,True))
        a[-1]['SetNum']='2'
        self.assertIsNone(choix(a,6))

    def test_pas_de_fuite(self):
        a,b = [list(extraire(flux([c]),Counter()))[0] for c in ('1','4')]
        self.assertEqual(a['gains'],[-2,-1])
        self.assertEqual(variables(a,2),variables(b,2))
        self.assertNotEqual(a['choix'],b['choix'])


if __name__=='__main__':
    unittest.main()
