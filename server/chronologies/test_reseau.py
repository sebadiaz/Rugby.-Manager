import unittest
from collections import Counter
import numpy as np
from reseau import ajuster,extraire,lien


class TestReseau(unittest.TestCase):
    def setUp(self):
        self.a = dict(action='3',ActionType='169',PLID='9',period='1',SetNum='2',PlayNum='1',
                      sequence_id='1',team_id='a',MatchTime='159',x_coord='36',y_coord='18')
        self.b = dict(self.a,PLID='10',MatchTime='204',action='1')
        self.players = [dict(PLID=str(i),ShirtNo=str(i),MINS='60') for i in range(1,17)]

    def test_lien(self):
        self.assertTrue(lien(self.a,self.b))
        for k in ('PLID','period','SetNum','PlayNum','sequence_id','team_id'):
            self.assertFalse(lien(self.a,dict(self.b,**{k:'9'})))
        for t in ('158','205','160'):
            self.assertFalse(lien(self.a,dict(self.b,MatchTime=t)))

    def test_effectif(self):
        def compter(suite):
            return list(extraire([self.a,self.b]+suite,'a',self.players,Counter()))
        self.assertEqual(len(compter([])),1)
        self.assertFalse(compter([dict(self.b,action='21')]))
        self.assertFalse(compter([dict(self.b,PLID='16')]))
        self.players[0]['MINS']='2'
        self.assertFalse(compter([]))

    def test_prediction(self):
        r = next(extraire([self.a,self.b],'a',self.players,Counter()))
        rows = [dict(r,an=2017),dict(r,an=2018)]
        p = ajuster(rows,3)
        self.assertEqual(p[1,8],0)
        np.testing.assert_allclose(p.sum(1),1)
        rows[1]['dest']=2
        np.testing.assert_allclose(ajuster(rows,3),p)


if __name__=='__main__':
    unittest.main()
