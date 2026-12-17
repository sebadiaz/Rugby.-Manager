"""Carte SVG des transitions probables, chaque ligne somme à 100 % avant arrondi."""
import json
from pathlib import Path
import sys


def carte(flux):
    postes = ['Pilier gauche','Talonneur','Pilier droit','Deuxième ligne','Deuxième ligne',
              'Troisième ligne','Troisième ligne','Numéro 8','Demi de mêlée','Ouvreur',
              'Ailier gauche','Premier centre','Second centre','Ailier droit','Arrière']
    yield '<svg xmlns="http://www.w3.org/2000/svg" width="1090" height="830" viewBox="0 0 1090 830">'
    yield '<rect width="100%" height="100%" fill="#ffffff"/><g font-family="sans-serif" fill="#163146">'
    yield '<text x="24" y="42" font-size="26" font-weight="bold">Après la passe, quel poste intervient ?</text>'
    yield '<text x="24" y="74" font-size="17">2018–19 · Première période · Chaque ligne donne les pourcentages par passeur.</text>'
    yield '<text x="24" y="120" font-size="15">Passeur</text><text x="216" y="120" font-size="14">Passes</text>'
    for j in range(15):
        yield f'<text x="{299+j*52}" y="120" text-anchor="middle" font-weight="bold">{j+1}</text>'
    for i,ligne in enumerate(flux):
        y = 134+i*42
        n = sum(ligne)
        yield f'<text x="24" y="{y+25}" font-size="15">{i+1} · {postes[i]}</text>'
        yield f'<text x="260" y="{y+25}" text-anchor="end" font-size="15">{n}</text>'
        for j,k in enumerate(ligne):
            x = 274+j*52
            p = 100*k/n if n else 0
            couleur = ('#f2f6f7' if p<5 else '#cceae6' if p<10 else '#80cdc2'
                       if p<20 else '#197d7e' if p<30 else '#11405a')
            txt = '—' if i==j else ('&lt;1' if 0<p<1 else str(round(p)))
            encre = '#ffffff' if p>=20 else '#163146'
            yield f'<rect x="{x}" y="{y}" width="50" height="40" fill="{couleur}"/>'
            yield f'<text x="{x+25}" y="{y+25}" text-anchor="middle" font-size="15" fill="{encre}">{txt}</text>'
    yield '<text x="24" y="799" font-size="15">Colonnes = numéro du partenaire déduit de l’action suivante. Les teintes foncées indiquent les parts élevées.</text>'
    yield '</g></svg>'


if __name__=='__main__':
    flux = json.loads(Path(sys.argv[1]).read_text())['2018']['flux']
    print('\n'.join(carte(flux)))
