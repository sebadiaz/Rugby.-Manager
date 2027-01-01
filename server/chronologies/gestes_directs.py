"""Historique individuel de course du 9 et de passe après contact."""
import json
from pathlib import Path
import sys

import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from dynamique_spatiale import ecrire
from latentes import evenements
from pentes_neuf import ajuster, prevoir
from pls import holm
from prediction_inversion import comparer, par_match, pertes
from situations import extraire


def observations(xml):
    for an, fx, pid, _, v, typ, c, _, i in evenements(xml):
        for k in ('9_course', 'offload'):
            if k in c:
                yield k, an, fx, pid, v, typ, int(c[k]), i


def variables(r):
    return dict(r[4], type_geste=r[5]) if r[0]=='offload' else r[4]


def calcul(rows, cible, n):
    train, test = [[r for r in rows if r[0]==cible and r[1]==an] for an in (2017,2018)]
    ids = np.array([r[3] for r in train])
    connus = set(ids)
    test = [r for r in test if r[3] in connus]
    joueurs = np.array([r[3] for r in test])
    matchs = np.array([r[2] for r in test])
    if set(matchs) & {r[2] for r in train}:
        raise ValueError('Match partagé')
    enc = DictVectorizer()
    def design(data):
        return np.c_[np.ones(len(data)), .5*enc.transform(map(variables,data)).toarray()]
    enc.fit(map(variables,train))
    x, b = design(train), design(test)
    y, t = [np.array([r[6] for r in data]) for data in (train, test)]
    init = LogisticRegression(tol=1e-8, max_iter=1000).fit(x[:,1:],y)
    theta, post = ajuster(x,y,ids,np.zeros(len(y)),n,np.r_[init.intercept_,init.coef_[0],.05,0.], constante_seule=True)
    # Même modèle marginalisé, avec ou sans les observations du joueur.
    ref, pred = [prevoir(b,joueurs,np.zeros(len(t)),n,theta,h,constante_seule=True) for h in ({},post)]
    if theta[-2] < 1e-5:
        pred = ref
    for nom, groupe in [('match',matchs), ('joueur',joueurs)]:
        def avg(v):
            return par_match(v,groupe).mean()
        diff = par_match(pertes(t,pred)-pertes(t,ref),groupe)
        stats = comparer(diff) if np.any(diff) else dict(delta=0.,bas='',haut='',p='')
        yield dict(cible=cible, unite=nom, noeuds=n, train=len(y), test=len(t),
                   positifs=int(t.sum()), joueurs=len(set(joueurs)), matchs=len(set(matchs)),
                   sigma=theta[-2], reference=avg(pertes(t,ref)), logloss=avg(pertes(t,pred)),
                   brier_ref=avg((t-ref)**2), brier=avg((t-pred)**2),
                   **stats, p_holm='')


def bilan(rows, n, fichier):
    tests = [r for c in ('9_course','offload') for r in calcul(rows,c,n)]
    for r, q in zip(tests, holm([1 if r['p']=='' else r['p'] for r in tests])):
        if r['p']!='':
            r['p_holm'] = q
    with fichier.open('w',newline='') as f:
        ecrire(f,tests)


def paires(rows, xml):
    """Deux issues différentes pour le même joueur dans le même match."""
    connus = {(k,p) for k,an,_,p,*_ in rows if an==2017}
    index = {r[2]+'-'+r[7]:r for r in rows if r[1]==2018 and (r[0],r[3]) in connus}
    trouves = set()
    for path in sorted(xml.glob('*.xml')):
        groupes = {}
        for s in extraire(path):
            r = index.get(s['id'])
            if not r or r[0] in trouves or not s['suite']:
                continue
            k, _, _, pid, _, typ, cible, _ = r
            if k=='9_course' and s['observation']!=('Ruck puis course' if cible else 'Ruck puis passe'):
                continue
            if k=='offload' and (s['observation']=='Passe après contact')!=bool(cible):
                continue
            s['suite'].sort(key=lambda event: event[0])
            cle = (k,pid,typ if k=='offload' else None)
            autre = groupes.get((cle,1-cible))
            if autre is not None:
                trouves.add(k)
                yield from ([s,autre] if cible else [autre,s])
            groupes[cle,cible] = s
        if len(trouves)==2:
            return
    raise ValueError('Paires incomplètes')


def scenes(rows, xml, fichier):
    with fichier.open('w') as f:
        for s in paires(rows, xml):
            print(json.dumps(s,ensure_ascii=False),file=f)


if __name__ == '__main__':
    xml, out = map(Path,sys.argv[1:3])
    out.mkdir(exist_ok=True, parents=True)
    rows = list(observations(xml))
    bilan(rows, int(sys.argv[3]), out/'gestes_directs.csv')
    scenes(rows, xml, out/'gestes_directs.jsonl')
