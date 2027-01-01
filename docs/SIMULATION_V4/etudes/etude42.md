# Rugby Manager 0.42 — Le 7 apprend-il à lire le 9 adverse ?

Le 7 défend cette fois contre le 9. Sur trois départs au ras suivis d’une quatrième action, la mémoire rapide protège bien le couloir intérieur et expose le large. En jeu stable, le résultat dépend surtout de la capacité à mémoriser séparément deux contextes. Pour un premier essai dans le moteur, je retiendrais la mémoire rapide par zone à poids réduit. Une mémoire rapide fortement pondérée reste intéressante pour un joueur qui lit mal les gestes.

## Comment lire les résultats

Une couverture signifie que le 7 peut rejoindre le bon couloir avant une échéance simulée. La mesure ne prédit ni le plaquage réussi ni la possession. Chaque phase repose sur 50 000 séquences. Sauf indication contraire, la lecture initiale vaut 80 % sur un geste sincère sans mémoire et la feinte coûte 100 ms au 9. Les valeurs sont des pourcentages, avec les mêmes tirages pour chaque politique. Le premier tableau porte sur une zone unique après trois départs au ras. Le troisième reprend sa dernière colonne en faisant varier le coût de la feinte.

## Couverture du quatrième jeu en % 

| Défenseur | Ras | Passe | Feinte puis passe |
|---|---:|---:|---:|
| Sans mémoire | 76,74 | 76,54 | 63,80 |
| Lente globale | 89,79 | 63,52 | 52,29 |
| Rapide globale | 90,12 | 50,58 | 42,27 |
| Rapide par zone | 90,12 | 50,58 | 42,27 |
| Par zone avec attente | 84,38 | 64,39 | 56,39 |
| Par zone à poids réduit | 86,37 | 67,06 | 55,30 |
| Confiance révisable | 90,12 | 50,58 | 42,27 |

## Couverture sur des séquences de douze jeux en % 

| Défenseur | Stable | Inversion, jeu 7 | Inversion, jeux 8 à 12 | 9 adaptatif |
|---|---:|---:|---:|---:|
| Sans mémoire | 74,24 | 74,22 | 74,23 | 71,94 |
| Lente globale | 74,09 | 73,99 | 74,12 | 71,55 |
| Rapide globale | 72,26 | 71,74 | 72,12 | 70,15 |
| Rapide par zone | 77,62 | 63,81 | 74,72 | 69,88 |
| Par zone avec attente | 76,30 | 69,31 | 75,33 | 71,79 |
| Par zone à poids réduit | 76,85 | 70,79 | 75,36 | 71,60 |
| Confiance révisable | 77,60 | 65,09 | 73,95 | 70,20 |

## Couverture sur feinte selon son coût en % 

| Défenseur | 0 ms | 100 ms | 200 ms |
|---|---:|---:|---:|
| Sans mémoire | 47,67 | 63,80 | 76,28 |
| Lente globale | 34,38 | 52,29 | 68,87 |
| Rapide globale | 22,36 | 42,27 | 62,33 |
| Rapide par zone | 22,36 | 42,27 | 62,33 |
| Par zone avec attente | 36,64 | 56,39 | 76,28 |
| Par zone à poids réduit | 37,79 | 55,30 | 70,78 |
| Confiance révisable | 22,36 | 42,27 | 62,33 |

## Couverture en jeu stable selon la lecture initiale en % 

| Défenseur | 65 % | 80 % | 95 % |
|---|---:|---:|---:|
| Sans mémoire | 64,32 | 74,24 | 84,13 |
| Lente globale | 64,28 | 74,09 | 82,68 |
| Rapide globale | 64,39 | 72,26 | 78,72 |
| Rapide par zone | 71,10 | 77,62 | 82,93 |
| Par zone avec attente | 69,21 | 76,30 | 83,52 |
| Par zone à poids réduit | 66,97 | 76,85 | 84,64 |
| Confiance révisable | 70,47 | 77,60 | 83,81 |

## Trois enseignements pour le moteur

