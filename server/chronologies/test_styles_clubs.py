import unittest
from styles_clubs import acteurs,contexte,stabilite
import numpy as np


class TestStylesClubs(unittest.TestCase):
    def test_intervenants(self):
        a = dict(team_id='a',sequence_id='1',period='1',SetNum='1',action='23',Actionresult='401')
        joueurs = {i:dict(Club='a',PosID=i) for i in ('9','8')}
        rows = [a,dict(a,action='3',PLID='9'),dict(a,action='1',PLID='8')]
        self.assertEqual(acteurs(rows,0,joueurs),('9-9','8-8'))
        rows.insert(2,a)
        self.assertEqual(acteurs(rows,0,joueurs),('9-9','?'))

    def test_pas_de_fuite(self):
        r = dict(club='a',adversaire='b',domicile=1,x=43,bord=20,score=7,minute=38,
                 periode='1',rang=3,codes=[0,1],gains=[-1,2],premier='32-9',porteur='47-8')
        self.assertEqual(contexte(r,True,True),contexte(dict(r,suivant='15-1',choix=0),True,True))
        self.assertNotIn('club',contexte(r))
        self.assertEqual(contexte(r),contexte(dict(r,premier='25-9')))
        self.assertNotEqual(contexte(r,False,True),contexte(dict(r,premier='25-9'),False,True))

    def test_stabilite(self):
        r = stabilite(np.arange(11),-np.arange(11))
        self.assertAlmostEqual(r['rho'],-1)
        self.assertAlmostEqual(r['sans_un_club'][1],-1)
        self.assertLess(r['p_corrige'],.05)


if __name__=='__main__':
    unittest.main()
