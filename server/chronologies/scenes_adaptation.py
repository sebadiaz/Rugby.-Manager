"""Trois départs indépendants pour chaque série de deux phases sans gain."""
import json
from pathlib import Path
import sys
from collections import Counter
from adaptation import lire, sans_gain
from situations import extraire


def selection(rows,dossier,limite=5):
    fichiers = {f.stem.split('_')[0]:f for f in dossier.glob('*.xml')}
    matchs = set()
    for c in (3,0,1,2):
        n = 0
        for r in rows:
            if (r['an']!=2018 or r['match'] in matchs or r['choix']!=c
                    or r['strict']!=c or not sans_gain(r,2) or (c==3 and not r['direct_pied'])):
                continue
            ids = r['avant'][-2:]+[r['id']]
            scenes = {s['id']:s for s in extraire(fichiers[r['match']]) if s['phase']=='RUCK'}
            if not all(i in scenes for i in ids):
                continue
            trio = [scenes[i] for i in ids]
            if not trio[0]['t']<trio[1]['t']<trio[2]['t']:
                continue
            if trio[2]['observation']!='Ruck puis '+('course','passe','passe','pied')[c]:
                continue
            if [b['x']-a['x'] for a,b in zip(trio,trio[1:])]!=r['gains'][-2:]:
                continue
            matchs.add(r['match'])
            nom = ('course directe','une passe','plusieurs passes','pied direct')[c]
            for k,scene in enumerate(trio):
                scene['contexte'] = (f"Départ {k+1}/3 · gains successifs {r['gains'][-2]:+d} m, "
                                     f"{r['gains'][-1]:+d} m · suite observée — {nom}")
                yield scene
            n += 1
            if n==limite:
                break


if __name__=='__main__':
    dossier = Path(sys.argv[1])
    for s in selection(list(lire(dossier,Counter())),dossier):
        print(json.dumps(s,ensure_ascii=False,separators=(',',':')))
