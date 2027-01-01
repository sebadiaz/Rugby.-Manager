# Rugby Manager • 1.04 • Deux concurrents peuvent-ils débuter ensemble ?

Sur 518 alternances strictes A → B → A, les deux joueurs commencent ensuite ensemble au moins une des deux rencontres suivantes dans 62 cas. Le moteur doit donc pouvoir les sélectionner simultanément, à des numéros distincts, si leurs compétences le permettent.

## Deux fenêtres d’observation

On suit un numéro au sein d’une équipe et d’une saison. A débute à ce numéro et B est absent du XV. Au match suivant B prend le numéro et A sort du XV. Parmi ces 1 858 transitions, 404 sont suivies d’au moins une titularisation commune sur les trois rencontres suivantes (21,7 %).

Pour l’alternance stricte, on impose aussi que A reprenne aussitôt le numéro et que B quitte le XV. Il reste deux matchs pour observer une titularisation commune. On en compte 20 sur 191 en NPC et 42 sur 327 en Super Rugby Pacific, soit 62 sur 518 (12,0 %). Les fenêtres diffèrent, leur écart ne mesure donc pas l’effet de l’alternance.

## Le numéro initial compte

| Numéro disputé | Départs communs dans les trois matchs | Fréquence |
|---|---:|---:|
| 6 | 42 / 107 | 39,3 % |
| 7 | 46 / 117 | 39,3 % |
| 8 | 37 / 117 | 31,6 % |
| 9 | 0 / 162 | 0,0 % |
| 10 | 24 / 117 | 20,5 % |
| 11 | 37 / 83 | 44,6 % |
| 13 | 41 / 97 | 42,3 % |

Dans 63 des 162 transitions au 9, les deux joueurs sont pourtant chacun titulaires sur la période de suivi, toujours lors de matchs différents. Ce zéro observé ne justifie aucune interdiction générale.

## Que savait le coach avant les trois rencontres ?

Sur les quatre compositions disponibles jusqu’au remplacement inclus, trois situations s’excluent mutuellement.

| Historique | Débuts communs ultérieurs |
|---|---:|
| Aucun des deux vu sous un autre numéro | 224 / 1 452 (15,4 %) |
| Au moins un autre numéro observé, sans départ commun | 39 / 132 (29,5 %) |
| Déjà titulaires ensemble | 141 / 274 (51,5 %) |

Le numéro initial et les possibilités de repositionnement expliquent potentiellement une partie des différences. L’absence de polyvalence observée sur quatre rencontres peut simplement refléter un manque d’occasions.

## Prévision hors échantillon

Régression logistique avec pénalisation L2, C = 1. Chaque année de test utilise uniquement les années antérieures pour l’ajustement. La cible vaut 1 dès qu’un départ commun apparaît dans les trois matchs suivants. Le score de Brier mesure la moyenne des erreurs de probabilité au carré. Plus il est faible, meilleure est la prévision.

| Année | Cas test | Numéro et compétition | Base | Enrichi |
|---|---:|---:|---:|---:|
| 2023 | 330 | 0,1566 | 0,1539 | 0,1512 |
| 2024 | 487 | 0,1466 | 0,1454 | 0,1382 |
| 2025 | 457 | 0,1482 | 0,1446 | 0,1497 |

La base ajoute la série de trois titularisations de A et la présence de B dans au moins un des deux XV précédant le premier match de A étudié. Le modèle enrichi ajoute la présence sous un autre numéro et un départ commun antérieur. Aucune variable de suivi ne sert à prédire.

En 2025, sur les 191 cas où B avait débuté récemment sans A dans les deux XV antérieurs, le modèle enrichi donne 12,2 % contre 16,2 % observés et 16,8 % pour la base. Pour l’ensemble du test, le gain de Brier de la variante enrichie vaut −0,0052 avec un intervalle descriptif de −0,0119 à +0,0013 par 10 000 rééchantillonnages des 25 couples compétition-équipe. Le gain reste incertain. Les fenêtres se chevauchent et les adversaires peuvent être dépendants.

## Traduction dans le jeu

Conserver trois informations distinctes. La concurrence porte sur une place précise. La polyvalence dépend des aptitudes du joueur aux postes encore disponibles. La coopération dépend des comportements observés. Exemple de test au numéro 8, si A reprend le 8 et B peut évoluer au 6, le moteur doit considérer A et B ensemble sans dégrader automatiquement leur entente. Si les deux ne savent jouer que 9, l’un peut rester hors du XV sans pénalité relationnelle automatique.

Pour distinguer rivalité constructive et destructive, relever séparément l’évolution de l’effort individuel à exercice comparable et les choix de coopération quand une aide est possible. Une variation des compositions seule ne mesure ni hostilité, ni entraide, ni motivation.

## Reproduction et limites

Données pseudonymisées de l’étude 103 issues des extraits de [Rugby-Data](https://github.com/transientlunatic/Rugby-Data). Couverture exploitable partielle du NPC 2021–2025 et du Super Rugby Pacific 2022–2025. Sept XV complets consécutifs dans les extraits sont requis. Une rencontre manquante, un homonyme ou une variante de nom peuvent modifier les séquences. Les identifiants sont locaux à chaque équipe et saison. Les observations sont des transitions et non des paires uniques. Aucune information fiable sur les remplaçants, blessures ou intentions.

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 analyse.py`. Le dossier fournit xv.json, les références sources.json, observations.csv, les probabilités test2025.csv, les scores validation.csv et sortie.txt. Pour les alternances strictes, filtrer alternance et b_absent à 1 puis lire ensuite. Le champ passe désigne un départ commun passé, jamais une passe de ballon.
