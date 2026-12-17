import unittest
import json
from pathlib import Path
import numpy as np
from gestes_directs import variables
from pentes_neuf import grille, prevoir


class TestGestes(unittest.TestCase):
    def test_sans_cible(self):
        r = ['9_course',2017,'m','p',dict(poste='9'),'102',0,'id']
        a = variables(r)
        r[5:7] = ['105',1]
        self.assertEqual(a,variables(r))
        r[0] = 'offload'
        self.assertEqual(variables(r)['type_geste'],'105')

    def test_marginale(self):
        x = np.ones((3,1))
        z = np.zeros(3)
        theta = np.array([-1.,.4,0.])
        args = (x, ['a','b','c'], z, 11, theta, {})
        np.testing.assert_allclose(prevoir(*args), prevoir(*args,constante_seule=True))
        self.assertEqual(len(grille(11,True)[0]),11)

    def test_paires(self):
        path = Path(__file__).with_name('gestes_directs.jsonl')
        scenes = [json.loads(l) for l in path.read_text().splitlines()]
        self.assertEqual(len(scenes),4)
        for a,b in (scenes[:2], scenes[2:]):
            self.assertEqual(a['acteur'],b['acteur'])
            self.assertEqual(a['id'].split('-')[0],b['id'].split('-')[0])
            self.assertNotEqual(a['observation'],b['observation'])
        for s in scenes:
            t = [event[0] for event in s['suite']]
            self.assertEqual(t,sorted(t))
