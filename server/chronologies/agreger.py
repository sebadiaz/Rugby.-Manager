"""Reconstitue les compteurs par match depuis les XML SuperScout locaux."""
import csv
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path
from xml.etree import ElementTree

SOURCE = ('https://github.com/jlondal/pyrugga/blob/'
          '716af4ee92eb899cce0e0a92a0ece86457a7e750/jupyter/tuts/Data/')
COLONNES = ('passes_3 courses_1 plaquages_2 rates_12 rucks_23 pieds_4 melees_5 '
            'lancers_6 mauls_24 turnovers_8 penalites_7 essais_9').split()
SUITE = {'3': 'passe', '1': 'course', '4': 'pied', '23': 'ruck'}


def apres_ruck(actions, index):
    ruck = actions[index]
    for j in range(index + 1, len(actions)):
        autre = actions[j]
        if any(autre[k] != ruck[k] for k in ('SetNum', 'period', 'sequence_id')):
            break
        if autre['team_id'] == ruck['team_id'] and autre['action'] in SUITE:
            return SUITE[autre['action']]
    return 'indetermine'


def mesurer(fichier):
    racine = ElementTree.parse(fichier)
    match = racine.find('.//FixData/Data').attrib
    actions = [e.attrib for e in racine.iter('ActionRow')]
    compte = Counter(a['action'] for a in actions)
    suites = Counter(apres_ruck(actions, i) for i, a in enumerate(actions) if a['action'] == '23')
    date = datetime.strptime(match['FxDate'], '%d/%m/%Y').date().isoformat()
    return [actions[0]['FXID'], date, match['hometeam'], match['awayteam'],
            match['HTFTSC'], match['ATFTSC'], len(actions),
            *(compte[c.split('_')[-1]] for c in COLONNES),
            *(suites[s] for s in SUITE.values()), suites['indetermine'], fichier.name]


def exporter(dossier, sortie):
    fichiers = sorted(dossier.glob('*.xml'))
    if not fichiers:
        raise ValueError('Aucun fichier XML')
    ids = set()
    with sortie.open('x', encoding='utf-8-sig', newline='') as flux:
        csvout = csv.writer(flux, delimiter=';', lineterminator='\n')
        csvout.writerow(['FXID', 'date', 'domicile', 'visiteur', 'score_dom', 'score_ext',
                         'lignes_XML', *COLONNES, *('apres_ruck_' + s for s in SUITE.values()),
                         'apres_ruck_indetermine', 'source'])
        for fichier in fichiers:
            ligne = mesurer(fichier)
            if ligne[0] in ids:
                raise ValueError('FXID dupliqué ' + ligne[0])
            ids.add(ligne[0])
            if ligne[0].startswith(('118', '119')) and fichier.name.startswith(ligne[0] + '_'):
                ligne[-1] = SOURCE + fichier.name
            csvout.writerow(ligne)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit('python3 agreger.py dossier_XML nouveau.csv')
    exporter(Path(sys.argv[1]), Path(sys.argv[2]))
