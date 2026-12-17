"""Stabilité des choix collectifs après deux phases, hors moteur."""
from collections import Counter
import csv
from datetime import datetime
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.stats import spearmanr, rankdata
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from adaptation import extraire, variables, sortie
from profils import joueur
from markov import intervalle


def acteurs(lignes,i,effectif):
    j = sortie(lignes,i)
    if j is None:
        return '?','?'
    premier = joueur(lignes[j],effectif) or '?'
    for k in range(j,len(lignes)):
        a = lignes[k]
        if a['action'] in ('23','4','8','14','17','26','9','24'):
            break
        if a['action']=='1' and a['team_id']==lignes[i]['team_id']:
            return premier,joueur(a,effectif) or '?'
    return premier,'?'


def lire(dossier):
    vus = set()
    for path in sorted(dossier.glob('*.xml')):
        r = ET.parse(path)
        f = r.find('.//FixData/Data').attrib
        date = datetime.strptime(f['FxDate'],'%d/%m/%Y')
        saison = date.year-(date.month<7)
        lignes = [e.attrib for e in r.iter('ActionRow')]
        effectif = {e.get('PLID'):e.attrib for e in r.iter('Player')}
        fx = lignes[0]['FXID']
        if fx in vus or saison not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        index = {fx+'-'+a['ID']:i for i,a in enumerate(lignes)}
        for row in extraire(lignes,Counter()):
            if row['choix'] is None:
                continue
            domicile = row['club']==f['FxHTID']
            premier,porteur = acteurs(lignes,index[row['avant'][-1]],effectif)
            suivant = '?' if row['choix']==3 else acteurs(lignes,index[row['id']],effectif)[1]
            yield dict(row,an=saison,nom=f['hometeam' if domicile else 'awayteam'],
                       adversaire=f['FxATID' if domicile else 'FxHTID'],domicile=int(domicile),
                       premier=premier,porteur=porteur,suivant=suivant)


def poste(cle):
    return cle.split('-')[-1]


def contexte(r,club=False,joueurs=False,poids=1.):
    v = variables(r,2)
    if not club:
        del v['club']
    v.update(adversaire=r['adversaire'],domicile=r['domicile'])
    for k in ('premier','porteur'):
        v['poste_'+k] = poste(r[k])
        if joueurs:
            v['identite_'+k+'_'+r[k].split('-')[0]] = poids
    return v


def modele(rows,y,tr,club=False,joueurs=False,poids=1.):
    vec = DictVectorizer()
    vec.fit(contexte(r,club,joueurs,poids) for r in rows if r['an']==2017)
    X = vec.transform(contexte(r,club,joueurs,poids) for r in rows)
    m = LogisticRegression(C=.25,max_iter=3000,tol=1e-8).fit(X[tr],y[tr])
    if m.n_iter_.max()>=3000:
        raise RuntimeError('Non convergence')
    return m.predict_proba(X)


def stabilite(a,b):
    # Test bilatéral de permutation entre clubs.
    x,z = rankdata(a),rankdata(b)
    x -= x.mean()
    z -= z.mean()
    v = x@z
    hasard = np.random.default_rng(42).permuted(np.tile(z,(99999,1)),axis=1)@x
    p = (1+int(sum(abs(hasard)>=abs(v))))/100000
    retraits = [spearmanr(np.delete(a,i),np.delete(b,i)).statistic for i in range(len(a))]
    return dict(rho=spearmanr(a,b).statistic,p=p,p_corrige=min(1.,5*p),
                sans_un_club=[min(retraits),max(retraits)])


