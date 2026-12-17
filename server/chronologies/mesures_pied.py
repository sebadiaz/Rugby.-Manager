"""Mesures géométriques du jeu au pied et persistance par joueur."""
import csv
import json
import sys
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path
import xml.etree.ElementTree as ET

import numpy as np
from scipy.stats import spearmanr, rankdata
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import Ridge

from profils import joueur
from markov import intervalle


def geometrie(a):
    x,y,u,v = (int(a[k]) for k in ('x_coord','y_coord','x_coord_end','y_coord_end'))
    if not (0<=x<=100 and 0<=u<=100 and 0<=y<=68 and 0<=v<=68):
        return None
    if (u,v) in ((0,0),(x,y)):
        return None
    return dict(profondeur=u-x,decalage=abs(v-y),distance=float(np.hypot(u-x,v-y)),
                marge=min(v,68-v))


def lire(dossier):
    vus = set()
    for path in sorted(dossier.glob('*.xml')):
        r = ET.parse(path)
        date = datetime.strptime(r.find('.//FixData/Data').get('FxDate'),'%d/%m/%Y')
        saison = date.year - (date.month<7)
        fx = r.find('.//ActionRow').get('FXID')
        if fx in vus or saison not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        effectif = {e.get('PLID'):e.attrib for e in r.iter('Player')}
        for e in r.iter('ActionRow'):
            a = e.attrib
            if (a['period'] not in ('1','2') or a['action']!='4'
                    or a['qualifier3'] not in ('185','186')):
                continue
            cle = joueur(a,effectif)
            if not cle or not 1<=int(cle.split('-')[1])<=15:
                continue
            p = effectif[a['PLID']]
            nom = ' '.join((p['PLFORN']+' '+p['PLSURN']).split())
            x,y = int(a['x_coord']),int(a['y_coord'])
            bord = min(y,68-y)
            typ = a['ActionType']
            contexte = dict(x=x/50,bord=bord/34,zone=str(x//10),couloir=str(bord//5),
                            pied=typ,poste=p['PosID'],club=a['team_id'],periode=a['period'],
                            interaction=typ+'_'+str(x//20),score=int(a['score_advantage'])/7)
            yield saison,fx,a['PLID'],nom,contexte,geometrie(a)


def analyser(rows):
    bilan = dict(effectifs={an:dict(total=sum(r[0]==an for r in rows),
                                    retenus=sum(r[0]==an and r[-1] is not None for r in rows))
                            for an in (2017,2018)})
    rows = [r for r in rows if r[-1] is not None]
    saison,match,ids,noms,contexte,mesures = zip(*rows)
    train = np.array(saison)==2017
    test = ~train
    assert not set(np.array(match)[train]) & set(np.array(match)[test])
    noms = dict(zip(ids,noms))
    ids = np.asarray(ids)
    profils = {}
    compte = [Counter(ids[mask]) for mask in (train,test)]
    communs = sorted(i for i in noms if min(c[i] for c in compte)>=20)
    for i in communs:
        profils[i] = dict(id=i,nom=noms[i],n2017=compte[0][i],n2018=compte[1][i])
    bilan['communs'] = len(communs)
    vec = DictVectorizer()
    vec.fit(v for v,t in zip(contexte,train) if t)
    X = vec.transform(contexte)
    for cle in mesures[0]:
        y = np.array([m[cle] for m in mesures])
        modele = Ridge(alpha=4,solver='lsqr',tol=1e-9).fit(X[train],y[train])
        residu = y-modele.predict(X)
        cumul = defaultdict(float)
        for i,e in zip(ids[train],residu[train]):
            cumul[i] += e
        # Réduction vers zéro, équivalent à vingt observations neutres.
        ajustement = np.array([cumul[i]/(compte[0][i]+20) for i in ids[test]])
        base = residu[test]**2
        perso = (residu[test]-ajustement)**2
        ecarts = []
        for an,mask in zip((2017,2018),(train,test)):
            valeurs = []
            for i in communs:
                idx = mask & (ids==i)
                valeurs.append(residu[idx].mean())
                profils[i][f'{cle}_{an}'] = round(y[idx].mean(),3)
                profils[i][f'ecart_{cle}_{an}'] = round(valeurs[-1],3)
            ecarts.append(np.array(valeurs))
        a,b = ecarts
        tirages = np.random.default_rng(42).integers(len(a),size=(5000,len(a)))
        def rangs(z):
            v = rankdata(z[tirages],axis=1)
            v -= v.mean(axis=1,keepdims=True)
            return v/np.linalg.norm(v,axis=1,keepdims=True)
        rho = (rangs(a)*rangs(b)).sum(axis=1)
        bilan[cle] = dict(quartiles=np.quantile(y,[.25,.5,.75]).tolist(),
            rho=spearmanr(a,b).statistic,ic_rho=np.quantile(rho,[.025,.975]).tolist(),
            rmse_contexte=np.sqrt(base.mean()),rmse_joueur=np.sqrt(perso.mean()),
            gain_m2=(base-perso).mean(),ic_match=intervalle(base-perso,np.array(match)[test]),
            ic_joueur=intervalle(base-perso,ids[test]))
    return bilan,list(profils.values())


if __name__=='__main__':
    bilan,profils = analyser(list(lire(Path(sys.argv[1]))))
    dest = Path(sys.argv[2])
    dest.mkdir(exist_ok=True,parents=True)
    (dest/'mesures_pied.json').write_text(json.dumps(bilan,indent=2,allow_nan=False)+'\n')
    with (dest/'mesures_pied.csv').open('w',newline='',encoding='utf-8') as f:
        w = csv.DictWriter(f,fieldnames=profils[0].keys(),lineterminator='\n')
        w.writeheader()
        w.writerows(profils)
