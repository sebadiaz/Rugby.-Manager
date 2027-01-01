# Rugby Manager • 1.28 • Montée défensive ou ralentissement accidentel ?

Deux attaques présentent exactement les mêmes délais. Dans la première, l’adversaire accélère sa montée. Dans l’autre, le retard survient sans changement de la ligne. Le 9 peut-il distinguer les scènes à partir des déplacements observés au cours des trois phases précédentes ?

## Appui empirique et hypothèses

Un [travail sur le deux contre un](https://pubmed.ncbi.nlm.nih.gov/24787445/) étudie la distance et la vitesse relative dans la décision de passe. Une [analyse vidéo de matchs](https://doi.org/10.1016/j.humov.2010.07.008) examine le lien entre le temps de fermeture de l’espace et la durée de la passe. Une [étude de 8 563 rucks](https://doi.org/10.1260/1747-9541.8.3.481) distingue les stratégies de contestation selon la zone et le moment. Ces travaux motivent le choix des indices. Aucun ne fournit les coefficients ni les fréquences ci-dessous.

## Expérience contrôlée

10 000 paires par condition, chaque paire partageant ses délais, ses erreurs de perception et sa vitesse offensive. L’étiquette positive ajoute 1,2 unité synthétique à la fermeture de deux défenseurs sur trois phases. L’autre garde les mêmes délais sans cette hausse. Le générateur ne simule pas la formation du retard. Il neutralise volontairement son pouvoir discriminant.

Les délais suivent une loi gamma de forme 2 et d’échelle 30 s. La fermeture observée additionne un effet commun aux trois phases, la vitesse d’approche de l’attaque, une fluctuation de phase et un bruit individuel. Écarts-types gaussiens respectifs de 0,35, 0,65, 0,35 et 0,70. Le 9 estime le mouvement de son attaque avec une erreur d’écart-type 0,35. Les seuils de chaque indice sont les 95es centiles de 10 000 négatifs ordinaires distincts (graine 12801). Ils restent fixes pour les essais (12802).

| Indice utilisé | Fausses alertes | Montées détectées | Précision si 10 % de montées |
|---|---:|---:|---:|
| Dernier délai | 5,28 % | 5,28 % | 10,00 % |
| Fermeture du défenseur proche | 5,25 % | 31,42 % | 39,94 % |
| Minimum des deux fermetures | 5,00 % | 34,43 % | 43,35 % |
| Minimum corrigé du mouvement offensif | 5,18 % | 41,96 % | 47,37 % |
| Moyenne des trois minima corrigés | 5,24 % | 71,08 % | 60,12 % |

La précision est la part de vraies montées parmi les alertes sous une fréquence supposée de 10 %. Pour la dernière règle, elle vaut 0,1 × 0,7108 / (0,1 × 0,7108 + 0,9 × 0,0524). Même dans ce cas favorable, environ quatre alertes sur dix sont erronées. Les intervalles du CSV concernent la différence appariée entre sensibilité et taux de fausses alertes, avec 1,96 erreur standard sur les 10 000 paires à seuils fixés.

## Trois contrôles qui changent l’interprétation

- Quand l’attaque accélère de 1,2 unité, le minimum brut déclenche 34,43 % de fausses alertes. La correction le ramène à 5,18 %. Cette invariance provient du modèle additif et doit être retestée avec une erreur de perception liée à la vitesse.
- Si un seul défenseur accélère, l’indice du joueur proche ne distingue plus les deux cas. Même la moyenne corrigée sur trois phases déclenche 17,21 % de fausses alertes.
- Si les deux adversaires se déplacent exactement comme après une consigne, mais pour une autre raison, les observations sont identiques. Aucune des règles ne peut identifier l’intention. Le moteur peut estimer une menace de fermeture sans donner au 9 accès au plan adverse.

[Code](../../../server/etudes/tempo/pression_ligne.py) · [Résultats](../../../server/etudes/tempo/pression_ligne.csv) · [Validation et visibilité](etude129.md)
