"""Contexte disciplinaire et forme récente. Les compteurs du jour restent hors historique."""
from collections import Counter, defaultdict
import csv
from datetime import datetime
import gzip
from itertools import groupby
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np

from latentes import evenements
from profils import joueur
from reseau import chrono


def sanction(a):
    if a['action']=='7':
        return {'233':'pen','235':'franc'}[a['qualifier4']]
    if a['action']=='21':
        return {'246':'jaune','247':'rouge'}[a['ActionType']]


def rencontres(xml):
    vus = set()
    for path in sorted(xml.glob('*.xml')):
        r = ET.parse(path)
        f = r.find('.//FixData/Data').attrib
        date = datetime.strptime(f['FxDate'],'%d/%m/%Y')
        effectif = {e.get('PLID'):e.attrib for e in r.iter('Player')}
        fx = r.find('.//ActionRow').get('FXID')
        if fx in vus:
            raise ValueError(fx)
        vus.add(fx)
        equipes = {f['FxHTID']:Counter(),f['FxATID']:Counter()}
        joueurs = defaultdict(Counter)
        for i,p in effectif.items():
            joueurs[i]['minutes'] = int(p['MINS'])
        for e in r.iter('ActionRow'):
            a = e.attrib
            code = sanction(a)
            if code:
                c = equipes[a['team_id']]
                c[code] += 1
                if code=='pen' and a['ActionType']=='228':
                    c['haut'] += 1
                if joueur(a,effectif):
                    joueurs[a['PLID']][code] += 1
                else:
                    c[code+'_sans_joueur'] += 1
        marge = int(f['HTFTSC'])-int(f['ATFTSC'])
        equipes[f['FxHTID']]['marge'] = marge
        equipes[f['FxATID']]['marge'] = -marge
        yield date,fx,f['REFID'],equipes,joueurs


def moyenne(rows,cle):
    return sum(r[cle] for r in rows)/len(rows) if rows else None


def historique(matchs):
    clubs,refs = defaultdict(list),defaultdict(list)
    joueurs = defaultdict(Counter)
    for date,jour in groupby(sorted(matchs,key=lambda r:r[:2]),key=lambda r:r[0]):
        jour = list(jour)
        for _,fx,ref,equipes,inscrits in jour:
            passe = refs[ref]
            pre = {}
            for club in equipes:
                adv = next(c for c in equipes if c!=club)
                a,b = clubs[club][-5:],clubs[adv][-5:]
                pre[club] = dict(arbitre_matchs=len(passe),arbitre_pen=moyenne(passe,'pen'),
                                 arbitre_cartons=moyenne(passe,'cartons'),club_n5=len(a),adv_n5=len(b),
                                 club_marge5=moyenne(a,'marge'),adv_marge5=moyenne(b,'marge'),
                                 club_pen5=moyenne(a,'pen'),adv_pen5=moyenne(b,'pen'))
            par_joueur = {}
            for i in inscrits:
                c = joueurs[i]
                par_joueur[i] = dict(joueur_pen_avant=c['pen'],joueur_jaunes_avant=c['jaune'],
                                    joueur_rouges_avant=c['rouge'],
                                    joueur_pen80=80*c['pen']/c['minutes'] if c['minutes'] else None)
            yield date,fx,ref,equipes,pre,par_joueur
        for _,fx,ref,equipes,inscrits in jour:
            refs[ref].append(dict(pen=sum(c['pen'] for c in equipes.values()),
                                   cartons=sum(c['jaune']+c['rouge'] for c in equipes.values())))
            for club,c in equipes.items():
                clubs[club].append(c)
            for i,c in inscrits.items():
                joueurs[i].update(c)


def preparateur(index,autre=None):
    def preparer(date,fx,effectif,actions):
        pre,indiv = index[fx]
        ajouter = autre(date,fx,effectif,actions) if autre else None
        debut = 0
        fautes,defense = [],defaultdict(list)

        def calcul(i,ident,club):
            nonlocal debut
            if i<debut:
                raise ValueError('Ordre des observations')
            for k in range(debut,i):
                a = actions[k]
                t = chrono(a)
                if t is None or a['period'] not in ('1','2'):
                    continue
                code = sanction(a)
                if code:
                    fautes.append((a['period'],t,a['team_id'],code,
                                   a['PLID'] if joueur(a,effectif) else None))
                elif a['action']=='2' and joueur(a,effectif):
                    defense[a['period'],a['team_id']].append((t,a['PLID']))
            debut = i
            periode,t = actions[i]['period'],chrono(actions[i])
            adv = next(c for c in pre if c!=club)
            compte = Counter()
            for p,s,c,code,j in fautes:
                if (p,s)>=(periode,t):
                    continue
                compte[c,code]+=1
                if code=='pen' and j==ident and c==club:
                    compte['personnel']+=1
                if p==periode and t-s<=600 and code=='pen':
                    compte[c,'recent']+=1
            recents = [j for s,j in defense[periode,adv] if 0<t-s<=60]
            v = dict(pre[club],**indiv[ident],joueur_pen_match=compte['personnel'],
                     club_pen_match=compte[club,'pen'],adv_pen_match=compte[adv,'pen'],
                     club_pen_600s=compte[club,'recent'],adv_pen_600s=compte[adv,'recent'],
                     club_jaunes=compte[club,'jaune'],adv_jaunes=compte[adv,'jaune'],
                     club_rouges=compte[club,'rouge'],adv_rouges=compte[adv,'rouge'],
                     plaquages_adv_60s=len(recents),plaqueurs_adv_60s=len(set(recents)))
            if ajouter:
                v.update(ajouter(i,ident,club))
            return v
        return calcul
    return preparer


def main(xml,dest):
    dest.mkdir(exist_ok=True,parents=True)
    index,stats = {},defaultdict(Counter)
    total = Counter()
    with (dest/'discipline_equipes.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        cles = ['pen','franc','jaune','rouge','haut','pen_sans_joueur','jaune_sans_joueur','rouge_sans_joueur']
        for d,fx,ref,equipes,pre,indiv in historique(rencontres(xml)):
            if not index:
                out.writerow(['match','date','arbitre','club',*next(iter(pre.values())),*cles])
            index[fx] = pre,indiv
            for club,c in equipes.items():
                total.update(c)
                out.writerow([fx,d.date(),ref,club,*pre[club].values(),*[c[k] for k in cles]])
    print(len(index),total)
    n = Counter()
    with gzip.open(dest/'discipline_actions.csv.gz','wt',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        for an,fx,i,club,_,_,_,v,action in evenements(xml,preparateur(index)):
            if not n:
                out.writerow(['match','action_id','PLID','club',*v])
            n[an]+=1
            out.writerow([fx,action,i,club,*[round(x,5) if isinstance(x,float) else x for x in v.values()]])
            for k,x in v.items():
                if x is not None:
                    stats[an,k][x]+=1
    print(n)
    with (dest/'discipline_bilan.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('saison variable total renseignes non_nuls p10 mediane p90'.split())
        for (an,k),c in sorted(stats.items()):
            out.writerow([an,k,n[an],sum(c.values()),sum(c.values())-c[0],
                          *np.round(np.quantile(list(c.elements()),[.1,.5,.9]),4)])


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
