# Rugby Manager 0.65 — Partir plus tôt ou viser plus loin ?

## Résultat

Un 8 moins rapide et moins explosif peut concéder moins de franchissements qu'un 8 rapide si le premier anticipe mieux la trajectoire et déclenche la poursuite plus tôt. Lorsque les deux disposent du même réglage tactique, le plus rapide reprend l'avantage. Le modèle ne permet pas de convertir ce résultat en différence entre 22 et 34 ans.

| Profil du 8 | Projection habituelle | Départ avancé de 200 ms | Projection allongée de 250 ms | Deux changements |
|---|---:|---:|---:|---:|
| 7,2 m/s et 9 m/s² | 6,35 % | 7,02 % | 5,06 % | 4,90 % |
| 6,3 m/s et 9 m/s² | 8,01 % | 8,43 % | 5,68 % | 5,28 % |
| 6,3 m/s et 7,5 m/s² | 9,00 % | 9,36 % | 6,52 % | 5,89 % |

Les taux concernent la défense entière. La cible est le franchissement à 10 mètres. Chaque case donne le même poids aux six positions initiales du 12. Le changement de projection est exploratoire, choisi après le premier essai. Les deux graines utilisent les mêmes hypothèses.

## Interaction

Pour le profil à 6,3 m/s et 9 m/s², partir plus tôt augmente les franchissements de 0,42 point avec la projection habituelle et les diminue de 0,39 point avec la projection longue. L'écart entre ces deux effets atteint environ 0,81 point. Au large, le taux passe de 9,89 % à 10,90 % lorsque seul le départ change. Avec les deux changements, il tombe à 6,01 %. Une règle qui récompense tout départ précoce masquerait cette interaction.

## Méthode

Deux graines de 4 000 situations, six largeurs, trois profils physiques, six réductions du délai et deux projections donnent 1 728 000 évaluations. Les 8 000 tirages de base sont réutilisés pour comparer les variantes. Le programme C++ reprend le contrôle de largeur du modèle 0.64 pour tous les profils. Le 10 choisit à 0,85 s. Le 8 peut ensuite poursuivre le porteur désigné ou le destinataire de la passe. Son délai initial de 120 à 380 ms est réduit de 0 à 250 ms sans départ avant la décision. Le pas est de 50 ms. Pour une réduction demandée de 200 ms, l'avance effective moyenne atteint environ 194 ms.

La cible est la position courante plus la vitesse courante multipliée par un horizon de 0,14 à 0,40 s, ou de 0,39 à 0,65 s. Le programme recalcule ce point à chaque pas. Les trajectoires adverses sont simples. Une feinte tardive ou un changement de direction pourrait pénaliser une projection longue. Ces expériences ne mesurent ni le vieillissement ni une aptitude humaine observée.

## Données de carrière

Dans partenaires.csv.gz du projet, 48 des 693 identifiants ont un âge renseigné au moins une fois. Trois figurent à 22 ans et trois à 34 ans, tous postes confondus. Ces nombres ne permettent pas d'estimer une courbe individuelle de vitesse par âge et par poste. L'audit porte sur les joueurs distincts par âge observé, pas uniquement sur leur première apparition.

## Reproduction

Avec Python 3, pandas et g++, exécuter dans le dossier extrait

```sh
g++ -O3 -std=c++17 -Wall -Wextra -Werror temps65.cpp -o sim
./sim 0 > mesures65.csv
./sim .25 > cible65.csv
python3 bilan65.py
```

Dans chaque CSV détaillé, delta_pp se rapporte au 8 à 7,2 m/s sans avance de départ dans le même fichier. Le bilan agrège les largeurs 0 à 2 m sous serre et 3 à 5 m sous large. Les scripts reproduisent la simulation. Les données individuelles de carrière ne sont pas incluses. Le prototype est indépendant du moteur principal.
