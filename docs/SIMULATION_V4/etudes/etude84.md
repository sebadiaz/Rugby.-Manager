# Rugby Manager • 0.84 — Corriger un mauvais départ défensif

Un défenseur doit choisir gauche ou droite. Il peut revenir une fois sur sa décision. L’expérience mesure la direction choisie et la disponibilité du défenseur à une échéance donnée. Elle ne modélise ni déplacement réel ni réussite du plaquage.

## Test central

Feinte, seuil de 0,25 unité arbitraire, 500 ms disponibles, préparation motrice de 100 ms et surcoût de retournement de 80 ms. Chacune des stratégies affronte les mêmes 50 000 trajectoires de bruit.

| Règle de révision | Bon côté à temps | Mauvais côté à temps | En retard |
|---|---:|---:|---:|
| Aucune | 31,58 % | 68,27 % | 0,15 % |
| Libre | 47,40 % | 20,14 % | 32,46 % |
| Limite exacte | 47,55 % | 52,30 % | 0,15 % |
| Limite estimée à ±60 ms | 40,92 % | 52,11 % | 6,97 % |

Avec limite exacte, 34 138 premiers choix sont erronés. Le défenseur en corrige 11 158 à temps et inverse à tort 3 176 bons choix. Le gain net est de 7 982 sur 50 000. La limite exacte ne sauve que 73 situations de plus que la révision libre. Une grande partie des retards évités devient une erreur de direction. Le modèle ne valorise pas différemment ces deux échecs. Un défenseur qui couvre partiellement un intervalle pourrait modifier ce bilan.

## Sensibilité

Avec la limite exacte et le même seuil, le taux de choix corrects à temps face à une feinte vaut 24,73 %, 47,55 % et 81,63 % pour 300, 500 et 700 ms disponibles. À 500 ms, passer du seuil 0,25 au seuil 0,75 réduit les mauvais premiers choix de 68,28 % à 25,50 % de toutes les scènes, mais la réussite finale chute à 36,16 %. Certains agents ne décident pas avant la fin. Un seuil élevé peut ainsi paraître précis si on oublie les absences de décision.

## Construction

Modèle de diffusion à dérive variable inspiré de [Resulaj et coll., 2009](https://doi.org/10.1038/nature08275) pour la possibilité de réviser un choix, et des expériences d’anticipation de [Sherwood, 2019, chapitre 4](https://researchcommons.waikato.ac.nz/items/3568cfc1-c70c-4cb9-85b9-80527892351f). Tous les paramètres numériques sont hypothétiques. La durée du signal trompeur ne provient pas des coupures vidéo étudiées à Waikato.

À chaque pas de 10 ms, l’environnement ajoute un indice de moyenne égale à la dérive multipliée par 0,01 et d’écart-type 0,10. Pendant les 200 premières ms la dérive vaut 1,6 vers le bon côté ou vers le mauvais en cas de feinte. Ensuite elle vaut 4 vers le bon côté. Seul l’environnement connaît la cible. Le défenseur cumule les indices, choisit au premier franchissement et peut changer une seule fois après franchissement du seuil opposé. Toute révision annule l’ordre précédent.

La politique 0 interdit les révisions, 1 les autorise, 2 exige assez de temps pour terminer et 3 utilise une échéance décalée de +60 ou −60 ms à parts égales. La limite exacte constitue un témoin idéal. Pour le jeu, estimer l’échéance depuis la distance et la vitesse de rapprochement visibles. Comparer les erreurs d’estimation avant de rendre un veto obligatoire. Les scènes binaires ne permettent pas de calibrer la personnalité, la fatigue ou l’effet d’un entraîneur.

## Reproduction

Compiler avec `g++ -std=c++17 -O3 test84.cpp -o test84` puis lancer `./test84 > essais84.csv`. Le fichier defense84.hpp contient l’agent. Les tests vérifient la révision unique et la partition des résultats. Les 360 configurations réutilisent les mêmes séries aléatoires (graine 84). Les comptes de premiers choix et de révisions sont des diagnostics qui chevauchent les trois catégories finales. Les nombres exacts peuvent varier si la bibliothèque C++ change de générateur de nombres normaux.
