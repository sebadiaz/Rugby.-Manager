import unittest
from unittest.mock import patch
from decisions_neuf import points, chronologie, complement, vecteur


def action(code, t, club='h', typ='0', res='0', ident='9'):
    return dict(action=code, MatchTime=str(t), team_id=club, ActionType=typ,
                Actionresult=res, period='1', FXID='m', ID=str(t)+club, PLID=ident)


class Decisions(unittest.TestCase):
    def test_orientation_et_chronologie(self):
        actions = [action('9', 10), action('23', 10), action('23', 20, 'v'),
                   action('11', 30, typ='295', res='299'), action('23', 40)]
        f = dict(FxHTID='h', FxATID='v', HTFTSC='7', ATFTSC='0')
        c, ok = chronologie(actions, f)
        self.assertTrue(ok)
        self.assertEqual(c['m-10h'][0], 0)
        self.assertEqual(c['m-20v'], (-5, 'h', 0))
        self.assertEqual(c['m-40h'], (7, 'v', 1))
        self.assertFalse(chronologie(actions, dict(f, HTFTSC='8'))[1])

    def test_marques(self):
        self.assertEqual(points(action('9', 1, typ='209')), 7)
        self.assertEqual(points(action('11', 1, typ='297', res='298')), 0)
        self.assertEqual(points(action('11', 1, typ='296', res='299')), 3)

    @patch('decisions_neuf.extraire', side_effect=lambda *args: {})
    def test_derniere_passe(self, _):
        actions = [action('3', 10, typ='174'), action('3', 20, ident='10', typ='169'),
                   action('3', 30, typ='169'), action('23', 30), action('3', 40)]
        self.assertEqual(complement(actions, 3, 4, {})['precedent'], 'incomplete')
        actions[3]['period'] = '2'
        self.assertEqual(complement(actions, 3, 4, {})['precedent'], 'absent')

    def test_aucune_issue_dans_le_vecteur(self):
        r = dict(x=30, y=10, rang=1, score=-3, t=3700, periode=2, club='a', cle='9',
                 domicile=0, adversaire='b', porteur='8', passes=[], precedent='complete')
        self.assertEqual(vecteur(dict(r, geste=0), 2, ['score']),
                         vecteur(dict(r, geste=2, suivant='10'), 2, ['score']))

    def test_contraste_en_points(self):
        from decisions_neuf import contraste
        rows = [dict(periode=2, t=3700, match='m', geste=2, score=1),
                dict(periode=2, t=3700, match='m', geste=0, score=-1)]
        with patch('builtins.print'):
            lo, hi = contraste(rows, [.5, .25], True, 'match')
        self.assertEqual((lo, hi), (.75, .75))
