"""Tester les frontières entre un ruck collectif et le geste individuel."""
import unittest
from profils import joueur, sortie


def ligne(action, **kw):
    return dict({'action':action, 'team_id':'42', 'period':'1', 'sequence_id':'5',
                 'SetNum':'2', 'Actionresult':'401', 'PLID':'42'}, **kw)


class Profils(unittest.TestCase):
    def test_attribution(self):
        effectif = {'9':{'Club':'42','PosID':'9'},'42':{'Club':'42','PosID':'4'}}
        self.assertIsNone(joueur(ligne('23'),effectif))
        self.assertIsNone(joueur(ligne('3', PLID='9',team_id='89'),effectif))
        self.assertEqual(joueur(ligne('3', PLID='9'),effectif),'9-9')

    def test_premier_geste(self):
        for geste in ('1','3','4'):
            self.assertEqual(sortie([ligne('23'),ligne(geste),ligne('3')],0),1)
        self.assertIsNone(sortie([ligne('23',Actionresult='402'),ligne('3')],0))

    def test_frontieres(self):
        for champ in ('period','sequence_id','SetNum','team_id'):
            self.assertIsNone(sortie([ligne('23'),ligne('3',**{champ:'99'})],0))
        for code in ('7','8','23','26'):
            self.assertIsNone(sortie([ligne('23'),ligne(code),ligne('1')],0))


if __name__ == '__main__':
    unittest.main()
