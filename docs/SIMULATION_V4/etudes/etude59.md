# Rugby Manager 0.59 — Un vestiaire tendu est-il divisé ?

Au huitième tour, les témoins ont une tension moyenne de 46,28 sur 100 sans préférence de groupe et de 46,50 avec une préférence forte. La fréquence de deux camps passe pourtant de 8,59 % à 21,33 %. Un indicateur unique de moral masquerait cet écart.

## Interventions au quatrième tour

Les valeurs ci-dessous concernent la préférence forte. Les 13 partenaires du 9 et du 10 sont évalués à la fin du huitième tour.

| Intervention | Tension sur 100 | Deux camps |
|---|---:|---:|
| Aucune | 46,50 | 21,33 % |
| Médiation supposée réussie | 11,47 | 0,00 % |
| Joueur le plus écouté apaisé | 39,94 | 15,30 % |
| Joueur tiré au sort apaisé | 41,07 | 15,38 % |
| Un tour entre groupes | 43,02 | 15,21 % |
| Un tour dans le même groupe | 42,69 | 19,90 % |

La médiation suppose la fin immédiate du conflit. Le modèle ne donne aucune probabilité de réussite à l'entraîneur. Le joueur le plus écouté réduit un peu plus la tension moyenne que le joueur aléatoire. Les chiffres ne permettent pas de lui attribuer un avantage clair sur la formation de camps.

Le test des échanges a été ajouté après les premières observations. Chaque joueur écoute une fois un partenaire de l'autre groupe ou du sien, hors 9 et 10 dans les deux cas. Cette comparaison isole mieux le mélange que le témoin. Avec préférence forte, les écarts appariés entre les deux interventions sont de −4,42 points (IC 95 % de −5,18 à −3,66) et −4,96 points (−5,74 à −4,18) selon la graine. Sans préférence, les fréquences sont de 7,73 % et 7,44 %. Il n'y a donc pas de gain systématique à imposer le mélange.

## Sensibilité à la définition de deux camps

Au moins trois partenaires de chaque côté doivent dépasser en valeur absolue le seuil d'opinion indiqué ou l'atteindre. Le 9 et le 10 ne comptent pas.

| Seuil | Témoin | Échanges mixtes | Même groupe |
|---|---:|---:|---:|
| 0,15 | 48,86 % | 42,23 % | 47,78 % |
| 0,25 | 21,33 % | 15,21 % | 19,90 % |
| 0,35 | 6,09 % | 3,00 % | 4,74 % |

Ces fréquences sont sensibles au seuil. Il s'agit de prises de position opposées à un instant donné. Au tour 12, quatre tours après la fin du conflit, le témoin à préférence forte conserve une tension de 25,76 mais seulement 0,01 % de divisions au seuil central. Aucune conclusion sur la formation de clans durables ne suit de cette expérience.

## Modèle reproductible

Deux graines de 5 000 groupes, deux structures de contacts et six scénarios donnent 120 000 trajectoires appariées de 16 tours. Les tours ne représentent aucune durée réelle. Les scénarios réutilisent les mêmes caractéristiques individuelles et tirages de contacts ordinaires. Les intervalles normaux utilisent les différences par groupe simulé. Ils décrivent uniquement la variabilité des tirages.

Les postes 1 à 8 sont associés au 9 et les postes 11 à 15 au 10 pour construire les probabilités de rencontre. Les poids dirigés sont log-normaux, multipliés par 1 ou 4 au sein du groupe et par 2 pour écouter le 9 ou le 10. Les positions initiales des 13 joueurs sont neutres. Les deux sources ont une tension de 1 et des opinions +1 et −1 pendant huit tours, puis zéro. Les groupes de contacts sont donc imposés. Seules les opinions se propagent.

À chaque tour, chacun écoute un partenaire. Pour la tension et l'opinion, le nouvel état vaut 0,96 fois la moyenne pondérée de son propre état et de celui du partenaire, avec un poids individuel fixe de 25 à 55 % sur le partenaire. La mise à jour est simultanée. L'intervention individuelle multiplie les deux états du joueur choisi par 0,2 à chaque tour dès le quatrième. Le capitaine expérimental est celui qui cumule le plus de probabilités d'être écouté parmi les 13. Le CSV indique les écarts contre le témoin, la dispersion des opinions et la tension sur une échelle multipliée par 100.

Avec Python 3 et NumPy, exécuter dans le dossier extrait

```sh
python3 vestiaire59.py
python3 bilan59.py
```

Le premier programme affiche aussi les écarts mixtes contre même groupe et leurs demi-largeurs d'intervalle. Le second présente les paires tension et fréquence de division aux tours 3, 8, 12 et 16.

## Décision pour le moteur

Suivre séparément la tension, les prises de position et la durée de la division. Le prochain test devrait laisser les opinions modifier les probabilités de rencontre, puis mesurer si le groupe reste divisé après le retour au calme du 9 et du 10. Ce prototype autonome ne modifie ni la confiance de la version 0.58 ni les performances en match.
