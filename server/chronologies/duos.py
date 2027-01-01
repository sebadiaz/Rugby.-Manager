"""Construit les deux saisons du sélecteur depuis le JSONL de situations.py --toutes."""
import json
from pathlib import Path
import sys


def exporter(source, dossier):
    saisons = {2017: [], 2018: []}
    with source.open(encoding='utf8') as flux:
        for ligne in flux:
            s = json.loads(ligne)
            if 'avant' not in s:
                continue
            _, mois, an = map(int, s['date'].split('/'))
            saisons[int(an) - (mois < 7)].append(s)
    for an, scenes in saisons.items():
        with (dossier / f'duos-{an}.js').open('x', encoding='utf8') as sortie:
            sortie.write(f'window.duos{an} = [\n')
            for scene in scenes:
                sortie.write(json.dumps(scene, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + ',\n')
            sortie.write('];\n')
        print(an, len(scenes))


if __name__ == '__main__':
    exporter(Path(sys.argv[1]), Path(sys.argv[2]))
