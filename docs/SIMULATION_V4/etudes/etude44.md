# Rugby Manager 0.44 — Qui écouter quand le 9 et le 10 divergent ?

Le 10 annonce le plan. Le 9 peut encore jouer au ras ou transmettre au large. Le capitaine peut apporter une information supplémentaire. Le 9 garde la décision finale. Cette simulation autonome compare sept règles sur 50 000 séquences fictives de douze phases, rejouées avec les mêmes tirages.

**Recommandation pour le moteur.** Conserver dans chaque message la date de l’observation et son origine. Quand le capitaine relaie le 10, ne compter l’information qu’une fois. Laisser le 9 arbitrer les désaccords en fonction du temps restant et de son observation de la défense. Ces recommandations doivent encore être testées ensemble.

Une décision utile désigne le choix de l’option prédéfinie comme correcte avant la fermeture du couloir. Les deux premiers tableaux agrègent les phases 7 à 12. Chaque colonne change un seul paramètre par rapport au jeu stable. La dernière suppose que le capitaine répète le 10 dans 75 % des cas. Le troisième tableau suit la règle de confiance immédiate.

## Lecture du 9 à 65 %, décisions utiles en %

| Règle | Stable | Défense changeante | Stable sous pression | Stable avec reprise du 10 à 75 % |
|---|---:|---:|---:|---:|
| Suivre le 10 | 84,96 | 57,08 | 84,96 | 84,96 |
| Lecture du 9 | 64,92 | 64,92 | 64,92 | 64,92 |
| Attendre le capitaine | 78,23 | 64,90 | 68,32 | 78,28 |
| Confiance, 30 ms | 81,31 | 58,15 | 78,47 | 81,31 |
| Confiance, immédiate | 83,19 | 59,68 | 83,19 | 83,19 |
| Capitaine déjà entendu | 84,84 | 72,92 | 84,84 | 84,94 |
| Consulter si temps suffisant | 80,42 | 71,18 | 73,78 | 80,47 |

## Lecture du 9 à 85 %, décisions utiles en %

| Règle | Stable | Défense changeante | Stable sous pression | Stable avec reprise du 10 à 75 % |
|---|---:|---:|---:|---:|
| Suivre le 10 | 84,96 | 57,08 | 84,96 | 84,96 |
| Lecture du 9 | 85,01 | 85,01 | 85,01 | 85,01 |
| Attendre le capitaine | 87,12 | 74,61 | 80,71 | 83,34 |
| Confiance, 30 ms | 84,14 | 75,16 | 82,83 | 84,14 |
| Confiance, immédiate | 84,99 | 77,11 | 84,99 | 84,99 |
| Capitaine déjà entendu | 91,39 | 82,20 | 91,39 | 86,57 |
| Consulter si temps suffisant | 89,96 | 82,82 | 87,84 | 86,18 |

## Trois erreurs consécutives du 10, lecture du 9 à 65 %

| Phase | Confiance avant décision (%) | Écarts au 10 (%) | Choix correct (%) |
|---|---:|---:|---:|
| 4 | 85,04 | 3,98 | 3,98 |
| 5 | 63,80 | 24,78 | 24,78 |
| 6 | 47,83 | 65,08 | 65,08 |
| 7 | 35,86 | 39,81 | 64,84 |
| 8 | 48,11 | 39,54 | 65,01 |
| 9 | 57,36 | 21,79 | 73,80 |
| 10 | 64,25 | 15,53 | 76,97 |
| 11 | 69,42 | 13,26 | 78,28 |
| 12 | 73,27 | 9,63 | 80,13 |

## Lecture des résultats

- Si le 9 et le 10 lisent chacun correctement 85 % des situations stables, le capitaine indépendant déjà entendu porte la réussite à 91,39 %. Quand il répète souvent le 10, elle revient à 86,57 %. L’apport vient ici de la diversité des observations.
- Avec une défense qui change après l’annonce, suivre le 10 donne 57,08 %. Cette valeur découle du paramétrage, puisque 0,85 × 0,6 + 0,15 × 0,4 = 0,57. Un 9 à 65 % bénéficie alors de l’arbitrage immédiat du capitaine (+8 points environ par rapport à sa lecture seule). Un 9 à 85 % y perd environ 2,8 points.
- Trois erreurs imposées du 10 réduisent la confiance moyenne à 35,86 % avant la phase 7. Le retour à une lecture fiable ne rétablit pas immédiatement l’autorité. La confiance atteint 73,27 % avant la phase 12. Il s’agit du comportement d’une formule de mémoire, sans mesure psychologique de joueurs.
- Pour l’entraîneur, le premier exercice à comparer en vidéo serait l’annonce précoce d’une menace nouvelle contre une répétition du plan initial. Coder séparément l’origine du message, le moment où le 9 peut l’entendre, le changement défensif et la décision finale.

## Hypothèses et règles

Le choix initial est binaire et équiprobable. Le 10 l’identifie à 85 %. En scénario 0 la situation persiste. En scénario 1 elle s’inverse avec probabilité 40 % à chaque phase à partir de la septième, entre les observations du 10 et du 9. Le scénario 2 impose trois erreurs aux phases 4 à 6. Le 9 lit la situation finale avec une précision de 65 ou 85 %. Le capitaine reprend le 10 avec probabilité 0, 0,75 ou 1. Sinon son avis indépendant est correct à 75 %. Aucune note de lecture ne représente directement un âge ou un statut.

La pression réduit la marge disponible, uniforme de 0 à 450 ms en temps normal et de 0 à 180 ms sous pression. Les choix immédiats ne consomment aucune marge supplémentaire. Dans l’ordre du tableau, les modes 0 et 1 suivent respectivement le 10 et le 9. En cas de divergence, le mode 2 attend 100 ms l’avis décisif du capitaine. Les modes 3 et 4 suivent le 10 si la confiance atteint la précision du 9, avec 30 ou 0 ms de coût. Le mode 5 reçoit l’avis du capitaine sans attente. Le mode 6 le demande seulement si la marge réelle permet d’attendre 100 ms, sinon le 9 agit seul. Ce dernier dispose donc d’une estimation parfaite du temps disponible.

La confiance commence à 0,85 et prend après chaque phase 75 % de sa valeur précédente plus 25 % de la justesse du 10 (0 ou 1). Le 9 connaît après coup l’option correcte même si elle n’a pas été jouée. C’est une hypothèse optimiste. L’effet du statut, le style de l’entraîneur, la fatigue et la qualité d’exécution restent à mesurer. Aucune probabilité observée de franchissement ou de victoire ne peut être déduite des résultats.

## Reproduction

Le CSV contient 3 024 lignes. Après les six paramètres viennent les effectifs. Les gains sont les désaccords finaux avec le 10 qui corrigent une erreur, les pertes ceux qui en introduisent une, avant prise en compte du délai. Les conflits désignent les désaccords initiaux 9–10. La dernière colonne cumule les confiances avant décision en millièmes. Les contrôles vérifient les écarts appariés, les témoins avant intervention et les modes avec et sans délai.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror leadership44.cpp -o simulation
./simulation > grille44.csv
python3 analyse44.py
```

[Travaux d’Ashford et coll. sur la prise de décision en rugby](https://www.research.ed.ac.uk/files/318261154/AshfordEtalPESP2022CoachingPlayerDecisionMaking.pdf) et [étude de cas du Munster](https://pmc.ncbi.nlm.nih.gov/articles/PMC9413507/) pour le contexte sur l’autonomie et le partage des responsabilités. Les paramètres numériques sont des hypothèses de simulation.
