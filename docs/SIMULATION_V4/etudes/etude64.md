# Rugby Manager 0.64 — Quand le placement compense la vitesse

## Résultat à retenir

À +4 m de décalage initial du 12, le 8 plafonné à 6,3 m/s qui vérifie la largeur concède 9,04 % de franchissements à 10 m. Le 8 à 7,2 m/s qui suit le signal sans vérifier en concède 13,23 %. L'écart apparié est de −4,19 points sur la première graine (IC 95 % de −4,76 à −3,62) et −4,18 sur la seconde (−4,71 à −3,65). À largeur standard, le classement s'inverse, 6,56 % contre 5,18 %.

## Les six profils à parts égales entre les six largeurs

La vitesse indiquée est un plafond de déplacement dans le simulateur. La distance avant décision est mesurée pendant les mêmes 0,85 s pour tous. Les autres indicateurs sont cumulés jusqu'à l'arrêt du jeu ou au franchissement.

| Code et comportement | m/s | Franchissements | Distance totale | Avant décision | Énergie cinétique positive cumulée | Inversions latérales par phase |
|---|---:|---:|---:|---:|---:|---:|
| 0 Suit le signal | 7,2 | 9,67 % | 5,01 m | 1,40 m | 20,73 J/kg | 0,135 |
| 1 Vérifie le 12 | 7,2 | 6,71 % | 3,61 m | 1,10 m | 13,76 J/kg | 0,033 |
| 2 Reste large | 7,2 | 7,50 % | 3,39 m | 0,92 m | 11,39 J/kg | 0,029 |
| 3 Suit le signal | 6,3 | 11,30 % | 4,83 m | 1,39 m | 17,48 J/kg | 0,122 |
| 4 Vérifie le 12 | 6,3 | 8,39 % | 3,51 m | 1,10 m | 11,87 J/kg | 0,016 |
| 5 Reste large | 6,3 | 9,45 % | 3,31 m | 0,92 m | 9,99 J/kg | 0,010 |

Le profil 1 offre le taux de franchissements le plus faible en moyenne. Le profil 5 se déplace le moins. Les profils 2 et 5 renoncent uniquement à la glissade anticipée. Tous peuvent ensuite poursuivre le porteur.

## D'où vient l'avantage ?

À vitesse identique de 7,2 m/s, le contrôle du 12 réduit de 21,5 % la distance avant décision et de 33,6 % l'indice cinétique sur la phase. Une partie de cette dernière différence vient de la durée moyenne des phases, qui passe de 1,70 à 1,56 s. Le 10 adverse adapte aussi son choix. À +4 m, les passes passent de 33,63 % à 17,17 % en comparant 0 et 1. Le 8 influence donc l'attaque avant même un éventuel plaquage. Cette réaction dépend de la règle de décision du 10.

## Sensibilité au style adverse

Comparer les profils 4 et 0. Pour les trois départs resserrés (décalages de 0, 1, 2 m équiprobables), le profil 4 concède 1,048 point de plus. Pour les trois départs larges (3, 4, 5 m équiprobables), il concède 3,608 points de moins. Si p est la fréquence des départs larges, l'écart vaut (1 − p) × 1,048 − p × 3,608. L'égalité se produit vers 22,5 % (23,5 % et 21,5 % par graine). Avec une erreur de perception uniforme de ±2 m au lieu de ±1 m, elle passe à 27,6 %. Il s'agit du placement initial du 12, pas du taux de passes. Ces seuils dépendent de la pondération et ne sont pas des normes de rugby.

## Mesures et limites

Deux graines de 10 000 situations, six largeurs, six profils et deux précisions donnent 1 440 000 évaluations appariées. Les 20 000 tirages de base sont réutilisés. Le code reprend les déplacements du 0.57. Le 12 commence entre 6,9 et 8,7 m plus le décalage. Le contrôle autorise une glissade si sa coordonnée latérale perçue est sous 9,5 m. Le 7 aide selon le retard du 9. L'accélération maximale du 8 est fixée à 9 m/s². Les intervalles par ligne comparent les issues appariées au profil 0 dans chaque configuration. Ils représentent seulement la variabilité des tirages.

L'indice cinétique additionne les augmentations positives de la vitesse au carré divisées par deux, à pas de 0,05 s. Il ignore les freinages, le coût de maintien de vitesse, les contacts et les changements de direction à vitesse constante. Une inversion est comptée lorsque la vitesse latérale dépasse ou atteint 1 m/s dans le sens opposé au dernier sens retenu. Aucune dépense en calories, fatigue cumulée ou endurance de fin de match ne peut être déduite. La lecture tactique est représentée par une seule règle. Le prototype reste autonome.

## Reproduction

Dans le dossier extrait, avec g++, Python 3 et pandas, exécuter

```sh
g++ -O3 -std=c++17 -Wall -Wextra -Werror cout64.cpp -o sim
./sim 1 > mesures64.csv
./sim 2 > bruit64.csv
python3 bilan64.py
```

Le fichier comparaison64.csv regroupe les deux graines à ±1 m. Les taux de franchissement sont des résultats collectifs. Les distances concernent le 8 seul.
