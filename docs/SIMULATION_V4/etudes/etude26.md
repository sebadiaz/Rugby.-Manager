# Rugby Manager 0.26 — Qui couvre le 12 ?

**Résultat du prototype.** Quand le 12 a déjà quitté son couloir, le 13 doit tenir compte de la position du 15. Il peut lui éviter une intervention sans empêcher davantage de franchissements. Les compter séparément change l’évaluation du joueur.

## Une lecture de la première vague

L’étude de [Diniz, Barreiros et Passos (2014)](https://pubmed.ncbi.nlm.nih.gov/24787445/) sur le deux contre un au rugby à XV motive l’emploi de distances et de vitesses relatives. Le test simplifie ces contraintes en une distance latérale et un temps disponible. Aucun paramètre ni taux ci-dessous n’est une mesure de match.

Chaque défense est rejouée sur les mêmes 50 000 situations, moitié vers l’intérieur et moitié vers l’extérieur. Le signal anticipant la direction est juste dans environ 70 % des cas du scénario central. Une brèche signifie que ni le 13 ni le 15 n’arrivent à portée du porteur à leur ligne respective. Le recours au 15 désigne toute situation où le 13 manque l’interception, même si le 15 échoue aussi.

| Comportement avant de connaître le couloir | Recours au 15 | Brèches, 15 intérieur | Brèches, 15 extérieur |
|---|---:|---:|---:|
| 0. Attendre la lecture claire | 58,86 % | 3,95 % | 12,18 % |
| 1. Le 13 serre toujours | 56,65 % | 4,05 % | 6,79 % |
| 2. Le 13 serre sur indice intérieur | 48,33 % | 3,99 % | 8,44 % |
| 3. Même choix du 13 et le 15 s’écarte quand le 13 serre | 48,33 % | 2,89 % | 11,47 % |

Avec le 15 déjà large, le mode 2 prévient 1 868 brèches par rapport à l’attente et n’en crée aucune. S’il est intérieur, il n’en prévient aucune et en crée 18. Dans les deux cas, le 13 évite 5 267 recours au 15. Dans le premier cas, le déplacement latéral moyen du 15 passe de 3,95 à 3,38 m. Dans le second, il passe de 3,90 à 4,01 m. Une intervention évitée ne correspond donc pas systématiquement à une économie de course.

Le mode 1 obtient le meilleur résultat immédiat avec le 15 large car ce dernier couvre toutes les attaques extérieures dans cette géométrie. Le test n’établit pas que serrer systématiquement soit préférable sur le terrain.

## Placement au temps de jeu suivant

Le 15 part large. Les deux modes comparés sont rejoués avec une cible suivante imposée, y compris si la première attaque a franchi. Le tableau donne la fréquence où aucun défenseur n’atteint la deuxième cible à temps. On mesure une capacité de replacement à conditions imposées. Ces résultats ne sont pas des probabilités d’encaisser deux franchissements successifs.

| Temps de base | Direction suivante | 13 seul sur indice | 13 sur indice et 15 qui s’écarte |
|---|---|---:|---:|
| 0,8 s | Large | 63,23 % | 60,04 % |
| 0,8 s | Intérieur | 77,42 % | 83,48 % |
| 1,6 s | Large | 26,39 % | 15,79 % |
| 1,6 s | Intérieur | 41,31 % | 43,93 % |
| 2,4 s | Large | 1,10 % | 0,44 % |
| 2,4 s | Intérieur | 6,08 % | 6,08 % |

À 1,6 s, écarter le 15 permet de couvrir 5 302 situations supplémentaires au large mais en laisse 1 308 de plus sans couverture à l’intérieur. Dès la première vague, cette anticipation coûte 1 514 brèches supplémentaires. Ces événements n’ont pas la même gravité. Aucun poids arbitraire ne les additionne en une note globale.

## Protocole reproductible

Le modèle suit un axe transversal en mètres. Le 12 est déjà dépassé. Le 13 est à 5 et le 15 à 3 ou 7. Le porteur vise 0 ou 9 avec un écart uniforme de ±1 m. Les vitesses latérales constantes varient de 4 à 6 m/s. Un indice précoce donne 0,35 s d’avance, puis le vrai couloir devient visible. Le temps de course restant du 13 varie de 0,35 à 1 s. Le 15 dispose de 0,55 à 1 s de plus si nécessaire. La portée est de 0,85 m. Le déplacement latéral du 15 avant le résultat de la première vague est compté, changements de direction inclus.

Les deux joueurs visent ensuite la cible extérieure 13 ou intérieure −4. Au délai de base s’ajoutent 0 à 0,6 s et on retire 1,1 s au défenseur ayant réussi le contact, sans temps négatif. La grille croise trois qualités de lecture, deux positions du 15, quatre modes, trois délais et deux directions. Les 144 combinaisons réutilisent les mêmes tirages. Les 432 lignes du CSV distinguent ensemble des situations (couloir 0), attaque intérieure (1) et extérieure (2). Les gains et pertes portent sur les brèches face au mode 0, en nombres de situations. Le programme vérifie la cohérence des écarts et l’indépendance du choix du 13 par rapport au mouvement du 15 dans les modes 2 et 3.

Limites principales — pas d’accélération, de collision, de profondeur réellement parcourue, de plaquage manqué après contact ni de choix adaptatif du porteur. Le 12 n’est pas encore simulé. Le 15 perçoit instantanément le déplacement du 13. La fatigue et le stress restent hors de ce test pour isoler la géométrie. Ce prototype est indépendant du moteur du jeu.

## Intégration proposée

Le 13 compare le temps estimé d’arrivée de chaque défenseur dans chaque couloir avec celui du porteur. Le 15 réévalue sa course selon son propre angle de vue. Enregistrer pour chacun les brèches évitées, celles créées, les mètres parcourus et les retards de replacement. Réserver la comparaison avec une autre décision aux relectures hors match. Prochain test discriminant : faire varier le délai de perception du 15 et autoriser l’attaquant à changer de cible en voyant le 13 se resserrer.

```sh
g++ -O2 -Wall -Wextra -Werror -std=c++17 couverture26.cpp -o test26
./test26 > bilan26.csv
```
