# Rugby Manager 0.60 — Quand la rotation déçoit les deux groupes

## Résultat principal

La saison compte 26 journées, 14 victoires et 12 défaites. Les mêmes effectifs rejouent les deux calendriers. Entre J11 et J20, cinq défaites puis cinq victoires sont comparées à une alternance commençant par une défaite. Les autres journées sont identiques. Dans la référence, une crise est enregistrée dans 35,33 % des saisons avec série et aucune avec alternance au seuil de 45. Cette différence est propre au scénario et au critère de trois journées consécutives.

### Après cinq défaites, à J15

Écart signé en points de confiance des titulaires habituels moins celui des réservistes. Le dernier indicateur est la part moyenne de joueurs dont la confiance est sous 45.

| Gestion | Confiance /100 | Écart | Sous 45 |
|---|---:|---:|---:|
| Référence | 37,23 | +24,98 | 57,01 % |
| Interlocuteur aléatoire | 36,73 | +18,22 | 68,39 % |
| Rotation | 38,17 | −2,16 | 72,86 % |
| Capitaine titulaire influent | 38,93 | +22,85 | 55,49 % |
| Capitaine réserviste influent | 35,46 | +22,89 | 64,98 % |
| Attentes abaissées | 46,78 | +14,59 | 38,29 % |
| Rotation et attentes abaissées | 48,50 | −3,17 | 25,69 % |
| Attentes ajustées aux minutes disponibles | 51,98 | −0,32 | 8,00 % |
| Rotation et attentes ajustées | 50,20 | −0,12 | 17,27 % |

Le changement de capitaine modifie l'opinion qui circule. Le modèle donne la même capacité d'influence aux deux capitaines. Les réservistes disposent en moyenne de moins de temps de jeu que prévu. Leur mécontentement se transmet davantage si le groupe les écoute. Cette différence ne mesure aucune aptitude intrinsèque au leadership.

### Fragilité du diagnostic de crise

Une crise exige au moins 16 joueurs sous le seuil pendant trois journées de suite, au moins une fois dans la saison. Résultats pour le calendrier avec série.

| Gestion | Seuil 40 | Seuil 45 | Seuil 50 |
|---|---:|---:|---:|
| Référence | 2,29 % | 35,33 % | 90,79 % |
| Rotation | 0,63 % | 66,46 % | 100 % |
| Capitaine titulaire influent | 0,63 % | 19,83 % | 82,92 % |
| Capitaine réserviste influent | 11,67 % | 68,75 % | 99,17 % |

Le classement de la rotation et de la référence s'inverse entre 40 et 45. Conserver la distribution des opinions, la durée de la défiance et l'écart de temps de jeu. Aucun seuil isolé ne justifie une sanction automatique dans le jeu.

## Apparition de groupes

À J15 avec série, 78,78 % des contacts de référence se font entre joueurs de même statut, contre 47,83 % avec choix aléatoire. Le statut ne figure pas dans le choix de l'interlocuteur. Chaque joueur sélectionne parmi trois candidats tirés avec remise celui dont l'opinion est la plus proche. La similarité de temps de jeu rapproche les opinions. Un contact n'est pas mémorisé. Il s'agit de regroupements d'opinion, sans démonstration de liens sociaux durables. Le CSV distingue aussi les divisions avec au moins six joueurs sous 45 et six au-dessus de 65. À J15 après cinq défaites, ce critère donne zéro en référence car même les plus confiants sont affectés.

## Protocole reproductible

Deux graines de 1 200 effectifs, deux calendriers et neuf politiques donnent 43 200 trajectoires appariées. Un effectif contient 15 paires par poste. Le premier joueur commence avec une probabilité de 90 % ou de 63 % sous rotation. Huit postes tirés chaque journée se partagent 60 et 20 minutes, les autres 80 et 0. Le total est contrôlé à 1 200 minutes. Le modèle lisse les minutes avec un poids de 28 % sur la journée récente et une valeur initiale de 40.

Les attentes de référence correspondent à 60 et 42 minutes majorées d'une variation d'ambition de ±7 et d'un effet d'ancienneté de 0 à 6. Le total moyen théorique est donc de 1 620 minutes. La variante abaissée part de 50 et 29 minutes. Les deux variantes budget, ajoutées après le premier essai, utilisent les minutes espérées sous chaque politique et centrent les différences individuelles pour garantir un total de 1 200. Ces attentes sont imposées. Le modèle ne démontre ni l'acceptation d'un rôle réduit ni l'efficacité d'un discours du staff.

La confiance cible intègre les minutes manquantes, la sensibilité du joueur, l'ancienneté, l'écart salarial défavorable face au concurrent et un effet commun de victoire ou défaite. À chaque journée, le joueur parcourt 31 % de l'écart à sa cible et 10 à 30 % de l'écart à l'opinion de son interlocuteur. Dans les deux variantes capitaine, le plus ancien du statut choisi remplace l'interlocuteur ordinaire avec une probabilité de 25 %, sauf pour lui-même. Les intervalles à 95 % du CSV portent sur le différentiel apparié de crise au seuil 45 contre la référence, pour chaque graine et calendrier.

Le module Python est autonome, sans rétroaction sur les résultats sportifs ni calibration sur des clubs. Avec Python 3 et NumPy, lancer dans le dossier extrait

```sh
python3 saison60.py
python3 bilan60.py
```

Le premier script recrée les 936 lignes de mesures. Le second présente pour J15 et les références J26 la confiance, l'écart de statut, les contacts de même statut, la part sous 45, les divisions et les crises cumulées.
