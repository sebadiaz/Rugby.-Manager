import unittest
from collections import Counter
from duels import apparier


class TestDuels(unittest.TestCase):
    def setUp(self):
        self.c = dict(action='1',team_id='A',period='1',SetNum='3',PlayNum='2',
                      sequence_id='1',x_coord='14',y_coord='25')
        self.d = dict(self.c,team_id='B',action='2',qualifier3='0',x_coord='86',y_coord='43')

    def test_unique(self):
        audit = Counter()
        actions = [self.c,dict(self.d,qualifier3='441'),self.d,dict(self.d,action='12'),self.d]
        self.assertEqual(list(apparier(actions,audit)),[(self.c,self.d)])
        self.assertEqual(audit,dict(code2=3,assistance=1,secondaire=1,code12_ignore=1))

    def test_coordonnees_et_phase(self):
        for k in ('period','SetNum','PlayNum','sequence_id','x_coord','y_coord'):
            self.assertFalse(list(apparier([self.c,dict(self.d,**{k:'99'})],Counter())))
        self.assertFalse(list(apparier([self.c,dict(self.d,team_id='A')],Counter())))

    def test_ambiguite(self):
        self.assertFalse(list(apparier([self.c,self.d,self.c],Counter())))
        self.assertEqual(list(apparier([self.d,self.c],Counter())),[(self.c,self.d)])


if __name__=='__main__':
    unittest.main()
