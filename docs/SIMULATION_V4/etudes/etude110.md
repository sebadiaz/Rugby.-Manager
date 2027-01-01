# Rugby Manager • 1.10 • Le 8 change de décision en sortie de mêlée

## Décision proposée

Le 10 a annoncé le jeu au large. Le 8 peut prendre le ballon au ras ou le laisser au 9. Si le 8 part, les deux autres doivent ici passer en soutien. Sinon, ils doivent conserver la combinaison. Chaque agent peut comprendre le changement sans avoir encore le temps de modifier son geste. Conserver dans le journal du moteur l’intention préparée, l’heure de compréhension et la limite de réorientation.

## Quel délai reste-t-il ?

Le tableau porte uniquement sur les vrais départs du 8. Le 9 et le 10 attendent sans anticiper, sont frais et disposent du relais verbal du 9. Leur objectif est de se mettre en soutien à temps. Chaque ligne représente 10 000 situations synthétiques appariées.

| Avance de la décision du 8 sur la sortie du ballon | 9 correct | 10 correct | Tous deux corrects |
|---|---:|---:|---:|
| 250 ms | 9,25 % | 11,04 % | 1,05 % |
| 300 ms | 50,51 % | 21,40 % | 11,12 % |
| 350 ms | 91,33 % | 33,10 % | 30,37 % |
| 400 ms | 99,98 % | 49,77 % | 49,76 % |
| 450 ms | 100 % | 72,38 % | 72,38 % |
| 500 ms | 100 % | 90,70 % | 90,70 % |

À 350 ms, retirer le relais fait passer la réussite commune de 30,37 % à 29,42 %. À 500 ms, elle passe de 90,70 % à 66,35 %. La parole peut arriver trop tard. Le relais est supposé exact et gratuit, il ne peut donc pas dégrader le résultat dans ce prototype.

## Faut-il anticiper ?

À 350 ms, sans fatigue et avec relais, si les deux lisent le même indice précoce fiable à 80 %, la réussite commune sur un départ atteint 86,25 %. Mais si le 8 laisse le ballon au 9, elle tombe de 100 % à 86 %. Si les deux erreurs ont le même coût, anticiper devient préférable quand la fréquence des vrais départs dépasse 14 / (14 + 55,88), soit 20,03 %. À 10 % de départs, attendre donne 93,04 % de réussite commune contre 86,03 % en anticipant. À 40 %, attendre donne 72,15 % contre 86,10 %.

| Fiabilité de l’indice | Seuil de départs avec lecture commune | Lectures indépendantes |
|---|---:|---:|
| 60 % | 39,57 % | 41,51 % |
| 80 % | 20,03 % | 20,98 % |
| 95 % | 5,14 % | 5,50 % |

Dans le cas à 80 % avec vrai départ, le passage de lectures indépendantes à une lecture commune fait baisser les désaccords de 14,64 % à 12,59 %, mais fait monter les erreurs simultanées de 0,23 % à 1,16 %. Les statistiques d’entente seules peuvent donc masquer une erreur partagée.

## Hypothèses du prototype C++17

Le temps zéro correspond à la sortie du ballon. La décision définitive du 8 survient entre 100 et 500 ms avant cet instant. Le 9 reçoit le signal immédiatement. Le 10 le voit après un délai supplémentaire de 0 à 450 ms ou reçoit plus tôt le relais du 9, envoyé après compréhension et transmis en 30 à 90 ms. La lecture définitive est toujours correcte.

Pour chaque agent, les durées sont tirées uniformément en millisecondes entières. Perception de 80 à 160, lecture de 40 à 120 et freinage de 35 à 85 en cas de changement. La fatigue ajoute respectivement 30, 25 et 15 ms. À 350 ms, sans anticipation et avec relais, la réussite commune sur départ passe de 30,37 % à 5,08 % sous cette hypothèse. Les limites de changement sont fixées à −40 ms pour le 9 et +60 ms pour le 10. À égalité exacte, la correction est acceptée. Une préparation erronée devient définitive si la correction arrive trop tard.

Les simulations réutilisent les mêmes 20 000 situations de base, réparties également entre départ et maintien, pour les 432 configurations. Les 8,64 millions d’évaluations ne constituent pas des observations indépendantes. Les fréquences de départ sont des scénarios, sans estimation sur match réel. Les durées, les fiabilités et les coûts sont hypothétiques. Le modèle ne traite ni la possession physique, ni les adversaires, ni la réussite de la passe. Les nouveaux calculs ne sont pas reliés au dépôt du jeu.

## Reproduire et contrôler

Compiler avec `g++ -std=c++17 -Wall -Wextra -Werror -O2 test110.cpp -o test110`, lancer `./test110 > essais.csv` puis `python3 bilan.py`. Aucun paquet Python externe requis. Les assertions vérifient la limite à une milliseconde près, la conservation des effectifs et l’effet du relais. Le fichier coordination.hpp contient la logique des agents. Dans essais.csv, les résultats sont des effectifs par ligne. La colonne ensemble compte deux décisions correctes, desaccord une seule et erreur_commune aucune. Les valeurs de seuils.csv sont des proportions.
