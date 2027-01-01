# Rugby Manager 0.27 — Quand le 13 doit-il s’engager ?

**Décision proposée.** Évaluer séparément la lecture de la feinte, la répartition des couloirs et la capacité du 15 à intervenir. Le premier déplacement du 13 peut être opposé à celui du porteur tout en protégeant une zone utile.

## Ce que montre la recherche

[Brault, Bideau, Kulpa et Craig, 2012](https://doi.org/10.1371/journal.pone.0037494) étudient le crochet en réalité virtuelle au rugby. Les experts ont déclenché leur mouvement plus tard (p < 0,001) et commis moins d’erreurs de déplacement (p < 0,05). Ils exploitaient davantage les informations liées au mouvement du centre de masse. Cela motive la séparation des indices précoces et tardifs. Le protocole ne calibre ni les délais ni les pourcentages du prototype.

## Expérience centrale

Le 15 part au large avec 150 ms de retard supplémentaire. Le premier indice est trompeur dans 30 % des cas. Le second indique le bon côté avec une probabilité de 80 %. Changer de direction coûte 120 ms. Taux simulés sur des situations identiques.

| Mode du 13 | Départ opposé au porteur | Recours au 15 | Brèche après les deux lignes |
|---|---:|---:|---:|
| 0. Suivre les épaules | 30,00 % | 39,56 % | 13,15 % |
| 1. Attendre le bassin | 20,07 % | 45,95 % | 17,62 % |
| 2. S’engager si les indices concordent, sinon attendre la trajectoire | 6,02 % | 47,29 % | 18,34 % |
| 3. Attendre la trajectoire certaine | 0 % | 59,00 % | 20,35 % |
| 4. Suivre les épaules vers le côté découvert, sinon attendre le bassin | 25,05 % | 43,25 % | 11,99 % |
| 5. Couvrir d’emblée le côté opposé au 15 | 50,00 % | 60,52 % | 9,58 % |

Un recours signifie que le 13 manque la mise à portée, y compris si le 15 échoue. Le mode 5 évite 3,57 points de brèches par rapport au mode 0, pour 20,96 points supplémentaires de recours. Le déplacement opposé du mode 5 est intentionnel. Il serait trompeur de le comptabiliser automatiquement comme une erreur de lecture. Le mode 3 illustre le prix du temps perdu malgré une direction finale certaine.

## Effet du retard du 15

Même paramétrage, brèches après les deux lignes.

| Retard supplémentaire | Épaules | Lecture selon la couverture | Couloirs répartis |
|---|---:|---:|---:|
| 0 ms | 8,58 % | 8,15 % | 6,88 % |
| 150 ms | 13,15 % | 11,99 % | 9,58 % |
| 300 ms | 17,09 % | 14,71 % | 11,09 % |
| 600 ms | 22,02 % | 17,02 % | 11,98 % |
| 900 ms | 25,99 % | 22,10 % | 17,62 % |

Les deux derniers délais sont des tests extrêmes. Sur 450 combinaisons, le mode 5 minimise les brèches 432 fois et le mode 0 les 18 autres fois. Ces configurations partagent les mêmes tirages et n’ont aucune pondération selon leur fréquence réelle. Le classement favorise la répartition fixe car le porteur ne change jamais de cible en voyant la défense, le 13 connaît la position du 15 et aucun coût ultérieur n’est attribué à ses interventions.

Si on limite le choix aux modes 0 et 1, leurs taux de brèches sont égaux vers 67,6 % de premiers indices trompeurs dans le scénario central. Au-dessus, le second indice devient plus intéressant. Ce seuil est une interpolation entre deux scénarios simulés. Il ne faut pas le coder comme constante de joueur.

## Construction du test

- 50 000 scènes équilibrées entre deux couloirs, rejouées avec une première indication correcte puis inversée. Les fréquences de feinte de 10, 30, 50, 70 et 90 % sont des pondérations des deux résultats. La feinte est définie par l’inversion parfaite du premier indice. Le bassin est un substitut simplifié du mouvement corporel, disponible indépendamment du premier indice.
- Sur un axe latéral en mètres, le 13 part à 5 et le 15 à 3 ou 7. Le porteur vise 0 ou 9 avec une variation uniforme de ±1. Les vitesses latérales constantes varient de 4 à 6 m/s. Le premier indice permet de courir 350 ms avant la trajectoire certaine, le second 170 ms. Sa fiabilité vaut 65, 80 ou 95 %.
- Une fois la cible connue, il reste au 13 entre 350 et 1 000 ms, diminuées de 0, 120 ou 240 ms en cas de demi-tour. Le 15 dispose du temps initial augmenté de 550 à 1 000 ms de profondeur, moins son retard. La cible est couverte à 0,85 m près. Aucune collision, accélération ni réussite technique du plaquage n’est simulée.
- Le calcul teste chaque acteur de manière indépendante après révélation de la cible. La position du 15 est connue sans erreur. Aucun effet de fatigue cognitive n’a été estimé. Le code reste un prototype autonome. Les assertions vérifient notamment que le retard du 15 ne change pas les interventions du 13 et ne peut pas réduire les brèches dans ces règles.

## Prochain test utile

Permettre au porteur d’observer le premier pas du 13 et de changer de couloir à un coût lié à sa vitesse. Mesurer aussi la disponibilité du 15 sur la phase suivante après une intervention. Ce sont les deux hypothèses les plus susceptibles de modifier le classement.

## Reproduction

C++17 et Python 3 sans dépendance externe. Le premier fichier contient les effectifs bruts, le second les taux pondérés. Les gains et pertes dans grille27.csv sont relatifs au mode 3.

```sh
g++ -O2 -Wall -Wextra -Werror -std=c++17 perception27.cpp -o test27
./test27 > grille27.csv
python3 analyse27.py
```
