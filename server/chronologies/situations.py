"""Extraction de scènes dérivées, sans copie des XML. Python 3.9+."""
import argparse
if __package__:
    from .profils import joueur, sortie
else:
    from profils import joueur, sortie
from collections import Counter
import json
from pathlib import Path
from xml.etree import ElementTree

PHASES = {23: 'RUCK', 5: 'MELEE', 6: 'TOUCHE', 24: 'MAUL', 1: 'PORTE', 4: 'PORTE'}
ACTIONS = {1: 'course', 2: 'plaquage', 3: 'passe', 4: 'pied', 5: 'mêlée',
           6: 'touche', 7: 'faute', 8: 'perte', 9: 'essai', 12: 'plaquage manqué',
           23: 'ruck', 24: 'maul', 27: 'prise en touche'}


def secondes(e):
    m, s = divmod(int(e['MatchTime']), 100)
    return 60*m + s if s < 60 else -1


def classement(e, suite):
    code, typ, res = (int(e[k]) for k in ('action', 'ActionType', 'Actionresult'))
    if code == 23:
        if res == 402:
            return 'Ruck perdu'
        if res in (403, 404):
            return 'Ruck avec pénalité'
        if res == 401:
            for _, camp, acte in suite:
                if acte in ('passe', 'course', 'pied', 'perte', 'ruck', 'faute'):
                    if camp == 'A' and acte in ('passe', 'course', 'pied'):
                        return 'Ruck puis ' + acte
                    break
    if code == 5:
        if res == 259:
            return 'Mêlée à refaire'
        if res in (358, 359, 360):
            return 'Mêlée perdue ou sanctionnée'
        if res == 357:
            return 'Mêlée avec pénalité gagnée'
        if res == 353 and int(e['qualifier4']) in (362, 363):
            return 'Mêlée avec rotation'
        if res == 353:
            return {367: 'Passe du 9 en mêlée', 369: 'Départ du 9 en mêlée',
                    370: 'Prise du 8 en mêlée', 410: 'Passe du 8 en mêlée'}.get(typ)
    if code == 6 and typ != 375:
        if res == 382:
            return 'Touche volée'
        if res == 381:
            return 'Lancer non droit'
        return {371: 'Premier bloc', 372: 'Milieu de touche', 373: 'Fond de touche',
                374: 'Au-delà des 15 m'}.get(typ)
    if code == 24:
        return {401: 'Maul conservé', 402: 'Maul perdu', 405: 'Essai sur maul',
                403: 'Maul avec pénalité gagnée', 404: 'Maul sanctionné'}.get(res)
    if code == 4 and e['qualifier3'] in ('185', '186'):
        return {346: 'Box kick', 187: 'Chandelle', 188: 'Petit pied',
                189: 'Transversale', 190: 'Occupation', 191: 'Pied rasant'}.get(typ)
    if code == 1:
        if res == 122:
            return 'Passe après contact'
        if any(camp == 'A' and acte == 'perte' for _, camp, acte in suite[:2]):
            return 'Course suivie d’une perte'
        return {102: 'Pick and go', 104: 'Relance après réception', 106: 'Course de soutien'}.get(typ)


def contexte_touche(lignes, i, jouables):
    """Dernier geste proche dans le flux, sans déduire une causalité."""
    lancer = lignes[i]
    for j in range(i - 1, max(-1, i - 32), -1):
        a = lignes[j]
        if a['period'] != lancer['period']:
            break
        if a['action'] in ('15', '17', '26'):  # métadonnées de séquence et changements
            continue
        dt = secondes(lancer) - secondes(a)
        if secondes(a) < 0 or not 0 <= dt <= 90:
            break
        if a['action'] == '4' and a['Actionresult'] == '193':
            if a['team_id'] == lancer['team_id']:
                return {'contexte': 'Pied du camp lanceur'}
            scene = jouables.get(a['ID'])
            if scene:
                return {'contexte': 'Pied adverse', 'avant': scene}
            return {'contexte': 'Pied adverse'}
        if a['action'] in ('2', '8', '12'):
            return {'contexte': 'Plaquage ou perte'}
        break
    return {'contexte': 'Indéterminé'}


