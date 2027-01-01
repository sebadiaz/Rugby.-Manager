"""Convertit les XML SuperScout locaux en CSV en conservant l'ordre source."""
import csv, sys
from pathlib import Path
import xml.etree.ElementTree as ET

codes = {1:'Course',2:'Plaquage',3:'Passe',4:'Pied',5:'Mêlée',6:'Lancer en touche',7:'Pénalité concédée',8:'Turnover',9:'Essai',11:'Tir au but',12:'Plaquage manqué',14:'Renvoi',15:'Possession',18:'Réception',21:'Carton',23:'Ruck',24:'Maul',26:'Séquence',27:'Prise en touche',43:'Ruck OOA'}
def convert(path, writer):
    root=ET.parse(path)
    players={p.get('PLID'):' '.join([p.get('PLFORN',''),p.get('PLSURN','')]) for p in root.iter('Player')}
    for i,e in enumerate(root.iter('ActionRow')):
        m,s=divmod(int(e.get('MatchTime')),100)
        writer.writerow([i,players.get(e.get('PLID'),''),codes.get(int(e.get('action')),''),f'{m:02}:{s:02}' if s<60 else '',*[e.get(k,'') for k in keys]])
keys='FXID ID period MatchTime ps_timestamp ps_endstamp team_id PLID action ActionType Actionresult qualifier3 qualifier4 qualifier5 x_coord y_coord x_coord_end y_coord_end Metres PlayNum SetNum sequence_id advantage'.split()
if __name__=='__main__':
    if len(sys.argv)<2:sys.exit('python chronologie.py match.xml [autres.xml ...] > actions.csv')
    writer=csv.writer(sys.stdout,delimiter=';')
    writer.writerow(['ordre','joueur','libelle','chrono']+keys)
    for name in sys.argv[1:]:convert(Path(name),writer)
