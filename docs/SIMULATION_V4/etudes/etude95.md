# Rugby Manager • 0.95 — Le coach connaît-il la fatigue du joueur ?

## Conclusion pour le jeu

Garder un historique des écarts entre le ressenti déclaré et l’observation du coach aide si ces écarts persistent. Un changement de comportement peut inverser l’avantage. Dans le moteur, suivre la fiabilité récente de cette correction et tester sa réduction quand les désaccords changent de sens. Cette dernière adaptation reste à tester.

## Comparaison sur 6 000 matchs synthétiques de test

Les seuils sont réglés sur 6 000 autres matchs. Le titulaire commence à 100 points de prise, son remplaçant à 90. Le critère est le risque moyen d’arrachage dans les duels modélisés sur l’ensemble du match. Il ne concerne ni la probabilité de victoire ni le volume absolu de pertes par rencontre.

| Information utilisée | Risque moyen | Titulaire conservé 80 minutes |
|---|---:|---:|
| Aucun changement | 16,344 % | 100 % |
| Remplacement systématique à 65 minutes | 15,840 % | 0 % |
| Déclaration du joueur | 15,907 % | 47,6 % |
| Observation du coach | 15,771 % | 35,9 % |
| Moyenne des deux | 15,774 % | 40,2 % |
| Correction sur 2 observations | 15,739 % | 37,2 % |
| Correction sur 8 observations | 15,722 % | 37,1 % |
| Correction sur 32 observations | 15,719 % | 37,0 % |
| État interne connu, seuil fixe | 15,688 % | 35,1 % |
| Meilleure minute connue après le match | 15,652 % | 20,7 % |

Les deux dernières lignes servent de repères. L’écart entre le coach seul et la correction sur huit observations est de 0,049 point, intervalle approximatif apparié à 95 % de 0,044 à 0,053 point. Cet intervalle mesure la variation des tirages synthétiques à règles fixes. Il ne valide pas les paramètres sur le terrain.

## Un historique périmé peut nuire

En gardant les seuils précédents et les mêmes efforts, on change uniquement le biais de déclaration en match par rapport au passé.

| Biais actuel | Moyenne simple | Correction sur huit observations |
|---|---:|---:|
| Inchangé | 15,774 % | 15,722 % |
| Disparu | 15,723 % | 15,781 % |
| Inversé | 15,777 % | 15,945 % |

Avec un biais stable, la déclaration seule fait conserver le titulaire dans 76,6 % des matchs du groupe qui minimise sa fatigue et 17,2 % du groupe qui la majore. Après correction sur huit observations, ces taux passent à 37,6 % et 36,8 %. Le simulateur attribue la même distribution d’efforts aux groupes. On ne peut pas déduire d’un désaccord qu’un joueur ment.

## Méthode et limites

Chaque match tire huit charges de dix minutes entre 0,5 et 1,5 et une intensité indépendante dans ce même intervalle. Comme en 0.94, la fatigue physique P augmente de intensité × charge / 100 par minute et la composante mentale M de intensité × (0,5 + 0,5 × charge) / 90. À la pause P conserve 70 % et M 50 % de leur valeur. Les états sont plafonnés à 1. La prise vaut 80 + (prise fraîche − 80) × (1 − P), la latence 60 M. Le risque est interpolé dans grille94.csv et pondéré par la charge.

Le signal interne du titulaire est 0,7 P + 0,3 M. Le ressenti ajoute un bruit normal d’écart-type 0,06. Le signal déclaré ajoute un biais de −0,18, 0 ou +0,18 avec groupes de même taille. Le coach observe l’état interne avec un bruit indépendant d’écart-type 0,12 dans le cas central, 0,04 ou 0,20 en sensibilité. Les signaux sont bornés entre 0 et 1. Le coach n’a pas de biais systématique dans cette expérience.

Sur des observations antérieures simulées séparément, la moyenne des déclarations moins les estimations du coach est soustraite à la déclaration du jour. Le résultat est borné puis moyenné avec l’avis du coach. Le seuil de chaque règle est choisi entre 0,10 et 1,04 par pas de 0,02. Le premier dépassement ou égalité entre la 40e et la 75e minute, par pas de cinq minutes, déclenche le remplacement. Le code contrôle que le choix jusqu’à chaque instant dépend uniquement des signaux déjà disponibles. Le scénario rétrospectif est exclu de cette contrainte.

[Étude de l’Université du Cap](https://open.uct.ac.za/items/590062c2-9d7f-4319-8253-f58b1d324057). Les appréciations de la difficulté technique des séances par joueurs et entraîneurs ne coïncident que partiellement. Le travail traite d’entraînement et ne fournit pas les biais de fatigue en match utilisés ici. La stabilité des déclarations, l’indépendance des erreurs et le poids des deux fatigues sont des hypothèses.

## Reproduction

Exécuter `python3 coach95.py` avec NumPy et pandas. bilan95.csv contient les résultats par profil, méthode et précision du coach. decisions95.csv détaille les choix de test dans le cas central. La minute 80 signifie maintien. controles95.txt conserve les contrôles de sensibilité. Il s’agit d’un prototype autonome, sans modification du dépôt du jeu.
