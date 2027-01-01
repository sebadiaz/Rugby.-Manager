"""Analyse factorielle des gestes et des réseaux au même poste."""
from collections import defaultdict
import csv
from pathlib import Path
import sys
import warnings

import numpy as np
from scipy.stats import rankdata
from sklearn.exceptions import ConvergenceWarning

from dynamique_spatiale import ecrire
from facteurs import COMMUNS, contexte, residus, parallele, af
from latentes import lignes
from pls import holm
from profils_croises import permutations

RESEAU = ['emission','reception','pagerank','vecteur','intermediaire','rupture']
COLS = COMMUNS + RESEAU


def extraire(xml, fichier):
    reseau = defaultdict(dict)
    with fichier.open() as f:
        for r in csv.DictReader(f):
            if r['axe'] in RESEAU:
                k = r['id'],r['poste']
                reseau[k]['nom'] = r['nom']
                reseau[k][r['axe']] = float(r['v17']),float(r['v18'])
    groupes = defaultdict(list)
    for nom,r in lignes(xml):
        if nom in COMMUNS:
            groupes[nom].append(r)
    for nom in COMMUNS:
        train,test = [[r for r in groupes[nom] if r[0]==an] for an in (2017,2018)]
        for j,(rows,eta) in enumerate(zip((train,test),contexte(train,test))):
            # Même numéro que le maillot de titulaire retenu dans le réseau.
            index = [i for i,r in enumerate(rows) if (r[2],r[4]['poste']) in reseau]
            stats = residus([rows[i] for i in index],eta[index])
            for (pid,poste),valeurs in reseau.items():
                valeurs.setdefault(nom,[(0,0.),(0,0.)])[j] = stats.get(pid,(0,0.))
    return dict(reseau)


def cohorte(data,seuil):
    cles = sorted(k for k,v in data.items() if all(min(n for n,_ in v[c])>=seuil for c in COMMUNS))
    postes = np.array([k[1] for k in cles])
    xs = [np.array([[data[k][c][j][1] for c in COMMUNS]+
                    [data[k][c][j] for c in RESEAU] for k in cles]) for j in (0,1)]
    return cles,postes,xs


def centrer(x,postes):
    y = x.astype(float).copy()
    for poste in np.unique(postes):
        y[postes==poste] -= y[postes==poste].mean(0)
    return y


def rangs(x,postes):
    r = centrer(rankdata(x,axis=0),postes)
    return r/np.linalg.norm(r,axis=0)


def liens(x,postes,perm):
    r = rangs(x,postes)
    a,b = r[:,:len(COMMUNS)],r[:,len(COMMUNS):]
    obs = a.T@b
    compte = np.zeros_like(obs)
    for bloc in np.array_split(perm,500):
        compte += (abs(a.T@b[bloc])>=abs(obs)-1e-12).sum(axis=0)
    for i,nom in enumerate(COMMUNS):
        for j,axe in enumerate(RESEAU):
            yield dict(geste=nom,reseau=axe,rho=obs[i,j],p=(1+compte[i,j])/(1+len(perm)))


def corriger(rows):
    for r,q in zip(rows,holm([r['p'] for r in rows])):
        r['p_holm'] = q


def analyse(data,out):
    from scipy.optimize import linear_sum_assignment
    from sklearn.cluster import KMeans
    from sklearn.metrics import adjusted_rand_score, silhouette_score

    dimensions,charges,tests,relations,classes = [],[],[],[],[]
    scores,controle = [],[]
    for seuil in (10,20):
        ids,postes,xs = cohorte(data,seuil)
        a,b = [centrer(x,postes) for x in xs]
        perm = permutations(postes,10000)
        for an,x in [(2017,a),(2018,b)]:
            k,kmo,obs,lim = parallele(x)
            if an==2017:
                nb = k
            for i,(val,ref) in enumerate(zip(obs,lim),1):
                dimensions.append(dict(seuil=seuil,saison=an,n=len(ids),kmo=kmo,
                                       facteurs=k,rang=i,valeur=val,seuil95=ref))
            if seuil==10:
                relations.extend(dict(saison=an,**r) for r in liens(x,postes,permutations(postes,100000)))
        if not nb:
            continue
        mod,L = af(a,nb)
        _,R = af(b,nb)
        cos = L.T@R/np.outer(np.linalg.norm(L,axis=0),np.linalg.norm(R,axis=0))
        _,ordre = linear_sum_assignment(-abs(cos))
        sa,sb = [mod.transform((x-a.mean(0))/a.std(0)) for x in (a,b)]
        ra,rb = [rangs(x,postes) for x in (sa,sb)]
        for i,j in enumerate(ordre):
            signe = np.sign(L[np.argmax(abs(L[:,i])),i])
            for nom,v,w in zip(COLS,L[:,i],R[:,j]):
                charges.append(dict(seuil=seuil,facteur=i+1,variable=nom,
                              charge17=signe*v,charge18=signe*np.sign(cos[i,j])*w))
            rho = ra[:,i]@rb[:,i]
            sims = rb[perm,i]@ra[:,i]
            tests.append(dict(seuil=seuil,facteur=i+1,n=len(ids),congruence=abs(cos[i,j]),
                         rho=rho,p=(1+np.sum(abs(sims)>=abs(rho)-1e-12))/(1+len(perm))))
        if seuil==10:
            sens = np.sign(L[np.argmax(abs(L[:,0])),0])
            for (pid,poste),u,v in zip(ids,sa[:,0],sb[:,0]):
                scores.append(dict(plid=pid,nom=data[pid,poste]['nom'],poste=poste,score17=sens*u,score18=sens*v))
            for retrait in [('vecteur',), ('reception',), ('vecteur','reception')]:
                keep = [i for i,c in enumerate(COLS) if c not in retrait]
                x,y = a[:,keep],b[:,keep]
                k = parallele(x)[0]
                if not k:
                    continue
                m,charges_x = af(x,k)
                # Retenir l'axe le plus proche de la définition initiale en saison 1.
                ref = L[keep,0]
                sim = ref@charges_x/(np.linalg.norm(ref)*np.linalg.norm(charges_x,axis=0))
                j = np.argmax(abs(sim))
                u,v = [rangs(m.transform((z-x.mean(0))/x.std(0)),postes)[:,j] for z in (x,y)]
                rho = u@v
                controle.append(dict(retrait='+'.join(retrait),k=k,accord=abs(sim[j]),rho=rho,
                                     p=(1+np.sum(abs(v[perm]@u)>=abs(rho)-1e-12))/(1+len(perm))))
        for k in (2,3,4):
            km = KMeans(n_clusters=k,random_state=63,n_init=40).fit(sa)
            u,v = km.labels_,km.predict(sb)
            classes.append(dict(seuil=seuil,k=k,silhouette=silhouette_score(sa,u),
                           meme_classe=np.mean(u==v),ari=adjusted_rand_score(u,v),
                           min17=np.bincount(u,minlength=k).min(),min18=np.bincount(v,minlength=k).min()))
    corriger(tests+controle)
    corriger(relations)
    out.mkdir(exist_ok=True,parents=True)
    for nom,table in [('dimensions',dimensions),('charges',charges),('stabilite',tests),
                      ('liens',relations),('classes',classes),('scores',scores),('controle',controle)]:
        if table:
            with (out/('af_reseau_'+nom+'.csv')).open('w',newline='') as f:
                ecrire(f,table)


if __name__ == '__main__':
    warnings.simplefilter('error',ConvergenceWarning)
    analyse(extraire(Path(sys.argv[1]),Path(sys.argv[2])),Path(sys.argv[3]))
