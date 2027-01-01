"""Historique de deux phases au ruck et inversion latérale à la phase suivante."""
import csv
from datetime import datetime
import gzip
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.special import expit
from scipy.stats import t
from motifs import phase
from pls import holm
from profils import joueur, sortie
from reseau import chrono


def segment(rows, i, effectif):
    p = phase(rows, i)
    if not p:
        return
    a, b = rows[i], rows[p['fin']]
    if any(not (0 <= int(r['x_coord']) <= 100 and 0 <= int(r['y_coord']) <= 68)
           for r in (a, b)):
        return
    start, end = chrono(a), chrono(b)
    if start is None or end is None or end <= start:
        return
    carry = next(r for r in rows[i+1:p['fin']] if r['action'] == '1')
    p.update(dt=end-start, lateral=int(b['y_coord'])-int(a['y_coord']),
             porteur=joueur(carry, effectif))
    return p


def situations(rows, effectif):
    history = []
    for i, a in enumerate(rows):
        if a['action'] != '23' or a['period'] not in ('1', '2'):
            continue
        if history and history[-1]['fin'] != i:
            history.clear()
        future = segment(rows, i, effectif)
        if len(history) >= 2:
            u, v = history[-2:]
            y = int(a['y_coord'])
            dy = v['lateral']
            dt = u['dt'] + v['dt']
            gain = u['dx'] + v['dx']
            j = sortie(rows, i)
            yield dict(match=a['FXID'], action_id=a['ID'], equipe=a['team_id'],
                       periode=a['period'], seconde=chrono(a), x=int(a['x_coord']), y=y,
                       origine=rows[u['debut']]['ID'], intermediaire=rows[v['debut']]['ID'],
                       phases=len(history), gain_2=gain, gain_recent=v['dx'],
                       bloque=int(max(u['dx'], v['dx']) <= 0),
                       lateral_recent=dy, lateral_net=u['lateral']+dy,
                       lateral_cumule=u['dy']+v['dy'],
                       marge=(68-y if dy > 0 else y) if dy else None,
                       duree_2=dt, variation_duree=v['dt']-u['dt'],
                       progression_s=round(gain/dt, 5), passes_recent=v['code'],
                       meme_porteur=(int(u['porteur'] == v['porteur'])
                                     if u['porteur'] and v['porteur'] else None),
                       cible_sortie=rows[j]['action'] if j is not None else None,
                       cible_dy=future['lateral'] if future else None,
                       cible_ruck=rows[future['fin']]['ID'] if future else None)
        if future:
            history.append(future)


def lire(xml):
    vus = set()
    for path in sorted(xml.glob('*.xml')):
        r = ET.parse(path)
        date = datetime.strptime(r.find('.//FixData/Data').get('FxDate'), '%d/%m/%Y')
        saison = date.year - (date.month < 7)
        rows = [e.attrib for e in r.iter('ActionRow')]
        fx = rows[0]['FXID']
        if fx in vus or saison not in (2017, 2018):
            raise ValueError(path)
        vus.add(fx)
        effectif = {p.get('PLID'): p.attrib for p in r.iter('Player')}
        for row in situations(rows, effectif):
            yield dict(saison=saison, **row)


def inversion(r, seuil):
    a, b = r['lateral_recent'], r['cible_dy']
    if abs(a) >= seuil and b is not None:
        return int(abs(b) >= seuil and a*b < 0)


def ajuste(x, y, groupes):
    """Logit et covariance sandwich par match avec correction de petit échantillon."""
    n, k = x.shape
    _, idx = np.unique(groupes, return_inverse=True)
    g = idx.max()+1
    beta = np.zeros(k)
    for _ in range(60):
        p = expit(x @ beta)
        info = (x.T * (p*(1-p))) @ x
        delta = np.linalg.solve(info, x.T @ (y-p))
        beta += delta
        if np.max(np.abs(delta)) < 1e-10:
            break
    else:
        raise ArithmeticError('logit sans convergence')
    scores = np.zeros((g, k))
    np.add.at(scores, idx, x * (y-expit(x @ beta))[:, None])
    influence = scores @ np.linalg.inv(info)
    return beta, influence.T @ influence * g/(g-1)*(n-1)/(n-k), g


def analyse(rows, seuil):
    base = [r for r in rows if abs(r['lateral_recent']) >= seuil]
    obs = [r for r in base if r['cible_dy'] is not None]
    x = np.array([[1, r['bloque'], r['marge']/10, (r['marge']/10)**2,
                   abs(r['lateral_recent'])/10, r['x']/50, min(10, r['phases']),
                   r['seconde']/600, int(r['periode']=='2'),
                   r['duree_2']/5, r['variation_duree']/5] for r in obs])
    y = np.array([inversion(r, seuil) for r in obs])
    beta, cov, g = ajuste(x, y, [r['match'] for r in obs])
    res = dict(saison=rows[0]['saison'], seuil=seuil, matchs=g)
    for b in (0, 1):
        mask = x[:, 1] == b
        res['eligibles_'+str(b)] = sum(r['bloque']==b for r in base)
        res['observes_'+str(b)] = int(mask.sum())
        res['inversions_'+str(b)] = int(y[mask].sum())
        res['taux_'+str(b)] = y[mask].mean()
    contrastes = dict(blocage={1:1}, largeur_10m={4:1}, marge_10_vs_30={2:-2, 3:-8},
                      duree_5s={9:1}, ralentissement_5s={10:1})
    for nom, poids in contrastes.items():
        c = np.array([poids.get(i, 0) for i in range(len(beta))])
        effet = c @ beta
        se = np.sqrt(c @ cov @ c)
        d = t.ppf(.975, g-1)*se
        yield dict(**res, terme=nom, OR=np.exp(effet), bas=np.exp(effet-d),
                   haut=np.exp(effet+d), p=2*t.sf(abs(effet/se), g-1))


def ecrire(f, rows):
    w = csv.DictWriter(f, fieldnames=rows[0], lineterminator="\n")
    w.writeheader()
    w.writerows(rows)


def main(xml, out):
    out.mkdir(exist_ok=True, parents=True)
    rows = list(lire(xml))
    with gzip.open(out/'dynamique_rucks.csv.gz', 'wt') as f:
        ecrire(f, rows)
    bilan = []
    for an in (2017, 2018):
        jeu = [r for r in rows if r['saison']==an]
        print(an, len(jeu), len(set(r['match'] for r in jeu)))
        tests = [v for seuil in (5, 3, 10) for v in analyse(jeu, seuil)]
        for v, q in zip(tests, holm([v['p'] for v in tests])):
            bilan.append(dict(v, p_holm=q))
    with (out/'dynamique_bilan.csv').open('w', newline='') as f:
        ecrire(f, bilan)
    exemples = [next(r for r in jeu if r['bloque']==b and inversion(r, 5)==inv
                     and abs(r['cible_dy'])>=5) for b in (0, 1) for inv in (0, 1)]
    (out/'dynamique_exemples.json').write_text(json.dumps(exemples, indent=2)+'\n')


if __name__ == '__main__':
    main(*map(Path, sys.argv[1:]))
