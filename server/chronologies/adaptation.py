"""Changement de distribution au ruck après des phases sans gain."""
from collections import Counter
from datetime import datetime
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from motifs import phase,sortie
from markov import intervalle


def choix(lignes,i,strict=False):
    a = lignes[i]
    j = sortie(lignes,i)
    if j is None:
        return None
    passes = 0
    for b in lignes[j:j+32]:
        if not strict and b['action'] in ('2','10','12','18') and all(
                b[k]==a[k] for k in ('period','sequence_id','SetNum')) and int(b['PlayNum'])==int(a['PlayNum'])+1:
            continue
        if (any(b[k]!=a[k] for k in ('period','sequence_id','SetNum','team_id'))
                or int(b['PlayNum'])!=int(a['PlayNum'])+1):
            break
        if b['action']=='4':
            return 3
        if b['action']=='1':
            return min(passes,2)
        if b['action']!='3':
            break
        passes += 1
    return None


def extraire(lignes,audit):
    historique = []
    for i,a in enumerate(lignes):
        if a['action']!='23' or a['period'] not in ('1','2'):
            continue
        if historique and historique[-1]['fin']!=i:
            historique = []
        if len(historique)>=2:
            c = choix(lignes,i)
            j = sortie(lignes,i)
            if j is None:
                audit['sans_sortie'] += 1
            else:
                x,y = int(a['x_coord']),int(a['y_coord'])
                t = int(a['MatchTime'])
                if 0<=x<=100 and 0<=y<=68 and t%100<60:
                    yield dict(match=a['FXID'],club=a['team_id'],periode=a['period'],
                               id=a['FXID']+'-'+a['ID'],x=x,bord=min(y,68-y),
                               rang=int(a['PlayNum']),score=int(a['score_advantage']),
                               minute=t//100,choix=c,strict=choix(lignes,i,True),direct_pied=lignes[j]['action']=='4',
                               codes=[p['code'] for p in historique[-3:]],
                               gains=[p['dx'] for p in historique[-3:]],
                               avant=[p['id'] for p in historique[-3:]])
                else:
                    audit['invalide'] += 1
        p = phase(lignes,i)
        if p is None:
            historique = []
        else:
            historique.append(p)


def lire(dossier,audit):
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
        for row in extraire(lignes,audit):
            yield dict(row,an=saison)


def sans_gain(r,h):
    return len(r['gains'])>=h and max(r['gains'][-h:])<=0


