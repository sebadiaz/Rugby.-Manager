# Rugby Manager 0.48 — Âge, poste et anticipation

**Décision pour le moteur.** Les notes de poste conviennent à la comparaison des trajectoires. Pour une interception ou un replacement, calculer le délai de lecture, la direction du premier appui et le temps de déplacement. Une bonne lecture ne garantit pas de gagner une poursuite.

## Âge des pics dans le scénario central

Les mêmes 50 000 profils fictifs sont évalués chaque année de 18 à 38 ans pour chacun des quinze numéros. Le pic collectif est le maximum de la courbe moyenne. La plage centrale contient les quartiles des âges de pic individuels. Le gain à 33 ans correspond à la différence de note moyenne avec une tactique figée à 28 ans. Les cinq poids sont en pourcentage dans l’ordre vitesse, puissance, endurance, technique et tactique.

| Poste | Poids | Pic collectif | Plage centrale | Gain à 33 ans |
|---|---|---:|---|---:|
| 1 et 3 Piliers | 5/35/15/30/15 | 30 | 29–31 | 0,78 |
| 2 Talonneur | 8/23/17/32/20 | 30 | 29–31 | 1,05 |
| 4 et 5 Deuxièmes lignes | 8/30/20/22/20 | 29 | 28–30 | 1,05 |
| 6 et 7 Troisièmes lignes ailes | 17/20/23/18/22 | 28 | 28–30 | 1,15 |
| 8 Troisième ligne centre | 15/26/18/20/21 | 29 | 28–30 | 1,10 |
| 9 Demi de mêlée | 17/4/16/28/35 | 30 | 29–31 | 1,83 |
| 10 Demi d’ouverture | 10/5/10/32/43 | 32 | 31–33 | 2,25 |
| 11 et 14 Ailiers | 42/10/14/19/15 | 27 | 26–28 | 0,78 |
| 12 Premier centre | 20/18/12/25/25 | 29 | 28–30 | 1,31 |
| 13 Second centre | 27/14/14/22/23 | 28 | 28–29 | 1,20 |
| 15 Arrière | 25/6/14/25/30 | 29 | 28–30 | 1,57 |

![Comparaison des trajectoires](trajectoires48.png)

À 33 ans, 89,04 % des profils notés en 10 égalent ou dépassent leur note à 28 ans, contre 9,57 % avec tactique figée. Pour le 9, ces taux sont 40,35 et 0,20 %. Pour les ailiers, aucun profil ne maintient sa note dans le scénario central. Ce résultat extrême appelle une révision du barème avant intégration. La même progression tactique moyenne de 5,23 points explique mécaniquement les gains différents selon les poids. Le modèle ne démontre pas que les ouvreurs apprennent plus vite.

## Sensibilité

Lorsque la pente de déclin physique passe de 70 à 130 % de sa valeur centrale, le pic collectif du 10 passe de 33 à 31 ans, celui du pilier de 30 à 29 ans et celui de l’ailier de 28 à 26 ans. Les numéros partageant les mêmes poids ont des résultats identiques. Les spécificités gauche et droite, les changements de poste, les retraites et les contraintes de sélection ne sont pas simulés.

Le modèle reprend les tirages initiaux de la version 0.47. Il décompose le physique en trois notes initialement identiques. Le développement lié à la maturation et les absences agissent sur les trois. Les gains supplémentaires cessent à 23, 28 et 25 ans respectivement. Les pertes annuelles augmentent avec l’âge au-delà de seuils de 23, 28 et 26 ans décalés individuellement de −2 à +2 ans. La pente individuelle est multipliée par un facteur compris entre 0,65 et 1,35. Les minutes de jeu dépendent d’une note générique commune aux postes. La tactique figée n’intervient que dans le calcul final, à exposition identique.

## Anticiper une course

Test indépendant des poids. À distance égale, le temps à gagner vaut la distance multipliée par la différence des inverses des vitesses moyennes. Pour 6 m/s contre 5,7 m/s, un départ anticipé de 100 ms suffit jusqu’à 11,4 m si la direction est correcte. À 10 m, sa marge n’est que de 12,3 ms. Si un mauvais choix fait perdre 250 ms au lieu d’en gagner 100, le gain moyen tombe à zéro dès 3,51 % d’erreurs. Ce seuil dépend du coût hypothétique retenu. Il concerne le temps moyen et ne donne pas une probabilité de plaquage. L’accélération, les angles et les changements de direction ne sont pas modélisés.

## Données de référence

[Smart et coll., 2013](https://pubmed.ncbi.nlm.nih.gov/23603998/) ont analysé 1 161 rugbymen néo-zélandais, notamment la force, la puissance, la vitesse et les sprints répétés. [Barr et coll., 2014](https://pubmed.ncbi.nlm.nih.gov/24402451/) distinguent vitesse et quantité de mouvement en sprint. Ces travaux motivent une décomposition des qualités physiques. Ils ne valident pas nos âges de pic ni nos pondérations. Pour les estimer, suivre des joueurs par poste et par saison en distinguant exposition, disponibilité et maintien dans l’effectif.

## Reproduction

Avec Python 3, NumPy et Matplotlib, exécuter successivement les deux scripts dans le dossier décompressé.

```sh
python3 postes48.py
python3 figure48.py
```

Les fichiers de résultats contiennent 945 points de courbe, 45 synthèses par poste et scénario et 36 tests de déplacement. Les contrôles vérifient la somme des poids, les bornes et l’égalité des scores des deux variantes jusqu’à 28 ans inclus.
