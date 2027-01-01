# Rugby Manager • 0.83 — Quand le défenseur doit-il s’engager ?

## Données de terrain

Réanalyse des tableaux 2 et 4 du chapitre 5 de [Sebastian Sherwood, Université de Waikato, 2019](https://researchcommons.waikato.ac.nz/items/3568cfc1-c70c-4cb9-85b9-80527892351f). L’unité est la première phase après une mêlée de Super Rugby 2015 avec au moins un leurre. En présence de deux leurres, l’analyse retient le plus proche du porteur. Les quatre groupes distinguent les mains présentées et le changement de trajectoire. Les 260 situations ne représentent pas toutes les mêlées.

| Leurre | Situations | Réaction observée | Percée reconstituée |
|---|---:|---:|---:|
| Aucun des deux signaux | 161 | 100 | 35 |
| Mains seules | 37 | 30 | 13 |
| Trajectoire seule | 36 | 32 | 14 |
| Deux signaux | 26 | 24 | 10 |

La réaction est le complément de l’absence de changement. Au moins un défenseur modifie son allure, fixe ses appuis ou se dirige vers le leurre. Plusieurs réactions peuvent coexister. Les effectifs de percées sont les seuls entiers compatibles avec les pourcentages par groupe arrondis au dixième. Leur somme, 72 sur 260, retrouve 27,7 %. Les tableaux ne donnent pas le croisement individuel entre réaction et percée.

### Contraste exploratoire

En regroupant les situations avec changement de trajectoire, mains présentées ou non, on obtient 56/62 réactions contre 130/198 sans changement. Rapport de fréquences 1,38, intervalle approximatif à 95 % de 1,21 à 1,57. Les percées passent de 48/198 à 24/62, rapport 1,60, intervalle de 1,07 à 2,38.

Six tests exacts bilatéraux de Fisher comparent les deux issues selon trois découpages (trajectoire, mains, au moins un signal). Pour la trajectoire, p brut de 0,000091 pour les réactions et 0,034 pour les percées. Après correction de Holm, environ 0,00045 et 0,068. Le fichier tests83.txt fournit dans cet ordre le contraste, l’issue, les deux numérateurs et dénominateurs, le rapport, ses bornes et p brut. Les tests supposent des observations indépendantes. Les données agrégées ne permettent pas de regrouper les actions par équipe ou match, ni de contrôler la qualité du surnombre.

Contrôle de cohérence : 77,5 % de 260 et 94,2 % de 26 ne correspondent à aucun effectif entier après arrondi au dixième. Ces valeurs concernent le franchissement de la ligne d’avantage, une autre issue, écartée des calculs. Le total publié des changements d’allure diffère aussi de la somme des groupes. Seule la colonne des absences de réaction, dont les effectifs concordent, sert au calcul défensif.

## Mesures cognitives

Dans le chapitre 4 de Sherwood, masquer la suite du mouvement 100 ms avant le dernier appui dégrade la précision face aux feintes par rapport à une coupure à l’appui ou 100 ms après. Ce résultat porte sur le moment où l’information disparaît. Il ne prescrit aucun délai fixe au défenseur. Au chapitre 2, le rappel de positions sur images ne suffit pas pour reproduire les évaluations des entraîneurs.

[Vawser et collègues, 2025](https://doi.org/10.1007/s10055-025-01197-y) comparent la vidéo immersive à une situation de quatre contre trois chez 15 joueurs en Australie. Les deux modalités présentent un écart absolu de 9 %. Garder les évaluations séparées. Cette comparaison ne mesure pas un gain d’entraînement.

## Test proposé pour le moteur individuel

Rejouer les quatre variantes du tableau à géométrie initiale identique. Faire varier aussi le vrai destinataire. Avant la passe, chaque défenseur estime les options à partir des seuls indices visibles. Le moteur réserve l’étiquette de leurre à l’analyse après action. Mesurer séparément la première orientation, la fixation des appuis, la correction après la passe et la percée. Tester aussi des courses où le partenaire se montre disponible et reçoit effectivement le ballon.

Comparer les fréquences par phase aux données de terrain, sans multiplier les probabilités individuelles par les rapports observés. Deux indicateurs complémentaires sont le taux de corrections avant contact et le taux de changements inutiles sur trajectoire stable. Les données actuelles ne permettent pas d’estimer une personnalité, une capacité d’inhibition ou une mémoire de travail individuelles.

Lancer `python3 leurres83.py` avec SciPy pour reproduire les calculs. Le script ne contient aucune vidéo et aucune donnée personnelle.
