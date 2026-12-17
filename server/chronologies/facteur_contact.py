"""Contrôle d'un facteur commun aux quatre mesures de contact."""
import csv
from pathlib import Path
import sys
import numpy as np
from dynamique_spatiale import ecrire
from sem_roles import ajuster,indices
from facteurs_reseau import centrer, corriger

AXES = ['contact_m','multiple','manque','dominant']


def bilan(rows):
    groupes = {k:{} for k in AXES}
    for r in rows:
        if r['axe'] in groupes:
            groupes[r['axe']][r['plid'],r['poste']] = r
    ids = sorted(set.intersection(*(set(g) for g in groupes.values())))
    postes = np.array([k[1] for k in ids])
    tests = []
    for an in ('17','18'):
        x = np.array([[float(g[k]['ecart'+an]) for g in groupes.values()] for k in ids])
        s = np.corrcoef(centrer(x,postes).T)
        l,phi,sigma,k = ajuster(dict(contact=AXES),s)
        v = indices(s,sigma,len(ids)-len(set(postes)),k)
        couple = AXES[v.pop('a')]+' / '+AXES[v.pop('b')]
        charges = l[:,0]/np.sqrt(sigma.diagonal())
        charges *= np.sign(charges[0])
        tests.append(dict(an='20'+an,n=len(ids),**v,couple=couple,
                          min_variance=np.diag(sigma-l@phi@l.T).min(),**dict(zip(AXES,charges))))
    corriger(tests)
    return tests


if __name__ == '__main__':
    with Path(sys.argv[1]).open() as f:
        rows = list(csv.DictReader(f))
    with Path(sys.argv[2]).open('w',newline='') as f:
        ecrire(f,bilan(rows))
