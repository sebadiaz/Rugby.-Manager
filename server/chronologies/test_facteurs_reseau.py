import unittest
import numpy as np
from facteurs_reseau import centrer, cohorte, rangs, COMMUNS, RESEAU, corriger


class TestFacteursReseau(unittest.TestCase):
    def test_seuil_par_saison(self):
        ligne = {c:[(10,1.),(10,2.)] for c in COMMUNS}
        ligne.update({c:(3.,4.) for c in RESEAU})
        faible = dict(ligne,offload=[(10,1.),(9,2.)])
        ids,p,(a,b) = cohorte({('7','9'):ligne,('8','10'):faible},10)
        self.assertEqual(ids,[('7','9')])
        self.assertEqual(a.shape,(1,15))
        self.assertEqual(b[0,-1],4.)

    def test_centrage(self):
        x = np.array([[1,2],[3,4],[100,101],[110,107]])
        postes = np.array([9,9,10,10])
        a = centrer(x,postes)
        np.testing.assert_allclose(a,[[-1,-1],[1,1],[-5,-3],[5,3]])
        r = rangs(a,postes)
        np.testing.assert_allclose((r*r).sum(0),1.)
        np.testing.assert_allclose(r[:2].sum(0),0.)

    def test_correction(self):
        lignes = [dict(p=.1),dict(p=.001),dict(p=.03)]
        corriger(lignes)
        np.testing.assert_allclose([r['p_holm'] for r in lignes],[.1,.003,.06])
