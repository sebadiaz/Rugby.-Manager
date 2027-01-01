import unittest
from effets_sortie import matrices, contexte, donnees, evaluer
from dynamique_spatiale import situations
from test_dynamique_spatiale import exemple


class TestEffets(unittest.TestCase):
    def setUp(self):
        self.r = dict(next(situations(exemple(), {})), saison=2018, score=3, dom=1,
                      adversaire='b', poste='9', joueur='42')

    def test_informations_futures(self):
        r = dict(self.r, cible_sortie='4', cible_dy=None, cible_ruck=None)
        self.assertEqual(contexte(r), contexte(self.r))
        self.assertEqual(donnees([self.r,r], 'pied', 2018)[2].tolist(), [0,1])
        self.assertEqual(donnees([self.r,r], 'inversion', 2018)[2].tolist(), [1])

    def test_inconnu(self):
        a = donnees([self.r], 'pied', 2018)
        b = donnees([dict(self.r, joueur='99')], 'pied', 2018)
        u,v = matrices(a,b)
        self.assertEqual([x.nnz for x in u[1:]], [2,1,1])
        self.assertEqual([x.nnz for x in v[1:]], [2,1,0])

    def test_match_partage(self):
        a = donnees([self.r], 'pied', 2018)
        with self.assertRaises(ValueError):
            list(evaluer(a,a,'pied'))
