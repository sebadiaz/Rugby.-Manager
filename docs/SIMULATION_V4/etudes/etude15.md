# Rugby Manager 0.15 — Quand le 10 doit-il libérer le ballon ?

## Décision proposée

Le 10 peut commencer par porter puis passer dès qu’il perçoit un danger. Conserver deux indices distincts, la distance au défenseur visible et le temps avant contact estimé. Pour un délai d’exécution long, privilégier la seconde règle dans les prochains essais. Avec un délai court, le meilleur choix dépend de la valeur d’un contact relativement à une passe coupée. Aucune valeur réelle de seuil n’est calibrée ici.

## Protocole

Le banc C++ reprend les quatre attaquants et trois défenseurs du prototype 0.11. Le 9 sert le 10 avec 10 cm de recul supplémentaire par mètre latéral. Les courses nominales avancent à 5 m/s. Le 12 transmet ensuite au 14 s’il en a le temps et si la passe est possible. Les défenseurs choisissent individuellement une cible. Leur style et leurs annonces varient.

La grille croise trois espacements offensifs (3, 4, 5 m), trois profondeurs défensives, quatre décalages latéraux, trois intervalles défensifs, trois vitesses de passe, trois défenses et deux réglages d’annonces. Les 1 944 situations sont rejouées à l’identique. La première série croise six règles, deux délais et deux vitesses du 10. La seconde compare deux règles sur six seuils et deux délais, à vitesse nominale. Chacune comporte 46 656 lignes. Des cas sont communs aux séries. Ces répétitions déterministes ne sont pas des matchs indépendants.

Le pas est de 20 ms. Le premier choix intervient 120 ms après la réception. Le 10 qui porte peut reconsidérer son choix toutes les 100 ms. Le délai de 80 ou 200 ms débute après la décision de passer. Le receveur choisi reste ensuite fixé. La vitesse du 10 ralenti passe à 4,2 m/s au cours du portage après le premier choix. Il s’agit d’un test de ralentissement moteur, sans estimation physiologique de la fatigue. Le délai et la vitesse sont manipulés indépendamment.

## Première série

| Code et règle | Franchissements à 80 ms | À 200 ms | À 80 ms, ralenti | À 200 ms, ralenti |
|---|---:|---:|---:|---:|
| 0 Garder le ballon | 454 | 454 | 393 | 393 |
| 1 Passer dès le premier choix | 1 480 | 1 223 | 1 476 | 1 261 |
| 2 Attendre 300 ms avant de décider | 847 | 678 | 886 | 685 |
| 3 Défenseur à 3 m ou moins | 1 227 | 337 | 1 116 | 407 |
| 4 Contact prévu sous 400 ms | 1 462 | 1 133 | 1 336 | 1 045 |
| 5 Même horizon avec contrôle du couloir | 1 456 | 1 112 | 1 336 | 1 007 |

La vitesse relative et la position des défenseurs visibles sont extrapolées en ligne droite. Le temps avant contact est le premier instant auquel la séparation atteint 85 cm. La cible 12 ou 14 est choisie en fonction de l’espace prévu à la réception, avec un coût de 0,18 par mètre de passe. La règle 5 exclut les trajectoires passant à portée d’un défenseur visible en mouvement. Si elle n’en trouve aucune, le 10 conserve le ballon. Les positions des soutiens sont connues et la perception des vitesses visibles est exacte.

Avec la règle 3 à 200 ms, 843 décisions de passe ne donnent aucun lancer du 10. Avec la règle 4, il y en a 208. Cette comparaison dépend fortement des seuils. À vitesse réduite, certains résultats s’améliorent car la géométrie des courses et le moment du contact changent. Il serait injustifié d’appliquer un malus uniforme de réussite.

## Deuxième série — comparaison après réglage

On retire successivement chaque espacement offensif. Pour chaque délai et chaque méthode, le seuil qui donne le plus de franchissements sur les deux autres espacements est appliqué aux 648 scènes retirées. Les distances testées vont de 2 à 7 m par pas de 1 m et les horizons de 0,2 à 0,7 s par pas de 0,1 s. Les ex æquo sont départagés au seuil le plus bas. Le test porte sur le transfert entre espacements dans une grille connue. La première série avait déjà exploré toutes les largeurs.

| Délai | Règle | Seuils pour 3, 4 et 5 m retirés respectivement | Ligne | Contact | Passe coupée |
|---|---|---|---:|---:|---:|
| 80 ms | Distance | 6 / 6 / 6 m | 1 543 | 212 | 189 |
| 80 ms | Temps | 0,6 / 0,6 / 0,5 s | 1 494 | 299 | 151 |
| 200 ms | Distance | 7 / 6 / 6 m | 1 261 | 356 | 327 |
| 200 ms | Temps | 0,7 / 0,7 / 0,7 s | 1 268 | 449 | 227 |

À 200 ms le seuil temporel retenu touche partout la borne maximale étudiée. L’optimum reste inconnu. À 80 ms la distance gagne sur deux espacements et le temps sur le troisième. À 200 ms le temps gagne sur deux espacements et perd sur le troisième. Les 7 franchissements nets supplémentaires recouvrent 183 gains et 176 pertes sur les mêmes scènes.

À titre de sensibilité, avec un point de simulation par franchissement, zéro au contact et une pénalité C pour une passe coupée, l’avantage du temps à 80 ms vaut −49 + 38 C. Le choix bascule à C = 1,29 environ. À 200 ms il vaut 7 + 100 C. Ce calcul ne donne aucune valeur réelle à la perte de possession.

## Limites de l’interprétation

Une ligne est franchie dès qu’un porteur dépasse ou atteint la profondeur défensive de départ plus 2 m. Un contact interrompt la simulation. Une passe est dite coupée si un défenseur passe à portée du ballon en vol, sans vérifier qu’il s’en empare. Les issues décrivent toute la séquence, y compris la passe du 12. Il n’y a ni crochet, ni offload, ni continuité après plaquage. Un contact peut donc être sous-évalué.

La trace GPS du projet suit un seul joueur. Les liens de passes étudiés en 0.14 ne renseignent pas simultanément la position du 10, des défenseurs et de chaque soutien. Ces sources ne permettent pas de mesurer les seuils réels. Pour les estimer, il faudra aligner réception, premier changement de course, instant du lancer, distance et vitesse de rapprochement, disponibilité du 12 et du 14, résultat du contact et possession à la phase suivante.

## Reproduction

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror ruck15.cpp -o ruck15
./ruck15 > duels15.csv
./ruck15 seuils > seuils15.csv
python3 analyse15.py
```

Le script requiert Python 3.11 ou ultérieur. Il contrôle les tailles, les identifiants de scènes et les issues communes aux deux séries. Les horodatages du CSV sont relatifs au premier choix du 10. La valeur −1 indique l’absence de mesure. Le temps de contact prédit vaut 20 si aucun contact plus proche n’est prévu. Le choix 0 signifie qu’aucune alerte n’a déclenché de choix de passe, 10 indique une conservation après filtrage, 12 et 14 désignent les cibles prévues. Le gain est la dernière coordonnée longitudinale du ballon enregistrée, en mètres.
