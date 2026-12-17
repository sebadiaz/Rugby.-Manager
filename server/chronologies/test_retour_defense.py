import unittest
import numpy as np
from retour_defense import fenetres, contrastes


def duel(i, pid, resultat='153'):
    return dict(an=2018, match='m', plaqueur=pid, resultat=resultat,
                contexte=dict(periode='1',defense='A'), phase=('a','b',str(i)),
                chrono_c=str(i), chrono_d=str(i))


class TestRetour(unittest.TestCase):
    def setUp(self):
        self.rows = [duel(1,'p'),duel(4,'q'),duel(9,'p','161'),duel(12,'p')]

    def test_premier_retour(self):
        r, = fenetres(self.rows[::-1])
        self.assertEqual((r['immediat'],r['retour'],r['complet']),(0,1,0))

    def test_absence(self):
        self.rows[0]['plaqueur'] = 'autre'
        r, = fenetres(self.rows)
        self.assertEqual(r['retour'],0)
        self.assertIsNone(r['complet'])

    def test_fenetre_incomplete(self):
        self.assertFalse(list(fenetres(self.rows,10)))
        for mod in [dict(match='n'),dict(contexte=dict(periode='2',defense='A')),
                    dict(contexte=dict(periode='1',defense='B')),dict(chrono_c='9'),
                    dict(phase=self.rows[0]['phase']),dict(resultat='155')]:
            self.assertFalse(list(fenetres(self.rows[:3]+[dict(self.rows[3],**mod)])))

    def test_comparaison(self):
        rows = [dict(joueur=p,match=m,manque=x,retour=y) for p,m,x,y in
                [('a','1',0,1),('a','1',1,0),('b','1',0,0),('b','2',1,1)]]
        np.testing.assert_equal(contrastes(rows,'retour'),[[1,0],[0,1]])
        np.testing.assert_equal(contrastes(rows,'retour',True),[[1,0]])
