"""Réseaux des titulaires et stabilité des rôles à maillot identique."""
from collections import Counter, defaultdict
from pathlib import Path
import sys

import numpy as np
from scipy.special import entr
from scipy.stats import rankdata

from dynamique_spatiale import ecrire
from pls import holm
from reseau import lire

AXES = ('emission','reception','pagerank','vecteur','intermediaire','rupture','entropie','diversite_deux')


def chemins(a):
    """Brandes, arcs orientés de longueur un, ex æquo répartis."""
    n = len(a)
    voisins = [np.flatnonzero(row) for row in a]
    score = np.zeros(n)
    for s in range(n):
        file = [s]
        distance = [-1]*n
        distance[s] = 0
        pred = [[] for _ in range(n)]
        nb = np.zeros(n)
        nb[s] = 1
        for v in file:
            for w in voisins[v]:
                if distance[w]<0:
                    distance[w] = distance[v]+1
                    file.append(w)
                if distance[w]==distance[v]+1:
                    pred[w].append(v)
                    nb[w] += nb[v]
        dep = np.zeros(n)
        for w in reversed(file[1:]):
            for v in pred[w]:
                dep[v] += nb[v]*(1+dep[w])/nb[w]
            score[w] += dep[w]
    return score/((n-1)*(n-2))


def atteignable(a):
    r = a>0
    for i in range(len(r)):
        r |= r[:,i,None] & r[i,None,:]
    np.fill_diagonal(r,False)
    return r


def communautes(a):
    """Fusion gloutonne maximisant le gain de modularité sur le réseau symétrisé."""
    poids = (a+a.T)/(2*a.sum())
    deg = poids.sum(axis=1)
    b = poids-np.outer(deg,deg)
    groupes = np.arange(len(a))
    while True:
        i,j = np.unravel_index(np.argmax(np.triu(b,1)),b.shape)
        if i==j or b[i,j]<=1e-12:
            break
        groupes[groupes==j] = i
        b[i,:] += b[j,:]
        b[:,i] += b[:,j]
        b[j,:] = b[:,j] = 0
    return groupes, np.trace(b)


def mesurer(a):
    n = len(a)
    sorties = a.sum(axis=1)
    p = a/np.maximum(1,sorties[:,None])
    diversite = entr(p).sum(axis=1)/np.log(n-1)
    diversite[sorties<2] = np.nan
    deux = 1-(a*(a-1)).sum(axis=1)/np.maximum(1,sorties*(sorties-1))
    deux[sorties<2] = np.nan
    p[sorties==0] = 1/n
    pr = np.linalg.solve(np.eye(n)-.85*p.T,np.full(n,.15/n))
    _, v = np.linalg.eigh(a+a.T+1e-8)
    central = abs(v[:,-1])
    avant = atteignable(a)
    perte = []
    for i in range(n):
        autres = np.flatnonzero(np.arange(n)!=i)
        idx = np.ix_(autres,autres)
        perte.append(np.sum(avant[idx] & ~atteignable(a[idx]))/((n-1)*(n-2)))
    return np.column_stack((sorties/a.sum(),a.sum(axis=0)/a.sum(),pr,central/central.sum(),
                            chemins(a),perte,diversite,deux))


def graphes(rows):
    groupes = defaultdict(list)
    for r in rows:
        groupes[r['an'],r['match'],r['contexte']['club']].append(r)
    for (an,fx,club), passes in groupes.items():
        if len(passes)<20:
            continue
        ids = passes[0]['ids']
        a = np.zeros((15,15))
        for r in passes:
            if r['ids']!=ids:
                raise ValueError(fx)
            a[r['src'],r['dest']] += 1
        labels,q = communautes(a)
        yield an,fx,club,ids,a,mesurer(a),labels,q


def profils(graphes):
    groupes = defaultdict(list)
    for an,_,_,ids,_,scores,_,_ in graphes:
        for i,pid in enumerate(ids):
            groupes[pid,i+1,an].append(scores[i])
    return {k:np.asarray(v) for k,v in groupes.items()}


