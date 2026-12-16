"""Réseau orienté des passes complètes entre titulaires, début de match."""
import csv
from collections import Counter, defaultdict
from datetime import datetime
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.optimize import minimize
from scipy.special import softmax
from sklearn.feature_extraction import DictVectorizer

from markov import intervalle


def chrono(a):
    m,s = divmod(int(a['MatchTime']),100)
    return 60*m+s if s<60 else None


def lien(a,b):
    if (a['action']!='3' or a['ActionType']!='169' or b['action'] not in ('1','3','4')
            or b['PLID']==a['PLID'] or any(a[k]!=b[k] for k in
            ('period','SetNum','sequence_id','PlayNum','team_id'))):
        return False
    t,u = chrono(a),chrono(b)
    return t is not None and u is not None and 0<=u-t<=5


def extraire(actions,team,players,audit):
    titulaires = sorted([p for p in players if int(p['ShirtNo'])<=15],key=lambda p:int(p['ShirtNo']))
    if [int(p['ShirtNo']) for p in titulaires]!=list(range(1,16)):
        audit['effectif_incomplet'] += 1
        return
    ids = tuple(p['PLID'] for p in titulaires)
    banc = {p['PLID'] for p in players}-set(ids)
    limite = min(40,min(int(p['MINS']) for p in titulaires))*60
    for a in actions:
        if a['period']=='1' and a['team_id']==team and (a['action'] in ('21','41','42') or a['PLID'] in banc):
            limite = min(limite,chrono(a) or 0)
    for i,a in enumerate(actions[:-1]):
        if a['period']!='1' or a['team_id']!=team or a['action']!='3' or a['ActionType']!='169':
            continue
        audit['passes_169'] += 1
        b = actions[i+1]
        if not lien(a,b):
            continue
        audit['suite'] += 1
        if chrono(b)>=limite or a['PLID'] not in ids or b['PLID'] not in ids:
            continue
        x,y = int(a['x_coord']),int(a['y_coord'])
        if not (0<=x<=100 and 0<=y<=68):
            continue
        src,dest = ids.index(a['PLID']),ids.index(b['PLID'])
        poste = str(src+1)
        zone = str(x//20)
        bord = str(y//14)
        rang = str(min(int(a['PlayNum']),5))
        v = dict(poste=poste,club=team,club_poste=team+'_'+poste,zone=zone,
                 bande=bord,rang=rang,poste_zone=poste+'_'+zone,poste_bande=poste+'_'+bord,
                 poste_rang=poste+'_'+rang)
        yield dict(index=i,ids=ids,src=src,dest=dest,contexte=v,t=chrono(a),fin=chrono(b))


def lire(dossier,audit,noms):
    vus = set()
    for path in sorted(dossier.glob('*.xml')):
        r = ET.parse(path)
        date = datetime.strptime(r.find('.//FixData/Data').get('FxDate'),'%d/%m/%Y')
        saison = date.year-(date.month<7)
        actions = [e.attrib for e in r.iter('ActionRow')]
        fx = actions[0]['FXID']
        if fx in vus or saison not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        clubs = defaultdict(list)
        for p in r.iter('Player'):
            clubs[p.get('Club')].append(p.attrib)
            noms[p.get('PLID')] = ' '.join((p.get('PLFORN')+' '+p.get('PLSURN')).split())
        for team,players in clubs.items():
            for a in extraire(actions,team,players,audit):
                yield dict(a,match=fx,an=saison,jour=date.toordinal())


def ajuster(rows,niveau):
    train = np.array([r['an']==2017 for r in rows])
    vec = DictVectorizer()
    vec.fit(r['contexte'] for r in rows if r['an']==2017)
    X = vec.transform(r['contexte'] for r in rows)
    # Les identités et duos inconnus ont un décalage nul (indice 0).
    index = {}
    def indices(r,apprendre):
        passeur = r['ids'][r['src']]
        def numero(k):
            if apprendre:
                return index.setdefault(k,len(index)+1)
            return index.get(k,0)
        return [[numero(k) for k in ((0,id_),(1,passeur,j),(2,passeur,id_))[:niveau]]
                for j,id_ in enumerate(r['ids'])]
    for r in rows:
        if r['an']==2017:
            indices(r,True)
    I = np.array([indices(r,False) for r in rows],dtype=int)
    n = X.shape[1]*15
    A,J = X[train],I[train]
    src = np.array([r['src'] for r in rows])
    cible = np.array([r['dest'] for r in rows])[train]
    def proba(b,x,i,s):
        z = x@b[:n].reshape(-1,15)+b[n:][i].sum(2)
        z[np.arange(len(s)),s] = -np.inf
        return softmax(z,axis=1)
    def objectif(b):
        p = proba(b,A,J,src[train])
        idx = np.arange(len(p)),cible
        perte = -np.log(p[idx]).sum()+2*b[:n]@b[:n]+5*b[n:]@b[n:]
        p[idx] -= 1
        g = np.concatenate([(A.T@p).ravel()+4*b[:n],10*b[n:]])
        for j in range(niveau):
            g[n:] += np.bincount(J[:,:,j].ravel(),weights=p.ravel(),minlength=len(index)+1)
        return perte,g
    opt = minimize(objectif,np.zeros(n+len(index)+1),jac=True,method='L-BFGS-B',
                   options={'ftol':1e-10,'maxiter':400})
    if not opt.success:
        raise RuntimeError(opt.message)
    return proba(opt.x,X,I,src)


def analyser(rows,audit,noms,dest):
    train = np.array([r['an']==2017 for r in rows])
    test = [r for r in rows if r['an']==2018]
    assert len(test)==sum(~train)
    y = np.array([r['dest'] for r in test])
    bilan = dict(audit=audit)
    for an in (2017,2018):
        g = [r for r in rows if r['an']==an]
        bilan[an] = dict(n=len(g),matchs=len({r['match'] for r in g}),
                         neuf=sum(r['src']==8 for r in g),
                         neuf_dix=sum(r['src']==8 and r['dest']==9 for r in g))
    for niveau,nom in [(0,'postes'),(2,'individus'),(3,'duos')]:
        predictions = ajuster(rows,niveau)
        p = predictions[~train]
        err = ((p-np.eye(15)[y])**2).sum(1)
        bilan[nom] = dict(brier=err.mean(),logloss=-np.log(p[np.arange(len(y)),y]).mean(),
                          top1=(p.argmax(1)==y).mean())
        if niveau:
            d = avant-err
            bilan[nom].update(gain=d.mean(),match=intervalle(d,[r['match'] for r in test]),
                              passeur=intervalle(d,[r['ids'][r['src']] for r in test]))
        if niveau==2:
            reference = predictions
        if niveau==0:
            initial = err
        if niveau==3:
            delta = initial-err
            bilan['duos_vs_postes'] = dict(gain=delta.mean(),
                match=intervalle(delta,[r['match'] for r in test]),
                passeur=intervalle(delta,[r['ids'][r['src']] for r in test]))
        avant = err
    for an in (2017,2018):
        flux = np.zeros((15,15),dtype=int)
        for r in rows:
            if r['an']==an:
                flux[r['src'],r['dest']] += 1
        bilan[an]['flux'] = flux.tolist()
    liens = defaultdict(Counter)
    for r,p in zip(rows,reference):
        for j,id_ in enumerate(r['ids']):
            if j==r['src']:
                continue
            k = r['contexte']['club'],r['ids'][r['src']],id_,r['src']+1,j+1
            g = liens[k]
            an = str(r['an'])
            g['occasions_'+an] += 1
            g['liens_'+an] += int(r['dest']==j)
            g['prevus_'+an] += p[j]
    dest.mkdir(exist_ok=True,parents=True)
    with (dest/'reseau.csv').open('w',newline='',encoding='utf8') as f:
        w = csv.writer(f,lineterminator='\n')
        w.writerow(['club_id','id_a','passeur','poste_a','id_b','partenaire','poste_b']+
                   [k+'_'+an for an in ('2017','2018') for k in ('occasions','liens','prevus')])
        n = 0
        for (club,a,b,i,j),g in sorted(liens.items()):
            if min(g['occasions_2017'],g['occasions_2018'])<20:
                continue
            w.writerow([club,a,noms[a],i,b,noms[b],j]+[round(g[k+'_'+an],3)
                        for an in ('2017','2018') for k in ('occasions','liens','prevus')])
            n += 1
    bilan['liens_comparables'] = n
    (dest/'reseau.json').write_text(json.dumps(bilan,indent=2,allow_nan=False)+'\n')


if __name__=='__main__':
    audit,noms = Counter(),{}
    analyser(list(lire(Path(sys.argv[1]),audit,noms)),audit,noms,Path(sys.argv[2]))
