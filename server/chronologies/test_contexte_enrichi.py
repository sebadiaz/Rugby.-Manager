from datetime import date,timedelta
from unittest.mock import patch
import unittest

from contexte_enrichi import avant_match, contexte, preparateur
from latentes import lignes


def action(t,code='1',ident='a',club='c',periode='1',y=30):
    return dict(period=periode,team_id=club,PLID=ident,action=code,MatchTime=str(t),
                Actionresult='401',y_coord=str(y))


class Contexte(unittest.TestCase):
    def test_jour_et_futur_exclus(self):
        d = date(2018,9,10)
        h = [(d-timedelta(days=j),'c','9',50) for j in (-1,0,1,28,29)]
        self.assertEqual(avant_match(h,d,'c','9'),dict(jours_depuis_match=1,matchs_28j=2,
                         minutes_28j=100,matchs_club=3,matchs_poste=3))
        self.assertIsNone(avant_match([],d,'c','9')['jours_depuis_match'])

    def test_horloge_et_fenetres(self):
        c = contexte([(t,action(0)) for t in (9,10,220,310,311)],310,'a')
        self.assertEqual(c['courses_300s'],2)
        self.assertEqual(c['courses_equipe_90s'],1)
        self.assertEqual(c['depuis_geste_s'],90)
        self.assertEqual(c['part_acteur_90s'],1)

    def test_rucks(self):
        flux = [(30,action(0,'23',y=12)),(20,action(0,'23',y=66))]
        c = contexte(flux,40,'a')
        self.assertEqual(c['largeur_rucks_m'],54)
        self.assertEqual(c['intervalle_rucks_s'],10)
        self.assertIsNone(c['part_acteur_90s'])
        self.assertIsNone(contexte(flux+[flux[0]],40,'a')['largeur_rucks_m'])

    def test_ordre_xml_camp_periode(self):
        actions = [action(10),action(11,ident='b',club='v'),action(12,periode='2'),
                   action(14),action(16),action(14),action(3)]
        calcul = preparateur({})(date.today(),'m',{'a':dict(Club='c',PosID='9'),
                              'b':dict(Club='v',PosID='8')},actions)
        c = calcul(5,'a','c')
        self.assertEqual(c['courses_equipe_90s'],1)
        self.assertEqual(c['depuis_geste_s'],4)
        self.assertEqual(len(c),18)

    def test_absence_et_zero(self):
        e = (2017,'m','a','c',{},'102',{'pick_go':True},{'d':None,'n':0},'e')
        with patch('latentes.evenements',return_value=[e]):
            self.assertEqual(next(lignes(None))[1][4],dict(d_absent=1,n=0))
