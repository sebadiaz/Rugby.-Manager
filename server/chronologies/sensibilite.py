"""Contrôle synthétique conditionnel aux occasions réelles, à modèle de base fixé."""
import json
from pathlib import Path
import sys
from collections import Counter, defaultdict
import numpy as np
from scipy.special import expit, logit
from scipy.stats import rankdata
from reactions import lire, enrichir, modele, situations, AXES


def simulation(rows,p,j,repetitions=1000):
    groupes = defaultdict(list)
    for i,r in enumerate(rows):
        groupes[r['plaqueur'],r['an']].append(i)
    s = np.array([situations(r)[j] for r in rows])
    ix = {}
    for cle,idx in groupes.items():
        indices = np.array(idx)
        a,b = (indices[s[idx]==z] for z in (1,-1))
        if len(idx)>=20 and min(len(a),len(b))>=2:
            ix[cle] = (a,b)
    joueurs = sorted({i for i,an in ix if (i,2017) in ix and (i,2018) in ix})
    rng = np.random.default_rng(42+j)
    signes = rng.choice([-1,1],(len(joueurs),repetitions))
    resultats = {}
    for facteur in (1,1.5,2,3):
        scores = []
        for an in (2017,2018):
            ecarts = []
            for n,i in enumerate(joueurs):
                a,b = ix[i,an]
                proba = expit(logit(p[a,None])+signes[n]*np.log(facteur))
                expo = (rng.random(proba.shape)<proba).mean(0)-p[a].mean()
                reference = (rng.random((len(b),repetitions))<p[b,None]).mean(0)-p[b].mean()
                ecarts.append(expo-reference)
            z = rankdata(ecarts,axis=0)
            z -= z.mean(0)
            scores.append(z/np.linalg.norm(z,axis=0))
        resultats[facteur] = np.sum(scores[0]*scores[1],axis=0)
    seuil = np.quantile(resultats[1],.95)
    return dict(n=len(joueurs),seuil=seuil,scenarios={
        str(k):dict(rho_median=np.median(v),detection=(v>seuil).mean())
        for k,v in resultats.items()})


if __name__=='__main__':
    rows = list(enrichir(lire(Path(sys.argv[1]),Counter())))
    tr = np.array([r['an']==2017 for r in rows])
    y = np.array([int(r['resultat']=='161') for r in rows])
    p = modele(rows,tr,y,[])
    print(json.dumps({k:simulation(rows,p,j) for j,k in enumerate(AXES)},indent=2,allow_nan=False))
