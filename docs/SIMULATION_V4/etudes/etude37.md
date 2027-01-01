# Rugby Manager 0.37 — Le 9 a-t-il ses receveurs préférés ?

**Décision pour le moteur.** Laisser à zéro le bonus automatique d’affinité. Garder la fiabilité technique estimée du receveur dans le calcul et éliminer les passes que le 9 juge impossibles. Un couloir mal perçu peut encore donner lieu à une interception dans une simulation complète.

## Comparer deux demi-de-mêlée servant le même partenaire

Les [données du projet](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/reseau.csv) et le [calcul des occasions](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/reseau.py) fournissent les fréquences observées et attendues des saisons 2017 et 2018. Le fichier duos37.csv contient 288 lignes pour les passeurs 9, avec identifiants recodés séparément pour les clubs, passeurs et receveurs.

L’unité de rapprochement est le triplet club, receveur, poste de réception. Dans 59 groupes, deux 9 sont observés. Dans neuf autres, trois 9 le sont. On conserve donc 145 duos, 18 passeurs et huit clubs. Les 143 autres lignes n’offrent pas de comparaison avec un second 9. Pour chaque duo, on compare l’écart de 2018 à l’attente contextuelle avec celui de 2017 du même passeur et avec celui des autres 9 servant ce partenaire. Les autres 9 sont regroupés en sommant les effectifs et les occasions.

| Estimation de la part de passes en 2018 | Erreur quadratique moyenne sous racine, en points de pourcentage |
|---|---:|
| Contexte seul | 3,179 |
| Contexte + écart 2017 du même 9, report intégral | 3,727 |
| Contexte + écart 2017 des autres 9, report intégral | 3,531 |
| Contexte + écart du même 9 ajusté | 3,262 |
| Contexte + écart des autres 9 ajusté | 3,233 |
| Contexte + les deux écarts ajustés | 3,308 |

Le contexte de base intègre notamment les postes, la zone, la phase, le club et le receveur. Il utilise les situations effectivement observées en 2018. Seuls les coefficients d’ajustement des écarts sont réestimés en excluant le club évalué. Il s’agit d’une comparaison conditionnelle à la situation, pas d’une prévision d’avant-saison. Chaque observation est pondérée par l’inverse de la somme des inverses des expositions du 9 en 2017 et 2018 et des autres 9 en 2017.

Le test compare la somme pondérée des produits entre l’écart de 2018 et la différence des deux historiques de 2017. Les 256 inversions de signe des huit contributions de clubs donnent p = 0,8125 en bilatéral. Ce test suppose les contributions indépendantes et symétriques sous l’hypothèse nulle. Il ne teste pas directement les différences d’erreur du tableau. Pour le sous-groupe à 40 occasions ou plus par duo et par saison, l’ajustement personnel réduit légèrement l’erreur de 2,931 à 2,893 points, sur cinq clubs seulement. L’absence de signal net ne prouve pas l’absence de préférences.

Une occasion signifie ici qu’une passe réussie a été retenue avec ce partenaire dans le XV initial en début de match. Plusieurs joueurs peuvent être comptés pour la même passe. Les données ne mesurent ni les options réellement visibles, ni les relations privées. Les écarts de 2017 proviennent de l’échantillon qui a servi au modèle contextuel. Les relations faibles peuvent être masquées.

## Prototype C++ indépendant

Sur 100 000 scènes fictives, chaque option est ouverte avec une probabilité de 75 %. Deux options sont ouvertes dans 56 223 scènes. Si aucune ne l’est, la fonction renvoie −1 pour laisser le moteur examiner une autre action. Si une seule est ouverte, elle est retenue. Sinon la valeur estimée est le produit de la valeur tactique (0,4 à 1) et de la fiabilité perçue (fiabilité réelle de 0,65 à 1, plus erreur uniforme bornée). Le receveur préféré est tiré indépendamment du mérite sportif. Ce test isole le coût potentiel d’un biais, sans mesurer la force réelle d’une amitié.

| Politique avec erreur de fiabilité de ±0,05 | Choix modifiés parmi 56 223 | Modifications utiles | Perte moyenne de valeur |
|---|---:|---:|---:|
| Valeur tactique × fiabilité perçue | 0 | 0 | 0,00065 |
| Bonus d’affinité de 0,10 | 9 080 | 1 062 | 0,00856 |
| Même bonus si l’écart estimé ne dépasse pas 0,025 | 2 293 | 749 | 0,00117 |
| Valeur tactique seule | 8 173 | 1 139 | 0,00935 |

La perte compare le choix avec la meilleure valeur réelle de la scène, sans unité de score. Une modification utile améliore la valeur réelle par rapport à la première politique. Les mêmes tirages sont utilisés pour les douze combinaisons. Aucune option fermée n’est choisie. Le programme teste le choix entre deux destinataires, sans simuler la trajectoire, le départ au ras ou une mauvaise perception de l’ouverture.

## Test suivant

Sur chaque sortie de ruck, enregistrer avant l’action les receveurs visibles et admissibles, leur profondeur, la marge avant fermeture, le plan annoncé et le statut du donneur de consigne. Relever séparément le choix, la passe manquée et la réception. Pour tester l’autorité, rejouer une même indication tactique en changeant seulement son auteur. Le statut d’international, l’âge du passeur et la relation avec l’entraîneur restent à étudier.

## Reproduction

Python 3 avec NumPy et pandas, puis compilateur C++17. Le CSV de simulation code les quatre politiques de 0 à 3 dans l’ordre du tableau.

```sh
python3 analyse37.py
g++ -std=c++17 -O2 -Wall -Wextra -Werror passe37.cpp -o test37
./test37 > simulations37.csv
```
