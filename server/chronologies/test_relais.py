import json
from pathlib import Path
import unittest
from relais import couloir, features, suite


class TestRelais(unittest.TestCase):
    def test_limites(self):
        for y,c in [(9,'bord'),(10,'intermediaire'),(19,'intermediaire'),(20,'centre')]:
            for largeur in (y,68-y):
                self.assertEqual(couloir(dict(y=largeur)),c)

    def test_chaine(self):
        joueurs = {'9':dict(PLFORN='A',PLSURN='B'), '10':dict(Club='a',PosID='10')}
        passe = dict(action='3',team_id='a',period='1',PlayNum='2',sequence_id='3',
                     SetNum='1',PLID='9')
        pied = dict(passe,action='4',PLID='10',ID='123')
        def lire(*apres):
            return suite([dict(score_advantage='2'),passe,*apres],0,1,joueurs)['relais']
        self.assertEqual(lire(passe,pied),'10')
        self.assertEqual(lire(dict(passe,action='1'),pied),'')
        for k in ('team_id','period','PlayNum','sequence_id','SetNum'):
            self.assertEqual(lire(dict(pied,**{k:'x'})),'')

    def test_prediction(self):
        r = dict(x=14,y=25,t=120,periode=1,rang=2,score=0,club='a',cle='9-9')
        self.assertEqual(features(r,4),features(dict(r,geste=0,relais='10',cible='123'),4))

    def test_paires(self):
        scenes = [json.loads(l) for l in Path(__file__).with_name('relais.jsonl').read_text().splitlines()]
        self.assertEqual(len(scenes),20)
        for a,b in zip(scenes[::2],scenes[1::2]):
            self.assertEqual(a['acteur'],b['acteur'])
            self.assertEqual(a['id'].split('-')[0],b['id'].split('-')[0])
            self.assertEqual((couloir(a),couloir(b)),('intermediaire','centre'))
            self.assertEqual(a['suite'][0][2],'pied')
            self.assertEqual([e[2] for e in b['suite'][:2]],['passe','pied'])


if __name__=='__main__':
    unittest.main()
