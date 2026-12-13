# Tester une phase sans jouer un match

Depuis la racine du dépôt avec Node.js 20 ou plus :

```sh
node server/v4/banc-scenes.js --liste
node server/v4/banc-scenes.js --phase MAUL
node server/v4/banc-scenes.js ESSAI-TRANSFO-TOUCHE --graines 7 --trace --sortie /tmp/rugby-traces
node server/test-v4-banc-scenes.js
```

`--phase` prend le préfixe avant le premier tiret d’un identifiant : par exemple
`AVANTAGE`, `ESSAI`, `ENVOI`, ou `RELAIS` pour les sorties de ruck existantes.
On peut aussi passer plusieurs identifiants exacts. Par défaut : graines 3, 5
et 7, dans les deux sens. Aucun match n'est joué avant les scènes. Les horizons
des séquences sont bornés en ticks à 0,1 s, même quand le chrono officiel est
arrêté. Si la sortie n’arrive pas, on lit « ÉVÉNEMENT ABSENT », jamais « OK »
par défaut. GitHub Actions lance les familles couvertes séparément.

Voir le [tableau des phases et cas à compléter](TABLEAU-PHASES.md) pour le périmètre étendu.

| Phase | Question | Variante et observation |
| --- | --- | --- |
| Maul | Qui introduit si le ballon reste injouable après « use it » ? | À maul immobile et tirage contrôlé identiques : la défense hérite de la mêlée, sauf après réception directe, où elle revient au réceptionneur. Les annonces et le délai sont vérifiés. |
| Avantage | L’arbitre laisse-t-il jouer, ou revient-il à la marque ? | Après une perte de possession, la sanction posée est rejouée une seule fois à sa marque (mêlée ou pénalité). Sans perte : contrôle sans progression et cas avec 15 m de gain. |
| Essai et transformation | Le ballon est-il transformé sur l’axe réel de la marque ? | Même distance à la ligne, couloir centre ou touche. On vérifie un seul essai, une seule tentative, +0 ou +2 selon l’issue, puis la remise en jeu au centre par le camp qui a encaissé. La graine 7 à la touche couvre une tentative ratée dans les deux sens sur le moteur de départ. |
| Coup d’envoi | Que change le franchissement des 10 m ? | Cibles injectées à 6/14 m ; mise en place, vol et réception laissés au moteur. On vérifie la sanction de longueur côté 6 m, sans supposer que le règlement impose toujours le seul choix simulé (mêlée). |

Les contrats du banc portent sur des observables, pas sur un vainqueur forcé.
`MOTEUR` désigne un stimulus contrôlé : ni le choix du botteur, ni la décision
de sortir le maul, ni la création de la faute ne sont démontrés par ces
scènes. `SEQUENCE` déroule une chaîne sans forcer le résultat ; elle ne mesure
ni l'efficacité du GOAP sur une saison, ni les statistiques d'un match entier.
Les 15 m de l'avantage sont un stimulus clair ; le test ne certifie pas le
seuil du moteur ni l’évaluation de tous les avantages tactiques.

## Pour Claude Code : faire évoluer une phase

1. Choisir un identifiant et lire `server/v4/scenes-phases.js` ou le lot
   correspondant dans `banc-scenes.js`. Rejouer avant de coder. Conserver le
   `.jsonl` et repérer le premier événement divergent.
2. Ajouter un témoin qui ne change qu’un facteur. Poser les joueurs et le
   ballon avant le premier tick ; ne pas assigner les buts ou les actions
   aux agents. S'il faut injecter une intention ou bloquer un tirage, le dire
   dans `injecte` et garder le niveau `MOTEUR`.
3. Lancer l’identifiant seul, puis sa famille et le banc complet. Comparer
   les deux sens sans exiger la même identité de receveur ou le même
   résultat de tir lorsqu’il n’existe pas de contrat de symétrie.
4. Si le comportement de match change, faire ensuite le contrôle sur matchs
   entiers exigé par `AGENTS.md`. Une scène verte ne clôt pas un bug général.
