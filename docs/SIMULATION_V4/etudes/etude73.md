# Rugby Manager 0.73 — Le soutien arrive-t-il à temps pour se lier ?

## Décision pour le moteur

Le premier soutien arrivé ne détermine pas seul la phase. Conserver trois événements horodatés pour le porteur tenu, le contact du deuxième défenseur, la fin de la liaison du soutien offensif et la mise au sol. Après un plaquage, suivre séparément le ballon, la remise en position des joueurs et le premier contact légal au-dessus du ballon.

## Même ordre, issue différente

Ligne 40 du fichier des contacts, graine 73. Temps mesurés depuis le contact initial dans le simulateur.

| Événement | Témoin | Les deux avancés de 150 ms |
|---|---:|---:|
| Arrivée du soutien offensif | 658 ms | 508 ms |
| Liaison possible | 775 ms | 625 ms |
| Mise au sol prévue en l'absence de maul | 639 ms | 639 ms |
| Arrivée du deuxième défenseur | 947 ms | 797 ms |
| Issue | Plaquage puis ruck | Maul |

Dans les deux cas, le soutien offensif devance son adversaire de 289 ms. Dans le second cas il dispose de 14 ms de marge pour terminer sa liaison. Cette scène illustre la sensibilité du classement à la résolution temporelle. Le moteur devrait ordonner les événements à l'intérieur d'un pas de simulation.

## Résultats centraux

Les quatre dernières colonnes sont exclusives et rapportées à tous les contacts simulés. Le ruck et les deux reprises directes supposent ici un plaquage préalable. On ne prédit pas le vainqueur du ruck ou du maul.

| Variante | Attaque arrivée avant le second défenseur | Maul | Ruck | Reprise attaque | Reprise défense |
|---|---:|---:|---:|---:|---:|
| Témoin | 49,88 % | 32,08 % | 54,01 % | 5,94 % | 7,97 % |
| Attaque avancée | 65,40 % | 48,29 % | 42,83 % | 6,24 % | 2,63 % |
| Défense avancée | 34,82 % | 28,78 % | 57,87 % | 2,61 % | 10,74 % |
| Les deux avancés | 49,88 % | 44,73 % | 48,31 % | 2,87 % | 4,09 % |

Quand les deux arrivent plus tôt, le taux de rucks par contact baisse, alors que le taux de rucks parmi les plaquages passe de 79,52 % à 87,41 %. Le dénominateur change parce que davantage de séquences restent debout.

## Sensibilité

Avec un délai de liaison divisé par deux, le taux de mauls passe de 40,12 % à 52,87 % en avançant les deux joueurs. Avec un délai multiplié par 1,5, il passe de 24,73 % à 36,84 %. Sur les 27 combinaisons de paramètres, les écarts moyens sur les deux graines vont de +8,06 à +16,50 points. Ce résultat tient au mécanisme de course contre la mise au sol. Il ne valide pas les fréquences réelles.

## Cadre réglementaire

Les [règles 14](https://passport.world.rugby/laws-of-the-game/laws-by-number/14-tackle/), [15](https://passport.world.rugby/laws-of-the-game/laws-by-number/15-ruck/) et [16](https://passport.world.rugby/laws-of-the-game/laws-by-number/16-maul/) de World Rugby distinguent le porteur tenu et amené au sol, les adversaires debout en contact au-dessus du ballon au sol et le groupe lié debout comprenant le porteur, un partenaire et un adversaire. Le modèle suppose que l'action se déroule dans le champ de jeu et que les joueurs respectent les conditions d'entrée. Le premier défenseur est déjà lié dans les branches où un maul se forme.

## Hypothèses et reproduction

Les 22 569 lignes de la version 0.72 proviennent de 7 382 scènes distinctes avec variantes. Elles sont toutes traitées comme des prises tenues. Deux graines de délais, trois fractions de perturbation (10, 20, 30 %), trois réductions possibles du temps debout (0, 200, 400 ms), trois facteurs de liaison et quatre stratégies sont croisés. Les tirages de délais sont partagés entre les variantes d'une même scène.

Les temps d'arrivée tirés entre 250 et 1 150 ms peuvent être avancés de 150 ms. La liaison demande 80 à 220 ms avant multiplication. Le temps debout initial est tiré entre 450 et 1 150 ms, diminué de 0 à 300 ms selon le déficit d'équilibre de la version 0.72. Un deuxième défenseur engagé à temps peut réduire le délai de mise au sol, avec une latence de 50 ms plafonnée au délai restant. Le modèle clôt la branche dès formation du maul. Sinon, le porteur finit au sol. Il libère immédiatement le ballon et le premier défenseur s'écarte. Le délai d'accès après arrivée et mise au sol est de 80 ms, ou 250 ms pour le deuxième défenseur déjà engagé. Un adversaire arrivé avant la reprise prévue du ballon, sous 160 à 420 ms, est supposé entrer légalement en contact au-dessus du ballon. Ces nombres sont des paramètres expérimentaux, pas des délais réglementaires.

Les courses des soutiens ne sont pas encore simulées en 2D. Le porteur ne tente ni passe après contact ni échappée. Le modèle ne simule pas les fautes, le contest effectif ou la suite d'un maul. Les distributions des délais conditionnent fortement les sorties. Aucun paramètre n'est ajusté sur des séquences vidéo.

Exécuter `python3 soutien73.py` avec NumPy et pandas dans le dossier extrait. Le fichier mesures73.csv contient 216 lignes. Les paramètres centraux sont facteur_liaison = 1, fraction = 0,2 et reduction = 0,2. Les traces des 100 premières scènes pour la première graine utilisent un index de ligne commençant à zéro. Le prototype est autonome.
