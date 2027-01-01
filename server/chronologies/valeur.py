"""Comparer la progression attendue après passe ou départ du 9 et le résultat réalisé."""
from collections import Counter
import json
from pathlib import Path
import sys
import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from logistique import observations
from coordination import extraire, valide, variables
from markov import intervalle


def issue(actions,i,j,effectif):
    r = extraire(actions,i,j,effectif)
    debut,geste = actions[i],actions[j]
    r.update(type_geste=geste['ActionType'],fin='autre',gain=None)
    for k in range(j+1,len(actions)):
        a = actions[k]
        if any(a[f]!=debut[f] for f in ('period','sequence_id','SetNum')):
            break
        if a['action'] in ('4','8','14','17','26'):
            r['fin'] = 'pied' if a['action']=='4' else 'rupture'
            break
        if a['action'] in ('9','23'):
            if a['team_id']==debut['team_id']:
                if a['action']=='9':
                    r['fin']='essai'
                elif a['Actionresult']=='401' and 0<=int(a['x_coord'])<=100:
                    r.update(fin='ruck',gain=int(a['x_coord'])-int(debut['x_coord']))
            break
    return r


def cible(r,seuil):
    return int(r['fin']=='essai' or (r['fin']=='ruck' and r['gain']>=seuil))


def attributs(r,action=None):
    v = variables(r,2)
    if action is not None:
        v.update(course=action,course_zone=action*(r['x']//25),
                 course_bord=action*v['bord'],course_proche=action*int(r['x']>=95))
    return v


def modele(train,test,y,action):
    vec = DictVectorizer()
    X = vec.fit_transform(attributs(r,r['geste'] if action else None) for r in train)
    m = LogisticRegression(C=.25,max_iter=3000,tol=1e-8).fit(X,y)
    if m.n_iter_.max()>=3000:
        raise RuntimeError('Non convergence')
    return np.array([m.predict_proba(vec.transform(attributs(r,a) for r in test))[:,1]
                     for a in ((0,1) if action else (None,))])


def contraste(y,g,p,groupes):
    # Pondération de chevauchement. Les départs reçoivent 1-p, les passes p.
    w = np.where(g==1,1-p,p)
    def taux(a):
        return np.average(y[g==a],weights=w[g==a])
    a,b = taux(0),taux(1)
    rng = np.random.default_rng(42)
    _,ix = np.unique(groupes,return_inverse=True)
    tirages = rng.integers(ix.max()+1,size=(5000,ix.max()+1))
    def bootstrap(z):
        d = np.bincount(ix,weights=w*(g==z))
        n = np.bincount(ix,weights=w*(g==z)*y)
        return n[tirages].sum(1)/d[tirages].sum(1)
    return dict(passe=a,course=b,ecart=b-a,
                ic_match=np.quantile(bootstrap(1)-bootstrap(0),[.025,.975]).tolist())


def analyser(rows):
    train,test = [[r for r in rows if r['saison']==s and valide(r) and r['geste'] in (0,1)]
                  for s in (2017,2018)]
    assert not {r['match'] for r in train} & {r['match'] for r in test}
    g = np.array([r['geste'] for r in test])
    p = modele(train,test,[r['geste'] for r in train],False)[0]
    matchs = [r['match'] for r in test]
    bilan = dict(train=len(train),test=len(test),passes=int(sum(g==0)),courses=int(sum(g==1)),
                 p_course_quartiles=np.quantile(p,[.25,.5,.75]).tolist())
    for seuil in (None,1,3,5):
        def succes(r):
            return int(r['fin'] in ('ruck','essai')) if seuil is None else cible(r,seuil)
        y = np.array(list(map(succes,test)))
        z = list(map(succes,train))
        comparaison = contraste(y,g,p,matchs)
        comparaison['brut'] = [dict(n=int(sum(g==a)),succes=int(sum(y[g==a])),
                                    taux=y[g==a].mean()) for a in (0,1)]
        if seuil in (None,3):
            for nom,mask in [('milieu',np.array([22<r['x']<78 for r in test])),
                             ('sans_pied',np.array([r['fin']!='pied' for r in test]))]:
                comparaison[nom] = contraste(y[mask],g[mask],p[mask],np.array(matchs)[mask])
            ref = modele(train,test,z,False)[0]
            prev = modele(train,test,z,True)[g,np.arange(len(g))]
            d = (ref-y)**2-(prev-y)**2
            comparaison.update(brier_contexte=((ref-y)**2).mean(),brier_choix=((prev-y)**2).mean(),
                               gain=d.mean(),ic_gain_match=intervalle(d,matchs),
                               ic_gain_joueur=intervalle(d,[r['cle'] for r in test]),
                               attendus=[prev[g==a].mean() for a in (0,1)])
        bilan['continuite' if seuil is None else str(seuil)] = comparaison
    bilan['passes_169'] = dict(Counter(r['fin'] for r in test if r['geste']==0 and r['type_geste']=='169'))
    bilan['passes_169_gain3'] = sum(cible(r,3) for r in test if r['geste']==0 and r['type_geste']=='169')
    bilan['issues'] = [dict(Counter(r['fin'] for r in test if r['geste']==a)) for a in (0,1)]
    return bilan


if __name__=='__main__':
    rows = list(observations(Path(sys.argv[1]),issue))
    print(json.dumps(analyser(rows),indent=2,allow_nan=False))
