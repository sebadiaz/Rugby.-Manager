"""Écart au recours attendu aux avants, en points de pourcentage."""
import csv
from pathlib import Path
import sys
from xml.sax.saxutils import escape


def tracer(rows):
    clubs = {}
    for r in rows:
        clubs.setdefault(r['club'],{})[r['saison']] = float(r['avant_ecart'])
    data = [(nom,v['2017'],v['2018']) for nom,v in clubs.items() if len(v)==2]
    data.sort(key=lambda t:-t[2])
    yield '<svg xmlns="http://www.w3.org/2000/svg" width="930" height="664" viewBox="0 0 930 664">'
    yield '<rect width="100%" height="100%" fill="white"/><g font-family="sans-serif" fill="#15334c">'
    yield '<text x="26" y="40" font-weight="bold" font-size="24">Qui porte en premier après le ruck ?</text>'
    yield '<text x="26" y="70" font-size="16">Part des avants parmi les premiers porteurs identifiés, moins la part attendue, en points.</text>'
    def x(v):
        return 500+23*v
    for v in (-12,-8,-4,0,4,8):
        color = '#6f8796' if v==0 else '#e3ebee'
        yield f'<path d="M{x(v)} 120 V597" stroke="{color}" stroke-width="2"/>'
        yield f'<text x="{x(v)}" y="109" text-anchor="middle">{v}</text>'
    for i,(label,color) in enumerate([('2017–18','#955111'),('2018–19','#006e70')]):
        yield f'<text x="{789+i*87}" y="109" text-anchor="middle" fill="{color}">{label}</text>'
    for i,(nom,a,b) in enumerate(data):
        y = 142+i*43
        yield f'<text x="26" y="{y+5}" font-weight="bold">{escape(nom)}</text>'
        yield f'<path d="M{x(a)} {y} H{x(b)}" stroke="#b1bfcb" stroke-width="3"/>'
        for j,(v,color) in enumerate([(a,'#955111'),(b,'#006e70')]):
            txt = f'{v:+.1f}'.replace('.',',')
            yield f'<circle cx="{x(v)}" cy="{y}" r="{8-j*3}" fill="{color}"/>'
            yield f'<text x="{789+j*87}" y="{y+5}" text-anchor="middle" fill="{color}">{txt}</text>'
    yield '<text x="26" y="635" font-size="15">Zéro = fréquence prévue par le contexte. Un écart positif indique davantage de portés par les avants.</text>'
    yield '</g></svg>'


if __name__=='__main__':
    with Path(sys.argv[1]).open(encoding='utf8') as f:
        print('\n'.join(tracer(csv.DictReader(f))))
