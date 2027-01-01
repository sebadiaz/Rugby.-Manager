# Rugby Manager • 1.37 • Le défenseur peut-il couper une passe ouverte ?

Une passe de 20 m est ouverte au lâcher avec un défenseur à 4 m du segment, à hauteur du milieu de la passe. Le seuil statique vaut 3,6 m. À 8 m/s, le défenseur franchit la ligne de passe en 0,5 s. Le ballon atteint le même point au même instant dans notre projection. Le [test de croisement](../../../server/etudes/tempo/test_fenetre.js) vérifie une distance minimale nulle.

## Comparer deux mesures

L’évaluateur de [1.36](etude136.md) filtre la position au lâcher. Pour tester séparément la proximité pendant le vol, on reprend la durée de projection du moteur, longueur divisée par 20 et bornée entre 0,12 et 1 s. Le ballon avance à vitesse constante. Le défenseur maintient sa direction. On ignore hauteur, accélération, réaction, habileté et changement de cible.

Avec x l’écart signé au lâcher, y la position le long du segment, v la vitesse de montée et u celle du ballon, la distance au carré vaut (x − vt)² + (y − ut)². Son minimum est atteint à (vx + uy) / (v² + u²), borné à la durée du vol. Un contrôle indépendant échantillonne chaque vol retenu en 1 000 intervalles.

## Après 200 ms de préparation

À cet instant, 2 349 passes restent ouvertes. Pour un rayon exploratoire de 1,5 m, 232 passent à proximité du défenseur. Sur les 567 options refusées à cet instant, 139 restent au-delà du rayon. Ces désaccords ne suffisent pas à classer une décision comme erronée.

| Position du défenseur depuis le 9 | Ouvertes | Proximité pendant le vol | Part |
|---|---:|---:|---:|
| Quart | 783 | 5 | 0,64 % |
| Milieu | 783 | 72 | 9,20 % |
| Trois quarts | 783 | 155 | 19,80 % |

Le filtre conserve autant de passes dans les trois groupes. Le ballon laisse davantage de temps au défenseur pour avancer près du receveur. Le nombre de rapprochements parmi les passes ouvertes passe de 128 à 232 puis 374 quand le rayon passe de 1 à 1,5 puis 2 m. Ce rayon de sensibilité ne constitue pas un seuil officiel d’interception.

## Conséquence pour le 9

Avant de valoriser le deuxième appui, estimer séparément le temps avant fermeture au lâcher et la distance minimale durant le vol. Dans le moteur, conserver les positions et vitesses réellement observables par le joueur. Pour valider le modèle, rejouer les cas de désaccord avec porteur et receveur mobiles puis comparer les interceptions effectivement résolues, les réceptions et les contacts. Le banc n’a modifié aucune décision en match.

## Reproduction

Dans [server/etudes/tempo](../../../server/etudes/tempo), avec Node.js 20 ou plus récent, lancer

```sh
node fenetre.js
node --test test_fenetre.js
```

[CSV](../../../server/etudes/tempo/fenetre.csv) · [Code](../../../server/etudes/tempo/fenetre.js). Les lignes « tous » sont des agrégats. Chaque rayon reprend les mêmes scènes. Les colonnes de fermeture suivent les options initialement ouvertes. Les colonnes de proximité et de distance portent sur toutes les options au lâcher.
