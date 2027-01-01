# Rugby Manager 0.28 — Le porteur peut-il exploiter le premier pas du 13 ?

**Décision pour le moteur.** Le porteur doit estimer le temps dont dispose le 15 pour fermer le couloir du soutien avant de passer. Conserver un historique par configuration défensive et tester si le joueur sait reconnaître un changement. Aucune modification du moteur principal.

## Expérience centrale

Sur les mêmes 50 000 scènes, le 15 est placé à l’extérieur. Son retard initial vaut 150 ms et il perd 300 ms supplémentaires si le ballon change de côté. Le porteur a besoin de 120 ms pour lire le 13 et réussit techniquement 95 % des passes en probabilité. Les pourcentages ci-dessous comptent les brèches par situation initiale, pertes de balle comprises dans le dénominateur.

| Règle du 13 | Conserver | Passer si le 13 ferme le couloir perçu du porteur | Ajouter la condition que le soutien soit du côté opposé au 15 |
|---|---:|---:|---:|
| Suivre les épaules | 13,12 % | 26,32 % | 32,94 % |
| Suivre le bassin | 17,62 % | 27,44 % | 39,81 % |
| Couvrir le côté opposé au 15 | 9,58 % | 1,52 % | 10,07 % |
| Attendre la trajectoire | 20,35 % | 20,35 % | 20,35 % |
| Utiliser les épaules vers le côté découvert et le bassin sinon | 11,95 % | 17,94 % | 27,63 % |

Quand le 13 et le 15 se répartissent les couloirs, la passe réflexe crée 248 brèches et en fait perdre 4 277 par rapport à la course. Le total passe de 4 789 à 760. Il y a 1 261 pertes de balle sur 24 972 passes. Avec le filtre sur le 15, les 2 471 passes restantes sont toutes dues à une mauvaise lecture du 13. Le petit gain sur la course ne justifie donc pas d’enseigner au porteur qu’une passe est systématiquement préférable.

Sur les 48 réglages testés, la répartition des couloirs minimise les brèches 48 fois contre la course, 44 contre la passe réflexe et 48 contre la passe filtrée. Ces décomptes dépendent de la géométrie et des seules tactiques proposées. Ils ne mesurent pas une fréquence en compétition.

## Apprentissage au fil des confrontations

Dans 1 000 séries de 50 scènes remélangées, le 13 suit les épaules pendant 25 rencontres puis couvre le côté opposé au 15 pendant 25 rencontres. Chaque règle revoit exactement les mêmes scènes. Le rendement expérimental vaut +1 par brèche, −1 par perte de passe et zéro sinon. Il ignore les mètres gagnés et la suite de la possession.

| Règle offensive | Rendement pour 100 avant changement | Après changement |
|---|---:|---:|
| Course | 13,02 | 9,53 |
| Passe réflexe | 22,90 | −1,15 |
| Passe filtrée par la position du 15 | 31,19 | 9,75 |
| Apprentissage continu | 23,72 | 6,63 |
| Apprentissage avec changement signalé | 23,72 | 7,36 |

Les deux agents apprenants essaient successivement les trois tactiques au début de chaque bloc de dix décisions. Ensuite ils privilégient le plus haut rendement lissé, calculé comme (somme des gains nets + 0,5) / (nombre de décisions + 5). Seule la tactique retenue reçoit un retour. Le dernier agent remet ses compteurs à zéro lorsqu’on lui annonce le changement. Il ne le détecte pas lui-même. Le coût de l’exploration et la brièveté des séries limitent les deux agents. L’écart de 0,73 point après changement est descriptif.

## Modèle et limites

[Correia et coll., 2011](https://pubmed.ncbi.nlm.nih.gov/21334087/) ont étudié des images de matchs de rugby à XV et mis en relation la fermeture de l’espace attaquant–défenseur avec la durée de la passe suivante. Cette référence motive la prise en compte du temps disponible. Tous les coefficients numériques du prototype sont des hypothèses.

Les deux couloirs se trouvent à 0 et 9 m avec une même variation latérale uniforme de ±1 m. Un soutien est toujours disponible en retrait dans l’autre couloir. Changer de côté signifie lui transmettre le ballon. On ajoute 120 ms au temps d’arrivée net du soutien à la ligne, sans calculer le vol du ballon. La passe peut échouer indépendamment des positions. Aucune passe en avant, interception ou seconde passe n’est modélisée séparément.

Le 13 part à 5 m, le 15 à 3 ou 7 m. Les épaules trompent dans 30 % des cas, le bassin donne le bon côté dans 80 % des cas, relativement à la course initiale. Un engagement du 13 est visible 350 ms avant la trajectoire définitive pour les épaules ou la répartition fixe et 170 ms pour le bassin. Sans engagement visible assez tôt, le porteur conserve. S’il observe un départ, il se trompe de sens dans 10 % des cas. Il connaît la position initiale du 15. Le 13 corrige une inversion avec un délai de 120 ms. Les défenseurs se déplacent latéralement à 4–6 m/s, avec une portée de 0,85 m. Le temps restant du 13 va de 350 à 1 000 ms et la profondeur du 15 lui donne 550 à 1 000 ms supplémentaires avant retrait des retards. Une brèche signifie que les deux défenseurs sont hors de portée. Ce résultat ne prédit pas un essai.

Les 48 réglages croisent deux positions du 15, deux retards initiaux (150 ou 600 ms), trois retards supplémentaires sur passe (0, 300 ou 600 ms), deux temps de lecture (120 ou 220 ms) et deux probabilités de réussite (85 ou 95 %). Les 50 000 scènes sont réutilisées. Les feintes sont tirées individuellement, ce qui explique de petits écarts avec les pondérations de la version 0.27.

## Reproduction

Le C++17 produit les deux CSV et vérifie les comparaisons appariées. Dans bilan28.csv, les numéros de défense et d’attaque partent de zéro dans l’ordre du premier tableau. Dans memoire28.csv, les règles 0 à 4 suivent le second tableau. Chaque période contient 25 000 situations par règle. Le mélange des scènes peut varier avec la bibliothèque standard.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror duel28.cpp -o duel28
./duel28 > bilan28.csv
```

Le test suivant devrait masquer ponctuellement le 15, puis permettre au 13 de montrer un faux départ. Il faudra comparer la capacité du porteur à reconnaître le changement sans signal externe et mesurer le coût des erreurs de détection.