def analyser(rows,dest):
    tr = np.array([r['an']==2017 for r in rows])
    assert not {r['match'] for r in rows if r['an']==2017} & {r['match'] for r in rows if r['an']==2018}
    y = np.array([r['choix'] for r in rows])
    clubs = np.array([r['club'] for r in rows])
    noms = {r['club']:r['nom'] for r in rows}
    communs = sorted(set(clubs[tr]) & set(clubs[~tr]))
    bilan = dict(train=int(tr.sum()),test=int((~tr).sum()),communs=len(communs))
    erreurs = {}
    for nom,c,j in [('contexte',False,False),('club',True,False),
                    ('joueurs',False,True),('ensemble',True,True)]:
        p = modele(rows,y,tr,c,j)
        if nom=='contexte':
            ref = p
        erreurs[nom] = ((p-np.eye(4)[y])**2).sum(1)
    bilan['brier'] = {k:e[~tr].mean() for k,e in erreurs.items()}
    for a,b in [('contexte','club'),('contexte','joueurs'),('joueurs','ensemble'),('club','ensemble')]:
        d = (erreurs[a]-erreurs[b])[~tr]
        bilan[a+'_vers_'+b] = dict(gain=d.mean(),match=intervalle(d,[r['match'] for r in rows if r['an']==2018]),
                                    club=intervalle(d,clubs[~tr]))
    connus = {r['premier'].split('-')[0] for r in rows if r['an']==2017}
    nouveau = np.array([r['premier'].split('-')[0] not in connus for r in rows])
    ix = nouveau & ~tr & np.isin(clubs,communs)
    d = (erreurs['joueurs']-erreurs['ensemble'])[ix]
    bilan['premier_inedit'] = dict(n=len(d),gain=d.mean(),club=intervalle(d,clubs[ix]))
    precedent = np.array([r['codes'][-1] for r in rows])
    axes = {k:(y==i,ref[:,i]) for i,k in [(0,'direct'),(2,'multiple'),(3,'pied')]}
    axes['changement'] = (y!=precedent,1-ref[np.arange(len(y)),precedent])
    postes = set(map(str,range(1,16)))
    masque = np.array([poste(r['suivant']) in postes for r in rows])
    avant = np.array([int(poste(r['suivant']))<=8 if ok else False for r,ok in zip(rows,masque)])
    attendu = np.full(len(rows),np.nan)
    sub = [r for r,ok in zip(rows,masque) if ok]
    v = avant[masque]
    apprentissage = tr[masque]
    detail = dict(train=int(apprentissage.sum()),test=int((~apprentissage).sum()))
    e = {}
    for nom,c,j,w in [('contexte',False,False,1.),('club',True,False,1.),
                      ('joueurs',False,True,1.),('ensemble',True,True,1.),
                      ('joueurs_reduits',False,True,.25),('ensemble_reduit',True,True,.25)]:
        prob = modele(sub,v,apprentissage,c,j,w)[:,1]
        if nom=='contexte':
            attendu[masque] = prob
        e[nom] = ((v-prob)**2)[~apprentissage]
        detail[nom] = e[nom].mean()
    for a,b in [('contexte','club'),('joueurs','ensemble'),('joueurs_reduits','ensemble_reduit')]:
        d = e[a]-e[b]
        detail[a+'_vers_'+b] = dict(gain=d.mean(),club=intervalle(d,clubs[masque & ~tr]),
            match=intervalle(d,[r['match'] for r in sub if r['an']==2018]))
    bilan['avant'] = detail
    axes['avant'] = (avant,attendu)
    profils = {}
    for an,mask in [(2017,tr),(2018,~tr)]:
        for i in sorted(set(clubs[mask])):
            g = mask & (clubs==i)
            ligne = dict(club=noms[i],saison=an,n=int(g.sum()),porteurs=int(sum(g & masque)))
            for k,(obs,p) in axes.items():
                m = g & np.isfinite(p)
                ligne[k] = obs[m].mean()*100
                ligne[k+'_ecart'] = (obs[m]-p[m]).mean()*100
            profils[an,i] = ligne
    bilan['stabilite'] = {k:stabilite(*[np.array([profils[an,i][k+'_ecart'] for i in communs])
                                      for an in (2017,2018)]) for k in axes}
    dest.mkdir(exist_ok=True,parents=True)
    (dest/'styles_clubs.json').write_text(json.dumps(bilan,indent=2,allow_nan=False)+'\n')
    with (dest/'styles_clubs.csv').open('w',newline='',encoding='utf8') as f:
        w = csv.DictWriter(f,fieldnames=next(iter(profils.values())).keys(),lineterminator='\n')
        w.writeheader()
        for ligne in sorted(profils.values(),key=lambda r:(r['club'],r['saison'])):
            w.writerow({k:round(v,3) if isinstance(v,float) else v for k,v in ligne.items()})


if __name__=='__main__':
    analyser(list(lire(Path(sys.argv[1]))),Path(sys.argv[2]))
