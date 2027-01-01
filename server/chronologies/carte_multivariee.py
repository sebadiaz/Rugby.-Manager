"""Matrice intersaison des neuf comportements, à partir de croises_liens.csv."""
import csv
from pathlib import Path
import sys

from facteurs import COMMUNS

LABELS = ['Gain de ligne','Passe après contact','Soutien','Pick and go','Erreur en course',
          'Passe incomplète','Assistance au plaquage','Plaquage dominant','Couverture']


def carte(source):
    with source.open() as f:
        valeurs = {(r['source'],r['cible']):float(r['rho']) for r in csv.DictReader(f,delimiter=';')
                   if r['variables']=='9' and r['seuil']=='20'}
    print('''<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="814" viewBox="0 0 1040 814">
<title>Corrélations de Spearman entre les gestes des mêmes 131 joueurs sur deux saisons</title>
<rect width="1040" height="814" fill="#f7faf9"/>
<g font-family="DejaVu Sans, sans-serif" fill="#123545">
<text x="34" y="40" font-weight="bold" font-size="15" letter-spacing="2">RUGBY MANAGER  /  131 JOUEURS  /  242 MATCHS</text>
<text x="32" y="87" font-size="32" font-weight="bold">Quels gestes se répètent d’une saison à l’autre ?</text>
<text x="34" y="122" font-size="18">Chaque ligne de 2017–18 se lit face aux neuf indicateurs de 2018–19.</text>
<text x="34" y="173" font-size="16" font-weight="bold">2017–18</text>
<text x="312" y="173" font-size="16" font-weight="bold">2018–19 · mêmes numéros qu’à gauche</text>''')
    for j in range(9):
        print(f'<text x="{349+77*j}" y="209" text-anchor="middle" font-size="18" font-weight="bold">{j+1}</text>')
    for i,nom in enumerate(COMMUNS):
        y = 222+i*53
        print(f'<text x="34" y="{y+31}" font-size="17" font-weight="bold">{i+1}</text>')
        print(f'<text x="62" y="{y+31}" font-size="17">{LABELS[i]}</text>')
        for j,cible in enumerate(COMMUNS):
            x = 312+j*77
            v = valeurs[nom,cible]
            couleur = (0,99,93) if v>=0 else (176,65,21)
            ratio = min(1,abs(v)*2)
            fond = '#'+''.join(f'{round(243*(1-ratio)+c*ratio):02x}' for c in couleur)
            police = '#ffffff' if ratio>.61 else '#102d3a'
            gras = 'bold' if i==j else 'normal'
            s = format(v,'.2f').replace('.',',').replace('-0,00','0,00')
            print(f'<rect x="{x}" y="{y}" width="74" height="50" rx="4" fill="{fond}"/>')
            print(f'<text x="{x+37}" y="{y+31}" fill="{police}" text-anchor="middle" font-size="17" font-weight="{gras}">{s}</text>')
    print('''<text x="34" y="736" font-size="17" font-weight="bold">Corrélation de rang</text>
<text x="244" y="736" font-size="17" fill="#a33a12">Orange · négative</text>
<text x="454" y="736" font-size="17" fill="#00635d">Vert · positive</text>
<text x="648" y="736" font-size="17">Gras · même geste</text>
<text x="34" y="780" font-size="16">Au moins 20 occasions par geste et par saison. Les valeurs sont arrondies au centième.</text>
</g></svg>''')


if __name__=='__main__':
    carte(Path(sys.argv[1]))