def extraire(fichier):
    root = ElementTree.parse(fichier)
    match = root.find('.//FixData/Data').attrib
    effectif = {p.get('PLID'): p.attrib for p in root.iter('Player')}
    joueurs = {p.get('PLID'): int(p.get('ShirtNo')) for p in root.iter('Player')}
    lignes = [e.attrib for e in root.iter('ActionRow')]
    pieds = {}
    for i, e in enumerate(lignes):
        code = int(e['action'])
        if code not in PHASES or e['period'] not in ('1', '2'):
            continue
        t = secondes(e)
        x, y = int(e['x_coord']), int(e['y_coord'])
        if t < 0 or not 1 <= x <= 99 or not 0 <= y <= 68:
            continue
        if code == 5 and not (5 <= x <= 95 and 5 <= y <= 63):
            continue
        if code == 6 and (min(y, 68-y) > 3 or not 5 <= x <= 95):
            continue
        numero = joueurs.get(e['PLID'])
        if code in (1, 4) and (not numero or numero > 15 or numero < 1):
            continue
        suite = []
        for b in lignes[i+1:i+32]:
            dt = secondes(b) - t
            if b['period'] != e['period'] or dt > 20 or b['action'] in ('17', '26', '14'):
                break
            acte = ACTIONS.get(int(b['action']))
            if dt >= 0 and acte:
                suite.append([dt, 'A' if b['team_id'] == e['team_id'] else 'B', acte])
                if len(suite) == 5 or acte in ('essai', 'faute', 'perte', 'mêlée', 'touche'):
                    break
        label = classement(e, suite)
        if not label:
            continue
        equipes = [match['hometeam'], match['awayteam']]
        if e['team_id'] == match['FxATID']:
            equipes.reverse()
        elif e['team_id'] != match['FxHTID']:
            continue
        scene = dict(id=e['FXID'] + '-' + e['ID'], date=match['FxDate'], equipes=equipes,
                   phase=PHASES[code], periode=int(e['period']), t=t, x=x, y=y,
                   porteur=numero if code in (1, 4) else None, observation=label, suite=suite)
        j = sortie(lignes, i) if code == 23 else i if code in (1, 4, 6) else None
        acteur = joueur(lignes[j], effectif) if j is not None else None
        if acteur:
            scene['acteur'] = acteur
        if code == 4:
            pieds[e['ID']] = scene
        if code == 6:
            scene.update(contexte_touche(lignes, i, pieds))
        yield scene


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('dossier', type=Path)
    parser.add_argument('sortie', type=Path)
    parser.add_argument('--toutes', action='store_true', help='JSONL local, toutes les scènes admissibles')
    args = parser.parse_args()
    fichiers = sorted(args.dossier.glob('*.xml'))
    if not fichiers:
        parser.error('Aucun XML')
    compte = Counter()
    with args.sortie.open('x', encoding='utf8') as sortie:
        if not args.toutes:
            sortie.write('window.scenesReelles = [\n')
        for index, fichier in enumerate(fichiers):
            scenes = list(extraire(fichier))
            if not scenes:
                raise ValueError(f'Aucune scène dans {fichier}')
            if not args.toutes:
                # Favoriser la diversité des cas et des zones, jamais une fréquence cible.
                scenes = [min(scenes, key=lambda s: (compte[s['observation']], -len(s['suite']),
                              abs(s['x'] - (index * 37 % 100))))]
            for s in scenes:
                compte[s['observation']] += 1
                ligne = json.dumps(s, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
                sortie.write(ligne + ('\n' if args.toutes else ',\n'))
        if not args.toutes:
            sortie.write('];\n')
    print(sum(compte.values()), 'scènes', len(compte), 'situations', compte)


if __name__ == '__main__':
    main()
