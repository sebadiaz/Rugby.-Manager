import unittest
import numpy as np
from dynamique_spatiale import situations
from test_dynamique_spatiale import exemple
from prediction_inversion import variables, par_match, comparer, predire


class TestPrediction(unittest.TestCase):
    def test_sans_suite(self):
        rows = exemple()
        a = next(situations(rows, {}))
        b = next(situations(rows[:6], {}))
        self.assertEqual(variables(a), variables(b))
        self.assertEqual(variables(a), variables(dict(a, lateral_recent=-a['lateral_recent'],
                                                     lateral_net=-a['lateral_net'])))

    def test_poids(self):
        v = par_match(np.array([1., 3., 0.]), ['a','a','b'])
        np.testing.assert_equal(v, [2., 0.])
        self.assertEqual(comparer(v-v)['p'], 1.)

    def test_predictions_independantes_du_lot(self):
        x = np.arange(60).reshape(20,3).astype(float)
        y = np.arange(20)%2
        for model in ('Ridge','ElasticNet','PLS'):
            p = predire(x,y,x,model,1)
            self.assertTrue(np.all((p>=0) & (p<=1)))
            self.assertAlmostEqual(p[0], predire(x,y,x[:1],model,1)[0])
