# Rugby Manager • 1.03 • Qui récupère le numéro ?

## Ce que montrent les compositions

Dans 2 618 changements de titulaire, on suit le numéro du joueur sortant A. Le joueur B le prend au match suivant. Un match plus tard, trois issues sont possibles au même numéro.

| A avant sa sortie | B avait débuté récemment | A reprend | B reste | Un troisième arrive | Cas |
|---|---|---:|---:|---:|---:|
| Série courte | Non | 28,3 % | 38,8 % | 33,0 % | 400 |
| Série courte | Oui | 23,8 % | 59,5 % | 16,7 % | 1 275 |
| Au moins trois départs consécutifs | Non | 47,1 % | 38,6 % | 14,3 % | 712 |
| Au moins trois départs consécutifs | Oui | 45,9 % | 39,8 % | 14,3 % | 231 |

La série courte correspond à une ou deux titularisations consécutives. A est titulaire au match M puis absent du XV à M+1. B est absent du XV à M, puis prend le numéro de A à M+1. B est dit récent s’il était titulaire à M−1 ou M−2, à n’importe quel poste. L’issue est mesurée à M+2. Les retours de A à un autre numéro sont possibles, y compris si B reste.

### Interaction des deux historiques

Pour une série courte, l’écart de maintien de B selon son passé récent atteint +20,7 points. Après une série longue il est de +1,2 point. La différence des écarts atteint +19,5 points, avec un intervalle bootstrap à 95 % de +10,7 à +29,3. L’interaction porte surtout sur la troisième option (−16,3 points, intervalle de −24,1 à −9,0). Pour la reprise du numéro par A, l’écart est de −3,2 points (−9,8 à +4,0). Un effet sur cette reprise reste incertain.

L’interaction de maintien est positive dans les deux compétitions. Aux numéros 8, 9 et 10 réunis, elle atteint +31,8 points (intervalle de +12,5 à +50,8). Prudence, une case n’a que 35 observations. Ces données ne permettent pas une estimation précise pour chaque poste.

### Données et limites

Les extraits locaux de [Rugby-Data](https://github.com/transientlunatic/Rugby-Data) couvrent partiellement le NPC 2021–2025 et le Super Rugby Pacific 2022–2025 pour les fenêtres exploitables. Les 3 147 sorties suivies de l’étude 102 donnent 2 618 cas après exclusion de 529 déplacements internes de B déjà titulaire à M. Les cinq XV d’une même équipe et saison doivent être complets dans les extraits. Noms normalisés, homonymes et matchs manquants peuvent fausser les identités ou l’ordre réel. Le numéro est un indicateur du rôle, pas une preuve de concurrence directe.

Les intervalles proviennent de 10 000 rééchantillonnages des 26 couples compétition-équipe, toutes saisons du club regroupées. Analyse exploratoire sans ajustement pour blessures, fatigue, adversaire ou disponibilité. Les équipes adverses peuvent être dépendantes. Ces compositions ne mesurent ni favoritisme, ni mérite, ni conflit.

## Expérience distincte sur la circulation d’un désaccord

Sur 240 vestiaires synthétiques de 45 joueurs, on place une impulsion de valeur 1 chez un joueur à la fois. Après six échanges, on somme le signal hors de son groupe. On compare la moyenne du joueur de plus forte centralité d’intermédiarité à celle de toutes les sources possibles. Ce joueur n’est pas nécessairement capitaine. Chaque tour conserve la moitié du signal individuel et ajoute 0,4 fois le signal transmis par les liens pondérés.

| Règle de transmission | Vestiaire cloisonné | Vestiaire ouvert |
|---|---:|---:|
| Chaque joueur partage une quantité fixe entre ses contacts | ×1,67 | ×1,09 |
| Chaque joueur répartit son attention entre ses contacts | ×2,43 | ×1,71 |

Avec une quantité émise fixe, en milieu cloisonné, le signal reçu par tous les autres reste très proche (0,475 contre 0,477), mais sa part hors du groupe augmente (sommes de 0,165 contre 0,099). Le joueur central change surtout les destinataires. Avec une attention fixe, les joueurs très écoutés peuvent aussi accroître le total. La propagation est linéaire et ne mesure aucune adhésion au désaccord.

## Proposition pour le moteur

1. Déterminer les joueurs disponibles puis comparer A, B et les autres candidats au poste. Vérifier la répartition des trois issues sur une saison de test.
2. Calculer séparément l’écart entre le rôle attendu et le rôle attribué. L’absence du XV ne suffit pas à déclencher un sentiment d’injustice.
3. Distinguer entendre une critique et y adhérer. Tester la même décision en faisant varier uniquement la position sociale du joueur. Conserver un budget d’émission fixe pour isoler l’effet du réseau.

## Reproduction

Installer les dépendances avec `python3 -m pip install -r requirements.txt`. Exécuter `python3 reconstruire.py`, `python3 analyse.py` puis `python3 diffusion.py`. Le premier reconstruit duels.csv à partir des XV pseudonymisés par équipe et saison dans xv.json. Le deuxième exclut les déplacements, produit bilan.csv et affiche les intervalles. Le dernier reproduit les réseaux et écrit diffusion.csv. Le script extraction.py documente uniquement la préparation depuis les fichiers .mini originaux non inclus. Les références sont dans sources.json.
