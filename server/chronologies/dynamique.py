"""Chronologie des duels. Historique limité aux actions déjà terminées."""
from collections import Counter, defaultdict
from pathlib import Path
import json
import sys
import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression
from duels import lire
from markov import intervalle


def secondes(t):
    m,s = divmod(int(t),100)
    return 60*m+s if s<60 else None


def enrichir(rows,fenetre=300):
    historique = defaultdict(list)
    for r in rows:
        periode = r['contexte']['periode']
        temps = [secondes(r[k]) for k in ('chrono_c','chrono_d')]
        if None in temps:
            continue
        debut,fin = min(temps),max(temps)
        def cle(role):
            return r['match'],periode,r[role]
        def avant(role):
            return [(t,issue) for t,phase,issue in historique[cle(role)]
                    if t<debut and phase!=r['phase']]
        defense = avant('plaqueur')
        attaque = avant('porteur')
        anciens = [t for t,issue in defense if issue is not None]
        dernier = max(anciens,default=None)
        issues = [(issue,ph) for t,ph,issue in historique[cle('plaqueur')]
                  if t==dernier and issue is not None and ph!=r['phase']]
        precedent = issues[0][0] if len(issues)==1 else 'aucun'
        charge = sum(debut-t<=fenetre for t,_ in defense)
        charge_p = sum(debut-t<=fenetre for t,_ in attaque)
        fin_match = int(periode=='2' and debut>=3600)
        serre = int(abs(r['contexte']['score'])<=1)
        blocs = {
            'temps':dict(tranche=str(min(debut//600,7))),
            'pression':dict(serre=serre,fin_serree=serre*fin_match,
                            fin_retard=int(r['contexte']['score']>0)*fin_match),
            'charge':dict(charge_d=str(min(charge,3)),charge_p=str(min(charge_p,3)),
                          cumul_d=len(defense)/5,cumul_p=len(attaque)/5),
            'precedent':dict(dernier=precedent,
                             recent=int(dernier is not None and debut-dernier<=60),
                             rate_recent=int(precedent=='161' and debut-dernier<=60))}
        if r['resultat'] in ('153','161'):
            yield dict(r,blocs=blocs,minute=debut//60,charge=charge,
                       precedent=precedent,serre=serre,
                       delai=debut-dernier if dernier is not None else None,
                       autre_sequence=len(issues)==1 and issues[0][1][:2]!=r['phase'][:2])
        historique[cle('plaqueur')].append((fin,r['phase'],r['resultat']))
        historique[cle('porteur')].append((fin,r['phase'],None))


def predire(rows,blocs,tr,y):
    def vecteur(r):
        v = dict(r['contexte'])
        for role in ('plaqueur','porteur'):
            v[role+'_'+r[role]] = np.sqrt(.4)
        for k in blocs:
            v.update(r['blocs'][k])
        return v
    vec = DictVectorizer()
    vec.fit(vecteur(r) for r in rows if r['an']==2017)
    X = vec.transform(vecteur(r) for r in rows)
    m = LogisticRegression(C=.25,max_iter=2000,tol=1e-8).fit(X[tr],y[tr])
    if m.n_iter_.max()>=2000:
        raise RuntimeError('Non convergence')
    return m.predict_proba(X[~tr])[:,1]


def analyser(rows):
    tr = np.array([r['an']==2017 for r in rows])
    y = np.array([int(r['resultat']=='161') for r in rows])
    test = [r for r in rows if r['an']==2018]
    assert len(test)==sum(~tr)
    ref = predire(rows,[],tr,y)
    base = (ref-y[~tr])**2
    bilan = dict(train=int(sum(tr)),test=len(test),brier=base.mean())
    blocs = list(rows[0]['blocs'])
    for k in blocs+['ensemble']:
        p = predire(rows,blocs if k=='ensemble' else [k],tr,y)
        d = base-(p-y[~tr])**2
        bilan[k] = dict(gain=d.mean(),brier=base.mean()-d.mean(),
                        **{g:intervalle(d,[r[g] for r in test]) for g in ('match','plaqueur','porteur')})
    groupes = defaultdict(list)
    for i,r in enumerate(test):
        groupes['charge_'+str(min(r['charge'],3))].append(i)
        groupes['precedent_'+r['precedent']].append(i)
        groupes['quart_'+str(min(3,r['minute']//20))].append(i)
        if r['minute']>=60:
            groupes['fin_serree_'+str(r['serre'])].append(i)
    bilan['groupes'] = {k:dict(n=len(ix),manques=int(y[~tr][ix].sum()),
                               taux=y[~tr][ix].mean(),prevu=ref[ix].mean())
                        for k,ix in sorted(groupes.items())}
    for nom,condition in [('tous',lambda r:True),
                          ('autre_sequence',lambda r:r['autre_sequence']),
                          ('plus_60s',lambda r:r['delai']>60)]:
        groupes = defaultdict(lambda:defaultdict(list))
        for i,r in enumerate(test):
            if r['precedent'] in ('153','161') and condition(r):
                groupes[r['plaqueur']][r['precedent']].append(i)
        paires = [(g['153'],g['161']) for g in groupes.values() if g['153'] and g['161']]
        def contraste(valeurs):
            ecarts = np.array([valeurs[b].mean()-valeurs[a].mean() for a,b in paires])
            return dict(ecart=ecarts.mean(),ic=intervalle(ecarts,np.arange(len(ecarts))))
        bilan['intra_'+nom] = dict(joueurs=len(paires),brut=contraste(y[~tr]),
                                   residuel=contraste(y[~tr]-ref))
    return bilan


if __name__=='__main__':
    rows = list(enrichir(lire(Path(sys.argv[1]),Counter())))
    print(json.dumps(analyser(rows),indent=2,allow_nan=False))
