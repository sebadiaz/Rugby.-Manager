"""Retour du plaqueur dans les trois prochains duels observés de son équipe."""
from collections import Counter, defaultdict
from pathlib import Path
import sys

import numpy as np
from duels import lire
from dynamique import secondes
from dynamique_spatiale import ecrire
from pls import holm
from prediction_inversion import comparer


def distance(a,b):
    if all(k in r for r in (a,b) for k in ("x","y")):
        return float(np.hypot(a["x"]-b["x"],a["y"]-b["y"]))


def fenetres(rows, horizon=300):
    groupes = defaultdict(list)
    for r in rows:
        v = r['contexte']
        temps = [secondes(r[k]) for k in ('chrono_c','chrono_d')]
        if r['resultat'] in ('153','161') and None not in temps:
            groupes[r['match'],v['periode'],v['defense']].append(
                dict(r, debut=min(temps), fin=max(temps)))
    for groupe in groupes.values():
        effectifs = Counter(r['phase'] for r in groupe)
        ordre = sorted((r for r in groupe if effectifs[r['phase']]==1),
                       key=lambda r:r['debut'])
        for i in range(len(ordre)-3):
            a, *suite = ordre[i:i+4]
            if suite[-1]['fin']-a['fin'] > horizon:
                continue
            if any(u['fin']>=v['debut'] for u,v in zip([a]+suite,suite)):
                continue
            retour = next((j for j,b in enumerate(suite,1)
                           if b['plaqueur']==a['plaqueur']),None)
            yield dict(an=a['an'], match=a['match'], joueur=a['plaqueur'],
                       poste=a['contexte'].get('poste_d'), club=a['contexte']['defense'],
                       delai=suite[0]['debut']-a['fin'],
                       distance=distance(a,suite[0]),
                       manque=int(a['resultat']=='161'), immediat=int(retour==1),
                       meme_possession=int(suite[0]['phase'][:2]==a['phase'][:2]),
                       rapide=int(suite[0]['debut']-a['fin']<=15),
                       retour=int(retour is not None),
                       complet=int(suite[retour-1]['resultat']=='153') if retour else None)


def contrastes(rows, cible, meme_match=False):
    """Chaque défenseur comparable pèse autant, y compris dans la sensibilité."""
    paires = defaultdict(lambda: [[],[]])
    for r in rows:
        if r[cible] is not None:
            cle = r['joueur'], r['match'] if meme_match else None
            paires[cle][r['manque']].append(r[cible])
    joueurs = defaultdict(list)
    for (pid,_),(a,b) in paires.items():
        if a and b:
            joueurs[pid].append([np.mean(a),np.mean(b)])
    return np.array([np.mean(v,axis=0) for v in joueurs.values()])


def bilan(rows):
    tests = []
    for an in (2017,2018):
        jeu = [r for r in rows if r['an']==an]
        for cible in ('immediat','retour','complet'):
            brut = [[r[cible] for r in jeu if r['manque']==k and r[cible] is not None]
                    for k in (0,1)]
            for restreint in (False,True):
                taux = contrastes(jeu,cible,restreint)
                tests.append(dict(an=an,cible=cible,meme_match=int(restreint),
                    matchs_source=len(set(r['match'] for r in jeu)),
                    brut_n0=len(brut[0]),brut_y0=sum(brut[0]),
                    brut_n1=len(brut[1]),brut_y1=sum(brut[1]),
                    joueurs=len(taux),apres_complet=taux[:,0].mean(),
                    apres_manque=taux[:,1].mean(),**comparer(taux[:,1]-taux[:,0])))
    for r,q in zip(tests,holm([r['p'] for r in tests])):
        r['p_holm'] = q
    return tests


def decomposition(rows):
    for an in (2017,2018):
        for k in ('meme_possession','rapide'):
            for manque in (0,1):
                jeu = [r for r in rows if r['an']==an and r['manque']==manque]
                for modalite in (0,1):
                    groupe = [r for r in jeu if r[k]==modalite]
                    yield dict(an=an, axe=k, manque=manque, modalite=modalite,
                               total=len(jeu), occasions=len(groupe),
                               immediats=sum(r['immediat'] for r in groupe))


if __name__ == '__main__':
    rows = list(fenetres(lire(Path(sys.argv[1]),Counter())))
    out = Path(sys.argv[2])
    out.mkdir(exist_ok=True, parents=True)
    with (out/'retour_detail.csv').open('w',newline='') as f:
        ecrire(f,list(decomposition(rows)))
    with (out/'retour_defense.csv').open('w',newline='') as f:
        ecrire(f,bilan(rows))
