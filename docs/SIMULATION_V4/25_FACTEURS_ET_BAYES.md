# 25 — Un même trait explique-t-il plusieurs comportements ?

**Décision pour le moteur.** Les données soutiennent l’exploration de tendances propres à des gestes. Elles ne justifient pas de déduire une note générale d’audace, de courage ou d’altruisme à partir des 242 matchs. Le moteur reste inchangé.

## 1. Structure commune

L’analyse factorielle exploratoire porte sur neuf indicateurs. Les trois types de coups de pied et les deux choix du 9 sont réservés aux modèles individuels pour éviter de sélectionner un groupe composé principalement de botteurs. Les [définitions et populations](24_VARIABLES_LATENTES.md) restent celles du chapitre 24.

| Occasions minimales par indicateur | Joueurs 2017–2018 | Facteurs | Joueurs 2018–2019 | Facteurs |
|---|---:|---:|---:|---:|
| 10 | 330 | 1 | 317 | 3 |
| **20** | **237** | **1** | **211** | **1** |
| 30 | 174 | 1 | 140 | 0 |

Au seuil principal de 20, les indices KMO de 0,572 et 0,502 indiquent peu de structure commune. En deuxième saison la première valeur propre dépasse de peu le seuil simulé (0,506 contre 0,495). La ressemblance entre les deux vecteurs de charges, mesurée par leur cosinus absolu, vaut 0,616. Un facteur de même nom représenterait des comportements différents.

![Comparaison des charges factorielles](../../server/chronologies/resultats-facteurs/charges.svg)

La charge du pick and go passe de 0,34 à 0,94. La seconde solution ressemble donc beaucoup à cet indicateur seul. En limitant les deux ajustements aux **131 mêmes joueurs**, un facteur ressort à chaque saison mais la ressemblance des charges tombe à 0,446. Le changement de population ne suffit pas à expliquer l’écart.

Autre question, le classement des joueurs persiste-t-il si on conserve exactement la même règle de calcul ? En appliquant la règle de la première saison aux deux périodes, la corrélation des rangs est de **0,391**, intervalle bootstrap à 95 % de 0,223 à 0,534. Ce signal partiel ne démontre pas que la règle mesure une personnalité stable. L’intervalle repose sur 3 000 tirages de joueurs communs, à règle fixée.

[Dimensions](../../server/chronologies/resultats-facteurs/dimension.csv) · [Charges](../../server/chronologies/resultats-facteurs/charges.csv) · [Cohorte constante](../../server/chronologies/resultats-facteurs/cohorte.csv) · [Stabilité des rangs](../../server/chronologies/resultats-facteurs/stabilite.csv)

## 2. Modèle bayésien hiérarchique par geste

Les 130 rencontres de 2017–2018 servent à l’estimation et les 112 de 2018–2019 à la vérification. Pour quatre indicateurs, l’ajout d’un effet joueur réduit l’erreur de Brier avec des intervalles ordinaires à 95 % positifs pour les deux modes de rééchantillonnage. Un score plus bas est préférable. Le gain relatif se lit à l’intérieur de chaque ligne.

| Indicateur | Occasions en test | Contexte | Avec effet joueur | Baisse relative |
|---|---:|---:|---:|---:|
| Pied rasant parmi les pieds de jeu | 4 529 | 0,063977 | 0,063500 | 0,75 % |
| Ligne d’avantage dépassée | 22 021 | 0,237475 | 0,236461 | 0,43 % |
| Passe après contact | 28 525 | 0,069882 | 0,069653 | 0,33 % |
| Course de soutien | 28 525 | 0,052977 | 0,052942 | 0,07 % |

**Après correction de Bonferroni sur les 14 indicateurs, aucune ligne ne garde un gain strictement positif dans les deux analyses.** Pour la ligne d’avantage, l’intervalle élargi par match reste positif mais celui par joueur va de −0,000029 à +0,002165. Les intervalles obtenus avec chaque méthode sont distincts et ne représentent pas un bootstrap croisé.

