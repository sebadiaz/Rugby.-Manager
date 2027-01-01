"""Deux passes successives du même 9 après deux rucks gagnés consécutifs."""
import csv
from datetime import datetime
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from coordination import phase as meme_phase
from decisions_neuf import chronologie
from motifs import phase, sortie
from profils import joueur
from valeur import issue, cible


def relais(actions, i, effectif):
    j = sortie(actions, i)
    if j is None or j+1 >= len(actions):
        return None
    r, a, b = actions[i], actions[j], actions[j+1]
    neuf = joueur(a, effectif)
    suivant = joueur(b, effectif)
    if not (neuf and neuf.endswith('-9') and suivant and 1 <= int(suivant.split('-')[1]) <= 15
            and a['action'] == '3' and a['ActionType'] == '169'
            and b['action'] in ('1','3','4') and a['PLID'] != b['PLID']
            and a['team_id'] == b['team_id'] and meme_phase(a, b)
            and int(a['PlayNum']) == int(r['PlayNum'])+1
            and int(r['MatchTime']) <= int(a['MatchTime']) <= int(b['MatchTime'])):
        return None
    return j, neuf, suivant


def paires(actions, effectif, ctx):
    for i, a in enumerate(actions):
        if a['action'] != '23' or a['period'] not in ('1','2'):
            continue
        premier = relais(actions, i, effectif)
        if not premier:
            continue
        p = phase(actions, i)
        if not p:
            continue
        k = p['fin']
        second = relais(actions, k, effectif)
        if not second or premier[1] != second[1]:
            continue
        b = actions[k]
        if int(actions[premier[0]+1]['MatchTime']) > int(b['MatchTime']):
            continue
        j, neuf, suivant = second
        r = issue(actions, k, j, effectif)
        x, y = int(b['x_coord']), int(b['y_coord'])
        if r['tardif'] or not (0 <= p['x'] <= 100 and 0 <= x <= 100 and 0 <= y <= 68):
            continue
        ident = b['FXID']+'-'+b['ID']
        marge, adv, dom = ctx[ident]
        poste = premier[2].split('-')[1]
        yield dict(match=b['FXID'], avant=p['id'], id=ident, neuf=neuf, premier=premier[2],
                   suivant=suivant, poste=poste, changement=int(premier[2] != suivant),
                   gain=p['dx'], x=x, bord=min(y,68-y), temps=int(b['MatchTime']),
                   club=b['team_id'], adversaire=adv, domicile=dom, score=marge,
                   rang=int(b['PlayNum']), passes=p['code'], objectif=cible(r,3),
                   pied=int(r['fin']=='pied'), continuite=int(r['fin'] in ('ruck','essai')), fin=r['fin'], metres=r['gain'])


def lire(dossier):
    vus = set()
    rows = []
    for path in sorted(dossier.glob('*.xml')):
        xml = ET.parse(path)
        f = xml.find('.//FixData/Data').attrib
        d = datetime.strptime(f['FxDate'], '%d/%m/%Y')
        saison = d.year - (d.month < 7)
        actions = [e.attrib for e in xml.iter('ActionRow')]
        fx = actions[0]['FXID']
        if fx in vus or saison not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        ctx, ok = chronologie(actions, f)
        if ok:
            effectif = {e.get('PLID'):e.attrib for e in xml.iter('Player')}
            rows.extend(dict(r, saison=saison) for r in paires(actions, effectif, ctx))
    return rows


