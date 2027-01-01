"""Une scène par PLID présent dans les situations jouables, priorité au porteur."""
from pathlib import Path
import json
import sys


def extraire(source):
    exemples = {}
    rangs = {}
    with source.open(encoding='utf8') as flux:
        for ligne in flux:
            s = json.loads(ligne)
            if 'acteur' not in s:
                continue
            identifiant = s['acteur'].split('-')[0]
            rang = (s['phase'] == 'PORTE', len(s['suite']))
            if identifiant not in rangs or rang > rangs[identifiant]:
                rangs[identifiant] = rang
                exemples[identifiant] = s
    return exemples


if __name__ == '__main__':
    exemples = extraire(Path(sys.argv[1]))
    with Path(sys.argv[2]).open('x',encoding='utf8') as out:
        out.write('window.exemplesJoueurs = [\n')
        for s in exemples.values():
            out.write(json.dumps(s,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+',\n')
        out.write('];\n')
    print(len(exemples),'exemples')
