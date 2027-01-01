# Rugby Manager • 1.32 • Le défenseur apprend à tromper le 9

Le 9 suit-il souvent le premier pas du défenseur ? Dans ce cas, le défenseur peut en tirer parti en indiquant un côté puis en fermant l’autre. On reprend les deux couloirs de [1.30](etude130.md) et les règles de lecture de [1.31](etude131.md). Cette fois, le défenseur révise sa probabilité de feinte après chaque duel visible.

## Deux mémoires indépendantes

Avant le duel, le défenseur compte, parmi ses quatre dernières observations, les fois où le choix du 9 est compatible avec le premier pas. Sur n observations dont s compatibles, il feinte avec une probabilité de 0,15 + 0,70 × (1 + s) / (2 + n). Il commence à 50 %. Avec quatre réactions identiques, il atteint 73,33 % ou 26,67 %. Le témoin fixe conserve 50 % à chaque duel.

Le défenseur choisit avant de connaître la décision courante du 9. Il observe ensuite le couloir joué et déduit le côté que le 9 a considéré fermé, hypothèse possible dans ce modèle à deux options. Il ignore si le 9 a attendu. De son côté, le 9 peut mémoriser les quatre dernières discordances observées entre le premier pas et le côté fermé. Chacun met sa mémoire à jour seulement après la décision.

## Résultats sur 5 000 séquences de 24 duels

Graine 13209, visibilité complète. Une lecture correcte vaut 1. Attendre retranche 0,10. La colonne fixe applique la même règle du 9 face au défenseur qui ne s’adapte pas.

| Règle du 9 | Feintes adverses | Bonnes lectures | Attentes | Utilité face au défenseur adaptatif | Utilité face au défenseur fixe |
|---|---:|---:|---:|---:|---:|
| Premier pas | 71,33 % | 28,67 % | 0 % | 0,287 | 0,503 |
| Quatre observations | 55,87 % | 46,29 % | 0 % | 0,463 | 0,503 |
| Attente sélective | 53,35 % | 67,75 % | 69,63 % | 0,608 | 0,630 |
| Attente systématique | 49,76 % | 79,89 % | 100 % | 0,699 | 0,699 |

Le défenseur adaptatif fait perdre au 9 qui croit toujours le premier mouvement 21,58 points de lecture [21,35 à 21,81]. Avec la mémoire courte, la perte tombe à 3,96 points [3,68 à 4,24]. Le bénéfice de cette mémoire dépend du comportement adverse. Face au témoin à 50 %, les deux lectures immédiates font pratiquement jeu égal.

L’attente systématique bénéficie d’un indice tardif indépendant des feintes, fiable à 80 % et peu coûteux. Elle constitue un témoin favorable. La règle sélective conserve le modèle de confiance de 1.31 et ne sait pas que le défenseur apprend. Aucune trajectoire ne permet encore de savoir si le deuxième appui serait observable avant la fermeture du couloir.

[Étude 133 et contrôles](etude133.md) · [Code](../../../server/etudes/tempo/reciproque.py) · [CSV](../../../server/etudes/tempo/reciproque.csv)
