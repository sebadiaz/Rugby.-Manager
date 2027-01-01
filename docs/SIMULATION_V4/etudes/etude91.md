# Rugby Manager • 0.91 — Passer après le deuxième appui

## Une décision à 450 ms

Dans le duel de 0.90 avec contact décalé de 18 cm et bassin initialement neutre, le premier appui arrive à 250 ms, le second à 450 ms. On suppose le bras disponible dès 100 ms et bloqué à partir de 600 ms. Le soutien peut recevoir de 620 à 780 ms. Pour 180 ms de vol, la sortie du ballon doit donc se situer entre 440 et 599 ms inclus après prise en compte du blocage.

La préparation dure 80 ms et l’exécution 80 ms. Le geste final ne commence qu’une fois la stabilité retrouvée. Sans préparation anticipée, la sortie la plus précoce arrive à 610 ms. Anticiper de 40 ms permet une sortie de 570 à 599 ms. Avec 80 ms d’anticipation, la plage devient 530 à 599 ms. Si le bras ne se libère qu’à 450 ms, les trois variantes échouent.

## Comparaison à situations identiques

Les 549 configurations corporelles issues de 0.90 sont croisées avec 81 combinaisons de temps par stratégie. Sur les 235 configurations à deux appuis, cela donne 19 035 situations par stratégie.

| Préparation avant le retour de l’équilibre | Fenêtres ouvertes | Part des situations à deux appuis |
|---|---:|---:|
| 0 ms | 4 885 | 25,66 % |
| 40 ms | 6 256 | 32,87 % |
| 80 ms | 7 376 | 38,75 % |

L’avantage entre 0 et 80 ms atteint 21,28 points quand le bras se libère à 100 ms, 17,87 à 300 ms et 0,11 à 450 ms. Sur les profils à un seul appui, la proportion reste de 51,85 % dans les trois cas. Les scènes sans stabilisation après deux appuis sont exclues par hypothèse du geste étudié. Cela ne permet aucune conclusion sur une passe pendant la chute.

## Incertitude du joueur

Pour chaque scène à deux appuis, le porteur estime séparément l’arrivée du soutien et le blocage du bras. Les erreurs prennent chacune trois valeurs équipondérées (−40, 0, +40 ms), soit neuf variantes par scène. Le délai de vol, la date de libération du bras et la stabilisation restent connus. Le tableau donne les pourcentages sur tous les cas, avec 80 ms d’anticipation.

| Choix | Ordre dans la fenêtre réelle | Ordre hors fenêtre | Renoncement malgré une ouverture | Renoncement sans ouverture |
|---|---:|---:|---:|---:|
| Au plus tôt | 29,53 % | 10,60 % | 3,95 % | 55,93 % |
| Au milieu | 30,91 % | 9,22 % | 3,95 % | 55,93 % |
| Avec marge de sécurité | 23,08 % | 0 % | 15,67 % | 61,25 % |

La règle prudente réduit la plage estimée de réception de 40 ms de chaque côté et avance le blocage de 40 ms. Elle choisit le milieu du reste, ou renonce si la plage est vide. Le zéro hors fenêtre découle de la borne connue des erreurs. Il ne garantit pas la réception. Si un bon ordre vaut +1 et un renoncement 0, le choix prudent dépasse le milieu quand un ordre hors fenêtre coûte plus de 13 400 / 15 793 ≈ 0,85 unité. Cette convention est une analyse de sensibilité, sans valeur de match calibrée.

## Reproduction et limites

Tous les temps sont des hypothèses de jeu. Le bras se libère à 100, 300 ou 450 ms et se bloque à 500, 600 ou 700 ms. Le centre de réception vaut 550, 700 ou 850 ms, avec une tolérance de 80 ms. Le vol dure 120, 180 ou 240 ms. La sortie la plus précoce est le maximum de la stabilisation plus 160 ms moins l’anticipation, de la libération du bras plus 160 ms et du début de réception moins le vol. La dernière sortie est le minimum du blocage moins 1 ms et de la fin de réception moins le vol.

La préparation n’a ici aucun coût physique et ne peut donc que maintenir ou élargir la fenêtre. La disponibilité du bras est imposée, sans interaction mécanique avec le défenseur. Le modèle ne simule ni interception, ni trajectoire réelle du ballon, ni arrachage. Une tentative hors fenêtre ne vaut pas nécessairement perte de possession. Pour la suite, distinguer la décision de préparer le geste, le choix de lâcher le ballon et l’issue de la réception.

Compiler avec `g++ -std=c++17 -Wall -Wextra -O3 test91.cpp -o test91`, puis exécuter `./test91 > essais91.csv` et `python3 bilan91.py` avec pandas et NumPy. Le test vérifie les bornes, la monotonie de l’anticipation et les 549 résultats d’équilibre de référence. Le CSV perception91.csv couvre aussi des erreurs maximales de 0, 20 et 80 ms. Le prototype est indépendant du dépôt de jeu.
