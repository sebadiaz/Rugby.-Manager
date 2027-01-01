import unittest
from distance_defense import apparier
from retour_defense import distance


def cas(manque, d, **kw):
    return dict(dict(an=2018, joueur='a', match='m', meme_possession=1,
                     delai=8, distance=d, manque=manque), **kw)


class TestDistance(unittest.TestCase):
    def test_geometrie(self):
        self.assertEqual(distance(dict(x=5,y=10),dict(x=2,y=14)),5.)

    def test_maximum_sans_remise(self):
        rows = [cas(1,5),cas(1,1),cas(0,4),cas(0,9)]
        paires = list(apparier(rows,5,3))
        self.assertEqual([(a['distance'],b['distance']) for a,b in paires],[(5,9),(1,4)])
        self.assertEqual(len(list(apparier(rows[:3],5,3))),1)

    def test_seuils(self):
        for kw in [dict(an=2017),dict(joueur='b'),dict(meme_possession=0),
                   dict(delai=12),dict(distance=10.01)]:
            self.assertFalse(list(apparier([cas(1,5),cas(0,10,**kw)],5,3)))
        rows = [cas(1,5),cas(0,10,delai=11,match='n')]
        self.assertEqual(len(list(apparier(rows,5,3))),1)
        self.assertFalse(list(apparier(rows,5,3,True)))
