import unittest
from dynamique import enrichir,secondes


def duel(t,phase=1,resultat='153',**kw):
    d = dict(match='m',plaqueur='a',porteur='b',contexte=dict(periode='1',score=1),
             chrono_c=t,chrono_d=t,phase=(phase,1,1),resultat=resultat)
    d.update(kw)
    return d


class TestDynamique(unittest.TestCase):
    def test_temps(self):
        self.assertEqual(secondes('1259'),779)
        self.assertIsNone(secondes('1260'))
        for a in (duel(201),duel(100,chrono_d=200),duel(100,phase=2),
                  duel(100,match='autre'),duel(100,contexte=dict(periode='2',score=0))):
            b = list(enrichir([a,duel(200,2)]))[-1]
            self.assertEqual((b['charge'],b['precedent']),(0,'aucun'))

    def test_charge(self):
        a,b = list(enrichir([duel(100,resultat='161'),duel(600,2)]))
        self.assertEqual((b['charge'],b['precedent']),(1,'161'))
        self.assertEqual(list(enrichir([duel(100),duel(601,2)]))[-1]['charge'],0)
        self.assertEqual(list(enrichir([duel(100,plaqueur='b',porteur='a'),duel(200,2)]))[-1]['precedent'],'aucun')

    def test_causalite(self):
        a = list(enrichir([duel(100),duel(200,2)]))
        b = list(enrichir([duel(100,resultat='161'),duel(200,2,resultat='161')]))
        self.assertEqual(a[0]['blocs'],b[0]['blocs'])
        self.assertNotEqual(a[1]['blocs'],b[1]['blocs'])


if __name__=='__main__':
    unittest.main()
