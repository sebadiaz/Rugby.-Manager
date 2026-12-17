# Les gains différés sur trois phases

**Sur la saison de test, 41,5 % des objectifs atteints en trois phases après une passe du 9 échappent à une évaluation limitée à la première phase.** Cette proportion décrit le déroulement collectif. Elle ne permet pas de savoir si le 9 avait anticipé la suite.

## Quand l'équipe atteint-elle l'objectif ?

Le point de référence reste le ruck initial. L'objectif est un ruck gagné au moins trois mètres plus loin ou un essai du même camp. Chaque colonne de résultat compte la première atteinte, sans double comptage à l'intérieur d'une décision.

| Choix du 9 en 2018–19 | Décisions | Phase 1 | Phase 2 | Phase 3 | Objectif non observé |
|---|---:|---:|---:|---:|---:|
| Passe | 12 508 | 2 653 | 1 279 | 600 | 7 976 |
| Course | 348 | 115 | 28 | 12 | 193 |

Après passe, 1 879 des 4 532 objectifs atteints arrivent en phase 2 ou 3. Une même possession peut fournir plusieurs décisions. En ne gardant que la première décision admissible par match, camp, période, séquence et numéro de possession, on retrouve 610 gains différés sur 1 474 objectifs atteints après passe (41,4 %).

## Une passe suivie d'un recul

Sur 3 916 passes suivies d'un premier ruck gagné en retrait en 2018–19, 1 334 séquences retrouvent au moins la position initiale ou aboutissent à un essai dans les deux phases suivantes. Parmi ces 3 916 cas, 744 atteignent +3 m ou un essai (19,0 %), 544 atteignent +5 m ou un essai et 324 atteignent +10 m ou un essai. En 2017–18, le seuil de +3 m ou essai était atteint dans 1 016 cas sur 4 765 (21,3 %). Le recul seul ne permet donc pas de juger la décision.

## Comparer les options

Les taux suivants utilisent la pondération du chapitre 34. Le modèle de choix est ajusté sur 16 087 décisions de 2017–18, avec les seules variables disponibles au départ. Les taux pondérés diffèrent des proportions brutes du tableau précédent.

| Objectif atteint au moins une fois | Passe | Course | Écart course moins passe, points et intervalle à 95 % |
|---|---:|---:|---:|
| En une phase | 21,9 % | 33,0 % | +11,1 [5,9 à 16,7] |
| En deux phases au plus | 32,6 % | 41,0 % | +8,4 [2,7 à 14,3] |
| En trois phases au plus | 37,9 % | 44,5 % | +6,5 [0,6 à 12,4] |

Sur la première décision admissible de chaque possession, l'écart à trois phases tombe à +4,4 points [−5,3 à +14,9]. Entre les deux lignes des 22 m, il vaut +5,9 points [−1,4 à +13,5]. Les courses sont rares et les ouvertures défensives inconnues. L'écart reste une association.

**Autre objectif possible** — être encore à +3 m ou davantage au troisième ruck gagné, ou avoir marqué un essai depuis le départ. Ce critère admet un recul intermédiaire. Les taux pondérés sont de 24,0 % pour la passe et 28,9 % pour la course. L'intervalle de l'écart inclut zéro. Pour les agents, conserver séparément la progression maximale observée et le résultat au terme de la séquence.

## Méthode et rejeu

On suit au maximum trois rucks gagnés franchement (401), dans l'ordre XML, à période, séquence et possession constantes. Un essai termine le suivi. Un pied, un turnover, un renvoi, un marqueur de fin, un ruck adverse, perdu ou non exploitable interrompent l'observation. Une interruption avant le seuil compte comme objectif non observé, quelle que soit la valeur tactique réelle du geste. Avec les seuls rangs PlayNum successifs sur les événements examinés, l'écart pondéré à trois phases est de +6,1 points. Les intervalles utilisent 5 000 rééchantillonnages de matchs avec poids fixes. La deuxième saison a déjà servi à explorer plusieurs hypothèses.

Charger [horizons.jsonl](../../server/chronologies/horizons.jsonl) dans [Situations](../../docs/situations/index.html). Les 24 séquences alternent 12 remontées à +3 m ou plus au troisième ruck et 12 cas encore en retrait. Elles ont été choisies pour l'illustration, une par match, avec trois sorties successives du même 9. Chaque trio contient trois points de départ indépendants. Les positions hors ballon sont reconstruites et la trajectoire observée reste libre de diverger en simulation.

Première séquence, Exeter contre Leicester le 1er septembre 2018. Nic White joue à 02 min 54 s au mètre 42. Les rucks suivants se situent aux mètres 40, 42 puis 52. La progression cumulée vaut −2 m, 0 m puis +10 m.

[Résultats complets](../../server/chronologies/horizons.json) · [Calcul](../../server/chronologies/horizons.py)

```sh
export OPENBLAS_NUM_THREADS=1
python3 server/chronologies/horizons.py dossier_XML > /tmp/horizons.json
python3 server/chronologies/scenes_horizons.py dossier_XML > /tmp/horizons.jsonl
(cd server/chronologies && python3 -m unittest test_horizons test_valeur test_coordination test_relais)
node server/test-interface-style.js
```

Suite — [Les enchaînements récurrents entre rucks](36_MOTIFS.md)
