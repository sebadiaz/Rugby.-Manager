import unittest
from horizons import atteint,maintenu,trajectoire


class TestHorizons(unittest.TestCase):
    def suite(self,*suite):
        a = dict(team_id='A',period='1',sequence_id='1',SetNum='1',PlayNum='1',
                 x_coord='45',score_advantage='0',action='23',Actionresult='401',FXID='m')
        b = dict(a,PlayNum='2',PLID='9',action='3',ActionType='169')
        actions = [a,b]
        for k,r in enumerate(suite,2):
            c = dict(a,PlayNum=str(k),ID=str(k))
            c.update(r)
            actions.append(c)
        return trajectoire(actions,0,1,{'9':dict(PLFORN='a',PLSURN='b')})

    def test_origine(self):
        r = self.suite(*[dict(x_coord=str(x)) for x in (43,45,55,60)])
        self.assertEqual(r['points'],[-2,0,10])
        self.assertTrue(r['regulier'])
        self.assertEqual([atteint(r['points'],h) for h in (1,2,3)],[0,0,1])

    def test_interruption(self):
        for k in (dict(action='4'),dict(action='8'),dict(team_id='B'),dict(period='2'),
                  dict(SetNum='2'),dict(sequence_id='2'),dict(Actionresult='402')):
            p = self.suite(dict(x_coord='50'),k,dict(x_coord='60'))['points']
            self.assertEqual(p,[5])
            self.assertEqual(atteint(p,3),1)
            self.assertEqual(maintenu(p,3),0)

    def test_essai_et_rang(self):
        r = self.suite(dict(PlayNum='4'),dict(action='9'),dict(x_coord='55'))
        self.assertFalse(r['regulier'])
        self.assertEqual(r['points'],[0,'essai'])
        self.assertEqual(maintenu(r['points'],3),1)
        self.assertEqual(maintenu([5,4,-1],3),0)


if __name__=='__main__':
    unittest.main()
