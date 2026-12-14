"""Rejeu indépendant de chaque départ d'un motif observé."""
import json
from pathlib import Path
import sys
from motifs import lire, symboles
from situations import extraire


def selection(blocs,dossier,limite=4):
    types = ['121212','11000','000','121']
    groupes = {s:[] for s in types}
    utilises = set()
    fichiers = {f.stem.split('_')[0]:f for f in dossier.glob('*.xml')}
    for s in types:
        for b in blocs:
            if len(groupes[s])>=limite:
                break
            if b['an']!=2018 or b['match'] in utilises or s not in symboles(b):
                continue
            i = symboles(b).index(s)
            phases = b['phases'][i:i+len(s)]
            catalogue = {p['id']:p for p in extraire(fichiers[b['match']]) if p['phase']=='RUCK'}
            if not all(p['id'] in catalogue for p in phases):
                continue
            suite = [catalogue[p['id']] for p in phases]
            if any(x['t']>=y['t'] for x,y in zip(suite,suite[1:])):
                continue
            if any(x['observation']!=('Ruck puis course' if c=='0' else 'Ruck puis passe')
                   for x,c in zip(suite,s)):
                continue
            utilises.add(b['match'])
            for k,(scene,c) in enumerate(zip(suite,s)):
                desc = {'0':'course directe','1':'une passe','2':'au moins deux passes'}[c]
                scene['contexte'] = (f"Motif {s} · phase {k+1}/{len(s)} · {desc} avant la course"
                                     f" · gain réel de la phase {phases[k]['dx']:+d} m")
            groupes[s].append(suite)
    for sequences in groupes.values():
        for suite in sequences:
            yield from suite


if __name__=='__main__':
    dossier = Path(sys.argv[1])
    for s in selection(list(lire(dossier)),dossier):
        print(json.dumps(s,ensure_ascii=False,separators=(',',':')))
