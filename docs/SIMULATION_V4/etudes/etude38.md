# Rugby Manager 0.38 — Quand le 9 doit-il abandonner l’annonce du 10 ?

**Proposition.** Le 10 annonce le plan. Le 8 communique ce qu’il voit au ras. Le 9 vérifie quelles options restent praticables, puis prend la décision finale. Le moteur doit distinguer une annonce devenue obsolète, une annonce mal lue et une consigne désormais impossible à exécuter.

## Ce qui change au pied du ruck

Le 10 demande une passe au large. Après son annonce, la défense monte. Si le couloir est perçu fermé et le soutien au ras disponible, le 9 part au ras. Si les deux choix restent possibles, le 9 combine les lectures. Si les deux sont indisponibles, il renvoie la décision à un autre module. Le prototype ne simule ni le jeu au pied ni la suite du ruck.

[Recherche sur les décisions en compétition chez 16 rugbymen](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.609127/full). Les entretiens après match mettent en avant les informations et le temps disponibles selon la phase. [Ashford et coll., pratiques d’entraînement](https://www.research.ed.ac.uk/files/318261154/AshfordEtalPESP2022CoachingPlayerDecisionMaking.pdf) discutent notamment la place des cadres tactiques communs. Ces travaux motivent le scénario. Aucun de ses paramètres numériques ne provient de ces études.

## Scénario central simulé

La passe et le départ au ras sont tous deux disponibles. Le meilleur choix initial est équiprobable. Le 10 le lit correctement dans 82 % des cas. La meilleure option s’inverse ensuite dans 25 % des situations. Le 9 et le 8 estiment la situation actuelle avec une précision respective de 72 % et 67 %. Une alerte signale 80 % des inversions et se déclenche à tort dans 15 % des situations inchangées. Les erreurs des joueurs sont indépendantes conditionnellement à la situation. Le signal du 8 doit avoir une origine distincte pour éviter de compter un relais deux fois.

Chaque bonne décision vaut 1. Changer de plan coûte 0,10, même si le choix final est bon, pour représenter la coordination à refaire. Le rendement net sur 100 n’est ni une probabilité de victoire ni un nombre de points au tableau d’affichage.

| Règle | Choix justes | Écarts au plan | Rendement net sur 100 |
|---|---:|---:|---:|
| Suivre le 10 | 66,00 % | 0 % | 66,00 |
| Lecture du 9 seul | 72,00 % | 42,96 % | 67,70 |
| Croiser les avis en supposant le plan intact | 66,00 % | 0 % | 66,00 |
| Intégrer le risque moyen de changement sans alerte | 76,30 % | 22,50 % | 74,05 |
| Réévaluer avec l’alerte et les trois avis | 78,28 % | 29,28 % | 75,35 |
| Même règle avec forte déférence | 66,00 % | 0 % | 66,00 |
| Même règle avec forte opposition | 58,21 % | 72,91 % | 50,92 |

Sur 100 décisions, la réévaluation complète corrige 20,78 plans devenus ou initialement inadéquats et abandonne 8,50 plans encore judicieux. Le bilan de justesse progresse donc de 12,28 points contre l’obéissance. Sans avis du 8, la justesse descend de 78,28 % à 75,68 %. Ce gain concerne un avis indépendant de qualité connue.

## Fiabilité de l’alerte

La probabilité d’inversion après alerte vaut 64 % dans le cas central, contre 7,27 % en son absence. Le 9 change de plan dans 53,94 % des situations avec alerte et dans 18,08 % des situations sans alerte. Les deux taux sont des sorties du modèle.

On maintient les croyances du 9 à 80 % de détection et 15 % de fausses alertes tout en modifiant la qualité réelle du signal.

| Détection réelle | Fausses alertes | Rendement net | Écart face au risque moyen sans alerte |
|---|---:|---:|---:|
| 80 % | 15 % | 75,35 | +1,29 |
| 60 % | 35 % | 72,69 | −1,36 |
| 50 % | 45 % | 71,37 | −2,68 |
| 40 % | 55 % | 70,04 | −4,01 |

Sur les 72 configurations par niveau de signal, la bonne calibration améliore le rendement dans 43 cas et le laisse inchangé dans 29. Avec une détection de 60 % et 35 % de fausses alertes, le bilan passe à 14 gains, 29 pertes et 29 égalités. Une alerte doit donc avoir sa propre mémoire de fiabilité, distincte du statut de celui qui parle.

## Calcul et limites

Chaque avis de signe s reçoit un poids s × log(p / (1 − p)). La précision actualisée du 10 vaut 0,82 − 0,64 × probabilité conditionnelle d’inversion. La somme des poids détermine la probabilité de chaque action par transformation logistique. Le 9 change de plan si le gain attendu dépasse le coût de coordination. Les variantes extrêmes de déférence et d’opposition ajoutent ou retranchent arbitrairement 0,80 au seuil. Ce sont des tests de sensibilité. Aucune valeur n’est attribuée à un joueur en fonction de son âge, de ses sélections ou de sa relation au coach.

Les 288 configurations croisent quatre qualités de signal, quatre fréquences d’inversion, trois qualités de lecture du 9, trois coûts et deux états de disponibilité de l’avis du 8. Sept règles sont évaluées en énumérant exactement les événements et leurs probabilités. Le calcul correctement calibré optimise par construction le critère choisi. Aucune p-value sur les joueurs réels ne peut en être tirée. L’autorité du capitaine, les consignes du banc, la capacité à percevoir les options et l’exécution technique demandent des tests supplémentaires.

Pour calibrer sur vidéo, coder séparément l’annonce initiale, son auteur, l’instant où la défense change, la disponibilité des options, l’avis du 8, le choix du 9 et le résultat du geste. Juger le choix avant de regarder le résultat. Mesurer les fausses alertes sur les séquences sans changement et la détection sur celles avec changement.

## Reproduction

```sh
g++ -std=c++17 -O2 -Wall -Wextra -Werror initiative38.cpp -o test38
./test38 > grille38.csv
python3 bilan38.py
```

grille38.csv sépare les situations avec et sans alerte. fiabilite_alerte désigne la sensibilité réelle, le taux de fausses alertes vaut 0,95 moins cette valeur. synthese38.csv agrège les deux situations selon leur fréquence. Les codes 0 à 6 sont respectivement annonce, lecture seule, annonce supposée intacte, réévaluation, déférence, opposition et risque moyen sans alerte. Les colonnes utiles et nocives sont rapportées à toutes les décisions de la ligne. Les tests de fermeture de couloir sont séparés du calcul des taux.
