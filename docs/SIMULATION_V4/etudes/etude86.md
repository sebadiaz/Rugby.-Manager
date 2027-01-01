# Rugby Manager • 0.86 — Arriver à portée en deux dimensions

Le critère de 0.85 vérifiait que le défenseur avait choisi le bon côté et parcouru au moins 20 cm. Ici on vérifie aussi la séparation réelle des deux points mobiles dans le plan simulé. Une proximité géométrique ne garantit ni une bonne orientation du corps ni un plaquage.

## Comparaison sur les mêmes trajectoires

Avec feinte, délai de 700 ms, rapprochement longitudinal de 8 m/s et rayon de 60 cm, voici la proportion de duels où la distance minimale entre les centres est au plus égale au rayon.

| Règle de décision | 1,2 m/s latéral | 1,6 m/s | 2,4 m/s |
|---|---:|---:|---:|
| 0. Maintien du premier ordre | 31,72 % | 30,85 % | 20,29 % |
| 2. Révision libre avec annulation précoce | 32,81 % | 27,82 % | 14,55 % |
| 3. Révision soumise au seuil de 20 cm | 31,63 % | 30,76 % | 17,58 % |
| 4. Seuil adapté, amplitude connue | 32,81 % | 30,76 % | 19,75 % |
| 5. Amplitude sous-estimée de 25 % | 32,81 % | 28,46 % | 17,88 % |
| 6. Amplitude surestimée de 25 % | 31,49 % | 29,09 % | 20,29 % |

Avec la règle 3 et le crochet large, le diagnostic de 0.85 valide 15 381 duels sur 50 000. Seuls 8 790 passent à portée. Les 6 591 autres représentent 42,85 % des validations initiales. Changer le diagnostic et changer la règle de révision sont deux opérations distinctes. Sur ce crochet, passer de la règle 3 à la règle 4 porte le nombre à portée à 9 877. Le maintien du premier ordre atteint 10 144. Sans feinte sur le même trajet, la règle 4 atteint 54,37 % contre 53,87 % pour le maintien.

Le résultat dépend fortement du rayon. Pour le crochet large avec feinte et la règle 4, les rayons de 45, 60 et 75 cm donnent 9,83 %, 19,75 % et 23,86 %. Cette sensibilité appelle une calibration sur des trajectoires observées avant toute utilisation pour noter un joueur.

## Géométrie et décision

Le défenseur part immobile latéralement. La séparation longitudinale diminue à vitesse constante jusqu’au croisement à T. Le porteur commence son déplacement latéral à 200 ms, puis conserve sa vitesse. À T = 700 ms, les trois vitesses donnent 0,60, 0,80 et 1,20 m de décalage. Le défenseur conserve le freinage, le temps d’appui et la latence de 0.85. Le déplacement latéral du porteur est imposé, sans accélération progressive. La feinte agit sur les indices perçus, sans déplacer le centre du porteur avant 200 ms.

La décision reçoit un signal bruité à chaque pas de 10 ms. Le premier franchissement du seuil 0,25 donne le côté choisi. Un franchissement opposé permet au plus une révision. La commande initiale peut être annulée dans les 100 premières ms après son émission. Les règles 4 à 6 acceptent une révision si le déplacement projeté vers le nouveau côté atteint au moins le décalage estimé à T moins 60 cm, avec un plancher à zéro. Elles connaissent le délai exact et ignorent le vrai côté. Le rayon supposé par l’agent reste 60 cm quand le critère d’évaluation varie. Les estimations d’amplitude sont fournies au modèle. Il reste à les extraire de la perception.

La distance minimale est calculée par projection sur chaque segment de la trajectoire relative entre le départ et T. Le champ proche_ordre exige en plus un ordre correct disponible à T, sans vérifier l’orientation du bassin au premier instant de proximité. Le champ ancien est la règle de notation de 0.85 appliquée à la commande de chaque politique.

## Contrôles et reproduction

972 configurations à 50 000 trajectoires chacune, réutilisant les mêmes tirages. Les tests comparent les pas géométriques de 5 et 1 ms et retrouvent les effectifs de 0.85 dans les 486 configurations communes. Aucun changement de classification entre ces deux pas sur cette grille. Ces contrôles numériques ne valident pas le réalisme des constantes. Le code regroupe les trajectoires aux commandes identiques pour accélérer le calcul.

Compiler avec `g++ -std=c++17 -Wall -Wextra -O3 test86.cpp -o test86`, exécuter `./test86 > essais86.csv` puis `python3 bilan86.py` avec pandas. La comparaison exacte à la référence nécessite une bibliothèque C++ générant la même suite de variables normales. Les fichiers d’en-tête fournissent les modèles de décision, de mouvement et de distance. Le prototype reste indépendant du dépôt du jeu.
