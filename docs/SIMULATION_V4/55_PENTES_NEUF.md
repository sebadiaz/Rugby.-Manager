# Les demis de mêlée réagissent-ils différemment à une même situation ?

Sur les deux saisons disponibles, aucune des six pentes individuelles testées ne modifie les prévisions. Le modèle détecte des écarts de fréquence de jeu au pied entre joueurs en 2017–18, mais les reporter en 2018–19 ne réduit pas l’erreur. Pour la simulation, conserver les réactions communes au poste comme référence. Ces données ne justifient pas de déduire une note d’audace ou de sang-froid de ces comportements.

## Échantillon

On reprend les deux cibles et les contrôles du [chapitre 54](54_EFFETS_SORTIE.md), en gardant uniquement le premier intervenant déclaré au poste 9. Les 44 joueurs de 2017–18 servent à l’apprentissage sur 128 matchs. On évalue les prévisions sur 112 matchs de 2018–19 uniquement pour les 31 joueurs déjà observés, sans actualiser leurs effets en cours de saison.

| Cible | Situations d’apprentissage | Situations saison suivante | Joueurs connus, situations | Événements observés sur ces situations |
|---|---:|---:|---:|---:|
| Renversement | 5 324 | 4 314 | 3 735 | 1 649 |
| Coup de pied immédiat | 8 454 | 6 848 | 5 912 | 261 |

Les échantillons se recouvrent. Le renversement est un déplacement collectif vers un autre ruck gagné. Le coup de pied est l’action du premier intervenant et ne requiert aucun ruck suivant. Un joueur peut appliquer une consigne du club.

## Ce qui varie entre joueurs

La constante individuelle décrit la tendance générale à réaliser l’action à contexte égal. La pente individuelle mesure de combien la réaction au contexte s’écarte de celle du groupe. Les valeurs sont des écarts types sur l’échelle logit estimés en première saison. Chaque pente est ajustée séparément avec une constante aléatoire.

| Effet aléatoire | Renversement | Coup de pied |
|---|---:|---:|
| Constante seule | 0 | 0,311 |
| Pente selon l’écart de score signé | 0 | 0 |
| Pente après deux phases consécutives sans gain | 0 | 0 |
| Pente selon la dernière durée de phase moins la précédente | 0 | 0 |

Une estimation à la borne zéro signifie que le modèle retient une réaction commune. L’effet moyen du contexte peut rester important. Avec 44 joueurs et peu de coups de pied, de petites différences peuvent échapper au modèle.

## Prévision sur les joueurs retrouvés

Pour le pied, la perte logarithmique moyenne par match passe de 0,102362 sans effet individuel à 0,102545 avec constante individuelle. La différence de +0,000184 a un IC à 95 % de [−0,000675 à +0,001043]. Le test t bilatéral apparié sur 112 matchs donne p = 0,673 et p corrigée de Holm = 1. Ce test porte sur l’erreur prédictive hors saison. Il ne teste pas la variance de la constante.

Pour le renversement, les deux pertes valent 0,447282. Les six ajouts de pentes produisent également des différences exactement nulles par rapport au modèle avec constante individuelle. Le test apparié est indéfini quand toutes les différences sont nulles. Les cellules correspondantes restent vides et les huit comparaisons prévues sont conservées dans la correction en comptant les cas dégénérés à 1 en interne.

## Méthode et contrôles

Le GLMM logistique utilise les variables de contexte standardisées et les indicatrices de club et d’adversaire avec les pénalités du chapitre 54. On intègre par joueur les effets gaussiens indépendants de constante et de pente dans la vraisemblance marginale pénalisée. La quadrature de Gauss-Hermite utilise 11 points par dimension. La prévision moyenne utilise les poids a posteriori du joueur calculés en apprentissage. Un écart type inférieur à 0,00001 est ramené à zéro.

Le contrôle à 9 points en démarrant les pentes à 0,45 au lieu de 0,12 retrouve les six zéros et une constante du pied d’écart type 0,311. Un test synthétique vérifie la récupération de pentes fortes. Il ne mesure pas la puissance sur les observations réelles. Un seul coefficient linéaire par interaction, l’indépendance des effets, les joueurs récurrents entre matchs et la réutilisation de la saison de validation limitent la portée des conclusions.

Depuis server/chronologies avec les XML SuperScout, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python -B pentes_neuf.py /chemin/vers/Data /tmp/pentes_neuf.csv 11
```

[Résultats complets](../../server/chronologies/pentes_neuf.csv)

Suite — [Courses du 9 et passes après contact](56_GESTES_DIRECTS.md).
