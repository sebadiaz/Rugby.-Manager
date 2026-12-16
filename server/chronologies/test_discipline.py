from collections import Counter
import csv
from datetime import datetime
from pathlib import Path
import unittest
import numpy as np

from discipline import historique, preparateur, sanction
from penalites import deviance, poisson


class Discipline(unittest.TestCase):
    def test_pas_de_double_carton(self):
        self.assertEqual(sanction(dict(action='7',qualifier4='233',Actionresult='237')),'pen')
        self.assertEqual(sanction(dict(action='21',ActionType='246')),'jaune')
        self.assertEqual(sanction(dict(action='7',qualifier4='235')),'franc')

    def test_journee_et_fenetre(self):
        def match(j,k):
            return datetime(2018,1,j),str(k),'r',{'a':Counter(pen=k),'b':Counter()}, {'i':Counter(minutes=40,pen=1)}
        rows = list(historique([match(j,j) for j in range(1,8)]+[match(7,8)]))
        self.assertIsNone(rows[0][4]['a']['arbitre_pen'])
        for r in rows[-2:]:
            self.assertEqual(r[4]['a']['club_pen5'],4.)
            self.assertEqual(r[4]['a']['arbitre_matchs'],6)
            self.assertEqual(r[5]['i']['joueur_pen80'],2.)

    def test_temps(self):
        def a(t,p='1'):
            return dict(action='7',qualifier4='233',period=p,MatchTime=str(t),team_id='a',PLID='i')
        actions = [a(10),a(12),a(9),a(10),a(4100,'2'),a(8)]
        pre = preparateur({'m':({'a':{},'b':{}},{'i':{}})})
        calcul = pre(None,'m',{'i':dict(Club='a',PosID='1')},actions)
        self.assertEqual(calcul(3,'i','a')['joueur_pen_match'],1)
        v = calcul(4,'i','a')
        self.assertEqual(v['club_pen_match'],4)
        self.assertEqual(v['club_pen_600s'],0)

    def test_comptage(self):
        p = Path(__file__).with_name('discipline_equipes.csv')
        with p.open() as f:
            rows = list(csv.DictReader(f,delimiter=';'))
        self.assertEqual(len(rows),484)
        self.assertEqual([sum(int(r[k]) for r in rows) for k in ('pen','franc','jaune','rouge')],
                         [4571,368,204,15])

    def test_poisson(self):
        x = np.array([[1,i%2] for i in range(12)])
        y = np.array([4,8,2,4,3,6]*2)
        b,_,df = poisson(x,y,np.arange(12)//2)
        self.assertEqual(df,5)
        np.testing.assert_allclose(np.exp(b),[3,2])
        self.assertEqual(deviance(np.array([0]),np.array([2]))[0],4)
