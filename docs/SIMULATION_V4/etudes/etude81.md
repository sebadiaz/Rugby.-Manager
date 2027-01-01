# Rugby Manager • 0.81 — Un profil atypique annonce-t-il une progression ?

Les 15 joueurs les plus atypiques ne montrent aucun avantage clair pour la saison suivante. La rareté seule ne justifie ni bonus de potentiel ni pénalité de fiabilité dans le moteur.

## Population et cible

[Export du projet](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/percussion_joueurs.csv) repris de 0.80. Parmi les 218 joueurs suivis en 2017–2018 et 2018–2019, 146 disposent des huit indicateurs de départ. Le seuil de 20 courses admissibles par indicateur et par saison favorise les joueurs régulièrement observés. La cible mesure les mètres par course au-delà des attentes du modèle de contexte. Une hausse ne démontre pas à elle seule une progression technique.

Les huit écarts ajustés décrivent les mètres par course, les courses d’au moins dix mètres, celles sans gain, les mètres sur courses avec plaqueur identifié, la présence de plusieurs défenseurs, les plaquages principaux manqués et les deux codes de contact dominant et inefficace. Les mètres avec plaqueur incluent la course avant contact.

## Rareté et évolution

Distance de Mahalanobis sur indicateurs standardisés, covariance régularisée de Ledoit-Wolf estimée sans le joueur évalué. Un profil peut être rare dans un sens favorable ou défavorable. Le groupe rare réunit les 10 % les plus éloignés, arrondis à l’entier le plus proche.

| Groupe | Effectif | Courses initiales médianes | Écart initial moyen, m | Écart suivant moyen, m | Hausse individuelle |
|---|---:|---:|---:|---:|---:|
| Atypique | 15 | 56 | +0,424 | −0,122 | 4/15 |
| Autres | 131 | 95 | +0,007 | −0,213 | 51/131 |

Le groupe rare démarre plus haut. Une régression de la valeur suivante sur le niveau initial, le logarithme du nombre de courses et le groupe donne −0,125 m pour la rareté (IC 95 % −0,613 à +0,363, p = 0,613). Avec la distance continue, −0,125 m par écart-type (p = 0,191). Le contrôle sur 218 joueurs avec trois indicateurs seulement donne −0,090 m pour le groupe rare (p = 0,731).

L’erreur absolue moyenne du modèle de base atteint 0,651 m chez les atypiques et 0,528 m chez les autres. Après ajustement sur le niveau initial, sa valeur absolue et le logarithme du volume, l’écart estimé est de −0,010 m (IC 95 % −0,317 à +0,297, p = 0,949). Les tests bilatéraux HC3 sont exploratoires. Les petits groupes ne permettent pas d’exclure des effets substantiels.

## Trois groupes descriptifs

Les trois premières composantes principales expliquent ensemble 76,7 % de la variance initiale. Un classement K-means en trois groupes sur les huit variables standardisées donne les moyennes suivantes. Le nombre de groupes a été choisi pour l’exploration.

| Groupe | Joueurs | Mètres ajustés initiaux | Saison suivante |
|---|---:|---:|---:|
| 0 | 55 | −0,581 | −0,561 |
| 1 | 71 | +0,196 | −0,037 |
| 2 | 20 | +1,266 | +0,191 |

Le groupe 2 garde la meilleure moyenne malgré une forte baisse. La sélection sur les résultats initiaux peut produire un retour vers la moyenne. Les groupes ne constituent pas des types de personnalité.

## Prévision sur les 146 joueurs

| Méthode | RMSE en m | Corrélation des rangs | Futurs 15 premiers retrouvés |
|---|---:|---:|---:|
| Reconduction brute | 0,889 | 0,362 | 3 |
| Niveau initial et log du volume | 0,709 | 0,366 | 3 |
| Base et distance | 0,709 | 0,358 | 3 |
| Ridge 10 | 0,716 | 0,379 | 2 |
| Ridge 100 | 0,706 | 0,389 | 3 |
| PLS 1 composante | 0,705 | 0,397 | 3 |
| PLS 2 composantes | 0,722 | 0,368 | 1 |

Ridge et PLS utilisent les huit indicateurs et le log du volume. Validation en retirant successivement un joueur, standardisation réestimée dans chaque pli. Les modèles apprennent les résultats de la deuxième saison des autres joueurs. Il s’agit donc d’une comparaison rétrospective, à distinguer d’un test sur une saison future entièrement réservée. Les modèles de contexte sources ne sont pas réestimés.

L’écart de RMSE PLS 1 moins base vaut −0,0034 m (intervalle bootstrap 95 % −0,0264 à +0,0186, 10 000 tirages de joueurs à prévisions fixes). Sur les 218 joueurs et trois indicateurs, PLS 1 atteint 0,8405 contre 0,8460 pour la base. Les échantillons diffèrent. Comparer les modèles au sein de chaque population.

## Application et reproduction

Dans la fiche du recruteur, montrer les dimensions qui rendent le joueur inhabituel, le nombre de courses et l’évolution observée. Ne pas modifier automatiquement sa progression. Pour tester la transférabilité, figer les modèles puis évaluer sur une troisième saison sans en utiliser les résultats pour l’apprentissage.

Exécuter `python3 profils81.py` avec NumPy, pandas, SciPy et scikit-learn. Les fichiers joueurs146.csv et joueurs218.csv contiennent les prévisions. bilan81.csv donne les écarts de RMSE par rapport à la base. tests81.csv contient les estimations de rareté. axes81.csv donne les coefficients des composantes dans l’ordre décroissant de variance. controles81.txt conserve les résultats imprimés.
