# Rugby Manager • 0.92 — Préparer la passe sous tentative d’arrachage

Dans le prototype, la préparation anticipée augmente les occasions de sortie du ballon. Son coût dépend du moment où le défenseur tire sur le ballon et de la capacité du porteur à différer le geste. Toutes les valeurs proviennent d’une grille synthétique.

## Comparaison sur les mêmes duels

| Stratégie | Ballon gardé | Ballon sorti dans le créneau | Arraché |
|---|---:|---:|---:|
| 0. Protection continue | 83,95 % | 0 % | 16,05 % |
| 1. Préparer après stabilisation | 62,41 % | 17,96 % | 19,64 % |
| 2. Anticiper de 80 ms | 51,42 % | 27,61 % | 20,97 % |
| 3. Anticiper et attendre la fin exacte d’une traction visible | 54,76 % | 27,15 % | 18,09 % |
| 4. Anticiper et estimer la durée à 120 ms | 53,73 % | 27,86 % | 18,40 % |
| 5. Même estimation avec détection retardée de 60 ms | 51,65 % | 27,96 % | 20,38 % |

Les 405 combinaisons avec traction sont équipondérées. Chacune réutilise les 19 035 scènes nécessitant deux appuis de la version 0.91. Le mode 4 perd moins de ballons que le mode 1 dans 159 combinaisons, autant dans 192 et davantage dans 54. Sa moyenne favorable ne justifie donc pas une règle universelle.

Le passage du mode 4 au mode 5 ajoute 1,98 point d’arrachages. La détection n’est testée qu’au début du geste. Avec une détection retardée, une traction déjà terminée est ignorée. Si elle survient en cours de geste, l’agent ne peut pas encore annuler la passe.

## Le moment du duel

Pour une traction de 90 pendant 120 ms, une prise de 100 et un seuil de 2 500, voici les pertes sur 19 035 scènes par ligne et par mode.

| Début après contact | Attendre la stabilité | Anticiper | Anticiper et différer, mode 4 |
|---|---:|---:|---:|
| 200 ms | 0 | 0 | 0 |
| 300 ms | 306 | 2 322 | 945 |
| 400 ms | 2 954 | 3 968 | 2 644 |
| 500 ms | 2 771 | 2 434 | 2 434 |
| 600 ms | 0 | 0 | 0 |

La préparation précoce déplace la période d’exposition. Pour cette intensité, la protection continue résiste entièrement. Le ballon déjà sorti ne peut plus être arraché au porteur.

## Hypothèses et limites

Le geste dure 160 ms, dont 80 de préparation et 80 d’exécution. Le porteur vise la première sortie admissible. Pendant le geste, sa résistance est fixée à 60 % de la prise protégée. L’indice cumulé est la somme sur les millisecondes de la partie positive de traction moins résistance. Au seuil, le ballon est attribué au défenseur. Ce sont des points de jeu, sans équivalence en newtons. Ni la réduction à 60 % ni les seuils ne sont calibrés.

Traction de 70, 90 ou 110 points pendant 80, 120 ou 160 ms, début entre 200 et 600 ms par pas de 100. Prise de 80, 90 ou 100 points. Seuil de 1 500, 2 500 ou 3 500 points·ms. Les modes adaptatifs retardent la préparation si une traction est détectée à l’instant prévu pour commencer. Si le nouveau créneau est impossible, le ballon reste protégé. Le calcul suppose connus le blocage du bras, le retour à l’équilibre et le créneau du soutien. Il observe les protections jusqu’à 900 ms. Le mode 3 connaît la durée exacte mais ne cherche pas la meilleure décision possible.

Une sortie n’implique aucune réception. Un ballon gardé ne garantit pas la conservation au ruck. La prise adverse est modélisée par un seuil unique, sans ballon libre, arbitrage ni chute. Aucun effet de fatigue ou de personnalité n’est estimé. Le prochain test utile consiste à autoriser une annulation pendant les 80 ms de préparation avec un coût pour remettre le ballon à l’abri.

## Reproduction

Compiler avec `g++ -std=c++17 -Wall -Wextra -O3 test92.cpp -o test92`, puis lancer `./test92 > essais92.csv` et `python3 bilan92.py` avec pandas. Les 3 240 lignes incluent les témoins à traction nulle, exclus du bilan principal. Le test vérifie les 133 407 lignes de référence de 0.91, les partitions des issues et la reproduction sans traction. Le prototype reste indépendant du dépôt de jeu.
