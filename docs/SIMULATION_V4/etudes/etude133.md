# Rugby Manager • 1.33 • Qui profite des actions mal vues ?

Le 9 ne met sa mémoire à jour que lorsqu’il voit quel couloir a finalement été fermé. Le défenseur apprend seulement lorsqu’il observe la réponse du 9. Les masques sont indépendants. Ils portent sur le retour d’information après la décision, sans altérer la perception du premier pas.

## Distinguer une habitude exploitable d’une simple série de feintes

On prend deux séquences indépendantes, puis on rejoue pour chaque 9 la suite des feintes que le défenseur avait produite face à l’autre 9. Les fréquences et l’ordre des feintes dans chaque suite sont conservés. Le lien avec les réactions particulières du joueur est rompu. Le témoin fixe de [1.32](etude132.md) changeait aussi la fréquence des feintes.

Graine 13309, 5 000 séquences de 24 duels par condition. Les deux joueurs gardent quatre observations. Le 9 décide immédiatement selon sa mémoire courte.

| Issues vues par le 9 | Réponses vues par le défenseur | Bonnes lectures en interaction | Après échange des suites | Écart en points |
|---:|---:|---:|---:|---:|
| 100 % | 100 % | 46,11 % | 46,11 % | 0,00 |
| 40 % | 100 % | 37,88 % | 46,21 % | −8,33 |
| 100 % | 40 % | 49,11 % | 49,11 % | 0,00 |
| 40 % | 40 % | 43,56 % | 47,85 % | −4,29 |

Quand le 9 voit tout, la règle immédiate ne dépend que de la suite de feintes. Une permutation de suites entières conserve donc exactement la moyenne. Ce zéro est une propriété du témoin. Quand seul le 9 voit mal, sa mémoire peut rester bloquée sur une réaction que son adversaire exploite. Le coût propre à l’appariement est alors de 8,33 points [7,95 à 8,71]. Le reste de l’écart avec un défenseur fixe doit être distingué de cet effet.

## La durée de mémoire du défenseur change le résultat

Avec visibilité complète et une mémoire défensive de 1, 4 puis 12 réponses, le 9 à mémoire courte lit correctement 43,63 %, 46,11 % puis 48,50 % des duels. Face à un 9 qui croit toujours le premier mouvement, ces taux sont respectivement de 38,79 %, 28,53 % et 23,94 %. La formule rapproche davantage les petites mémoires de 50 %. La réactivité et l’intensité de la feinte varient donc ensemble. Pour les isoler, un prochain test devra fixer la plage des probabilités pour toutes les tailles de mémoire.

## Reproduction et portée

Depuis [server/etudes/tempo](../../../server/etudes/tempo), avec Python 3.10 ou supérieur sans dépendance externe, exécuter

```sh
python3 reciproque.py
python3 -m unittest -v
```

[CSV](../../../server/etudes/tempo/reciproque.csv) · [Tests](../../../server/etudes/tempo/test_reciproque.py). Les lignes de 1 à 24 résument les trois périodes et ne doivent pas être ajoutées aux autres lignes. Les gains sont des différences d’utilité du 9. Les intervalles à 95 % utilisent 1,96 erreur standard sur les 5 000 différences appariées pour le témoin fixe et sur 2 500 moyennes de paires pour la permutation. Les données sont synthétiques. Le modèle n’estime ni la fréquence réelle des duels répétés ni le nombre d’interceptions.
