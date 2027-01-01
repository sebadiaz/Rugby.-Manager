"""Historique connu avant le match. Les binômes sont définis par les maillots titulaires."""
from collections import Counter, defaultdict
import csv
from datetime import datetime
from itertools import groupby, permutations
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from reseau import lien

ROLES = ('8','9','10')


def references():
    racine = Path(__file__).parent
    noms = defaultdict(set)
    with (racine/'profils-682.csv').open(encoding='utf-8-sig') as f:
        for r in csv.DictReader(f,delimiter=';'):
            for club in r['clubs'].split(' / '):
                noms[r['nom'],club].add(r['PLID'])
    table = {}
    with (racine/'references_2017.csv').open() as f:
        for r in csv.DictReader(f,delimiter=';'):
            i = r['PLID']
            if i in table or noms[r['nom'],r['club']] != {i}:
                raise ValueError(r)
            table[i] = r
    return table


def calendrier(xml):
    vus = set()
    for path in sorted(xml.glob('*.xml')):
        r = ET.parse(path)
        date = datetime.strptime(r.find('.//FixData/Data').get('FxDate'),'%d/%m/%Y').date()
        actions = [e.attrib for e in r.iter('ActionRow')]
        fx = actions[0]['FXID']
        if fx in vus:
            raise ValueError(path)
        vus.add(fx)
        clubs = defaultdict(dict)
        for p in r.iter('Player'):
            clubs[p.get('Club')][p.get('PLID')] = (p.get('ShirtNo'),int(p.get('MINS')))
        for club,joueurs in clubs.items():
            passes = Counter((a['PLID'],b['PLID']) for a,b in zip(actions,actions[1:])
                             if a['period'] in ('1','2') and a['team_id']==club and lien(a,b)
                             and a['PLID'] in joueurs and b['PLID'] in joueurs)
            yield date,fx,club,joueurs,passes


def construire(matchs,table):
    experience = Counter()
    minutes = Counter()
    ensemble = Counter()
    liens = Counter()
    for date,jour in groupby(sorted(matchs,key=lambda m:m[:3]),key=lambda m:m[0]):
        jour = list(jour)
        for _,fx,club,joueurs,_ in jour:
            titulaires = {i for i,(maillot,_) in joueurs.items() if 1<=int(maillot)<=15}
            for i in joueurs:
                r = table.get(i) if date.year>=2017 else None
                morpho = r and r['taille_cm'] and date.isoformat()>='2017-08-01'
                autres = titulaires-{i}
                communs = [ensemble[i,j] for j in autres]
                v = dict(minutes_avant=minutes[i],matchs_avant=experience[i],
                         titulaires_connus=sum(n>0 for n in communs),
                         cotitularisations_moyennes=round(float(np.mean(communs)),3) if communs else None,
                         age_annee=date.year-int(r['annee_naissance']) if r else None,
                         selections_fev2017=int(r['selections_20170204']) if r and date.isoformat()>'2017-02-04' else None,
                         taille_cm=int(r['taille_cm']) if morpho else None,
                         poids_kg=int(r['poids_kg']) if morpho else None)
                for role in ROLES:
                    candidats = [j for j in autres if joueurs[j][0]==role]
                    j = candidats[0] if len(candidats)==1 else None
                    v['depart_avec_'+role] = ensemble[i,j] if j else None
                    v['passes_vers_'+role] = liens[i,j] if j else None
                    v['passes_du_'+role] = liens[j,i] if j else None
                yield fx,i,club,date,v
        # N'ajouter les résultats qu'une fois toutes les équipes du jour traitées.
        for _,fx,club,joueurs,passes in jour:
            actifs = set()
            for i,(maillot,duree) in joueurs.items():
                if duree>0:
                    minutes[i] += duree
                    experience[i] += 1
                    if 1<=int(maillot)<=15:
                        actifs.add(i)
            ensemble.update(permutations(actifs,2))
            liens.update(passes)


def index_avant_match(xml):
    return {(fx,i,club):v for fx,i,club,_,v in construire(calendrier(xml),references())}


def ajouter(preparer,index):
    """Combiner avec le préparateur du chapitre 49 pour latentes.lignes."""
    def preparer_match(date,fx,effectif,actions):
        precedent = preparer(date,fx,effectif,actions)
        def calcul(i,ident,club):
            return dict(precedent(i,ident,club),**index[fx,ident,club])
        return calcul
    return preparer_match


def main(xml,dest):
    dest.mkdir(exist_ok=True,parents=True)
    stats = defaultdict(list)
    table = references()
    print('Références',len(table),sum(bool(r['poids_kg']) for r in table.values()))
    with (dest/'partenaires.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        for fx,i,club,d,v in construire(calendrier(xml),table):
            if not stats:
                out.writerow(['match','PLID','club','date',*v])
            out.writerow([fx,i,club,d,*v.values()])
            an = d.year-(d.month<7)
            for k,val in v.items():
                stats[an,k].append(val)
    with (dest/'partenaires_bilan.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('saison variable inscrits renseignes non_nuls p10 mediane p90'.split())
        for (an,k),vals in sorted(stats.items()):
            connus = [v for v in vals if v is not None]
            out.writerow([an,k,len(vals),len(connus),sum(x!=0 for x in connus),
                          *np.round(np.quantile(connus,[.1,.5,.9]),3)])


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
