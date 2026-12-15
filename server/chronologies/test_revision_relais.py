import unittest
from revision_relais import paires, variables


def action(code, ident, rang, x, t):
    return dict(action=code, PLID=ident, team_id='c', period='1', MatchTime=str(t),
                Actionresult='401' if code=='23' else '0', ActionType='169' if code=='3' else '0',
                x_coord=str(x), y_coord='20', FXID='m', ID=str(t), PlayNum=str(rang),
                sequence_id='1', SetNum='1',score_advantage='0')


class Revision(unittest.TestCase):
    def setUp(self):
        self.actions = [action('23','c',1,41,1),action('3','9',2,41,2),action('1','8',2,40,3),
                        action('23','c',2,40,4),action('3','9',3,40,5),action('1','10',3,43,6),
                        action('23','c',3,43,7)]
        self.effectif = {i:dict(PosID=i, Club='c',PLFORN='A',PLSURN='B') for i in ('8','9','10')}
        self.effectif['19'] = self.effectif['9']

    def lire(self):
        return list(paires(self.actions,self.effectif,{'m-4':(3,'a',1)}))

    def test_gain_et_changement(self):
        r, = self.lire()
        self.assertEqual((r['gain'], r['changement'], r['objectif'], r['score']), (-1,1,1,3))
        self.actions[5]['PLID'] = '8'
        s, = self.lire()
        self.assertFalse(s['changement'])
        self.assertEqual(variables(r,True), variables(s,True))

    def test_pied(self):
        self.actions[5]['action'] = '4'
        r, = self.lire()
        self.assertEqual((r['pied'], r['continuite'], r['objectif']), (1,0,0))

    def test_autre_neuf(self):
        self.actions[4]['PLID'] = '19'
        self.assertFalse(self.lire())

    def test_rupture(self):
        self.actions[3]['SetNum'] = '2'
        self.assertFalse(self.lire())

    def test_passe_incomplete(self):
        self.actions[4]['ActionType'] = '174'
        self.assertFalse(self.lire())
