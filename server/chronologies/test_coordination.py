import unittest
from coordination import extraire, variables, valide


class TestCoordination(unittest.TestCase):
    def setUp(self):
        self.effectif = {p:dict(Club='A',PosID=p,PLFORN='a',PLSURN=p) for p in ('8','9','10')}
        a = dict(team_id='A',sequence_id='1',SetNum='1',PlayNum='1',period='1',
                 MatchTime='105',score_advantage='0')
        self.actions = [dict(a,PLID='10',action='3'),dict(a,PLID='8',action='1'),
                        dict(a,PLID='B',action='2',team_id='B'),dict(a,PLID='A',action='23'),
                        dict(a,PLID='9',action='3',PlayNum='2'),
                        dict(a,PLID='10',action='4',PlayNum='2',ID='42')]

    def lire(self):
        return extraire(self.actions,3,4,self.effectif)

    def test_separation(self):
        v = self.lire()
        self.assertEqual((v['porteur'],v['passes'],v['suivant'],v['relais']),('8',['10'],'10','10'))
        self.actions[5].update(PLID='8',action='1')
        w = self.lire()
        self.assertEqual(w['suivant'],'8')
        r = dict(x=14,y=25,t=120,periode=1,rang=2,club='a',cle='9-9')
        self.assertEqual(variables(dict(r,**v),2),variables(dict(r,**w),2))

    def test_bornes(self):
        self.actions[0]['PlayNum']='0'
        self.actions[5]['SetNum']='3'
        self.assertEqual(self.lire()['passes'],[])
        self.assertEqual(self.lire()['suivant'],'?')
        self.actions[1]['MatchTime']='106'
        self.assertFalse(valide(self.lire()))
        self.assertFalse(valide(dict(tardif=False,t=20,temps_geste=19)))


if __name__=='__main__':
    unittest.main()
