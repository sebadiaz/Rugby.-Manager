# Rugby Manager 0.66 — Temps de jeu et disponibilité

## Décision pour le moteur

Distinguer quatre événements. Le joueur accumule une exposition, peut subir une blessure, retrouve sa disponibilité après une durée variable, puis le staff décide de sa sélection. Une absence de la feuille suivante ne suffit pas à identifier une blessure. Le modèle de carrière doit conserver des historiques distincts pour les minutes, les participations effectives, les contacts, les blessures et les jours d'absence.

## Ce que les études permettent de proposer

Williams et coll. ont suivi 1 253 professionnels sur sept saisons en Premiership anglaise. Leur étude distingue l'exposition sur 30 jours en équivalents de 80 minutes et les matchs d'au moins 20 minutes sur 12 mois. La relation annuelle observée est non linéaire et le lien avec la charge récente varie avec l'exposition annuelle. [Étude de cohorte](https://pubmed.ncbi.nlm.nih.gov/28361327/)

Une autre étude sur trois saisons de Premiership relie 31 participations ou plus à une charge de blessures supérieure la saison suivante, sans lien clair avec la fréquence des blessures. Les résultats varient selon le poste et l'âge. Ce découpage ne justifie aucun malus automatique à 27 ans ou au 31e match. [Étude publiée en 2023](https://pubmed.ncbi.nlm.nih.gov/36371396/)

Pour la simulation, tester séparément la fréquence des blessures et leur durée, puis vérifier leur produit en jours perdus rapportés au temps d'exposition. L'historique de blessure devrait préciser la localisation, la date de reprise et une éventuelle récidive. La personnalité et la qualité du staff restent des hypothèses à mesurer.

## Test sur les données du projet

Le fichier partenaires.csv.gz contient des feuilles de match. La cible vaut 1 pour un joueur à nouveau inscrit avec le même club à son prochain match observé. Les remplaçants sont inclus. Au moins trois inscriptions antérieures dans la saison sont requises, à partir de la cinquième journée observée du club, avec une rencontre suivante dans les 21 jours. Les minutes d'une inscription antérieure sont calculées par différence des compteurs cumulés. La rencontre courante ne contribue pas aux minutes. Les autres compétitions et les entraînements ne sont pas couverts.

3 514 observations et 438 joueurs en 2017-2018, puis 2 596 et 422 en 2018-2019. Un joueur peut apparaître plusieurs fois. [Code historique du projet](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/partenaires.py)

| Minutes sur les 30 jours précédents en 2018-2019 | Inscrits de nouveau | Taux |
|---|---:|---:|
| 0 à 80 | 1 281 / 1 564 | 81,91 % |
| 81 à 160 | 619 / 702 | 88,18 % |
| 161 à 240 | 218 / 252 | 86,51 % |
| Plus de 240 | 70 / 78 | 89,74 % |

Ces taux combinent le rôle habituel, les décisions de sélection et la disponibilité. Les joueurs déjà absents au départ sont exclus.

## Comparaison d'un joueur à son propre historique

Le surplus est la différence entre les minutes récentes et le nombre d'inscriptions récentes multiplié par les minutes moyennes de toutes ses inscriptions antérieures de la saison. Cette moyenne inclut la période récente. Le modèle linéaire à effets fixes joueur ajuste le délai entre matchs, la part des feuilles précédentes et le nombre d'inscriptions récentes. Les erreurs types sont regroupées par joueur. Les p sont exploratoires, sans correction multiple. Les estimations indiquent des points de probabilité par surplus de 80 minutes.

| Fenêtre | 2017-2018 | p | 2018-2019 | p |
|---|---:|---:|---:|---:|
| 14 jours | −5,65 | 0,071 | −0,31 | 0,933 |
| 30 jours | −1,44 | 0,486 | +4,88 | 0,090 |
| 45 jours | +0,02 | 0,991 | +3,05 | 0,249 |

Aucune estimation ne franchit 5 %. Les résultats ne prouvent pas l'absence d'effet. Les matchs partagés et les décisions du staff peuvent aussi créer des dépendances entre joueurs.

## Validation temporelle

Régression logistique pénalisée L2, C = 1, standardisation ajustée sur la première saison, test sur la seconde. La référence comprend le rang du match, l'intervalle avant le suivant, l'assiduité, les inscriptions récentes et cumulées et les minutes habituelles. Son score de Brier atteint 0,128930. Ajouter le cumul brut donne 0,129049. Ajouter le surplus donne 0,128896. La baisse de 0,000034 est très faible. L'interaction avec le rôle habituel donne 0,128879. Une seule saison de test ne permet pas de retenir un effet robuste de l'interaction.

## Reproduction

Avec Python 3, pandas, NumPy, SciPy et scikit-learn, exécuter `python3 analyse66.py` dans le dossier extrait. Le panel pseudonymisé est fourni. Pour le reconstruire depuis le fichier historique du projet, exécuter `python3 extraction66.py /chemin/partenaires.csv.gz`. Le script de validation et le modèle à effets fixes répondent à deux questions différentes, la prévision hors saison et l'association au sein du joueur. Aucun changement dans le moteur principal.
