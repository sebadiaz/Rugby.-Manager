"""Trois départs de ruck rejouables par séquence, avec trajectoire historique."""
from pathlib import Path
import sys
import json
from horizons import trajectoire, observations, valide
from situations import extraire


def selection(rows,dossier,limite=12):
    par_id = {r['id']:r for r in rows if r['saison']==2018 and valide(r)}
    candidats = {}
    for r in par_id.values():
        p = r['points']
        if (r['geste']!=0 or not r['regulier'] or len(r['indices'])!=3 or
            p[0]>=0 or p[1]>=3 or 0<=p[2]<3):
            continue
        ids = [r['id']]+r['indices'][:2]
        if not all(i in par_id and par_id[i]['cle']==r['cle'] and par_id[i]['geste'] in (0,1)
                   for i in ids):
            continue
        candidats.setdefault(r['match'],[]).append((ids,p))
    groupes = {True:[],False:[]}
    for path in sorted(dossier.glob('*.xml')):
        fx = path.stem.split('_')[0]
        if fx not in candidats:
            continue
        scenes = {s['id']:s for s in extraire(path) if s['phase']=='RUCK'}
        for ids,p in candidats[fx]:
            groupe = groupes[p[2]>=3]
            if len(groupe)>=limite or not all(i in scenes for i in ids):
                continue
            trio = [dict(scenes[i]) for i in ids]
            if not trio[0]['t']<trio[1]['t']<trio[2]['t']:
                continue
            for k,s in enumerate(trio):
                s['contexte'] = (f"Départ {k+1}/3 · Rucks observés depuis le départ initial "
                                 + ' → '.join(f'{x:+d} m' for x in p))
                poste = par_id[s['id']]['porteur']
                if poste in ('8','10'):
                    s['porteur'] = int(poste)
            groupe.append(trio)
            break
        if min(map(len,groupes.values()))>=limite:
            break
    for a,b in zip(groupes[True],groupes[False]):
        yield from a
        yield from b


if __name__=='__main__':
    dossier = Path(sys.argv[1])
    for s in selection(observations(dossier,trajectoire),dossier):
        print(json.dumps(s,ensure_ascii=False,separators=(',',':')))
