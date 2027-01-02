# Rugby Manager • 1.39 • Une marge de 40 cm aide-t-elle le 9 ?

La réponse dépend de la précision. Sur 5 000 nouvelles scènes appariées (graine 13910), la marge de [1.38](etude138.md) récupère 291 trajectoires et en perd 140. Le gain net vaut 3,02 points. Avec un geste parfait, la marge pénalise au contraire le receveur qui accélère.

| Erreur par axe | Récupérées | Perdues | Gain en points et intervalle à 95 % |
|---|---:|---:|---:|
| Aucune | 18 | 273 | −5,10 [−5,75 à −4,45] |
| 35 cm | 291 | 140 | +3,02 [+2,21 à +3,83] |
| 85 cm | 97 | 96 | +0,02 [−0,53 à +0,57] |

Le [contraste](../../../server/etudes/tempo/contraste.py) compare directement la visée accélérée avec et sans marge. Les intervalles utilisent 1,96 erreur standard sur les différences par scène. Les bornes du CSV principal ont une autre référence, la position au lâcher. Elles décrivent uniquement la variabilité des simulations.

## Temps de préparation et fatigue

Sur la graine 13909, avec la marge et une erreur de 35 cm, les proportions accessibles passent de 67,80 % au lâcher immédiat à 57,80 % après 200 ms et 43,90 % après 400 ms. Les proximités défensives comptées passent de 111 à 493 puis 1 105.

À 200 ms, réduire de 20 % les vitesses et accélérations défensives porte la part accessible à 59,44 %. Ralentir uniquement le passeur et le receveur la porte à 68,32 %. Ce dernier effet provient en partie de la géométrie. Le receveur dépasse moins souvent la cible et les ballons hors de portée passent de 1 261 à 848. Avec une erreur de 85 cm en plus du ralentissement offensif, la part accessible tombe à 32,10 %. Ce test ne permet pas de conclure que la fatigue améliore le jeu. Les coefficients sont des hypothèses et le modèle ne valorise pas les mètres gagnés après réception.

## Décision pour la simulation

Éviter une marge universelle. Comparer les cibles en tenant compte de la dispersion du passeur et de la capacité du receveur à ajuster sa course. Le contrôle prioritaire est de remplacer la barrière fixe au point de lâcher par une trajectoire relative au passeur et de vérifier le mouvement des mains. Cela permettra de mesurer la part du gain imputable à la convention géométrique.

## Reproduction

Dans [server/etudes/tempo](../../../server/etudes/tempo), avec Python 3.10 ou supérieur sans dépendance externe, exécuter

```sh
python3 mouvement.py
python3 contraste.py
python3 -m unittest -v test_mouvement
```

[Tests](../../../server/etudes/tempo/test_mouvement.py) · [CSV](../../../server/etudes/tempo/resultats_mouvement.csv). Les lignes de largeur 0 agrègent les quatre largeurs. Les colonnes de rayon et de portée permettent de tester séparément les proximités et la tolérance de réception.
