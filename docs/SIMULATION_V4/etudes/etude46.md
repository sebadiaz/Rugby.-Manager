# Rugby Manager 0.46 — Le même essai, cinq réactions

**Décision pour le moteur.** Donner au défenseur un repère tactique par défaut, par exemple « Monte si ton intérieur est couvert ». Garder séparées la réaction du joueur et l’estimation qu’en fait l’entraîneur. Tester une intervention ciblée quand plusieurs observations permettent d’identifier la réaction. Une estimation erronée peut annuler le gain de la personnalisation.

## Lecture

Ce prototype autonome isole la première décision individuelle après le choc. Le défenseur choisit de monter ou de conserver sa position. Une montée est une initiative. Le choix est juste si le joueur sélectionne la réponse attendue dans la scène. La réussite correspond à une intervention efficace sans faute. Un joueur peut rattraper une erreur de placement ou manquer une intervention bien choisie. Les fautes sont comptées sur toutes les scènes.

Le cas central associe fatigue, pression et expérience élevées à une faible régulation émotionnelle. Une montée est nécessaire une fois sur deux. Chaque réglage utilise les mêmes 50 000 scènes aléatoires. Le témoin sans choc conserve l’effet de la pression et de la fatigue. Les cinq profils décrivent des réactions possibles et sont pondérés à égalité pour les comparaisons entre consignes.

## Sans intervention, résultats en % 

| Cas | Montée | Choix juste | Faute | Réussite |
|---|---:|---:|---:|---:|
| Sans choc | 50,23 | 73,54 | 3,67 | 71,48 |
| Combativité | 57,77 | 78,64 | 4,33 | 74,46 |
| Doute | 32,65 | 59,64 | 3,35 | 59,05 |
| Prise de risque | 82,76 | 67,05 | 6,22 | 69,87 |
| Concentration | 49,88 | 94,58 | 3,26 | 78,55 |
| Colère | 70,30 | 61,08 | 13,23 | 61,90 |

## Réussite après le choc en % 

| Cas | Silence | Stimuler | Apaiser | Repère tactique |
|---|---:|---:|---:|---:|
| Combativité | 74,46 | 70,80 | 74,27 | 76,36 |
| Doute | 59,05 | 64,22 | 51,89 | 58,59 |
| Prise de risque | 69,87 | 66,96 | 69,66 | 72,50 |
| Concentration | 78,55 | 78,84 | 75,28 | 79,08 |
| Colère | 61,90 | 56,62 | 66,20 | 64,86 |

## Variation de la réussite en points, sans intervention 

| Cas | Frais au lieu de fatigué | Pression réduite | Expérience réduite | Régulation élevée |
|---|---:|---:|---:|---:|
| Combativité | 6,83 | 0,96 | -2,00 | -0,30 |
| Doute | 14,04 | 5,61 | -2,07 | 5,13 |
| Prise de risque | 7,95 | 2,42 | -1,44 | 1,27 |
| Concentration | 10,59 | -0,97 | -1,97 | -2,39 |
| Colère | 4,38 | 6,17 | -1,87 | 5,55 |

## Réussite selon la fréquence des montées nécessaires en % 

| Cas | Silence | Stimuler | Apaiser | Repère tactique | Adapté | Profil exact à 70 % |
|---|---:|---:|---:|---:|---:|---:|
| 25 % | 67,53 | 65,20 | 66,50 | 69,75 | 70,95 | 69,92 |
| 50 % | 68,76 | 67,49 | 67,46 | 70,28 | 71,67 | 70,73 |
| 75 % | 70,10 | 69,82 | 68,49 | 70,85 | 72,39 | 71,56 |

Règle par profil retenue dans le scénario central, dans l’ordre du premier tableau — Repère tactique, Stimuler, Repère tactique, Repère tactique, Apaiser.

Avec identification parfaite, la règle dépasse la meilleure consigne uniforme dans 39 des 47 autres contextes. Écart moyen en points 0,56 (minimum -0,81 , maximum 1,613 ).

Avec 70 % de profils correctement identifiés, la règle dépasse la meilleure consigne uniforme dans 20 des 47 autres contextes. Écart moyen en points -0,114 (minimum -1,141 , maximum 0,718 ).

