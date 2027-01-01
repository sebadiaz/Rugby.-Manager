import unittest
from motifs import chaines, symboles, permutations, fenetres


def actions(s):
    def ligne(code,phase):
        return dict(action=code,PlayNum=str(phase),team_id='a',sequence_id='1',SetNum='1',
                    period='1',FXID='m',ID=str(phase),x_coord='40',y_coord='21',Actionresult='401')
    rows = [ligne('23',1)]
    for k,n in enumerate(s,2):
        rows.extend(ligne('3',k) for _ in range(int(n)))
        rows.extend([ligne('1',k),ligne('23',k)])
    return rows


def bloc(s):
    return dict(phases=next(chaines(actions(s))))


class TestMotifs(unittest.TestCase):
    def test_codage(self):
        b = bloc('01320')
        self.assertEqual(symboles(b),'01220')
        self.assertEqual([s for _,_,s in fenetres([b],3)],['012','122','220'])

    def test_rupture(self):
        for d in (dict(period='2'),dict(SetNum='2'),dict(sequence_id='2'),dict(team_id='b'),
                  dict(Actionresult='402'),dict(PlayNum='8')):
            a = actions('000')
            a[2].update(d)
            self.assertFalse(list(chaines(a)))

    def test_permutation(self):
        r = permutations([bloc('0000'),bloc('111')],['000','111','001'],100)
        self.assertTrue((r['000']==2).all())
        self.assertTrue((r['001']==0).all())
        b = bloc('121')
        b['phases'][1]['x'] = 95
        self.assertTrue((permutations([b],['121'],100,True)['121']==1).all())
        self.assertAlmostEqual(permutations([b],['121'],2000)['121'].mean(),1/3,delta=.05)


if __name__=='__main__':
    unittest.main()