Le pied rasant rejoint les trois pistes du chapitre 24 avec ce modèle. Son gain relatif est le plus élevé, son échantillon le plus réduit. Pour le 9, la course et le coup de pied immédiatement après ruck ne montrent pas de gain robuste. Un écart marqué entre joueurs pendant l’apprentissage ne garantit pas sa persistance. Le pick and go présente ainsi la plus forte dispersion individuelle médiane (0,51 sur l’échelle logit) et un gain incertain lorsqu’on rééchantillonne les joueurs.

[Les 14 résultats, intervalles et sensibilités](../../server/chronologies/resultats-facteurs/bayes.csv)

## 3. Méthode et limites

- **Contexte.** Les mêmes contrôles qu’au chapitre 24 sont ajustés par régression logistique pénalisée sur la première saison uniquement. Les coefficients sont ensuite fixés. Il s’agit d’un modèle bayésien conditionnel en deux étapes. L’incertitude sur le contexte n’est pas propagée.
- **Facteurs.** Pour chaque joueur et geste, le résidu vaut la somme des écarts entre résultat et probabilité prévue, divisée par la racine de la somme des variances de Bernoulli. Analyse parallèle avec 2 000 permutations indépendantes des colonnes et diagonale remplacée par les corrélations multiples au carré. On conserve les premiers rangs consécutifs qui dépassent zéro et le 95e percentile simulé. Le modèle factoriel est estimé par maximum de vraisemblance sur les résidus standardisés, avec alignement du signe. Les événements rares et les gestes partageant une même action fragilisent ce modèle.
- **Bayes.** À chaque logit de contexte s’ajoute un intercept propre au PLID, de loi normale centrée et d’écart-type commun σ pour le geste étudié. Une demi-normale d’échelle 0,5 sert de loi a priori pour σ. La vraisemblance de chaque joueur est intégrée avant de calculer la distribution de σ. La probabilité prédictive intègre les deux niveaux, avec la distribution de population pour les joueurs inconnus. Quadrature discrète de −6 à +6 pour les intercepts et de 0,01 à 2 pour σ, avec pas de 0,01. Les colonnes sigma025, sigma50 et sigma975 décrivent la dispersion dans la population, pas la fiabilité d’une note individuelle.
- **Sensibilité.** Les échelles a priori 0,25 et 1 conservent le sens du gain moyen des quatre pistes. Les intervalles du gain utilisent 20 000 tirages de matchs entiers puis de joueurs entiers sur la saison de test. Les deux saisons ont déjà servi à explorer ces hypothèses. Une troisième saison serait nécessaire pour une confirmation indépendante.

## 4. Conséquence pour les agents

Pour une passe après contact, distinguer la possibilité physique, la décision de tenter et le résultat. Un joueur sans soutien visible ou aux bras bloqués ne fournit pas la même information qu’un joueur libre de transmettre. Les vidéos doivent renseigner ces occasions, y compris les gestes non tentés. L’effet individuel pourra alors être testé sur la décision conditionnelle. Pour la ligne d’avantage, mesurer séparément l’élan et la densité défensive avant d’interpréter un choix.

## Reproduction

[Script](../../server/chronologies/facteurs.py) et [tests](../../server/chronologies/test_facteurs.py), avec les XML du chapitre 23. Python, NumPy, SciPy et scikit-learn. Utiliser un répertoire de résultats neuf.

```sh
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/facteurs.py dossier_XML resultats
python3 server/chronologies/figure-facteurs.py resultats
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/test_facteurs.py
```

Voir aussi les repères sur l’[analyse parallèle et sélection de facteurs](https://pmc.ncbi.nlm.nih.gov/articles/PMC9014734/) et [modèles hiérarchiques pour essais binaires répétés](https://cran.r-project.org/web/packages/rstanarm/vignettes/pooling.html).

Suite de l’analyse — [Le 9 change-t-il d’état au fil des rucks ?](26_MARKOV_SORTIES_RUCK.md)
