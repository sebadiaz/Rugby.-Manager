"""Comparer les charges du facteur commun, en SVG autonome."""
import csv
from pathlib import Path
import sys

dossier = Path(sys.argv[1])
noms = {'gain_ligne':'Ligne d’avantage dépassée','offload':'Passe après contact','soutien':'Course de soutien',
        'pick_go':'Pick and go','erreur_course':'Erreur en course','incomplete':'Passe incomplète',
        'assistance':'Aide au plaquage','dominant':'Plaquage dominant','couverture':'Plaquage de couverture'}
with (dossier/'charges.csv').open(encoding='utf8') as f:
    lignes = [r for r in csv.DictReader(f,delimiter=';') if r['facteur']=='1']
svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 530" font-family="sans-serif" fill="#163340">',
       '<title>Poids des neuf indicateurs sur le premier facteur par saison</title>',
       '<rect width="940" height="530" rx="14" fill="#f3f8fa"/>']
def texte(x,y,s,taille=16,poids=400,ancre='start'):
    svg.append(f'<text x="{x}" y="{y}" text-anchor="{ancre}" font-size="{taille}" font-weight="{poids}">{s}</text>')
def point(x,y,c):
    svg.append(f'<circle cx="{x}" cy="{y}" r="6" fill="{c}" stroke="white" stroke-width="1.5"/>')
def coord(v):
    return round(460+340*v,2)
texte(24,36,'Le poids du pick and go change fortement entre les deux saisons',23,700)
couleurs = ('#007675','#b64a20')
for i,c in enumerate(couleurs):
    point(32+208*i,65,c)
    texte(47+208*i,71,['2017–2018','2018–2019'][i],16,600)
for i in range(-2,6):
    x = coord(i/5)
    couleur = '#738a94' if i==0 else '#d3e2e7'
    svg.append(f'<path d="M{x} 112V473" stroke="{couleur}"/>')
    texte(x,102,f'{i/5:.1f}'.replace('.',','),14,500,'middle')
for i,r in enumerate(sorted(lignes,key=lambda r:-float(r['charge2018']))):
    y = 133+40*i
    texte(24,y+5,noms[r['indicateur']])
    a,b = [coord(float(r['charge'+an])) for an in ('2017','2018')]
    svg.append(f'<path d="M{a} {y-3}L{b} {y+3}" stroke="#96a9b0" stroke-width="3"/>')
    point(a,y-3,couleurs[0])
    point(b,y+3,couleurs[1])
texte(24,507,'Charges factorielles, signes alignés entre saisons. Minimum de 20 occasions par indicateur.',15)
svg.append('</svg>')
(dossier/'charges.svg').write_text('\n'.join(svg)+'\n',encoding='utf8')
