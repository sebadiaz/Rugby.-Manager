"""Contrôle des repères temporels vidéo indépendants des XML."""
from collections import defaultdict
import csv
from pathlib import Path
import re
import sys
import numpy as np
from dynamique_spatiale import ecrire


def strict(r):
    return all(re.fullmatch(r'(?:\d+\.)?\d{1,2}\.\d{2}',r[k].strip())
               for k in ('debut_brut','fin_brute'))


def paires(rows):
    groupes = defaultdict(list)
    for r in rows:
        if int(r['debut_s_estime'])>=0:
            groupes[r['match']].append(r)
    for g in groupes.values():
        g.sort(key=lambda r:int(r['debut_s_estime']))
        for a,b in zip(g,g[1:]):
            if a['action']!='ruck' or b['action']!='ruck':
                continue
            debut,fin,suivant = int(a['debut_s_estime']),int(a['fin_s_estime']),int(b['debut_s_estime'])
            if fin<=suivant and 0<suivant-debut<=30:
                yield dict(match=a['match'],debut=debut,fin=fin,suivant=suivant,
                           duree=fin-debut,intervalle=suivant-debut,pause=suivant-fin,
                           strict=int(strict(a) and strict(b)),lien=a['lien_video'])


if __name__ == '__main__':
    with Path(sys.argv[1]).open(encoding='utf-8-sig') as f:
        rows = list(paires(csv.DictReader(f,delimiter=';')))
    for mini in (0,1):
        g = [r for r in rows if r['strict']>=mini]
        print(len(g),len({r['match'] for r in g}),{k:np.quantile([r[k] for r in g],[.25,.5,.75])
              for k in ('duree','intervalle','pause')})
    with Path(sys.argv[2]).open('w',newline='') as f:
        ecrire(f,rows)
