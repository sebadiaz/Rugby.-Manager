import unittest
import numpy as np
from reactions import situations, vecteur, contrastes, classer, AXES


def duel(**kw):
    d = dict(an=2017,plaqueur='12',porteur='18',contexte={},blocs={},resultat='153',
             minute=60,serre=1,charge=2,precedent='161')
    return dict(d,**kw)


class TestReactions(unittest.TestCase):
    def test_comparateurs(self):
        self.assertEqual(situations(duel()),(1,1,1))
        self.assertEqual(situations(duel(precedent='153',charge=1,serre=0)),(-1,-1,-1))
        self.assertEqual(situations(duel(precedent='aucun',minute=59)),(0,1,0))

    def test_avant_duel(self):
        self.assertEqual(vecteur(duel(),AXES),vecteur(duel(resultat='161'),AXES))
        self.assertNotIn('apres_echec_12',vecteur(duel(precedent='160'),AXES))

    def test_contrastes(self):
        rows = [duel()]*3+[duel(precedent='153')]*7+[duel(precedent='aucun')]*10
        x = contrastes(rows,np.array([1.]*3+[0.]*7+[.5]*10))
        self.assertEqual(x,{('12',2017,'apres_echec'):(3,1.)})
        self.assertEqual(contrastes(rows[:19],np.zeros(19)),{})

    def test_controle(self):
        from sensibilite import simulation
        rows = [duel(an=an,plaqueur=str(i),charge=c) for i in range(25)
                for an in (2017,2018) for c in ([0,2]*10)]
        p = np.linspace(.05,.2,len(rows))
        b = simulation(rows,p,1,100)
        self.assertEqual(b["n"],25)
        self.assertGreater(b["scenarios"]["3"]["rho_median"],b["scenarios"]["1"]["rho_median"])

    def test_classes_identiques(self):
        x = np.random.default_rng(42).normal(size=(30,3))
        for resultat in classer(x,x).values():
            self.assertEqual(resultat['ari'],1.)
            self.assertEqual(resultat['accord'],1.)


if __name__=='__main__':
    unittest.main()