## Variante prudente à 70 % de reconnaissance

La variante prudente personnalise seulement si fatigue et pression sont élevées. Elle donne un repère tactique dans les autres cas. Comparaison sur les 47 variantes hors scénario central, à poids égaux.

| Repère fixe | Personnalisation continue | Variante prudente | Meilleur choix uniforme par contexte |
|---:|---:|---:|---:|
| 76,27 | 76,24 | 76,31 | 76,35 |

## Interprétation

Chez le joueur qui doute, stimuler donne 3 125 gains et 539 pertes face au silence, soit 2 586 réussites nettes de plus. Chez le joueur en colère, cette même action coûte 2 639 réussites nettes et provoque 1 511 fautes supplémentaires. Apaiser ce dernier ramène les fautes de 13,23 à 8,71 %.

L’écart entre variante prudente et repère fixe est de 0,04 point après arrondi. Il est trop faible pour justifier une règle complexe sur ces seules simulations. La variante prudente a été proposée après examen des résultats. Les 47 variantes réutilisent les mêmes tirages et les mêmes équations. Elles mesurent la sensibilité aux paramètres et ne constituent pas une validation externe.

## Hypothèses et reproduction

Le fichier CSV contient 1 920 lignes. Les cinq profils sont numérotés de 0 à 4 dans l’ordre du premier tableau, hors témoin. Les quatre options de coaching sont numérotées de 0 à 3 dans l’ordre du deuxième tableau. Fatigue, pression, expérience, régulation et choc valent 0 ou 1. Le besoin de monter vaut 0,25, 0,50 ou 0,75. Après le nombre de scènes, les six colonnes sont des effectifs. Les gains et pertes comparent chaque scène à son équivalent sans message.

| Réaction | Énergie | Attention | Tendance à monter | Colère |
|---|---:|---:|---:|---:|
| Combativité | 0,55 | 0,10 | 0,15 | 0,05 |
| Doute | −0,55 | −0,28 | −0,35 | 0 |
| Prise de risque | 0,40 | −0,08 | 0,70 | 0,15 |
| Concentration | 0,10 | 0,42 | 0 | 0 |
| Colère | 0,80 | −0,25 | 0,40 | 0,85 |

Ces coefficients hypothétiques sont multipliés par zéro sans choc, par 0,70 à basse pression ou par 1 à haute pression. Une régulation élevée réduit toutes les réactions de 35 %, y compris les réactions utiles. Cette convention explique la baisse de performance du profil concentré lorsque la régulation augmente. Le moteur gagnerait à distinguer la maîtrise des impulsions de la capacité à préserver l’attention.

Les messages sont reçus à 80 %. Stimuler accroît énergie et initiative. Apaiser baisse énergie, initiative excessive et colère. Le repère tactique augmente l’attention et réduit les biais de décision et l’énergie. La performance physique est maximale à une énergie de 0,20 par construction. L’expérience améliore le signal perceptif. Les équations sont dans le C++. Avec 70 % de reconnaissance, chaque autre réaction reçoit 7,5 % de probabilité de confusion. Le mélange est calculé exactement, indépendamment de la réception du message.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror reactions46.cpp -o simulation
./simulation > grille46.csv
python3 analyse46.py
```

Les contrôles vérifient que le profil n’a aucun effet sans choc, que faute et réussite sont incompatibles, et que les écarts appariés correspondent aux différences brutes.

## Données nécessaires

[Emotions and performance in rugby](https://pmc.ncbi.nlm.nih.gov/articles/PMC6834972/) relie des émotions rapportées par des professionnels à des performances évaluées sur vidéo. [Perceived impact of anger and anxiety on sporting performance in rugby players](https://www.sciencedirect.com/science/article/pii/S1469029206000768) examine la perception des joueurs. Une émotion jugée utile par le joueur peut coexister avec une baisse de performance observée. Ces travaux ne calibrent ni les profils ni les effets des consignes.

Pour valider le modèle, recueillir séparément le ressenti du joueur, l’estimation du staff avant l’action et l’évaluation tactique d’un observateur ignorant les deux premières réponses. Relever le message, la couverture intérieure, l’initiative et la faute. Estimer les confusions réelles entre réactions avec plusieurs observations par joueur et réserver des matchs complets à la validation.