def communs(groupes,minimum,col):
    # Un seul maillot par joueur selon son nombre de matchs comparables.
    choix = {}
    for pid,poste,an in groupes:
        if an!=2017 or (pid,poste,2018) not in groupes:
            continue
        valeurs = [groupes[pid,poste,y][:,col] for y in (2017,2018)]
        nb = [np.isfinite(v).sum() for v in valeurs]
        cle = min(nb),sum(nb),-poste
        if min(nb)>=minimum and (pid not in choix or cle>choix[pid][0]):
            choix[pid] = cle,poste,[np.nanmean(v) for v in valeurs],nb
    return choix


def stabilite(choix,rng,tirages=20000):
    blocs = defaultdict(list)
    for _,poste,vals,_ in choix.values():
        blocs[poste].append(vals)
    produits = np.zeros(tirages)
    numerateur = 0.
    norme = np.zeros(2)
    effectif = 0
    for valeurs in blocs.values():
        n = len(valeurs)
        if n<3:
            continue
        rangs = rankdata(valeurs,axis=0)-(n+1)/2
        if (np.ptp(rangs,axis=0)==0).any():
            continue
        x,y = (rangs/n).T
        effectif += n
        numerateur += x@y
        norme += [x@x,y@y]
        produits += rng.permuted(np.broadcast_to(y,(tirages,n)),axis=1)@x
    if not effectif:
        raise ValueError('Aucun groupe comparable')
    return dict(joueurs=effectif,rho=numerateur/np.sqrt(norme.prod()),
                p=(1+np.sum(abs(produits)>=abs(numerateur)-1e-12))/(tirages+1))


def exporter(rows,noms,out):
    gs = list(graphes(rows))
    groupes = profils(gs)
    rng = np.random.default_rng(62)
    tests, joueurs, postes, clubs = [],[],[],[]
    for an in (2017,2018):
        saison = [g for g in gs if g[0]==an]
        print(an,len(saison),len(set(g[1] for g in saison)),sum(g[4].sum() for g in saison))
        for i,v in enumerate(np.nanmean([g[5] for g in saison],axis=0)):
            postes.append(dict(an=an,poste=i+1,**dict(zip(AXES,v))))
        for _,fx,club,ids,a,scores,labels,q in saison:
            blocs = ['-'.join(str(j+1) for j in np.flatnonzero(labels==k))
                     for k in sorted(set(labels)) if np.sum(labels==k)>1]
            clubs.append(dict(an=an,match=fx,club=club,passes=int(a.sum()),modularite=q,
                              groupes=' / '.join(blocs),relais=int(scores[:,4].argmax()+1)
                              if scores[:,4].max()>0 else ''))
    for minimum in (3,5):
        for j,axe in enumerate(AXES):
            choix = communs(groupes,minimum,j)
            tests.append(dict(minimum=minimum,axe=axe,**stabilite(choix,rng)))
            if minimum==3:
                effectifs = Counter(r[1] for r in choix.values())
                for pid,(_,poste,v,nb) in choix.items():
                    joueurs.append(dict(axe=axe,id=pid,nom=noms[pid],poste=poste,groupe=effectifs[poste],
                                        n17=nb[0],n18=nb[1],v17=round(v[0],6),v18=round(v[1],6)))
    for r,q in zip(tests,holm([r['p'] for r in tests])):
        r['p_holm'] = q
    out.mkdir(exist_ok=True,parents=True)
    for nom,table in [('tests',tests),('joueurs',joueurs),('postes',postes),('groupes',clubs)]:
        with (out/('centralites_'+nom+'.csv')).open('w',newline='') as f:
            ecrire(f,table)


if __name__ == '__main__':
    noms = {}
    exporter(list(lire(Path(sys.argv[1]),Counter(),noms)),noms,Path(sys.argv[2]))
