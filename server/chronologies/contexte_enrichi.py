"""Variables disponibles avant le geste, export par événement et contrôle de couverture."""
import csv
from collections import Counter, defaultdict
from datetime import datetime
import gzip
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np

from latentes import evenements
from profils import joueur
from reseau import chrono


def calendrier(dossier):
    historique = defaultdict(list)
    for path in sorted(dossier.glob('*.xml')):
        r = ET.parse(path)
        f = r.find('.//FixData/Data').attrib
        date = datetime.strptime(f['FxDate'],'%d/%m/%Y')
        for p in r.iter('Player'):
            if int(p.get('MINS'))>0:
                historique[p.get('PLID')].append((date,p.get('Club'),p.get('PosID'),int(p.get('MINS'))))
    return historique


def avant_match(historique, date, club, poste):
    avant = [r for r in historique if r[0]<date]
    jours = [(date-r[0]).days for r in avant]
    return dict(jours_depuis_match=min(jours,default=None),
                matchs_28j=sum(j<=28 for j in jours),
                minutes_28j=sum(r[3] for r,j in zip(avant,jours) if j<=28),
                matchs_club=sum(r[1]==club for r in avant),
                matchs_poste=sum(r[2]==poste for r in avant))


def contexte(passe, t, ident):
    # Le flux est filtré selon l'ordre XML ET le temps, car certaines lignes sont inversées.
    avant = [(s,a) for s,a in passe if s<t]
    joueur_recent = [(s,a) for s,a in avant if a['PLID']==ident and a['action']!='23']
    compte = Counter(a['action'] for s,a in joueur_recent if t-s<=300)
    attaque = [a for s,a in avant if t-s<=90 and a['action'] in ('1','3','4')]
    rucks = sorted([(s,int(a['y_coord'])) for s,a in avant if a['action']=='23'])
    unique = len(rucks)>=2 and rucks[-1][0]!=rucks[-2][0] and (
        len(rucks)==2 or rucks[-2][0]!=rucks[-3][0])
    lateral = None
    if unique and all(0<=y<=68 for _,y in rucks[-2:]):
        lateral = abs(rucks[-1][1]-rucks[-2][1])
    return dict(courses_300s=compte['1'],passes_300s=compte['3'],plaquages_300s=compte['2'],
                pieds_300s=compte['4'],depuis_geste_s=min((t-s for s,_ in joueur_recent),default=None),
                acteurs_90s=len({a['PLID'] for a in attaque}),
                passes_equipe_90s=sum(a['action']=='3' for a in attaque),
                courses_equipe_90s=sum(a['action']=='1' for a in attaque),
                part_acteur_90s=sum(a['PLID']==ident for a in attaque)/len(attaque) if attaque else None,
                rucks_90s=sum(t-s<=90 for s,_ in rucks),
                depuis_ruck_s=t-rucks[-1][0] if rucks else None,
                intervalle_rucks_s=rucks[-1][0]-rucks[-2][0] if unique else None,
                largeur_rucks_m=lateral)


def preparateur(historique):
    def preparer(date,fx,effectif,actions):
        pre = {i:avant_match(historique.get(i,()),date,p['Club'],p['PosID']) for i,p in effectif.items()}
        flux = defaultdict(list)
        debut = 0

        def calcul(i,ident,club):
            nonlocal debut
            if i<debut:
                raise ValueError('Ordre des observations')
            for k in range(debut,i):
                a = actions[k]
                code = a['action']
                if not ((code=='23' and a['Actionresult']=='401') or
                        (code in ('1','2','3','4') and joueur(a,effectif))):
                    continue
                s = chrono(a)
                if s is not None:
                    flux[a['period'],a['team_id']].append((s,a))
            debut = i
            a = actions[i]
            return dict(pre[ident],**contexte(flux[a['period'],club],chrono(a),ident))
        return calcul
    return preparer


def main(dossier,dest):
    dest.mkdir(exist_ok=True,parents=True)
    stats = defaultdict(Counter)
    nombres = Counter()
    cibles = Counter()
    apercu = []
    preparer = preparateur(calendrier(dossier))
    with gzip.open(dest/'contextes.csv.gz','wt',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        for an,fx,ident,club,v,typ,ys,ajout,action_id in evenements(dossier,preparer):
            if not nombres:
                entete = ['saison','match','action_id','PLID','club','poste','temps_80','x_50','cibles','positifs',*ajout]
                out.writerow(entete)
            nombres[an]+=1
            cibles.update((an,k) for k in ys)
            ligne = [an,fx,action_id,ident,club,v['poste'],v['temps'],v['x'],','.join(ys),
                     ','.join(k for k,y in ys.items() if y),*ajout.values()]
            out.writerow(ligne)
            if nombres[an]<=10:
                apercu.append(ligne)
            for k,x in ajout.items():
                if x is not None:
                    stats[an,k][x]+=1
    with Path(__file__).with_name('latentes-bilan.csv').open() as f:
        attendu = {(an,r['indicateur']):int(r[col]) for r in csv.DictReader(f,delimiter=';')
                   for an,col in [(2017,'train'),(2018,'test')]}
    if dict(cibles)!=attendu:
        raise ValueError('Effectifs différents du chapitre 24')
    with (dest/'contextes_exemples.csv').open('w',newline='') as f:
        csv.writer(f,delimiter=';',lineterminator='\n').writerows([entete,*apercu])
    with (dest/'contextes_couverture.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('saison variable total presents couverture_pct p10 mediane p90'.split())
        for (an,k),c in sorted(stats.items()):
            n = sum(c.values())
            q = np.quantile(list(c.elements()),[.1,.5,.9])
            out.writerow([an,k,nombres[an],n,round(100*n/nombres[an],3),*np.round(q,4)])
    print(nombres)


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
