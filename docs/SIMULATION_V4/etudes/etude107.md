# Rugby Manager • 1.07 • Quels jeunes le recruteur laisse-t-il passer ?

## Décision pour le moteur

Distinguer le niveau actuel, la projection à 27 ans et l’incertitude sur le rythme de maturation. Un recruteur peut évaluer correctement un joueur aujourd’hui tout en se trompant sur sa carrière. Le plafond réel reste caché. L’âge de maturation est ici une variable fictive de développement de la maîtrise, sans signification médicale.

## Test à budget constant

Sur les 6 000 profils de la version 1.06, 4 000 servent à ajuster les régressions et 2 000 à évaluer les choix. À chaque essai, le club signe 200 joueurs. On compte combien figurent parmi les 200 meilleurs à 27 ans sur ce même ensemble de test. Parmi les 418 profils tardifs, 25 atteignent ce groupe. Ces effectifs restent fixes. Chaque cellule est la moyenne de 100 tirages des erreurs d’évaluation.

| Trois évaluations par joueur | Repérés à 20 ans sur 200 | Dont tardifs sur 25 | Repérés à 22 ans sur 200 | Dont tardifs sur 25 |
|---|---:|---:|---:|---:|
| Trois notes récentes, moyenne | 96,72 | 5,09 | 122,59 | 3,85 |
| Une note par saison sur trois ans, régression ridge | 83,59 | 5,10 | 113,75 | 3,95 |
| Deux notes récentes et maturité, erreur type de 0,5 an | 91,77 | 6,77 | 119,94 | 7,90 |
| Deux notes récentes et maturité, erreur type de 1 an | 91,78 | 6,07 | 118,92 | 6,21 |
| Deux notes récentes et maturité, erreur type de 2 ans | 91,61 | 5,41 | 117,92 | 4,68 |

À 22 ans, remplacer une des trois notes par une estimation précise de la maturité retrouve 4,05 tardifs supplémentaires mais perd 6,70 autres futurs membres du groupe de tête. Le bilan est de −2,65 joueurs. Le niveau final moyen des 200 recrues passe de 86,14 à 86,05. Le modèle signe aussi plus de joueurs tardifs, 13,42 contre 4,33. La proportion de ces recrues tardives qui atteignent le groupe de tête diminue donc.

### Pourquoi les mesures répétées comptent

Dans le scénario central, l’écart-type d’une note vaut trois points indépendamment de l’âge. Une moyenne de trois observations contemporaines atténue ce bruit. Avec des observations plus précises (un point), à 20 ans, la régression sur trois saisons passe devant, 113,53 contre 107,87. À 22 ans elle reste derrière, 131,66 contre 134,49. La valeur de l’historique dépend donc du moment du recrutement et de la qualité des observations.

Même en classant les joueurs selon leur niveau actuel parfaitement connu à 22 ans, on ne retrouve que 138 des 200 meilleurs à 27 ans, dont 4 des 25 tardifs. Cette référence ne représente pas un maximum théorique pour les autres modèles.

## Méthode et limites

Tous les profils suivent le même calendrier de titularisations, 4, 6, 10, 14 et 16 de 18 à 22 ans, puis 14 par saison jusqu’à 27 ans. Le mentor vaut 0,8. Les cinq premières saisons reproduisent la trajectoire progressive de la version 1.06. La maturation suit une logistique individuelle dont le milieu atteint au moins 21,5 ans pour les profils tardifs. Le niveau croît par fraction de la marge au plafond, avec pénalité de surcharge et sans régression. L’âge de maturation simulé est indépendant du plafond initial.

Les modèles ridge minimisent l’erreur quadratique sur le niveau à 27 ans avec pénalité 10 sur les coefficients standardisés à partir de l’ensemble d’apprentissage. Les notes utilisent des erreurs normales indépendantes. La maturité estimée est le milieu de la courbe augmenté d’une erreur normale. Le coût égal d’une estimation de maturité et d’une note est supposé. Les erreurs sont partagées entre variantes pour comparer les décisions. Le classement à 27 ans est indépendant des signatures, aucune recrue ne change d’environnement.

Il s’agit d’une seule population simulée. Les 100 répétitions ne font varier que le bruit de mesure. Le petit nombre de tardifs parmi les meilleurs et la forme imposée aux trajectoires limitent la généralisation. Ni les notes ni la précision de l’estimation de maturité n’ont été calibrées sur des joueurs réels. Le test ne mesure pas l’effet d’un transfert, d’une blessure ou d’un changement d’entraîneur.

## Reproduction

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 recrutement.py`. Le script regénère les profils à partir de la graine 106 et les erreurs avec la graine 107. essais.csv détaille les tirages, bilan.csv contient les moyennes et exemple.csv montre les sélections du premier tirage central. Dans les noms de colonnes, actuel désigne les trois notes récentes, deux est un contrôle à deux notes et niveau_exact le classement sans erreur de mesure.
