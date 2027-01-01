# Rugby Manager • 1.23 • Le 9 peut-il apprendre le rythme du match ?

À deux points de retard et à 45 secondes du terme, un 9 qui s’appuie sur les douze derniers délais observés réduit sa perte moyenne de 0,508 à 0,045 point de victoire modélisée lorsque les occasions reviennent en moyenne toutes les 25 secondes. Si son estimation de départ est déjà juste, les fluctuations des observations peuvent en revanche dégrader ses décisions.

## Quatre stratégies à rythme constant

Chaque case indique la perte moyenne en points de pourcentage par rapport à un témoin qui connaît le délai moyen exact. Une valeur basse est préférable.

| Délai réel du scénario | Fixe à 45 s | Moyenne des 12 | Moyenne des 3 | Estimation prudente |
|---|---:|---:|---:|---:|
| 25 s | 0,508 | 0,045 | 0,113 | 0,188 |
| 45 s | 0,000 | 0,063 | 0,256 | 0,059 |
| 75 s | 0,307 | 0,034 | 0,202 | 0,147 |

L’estimation prudente donne autant de poids à la moyenne des trois dernières durées qu’à la référence de 45 secondes. Le gain de la mémoire longue sur la référence vaut 0,463 point [0,420 à 0,505] à 25 s et 0,274 [0,251 à 0,297] à 75 s. À −4 et 25 s, il tombe à 0,009 point. La portée de l’apprentissage dépend donc du score.

## Protocole reproductible

Les 20 000 situations de [1.22](etude122.md) reçoivent chacune un historique indépendant de douze délais complets entre occasions. On multiplie douze tirages gamma de forme 2 et d’échelle 0,5 par le délai moyen du scénario. Graine 12309. Les mêmes tirages sont réutilisés pour comparer les stratégies et les changements de rythme. Les décisions utilisent seulement les observations disponibles. La notation emploie la durée moyenne du scénario.

Dans le [CSV](../../../server/etudes/tempo/apprentissage.csv), filtrer sur avant = actuel pour reproduire ce tableau. Les intervalles à 95 % portent sur les différences appariées, avec 100 groupes de 200 situations et la méthode de [1.22](etude122.md). Ils quantifient l’incertitude de simulation. Les durées sont synthétiques, sans sélection liée aux interruptions ni observation incomplète. Les actions gardent les hypothèses de 1.21.

Depuis la racine du dépôt, avec Python 3.10 ou supérieur sans dépendance externe, lancer

```sh
cd server/etudes/tempo
python3 apprentissage.py
python3 -m unittest -v
```

[Code](../../../server/etudes/tempo/apprentissage.py) · [Tests](../../../server/etudes/tempo/test_apprentissage.py) · [Changement de rythme](etude124.md)
