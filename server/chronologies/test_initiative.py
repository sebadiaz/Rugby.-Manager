import unittest
import numpy as np

from initiative import contraste, effectif, porteur, profils, vecteurs


class Initiative(unittest.TestCase):
    def test_limite(self):
        joueurs = [dict(ShirtNo=str(i),Club='a',MINS='70',PLID=str(i)) for i in range(1,17)]
        a = dict(period='1',team_id='a',action='1',PLID='16',MatchTime='1920')
        ids,limite = effectif([a],joueurs,'a')
        self.assertEqual(len(ids),15)
        self.assertEqual(limite,1160)
        self.assertEqual(effectif([],joueurs[1:],'a'),((),0))

    def test_pied_et_course(self):
        r = dict(action='23', Actionresult='401',period='1',SetNum='a',sequence_id='b',
                 PlayNum='1',team_id='c')
        p = dict(r,action='3',PlayNum='2')
        c = dict(p,action='1')
        self.assertIs(porteur([r,p,c],0),c)
        self.assertIsNone(porteur([r,p,dict(p,action='4'),c],0))
        self.assertIsNone(porteur([r,p,dict(c,SetNum='x')],0))

    def test_exposition(self):
        r = dict(ids=['p','q'],cible=0,retard=1)
        s = profils([r,dict(r,cible=1,retard=0)],np.array([[.6,.4],[.3,.7]]),'retard')
        self.assertAlmostEqual(contraste(s['p']),70)
        self.assertAlmostEqual(contraste(s['q']),-70)

    def test_cible_masquee(self):
        r = dict(ids=['p','q'],cible=0,retard=1,blocage=None,club='a',adv='b',
                 dom=1,zone='4',bord='2',rang='3',temps='1')
        self.assertEqual(list(vecteurs(r,'retard',True)),
                         list(vecteurs(dict(r,cible=1),'retard',True)))
        self.assertNotIn('reaction_p',next(vecteurs(r,'retard',False)))
