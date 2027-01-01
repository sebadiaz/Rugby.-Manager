# Rugby Manager • 0.87 — Du passage à portée à la prise

Le prototype C++ ajoute deux conditions à la version 0.86. Il faut rester à portée assez longtemps pour engager la prise, puis pouvoir absorber le glissement latéral relatif. Le résultat est une prise initiale jugée tenable. La chute, le ballon, les collisions et la durée réelle du maintien ne sont pas simulés.

## Où les duels échouent

Feinte, stratégie 4 de 0.86 (révision si le déplacement estimé est possible), délai de 700 ms, vitesse latérale du porteur de 1,6 m/s, rapprochement à 8 m/s et rayon de 60 cm. Les deux masses valent 95 kg. La fermeture nécessite 30 ms et la capacité effective vaut 240 N·s. Ces valeurs sont des hypothèses de jeu.

| Issue exclusive | Duels sur 50 000 | Part |
|---|---:|---:|
| Hors de portée | 34 619 | 69,24 % |
| Passage trop bref | 609 | 1,22 % |
| Prise engagée puis échappée selon le seuil | 3 496 | 6,99 % |
| Prise initiale tenable | 11 276 | 22,55 % |

Sur les 15 381 mises à portée, 73,31 % passent les deux conditions. Parmi les 14 772 engagements, 23,67 % échouent au second test. Le premier diagnostic à examiner ici est la trajectoire avant le contact.

## Test de sensibilité

À capacité 240 N·s, réduire le délai de fermeture de 45 à 15 ms augmente les engagements de 13 320 à 15 359 mais laisse le nombre de prises tenables à 11 276. Les occasions supplémentaires dépassent toutes le seuil de glissement. À 320 N·s, le même changement fait passer les prises tenables de 13 320 à 13 761. Le bénéfice d’un geste plus rapide dépend donc du deuxième filtre dans ce prototype. Cela ne mesure pas un effet d’entraînement réel.

## Mécanisme

La première fenêtre continue de proximité est découpée aux intersections entre la trajectoire relative et le cercle de 60 cm, jusqu’au croisement longitudinal. Seules les 100 dernières ms sont nécessaires car la vitesse minimale de rapprochement est de 6 m/s. La vitesse tangentielle à l’entrée est la valeur absolue du produit vectoriel de la séparation et de la vitesse relative divisée par le rayon. La vitesse du défenseur vient de la dérivée analytique du modèle de 0.85.

Avec m et M les masses, le coût de glissement est J = mM/(m+M) × vitesse tangentielle. C’est une approximation de l’impulsion tangentielle nécessaire pour annuler le glissement relatif de deux points libres. La capacité est un seuil de jeu, sans mesure biomécanique individuelle. Les trajectoires restent imposées. Les effets de rotation, de l’appui au sol, de la vitesse normale et de l’action des bras restent à modéliser. Le changement de masse du porteur ne modifie ici que la masse réduite. La proximité suffit à déclencher la tentative, même si le défenseur regarde ailleurs.

[Étude de référence sur 2 092 plaquages du Super 14](https://pubmed.ncbi.nlm.nih.gov/24707919/). Les associations rapportées concernant le raffut et la poussée des jambes motivent de futurs tests séparés. Les paramètres du prototype ne sont pas estimés à partir de cette étude.

## Reproduction et contrôle

Compiler avec `g++ -std=c++17 -O3 -Wall -Wextra test87.cpp -o test87`, lancer `./test87 > essais87.csv`, puis `python3 bilan87.py` avec pandas. Les en-têtes antérieurs et essais86.csv sont fournis. Le test exact suppose la même génération de bruit normal C++.

Les 324 conditions de 0.86 au rayon de 60 cm sont croisées avec trois délais, trois masses du porteur et trois capacités, soit 8 748 combinaisons. Les mêmes 50 000 bruits sont réutilisés pour comparer les conditions. La colonne proche reproduit les effectifs de la référence. La colonne divergences compare les classifications de prise à 1 et 5 ms sur les mêmes mises à portée. Le maximum est de 8 cas sur 50 000. Les assertions vérifient notamment une rencontre axiale de 75 ms sans glissement, une trajectoire hors de portée, et la monotonie des deux seuils. Les noms de stratégies suivent 0.86. Le logiciel est un banc de test séparé du jeu.
