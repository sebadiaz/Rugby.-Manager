# Rugby Manager • 1.06 • Quand donner sa chance à un jeune ?

## Décision pour le moteur

Conserver séparément le potentiel, le niveau actuel, la maturité, la qualité du mentorat et les occasions de jouer. Le calendrier optimal change quand on modifie deux paramètres encore inconnus, la perte d’apprentissage sous pression et la valeur de l’expérience acquise tôt. Aucune règle automatique de titularisation ne se justifie à ce stade.

## Cinq saisons de 18 à 22 ans inclus

Les mêmes 6 000 profils fictifs suivent chaque calendrier avec deux niveaux de mentorat. Une titularisation représente une unité d’exposition, sans modélisation des minutes ni des entrées en jeu. Les scores moyens ci-dessous sont des points de maîtrise simulée en fin de cinquième saison sur une échelle de 0 à 100. Les paramètres centraux sont une surcharge de 1, un transfert de 0,5 et aucun effet supplémentaire de l’expérience passée.

| Départs par saison | Total | Mentor 0,2 | Mentor 0,8 |
|---|---:|---:|---:|
| 4, 4, 4, 4, 4 | 20 | 61,64 | 64,31 |
| 16, 14, 10, 6, 4 | 50 | 61,37 | 64,30 |
| 10, 10, 10, 10, 10 | 50 | 63,61 | 66,37 |
| 4, 6, 10, 14, 16 | 50 | 64,25 | 66,96 |
| 16, 16, 16, 16, 16 | 80 | 62,36 | 65,48 |

À 50 départs et avec le mentor à 0,8, le calendrier progressif dépasse le calendrier régulier pour 91,2 % des profils. Le gain moyen est limité à 0,59 point. Face au calendrier décroissant, le gain moyen atteint 2,66 points. Le modèle valorise directement les matchs joués une fois la maturité atteinte. Une partie du résultat découle de ce choix.

## Deux interactions à conserver pour les tests

Avec le mentor à 0,8, parmi les 1 317 profils précoces, 80 départs donnent en moyenne 70,10 contre 69,79 pour 50 progressifs. Chez les 1 291 profils tardifs, ces niveaux passent à 60,67 et 63,49. Dans ce dernier groupe, un calendrier régulier atteint 63,46, pratiquement autant que le progressif. Les différences portent sur le niveau à 22 ans et ne permettent pas de conclure sur le niveau en fin de carrière.

Dans le calendrier progressif, passer du mentor à 0,2 au mentor à 0,8 ajoute 2,72 points en moyenne, et 4,18 chez les 1 311 joueurs très réceptifs. Ce lien est imposé dans la fonction d’apprentissage. L’expérience du titulaire et son aptitude à transmettre doivent pouvoir varier séparément. La présence d’un joueur très fort ne donne aucun bonus automatique.

## Tests de sensibilité

Avec un mentor à 0,8, le calendrier progressif devance l’intensif de 1,49 point dans le scénario central. Si le coût de surcharge est divisé par deux, il passe derrière de 0,69 point. Sans surcharge, il passe derrière de 2,47 points.

Dans une autre variante, chaque bloc de 20 titularisations déjà accumulées augmente de 10 % le terme positif d’apprentissage des saisons suivantes. Même avec la surcharge centrale, le calendrier intensif passe alors devant le progressif, 68,64 contre 68,24. À volume égal, le calendrier progressif reste devant le décroissant, 68,24 contre 66,28. Le bonus de 10 % est un test de sensibilité arbitraire.

## Équations et limites

Chaque caractéristique initiale utilise un tirage indépendant bêta(2,2) remis à l’échelle. Le niveau initial varie entre 40 et 55, le plafond entre 70 et 95, la vitesse entre 0,7 et 1,3. L’âge au milieu de la courbe logistique de maturité varie entre 18 et 23 ans. Il définit les groupes précoces (au plus 19,5 ans) et tardifs (au moins 21,5 ans). Réceptivité et sensibilité varient de 0 à 1. Les groupes très réceptifs ou sensibles dépassent 0,7.

Pour une maturité m, un volume v égal aux départs divisés par 20, une réceptivité r, une sensibilité s et un mentor h, les équations centrales sont les suivantes.

- Maturité m = logistique((âge − âge médian individuel) / 0,85).
- Apprentissage brut = (0,09 + 0,14v + 0,10hr(1 + 0,5v)) × (0,6 + 0,4m).
- Perte = 0,38s × max(0, v − 0,28 − 0,5m).
- Progression = marge jusqu’au plafond × fraction annuelle. La fraction est la vitesse multipliée par la différence entre apprentissage brut et perte, bornée entre 0 et 0,8.

Le niveau ne baisse jamais. Il n’y a ni blessures, ni régression, ni choix du coach en fonction de la performance. Aucune observation U20 de la version 1.05 ne sert à estimer ces coefficients. Les compositions ne suffisent pas à mesurer la maîtrise. Pour départager les variantes, il faudrait mesurer la même compétence au début et à la fin de chaque saison, avec des exercices comparables, les minutes jouées, le niveau des adversaires, les absences et les séances avec un mentor.

## Reproduction

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 simulation.py`. Graine 106. Les contrôles vérifient les volumes comparables, le respect du plafond et la concordance du modèle étendu avec la version centrale quand le bonus est nul.

- joueurs.csv contient les profils et les dix résultats individuels centraux.
- trajectoires.csv contient les niveaux annuels par groupe.
- mentorat.csv compare les deux qualités de transmission.
- sensibilite.csv explore douze combinaisons de surcharge et transfert. Les colonnes p10 et p90 sont les quantiles des écarts individuels.
- experience.csv teste quinze combinaisons de surcharge et d’effet cumulatif.
