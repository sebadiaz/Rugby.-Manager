# Rugby Manager 0.69 — Arriver au contact et réussir le plaquage

## Décision pour le moteur

Distinguer la trajectoire de poursuite, la tentative de plaquage et son issue. Une meilleure anticipation donne au 8 davantage de chances de mettre sa technique en pratique. L'expérience ne mesure pas la vitesse à laquelle il apprend cette technique.

## Comparaison des quatre profils

Le 10 passe au 12 dans 17 868 des 80 000 scènes initiales. Le choix du 10 précède toutes les variantes. Seules ces passes sont analysées, avec les mêmes tirages pour chaque profil et chaque trajectoire, soit 285 888 phases comparées. Le tableau donne la fréquence des franchissements à 10 m derrière la ligne initiale, en pourcentage des passes.

| Course du 12 après réception | Référence | Projection longue | Technique renforcée | Les deux |
|---|---:|---:|---:|---:|
| Course initiale maintenue | 18,18 % | 7,91 % | 17,18 % | 6,15 % |
| Crochet intérieur | 3,94 % | 1,50 % | 3,58 % | 0,97 % |
| Crochet extérieur | 9,02 % | 5,28 % | 7,50 % | 3,58 % |
| Freinage axial | 2,29 % | 2,29 % | 1,52 % | 1,53 % |

Sans nouvelle déviation, le 8 tente un plaquage sur 49,81 % des passes en référence et sur 76,82 % avec projection longue. Sa réussite par tentative reste à 84,94 % et 85,01 %. C'est cohérent avec le paramètre de 85 % fixé pour ces deux profils. Le 8 arrête lui-même le porteur sur 42,31 % puis 65,31 % des passes. Dans les autres cas, un partenaire peut intervenir.

## Interaction sur le risque de franchissement

On soustrait au taux combiné les taux de chaque amélioration isolée puis on ajoute le taux de référence. Une valeur négative indique que le gain combiné dépasse la somme des deux gains sur cette échelle. Les intervalles à 95 % utilisent les contrastes par scène appariée et quantifient uniquement le bruit des tirages.

| Trajectoire | Interaction en points | Intervalle |
|---|---:|---:|
| Maintenue | −0,761 | −0,890 à −0,632 |
| Intérieur | −0,168 | −0,228 à −0,108 |
| Extérieur | −0,185 | −0,250 à −0,120 |
| Freinage | +0,017 | −0,020 à +0,053 |

Avec freinage axial, la projection seule modifie le risque de −0,006 point (−0,113 à +0,101). Le risque de départ est déjà faible. Ce contrôle ajouté après les premiers essais vise une composante longitudinale de vitesse identique à la consigne de crochet. La limitation de l'accélération et les vitesses initiales empêchent de garantir des déplacements longitudinaux identiques à chaque instant.

## Protocole reproductible

Le programme reprend le moteur 0.65. Les graines 69 et 169 produisent chacune 40 000 scènes. Le décalage initial du centre est tiré uniformément de 0 à 5 m par pas de 1 m. La vitesse maximale du 8 est de 6,3 m/s et son accélération maximale de 9 m/s². Le paramètre de projection ajoute 250 ms à la durée utilisée pour extrapoler la position actuelle du porteur. La technique renforcée porte la probabilité d'arrêt au contact de 85 à 91 %. Ces réglages hypothétiques ne représentent pas des volumes d'entraînement équivalents.

Le 12 conserve sa course (0), vise une direction intérieure (−1) ou extérieure (+1) pendant 0,70 s à réception, ou réduit sa vitesse cible à 60 % dans l'axe (2). Les deux cibles latérales utilisent les proportions 4/5 de vitesse transversale et 3/5 de vitesse longitudinale. Une phase terminée à réception peut empêcher le changement prévu. Le jeu ne simule qu'une tentative par défenseur, sans modéliser les contacts multiples. Aucun effet réel de formation ou de fatigue n'est estimé.

Les profils 0, 1, 2 et 3 correspondent aux quatre colonnes du premier tableau. Les fréquences de resultats69.csv sont des proportions, les écarts de effets69.csv des points de pourcentage. Le fichier des phases est régénéré par le programme. Avec g++, Python 3, pandas et NumPy, exécuter dans le dossier extrait

```sh
g++ -std=c++17 -Wall -Wextra -Werror -O3 interactions69.cpp -o sim
./sim > phases69.csv
python3 bilan69.py
```

Le test vérifie que la probabilité de réussite n'altère pas la possibilité de tenter le plaquage et que les seize variantes sont présentes pour chaque scène retenue. Le prototype est indépendant du moteur principal.
