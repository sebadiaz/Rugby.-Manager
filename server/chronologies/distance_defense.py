"""Comparer les retours du même plaqueur à distance et délai voisins."""
from collections import Counter, defaultdict
from pathlib import Path
import sys

import numpy as np
from scipy.optimize import linear_sum_assignment

from duels import lire
from dynamique_spatiale import ecrire
from pls import holm
from prediction_inversion import comparer
from retour_defense import fenetres


def apparier(rows, metres, secondes, meme_match=False):
    """Nombre maximal de paires, puis coût normalisé minimal, sans remise."""
    groupes = defaultdict(lambda: [[], []])
    for r in rows:
        cle = (r['an'], r['joueur'], r['meme_possession'], r['match'] if meme_match else None)
        groupes[cle][r['manque']].append(r)
    for complets, manques in groupes.values():
        if not complets or not manques:
            continue
        def ecarts(k):
            a = np.array([r[k] for r in manques])
            b = np.array([r[k] for r in complets])
            return np.abs(a[:,None]-b)
        d, t = ecarts('distance'), ecarts('delai')
        possible = (d<=metres) & (t<=secondes)
        cout = np.where(possible, d/metres+t/secondes, 2*min(d.shape)+1)
        for i,j in zip(*linear_sum_assignment(cout)):
            if possible[i,j]:
                yield manques[i], complets[j]


def bilan(rows):
    tests = []
    for an in (2017,2018):
        jeu = [r for r in rows if r['an']==an]
        for m,s,local in [(5,3,False),(2,2,False),(10,5,False),(5,3,True)]:
            paires = list(apparier(jeu,m,s,local))
            joueurs = defaultdict(list)
            for a,b in paires:
                joueurs[a['joueur']].append([a['immediat'], b['immediat']])
            taux = np.array([np.mean(v,axis=0) for v in joueurs.values()])
            def ecart(k):
                return np.mean([abs(a[k]-b[k]) for a,b in paires])
            diff = taux[:,0]-taux[:,1]
            stats = comparer(diff) if len(diff)>1 and diff.std()>0 else dict(
                delta=diff.mean(),bas='',haut='',p='')
            tests.append(dict(an=an,metres=m,secondes=s,meme_match=int(local),
                              manques=sum(r['manque'] for r in jeu),paires=len(paires),
                              joueurs=len(taux),ecart_m=ecart('distance'),ecart_s=ecart('delai'),
                              apres_manque=taux[:,0].mean(),apres_complet=taux[:,1].mean(),**stats))
    for r,q in zip(tests,holm([1 if r['p']=='' else r['p'] for r in tests])):
        r['p_holm'] = q if r['p']!='' else ''
    return tests


def zones(rows):
    for an in (2017,2018):
        for rapide in (0,1):
            for manque in (0,1):
                jeu = [r for r in rows if r['an']==an and r['rapide']==rapide and r['manque']==manque]
                for lo,hi in [(0,5),(5,15),(15,np.inf)]:
                    groupe = [r for r in jeu if lo<=r['distance']<hi]
                    yield dict(an=an,rapide=rapide,manque=manque,min_m=lo,
                               max_exclu_m=hi if np.isfinite(hi) else '',
                               n=len(groupe),retours=sum(r['immediat'] for r in groupe))


def exporter(rows,out):
    out.mkdir(exist_ok=True,parents=True)
    for nom,table in [('distance_defense',bilan(rows)),('distance_zones',list(zones(rows)))]:
        with (out/(nom+'.csv')).open('w',newline='') as f:
            ecrire(f,table)


if __name__ == '__main__':
    exporter(list(fenetres(lire(Path(sys.argv[1]),Counter()))),Path(sys.argv[2]))
