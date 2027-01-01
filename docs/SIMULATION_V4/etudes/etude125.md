# Rugby Manager • 1.25 • Le 9 peut-il détecter un changement de rythme ?

Le 9 voit seulement des durées déjà écoulées entre deux occasions. Il ignore le rythme réel et le moment du changement. Sur huit observations, confirmer une anomalie améliore le repérage des changements marqués. Les variations modérées restent difficiles à distinguer du bruit.

## Ce que le joueur observe

Le joueur compare la moyenne des trois dernières durées à celle des neuf précédentes. Il prend le logarithme du rapport. Un signal positif indique un ralentissement. La règle directe alerte dès que la valeur absolue dépasse 1,402 environ. La règle confirmée exige deux dépassements successifs de même signe, avec un seuil abaissé à 1,077 environ. Les fenêtres successives se recouvrent, donc les confirmations sont corrélées.

Chaque seuil est le 95e centile du maximum absolu sur huit relevés de 10 000 historiques stables indépendants du test. Pour la confirmation, on utilise le plus petit des deux écarts absolus de même signe, zéro sinon. Le réglage vise environ 5 % d’historiques avec au moins une alerte en huit observations. Le seuil plus faible explique qu’une règle exigeant deux relevés puisse détecter davantage de changements.

## Résultats sur 20 000 historiques par condition

| Délai moyen avant et après | Directe | Confirmée | Confirmée en sens inverse |
|---|---:|---:|---:|
| 45 → 45 s, fausses alertes | 4,69 % | 4,97 % | sans objet |
| 25 → 75 s, ralentissement | 36,06 % | 50,83 % | 0,24 % |
| 75 → 25 s, accélération | 57,48 % | 63,52 % | 0,09 % |
| 45 → 60 s, ralentissement | 1,65 % | 4,05 % | 1,65 % |
| 60 → 45 s, accélération | 9,59 % | 9,69 % | 0,28 % |

En cas de changement, on compte les historiques avec au moins une alerte dans le bon sens sur huit observations. La dernière colonne compte séparément ceux avec au moins une alerte inverse. Les deux événements peuvent coexister. À rythme stable, toute alerte compte. Cette ligne couvre les deux directions et ne fournit donc pas directement le bruit de fond d’une seule direction.

**Exemple.** Quand le délai passe de 75 à 25 s, la règle confirmée émet son premier signal correct au quatrième relevé dans 5 519 cas. Au troisième relevé, elle est active dans seulement 3 449 cas contre 5 980 pour la règle directe. Une alerte passée ne garantit pas une bonne décision au moment où le ballon sort du ruck.

## Protocole et vérification

Le délai suit la loi gamma de [1.23](etude123.md). Chaque historique commence par 12 à 18 observations, puis huit observations sont évaluées. La mémoire du joueur reste active au passage entre les deux périodes. La première observation après changement peut donc confirmer une anomalie antérieure. Le générateur et l’évaluateur connaissent cette frontière. La classe Reader reçoit une durée à la fois.

Graines distinctes pour le réglage (12501), les durées de test (12502) et les situations de jeu (12503). Les mêmes bruits sont réutilisés pour comparer les conditions. Dans [detection.csv](../../../server/etudes/tempo/detection.csv), premier_i compte les premiers signaux corrects et actif_i les signaux corrects présents au rang i. À rythme stable, les deux comptent les alertes dans les deux sens.

Depuis la racine du dépôt avec Python 3.10 ou supérieur, sans paquet supplémentaire, lancer

```sh
cd server/etudes/tempo
python3 detection.py
python3 -m unittest -v
```

[Code](../../../server/etudes/tempo/detection.py) · [Tests](../../../server/etudes/tempo/test_detection.py) · [Conséquences sur la décision du 9](etude126.md)
