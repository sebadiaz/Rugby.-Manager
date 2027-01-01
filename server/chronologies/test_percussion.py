import unittest
from percussion import courses, communs
from rythme_video import paires


class TestPercussion(unittest.TestCase):
    def setUp(self):
        self.c = dict(action='1',ID='1',PLID='p',team_id='A',period='1',SetNum='3',
                      PlayNum='2',sequence_id='1',x_coord='14',y_coord='25',Metres='10',
                      ActionType='103',qualifier3='109',qualifier4='460')
        self.d = dict(self.c,team_id='B',PLID='d',action='2',qualifier3='0',
                      Actionresult='161',x_coord='86',y_coord='43')
        self.ids = {i:dict(PosID='8',Club='A' if i=='p' else 'B') for i in ('p','d','e')}

    def test_assistance_unique(self):
        aide = dict(self.d,PLID='e',qualifier3='441')
        r, = courses([self.c,self.d,aide,aide],self.ids)
        self.assertEqual((r['dominant'],r['dix'],r['defenseurs'],r['manque']),(1,1,2,1))

    def test_ambiguite(self):
        rows = list(courses([self.c,dict(self.c,ID='2'),self.d],self.ids))
        self.assertTrue(all(r['contact_m'] is None for r in rows))

    def test_inconnu(self):
        r, = courses([dict(self.c,qualifier4='0'),dict(self.d,PLID='inconnu')],self.ids)
        self.assertIsNone(r['dominant'])
        self.assertIsNone(r['multiple'])

    def test_poste(self):
        g = {('a','1'):([1]*25,[1]*10),('a','2'):([1]*20,[1]*20)}
        self.assertEqual(communs(g,20)['a'][1],'2')

    def test_video(self):
        a = dict(match='1',action='ruck',debut_s_estime=60,fin_s_estime=64,
                 debut_brut='1.00',fin_brute='1.04',lien_video='')
        b = dict(a,debut_s_estime=70,fin_s_estime=76,debut_brut='1.1')
        r, = paires([b,a])
        self.assertEqual((r['intervalle'],r['pause'],r['strict']),(10,6,0))
        self.assertFalse(list(paires([a,dict(b,match='2')])))
        self.assertFalse(list(paires([a,dict(b,debut_s_estime=63)])))
