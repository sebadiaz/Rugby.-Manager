"""Paires passe et course du même 9, sans filtrer sur la progression."""
from pathlib import Path
import json
import sys
from coordination import observations, extraire, valide
from situations import extraire as scenes


def selection(dossier):
    groupes = {}
    for r in observations(dossier,extraire):
        if (valide(r) and r['porteur'] in ('8','10') and r['geste'] in (0,1)
                and 5<=r['x']<=95 and 0<=r['y']<=68):
            groupes.setdefault((r['match'],r['cle']),[]).append(r)
    retenus = {}
    for (match,cle),g in groupes.items():
        for a in g:
            for b in g:
                if a['geste']!=0 or b['geste']!=1 or a['porteur']!=b['porteur'] or a['periode']!=b['periode']:
                    continue
                d = abs(a['x']-b['x'])+abs(a['y']-b['y'])
                if d<=15 and (match not in retenus or d<retenus[match][0]):
                    retenus[match] = (d,a,b)
    for f in sorted(dossier.glob('*.xml')):
        paire = retenus.get(f.stem.split('_')[0])
        if not paire:
            continue
        _,a,b = paire
        candidats = {s['id']:s for s in scenes(f) if s['phase']=='RUCK'
                      and s['suite'] and s['suite'][0][1]=='A'}
        if (all(r['id'] in candidats for r in (a,b)) and
            [candidats[r['id']]['suite'][0][2] for r in (a,b)]==['passe','course']):
            for r in (a,b):
                yield dict(candidats[r['id']],porteur=int(r['porteur']))


if __name__=='__main__':
    for s in selection(Path(sys.argv[1])):
        print(json.dumps(s,ensure_ascii=False,separators=(',',':')))
