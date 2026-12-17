"""Profil PLID × poste déclaré dans chaque feuille de match SuperScout."""
from collections import Counter, defaultdict
from pathlib import Path
import json
import sys
import xml.etree.ElementTree as ET


def joueur(a, effectif):
    p = effectif.get(a['PLID'])
    if p and p['Club'] == a['team_id'] and a['PLID'] != a['team_id']:
        return a['PLID'] + '-' + p['PosID']


def sortie(lignes, i):
    r = lignes[i]
    if r['action'] != '23' or r['Actionresult'] != '401':
        return None
    for j in range(i+1, len(lignes)):
        a = lignes[j]
        if any(a[k] != r[k] for k in ('period','SetNum','sequence_id','team_id')):
            break
        if a['action'] in ('1','3','4'):
            return j
        if a['action'] not in ('2','12'):
            break
    return None


def calcul(dossier, zones):
    stats = defaultdict(Counter)
    noms = defaultdict(Counter)
    clubs = defaultdict(set)
    matchs = set()
    for fichier in sorted(dossier.glob('*.xml')):
        r = ET.parse(fichier)
        effectif = {p.get('PLID'): p.attrib for p in r.iter('Player')}
        lignes = [e.attrib for e in r.iter('ActionRow')]
        fx = lignes[0]['FXID']
        if fx in matchs:
            raise ValueError(fx)
        matchs.add(fx)
        for p in effectif.values():
            cle = p['PLID'] + '-' + p['PosID']
            minutes = int(p['MINS'])
            if minutes > 0:
                stats[cle].update(matchs=1, minutes=minutes)
            noms[cle][' '.join((p['PLFORN']+' '+p['PLSURN']).split())] += 1
            clubs[cle].add(p['TEAMNAME'])
        sorties = {j:i for i in range(len(lignes)) if (j := sortie(lignes, i)) is not None}
        for i,a in enumerate(lignes):
            if a['period'] not in ('1','2'):
                continue
            cle = joueur(a,effectif)
            if not cle:
                continue
            c = stats[cle]
            code = a['action']
            if code == '1':
                c['courses'] += 1
                c['offloads'] += a['Actionresult'] == '122'
                c['pick'] += a['ActionType'] == '102'
            if code == '3':
                c['passes'] += 1
            if code == '4' and a['qualifier3'] in ('185','186'):
                c['pieds'] += 1
                c['box'] += a['ActionType'] == '346'
                c['hauts'] += a['ActionType'] == '187'
            if code in ('2','12'):
                c['plaques' if code == '2' else 'rates'] += 1
            if i in sorties:
                geste = {'1':'rc','3':'rp','4':'rk'}[code]
                c[geste] += 1
                x = int(lignes[sorties[i]]['x_coord'])
                if 0 <= x <= 100:
                    zone = '0-22' if x <= 22 else '23-50' if x <= 50 else '51-77' if x < 78 else '78-100'
                    zones[zone][cle][geste] += 1
    if not matchs:
        raise ValueError('Aucun match')
    return {k:dict(nom=noms[k].most_common(1)[0][0], clubs=sorted(clubs[k]), **c)
            for k,c in sorted(stats.items()) if c}


if __name__ == '__main__':
    zones = defaultdict(lambda: defaultdict(Counter))
    data = calcul(Path(sys.argv[1]), zones)
    with Path(sys.argv[3]).open('x',encoding='utf8') as out:
        out.write('window.sortiesRuck = {\n')
        for zone, valeurs in sorted(zones.items()):
            out.write(json.dumps(zone)+':{\n')
            for k,c in sorted(valeurs.items()):
                out.write(json.dumps(k)+':'+json.dumps(c,sort_keys=True,separators=(',',':'))+',\n')
            out.write('},\n')
        out.write('};\n')
    with Path(sys.argv[2]).open('x',encoding='utf8') as out:
        out.write('window.profilsRugby = {\n')
        for cle, fiche in data.items():
            out.write(json.dumps(cle)+':'+json.dumps(fiche,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+',\n')
        out.write('};\n')
    print(len(data), 'profils pour', len({k.split('-')[0] for k in data}), 'joueurs')
