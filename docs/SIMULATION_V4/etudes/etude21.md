# Rugby Manager 0.21 — Qui obtient une place après une saison peu jouée ?

## Résultat pour la simulation

Sur 300 observations de 256 joueurs distincts avec une à trois titularisations, 54 atteignent six titularisations la saison suivante, dont 48 dans le même club. Il s’agit toujours des dix premières compositions complètes observées par franchise. Le changement de club explique donc six passages du seuil dans ces données. La cause des 48 autres reste inconnue.

| Titularisations deux saisons avant la cible | Seuil atteint, tout club | Fréquence |
|---|---:|---:|
| Aucune observée | 17/138 | 12,3 % |
| 1 à 3 | 21/95 | 22,1 % |
| 4 à 5 | 6/22 | 27,3 % |
| 6 à 10 | 10/45 | 22,2 % |

Une absence dans la première fenêtre ne signifie ni début de carrière ni jeunesse. Parmi les anciens titulaires réguliers, la fréquence de retour est proche de celle des joueurs précédemment peu utilisés. Les effectifs ne justifient pas un barème croissant. Le volume de jeu lors de la saison intermédiaire diffère aussi selon les groupes.

## Changement d’entraîneur principal

La cible impose ici de retrouver six départs dans le club de départ. Le changement concerne le club d’origine, même si le joueur part ensuite.

| Transition | Continuité | Changement | Écart avec poids égal par club | p bilatérale |
|---|---:|---:|---:|---:|
| 2023 → 2024 | 16/83 | 13/76 | −1,79 point | 0,768 |
| 2024 → 2025 | 18/107 | 1/34 | −12,62 points | 0,073 |

Les fractions pondèrent chaque joueur de façon égale. Le test compare les moyennes des taux des clubs, en réattribuant les étiquettes de changement entre les onze clubs de toutes les manières possibles, à nombre de changements fixé (462 puis 165 possibilités). Il suppose les clubs échangeables sous l’hypothèse nulle. Ce repère exploratoire ne corrige ni le recrutement ni la sélection des entraîneurs. En 2025, seuls les Drua, les Highlanders et les Waratahs changent de responsable dans le codage utilisé. Aucun malus automatique n’est justifié.

## Prévision chronologique

Régression logistique avec pénalisation L2, C égal à 1. Standardisation et apprentissage sur 355 observations de 2023 pour prédire 2024. Test sur 348 observations de 2024 pour prédire 2025, dont 141 avec une à trois titularisations. Les joueurs peuvent réapparaître. Le changement de responsable est supposé connu avant la saison cible. La cible redevient six départs tous clubs confondus. Le score de Brier est l’erreur quadratique moyenne des probabilités, plus faible si la prévision est meilleure.

| Variables cumulées | Ensemble | 1 à 3 départs |
|---|---:|---:|
| Nombre de titularisations | 0,20403 | 0,13593 |
| Part comme avant, nombre de postes et différence entre les cinq derniers et les cinq premiers matchs | 0,20665 | 0,13538 |
| Volume de la saison précédente | 0,20614 | 0,13482 |
| Changement d’entraîneur | 0,20535 | 0,13395 |

Dans le sous-groupe, ajouter l’historique à la base enrichie réduit l’erreur dans 7 clubs sur 11. Le test bilatéral par inversion des signes des écarts moyens par club donne p = 0,120 sous hypothèse de symétrie indépendante. En variant le seuil à cinq puis sept départs sur dix, p vaut 0,172 puis 0,023. Ces comparaisons exploratoires multiples sont sensibles au seuil. Une seule saison de test ne permet pas de choisir un modèle définitif.

## Application proposée au demi de mêlée

Conserver trois informations distinctes dans la sauvegarde du joueur.

1. Son niveau tactique est évalué sur des scènes comparables sans conseil, comme dans l’expérience 0.20. Distinguer choix et exécution.
2. Sa vitesse d’apprentissage se mesure après un nombre comparable de répétitions puis sur des situations inédites. L’absence de match laisse cette mesure incertaine.
3. Chaque entraîneur estime séparément son adéquation au plan de jeu et la fiabilité de cette estimation. Un changement de responsable peut modifier les préférences et la hiérarchie. Les acquis restent attachés au joueur.

Test de non-régression proposé, non exécuté dans le moteur. Cloner le même 9 avec les mêmes acquis, la même fatigue et les mêmes tirages. Changer uniquement les préférences de sélection du coach. Le classement peut varier. À perception identique et sans consigne, les choix du 9 doivent rester identiques avant tout nouvel entraînement. Tester ensuite l’effet des répétitions et de la pression séparément.

## Origine et reproduction

[Super Rugby Pacific, Rugby-Data](https://github.com/transientlunatic/Rugby-Data), années 2022 à 2025. Les Rebels sont exclus comme club de départ pour conserver onze franchises communes. L’historique et la suite couvrent tous les clubs disponibles. Deux rencontres de 2022 sans composition complète sont écartées. Rapprochement par nom normalisé, exclusion de l’homonyme Harry Wilson. Les variantes de noms ou d’autres homonymes peuvent biaiser les résultats. Les codes de changement proviennent du tableau Rugby-staff.csv de l’étude. Les données ne distinguent pas transfert hors compétition, blessure, banc ou choix tactique. Elles ne mesurent ni âge, ni motivation, ni personnalité.

[Shelley et coll., 2025](https://doi.org/10.1080/02640414.2025.2458357) étudient 3 127 joueurs de la filière anglaise. Leur distinction entre repérage précoce et tardif motive la séparation entre jugement du staff et développement. Leurs taux ne sont pas transposés au Super Rugby.

Depuis le dossier décompressé, avec Python, NumPy, pandas et scikit-learn, exécuter `python3 analyse21.py`. Le script lit departs21.csv (un titulaire par ligne, poste de 1 à 15, rang du match dans son club, identifiant pseudonymisé), produit parcours21.csv et previsions21.csv, et affiche les tests. Les cases vides de nouveau_staff en 2022 et 2023 ne servent pas à prédire. Les quatre dernières colonnes de previsions21.csv sont les probabilités des modèles dans l’ordre du tableau.
