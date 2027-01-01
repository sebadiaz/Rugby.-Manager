# Rugby Manager 0.62 — Le défenseur revient-il après un échec ?

## Observation

Sur 16 423 fenêtres avec un duel suivant dans les 15 secondes, le même plaqueur principal intervient 104 fois sur 1 485 après un échec et 439 fois sur 14 938 après une réussite. Soit 7,00 % contre 2,94 %. La différence de 4,06 points passe à 4,23 points après standardisation sur la distance entre duels. Un retour ne renseigne ni sur la réussite du second geste ni sur la vitesse de replacement.

| Distance entre les deux duels rapides | Après réussite | Après échec |
|---|---:|---:|
| Moins de 5 m | 3,71 % | 8,13 % |
| De 5 à moins de 15 m | 3,08 % | 7,33 % |
| 15 m ou plus | 2,27 % | 6,38 % |

## Ce qui se retrouve sur les deux saisons

À délai donné, les deux groupes sont pondérés par la même distribution des trois distances dans la saison considérée. Écart après échec moins après réussite, en points de pourcentage.

| Délai | 2017 | 2018 | Ensemble |
|---|---:|---:|---:|
| Jusqu'à 15 s incluses | +2,75 | +5,94 | +4,23 |
| Plus de 15 s | +1,86 | −0,48 | +0,91 |

La direction de l'association rapide se retrouve. Son amplitude varie. La fenêtre de 15 s vient du découpage disponible. Ces tableaux ne permettent pas de fixer la durée d'un effet psychologique.

## Transfert d'une saison à l'autre

Score de Brier, plus petit si les probabilités prédites sont plus proches des observations. Estimation sur une saison, évaluation sur l'autre. Le sens 2018 vers 2017 est une vérification rétrospective. La variante demi-écart a été ajoutée après inspection des premiers résultats. Il reste à l'évaluer sur une troisième saison indépendante.

| Apprentissage → test | Délai | Distance seule | Écart commun | Demi-écart | Écart selon distance |
|---|---|---:|---:|---:|---:|
| 2017 → 2018 | ≤ 15 s | 0,032879 | 0,032686 | 0,032768 | 0,032706 |
| 2018 → 2017 | ≤ 15 s | 0,031209 | 0,031213 | 0,031135 | 0,031227 |
| 2017 → 2018 | > 15 s | 0,066562 | 0,066610 | 0,066576 | 0,066734 |
| 2018 → 2017 | > 15 s | 0,072940 | 0,072963 | 0,072951 | 0,073093 |

Le modèle commun ajoute au taux de la zone l'écart standardisé multiplié par la différence entre l'indicateur d'échec et la proportion d'échecs de cette zone à l'apprentissage. Cette correction conserve la moyenne de la zone à l'apprentissage. L'interaction utilise directement les fréquences par zone et par issue. Le gain prédictif est faible.

## Conséquence pour les agents

Journaliser au moment du contact la position, la vitesse, le temps au sol, la direction du porteur et la disponibilité des partenaires. Puis vérifier si le défenseur pouvait rejoindre le prochain duel et s'il s'y est engagé. Les coordonnées du duel futur servent à l'évaluation après coup. Les fournir à l'agent avant sa décision introduirait une information du futur.

Le contrôle historique du projet à joueur identique, possession comparable et écarts de distance et de délai limités à 5 m et 3 s donne +3,44 points en 2017 et +5,30 en 2018, tous délais réunis. Les p corrigées de Holm du tableau source sont 0,0224 et 0,00543. Elles ne concernent pas le sous-groupe rapide. Sur 138 joueurs communs, la corrélation de rang intersaison du différentiel individuel est −0,039, intervalle publié dans le projet de −0,224 à +0,155. Seuls 13 ont une différence non nulle les deux saisons. La stabilité individuelle reste indéterminée.

## Provenance et limites

[Répertoire source du projet](https://github.com/sebadiaz/Rugby.-Manager/tree/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies). Les fichiers distance_zones.csv, distance_defense.csv et stabilite_retour.csv ont été vérifiés contre cette révision. La nouvelle analyse utilise les 24 cellules de distance_zones.csv. Les deux autres fichiers fournissent les contrôles historiques. Le code de sélection est dans duels.py, retour_defense.py et distance_defense.py. Les XML bruts n'ont pas été retraités.

Les 23 983 fenêtres peuvent se chevaucher. Chacune exige trois duels suivants distincts, ordonnés et observés en cinq minutes dans la même période pour la même défense. Le critère principal concerne le premier de ces trois duels. Le corpus sélectionne donc certaines périodes de jeu. Aucun test supposant l'indépendance des fenêtres n'a été ajouté. Ni la motivation, ni la fatigue, ni le temps au sol ne sont observés ici.

Avec Python 3, pandas et NumPy, exécuter `python3 analyse62.py` dans le dossier extrait. Le code 0 de saison désigne les deux saisons regroupées. Le code rapide 1 correspond à un délai de 15 secondes ou moins.
