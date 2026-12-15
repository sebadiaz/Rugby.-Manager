# 46 — Fiches individuelles et incertitude par saison

Dans le [laboratoire](../situations/index.html?fiche=21626-9#saisons), choisir le joueur et le poste, puis consulter « Tendances par saison ». Le lien ouvre Faf de Klerk au poste de 9. L’export JSON contient les deux saisons du poste choisi. Les probabilités sont des fractions entre 0 et 1. La sélection de zone située sous cette comparaison ne concerne que les compteurs historiques.

Le catalogue compte 682 joueurs et 1 395 couples joueur-poste. Les filtres du [chapitre 24](24_VARIABLES_LATENTES.md) donnent au moins une estimation pour 677 joueurs et 1 355 couples, dont 965 en 2017–18 et 899 en 2018–19. Les postes de remplacement 16 à 23 sont exclus. Une absence de données reste distincte d’un zéro observé.

## Exemple du 9 de Sale en 2018–19

| Premier geste du 9 après ruck | Observé | Estimation | Intervalle de crédibilité à 95 % |
|---|---:|---:|---:|
| Passe | 604 / 710 | 85,20 % | 82,55 à 87,66 % |
| Course | 28 / 710 | 3,88 % | 2,62 à 5,39 % |
| Pied | 78 / 710 | 10,92 % | 8,77 à 13,26 % |

Les trois choix partagent un même dénominateur. Une loi de Dirichlet donne à la distribution des autres 9 de la saison un poids de 30 sorties, avec un demi-cas ajouté par option avant normalisation. Ce poids est un choix de l’analyse. Les intervalles marginaux proviennent des lois bêta correspondantes. Les résultats décrivent les zones rencontrées par le joueur. Pour une situation localisée, utiliser le simulateur de ruck du laboratoire.

## Autres gestes

Les neuf variables du [chapitre 45](45_PROFILS_CROISES.md) et les trois types de pied (box, occupation et rasant) sont estimés séparément. Pour chaque indicateur, le modèle logistique de contexte est ajusté en première saison. La référence est la moyenne des probabilités du contexte sur les occasions observées du joueur à ce poste dans la saison sélectionnée. L’effet individuel est réestimé séparément pour chaque saison et poste.

Le décalage sur l’échelle logit suit un a priori normal centré avec écart-type fixé à la médiane du [chapitre 25](../../server/chronologies/resultats-facteurs/bayes.csv). Intégration de −8 à +8 écarts-types par pas de 0,02. Les quantiles portent sur le taux moyen des occasions observées. Les intervalles supposent les paramètres collectifs connus et les gestes conditionnellement indépendants. Les incertitudes de codage et de composition d’équipe restent hors modèle.

Ces mesures historiques peuvent servir de repères de validation pour les agents. Elles mélangent choix et résultats techniques et ne commandent aucune action. Une calibration indépendante reste nécessaire avant tout usage prédictif.

## Accès et vérification

Dans le laboratoire, appeler `ficheSaisons('21626-9').saisons['2018']['9_passe']` pour retrouver les champs `n`, `compte`, `reference`, `probabilite` et `intervalle95`. Les fichiers embarqués stockent chaque ligne dans cet ordre, en points de base pour les taux, avec les deux bornes dans les dernières colonnes.

```sh
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/fiches.py dossier_XML docs/situations
(cd server/chronologies && python3 -B -m unittest discover)
node server/test-fiches-saisons.js
node server/test-profils-reels.js
```

[Suite — Analyse multivariée et prévision des profils](47_ANALYSE_MULTIVARIEE.md)
