import unittest
from valeur import issue,cible,attributs


class TestValeur(unittest.TestCase):
    def setUp(self):
        a = dict(team_id='A',period='1',sequence_id='1',SetNum='1',PlayNum='1',
                 x_coord='45',score_advantage='0',action='23',Actionresult='401')
        self.ruck = a
        self.passe = dict(a,PlayNum='2',PLID='9',action='3',ActionType='169')

    def fin(self,*suite):
        return issue([self.ruck,self.passe,*suite],0,1,{'9':dict(PLFORN='a',PLSURN='b')})

    def test_gain(self):
        r = self.fin(dict(self.ruck,x_coord='48'))
        self.assertEqual(cible(r,3),1)
        self.assertEqual(cible(r,5),0)
        self.assertEqual(cible(self.fin(dict(self.ruck,action='9')),5),1)

    def test_interruption(self):
        for v in (dict(action='4'),dict(action='8'),dict(team_id='B'),dict(SetNum='2'),
                  dict(sequence_id='2'),dict(period='2'),dict(Actionresult='402')):
            self.assertEqual(cible(self.fin(dict(self.ruck,**v),dict(self.ruck,x_coord='52')),3),0)

    def test_avant_choix(self):
        r = dict(self.fin(),x=45,y=10,periode=1,t=80,rang=1,cle='9-9',club='A')
        autre = dict(r,type_geste='174',gain=10,fin='ruck',relais='10',suivant='10')
        self.assertEqual(attributs(r,0),attributs(autre,0))
        self.assertNotEqual(attributs(r,0),attributs(r,1))


if __name__=='__main__':
    unittest.main()
