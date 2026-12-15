"""Choix du 9 en sortie de ruck, chronologie du score et interactions individuelles."""
from collections import Counter
import csv
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

from coordination import extraire, valide
from logistique import observations
from markov import intervalle
from relais import features

AXES = ('score', 'temps', 'adversaire', 'precedent')


def points(a):
    if a['action'] == '9':
        return 7 if a['ActionType'] == '209' else 5
    if a['action'] == '11' and a['Actionresult'] == '299':
        return {'295': 2, '296': 3, '297': 3}[a['ActionType']]
    return 0


def chronologie(actions, f):
    h, v = f['FxHTID'], f['FxATID']
    scores = {h: 0, v: 0}
    contextes = {}
    marques = []
    for a in actions:
        club = a['team_id']
        t = (int(a['period']), int(a['MatchTime']))
        if a['action'] == '23' and club in scores:
            adv = v if club == h else h
            marge = sum(p if c == club else -p for date, c, p in marques if date < t)
            contextes[a['FXID']+'-'+a['ID']] = (marge, adv, int(club == h))
        p = points(a)
        if p:
            scores[club] += p
            marques.append((t, club, p))
    ok = (scores[h], scores[v]) == (int(f['HTFTSC']), int(f['ATFTSC']))
    return contextes, ok


def complement(actions, i, j, effectif):
    r = extraire(actions, i, j, effectif)
    r['precedent'] = 'absent'
    for k in range(i-1, -1, -1):
        a = actions[k]
        if a['period'] != actions[i]['period']:
            break
        if (a['PLID'] == actions[j]['PLID'] and a['team_id'] == actions[i]['team_id']
                and a['action'] == '3' and a['ActionType'] != '151'
                and int(a['MatchTime']) < int(actions[i]['MatchTime'])):
            r['precedent'] = {'174': 'incomplete', '169': 'complete'}.get(a['ActionType'], 'autre')
            break
    return r


def lire(dossier):
    contextes = {}
    audit = Counter()
    for path in sorted(dossier.glob('*.xml')):
        r = ET.parse(path)
        ctx, ok = chronologie((a.attrib for a in r.iter('ActionRow')), r.find('.//FixData/Data').attrib)
        audit['valides' if ok else 'exclus'] += 1
        if ok:
            contextes.update(ctx)
    rows = []
    for r in observations(dossier, complement):
        if not valide(r) or r['id'] not in contextes:
            continue
        marge, adv, dom = contextes[r['id']]
        audit['ecarts_bruts'] += int(r['score'] != marge)
        audit['ecarts_orientes'] += int(r['score']*(2*dom-1) != marge)
        r.update(score=marge, adversaire=adv, domicile=dom)
        rows.append(r)
    print(audit, len(rows))
    return rows


def vecteur(r, niveau, axes=()):
    v = features(r, 1)
    v.update(club=r['club'], joueur=r['cle'], domicile=r['domicile'],
             porteur=r['porteur'], volume=str(min(3, len(r['passes']))))
    if niveau == 0:
        return v
    marge = np.clip(r['score'], -21, 21)/14
    fin = int(r['periode'] == 2 and r['t'] >= 3600)
    v.update(marge=marge, fin=fin, fin_marge=fin*marge, zone_marge=marge*(r['x'] <= 22),
             adversaire=r['adversaire'], precedent=r['precedent'])
    facteurs = dict(score=marge, temps=fin-.25, adversaire=r['adversaire'], precedent=r['precedent'])
    for prefixe, cle in [('club', r['club']), ('joueur', r['cle'])]:
        for axe, valeur in facteurs.items():
            if (prefixe == 'club' and niveau >= 2) or (prefixe == 'joueur' and axe in axes):
                nom = prefixe+'_'+axe+'_'+cle
                if isinstance(valeur, str):
                    v[nom+'_'+valeur] = .5
                else:
                    v[nom] = .5*valeur
    return v