1. Distinguer vitesse d’apprentissage et poids du souvenir. Avec le même apprentissage rapide par zone, baisser le poids de 0,8 à 0,3 coûte 0,77 point en jeu stable mais récupère 6,98 points sur la première inversion. En diminuant la confiance après contradiction, le résultat est moins bon sur les jeux 8 à 12 (73,95 % contre 75,36 % à poids réduit). La surprise ne peut corriger rétroactivement le premier mauvais choix.
2. Séparer la qualité de lecture et l’apprentissage. La mémoire rapide par zone apporte environ 6,8 points en jeu stable au lecteur à 65 %, mais coûte 1,2 point à celui à 95 %. L’amplitude dépend du bruit et de la saturation de l’indice simulé. Le bénéfice d’un entraînement à reconnaître les habitudes doit donc être testé selon le profil.
3. Une feinte peut ralentir la passe. Avec la mémoire rapide, les 50 000 premiers appuis partent à tort au ras après trois répétitions dans le scénario central avec feinte. C’est une saturation mécanique des paramètres. Les 42,27 % de couvertures proviennent exclusivement de corrections de trajectoire. À 200 ms de coût, le 7 couvre mieux la feinte que la passe directe. Mesurer en vidéo les délais réels est prioritaire.

## Modèle et hypothèses

- Les scénarios 0, 1 et 2 imposent trois ras puis respectivement ras, passe, feinte suivie de passe. Les scénarios 3 à 5 durent douze jeux. Deux zones abstraites équiprobables donnent 80 % et 20 % de ras en scénario 3. Ces tendances s’inversent au septième jeu en scénario 4. Dans ces deux scénarios, 35 % des passes sont précédées d’une feinte.
- En scénario 5, le 9 garde pour chaque zone une moyenne exponentielle D des premiers appuis du 7 (+1 ras, −1 large, 0 attente), initialisée à zéro, de pas 0,5. Il choisit le ras avec probabilité 0,5 − 0,4 D et feinte sur une passe avec probabilité 0,5 + 0,4 D. Les stratégies produisent alors des séquences différentes malgré les mêmes tirages aléatoires. Le 9 ignore le choix courant du 7.
- Le 7 perçoit un indice égal au signe du jeu multiplié par (2 × lecture − 1), plus un bruit uniforme entre −1 et 1 et un biais de +0,85 en cas de feinte. Il y ajoute le souvenir pondéré. Si le résultat est positif ou nul, il ferme le ras. Le souvenir est une moyenne exponentielle des actions réelles observées après chaque décision, initialisée à zéro. Après trois ras, il vaut 0,488 avec un pas de 0,2 et 0,957 avec un pas de 0,65.
- Les modes 0 à 6 suivent l’ordre des tableaux. Les modes 1 et 2 mélangent les zones. Les modes 3 à 6 apprennent rapidement par zone. Poids de 0,8 sauf mode 5 (0,3) et mode 6 (0,8 fois la confiance). En mode 4, le 7 attend si l’indice contredit le souvenir et a une amplitude inférieure à 0,8. En mode 6, la confiance initiale de 1 tombe à 0,15 après contradiction entre souvenir et action réelle puis récupère 35 % de l’écart à 1 à chaque observation concordante dans la zone.
- La marge de temps est uniforme de −50 à 450 ms, augmentée du coût de la feinte. Il faut 0 ms de marge pour le bon premier appui, 150 ms pour observer et 340 ms pour corriger une erreur. La lecture finale après attente est supposée parfaite. Les constantes sont hypothétiques. La fatigue, les partenaires, la géométrie des courses et l’oubli entre matchs restent hors de ce prototype autonome.

## Reproduction

Le CSV contient 3 024 lignes. Après les cinq paramètres, les colonnes comptent les séquences, ras, feintes, attentes, premiers appuis erronés et couvertures. Les contrôles vérifient notamment que les politiques coïncident au premier jeu, que les trois premières phases imposées sont identiques et que le coût de la feinte ne change pas la décision initiale.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror duel42.cpp -o duel42
./duel42 > grille42.csv
python3 analyse42.py
```

## Sources et données à recueillir

La [revue des tendances adverses en sport](https://doi.org/10.1016/j.ajsep.2023.02.001) motive la distinction entre contexte et indice visuel. Les travaux sur la [détection de la feinte au rugby](https://pubmed.ncbi.nlm.nih.gov/33152689/) distinguent première erreur et correction. Une [étude cinématique](https://pubmed.ncbi.nlm.nih.gov/38945185/) traite des changements de direction. Ces études ne calibrent pas les feintes de passe du 9. Pour confronter ce prototype au terrain, relever pour chaque duel le couple 9–7, la zone, la disponibilité du ballon, le premier appui du défenseur, le départ de la passe, la correction et l’arrivée dans le couloir. Réserver des matchs entiers pour la validation.
