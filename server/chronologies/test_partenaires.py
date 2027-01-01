import unittest
from collections import Counter
from datetime import date

from partenaires import ajouter, construire, references


class Partenaires(unittest.TestCase):
    def setUp(self):
        self.xv = {'a':('9',65),'b':('10',80),'c':('18',15),'d':('8',0)}
        self.matchs = [(date(2018,1,j),fx,'club',self.xv,Counter({('a','b'):4,('b','a'):1}))
                       for j,fx in ((3,'z'),(1,'x'),(1,'y'))]

    def test_strictement_avant(self):
        x,y,z = [v for fx,i,c,d,v in construire(self.matchs,{}) if i=='a']
        self.assertEqual(x,y)
        self.assertEqual(x['passes_vers_10'],0)
        self.assertIsNone(x['passes_du_9'])
        self.assertEqual(z['passes_vers_10'],8)
        self.assertEqual(z['passes_du_10'],2)
        self.assertEqual(z['minutes_avant'],130)
        self.assertEqual(z['depart_avec_10'],2)
        self.assertEqual(z['depart_avec_8'],0)
        self.assertEqual(z['titulaires_connus'],1)

    def test_absence_et_remplacement(self):
        rows = {i:v for fx,i,c,d,v in construire(self.matchs,{}) if fx=='z'}
        self.assertEqual(rows['c']['matchs_avant'],2)
        self.assertEqual(rows['c']['depart_avec_9'],0)
        self.assertIsNone(rows['c']['poids_kg'])
        self.assertEqual(rows['d']['matchs_avant'],0)

    def test_references(self):
        table = references()
        self.assertEqual(len(table),48)
        self.assertEqual(sum(bool(r['poids_kg']) for r in table.values()),19)
        self.assertEqual(table['9938']['nom'],'Owen Farrell')

    def test_combinaison(self):
        preparer = ajouter(lambda *args:lambda *a:dict(passes_300s=3),
                           {('z','a','club'):dict(passes_vers_10=8)})
        self.assertEqual(preparer(None,'z',{},[])(4,'a','club'),
                         dict(passes_300s=3,passes_vers_10=8))
