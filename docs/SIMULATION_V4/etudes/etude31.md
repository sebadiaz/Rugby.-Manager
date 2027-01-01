# Rugby Manager 0.31 — Une note globale suffit-elle ?

**Recommandation.** Afficher séparément l’implication dans la circulation du ballon et l’efficacité des courses. Garder la réaction au retard au score comme information contextuelle. L’étude ne permet pas d’attribuer sept notes psychologiques aux joueurs.

## Mesures et population

Les trois tables de travail initiative_joueurs.csv, centralites_joueurs.csv et percussion_joueurs.csv ont été rapprochées par identifiant, avec correspondance de poste pour les deux dernières. Les tables de passes et de percussion figurent dans les [chronologies du projet](https://github.com/sebadiaz/Rugby.-Manager/tree/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies). Le fichier panel31.csv fourni reprend les colonnes utiles sans noms ni identifiants. Chaque ligne représente un joueur observé en 2017 et en 2018.

Au moins 20 occasions par état du score (mené ou non) et par saison, données complètes et au moins trois joueurs par poste. L’échantillon principal rassemble 155 joueurs sur 15 postes. La colonne minimum permet de reproduire les seuils de 30 et 40. Les joueurs disparus de l’échantillon la saison suivante sont exclus. Les résultats décrivent les joueurs suivis et ne prédisent pas leur sélection.

## Stabilité au même poste

Pour chaque saison, soustraire la moyenne du poste puis diviser par l’écart-type global des résidus. Calculer les corrélations entre saisons. Les p ajustées par Holm couvrent neuf tests bilatéraux fondés sur 9 999 permutations des lignes de 2018 à l’intérieur des postes. Les clubs peuvent introduire une dépendance résiduelle.

| Mesure | Corrélation | p ajustée |
|---|---:|---:|
| Premier porteur après ruck | 0,544 | 0,0009 |
| Part des passes reçues | 0,487 | 0,0009 |
| Part des passes émises | 0,413 | 0,0015 |
| Mètres au-delà de la prévision de contexte | 0,280 | 0,0111 |
| Écart de fréquence des courses de 10 m ou plus | 0,113 | 0,5790 |
| Écart de fréquence des courses à zéro mètre | 0,416 | 0,0009 |
| Variation ajustée du rôle de premier porteur quand l’équipe est menée | −0,084 | 0,5790 |
| Implication, somme des trois premières mesures standardisées | 0,585 | 0,0009 |
| Efficacité, mètres + longues courses − courses à zéro, standardisés | 0,319 | 0,0015 |

Les deux scores sont corrélés à −0,254 en 2017 et −0,205 en 2018. Une forte implication peut aussi refléter les consignes ou les tâches difficiles confiées au porteur. Aucun malus entre les deux notes n’est justifié. La fréquence des longues courses est peu stable et son poids égal dans le second score reste un choix exploratoire.

## Comparaison des profils

Chaque joueur est retiré à son tour. Les autres servent à estimer les moyennes par poste, les échelles et la relation entre les sept indicateurs de 2017 et les sept de 2018. Une régression Ridge multivariée avec pénalité 15 est contrainte à transmettre l’information par un à sept axes prédictifs. Le modèle à deux scores fixes utilise uniquement les deux sommes définies ci-dessus en 2017 et ajuste les sept sorties sur les autres joueurs. L’erreur est la moyenne des erreurs quadratiques standardisées sur joueurs et sorties. Plus elle est faible, mieux c’est.

| Modèle | 155 joueurs | 143 joueurs | 123 joueurs |
|---|---:|---:|---:|
| Seuil par situation et saison | 20 | 30 | 40 |
| Moyenne du poste | 1,2625 | 1,2857 | 1,3319 |
| Un axe appris | 1,1634 | 1,1793 | 1,2334 |
| Deux axes appris | 1,1259 | 1,1427 | 1,2040 |
| Deux scores fixes | 1,1262 | 1,1394 | 1,1892 |
| Sept axes | 1,1153 | 1,1295 | 1,2088 |

Les deux axes appris réduisent l’erreur de 3,2 % par rapport à un axe au seuil principal. Le gain concerne 14 postes sur 15 en moyenne par poste. Le passage de deux à sept axes améliore l’erreur de moins de 1 % au seuil principal. Six axes donnent le minimum de la grille à ce seuil (1,1149). Le rang exact n’est pas établi. Le gain des deux axes concerne surtout le rôle de premier porteur. Ces comparaisons sont exploratoires et sans test de supériorité.

Cette validation laisse de côté un joueur, pas une saison entière. Les données 2018 des autres joueurs servent à l’estimation. Les ajustements de contexte fournis en entrée n’ont pas été réestimés à chaque retrait. Un test prospectif demanderait une troisième saison indépendante. Les axes prédictifs ne constituent pas une analyse factorielle confirmatoire des capacités mentales.

## Comment mesurer les sept dimensions

La [thèse de Sebastian Sherwood, université de Waikato](https://researchcommons.waikato.ac.nz/entities/publication/3568cfc1-c70c-4cb9-85b9-80527892351f) rapporte que l’expérience allait avec un meilleur rappel de configurations structurées sans que ce rappel prédise les décisions sur le terrain. Elle distingue aussi l’anticipation des feintes et le contrôle conscient du geste.

Le fichier tests31.csv propose trois épreuves par dimension. Ne pas deviner l’état émotionnel à partir du score. Faire coder les scènes avant de montrer leur résultat, varier les situations, répéter sur deux séances et mesurer séparément la décision et son exécution. Pour les préférences et la personnalité, recueillir des mesures indépendantes avant de tester leurs interactions avec la pression et l’apprentissage. Recueillir l’âge à chaque séance, l’ancienneté, le poste et le temps de jeu. Deux saisons sans âge ne distinguent pas maturation, expérience et sélection.

Comparer sur de nouveaux joueurs un facteur unique, sept facteurs corrélés et un facteur de second ordre reliant ces sept facteurs. Contrôler que les épreuves ont un sens comparable selon l’âge et le poste. Évaluer la prédiction des décisions sur des scènes inédites avant de modifier le moteur. En attendant, garder les scores de rôle dans le rapport de recrutement, sans les réinjecter comme bonus de réussite.

## Reproduction

Avec Python 3, pandas et NumPy, exécuter `python3 analyse31.py` dans le dossier décompressé. Le script affiche les trois seuils et régénère erreurs31.csv et stabilite31.csv au seuil principal. Les lignes numériques du fichier des erreurs sont les rangs, 0 désignant la moyenne du poste.
