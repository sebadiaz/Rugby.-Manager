"""Réceptions probables après changement de possession, conditionnelles aux passes."""
from collections import Counter, defaultdict
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.stats import t
from confiance import geste
from dynamique_spatiale import ecrire
from memoire_passes import reference, variables, modele
from pls import holm
from reseau import chrono, lire


def previsions(xml):
    suite,p,ref = reference(list(lire(xml,Counter(),{})))
    train = np.array([r['an']==2017 for r in suite])
    beta,_ = modele(p,variables(suite,p),np.array([r['dest'] for r in suite]),train)
    test = [r for r in suite if r['an']==2018]
    q = ref[~train]*np.exp(variables(test,ref[~train])@beta)
    return test, q/q.sum(axis=1,keepdims=True)


def occasions(actions, passes):
    precedent = {}
    for i,a in enumerate(actions):
        if a['period']!='1':
            continue
        if i in passes:
            r,p = passes[i]
            for j,pid in enumerate(r['ids']):
                if j==r['src']:
                    continue
                b = precedent.get((a['team_id'],pid))
                if b is None or b['SetNum']==a['SetNum'] and b['sequence_id']==a['sequence_id']:
                    continue
                code = geste(b)
                if not code or chrono(b) is None:
                    continue
                dt = r['t']-chrono(b)
                if not 0<dt<=300:
                    continue
                axes = [code]
                if b['action']=='1' and b['qualifier3'] in ('109','110','111'):
                    axes.append(('gain',int(b['qualifier3']=='109')))
                for axe, valeur in axes:
                    yield (r['match'],r['src']==8,axe,dt<=120,valeur,int(r['dest']==j),p[j])
        if a['action'] in ('1','3','4'):
            precedent[a['team_id'],a['PLID']] = a


def lire_occasions(xml, test, q):
    index = defaultdict(dict)
    for r,p in zip(test,q,strict=True):
        index[r['match']][r['index']] = r,p
    for fichier in sorted(xml.glob('*.xml')):
        root = ET.parse(fichier)
        fx = root.find('.//ActionRow').get('FXID')
        if fx in index:
            yield from occasions([e.attrib for e in root.iter('ActionRow')],index.pop(fx))
    if index:
        raise ValueError('Match absent')


def contraste(rows):
    # Somme des influences par match pour les deux moyennes de résidus.
    fx,inv = np.unique([r[0] for r in rows],return_inverse=True)
    y = np.array([r[5] for r in rows])
    p = np.array([r[6] for r in rows])
    g = np.array([r[4] for r in rows])
    influences = np.zeros(len(fx))
    bilan = dict(matchs=len(fx))
    delta = 0.
    for k in (0,1):
        mask = g==k
        n = int(mask.sum())
        residu = (y-p)[mask]
        signe = 2*k-1
        delta += signe*residu.mean()
        np.add.at(influences,inv[mask],signe*(residu-residu.mean())/n)
        bilan.update({'n'+str(k):n,'receptions'+str(k):int(y[mask].sum()),
                      'prevues'+str(k):p[mask].sum(),
                      'matchs'+str(k):len(np.unique(inv[mask]))})
    df = len(fx)-1
    se = np.linalg.norm(influences)*np.sqrt(len(fx)/df)
    marge = t.ppf(.975,df)*se
    return dict(**bilan,delta=delta,bas=delta-marge,haut=delta+marge,
                p=2*t.sf(abs(delta)/se,df) if se else float(delta==0))


def bilan(rows):
    tests = []
    for axe in ('course','passe','gain'):
        for neuf in (False,True):
            for court in (True,False):
                groupe = [r for r in rows if r[2]==axe and r[3]==court and (not neuf or r[1])]
                tests.append(dict(axe=axe,passeur='9' if neuf else 'tous',
                                  secondes='1-120' if court else '121-300',**contraste(groupe)))
    for r,q in zip(tests,holm([r['p'] for r in tests])):
        r['p_holm'] = q
    return tests


if __name__ == '__main__':
    xml = Path(sys.argv[1])
    rows = list(lire_occasions(xml,*previsions(xml)))
    with open(sys.argv[2],'w',newline='') as f:
        ecrire(f,bilan(rows))