def variables(r, resultat):
    v = {k:r[k] for k in ('neuf','poste','club','adversaire','domicile')}
    v.update(x=r['x']/50, zone=str(r['x']//10), bord=r['bord']/34, temps=r['temps']/8000,
             score=np.clip(r['score'],-21,21)/7, rang=str(min(r['rang'],5)), passes=str(r['passes']))
    if resultat:
        v.update(gain=np.clip(r['gain'],-10,10)/5, bloque=int(r['gain'] <= 0))
    return v


def predire(train, test, nom):
    enc = DictVectorizer()
    resultat = nom != 'changement'
    x = enc.fit_transform(variables(r,resultat) for r in train)
    model = LogisticRegression(C=.25, max_iter=1500).fit(x, [r[nom] for r in train])
    if model.n_iter_.max() >= 1500:
        raise RuntimeError('Non convergence')
    return model.predict_proba(enc.transform(variables(r,resultat) for r in test))[:,1]


def comparer(rows, nom):
    g = np.array([r['gain'] <= 0 if nom == 'changement' else bool(r['changement']) for r in rows])
    y = np.array([r[nom] for r in rows])
    residu = y-np.array([r['p_'+nom] for r in rows])
    ids, ix = np.unique([r['match'] for r in rows], return_inverse=True)
    tirages = np.random.default_rng(42).integers(len(ids),size=(10000,len(ids)))
    stats, boot = [], []
    for masque in (g, ~g):
        stats.extend([int(masque.sum()), int(y[masque].sum())])
        n = np.bincount(ix, weights=masque)[tirages].sum(1)
        s = np.bincount(ix, weights=residu*masque)[tirages].sum(1)
        boot.append(np.divide(s,n,out=np.full_like(s,np.nan),where=n>0))
    if min(stats[0], stats[2]) < 10:
        return [*stats, '', '', '', '']
    delta = residu[g].mean()-residu[~g].mean()
    return [*stats, *np.round(100*np.array([y[g].mean()-y[~g].mean(), delta,
                                             *np.nanquantile(boot[0]-boot[1],[.025,.975])]), 4)]


def main(dossier, dest):
    rows = lire(dossier)
    train = [r for r in rows if r['saison']==2017]
    test = [r for r in rows if r['saison']==2018]
    print(len(train), len(test), len({r['match'] for r in test}), len({r['neuf'] for r in test}))
    for nom in ('changement','objectif','continuite','pied'):
        for r, p in zip(test, predire(train,test,nom)):
            r['p_'+nom] = float(p)
    sans = [r for r in test if not r['pied']]
    for r, p in zip(sans, predire([t for t in train if not t['pied']],sans,'continuite')):
        r['sans_pied'] = r['continuite']
        r['p_sans_pied'] = float(p)
    dest.mkdir(exist_ok=True, parents=True)
    with (dest/'revision_relais.csv').open('w', newline='') as f:
        out = csv.writer(f, delimiter=';', lineterminator='\n')
        out.writerow('premier cible n_a succes_a n_b succes_b brut_pp ajuste_pp inf_pp sup_pp'.split())
        for poste in ('tous','8','10'):
            groupe = [r for r in test if poste=='tous' or r['poste']==poste]
            for nom in ('changement','objectif','continuite','pied'):
                selection = [r for r in groupe if nom=='changement' or r['gain']<=0]
                out.writerow([poste, nom, *comparer(selection,nom)])
                if nom == 'continuite':
                    sans = [r for r in selection if not r['pied']]
                    out.writerow([poste, 'continuite_sans_pied', *comparer(sans,'sans_pied')])
    with (dest/'revision_transitions.csv').open('w', newline='') as f:
        out = csv.writer(f, delimiter=';', lineterminator='\n')
        out.writerow('premier suivant n objectif continuite pied'.split())
        for a in ('8','10'):
            for b in ('8','10','autre'):
                subset = [r for r in test if r['poste']==a and r['gain']<=0 and
                          (r['suivant'].split('-')[1] if r['suivant'].split('-')[1] in ('8','10')
                           else 'autre') == b]
                out.writerow([a,b,len(subset),*(sum(r[k] for r in subset)
                                               for k in ('objectif','continuite','pied'))])
    exemples = []
    for a,b in [('8','10'), ('10','8'), ('10','10'), ('8','8')]:
        for resultat in (0,1):
            candidats = [r for r in test if r['poste']==a and r['suivant'].endswith('-'+b)
                          and r['gain']<=0 and r['objectif']==resultat
                          and (a!=b or not r['changement'])]
            if candidats:
                exemples.append({k:v for k,v in candidats[0].items() if not k.startswith('p_')})
    (dest/'revision_relais.json').write_text(json.dumps(exemples,indent=2)+'\n')


if __name__ == '__main__':
    main(*map(Path,sys.argv[1:]))
