# Rugby Manager 0.43 — Le 7 peut-il compter sur le 8 ?

Lorsque le 9 part au ras, le 7 décide s’il doit accompagner le 8. Son expérience peut libérer un avant pour la suite, mais aussi laisser le 9 seul. Le choix de conception à retenir est une mémoire individuelle du partenaire, de la zone et du rôle. Si le 8 revient en jeu, le 7 retrouve les observations faites avec lui.

Les résultats portent sur **les décisions d’engagement**. Aucun déplacement, contact, gain de terrain ou turnover n’est calculé. Chaque ligne totalise 100 % aux arrondis près. Un soutien suffit dans 75 % des situations en moyenne, deux dans les autres. « Aucun » regroupe toutes les situations sans engagement du 7 ou du 8. « Un au lieu de deux » exclut ces absences.

Sauf indication contraire, la moitié des annonces sont reçues, les erreurs de lecture sont indépendantes, le duo est stable et le seuil vaut 50 %. Le premier tableau porte sur 50 000 premières actions. Les suivants agrègent 12 actions dans chacune des 50 000 séquences. Ces actions partagent une mémoire et ne sont donc pas indépendantes.

## Expérience commune sur la première action, en % 

| Configuration | Aucun | Un au lieu de deux | Un de trop | Nombre exact |
|---|---:|---:|---:|---:|
| 0 matchs | 0,00 | 4,82 | 27,14 | 68,04 |
| 5 matchs | 5,09 | 6,25 | 12,73 | 75,93 |
| 20 matchs | 4,89 | 6,33 | 12,20 | 76,58 |
| 50 matchs | 4,48 | 6,34 | 12,25 | 76,92 |

## Après 50 matchs, moyenne des 12 actions en % 

| Configuration | Aucun | Un au lieu de deux | Un de trop | Nombre exact |
|---|---:|---:|---:|---:|
| Stable · 50 % | 4,68 | 6,18 | 12,30 | 76,84 |
| Stable · 75 % | 1,85 | 5,90 | 14,28 | 77,97 |
| Stable · 90 % | 0,51 | 5,31 | 20,67 | 73,51 |
| Ancien réflexe · 50 % | 11,15 | 5,97 | 17,95 | 64,92 |
| Ancien réflexe · 75 % | 9,86 | 5,55 | 22,28 | 62,30 |
| Ancien réflexe · 90 % | 4,21 | 5,06 | 25,41 | 65,33 |
| Nouveau partenaire reconnu · 50 % | 3,57 | 5,66 | 17,83 | 72,93 |
| Nouveau partenaire reconnu · 75 % | 0,38 | 4,92 | 25,12 | 69,59 |
| Nouveau partenaire reconnu · 90 % | 0,00 | 4,75 | 26,95 | 68,29 |
| Répartition annoncée | 1,96 | 5,92 | 13,90 | 78,22 |

## Changement de partenaire sans remise à zéro, moyenne sur 12 actions en % 

| Configuration | Aucun | Un au lieu de deux | Un de trop | Nombre exact |
|---|---:|---:|---:|---:|
| Annonces 0 % · seuil 50 % | 22,30 | 4,94 | 26,95 | 45,81 |
| Annonces 0 % · seuil 75 % | 19,75 | 4,11 | 35,61 | 40,53 |
| Annonces 0 % · seuil 90 % | 8,42 | 3,12 | 41,86 | 46,60 |
| Annonces 50 % · seuil 50 % | 11,15 | 5,97 | 17,95 | 64,92 |
| Annonces 50 % · seuil 75 % | 9,86 | 5,55 | 22,28 | 62,30 |
| Annonces 50 % · seuil 90 % | 4,21 | 5,06 | 25,41 | 65,33 |
| Annonces 90 % · seuil 50 % | 2,23 | 6,80 | 10,76 | 80,22 |
| Annonces 90 % · seuil 75 % | 1,98 | 6,71 | 11,63 | 79,69 |
| Annonces 90 % · seuil 90 % | 0,85 | 6,61 | 12,25 | 80,28 |

## Stabilité et erreurs communes, moyenne sur 12 actions en % 

| Configuration | Aucun | Un au lieu de deux | Un de trop | Nombre exact |
|---|---:|---:|---:|---:|
| Erreurs indépendantes · 50 % | 4,68 | 6,18 | 12,30 | 76,84 |
| Erreurs liées · 50 % | 5,83 | 4,85 | 15,41 | 73,90 |
| Erreurs indépendantes · 75 % | 1,85 | 5,90 | 14,28 | 77,97 |
| Erreurs liées · 75 % | 2,29 | 4,92 | 16,88 | 75,91 |
| Erreurs indépendantes · 90 % | 0,51 | 5,31 | 20,67 | 73,51 |
| Erreurs liées · 90 % | 0,64 | 4,50 | 23,04 | 71,82 |

