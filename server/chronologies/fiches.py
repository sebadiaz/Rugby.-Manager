"""Estimations historiques par PLID, poste et saison, pour le laboratoire."""
from collections import defaultdict
import csv
import json
from pathlib import Path
import sys

import numpy as np
from scipy.special import expit, softmax
from scipy.stats import beta

from facteurs import COMMUNS, contexte
from latentes import lignes

GESTES = COMMUNS + ['box','occupation','rasant']
RUCK = ['9_passe','9_course','9_pied']


def mesure(n, compte, contexte_moyen, moyenne, bas, haut):
    return [int(n),int(compte),*(round(float(x)*10000) for x in (contexte_moyen,moyenne,bas,haut))]


def estimer(eta, compte, sigma):
    # Intercept individuel sur l'échelle logit, a priori gaussien.
    u = np.linspace(-8,8,801)
    z = np.asarray(eta)[:,None]+sigma*u
    poids = softmax(compte*sigma*u-np.logaddexp(0,z).sum(0)-.5*u*u)
    taux = expit(z).mean(0)
    bornes = taux[np.searchsorted(np.cumsum(poids),[.025,.975])]
    return mesure(len(eta),compte,expit(eta).mean(),taux@poids,*bornes)


def distribution(compteurs, autres, force=30):
    ref = (np.array(autres)+.5)/(sum(autres)+1.5)
    alpha = np.array(compteurs)+force*ref
    return [mesure(sum(compteurs),k,p,a/alpha.sum(),*beta.ppf([.025,.975],a,alpha.sum()-a))
            for k,p,a in zip(compteurs,ref,alpha)]


def cle(r):
    return r[2]+'-'+r[4]['poste']


def calcul(dossier):
    groupes = defaultdict(list)
    for nom,r in lignes(dossier):
        groupes[nom].append(r)
    with Path(__file__).with_name('resultats-facteurs').joinpath('bayes.csv').open() as f:
        sigma = {r['indicateur']:float(r['sigma50']) for r in csv.DictReader(f,delimiter=';')}
    fiches = {an:defaultdict(lambda:[None]*len(GESTES+RUCK)) for an in (2017,2018)}
    for j,nom in enumerate(GESTES):
        saisons = [[r for r in groupes[nom] if r[0]==an] for an in fiches]
        for an,rows,logits in zip(fiches,saisons,contexte(*saisons)):
            index = defaultdict(list)
            for i,r in enumerate(rows):
                index[cle(r)].append(i)
            for k,ix in index.items():
                fiches[an][k][j] = estimer(logits[ix],sum(rows[i][5] for i in ix),sigma[nom])
    rucks = defaultdict(lambda:np.zeros(3,dtype=int))
    for course,pied in zip(groupes['9_course'],groupes['9_pied'],strict=True):
        if course[:5]!=pied[:5] or course[5]+pied[5]>1:
            raise ValueError('Sorties du 9 incompatibles')
        rucks[course[0],cle(course)][course[5]+2*pied[5]] += 1
    for an in fiches:
        total = sum(v for (s,k),v in rucks.items() if s==an)
        for (s,k),v in rucks.items():
            if s==an:
                fiches[an][k][len(GESTES):] = distribution(v,total-v)
    return fiches


def main(xml,dest):
    dest.mkdir(exist_ok=True,parents=True)
    for an,donnees in calcul(xml).items():
        obj = dict(gestes=GESTES+RUCK,profils=dict(sorted(donnees.items())))
        texte = json.dumps(obj,separators=(',',':')).replace('],"','],\n"')
        (dest/f'estimations-{an}.js').write_text(f'window.saison{an} = '+texte+';\n')
        print(an,len(donnees),len(texte))


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
