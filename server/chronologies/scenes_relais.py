"""Paires illustratives, même 9 dans le même match en deuxième phase."""
import json
import sys
from pathlib import Path
from relais import observations, suite, couloir
from situations import extraire


def paires(dossier,candidats):
    for fichier in sorted(dossier.glob('*.xml')):
        # Le préfixe FXID est celui des fichiers historiques SuperScout.
        fx = fichier.stem.split('_')[0]
        if fx not in candidats:
            continue
        scenes = {s['id']:s for s in extraire(fichier) if s['phase']=='RUCK'}
        possibles = []
        for a in candidats[fx]:
            for b in candidats[fx]:
                if (a['cle']!=b['cle'] or a['geste']!=2 or b['relais']!='10'
                    or couloir(a)!='intermediaire' or couloir(b)!='centre'
                    or a['id'] not in scenes or b['id'] not in scenes):
                    continue
                sa,sb = scenes[a['id']],scenes[b['id']]
                if ([e[2] for e in sa['suite'][:1]]==['pied'] and
                    [e[2] for e in sb['suite'][:2]]==['passe','pied']):
                    possibles.append((abs(a['x']-b['x']),a['id'],b['id']))
        if possibles:
            _,i,j = min(possibles)
            yield scenes[i]
            yield scenes[j]


if __name__=='__main__':
    dossier = Path(sys.argv[1])
    candidats = {}
    for r in observations(dossier,suite):
        if r['rang']==2 and r['x']<=22 and r['temps_geste']>=r['t']:
            candidats.setdefault(r['match'],[]).append(r)
    for s in paires(dossier,candidats):
        print(json.dumps(s,ensure_ascii=False,separators=(',',':')))
