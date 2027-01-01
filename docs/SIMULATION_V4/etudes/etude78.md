# Rugby Manager • 0.78 — Un transfert révèle-t-il une progression ?

## Résultat

Parmi les 201 joueurs suivis, 15 changent de club entre les deux saisons. Leur temps moyen par inscription sur la feuille augmente de 13,61 minutes contre 0,37 pour les 186 autres. Parmi les 55 joueurs qui gagnent strictement plus de dix minutes, 20 améliorent aussi leur indicateur de mètres par course, dont 4 des 9 recrues concernées. Une variation positive individuelle, même minime, est comptée ici. Ce décompte ne prouve pas une progression durable.

### Comparaisons ajustées sur les cinq premières feuilles

| Facteur | Variation étudiée | Coefficient | IC 95 % | p |
|---|---|---:|---:|---:|
| Changement de club | Minutes par feuille | +11,31 | +2,52 à +20,10 | 0,012 |
| Changement de club | Mètres par course au-delà de l’attendu | +0,085 | −0,446 à +0,616 | 0,752 |
| Changement de club | Courses de 10 m ou plus, points de pourcentage ajustés | −0,16 | −2,43 à +2,10 | 0,888 |
| Changement de club | Courses sans gain, points de pourcentage ajustés | −1,07 | −6,47 à +4,34 | 0,698 |
| Dix minutes supplémentaires par feuille | Mètres par course au-delà de l’attendu | −0,012 | −0,104 à +0,080 | 0,800 |

À temps initial comparable, la différence de minutes associée à un changement de club reste positive sur trois feuilles (+11,21) et huit feuilles (+8,44). En ajoutant un effet fixe du club d’arrivée sur cinq feuilles, elle vaut +10,57 minutes. Retirer un club à la fois donne +6,98 à +13,38. Le coefficient des mètres par course change de signe selon le club exclu.

## Origine et méthode

[Feuilles de match](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/partenaires.csv.gz) et [indicateurs de course](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/percussion_joueurs.csv) issus des exports du projet, 2017–2018 et 2018–2019, suivi arrêté au 14 avril 2019. Deux saisons par joueur et un club unique dans chaque saison. La différence des compteurs de minutes avant deux inscriptions successives fournit la durée de la première. Il faut donc une sixième feuille pour en mesurer cinq. Une inscription sans entrée vaut zéro. Une absence ne compte pas.

Les indicateurs saisonniers de course sont des écarts aux modèles ajustés sur la première saison selon poste, club, adversaire, période, zone, bord, rang et type de course. Les fenêtres des minutes et des performances ne coïncident donc que partiellement. Les exports de course exigent au moins vingt courses admissibles par saison. Les joueurs peu utilisés ou sortis du suivi sont sous-représentés.

Régressions linéaires des variations sur le changement de club avec contrôle du temps initial et, pour les courses, du niveau initial de l’indicateur. Le modèle par dix minutes ajoute la variation du temps de jeu. Intervalles bilatéraux de Student avec erreurs robustes HC3. Les valeurs p sont exploratoires, sans correction de multiplicité ni prise en compte complète des dépendances par club. Les changements de club ne sont pas aléatoires. Blessures, concurrence et recrutement sélectif peuvent expliquer les écarts. L’âge initial est renseigné dans 29 cas sur 201. Ces données ne permettent pas d’établir une éclosion à 27 ans ni d’isoler la psychologie ou l’effet du coach.

## Décision pour la simulation

Lors d’un transfert, recalculer la concurrence au poste et la probabilité d’être aligné. Garder la compétence du joueur et les apprentissages de 0.77. Actualiser séparément l’évaluation du recruteur à mesure que le joueur est observé. Une hausse de minutes peut réduire l’incertitude du recruteur sans modifier le niveau du joueur. Ne pas convertir le coefficient de 11,31 minutes en bonus automatique.

Test proposé pour le moteur : rejouer un même transfert avec des concurrents différents, en gelant la technique et l’apprentissage. Seules la sélection et les occasions de jeu devraient changer directement. Pour tester une progression tardive, il faudrait des saisons supplémentaires avec dates de naissance, disponibilité, poste, entraîneur et statistiques par action.

## Reproduction

Dans le dossier décompressé, lancer `python3 analyse78.py` avec NumPy, pandas et SciPy. panel78.csv regroupe les lignes du modèle principal. Dans estimations78.csv, delta désigne le changement de minutes, diff la variation de l’indicateur de course et change la mobilité. Dans clubs78.csv, 0 conserve tous les clubs.
