import unittest

from confiance import apparier, episodes, geste, variables


def passe(t, dest, erreur=0):
    return dict(t=t, fin=t+1, fin_avant=t-1, geste=('passe',erreur), match='m', an=2018,
                dest=dest, ids=list(map(str,range(1,16))), sequence='i', id=str(t),
                contexte=dict(club='a',zone='1',bande='2',rang='3'))


class Confiance(unittest.TestCase):
    def test_codage(self):
        self.assertEqual(geste(dict(action='1',Actionresult='119')), ('course',1))
        self.assertEqual(geste(dict(action='3',ActionType='174')), ('passe',1))
        self.assertIsNone(geste(dict(action='3',ActionType='151')))

    def test_horizons(self):
        rows = list(episodes([passe(1,9,1),passe(30,7),passe(50,9),passe(70,2)]))
        self.assertEqual([(r['rang'],r['retour']) for r in rows[:2]],[(1,0),(3,1)])
        self.assertEqual(variables(rows[0]),variables(dict(rows[0],retour=1,erreur=0)))

    def test_censure(self):
        self.assertEqual(list(episodes([passe(1,9),passe(303,9)])),[])
        self.assertEqual(list(episodes([passe(1,9),passe(2,9)])),[])
        self.assertEqual(len(list(episodes([passe(1,9),passe(302,9)]))),1)

    def test_appariement(self):
        r = dict(match='m',neuf='n',partenaire='p',type='passe',erreur=0,retour=0)
        obs = [r,dict(r,retour=1),dict(r,match='autre'),dict(r,partenaire='x'),
               dict(r,type='course'),dict(r,neuf='b'),dict(r,erreur=1,retour=1)]
        self.assertEqual(apparier(obs),[('m',1,.5)])
