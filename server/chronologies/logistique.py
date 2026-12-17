"""Choix du 9 après ruck. Estimation 2017-18, évaluation bloquée 2018-19."""
import json
import sys
import warnings
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path
import xml.etree.ElementTree as ET

import numpy as np
from sklearn.exceptions import ConvergenceWarning
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from profils import joueur, sortie

GESTES = ('3','1','4')  # passe, course, pied


def observations(dossier, complement=None):
    matchs = set()
    for fichier in sorted(dossier.glob('*.xml')):
        r = ET.parse(fichier)
        f = r.find('.//FixData/Data').attrib
        date = datetime.strptime(f['FxDate'], '%d/%m/%Y')
        saison = date.year - (date.month < 7)
        effectif = {p.get('PLID'): p.attrib for p in r.iter('Player')}
        lignes = [e.attrib for e in r.iter('ActionRow')]
        fx = lignes[0]['FXID']
        if fx in matchs or saison not in (2017,2018):
            raise ValueError(fichier)
        matchs.add(fx)
        for i,a in enumerate(lignes):
            j = sortie(lignes,i)
            if j is None or a['period'] not in ('1','2'):
                continue
            cle = joueur(lignes[j],effectif)
            x, y = int(a['x_coord']), int(a['y_coord'])
            if not cle or not cle.endswith('-9') or not 0 <= x <= 100:
                continue
            minute, seconde = divmod(int(a['MatchTime']),100)
            club = f['hometeam'] if a['team_id']==f['FxHTID'] else f['awayteam']
            mg,sg = divmod(int(lignes[j]['MatchTime']),100)
            ligne = dict(saison=saison,match=fx,cle=cle,x=x,y=y,t=minute*60+seconde,
                       id=fx+'-'+a['ID'],rang=int(a['PlayNum']),possession=a['SetNum'],
                       sequence=a['sequence_id'],temps_geste=60*mg+sg,
                       periode=int(a['period']),club=club,geste=GESTES.index(lignes[j]['action']))
            if complement:
                ligne.update(complement(lignes,i,j,effectif))
            yield ligne


def bande(x):
    return 0 if x<=22 else 1 if x<=50 else 2 if x<78 else 3


def variables(r, niveau):
    x,y = r['x'],r['y']
    bord = min(y,68-y)/34 if 0<=y<=68 else 0.5
    v = {'x':x/50,'bord':bord,'temps':r['t']/4800,'seconde':int(r['periode']==2),
         'zone'+str(bande(x)):1, 'bord2':bord**2}
    for k in (5,15,22,30,40,50,65,78,90,95):
        v['pli'+str(k)] = max(0,x-k)/10
    if niveau>=1:
        v['club:'+r['club']] = 1
    if niveau>=2:
        v['neuf:'+r['cle']] = 1
    return v


def ajuster(train, test, niveau):
    v = DictVectorizer()
    X = v.fit_transform(variables(r,niveau) for r in train)
    m = LogisticRegression(C=0.25, max_iter=3000, tol=1e-8)
    with warnings.catch_warnings():
        warnings.simplefilter('error', ConvergenceWarning)
        m.fit(X,[r['geste'] for r in train])
    assert list(m.classes_)==[0,1,2]
    proba = m.predict_proba(v.transform(variables(r,niveau) for r in test))
    poids = dict(zip(v.get_feature_names_out(),m.coef_.T.tolist()))
    return proba, dict(constante=m.intercept_.tolist(),poids=poids)


def evaluer(lignes):
    train = [r for r in lignes if r['saison']==2017]
    test = [r for r in lignes if r['saison']==2018]
    assert not {r['match'] for r in train} & {r['match'] for r in test}
    total = defaultdict(Counter)
    individu = defaultdict(Counter)
    for r in train:
        z = bande(r['x'])
        total[z][r['geste']] += 1
        individu[z,r['cle']][r['geste']] += 1
    indices, ancien = [], []
    for i,r in enumerate(test):
        z = bande(r['x'])
        c = individu.get((z,r['cle']))
        if not c:
            continue
        autres = total[z]-c
        indices.append(i)
        ancien.append([(c[g]+100*autres[g]/sum(autres.values()))/(sum(c.values())+100) for g in range(3)])
    y = np.eye(3)[[r['geste'] for r in test]]
    probabilites, modeles = {}, {}
    for niveau,nom in enumerate(('contexte','club','joueur')):
        probabilites[nom],modeles[nom] = ajuster(train,test,niveau)
    def score(p,obs):
        assert np.allclose(p.sum(axis=1),1) and np.all(p>=0)
        return float(np.mean(np.sum((p-obs)**2,axis=1)))
    bilan = dict(apprentissage=len(train),test=len(test),comparables=len(indices),
                 ancien=score(np.array(ancien),y[indices]),
                 brier={k:score(v,y) for k,v in probabilites.items()},
                 commun={k:score(v[indices],y[indices]) for k,v in probabilites.items()})
    # Différence de Brier par match, puis rééchantillonnage des matchs entiers.
    delta = np.sum((probabilites['joueur']-y)**2-(probabilites['club']-y)**2,axis=1)
    _,groupes = np.unique([r['match'] for r in test],return_inverse=True)
    n = np.bincount(groupes)
    d = np.bincount(groupes,weights=delta)
    tirages = np.random.default_rng(7).integers(len(n),size=(2000,len(n)))
    bilan['delta_joueur_IC95'] = np.quantile(d[tirages].sum(axis=1)/n[tirages].sum(axis=1),[.025,.975]).tolist()
    bilan['exemple'] = {k:test[0][k] for k in ('x','y','t','periode','cle','club')}
    bilan['prediction'] = {k:v[0].tolist() for k,v in probabilites.items()}
    return modeles,bilan


if __name__ == '__main__':
    modele,bilan = evaluer(list(observations(Path(sys.argv[1]))))
    print(json.dumps(bilan,indent=2))
    with Path(sys.argv[2]).open('x',encoding='utf8') as out:
        out.write('window.modeleRuck = '+json.dumps(modele,ensure_ascii=False,indent=2).replace('<','\\u003c')+';\n')
