# Rugby Manager 0.40 — Quand le 7 doit-il rester au large ?

Après un départ du 9 au ras, le 8 annonce son soutien. Le 7 peut doubler la protection ou préserver une solution extérieure si le 6 paraît en retard. Dans le prototype, cette seconde consigne donne plus d'ouvertures à 1,5 et 2,5 s dans les 27 configurations testées par délai. Elle coûte de la possession dans les 81 configurations. À 3,5 s elle perd sur les deux critères. Les mêmes scènes sont réutilisées. Ces comparaisons ne sont pas des validations indépendantes.

## Scénario central

50 000 scènes fictives par ligne, annonce perçue à 75 %, lecture correcte à 80 %, aucun décalage défensif, sortie prévue à 2,5 s. Tous les pourcentages ont pour dénominateur 50 000.

| Mode | Consigne | Conservation | Relance prête | Ouverture |
|---|---|---:|---:|---:|
| 0 | 7 seul | 55,52 % | 55,47 % | 31,06 % |
| 1 | 8 seul | 51,45 % | 51,41 % | 28,63 % |
| 2 | 7 et 8 | 83,45 % | 52,07 % | 29,09 % |
| 3 | Plus rapide estimé | 63,00 % | 62,94 % | 35,14 % |
| 4 | Lecture commune | 73,17 % | 62,45 % | 34,90 % |
| 5 | Lectures individuelles | 70,80 % | 58,75 % | 32,82 % |
| 6 | Couverture du 7 | 75,37 % | 59,87 % | 33,36 % |
| 7 | 7 attentif au 6 | 70,75 % | 64,01 % | 35,64 % |

En passant du mode 6 au mode 7, on obtient 1 140 ouvertures supplémentaires en solde net et 2 314 possessions conservées en moins. Ces pertes supplémentaires proviennent du plaqueur (+208), du gratteur (+829) et du contre-ruck (+1 277). Le principal coût vient donc de la poussée adverse dans ce scénario. Le mode 7 ne dépasse le mode 3 que de 249 ouvertures. Cette marge dépend des hypothèses.

## Décision de l'agent

Le mode 3 compare les temps estimés. Le mode 4 envoie deux soutiens en cas de danger perçu, sinon le plus rapide. Le mode 5 laisse chaque joueur appliquer cette logique avec sa propre erreur. Le mode 6 engage aussi le 7 si le 8 ne vient pas ou si son annonce est inaudible. Le mode 7 conserve cette sécurité. Si les deux devaient venir et que le 8 est entendu, le 7 reste au large lorsque le 6 est estimé en retard (erreur uniforme de ±0,35 s). Le délai prévu est connu des agents, simplification optimiste.

Pour le jeu, distinguer deux objectifs. Si une perte coûte cher, privilégier la protection. Si l'équipe a besoin de largeur immédiate, comparer le délai du 6 au temps prévu de sortie. Prochain test recommandé, laisser le 7 renoncer à s'écarter lorsqu'il voit un deuxième défenseur converger. Évaluer séparément sa capacité à repérer ce défenseur et sa tendance à prendre le risque.

## Ce que calcule le modèle

- Même génération des positions et courses que dans la version 0.39, graines 39 et 40. Le 9 est toujours plaqué. Le plaqueur est supposé avoir libéré le joueur, repris ses appuis et retrouvé le bon côté avant de jouer. Son délai varie de 0,65 à 1,75 s et celui du gratteur de 0,24 à 1,46 s. Le premier doit disposer de 0,14 s avant le premier soutien ou la sortie pour prendre le ballon. Pas de nouvelle saisie après opposition.
- En cas d'opposition avant la sortie, le duel est évalué 0,42 s après le début du contact ou à la sortie si elle intervient avant. Le score défensif uniforme de 0,55 à 1,45 est comparé à 1,30 côté attaque. Chaque deuxième intervenant arrivé ajoute 0,65. Dans 25 % des scènes un renfort défensif est prévu entre 0,6 et 1,7 s. Les trois temps défensifs au contact sont décalés de −0,2, 0 ou +0,2 s. Un avantage défensif strict donne une perte par contre-ruck.
- Une relance prête exige la possession, le 10, les deux centres et un avant extérieur. Le 6 arrive entre 0,9 et 3,5 s. Un deuxième soutien arrivé après le duel peut repartir sous conditions. Une ouverture exige en plus que la transmission de 0,65 s finisse avant la fermeture du couloir (replacement de 1,4 à 4 s plus 0,2 à 1 s). Les distributions de temps indiquées sont uniformes. Le replacement défensif est indépendant de l'engagement au contact.
- Les délais de sortie sont imposés. On suppose qu'un joueur peut extraire le ballon même si le 9 est au sol. Il manque les fautes, le détail des liaisons, les collisions, la précision des passes et le gain territorial. Une ouverture est une fenêtre de passe théorique. Aucune conclusion sur les franchissements réels ou le délai optimal en match.
- Les paramètres sont hypothétiques. Les lois 14 et 15 de [World Rugby](https://passport.world.rugby/injury-prevention-and-risk-management/breakdown-ready/breakdown-laws-dos-and-donts/) orientent la chronologie. La distinction grattage et contre-ruck s'appuie sur [8 563 rucks de Super Rugby en 2011](https://doi.org/10.1260/1747-9541.8.3.481). Les fréquences publiées par type de récupération ne donnent pas la probabilité de réussite par tentative.

## Reproduction

Compiler et exécuter dans le dossier décompressé.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror soutien40.cpp -o soutien40
./soutien40 > verification.csv
diff grille40.csv verification.csv
```

648 lignes de résultats. Les cinq premières colonnes décrivent le scénario et la consigne. Les suivantes sont des effectifs. Les deux dernières comptent les ouvertures gagnées et perdues scène par scène par rapport au mode 5 pour les modes 6 et 7 uniquement. Les assertions vérifient la partition des pertes et conservations, les inclusions entre critères, la couverture et les écarts appariés. Prototype autonome, hors du moteur principal.
