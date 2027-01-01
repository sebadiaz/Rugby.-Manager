"""Sensibilité des régressions aux horodatages inversés dans le flux XML."""
import sys
from pathlib import Path
import numpy as np
from markov import regression
from logistique import observations, ajuster


def controle(rows):
    valides = [r for r in rows if r['temps_geste'] >= r['t']]
    train = [r for r in valides if r['saison']==2017]
    test = [r for r in valides if r['saison']==2018]
    print('Exclusions, apprentissage et test',len(rows)-len(valides),len(train),len(test))
    obs = np.eye(3)[[r['geste'] for r in test]]
    for nom,p in [('contexte',ajuster(train,test,0)[0]),
                  ('rang',regression(train,test,'rang',120)[1]),
                  ('tactique',regression(train,test,2,120)[1])]:
        print(nom, ((p-obs)**2).sum(1).mean())


if __name__ == '__main__':
    controle(list(observations(Path(sys.argv[1]))))
