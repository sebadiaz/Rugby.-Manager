"""Le 9 revient-il vers son partenaire après une erreur codée sur le geste suivant ?"""
from collections import Counter, defaultdict
from markov import intervalle
import csv
from datetime import datetime
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from reseau import chrono, extraire


def geste(a):
    if a['action'] == '1':
        return 'course', int(a['Actionresult']=='119')
    if a['action'] == '3' and a['ActionType'] in ('169','174'):
        return 'passe', int(a['ActionType']=='174')
    return None


def episodes(passes, horizon=300):
    # La liste contient aussi les passes dont la suite rend l'ancrage impossible.
    for i, a in enumerate(passes):
        if not a['geste']:
            continue
        typ, erreur = a['geste']
        for rang in (1, 3):
            suite = passes[i+1:i+1+rang]
            if (len(suite) < rang or suite[0]['t'] <= a['fin']
                    or suite[-1]['t']-a['fin'] > horizon
                    or any(x['t'] <= x['fin_avant'] for x in suite)):
                continue
            b = suite[0]
            dest = a['dest']
            yield dict(match=a['match'], an=a['an'], rang=rang, type=typ, erreur=erreur,
                       retour=int(any(x['dest']==dest for x in suite)),
                       neuf=a['ids'][8], partenaire=a['ids'][dest], poste=str(dest+1),
                       club=a['contexte']['club'], zone=b['contexte']['zone'],
                       bord=b['contexte']['bande'], phase=b['contexte']['rang'],
                       delai=b['t']-a['fin'], rupture=int(a['sequence']!=b['sequence']),
                       id=a['id'], suite=[x['id'] for x in suite])


def lire(dossier):
    vus = set()
    rows = []
    audit = Counter()
    for path in sorted(dossier.glob('*.xml')):
        xml = ET.parse(path)
        date = datetime.strptime(xml.find('.//FixData/Data').get('FxDate'), '%d/%m/%Y')
        saison = date.year - (date.month < 7)
        actions = [e.attrib for e in xml.iter('ActionRow')]
        fx = actions[0]['FXID']
        if fx in vus or saison not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        joueurs = [p.attrib for p in xml.iter('Player')]
        for club in sorted({p['Club'] for p in joueurs}):
            effectif = [p for p in joueurs if p['Club']==club]
            passes = []
            for r in extraire(actions,club,effectif,Counter()):
                if r['src'] != 8:
                    continue
                a, b = actions[r['index']], actions[r['index']+1]
                passes.append(dict(r, an=saison, match=fx, id=fx+'-'+a['ID'],
                                   sequence=(a['SetNum'],a['sequence_id']), geste=geste(b),
                                   fin=chrono(b), fin_avant=passes[-1]['fin'] if passes else -1))
                if saison==2018:
                    audit[geste(b)] += 1
            rows.extend(episodes(passes))
    print(audit)
    return rows


def variables(r):
    v = {k:r[k] for k in ('neuf','partenaire','poste','club','zone','bord','phase','type','rupture')}
    v.update(duo=r['neuf']+'-'+r['partenaire'], delai=str(min(4,r['delai']//30)),
             poste_zone=r['poste']+'-'+r['zone'], poste_type=r['poste']+'-'+r['type'])
    return v


def ajuster(train, test):
    enc = DictVectorizer()
    x = enc.fit_transform(variables(r) for r in train)
    model = LogisticRegression(C=.25, max_iter=1000).fit(x,[r['retour'] for r in train])
    if model.n_iter_.max() >= 1000:
        raise RuntimeError('Non convergence')
    for r, p in zip(test,model.predict_proba(enc.transform(variables(r) for r in test))[:,1]):
        r['attendu'] = float(p)


def bilan(rows, cle):
    ids, ix = np.unique([r[cle] for r in rows],return_inverse=True)
    tirages = np.random.default_rng(43).integers(len(ids),size=(10000,len(ids)))
    y = np.array([r['retour'] for r in rows])
    err = np.array([bool(r['erreur']) for r in rows])
    residu = y-np.array([r['attendu'] for r in rows])
    stats, boot = [], []
    for masque in (err, ~err):
        stats.extend([int(masque.sum()), int(y[masque].sum())])
        n = np.bincount(ix, weights=masque)[tirages].sum(1)
        s = np.bincount(ix, weights=residu*masque)[tirages].sum(1)
        boot.append(np.divide(s,n,out=np.full_like(s,np.nan),where=n>0))
    delta = residu[err].mean()-residu[~err].mean()
    return [*stats, *np.round(100*np.array([y[err].mean()-y[~err].mean(), delta,
                                             *np.nanquantile(boot[0]-boot[1],[.025,.975])]), 4)]


def apparier(rows):
    # Chaque erreur reçoit le même poids, ses témoins se partagent ce poids.
    temoins = defaultdict(list)
    def cle(r):
        return r['match'], r['neuf'], r['partenaire'], r['type']
    for r in rows:
        if not r['erreur']:
            temoins[cle(r)].append(r['retour'])
    return [(r['match'], r['retour'], np.mean(temoins[cle(r)]))
            for r in rows if r['erreur'] and temoins[cle(r)]]


def controles(rows, dest):
    # Recalcul de la première passe sur le même échantillon que les trois.
    complets = {r['id'] for r in rows if r['rang']==3}
    rows = rows+[dict(r,rang='1_sur_3') for r in rows if r['rang']==1 and r['id'] in complets]
    with (dest/'confiance_duos.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('saison horizon geste erreurs_appariees matchs retour_pct temoin_pct ecart_pp match_inf match_sup'.split())
        for an in (2017,2018):
            for rang in (1,'1_sur_3',3):
                for typ in ('tous','course','passe'):
                    g = [r for r in rows if r['an']==an and r['rang']==rang
                         and (typ=='tous' or r['type']==typ)]
                    matchs, y, ref = zip(*apparier(g))
                    delta = np.subtract(y,ref)
                    valeurs = [np.mean(y),np.mean(ref),delta.mean(),*intervalle(delta,matchs)]
                    chiffres = list(np.round(100*np.array(valeurs),4))
                    if len(matchs)<10:
                        chiffres[-2:] = ['', '']
                    out.writerow([an,rang,typ,len(y),len(set(matchs)),*chiffres])


def main(dossier,dest):
    rows = lire(dossier)
    dest.mkdir(exist_ok=True,parents=True)
    controles(rows,dest)
    exemples = []
    with (dest/'confiance.csv').open('w',newline='') as f:
        out = csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow('horizon geste erreurs retours_erreur temoins retours_temoin brut_pp ajuste_pp match_inf match_sup neuf_inf neuf_sup'.split())
        for rang in (1,3):
            train, test = [[r for r in rows if r['an']==an and r['rang']==rang] for an in (2017,2018)]
            print(rang,len(train),len(test),len({r['neuf'] for r in test}),len({r['match'] for r in test}))
            ajuster(train,test)
            for typ in ('tous','course','passe'):
                g = [r for r in test if typ=='tous' or r['type']==typ]
                out.writerow([rang,typ,*bilan(g,'match'),*bilan(g,'neuf')[-2:]])
                if typ!='tous':
                    for y in (0,1):
                        cas = [r for r in g if r['erreur'] and r['retour']==y]
                        if cas:
                            exemples.append(cas[0])
    (dest/'confiance.json').write_text(json.dumps(exemples,indent=2)+'\n')


if __name__ == '__main__':
    main(*map(Path,sys.argv[1:]))
