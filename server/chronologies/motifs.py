"""Motifs de distribution entre rucks gagnés, par possession."""
from collections import Counter
from datetime import datetime
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from profils import sortie


def phase(lignes,i):
    a = lignes[i]
    j = sortie(lignes,i)
    if j is None:
        return None
    passes = 0
    code = None
    for k in range(j,len(lignes)):
        b = lignes[k]
        if any(a[f]!=b[f] for f in ('period','SetNum','sequence_id')):
            return None
        if b['action'] in ('4','8','14','17','26','9','24'):
            return None
        if b['action'] in ('1','3','23'):
            if b['team_id']!=a['team_id'] or int(b['PlayNum'])!=int(a['PlayNum'])+1:
                return None
            if b['action']=='23':
                if b['Actionresult']!='401' or code is None:
                    return None
                return dict(debut=i,fin=k,code=code,id=a['FXID']+'-'+a['ID'],
                            dx=int(b['x_coord'])-int(a['x_coord']),
                            dy=abs(int(b['y_coord'])-int(a['y_coord'])),x=int(a['x_coord']))
            if code is None:
                if b['action']=='3':
                    passes += 1
                else:
                    code = min(2,passes)
    return None


def chaines(lignes):
    bloc = []
    for i,a in enumerate(lignes):
        if a['action']!='23':
            continue
        p = phase(lignes,i)
        if bloc and (not p or bloc[-1]['fin']!=i):
            if len(bloc)>=3:
                yield bloc
            bloc = []
        if p:
            bloc.append(p)
    if len(bloc)>=3:
        yield bloc


def lire(dossier):
    vus = set()
    for path in sorted(dossier.glob('*.xml')):
        r = ET.parse(path)
        date = datetime.strptime(r.find('.//FixData/Data').get('FxDate'),'%d/%m/%Y')
        saison = date.year-(date.month<7)
        lignes = [e.attrib for e in r.iter('ActionRow')]
        fx = lignes[0]['FXID']
        if fx in vus or saison not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        for bloc in chaines(lignes):
            yield dict(an=saison,match=fx,club=lignes[bloc[0]['debut']]['team_id'],phases=bloc)


def symboles(bloc):
    return ''.join(str(p['code']) for p in bloc['phases'])


def fenetres(blocs,h):
    for b in blocs:
        s = symboles(b)
        for i in range(len(s)-h+1):
            yield b,i,s[i:i+h]


def permutations(blocs,motifs,n=9999,zone=False):
    rng = np.random.default_rng(42)
    longueurs = np.array([len(b['phases']) for b in blocs])
    groupe = np.repeat(np.arange(len(blocs)),longueurs)
    restant = np.repeat(np.cumsum(longueurs),longueurs)-np.arange(len(groupe))
    codes = np.array([p['code'] for b in blocs for p in b['phases']],dtype=np.int32)
    cle = groupe
    if zone:
        cle = groupe*2+np.array([int(p['x']>=90) for b in blocs for p in b['phases']])
    inverse = np.argsort(np.argsort(cle,kind='stable'))
    resultats = {s:np.empty(n,dtype=int) for s in motifs}
    for i in range(0,n,40):
        taille = min(40,n-i)
        ordre = np.argsort(cle+rng.random((taille,len(groupe))),axis=1)[:,inverse]
        x = codes[ordre]
        v = x.copy()
        for h in range(2,max(map(len,motifs))+1):
            v = 3*v[:,:-1]+x[:,h-1:]
            if h<3:
                continue
            z = v[:,restant[:v.shape[1]]>=h]
            for s in motifs:
                if len(s)==h:
                    resultats[s][i:i+taille] = (z==int(s,3)).sum(1)
    return resultats


def analyser(blocs):
    train,test = [[b for b in blocs if b['an']==an] for an in (2017,2018)]
    assert not {b['match'] for b in train} & {b['match'] for b in test}
    bilan = dict(chaines=[len(train),len(test)],longueurs={},motifs={})
    for an,data in [(2017,train),(2018,test)]:
        bilan[an] = {}
        for k in (0,1,2):
            phases = [p for b in data for p in b['phases'] if p['code']==k]
            bilan[an][k] = dict(n=len(phases),largeur_mediane=np.median([p['dy'] for p in phases]),
                               proches=sum(p['x']>=90 for p in phases))
    candidats = bilan['motifs']
    for h in range(3,11):
        a,b = [Counter(s for _,_,s in fenetres(data,h)) for data in (train,test)]
        bilan['longueurs'][h] = dict(train=sum(a.values()),test=sum(b.values()),
                                    frequents=[(s,n,b[s]) for s,n in a.most_common(3)])
        for s,n in a.most_common():
            if n<20:
                break
            matches = {r['match'] for r in train if s in symboles(r)}
            if len(matches)<10:
                continue
            g = [r for r in test if s in symboles(r)]
            candidats[s] = dict(train=n,test=b[s],matchs=len({r['match'] for r in g}),
                                clubs=len({r['club'] for r in g}),chaines=len(g))
    for nom,data,n in [('train',train,999),('test',test,49999)]:
        for s,x in permutations(data,candidats,n).items():
            c = candidats[s]
            c['attendu_'+nom] = x.mean()
            if nom=='test':
                c['p'] = (1+int(sum(x>=c[nom])))/(n+1)
                c['p_corrige'] = min(1.,c['p']*len(candidats))
    retenus = [s for s,c in candidats.items() if c['p_corrige']<.05]
    if retenus:
        for s,x in permutations(test,retenus,19999,zone=True).items():
            c = candidats[s]
            c['attendu_zone'] = x.mean()
            c['p_zone_corrige'] = min(1.,(1+int(sum(x>=c['test'])))*len(candidats)/20000)
    return bilan


if __name__=='__main__':
    print(json.dumps(analyser(list(lire(Path(sys.argv[1])))),indent=2,allow_nan=False))
