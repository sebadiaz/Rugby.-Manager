# Rugby Manager 0.16 — Le soutien après le premier contact

## Décision pour le moteur

Garder la passe avant contact comme première option. Si le 10 est rejoint, réévaluer les soutiens à partir du point de réception prévu, du temps nécessaire pour libérer les bras et de la proximité des défenseurs. En l’absence de cible, protéger la sortie du ballon. La profondeur supplémentaire de 1,5 m est un scénario prometteur dans cette grille. Elle ne constitue pas un placement optimal établi.

## Comparaison sur les mêmes actions

Le tableau utilise 1 944 situations par ligne, avec le 12 et le 14 reculés de 1,5 m au départ, un retard supplémentaire du soutien au sol de 200 ms et une libération des bras en 120 ms.

| Stratégie | Franchissement | Soutien à temps | Grattage simulé | Issue incertaine | Mètres pondérés |
|---|---:|---:|---:|---:|---:|
| 0 Porter puis protéger | 440 | 191 | 1 313 | 0 | 2,49 |
| 1 Porter puis tenter la passe au contact si la cible est accessible | 1 093 | 225 | 148 | 478 | 5,56 |
| 2 Porter puis filtrer les passes au contact | 1 082 | 223 | 225 | 414 | 5,49 |
| 3 Transmettre dès le premier choix | 1 579 | 156 | 76 | 133 | 7,75 |
| 4 Anticiper le contact puis protéger si rejoint | 1 597 | 130 | 158 | 59 | 7,84 |
| 5 Anticiper puis tenter une passe au contact filtrée si rejoint | 1 704 | 79 | 48 | 113 | 8,23 |

La stratégie 5 reprend les mêmes 288 séquences atteignant le premier contact que la stratégie 4. Le 10 tente 182 passes au contact, dont 128 arrivent au soutien et 54 sont déviées. Les 59 trajectoires coupées avant ce recours sont communes aux deux stratégies. La stratégie 5 ajoute 107 franchissements mais seulement 56 issues favorables supplémentaires, car une partie des actions se terminait déjà par un soutien à temps. Elle ajoute en moyenne 2,01 m sur les 288 séquences arrivées au contact. Ce dernier chiffre décrit le déplacement après contact, y compris les secondes pertes éventuelles.

Une issue favorable signifie que le porteur a atteint la profondeur défensive initiale plus 2 m, ou que le soutien est arrivé à temps au sol. Le banc ne joue pas la phase suivante. La possession future reste donc estimée. Les mètres pondérés sont la coordonnée longitudinale finale depuis le 9, comptée pour zéro en cas de perte ou d’incertitude, puis moyennée sur les 1 944 scènes. Ce choix de comptage n’est pas une valeur de terrain calibrée.

## Sensibilité de la stratégie 5

| Recul supplémentaire des soutiens | Passes reçues au contact | Franchissements supplémentaires face à 4 | Issues favorables supplémentaires |
|---|---:|---:|---:|
| 0 m | 0 | 0 | 0 |
| 1,5 m | 128 | 107 | 56 |
| 3 m | 57 | 21 | 5 |

Le recul change aussi les décisions défensives. Les écarts sont calculés dans chaque placement. À profondeur initiale, les soutiens dépassent le point de contact avant la prise ou se trouvent hors de portée. À 3 m, la limite de portée exclut plus de trajectoires.

| Libération des bras à 1,5 m de recul | Tentatives | Réceptions | Déviations | Franchissements | Issues favorables |
|---|---:|---:|---:|---:|---:|
| 120 ms | 182 | 128 | 54 | 1 704 | 1 783 |
| 200 ms | 153 | 124 | 29 | 1 719 | 1 780 |
| 280 ms | 0 | 0 | 0 | 1 597 | 1 727 |

À 200 ms, le filtre exclut certaines passes risquées et le point de réception se déplace. Les tentatives diffèrent entre lignes. Le résultat ne signifie pas que ralentir volontairement le geste est bénéfique. À 280 ms, la limite imposée de 270 ms ferme mécaniquement toutes les fenêtres.

À 120 ms de libération, l’augmentation du retard de soutien de 0 à 200 puis 400 ms fait passer les issues favorables de 1 810 à 1 783 puis 1 738. Seule la course au ballon au sol est affectée par ce paramètre.

## Hypothèses et limites

La grille est celle du banc 0.15, quatre attaquants et trois défenseurs. Le pas est de 20 ms. Le 9 sert le 10. Les décisions anticipées utilisent un horizon de 600 ms, une réévaluation toutes les 100 ms et un délai d’exécution de 80 ms. La période initiale peut durer six secondes afin de ne pas censurer les courses profondes. Les conditions croisent 1 944 scènes, six règles, trois placements, trois retards de soutien et trois délais de bras. Les 314 928 lignes incluent des répétitions identiques quand un paramètre ne joue aucun rôle. Aucune p-value sur ces lignes ne décrirait des matchs réels.

Seul le 10 peut tenter une passe au contact. Le point de contact est approximé par le début du pas. Le porteur est considéré immobile pendant le geste. Le soutien continue à vitesse constante, doit être à moins de 6 m ou à cette limite au contact et ne doit pas dépasser le point de contact à la réception. Le ballon voyage à 12 m/s. La fenêtre de bras varie de 170 à 270 ms selon l’angle. Le filtre élimine les couloirs dont un défenseur visible s’approche à 1,10 m ou moins. Le contrôle final inclut aussi les défenseurs masqués, avec un rayon de 85 cm. Un geste bloqué dans le mode 1 coûte 200 ms de retard supplémentaire dans la course au sol. Après réception, le soutien court droit et les défenseurs restants convergent. Le premier plaqueur et le 10 sont exclus de ce deuxième duel.

Le premier soutien et le premier adversaire disponibles sont comparés selon leur distance, une vitesse de référence de 5,5 m/s, un temps de réaction et un coût de changement de direction. Le soutien peut arriver jusqu’à 300 ms après l’adversaire. Ce seuil est une hypothèse. Il n’y a ni simulation complète de ruck, ni sanction, ni suivi d’un ballon libre, ni modélisation biomécanique des bras. Les résultats sont synthétiques.

## Reproduction

Utiliser Python 3 avec pandas et un compilateur C++17.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror ruck16.cpp -o ruck16
./ruck16 > duels16.csv
python3 analyse16.py
```

Le script recrée bilan16.csv. Les codes de stratégie suivent le premier tableau. Dans duels16.csv, option est le numéro visé au contact, zéro sans tentative. reception concerne uniquement cette passe. Les temps de soutien valent −1 quand aucune course au sol ne tranche l’action. Dans le bilan, conserve additionne ligne et securise. succes_possible y ajoute les issues incertaines. Aucun dépassement de durée n’a été observé. Les contrôles comparent les états initiaux des stratégies 4 et 5 et leur identité sans possibilité de passe au contact.
