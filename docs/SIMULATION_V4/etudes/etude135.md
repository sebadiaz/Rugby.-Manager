# Rugby Manager • 1.35 • Faut-il espacer les changements ou attendre ?

La règle de [1.34](etude134.md) peut recréer les conditions de sa propre alerte. On teste une variante ajoutée après le premier essai. Après une inversion, le 9 revient pendant quatre duels à sa lecture habituelle avant de pouvoir inverser à nouveau. Sa mémoire continue de se mettre à jour.

## Validation sur la graine 13509

Pourcentage de bonnes lectures sur 5 000 séquences de 24 duels par condition. La visibilité concerne les dénouements accessibles au 9. Le défenseur voit toujours la réponse. Les défenseurs fixes feintent avec la probabilité indiquée, quelle que soit la réaction adverse.

| Défenseur | Mémoire seule | Inversion sur alerte | Inversion espacée | Pile ou face |
|---|---:|---:|---:|---:|
| Adaptatif | 46,29 % | 31,93 % | 44,31 % | 49,94 % |
| Adaptatif, visibilité du 9 à 40 % | 37,87 % | 32,81 % | 38,66 % | 50,02 % |
| Fixe à 15 % | 84,25 % | 84,73 % | 84,62 % | 50,03 % |
| Fixe à 50 % | 50,29 % | 50,14 % | 50,29 % | 49,92 % |
| Fixe à 85 % | 70,78 % | 55,03 % | 70,94 % | 49,91 % |

Face au défenseur adaptatif et à visibilité complète, la fréquence d’inversion passe de 50,79 % à 9,94 % avec la pause. La perte par rapport à la mémoire seule tombe de 14,36 à 1,98 point. Espacer les décisions change à la fois leur nombre et leur moment. Le résultat est compatible avec un emballement de la règle initiale, sans isoler son mécanisme exact.

Le hasard empêche le défenseur de prédire une préférence stable, mais abandonne les informations exploitables. Face au profil fixe à 15 %, le hasard perd 34,22 points par rapport à la mémoire seule. Il constitue un contrôle utile pour ce duel binaire équilibré.

## Combien coûte le deuxième appui ?

Toujours face au défenseur adaptatif et à visibilité complète, l’utilité vaut la fréquence de lecture correcte moins le coût unitaire multiplié par la fréquence d’attente.

| Politique | Bonnes lectures | Attentes | Utilité au coût 0,10 | Utilité au coût 0,35 |
|---|---:|---:|---:|---:|
| Mémoire seule | 46,29 % | 0 % | 0,463 | 0,463 |
| Attendre sur alerte | 49,35 % | 18,88 % | 0,475 | 0,427 |
| Attendre toujours | 79,87 % | 100 % | 0,699 | 0,449 |
| Pile ou face | 49,94 % | 0 % | 0,499 | 0,499 |

Pour l’attente sur alerte, le point d’équilibre avec la mémoire seule vaut (0,49345 − 0,46290) / 0,188833 ≈ **0,162**. Pour l’attente systématique, il vaut **0,336**. Ces seuils sont des unités d’utilité synthétique. Le coût est appliqué après les choix et ne modifie pas les trajectoires. Une conversion en millisecondes nécessiterait de mesurer la fermeture du couloir et le temps de préparation de la passe.

## Conséquence pour la simulation

Une série de mauvaises lectures devrait inciter le 9 à réexaminer les observations récentes. Elle ne justifie pas à elle seule une passe dans l’autre couloir. Le prochain contrôle utile consiste à mesurer sur les mêmes positions la dernière date de passe possible vers chaque receveur. Une passe déjà impossible doit sortir des options avant toute variation tactique.

## Reproduction

Dans [server/etudes/tempo](../../../server/etudes/tempo), avec Python 3.10 ou supérieur, lancer

```sh
python3 variation.py
python3 -m unittest -v
```

[CSV](../../../server/etudes/tempo/variation.csv) · [Tests](../../../server/etudes/tempo/test_variation.py). Les deux références du CSV sont la mémoire récente et les inversions décalées. Les bornes à 95 % utilisent 1,96 erreur standard sur les différences moyennes de 2 500 paires indépendantes afin de conserver ensemble les deux trajectoires qui échangent leurs calendriers. Les deux coûts réévaluent les mêmes décisions. Les expériences restent synthétiques.
