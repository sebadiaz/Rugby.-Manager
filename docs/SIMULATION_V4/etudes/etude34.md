# Rugby Manager 0.34 — Le coach repère-t-il le meilleur ou le forme-t-il ?

**Décision proposée.** Conserver la première évaluation, les minutes accordées et la progression ultérieure dans trois historiques distincts. Pour développer le meilleur joueur à un poste, réexaminer la hiérarchie chaque saison. Pour préserver la doublure, envisager une rotation plus large. Les chiffres ci-dessous décrivent un monde simulé. Ils ne mesurent pas l’effet causal du temps de jeu dans le rugby professionnel.

## Expérience appariée

Chaque groupe comprend quatre joueurs fictifs en concurrence pour un poste, avec 1 600 minutes par saison. Le joueur préféré à 18 ans est celui dont le niveau estimé est le plus élevé après ajout d’une erreur normale d’écart-type 3 dans le scénario central. Les joueurs sont rejoués avec les mêmes caractéristiques, les mêmes variations annuelles et les mêmes erreurs d’observation dans quatre politiques.

| Politique entre 18 et 22 ans inclus | Prioritaire | Chacun des trois autres | Réévaluation |
|---|---:|---:|---|
| Égalité | 400 | 400 | Sans effet |
| Favori fixe | 1 120 | 160 | Aucune |
| Revue annuelle | 1 120 | 160 | Chaque année |
| Rotation | 760 | 280 | Chaque année |

À partir de 23 ans, tous reçoivent de nouveau 400 minutes annuelles. Les aptitudes physiques ne dépendent pas de la sélection. La progression technique reprend la forme utilisée en 0.33. Le gain annuel est la marge restante jusqu’au plafond multipliée par 1 − exp(−vitesse × régularité × dose × facteur). Le facteur vaut 1 + impact × (minutes / 400 − 1). Avec un impact de 0,25, le favori fixe reçoit un facteur de 1,45 et les trois autres 0,85. La somme des minutes et celle des facteurs sont fixes. Les gains effectifs changent selon la capacité d’apprentissage et la marge de progression. Le niveau combine 45 % de physique et 55 % de compétence.

## Résultat des vingt répétitions

Les graines 34 à 53 génèrent 5 000 groupes chacune, soit 100 000 groupes et 400 000 joueurs distincts dans cette série. Les colonnes de niveau donnent des écarts moyens en points par rapport à la répartition égale. Le titulaire désigne le meilleur niveau atteint dans le groupe à la date du bilan et la doublure le deuxième. Le staff ne connaît pas ces niveaux exacts.

| Âge | Politique | Favori initial premier | Niveau du meilleur | Niveau du deuxième | Moyenne des quatre |
|---|---|---:|---:|---:|---:|
| 23 | Égalité | 57,06 % | 0 | 0 | 0 |
| 23 | Favori fixe | 75,74 % | +1,02 | −0,29 | −0,13 |
| 23 | Revue annuelle | 64,13 % | +1,24 | −0,25 | −0,06 |
| 23 | Rotation | 60,64 % | +0,63 | −0,09 | −0,01 |
| 27 | Égalité | 51,58 % | 0 | 0 | 0 |
| 27 | Favori fixe | 62,75 % | +0,44 | −0,12 | −0,09 |
| 27 | Revue annuelle | 57,21 % | +0,60 | −0,12 | −0,06 |
| 27 | Rotation | 54,26 % | +0,31 | −0,04 | −0,02 |

Le favori fixe gagne 18,68 points de probabilité de finir premier à 23 ans, entre 17,76 et 19,52 selon la répétition. Cette étendue décrit les tirages et ne constitue pas un intervalle de confiance sur le rugby réel. À 27 ans, l’avantage reste de 11,17 points. Dans ce modèle, les compétences acquises persistent et l’écart se réduit avec l’approche du plafond.

## Le contrefactuel qui révèle l’effet

Dans la série illustrative de graine 33, 2 823 favoris sur 5 000 terminent premiers à 23 ans à temps égal. Si on privilégie le même joueur cinq saisons, 3 819 terminent premiers. Les 996 promotions correspondent à des joueurs qui ne seraient pas arrivés premiers à temps égal. Cela représente 26,1 % des 3 819 succès apparents du coach. Le mécanisme de progression monotone explique pourquoi aucun favori fixe ne recule par rapport à l’égalité. La revue annuelle peut, elle, promouvoir un concurrent.

Dans cette même série, tirer au hasard le bénéficiaire initial fait passer sa fréquence de première place de 25,8 % à 42,44 % lorsqu’il est privilégié. Avec un impact nul du temps de jeu, toutes les politiques produisent exactement les mêmes niveaux. Avec un favori choisi par le staff et des impacts de 0,10, 0,25 et 0,50, le gain à 23 ans est respectivement de 9,16, 19,92 et 30,92 points. L’ampleur dépend donc fortement de l’hypothèse d’apprentissage.

## Traduction dans le jeu

- Dans la fiche du coach, distinguer la justesse de l’évaluation initiale et le développement obtenu. Réserver les carrières alternatives au banc de test. Le joueur humain ne connaît pas le scénario contrefactuel.
- Dans la préparation de saison, montrer au manager les minutes prévues pour les quatre concurrents, le temps écoulé depuis la dernière évaluation et la qualité estimée de la doublure.
- Enregistrer séparément les occasions de match, le travail individualisé et l’état motivationnel avant de tester leurs interactions. Ici, seul le temps de jeu agit. Les blessures, les départs du club, les résultats immédiats de l’équipe, les encouragements et la démotivation restent hors modèle.

## Sources et validation

[Shelley et coll., 2025](https://pubmed.ncbi.nlm.nih.gov/39912716/) étudient la désignation à haut potentiel et le parcours de rugbymen. [Solomon, 2008](https://doi.org/10.1179/ssa.2008.2.161) rapporte en basketball des associations entre attentes et retours du coach variables selon le niveau. Ces recherches motivent la question sans fournir le coefficient d’impact du prototype.

Pour estimer l’effet sur le terrain, recueillir avant chaque sélection la note du coach et une évaluation indépendante en aveugle, puis les minutes, la disponibilité, les adversaires et les répétitions à l’entraînement. Répéter une épreuve technique standardisée en fin de cycle. Les seules feuilles de match ne permettent pas d’isoler l’effet causal de la sélection.

## Reproduction

Avec Python 3 et NumPy, exécuter dans le dossier décompressé les deux commandes suivantes.

```sh
python3 formation34.py
python3 bilan34.py
```

resultats34.csv contient la grille de sensibilité et les répétitions. choix_informe vaut 0 lorsque le premier favori est tiré au sort. Les colonnes promus et declassements comparent les classements du favori aux mêmes carrières à temps égal. synthese34.csv regroupe les vingt répétitions centrales. Les scripts contrôlent les budgets, les plafonds, l’identité des trajectoires à impact nul et la comptabilité des changements de première place.
