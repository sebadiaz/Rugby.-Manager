# Rugby Manager 0.41 — Le 7 sous pression

À quatre points de retard à la 79e, le 7 intermédiaire change de choix dans 6 821 scènes par rapport à la 5e. La consigne de jouer plus large coûte des possessions sans augmenter les fenêtres de passe dans le scénario central. Pour le jeu, tester une consigne conditionnée à la capacité du 8 à devancer le premier défenseur.

## Profil intermédiaire, en % des 50 000 scènes

| Minute et avance | 7 au contact | Conservation | Ouverture | Perte évitable | Large manqué | Choix modifié depuis la 5e |
|---|---:|---:|---:|---:|---:|---:|
| 5e (-4) | 79,29 | 73,08 | 34,65 | 4,69 | 1,15 | 0,00 |
| 5e (+4) | 79,29 | 73,08 | 34,65 | 4,69 | 1,15 | 0,00 |
| 60e (-4) | 72,00 | 63,29 | 30,70 | 6,27 | 0,59 | 9,70 |
| 60e (+4) | 79,92 | 65,47 | 30,72 | 4,09 | 1,30 | 3,64 |
| 79e (-4) | 67,20 | 57,03 | 28,07 | 7,06 | 0,32 | 13,64 |
| 79e (+4) | 79,98 | 60,31 | 28,23 | 3,78 | 1,33 | 5,43 |

## Décomposition à la 79e, en points de pourcentage

| Score et indicateur | Consigne liée au score | Physique | Mental | Stress | Total depuis la 5e |
|---|---:|---:|---:|---:|---:|
| -4 / soutien | -5,97 | -3,32 | -1,47 | -1,33 | -12,09 |
| -4 / conservation | -2,08 | -6,44 | -4,26 | -3,27 | -16,05 |
| -4 / ouverture | -0,16 | -2,95 | -1,98 | -1,49 | -6,58 |
| +4 / soutien | 7,69 | -4,06 | -1,43 | -1,51 | 0,69 |
| +4 / conservation | 1,93 | -6,84 | -4,38 | -3,46 | -12,77 |
| +4 / ouverture | -0,16 | -2,82 | -1,96 | -1,48 | -6,42 |

## Interaction entre lecture et tendance à suranalyser à la 79e, à −4 points

| Lecture initiale | Conservation sans suranalyse | Avec suranalyse forte | Écart | Ouverture sans suranalyse | Avec suranalyse forte | Écart |
|---|---:|---:|---:|---:|---:|---:|
| 65 % | 60,24 | 53,38 | -6,85 | 29,52 | 26,29 | -3,23 |
| 80 % | 60,59 | 53,63 | -6,97 | 29,70 | 26,41 | -3,29 |
| 95 % | 60,79 | 53,89 | -6,90 | 29,82 | 26,53 | -3,29 |

Les deux premiers tableaux utilisent un risque neutre, une lecture initiale de 80 % et une tendance à suranalyser de 0,5. Les colonnes de décomposition appliquent d'abord la consigne à un joueur frais, puis répartissent le changement restant en moyennant les six ordres d'activation des trois mécanismes (valeurs de Shapley conditionnelles à la consigne). Écarts calculés avant arrondi. Le dernier tableau mélange l'effet sur la rapidité et celui sur la lecture. Dans cette plage, passer de 65 à 95 % de lecture initiale modifie peu le coût de la suranalyse. La règle donne une grande importance au temps de réaction.

## Sensibilité à la personnalité

À −4 à la 79e, avec les autres paramètres intermédiaires, le profil prudent conserve 29 164 ballons et obtient 14 145 ouvertures. Le profil audacieux en conserve 27 943 et obtient 13 885 ouvertures. Il laisse pourtant passer moins d'occasions lorsque les deux options conservent la balle (72 contre 299). Les pertes en amont expliquent le retournement. La valeur d'une ouverture en mètres ou en points n'est pas modélisée.

## Protocole reproductible

Les 50 000 scènes de la 0.40 sont rejouées dans 1 296 configurations, dont des témoins identiques. Deux actions sont évaluées à chaque fois. Le 8, les autres partenaires et les défenseurs gardent leur comportement de référence. Le 7 doit couvrir si le 8 ne vient pas ou si son annonce est inaudible. Sinon, il compare son délai à celui du 8, avec une erreur de ±0,3 s. Il ajoute 0,75 s si un renfort adverse est anticipé ou retranche 0,15 s sinon. Il retranche le retard estimé du 6 au-delà de 2,5 s, puis 0,22 s multiplié par le risque (−1 prudent, 0 neutre, +1 audacieux). Il ajoute 0,32 s fois la charge en cas d'avance et les retranche en cas de retard. Un bilan positif ou nul déclenche le soutien.

La charge vaut 0, 0,65 et 1 aux trois minutes. À pleine charge, le physique réduit la vitesse de 12 %. La fatigue mentale ajoute 100 ms et retranche 12 points de précision. Le stress ajoute jusqu'à 160 ms et retranche jusqu'à 10 points selon la tendance à suranalyser (0, 0,5 ou 1). Chaque effet est proportionnel à la charge. Le stress est symétrique à ±4. Chaque mécanisme est activé ou désactivé séparément. Ces paramètres sont des hypothèses de conception. Les scènes sont des comparaisons appariées, sans trajectoire de match ni apprentissage entre les minutes.

Une perte évitable est une perte que l'autre choix autorisé aurait empêchée. Une occasion manquée au large suppose la conservation dans les deux cas et une ouverture uniquement avec l'autre choix. Ces mesures utilisent l'issue connue après coup. Une ouverture exige la possession, le 10, deux centres et un avant extérieur disponibles à 2,5 s, puis 0,65 s de transmission avant fermeture. Aucun franchissement n'est simulé.

Dans le CSV, les huit premières colonnes sont les réglages, les suivantes des effectifs. Les trois interrupteurs valent 0 ou 1. Les pertes se répartissent entre grattage et duel perdu au contre-ruck. L'erreur de lecture concerne la présence prévue du renfort adverse. Les contrôles vérifient les partitions, la stabilité à la 5e, la neutralité du stress sans suranalyse et la somme des contributions.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror soutien41.cpp -o simulation
./simulation > grille41.csv
python3 analyse41.py
```

## Appui empirique et limites

[Davidow et coll., 2023](https://pubmed.ncbi.nlm.nih.gov/37463669/) ont étudié la fatigue mentale sur 953 plaquages chez 20 amateurs. [Sherwood et coll., 2019](https://doi.org/10.1016/j.psychsport.2019.03.002) ont étudié la tendance à contrôler consciemment la décision et la reconnaissance de configurations de jeu. Ces travaux motivent les distinctions entre variables. Ils ne mesurent pas les coefficients du soutien du 7. Aucun test de significativité sur joueurs réels n'est possible ici. Le ralentissement isolé du 7 face à une défense inchangée limite l'extrapolation. Le prototype est indépendant du moteur principal.