def probabilites(train, test, niveau, axes=()):
    enc = DictVectorizer()
    x = enc.fit_transform(vecteur(r, niveau, axes) for r in train)
    m = LogisticRegression(C=.25, max_iter=3000, tol=1e-7).fit(x, [r['geste'] for r in train])
    if m.n_iter_.max() >= 3000:
        raise RuntimeError('Non convergence')
    p = m.predict_proba(enc.transform(vecteur(r, niveau, axes) for r in test))
    return p


def contraste(test, pied, fin, cle):
    # Moyenne des résidus en tête moins celle en retard, mêmes tirages pour les deux.
    pied = np.asarray(pied)
    groupe = np.unique([r[cle] for r in test], return_inverse=True)[1]
    tirages = np.random.default_rng(41).integers(groupe.max()+1, size=(10000, groupe.max()+1))
    differences = []
    for signe in (1, -1):
        masque = np.array([(r['periode']==2 and r['t']>=3600)==fin
                           and np.sign(r['score']) == signe for r in test])
        residu = np.array([r['geste']==2 for r in test])-pied
        n = np.bincount(groupe, weights=masque)
        d = np.bincount(groupe, weights=masque*residu)
        tailles = n[tirages].sum(axis=1)
        valeurs = d[tirages].sum(axis=1)
        differences.append(np.divide(valeurs, tailles, out=np.full_like(valeurs, np.nan), where=tailles>0))
        print(fin, cle, signe, pied[masque].mean(), residu[masque].mean())
    return np.nanquantile(differences[0]-differences[1], [.025, .975])


def main(dossier, dest):
    rows = lire(dossier)
    train = [r for r in rows if r['saison'] == 2017]
    connus = {r['cle'] for r in train}
    test = [r for r in rows if r['saison'] == 2018 and r['cle'] in connus]
    print(len(train), len(test), len({r['cle'] for r in test}), len({r['match'] for r in test}))
    dest.mkdir(exist_ok=True, parents=True)
    with (dest/'decisions_neuf.csv').open('w', newline='') as f:
        out = csv.writer(f, delimiter=';', lineterminator='\n')
        out.writerow('modele reference brier gain gain_pct match_inf match_sup joueur_inf joueur_sup'.split())
        scores = {}
        for nom, ref, niv, axes in [('base','base',0,()), ('commun','base',1,()), ('club','commun',2,()),
                                     ('individuel','club',2,AXES),
                                     *((k,'club',2,(k,)) for k in AXES)]:
            p = probabilites(train, test, niv, axes)
            if nom == 'base':
                pied = p[:, 2]
                for fin in (False, True):
                    for cle in ('match', 'cle'):
                        print(contraste(test, pied, fin, cle))
            scores[nom] = ((p-np.eye(3)[[r['geste'] for r in test]])**2).sum(axis=1)
            delta = scores[ref]-scores[nom]
            vals = [scores[nom].mean(), delta.mean(), 100*delta.mean()/scores[ref].mean(),
                    *intervalle(delta, [r['match'] for r in test]),
                    *intervalle(delta, [r['cle'] for r in test])]
            out.writerow([nom, ref, *np.round(vals, 9)])
    with (dest/'decisions_neuf_situations.csv').open('w', newline='') as f:
        out = csv.writer(f, delimiter=';', lineterminator='\n')
        out.writerow('periode score passe course pied taux_pied_attendu'.split())
        for fin in (False, True):
            for etat in (-1, 0, 1):
                c = Counter(r['geste'] for r in test if (r['periode']==2 and r['t']>=3600)==fin
                            and np.sign(r['score']) == etat)
                out.writerow(['fin' if fin else 'debut', etat, c[0], c[1], c[2],
                              round(np.mean([p for r, p in zip(test, pied)
                                             if (r['periode']==2 and r['t']>=3600)==fin
                                             and np.sign(r['score']) == etat]), 9)])
        print(Counter(r['precedent'] for r in test))


if __name__ == '__main__':
    main(*map(Path, sys.argv[1:]))
