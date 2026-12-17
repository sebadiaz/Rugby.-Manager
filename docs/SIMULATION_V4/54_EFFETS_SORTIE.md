# Que change l’identité du joueur en sortie de ruck ?

Sur la saison 2018–19, connaître le poste déclaré du premier intervenant améliore la prévision du renversement et celle du coup de pied immédiat. Après prise en compte du poste, les données ne montrent pas de gain prédictif fiable lié à son identité. Cette conclusion concerne deux comportements et un modèle à effets additifs.

## Deux événements distincts

On part du ruck C après deux phases consécutives du [chapitre 52](52_DYNAMIQUE_SPATIALE.md). Le premier intervenant correspond au PLID de la première passe, course ou frappe du même camp reconnue par profils.sortie. On vérifie le club sur la feuille de match et on prend le PosID déclaré, qui peut différer du rôle sur le terrain. L’identité et le poste sont connus au moment où le joueur intervient. Le type de son action reste exclu des prédicteurs.

| Cible en 2018–19 | Poste 9 | Autres postes | Total |
|---|---:|---:|---:|
| Renversement entre rucks | 1 921 / 4 314 (44,5 %) | 167 / 544 (30,7 %) | 2 088 / 4 858 |
| Coup de pied immédiat | 330 / 6 848 (4,82 %) | 6 / 1 241 (0,48 %) | 336 / 8 089 |

Les fréquences sont brutes. L’inversion exige un déplacement précédent d’au moins 5 m et un autre ruck gagné D. On mesure le déplacement collectif jusqu’à D, même si plusieurs joueurs ont touché le ballon. Le coup de pied correspond directement à l’action 4 du premier intervenant. Il peut survenir sans D et sans déplacement latéral préalable. Une sortie sans intervenant identifié est exclue des deux analyses.

## Validation sur la saison suivante

Le contrôle du score reconstruit exclut deux matchs de 2017–18. Il reste 128 matchs pour apprendre (6 082 cas d’inversion éligibles et 10 036 sorties pour le pied), puis 112 pour évaluer. Parmi les situations testées, le joueur a déjà été observé pour la même cible dans 4 221 cas sur 4 858 et 7 000 sur 8 089 respectivement.

| Variables cumulées | Perte logarithmique inversion | Perte logarithmique pied |
|---|---:|---:|
| Contexte | 0,45907 | 0,10992 |
| + club et adversaire | 0,45954 | 0,10993 |
| + poste | 0,45220 | 0,10813 |
| + joueur | 0,45195 | 0,10830 |

Une différence négative indique une amélioration par rapport à la ligne précédente pour la même cible. Les intervalles à 95 % sont individuels. Le test t bilatéral compare les pertes moyennes appariées des 112 matchs avec le même poids par match. Holm corrige les six tests ensemble.

| Cible | Ajout | Différence [IC 95 %] | p brute | p Holm |
|---|---|---:|---:|---:|
| Inversion | Clubs | +0,00046 [−0,00307 à +0,00400] | 0,796 | 1 |
| Inversion | Poste | −0,00734 [−0,01066 à −0,00402] | 0,000027 | 0,000162 |
| Inversion | Joueur | −0,00025 [−0,00060 à +0,00010] | 0,165 | 0,660 |
| Pied | Clubs | +0,00002 [−0,00028 à +0,00032] | 0,908 | 1 |
| Pied | Poste | −0,00181 [−0,00282 à −0,00079] | 0,000625 | 0,00312 |
| Pied | Joueur | +0,00017 [−0,00050 à +0,00084] | 0,608 | 1 |

## Modèle et limites

Régression logistique avec pénalisation Ridge par bloc. Le contexte reprend les variables enrichies du [chapitre 53](53_PREDICTION_INVERSION.md), la distance à la touche la plus proche, les zones des 22, la distance au-delà de la médiane, le score avant le ruck et le domicile. Sans sens latéral, la marge vaut 34 avec indicatrice dédiée. Les variables de contexte sont standardisées dans chaque pli. La pression défensive et la fatigue réelle ne sont pas observées.

Chaque club attaquant, adversaire, poste et joueur reçoit un décalage sur l’échelle logit. Les coefficients d’un bloc ont une pénalité équivalente à un a priori gaussien centré d’écart type sigma. Le contexte utilise sigma ≈ √0,1. Chaque nouveau bloc choisit son sigma parmi 0, 0,1, 0,3, 0,6, 1 et 2 par validation croisée en cinq plis groupés par match sur la première saison. Les échelles précédentes restent fixées et tous les coefficients sont réestimés. Un niveau inconnu reçoit zéro décalage. Le joueur peu observé reste proche de la prévision de son groupe.

Cette estimation du mode pénalisé ne donne aucune part de variance psychologique. Les gains dépendent de l’ordre des blocs. Les clubs reviennent entre matchs, les effectifs évoluent et la seconde saison a déjà servi aux études précédentes. Les p-values sont exploratoires. Une réaction individuelle au score ou à la zone peut échapper à un décalage constant.

## Conséquence pour la simulation

Une fois le premier intervenant choisi par les agents, comparer les fréquences par poste sur les mêmes situations. Mesurer séparément la conservation jusqu’à D. Ne pas imposer un renversement au 9 ni dériver un attribut individuel permanent de ces deux taux. Les six coups de pied hors poste 9 rendent fragile toute spécialisation supplémentaire par autre poste.

Depuis server/chronologies avec les XML SuperScout et scikit-learn 1.8.0, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python -B effets_sortie.py /chemin/vers/Data /tmp/effets_sortie.csv
```

[Résultats complets, scores de Brier et réglages](../../server/chronologies/effets_sortie.csv)

Suite — [Réactions individuelles des demis de mêlée](55_PENTES_NEUF.md).
