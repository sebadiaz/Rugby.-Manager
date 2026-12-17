# L’historique des phases améliore-t-il la prévision du renversement ?

La PLS enrichie obtient la plus petite erreur observée. Face à Ridge enrichi, le gain moyen atteint seulement 0,00030 en perte logarithmique. L’intervalle de confiance inclut zéro. Pour évaluer le moteur, garder Ridge sur le contexte comme référence simple. Les données ne justifient pas de rendre le renversement systématique après deux phases sans gain.

## Test sur la saison suivante

Le [chapitre 52](52_DYNAMIQUE_SPATIALE.md) définit l’inversion à 5 m et les quatre rucks A à D. Le modèle apprend sur 6 169 séquences de 130 matchs en 2017–18. Il prédit ensuite 4 858 séquences de 112 autres matchs en 2018–19. Seules les phases aboutissant à D, autre ruck gagné, ont une cible. Cette sélection limite l’usage à un diagnostic conditionnel. Elle exclut notamment les coups de pied. Le moteur devra évaluer séparément la fréquence des suites sans D.

| Modèle | Perte contexte | Perte enrichie | AUC enrichie | Brier enrichi | p brute pour l’ajout |
|---|---:|---:|---:|---:|---:|
| Ridge | 0,46108 | 0,45992 | 0,85745 | 0,14717 | 0,403 |
| Elastic Net | 0,46112 | 0,46035 | 0,85736 | 0,14737 | 0,536 |
| PLS puis logistique | 0,46092 | 0,45962 | 0,85750 | 0,14710 | 0,289 |

Une perte logarithmique ou un score de Brier plus bas indique de meilleures probabilités. Ces scores donnent le même poids à chaque match. L’AUC globale mesure le classement des situations. Elle ne représente pas un pourcentage de décisions correctes.

## Incertitude

Différences appariées des pertes moyennes par match, avec test t bilatéral à 111 degrés de liberté et IC individuels à 95 %. Une valeur négative favorise le premier modèle.

| Comparaison | Différence | IC à 95 % | p brute | p Holm |
|---|---:|---:|---:|---:|
| Ridge enrichi contre contexte | −0,00115 | [−0,00386 à +0,00156] | 0,403 | 1 |
| Elastic Net enrichi contre contexte | −0,00077 | [−0,00324 à +0,00169] | 0,536 | 1 |
| PLS enrichie contre contexte | −0,00130 | [−0,00371 à +0,00112] | 0,289 | 1 |
| PLS enrichie contre Ridge enrichi | −0,00030 | [−0,00094 à +0,00034] | 0,349 | 1 |

La correction de Holm porte sur les quatre comparaisons. La dernière a été ajoutée après lecture des scores. Analyse exploratoire, car la saison de test a déjà servi au chapitre 52. Les tests supposent des matchs indépendants malgré les clubs récurrents et conditionnent sur les modèles entraînés. Ils portent sur la prévision, sans attribuer une p-value aux coefficients pénalisés.

## Variables et réglages

Le contexte comprend la marge dans la direction du dernier déplacement, son carré centré autour de 34 m, la position longitudinale, l’horloge et la période. Il utilise donc déjà le sens de la phase précédente. L’enrichissement ajoute les douze autres variables du chapitre 52. Les déplacements sont orientés dans le sens de la dernière phase pour traiter les deux côtés symétriquement. Les passes avant la première course sont codées en deux indicatrices, avec zéro passe comme référence. Une indicatrice distingue les porteurs inconnus.

Les réglages minimisent la perte sur cinq plis groupés par match dans la première saison. La standardisation et les axes PLS sont réestimés dans chaque pli. Ridge et Elastic Net (moitié L1, moitié L2) sélectionnent C = 0,1 parmi cinq puissances de dix de 0,001 à 10. La PLS à cible binaire unique retient 3 composantes sur 5 puis 8 sur 10 avec enrichissement. Une logistique très faiblement pénalisée (C = 10⁸) transforme les scores en probabilités. Les axes supervisés ne permettent pas d’identifier une personnalité individuelle.

## Reproduction

Depuis server/chronologies avec scikit-learn 1.8.0, après la génération du chapitre 52, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python -B prediction_inversion.py /tmp/d52/dynamique_rucks.csv.gz /tmp/prediction_inversion.csv
```

[Résultats complets et réglages](../../server/chronologies/prediction_inversion.csv)

Suite — [Club, poste et joueur en sortie de ruck](54_EFFETS_SORTIE.md).
