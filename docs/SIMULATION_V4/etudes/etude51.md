# Rugby Manager 0.51 — Ce que le recruteur peut apprendre des actions

**Recommandation.** Suivre séparément la fréquence des sollicitations et les gains ballon en main. Afficher la quantité d’observations. Garder la réaction à la pression indéterminée quand la seule information disponible est le score. Le porteur peut exécuter une consigne du 9 ou du 10.

## Échantillon et mesures

Les exports historiques du projet couvrent les saisons 2017–2018 et 2018–2019. Le panel croise par identifiant les courses après ruck, les parts du réseau de passes et les gains ajustés. La première analyse requiert 20 occasions par état du score et par saison et au moins trois joueurs par poste. Elle retient 155 joueurs sur les quinze numéros. Le contrôle à 40 occasions en retient 123. Les 43 427 expositions de la deuxième saison sont des couples joueur–occasion. Plusieurs joueurs peuvent être présents sur une même sortie. Le temps de présence est estimé et les positions viennent des exports.

![Stabilité](stabilite51.png)

La fréquence de premier porteur est le nombre de premières courses rapporté aux occasions admissibles. Les parts de passes reçues et émises sont des moyennes par match. Les trois mesures de course sont les écarts aux attentes du modèle de contexte antérieur. Le retard est un contraste ajusté entre équipe menée et équipe à égalité ou devant. Les modèles antérieurs de contexte ne sont pas réestimés ici.

## Deux dimensions candidates

Analyse parallèle sur sept indicateurs centrés par poste et standardisés dans la première saison. Les deux premières valeurs propres, 2,55 et 1,46, dépassent les seuils à 95 % obtenus par 2 999 permutations indépendantes dans les postes, 1,45 et 1,27. La troisième, 1,01, reste en dessous de 1,15. Deux dimensions sont également retenues au seuil de 40 occasions.

L’analyse factorielle exploratoire avec rotation Varimax donne les charges suivantes. Les signes sont orientés pour faciliter la lecture.

| Indicateur | F1 sollicitation | F2 gain en course |
|---|---:|---:|
| Premier porteur | 0,55 | −0,08 |
| Passes reçues | 0,98 | −0,09 |
| Passes émises | 0,44 | −0,24 |
| Mètres ajustés | −0,08 | 0,99 |
| Courses de 10 m ou plus | −0,08 | 0,86 |
| Courses à zéro mètre | 0,13 | −0,58 |
| Réaction au retard | 0,05 | −0,04 |

Les charges proches de 1 signalent que les facteurs dépendent fortement des réceptions et des mètres. Les mesures de course dérivent en partie des mêmes actions. Éviter de compter deux fois une compétence dans le moteur.

**Contrôle structurel.** Sur les six premières mesures, ajustement par moindres carrés des 15 corrélations hors diagonale en première saison. Un modèle à deux facteurs corrélés, trois indicateurs par facteur et résidus indépendants, donne une erreur quadratique moyenne sous racine de 0,066 en seconde saison contre 0,189 pour un facteur unique. Une charge atteint la borne 0,999. Ce contrôle inspiré de l’analyse confirmatoire est exploratoire, avec les mêmes joueurs et une structure choisie après examen des données. Il ne valide pas deux traits de personnalité.

## Stabilité individuelle

Les scores factoriels de la seconde saison emploient les charges de la première avec un recentrage par saison. Les tests bilatéraux permutent les profils de la deuxième saison dans chaque poste 2 999 fois. Correction de Holm sur neuf tests par seuil. Les valeurs p concernent la stabilité par poste. Le contrôle supplémentaire par club retire aussi les effets moyens du premier club observé dans chaque saison.

| Mesure | r par poste | r poste et club | p corrigée | r au seuil 40 | p corrigée à 40 |
|---|---:|---:|---:|---:|---:|
| Premier porteur | 0,544 | 0,534 | 0,003 | 0,533 | 0,003 |
| Sollicitation | 0,488 | 0,492 | 0,003 | 0,465 | 0,003 |
| Gain en course | 0,269 | 0,239 | 0,030 | 0,192 | 0,324 |
| Réaction au retard | −0,084 | −0,084 | 0,578 | 0,039 | 0,903 |

Une variation de score inexpliquée ne mesure pas directement l’anxiété. Le manque de stabilité peut aussi refléter le bruit de mesure ou un changement de rôle.

## Prévoir la fréquence de premier porteur la saison suivante

L’estimation bêta-binomiale empirique combine la fréquence du poste et le bilan individuel de première saison. Si le joueur porte k fois en n occasions et que la moyenne du poste est m, sa prévision vaut (k + 181,44 × m) / (n + 181,44). Le poids est estimé par maximisation de vraisemblance marginale en première saison et vaut 171,71 dans le contrôle plus strict. C’est une approximation car les observations de coéquipiers se recouvrent. La même estimation globale est utilisée pour les deux états du score, sauf dans la dernière colonne.

| Erreur RMSE en points de pourcentage | Poste | Fréquence brute | Lissage global | Lissage par état du score |
|---|---:|---:|---:|---:|
| Ensemble | 2,36 | 2,40 | 2,03 | — |
| Équipe menée | 3,20 | 3,29 | 3,02 | 3,12 |
| Égalité ou avance | 2,71 | 2,74 | 2,43 | 2,52 |

Chaque joueur pèse autant. Le gain global de 13,8 % sur le poste seul reste incertain, avec p = 0,071 pour un test exploratoire bilatéral par inversion des signes des écarts moyens de perte quadratique dans les 12 clubs de deuxième saison. Ce test suppose les clubs indépendants et les écarts symétriques. Il ne tient pas compte des hypothèses multiples de l’ensemble du projet.

En retirant successivement chaque club de première saison du calcul des moyennes et du poids de lissage, l’erreur passe de 2,55 à 2,03 points. Le lissage bat le poste dans 11 clubs sur 12. Les historiques personnels restent disponibles. Les deux saisons servent à sélectionner les joueurs suffisamment exposés. Cette sélection rétrospective limite la généralisation aux recrues et aux joueurs sortis de l’effectif.

## Application

Un joueur fictif compte 12 premières courses en 100 occasions, pour un poste à 7 %. Sa prévision lissée vaut 8,78 %. Avec 60 en 500, sa fréquence brute reste 12 % et la prévision monte à 10,67 %. Ces valeurs décrivent une probabilité marginale. Dans un ruck, les probabilités des candidats doivent être rendues compatibles avec la présence réelle, les options tactiques et le choix final du 9.

Les états cachés à l’échelle des phases nécessitent une chronologie des occasions et des acteurs. Les agrégats saisonniers ne suffisent pas. Aucun modèle causal ni diagnostic psychologique n’a été ajusté.

## Reproduction

Dans le dossier décompressé, exécuter `python analyse51.py` puis `python controle51.py` avec NumPy, pandas, SciPy, scikit-learn et Matplotlib. Le panel sans noms ni identifiants individuels est inclus. Le script optionnel extrait.py requiert les fichiers historiques initiative_joueurs.csv, centralites_joueurs.csv, percussion_joueurs.csv et partenaires.csv.gz dans le dossier courant. Voir aussi les [exports du projet](https://github.com/sebadiaz/Rugby.-Manager/tree/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies).
