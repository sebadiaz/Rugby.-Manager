# Rugby Manager • Étude 0.99
## Remplacer un joueur qui relie plusieurs groupes

Dans un vestiaire cloisonné, trois parrains issus de trois groupes différents rétablissent presque le niveau de transmission d’avant le transfert. Le signe du message reste essentiel. Dans ce modèle, la frustration circule aussi facilement que les encouragements.

### Écart moyen de transmission par rapport à la saison 1

| Vestiaire et saison | Trois du groupe de la recrue | Trois au hasard | Un par groupe |
|---|---:|---:|---:|
| Cloisonné, S2 | −5,49 % | −2,16 % | −0,69 % |
| Cloisonné, S3 avec érosion | −4,85 % | −2,93 % | −2,09 % |
| Cloisonné, S3 avec maintien | −5,67 % | −2,13 % | −0,57 % |
| Ouvert, S2 | +1,49 % | +2,04 % | +2,25 % |
| Ouvert, S3 avec érosion | +1,91 % | +2,23 % | +2,35 % |
| Ouvert, S3 avec maintien | +1,35 % | +1,94 % | +2,17 % |

Comparaison directe du parrainage mixte au parrainage local en S2, calculée comme la moyenne des rapports par vestiaire après cinq tirages. Le gain atteint 5,13 % dans les vestiaires cloisonnés et 0,75 % dans les ouverts. Il est positif dans les 120 réseaux de chaque catégorie après cette moyenne. En S3, il atteint respectivement 5,45 % et 0,81 % avec maintien, 2,93 % et 0,43 % avec érosion. Ces écarts portent uniquement sur la circulation d’un signal.

### Contrôle du mécanisme

On retire toutes les relations du joueur parti et on laisse la recrue isolée. Avec redistribution immédiate de l’attention entre les contacts restants, la diffusion varie de −3,79 % en milieu cloisonné et de +2,64 % en milieu ouvert. En conservant le dénominateur initial des anciens, elle varie de −12,97 % et −7,21 %. Le changement de signe dans les réseaux ouverts dépend donc de cette hypothèse. Il serait imprudent de récompenser le départ d’un cadre dans le moteur.

### Protocole reproductible

Les 240 réseaux synthétiques de la version 0.98 sont régénérés avec contrôle de l’identité du joueur ayant la plus forte centralité d’intermédiarité. Chaque effectif compte 45 joueurs répartis en trois groupes de 15. Le joueur central est remplacé dans son groupe après S1. Les 44 autres conservent leurs liens. Chaque tirage utilise une même permutation des anciens pour sélectionner les trois parrains selon les trois règles.

Chaque saison comporte 20 journées théoriques. En S2 le poids de chaque nouveau lien à la journée t vaut 1 − 0,85 puissance t. En S3 il poursuit cette progression ou conserve la valeur de fin de S2 multipliée par 0,95 puissance t. Les autres liens sont fixes. Les paramètres sont hypothétiques.

À la journée 10 de chaque saison, on initialise séparément chacun des trois groupes à une intensité de 1 chez les anciens du groupe et 0 ailleurs. À chaque journée de 10 à 20 incluse, chaque joueur reprend 50 % de son état et 40 % de la moyenne pondérée de ses voisins. On cumule les onze moyennes des réponses des anciens hors du groupe source, toutes sources réunies. Le joueur remplacé puis la recrue participent au relais uniquement. Chaque saison repart sans mémoire du choc précédent. Le choc représente une réaction locale hypothétique après un résultat sportif. La linéarité impose la symétrie entre victoire et défaite.

### Décision pour le moteur

Le coach peut organiser les contacts. Chaque agent conserve une part d’attention disponible après un départ, puis la réaffecte progressivement. Pour valider ce choix, tester plusieurs rythmes de réaffectation avec les mêmes tirages. Séparer ensuite la probabilité de recevoir une information tactique et la réaction émotionnelle individuelle à cette information. Un test utile serait de mesurer si le 9 reçoit une annonce modifiée du 10 et si, sous pression, il choisit de la suivre.

### Reproduction

Dans le dossier extrait, installer les dépendances avec `python3 -m pip install -r requirements.txt`, puis lancer `python3 simulation.py`. Le fichier essais.csv contient 10 800 scénarios appariés, comparaison.csv les écarts par réseau et controle.csv les départs sans parrainage. Les répétitions ne constituent pas des observations humaines indépendantes. Aucun effet sur les victoires, le moral réel ou les performances physiques n’a été estimé.
