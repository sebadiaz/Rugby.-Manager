"""Choix du 9 et coups de pied après transmission dans la même phase."""
from collections import Counter, defaultdict
from pathlib import Path
import csv
import json
import sys

import numpy as np
from scipy.stats import spearmanr
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from logistique import observations, variables
from markov import intervalle
from profils import joueur


def suite(actions,i,j,effectif):
    ruck, neuf = actions[i],actions[j]
    p = effectif[neuf['PLID']]
    info = dict(nom=' '.join((p['PLFORN']+' '+p['PLSURN']).split()),
                score=int(ruck['score_advantage']), relais='', cible='')
    if neuf['action'] != '3':
        return info
    for k in range(j+1,len(actions)):
        a = actions[k]
        if any(a[c]!=neuf[c] for c in ('period','sequence_id','SetNum','PlayNum','team_id')):
            break
        if a['action']=='4':
            cle = joueur(a,effectif)
            info['relais'] = ('retour' if a['PLID']==neuf['PLID'] else
                              cle.split('-')[1] if cle else 'inconnu')
            info['cible'] = a['ID']
            break
        if a['action']!='3':
            break
    return info


def couloir(r):
    d = min(r['y'],68-r['y'])
    return 'bord' if d<10 else 'intermediaire' if d<20 else 'centre'


def features(r,n):
    v = variables(r,0)
    rang = str(min(5,r['rang']))
    zone = str(r['x']//25)
    v.update(rang=rang,rang_zone=rang+'_'+zone)
    if n>=1:
        c = couloir(r)
        v.update(couloir=c,largeur_zone=c+zone,largeur_phase=c+zone+rang)
    if n>=2:
        marge = np.clip(r['score'],-21,21)/7
        v.update(marge=marge,fin=marge*int(r['t']>=3600),score_zone=marge*(r['x']<=22))
    if n>=3:
        v['club'] = r['club']
    if n>=4:
        v['joueur'] = r['cle']
    return v


def analyse(rows):
    train,test = [[r for r in rows if r['saison']==an] for an in (2017,2018)]
    if not train or not test:
        raise ValueError('Deux saisons requises')
    bilan = {}
    for an,data in [(2017,train),(2018,test)]:
        groupes = defaultdict(Counter)
        for r in data:
            if r['x']>22 or r['rang'] not in (1,2):
                continue
            g = groupes[str(r['rang'])+'_'+couloir(r)]
            g['n'] += 1
            g[('passe','course','pied')[r['geste']]] += 1
            if r['relais']:
                g['puis_'+r['relais']] += 1
        bilan[an] = groupes
        communs = defaultdict(lambda: defaultdict(list))
        for r in data:
            if r['rang']==2 and r['x']<=22:
                communs[r['cle']][couloir(r)].append(int(r['geste']==2))
        ecarts = np.array([np.mean(g['intermediaire'])-np.mean(g['centre'])
                           for g in communs.values() if min(len(g['intermediaire']),len(g['centre']))>=3])
        if len(ecarts):
            bilan['intra_'+str(an)] = dict(n=len(ecarts),positifs=int(sum(ecarts>0)),
                ecart=ecarts.mean(),ic=intervalle(ecarts,np.arange(len(ecarts))))
    y = np.array([r['geste']==2 for r in rows],dtype=int)
    indices = [np.flatnonzero([r['saison']==an for r in rows]) for an in (2017,2018)]
    tr,te = indices
    scores = {}
    for n,nom in enumerate(('phase','couloir','score','club','joueur')):
        vec = DictVectorizer()
        X = vec.fit_transform(features(r,n) for r in train)
        m = LogisticRegression(C=.25,max_iter=3000,tol=1e-8).fit(X,y[tr])
        if m.n_iter_.max()>=3000:
            raise RuntimeError(nom)
        proba = m.predict_proba(vec.transform(features(r,n) for r in rows))[:,1]
        erreur = (y[te]-proba[te])**2
        scores[nom] = dict(brier=erreur.mean())
        if n:
            d = avant-erreur
            scores[nom].update(gain=d.mean(),match=intervalle(d,[r['match'] for r in test]),
                               joueur=intervalle(d,[r['cle'] for r in test]))
        avant = erreur
        if n==3:
            attendu = proba
    bilan['scores'] = scores
    stats = defaultdict(Counter)
    noms = {}
    for r,p,obs in zip(rows,attendu,y):
        cle = r['cle']
        noms[cle] = r['nom']
        stats[cle,r['saison']].update(n=1,pied=int(obs),attendu=p)
    profils = []
    for cle,nom in sorted(noms.items()):
        a,b = [stats[cle,an] for an in (2017,2018)]
        if min(a['n'],b['n'])<100:
            continue
        ligne = dict(id=cle,nom=nom)
        for an,g in [(2017,a),(2018,b)]:
            ligne.update({f'{k}_{an}':round(v,3) for k,v in g.items()})
            ligne[f'ecart_{an}'] = 100*(g['pied']-g['attendu'])/g['n']
        profils.append(ligne)
    x,z = [np.array([r[f'ecart_{an}'] for r in profils]) for an in (2017,2018)]
    tirages = np.random.default_rng(42).integers(len(x),size=(3000,len(x)))
    rho = [spearmanr(x[t],z[t]).statistic for t in tirages]
    bilan['stabilite'] = dict(n=len(x),rho=spearmanr(x,z).statistic,
                              ic=np.nanquantile(rho,[.025,.975]).tolist())
    return bilan,profils


if __name__=='__main__':
    bilan,profils = analyse(list(observations(Path(sys.argv[1]),suite)))
    dest = Path(sys.argv[2])
    dest.mkdir(exist_ok=True,parents=True)
    (dest/'relais.json').write_text(json.dumps(bilan,indent=2,allow_nan=False)+'\n')
    with (dest/'relais.csv').open('w',newline='',encoding='utf-8') as f:
        w = csv.DictWriter(f,fieldnames=profils[0].keys(),lineterminator='\n')
        w.writeheader()
        w.writerows(profils)
