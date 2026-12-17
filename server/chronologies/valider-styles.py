"""Contrôle temporel des proportions de sortie de ruck, hors simulation."""
from collections import Counter, defaultdict
from datetime import datetime
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
from profils import joueur, sortie


def extraire(dossier):
    matchs = Counter()
    rencontres = set()
    zones = defaultdict(lambda: defaultdict(lambda: defaultdict(Counter)))
    pieds = defaultdict(Counter)
    for fichier in sorted(dossier.glob('*.xml')):
        r = ET.parse(fichier)
        f = r.find('.//FixData/Data').attrib
        date = datetime.strptime(f['FxDate'], '%d/%m/%Y')
        saison = date.year - (date.month < 7)
        effectif = {p.get('PLID'): p.attrib for p in r.iter('Player')}
        lignes = [e.attrib for e in r.iter('ActionRow')]
        fx = lignes[0]['FXID']
        if fx in rencontres or saison not in (2017,2018):
            raise ValueError(fichier)
        rencontres.add(fx)
        matchs[saison] += 1
        for i,a in enumerate(lignes):
            if a['period'] not in ('1','2'):
                continue
            x = int(a['x_coord'])
            if a['action'] == '4' and a['qualifier3'] == '186':
                camp = 'domicile' if a['team_id'] == f['FxHTID'] else 'visiteur'
                pieds[camp]['total'] += 1
                pieds[camp]['dans22'] += 0 <= x <= 22
            j = sortie(lignes,i)
            if j is None or not 0 <= x <= 100:
                continue
            cle = joueur(lignes[j],effectif)
            if not cle or not cle.endswith('-9'):
                continue
            zone = '0-22' if x <= 22 else '23-50' if x <= 50 else '51-77' if x < 78 else '78-100'
            zones[saison][zone][cle][lignes[j]['action']] += 1
    return matchs, pieds, zones


def comparer(train, test):
    scores = {}
    for z, joueurs in sorted(test.items()):
        total = sum(train[z].values(),Counter())
        resultats = Counter()
        for cle,c in joueurs.items():
            individuel = train[z].get(cle)
            if not individuel:
                resultats['hors_echantillon'] += sum(c.values())
                continue
            autres = total - individuel
            ref = sum(autres.values())
            n = sum(individuel.values())
            if not ref:
                raise ValueError('Poste sans référence')
            resultats['profils'] += 1
            resultats['gestes'] += sum(c.values())
            for g in ('1','3','4'):
                p = autres[g]/ref
                q = (individuel[g]+100*p)/(n+100)
                for nom, proba in [('poste',p),('profil',q)]:
                    resultats[nom] += c[g]*(1-proba)**2 + (sum(c.values())-c[g])*proba**2
        scores[z] = resultats
    return scores


if __name__ == '__main__':
    matchs, pieds, zones = extraire(Path(sys.argv[1]))
    scores = comparer(zones[2017],zones[2018])
    print(json.dumps(dict(matchs=matchs, pieds=pieds, scores=scores),indent=2))
