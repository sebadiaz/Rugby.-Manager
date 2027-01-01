import unittest
from partenaire_apres_geste import occasions, contraste


class TestApresGeste(unittest.TestCase):
    def setUp(self):
        self.b = dict(period='1',team_id='a',PLID='p',action='1',Actionresult='119',
                      qualifier3='110',MatchTime='100',SetNum='1',sequence_id='1')
        self.a = dict(self.b,PLID='s',SetNum='2',MatchTime='300',action='3')
        self.r = dict(ids=['s','p'],src=0,dest=1,t=180,match='m')

    def cas(self, avant, t=180):
        return list(occasions(avant+[self.a],{len(avant):(dict(self.r,t=t),[0.,1.])}))

    def test_temps(self):
        self.assertEqual(self.cas([self.b])[0][2:5],('course',True,1))
        self.assertFalse(self.cas([self.b],181)[0][3])
        self.assertEqual(self.cas([self.b],361),[])
        self.assertEqual(self.cas([self.b],60),[])

    def test_derniere_action(self):
        self.assertEqual(self.cas([self.b,dict(self.b,action='4')]),[])
        self.assertEqual(self.cas([dict(self.b,SetNum='2')]),[])
        self.assertEqual(self.cas([dict(self.b,PLID='s')]),[])
        r = self.cas([self.b,dict(self.b,action='3',ActionType='174')])
        self.assertEqual(r[0][2:5],('passe',True,1))

    def test_residus(self):
        rows = [(i,False,'course',True,k,k,.2+.3*k) for i in range(3) for k in (0,1)]
        self.assertAlmostEqual(contraste(rows)['delta'],.7)