def variables(r,niveau):
    x = r['x']
    dernier = str(r['codes'][-1])
    v = dict(club=r['club'],zone=str(x//5),bord=str(r['bord']//5),periode=r['periode'],
             score=np.clip(r['score'],-21,21)/7,temps=r['minute']/80,
             rang=str(min(r['rang'],8)),historique=''.join(map(str,r['codes'])),
             dernier=dernier,zone_dernier=str(x//20)+'_'+dernier,
             axe=x/50,largeur=r['bord']/34,fin=int(r['minute']>=70))
    if niveau>=1:
        v['dernier_sans_gain'] = int(r['gains'][-1]<=0)
    if niveau>=2:
        v.update(deux=int(sans_gain(r,2)),trois=int(sans_gain(r,3)))
    return v


def predire(train,test,niveau):
    vec = DictVectorizer()
    X = vec.fit_transform(variables(r,niveau) for r in train)
    m = LogisticRegression(C=.25,max_iter=3000,tol=1e-8).fit(X,[r['choix'] for r in train])
    if list(m.classes_)!=[0,1,2,3] or m.n_iter_.max()>=3000:
        raise RuntimeError('Ajustement incomplet')
    return m.predict_proba(vec.transform(variables(r,niveau) for r in test))


def ecart(y,condition,matchs):
    _,idx = np.unique(matchs,return_inverse=True)
    tirages = np.random.default_rng(42).integers(idx.max()+1,size=(5000,idx.max()+1))
    def groupes(mask):
        num = np.bincount(idx,weights=mask*y)
        den = np.bincount(idx,weights=mask)
        return num[tirages].sum(1)/den[tirages].sum(1)
    d = groupes(condition)-groupes(~condition)
    return dict(ecart=y[condition].mean()-y[~condition].mean(),
                ic=np.quantile(d,[.025,.975]).tolist())


def compter(g):
    return dict(n=len(g),distribution=np.bincount([r['choix'] for r in g],minlength=4).tolist(),
                pied_direct=sum(r['direct_pied'] for r in g),
                changement=sum(r['choix']!=r['codes'][-1] for r in g))


def analyser(rows,audit):
    bilan = dict(audit=audit,indetermines=sum(r['choix'] is None for r in rows))
    train,test = [[r for r in rows if r['an']==an and r['choix'] is not None] for an in (2017,2018)]
    assert not {r['match'] for r in train} & {r['match'] for r in test}
    y = np.array([r['choix'] for r in test])
    matchs = np.array([r['match'] for r in test])
    dernier = np.array([r['codes'][-1] for r in test])
    probas = [predire(train,test,n) for n in range(3)]
    err = [((p-np.eye(4)[y])**2).sum(1) for p in probas]
    bilan['brier'] = [e.mean() for e in err]
    for i,j in [(0,1),(0,2),(1,2)]:
        d = err[i]-err[j]
        dp = ((y==3)-probas[i][:,3])**2-((y==3)-probas[j][:,3])**2
        bilan[f'gain_{i}_{j}'] = dict(gain=d.mean(),ic=intervalle(d,matchs),
                                     pied=dp.mean(),ic_pied=intervalle(dp,matchs))
    for h in (2,3):
        analyse = {}
        for an,data in [(2017,train),(2018,test)]:
            groupe = [r for r in data if len(r['gains'])>=h]
            analyse[an] = [compter([r for r in groupe if sans_gain(r,h)==v]) for v in (False,True)]
        valides = np.array([len(r['gains'])>=h for r in test])
        sans = np.array([sans_gain(r,h) for r in test])
        ref = probas[0]
        for k,obs,prev in [('pied',y==3,ref[:,3]),('direct',y==0,ref[:,0]),
                           ('large',y==2,ref[:,2]),
                           ('changement',y!=dernier,1-ref[np.arange(len(y)),dernier])]:
            analyse[k] = ecart((obs-prev)[valides],sans[valides],matchs[valides])
        for nom,mask in [('milieu',valides & np.array([22<r['x']<78 for r in test])),
                         ('dernier_sans_gain',valides & np.array([r['gains'][-1]<=0 for r in test]))]:
            analyse[nom] = ecart(((y==3)-ref[:,3])[mask],sans[mask],matchs[mask])
        tous = [r for r in rows if r['an']==2018 and len(r['gains'])>=h]
        analyse['pied_immediat_elargi'] = [dict(n=len(g),pieds=sum(r['direct_pied'] for r in g))
            for g in ([r for r in tous if sans_gain(r,h)==v] for v in (False,True))]
        bilan[h] = analyse
    series = np.array([sum(sans_gain(r,h) for h in (1,2,3))
                        if len(r['gains'])>=3 else -1 for r in test])
    bilan['series'] = []
    for k in range(4):
        mask = series==k
        r = compter([a for a,m in zip(test,mask) if m])
        r['pied_prevu'] = ref[mask,3].mean()
        if k:
            ix = (series==k-1)|mask
            r['ecart_precedent'] = ecart(((y==3)-ref[:,3])[ix],mask[ix],matchs[ix])
        bilan['series'].append(r)
    return bilan


if __name__=='__main__':
    audit = Counter()
    rows = list(lire(Path(sys.argv[1]),audit))
    bilan = analyser(rows,audit)
    bilan['strict'] = analyser([dict(r,choix=r['strict']) for r in rows],audit)
    print(json.dumps(bilan,indent=2,allow_nan=False))
