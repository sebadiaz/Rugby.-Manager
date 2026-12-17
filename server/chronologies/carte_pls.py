"""Intervalles HC3 et p-values de Holm des neuf effets propres."""
import csv
from pathlib import Path
import sys

from carte_multivariee import LABELS
from facteurs import COMMUNS


def carte(source):
    noms = dict(zip(COMMUNS,LABELS))
    with source.open() as f:
        rows = [r for r in csv.DictReader(f,delimiter=';') if r['source']==r['cible']]
    print('''<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="685" viewBox="0 0 1040 685">
<title>Persistance des gestes après ajustement sur les huit autres gestes</title>
<rect width="1040" height="685" fill="#f7faf9"/>
<g font-family="DejaVu Sans, sans-serif" fill="#143346">
<text x="32" y="46" font-size="29" font-weight="bold">Quels gestes persistent chez les mêmes joueurs ?</text>
<text x="32" y="82" font-size="18">131 joueurs · Coefficients standardisés ajustés sur les huit autres gestes</text>
<g font-size="16" font-weight="bold">
<text x="32" y="135">Geste en 2017–18</text>
<text x="300" y="135">Effet en 2018–19 et IC à 95 %</text>
<text x="793" y="135">β</text><text x="875" y="135">p de Holm</text></g>''')
    for t in range(-1,5):
        x = 352+100*t
        couleur = '#637985' if t==0 else '#d7e2e4'
        print(f'<path d="M{x} 155 V575" stroke="{couleur}"/>')
        print(f'<text x="{x}" y="601" text-anchor="middle" font-size="16">{str(t/5).replace(".",",")}</text>')
    for i,r in enumerate(sorted(rows,key=lambda r:-float(r['beta_hc3']))):
        y = 180+46*i
        beta,lo,hi,p = [float(r[k]) for k in ('beta_hc3','inf','sup','p_hc3_holm')]
        couleur = '#006b60' if p<.05 else '#596877'
        valeur = '&lt; 0,001' if p<.001 else f'{p:.4f}'.replace('.',',')
        print(f'<text x="32" y="{y+6}" font-size="17">{noms[r["source"]]}</text>')
        print(f'<path d="M{352+500*lo} {y} H{352+500*hi}" stroke="{couleur}" stroke-width="3"/>')
        print(f'<circle cx="{352+500*beta}" cy="{y}" r="7" fill="{couleur}"/>')
        print(f'<text x="790" y="{y+6}" font-size="18">{format(beta,".3f").replace(".",",")}</text>')
        print(f'<text x="878" y="{y+6}" font-size="18" fill="{couleur}">{valeur}</text>')
    print('''<text x="32" y="650" font-size="16">Vert · p corrigée &lt; 0,05. Les intervalles HC3 sont individuels et sans correction multiple.</text>
</g></svg>''')


if __name__=='__main__':
    carte(Path(sys.argv[1]))