## Interprétation pour l’entraîneur

- **Duo stable.** Passer de 50 à 75 % de confiance requise pour déléguer réduit les absences de 2,83 points et augmente les engagements superflus de 1,98 point. Passer à 90 % protège davantage le 9 mais mobilise plus souvent un joueur supplémentaire. Le seuil dépend du coût que l’entraîneur attribue à chaque erreur.
- **Remplacement.** Le nouveau 8 a ici des habitudes volontairement opposées. Si le 7 réutilise les habitudes du titulaire, il se trompe souvent. Même après remise à zéro, il n’a pas encore beaucoup d’exemples. Répéter une consigne par zone avant l’entrée permet de réduire les doublons. Cette consigne est supposée parfaitement comprise.
- **Erreur commune.** Au seuil de 75 %, la proportion exacte tombe de 77,97 à 75,91 % si les joueurs partagent leur erreur dans 75 % des lectures. Une séance vidéo pourrait demander à chacun d’évaluer le danger avant de comparer les réponses. L’efficacité pédagogique de cette piste reste à mesurer.

## Mécanisme des agents

Le 8 s’engage si son évaluation signale un danger. Sinon sa probabilité d’engagement vaut 8, 24, 76 ou 92 % dans quatre zones abstraites équiprobables. Un changement de rôle inverse ces probabilités. Chacun lit correctement le danger dans 80 % des cas. En mode lié, le 8 utilise le même tirage de lecture que le 7 sur 75 % des phases. Leur précision marginale reste identique.

Le 7 suit toujours si sa propre lecture signale un danger. Sinon il couvre si le 8 annonce qu’il ne vient pas. En l’absence de message, il ne délègue que si (engagements observés + 1) / (observations + 2) dépasse strictement le seuil choisi dans cette zone. Une annonce reçue décrit correctement la décision du 8, d’où une réduction mécanique des absences quand la communication s’améliore. Le 7 observe l’action réelle du 8 après la décision, même sans annonce. Seul le 7 apprend ici. Les rôles ne sont pas symétriques.

Chaque match partagé représente par hypothèse quatre situations pertinentes. Les niveaux 0, 5, 20 et 50 utilisent des historiques emboîtés. Aucun bonus de cohésion ne dépend directement du nombre de matchs. Un joueur inconnu est couvert par défaut, ce qui explique le zéro initial dans la colonne « Aucun ». Les trois seuils sont des réglages de simulation. Le rapport lissé estime une fréquence d’engagement, pas la fiabilité d’une intervention au contact.

## Reproduction et contrôles

Le CSV contient 3 456 lignes. Les six premiers champs identifient le seuil, les erreurs liées (0 ou 1), les matchs, le scénario, la probabilité de réception et le numéro de phase. Les champs suivants sont des effectifs. Les scénarios sont 0 pour le duo stable, 1 pour les habitudes inversées avec mémoire conservée, 2 pour les mêmes habitudes inversées avec mémoire neuve et 3 pour une consigne qui attribue au 8 les deux premières zones en l’absence de message et de danger perçu. Le programme utilise les mêmes tirages pour chaque comparaison. Les contrôles vérifient la partition des décisions, la remise à zéro et l’effet des communications.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror duo43.cpp -o duo43
./duo43 > grille43.csv
python3 analyse43.py
```

## Validation à prévoir

[Sedeaud et coll., 2017](https://pubmed.ncbi.nlm.nih.gov/28287036/) ont reconstitué les sélections communes de paires de deuxièmes lignes, de demis et de centres français. [Saulière et coll., 2019](https://doi.org/10.3389/fspor.2019.00044) ont étudié l’expérience collective des équipes nationales. Ces études observationnelles ne donnent pas les paramètres du duo 7–8.

Pour une calibration vidéo, coder les identités, les minutes ensemble, la zone, la consigne si disponible, la menace défensive avant décision, l'engagement et l'arrivée effective de chaque soutien. Distinguer une annonce inaudible sur la vidéo d'une absence d'annonce. Comparer les mêmes joueurs avec plusieurs partenaires et réserver des matchs entiers au test. Étudier aussi les changements progressifs de rôle et la possibilité d’un autre soutien que le 7 ou le 8.
