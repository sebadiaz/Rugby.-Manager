# 40 — Les six premières apparitions révèlent-elles une vitesse d’apprentissage ?

Chez les joueurs restés au club, les six premières apparitions améliorent légèrement les prévisions de passe après contact et de gain de la ligne d’avantage. Ajouter une tendance individuelle entre les apparitions 1 à 3 et 4 à 6 n’apporte aucun gain clairement établi. Après changement de club, seuls 23 joueurs sont évaluables. Ces données ne justifient pas de note de vitesse d’apprentissage dans le moteur.

## Résultats à partir de la septième apparition

Réduction relative de l’erreur de Brier, en pourcentage. Les colonnes 3 et 6 comparent le profil actualisé au profil de la saison précédente. La dernière compare le profil avec tendance au profil actualisé sur six apparitions. Un chiffre négatif indique une dégradation.

| Club | Indicateur | Joueurs | Occasions futures | 3 | 6 | Tendance en plus |
|---|---|---:|---:|---:|---:|---:|
| Même | Passe après contact | 228 | 10 152 | +0,15 | +0,27 | −0,05 |
| Même | Ligne d’avantage dépassée | 227 | 7 762 | +0,26 | +0,37 | −0,08 |
| Même | Course en soutien | 228 | 10 152 | −0,02 | +0,05 | +0,02 |
| Différent | Passe après contact | 23 | 1 223 | +0,23 | +0,47 | +0,07 |
| Différent | Ligne d’avantage dépassée | 23 | 980 | +0,14 | +0,11 | −0,10 |
| Différent | Course en soutien | 23 | 1 223 | −0,04 | −0,05 | +0,01 |

À club constant, sur la ligne d’avantage, le Brier passe de 0,236720 à 0,235842 après six apparitions. L’intervalle à 95 % du gain absolu par joueur va de 0,000294 à 0,001485. Pour la passe après contact, le gain vaut 0,000183 [0,000058 à 0,000312]. L’avantage de six apparitions sur trois reste incertain pour ces deux indicateurs. Pour le soutien, six font mieux que trois dans cet échantillon, mais le gain sur le profil initial reste incertain.

Chez les joueurs qui changent de club, tous les intervalles par joueur et par match recouvrent zéro. Les 1 223 courses servent à deux indicateurs et ne doivent pas être additionnées. La comparaison entre groupes est descriptive.

## Calcul

1. Reprendre les [cohortes et modèles hors groupe du chapitre 39](39_CHANGEMENTS_CLUB.md). Le contexte et la variance V restent fixés sur 2017–2018. En 2018–2019, compter par joueur les dates distinctes de présence avec minutes positives, même sans action éligible. Le corpus ne couvre pas toutes les rencontres possibles.
2. Exiger une occasion dans chaque bloc de trois apparitions et au moins une après le sixième match, en plus de l’historique de première saison. Cette sélection privilégie les joueurs régulièrement alignés. Geler les quatre profils avant la septième apparition. Évaluer les mêmes actions futures dans chaque comparaison, avec leur contexte observé.
3. Pour chaque fenêtre cumulée, calculer U = somme(y − p) et I = somme(p × (1 − p)) à partir des probabilités du contexte seul. Le décalage sur l’échelle logit vaut V × U / (1 + V × I).
4. Pour tester une évolution, noter (a, j) et (b, k) les couples (U, I) des deux blocs de trois matchs seuls. Ajouter au décalage cumulé sur historique et six apparitions le contraste V × (j × b − k × a) / (j + k + V × j × k), multiplié par j / (j + k). Ce choix exploratoire conserve le niveau récent sans prolonger la pente indéfiniment. La variance du contraste est fixée à V par hypothèse.
5. Le [CSV](../../server/chronologies/apprentissage.csv) donne les gains absolus, relatifs et les intervalles à 95 % par 20 000 rééchantillonnages séparés de joueurs, matchs et clubs à modèles fixes. Les comparaisons multiples ne sont pas corrigées.

Une mise à jour peut simplement réduire le bruit d’estimation d’un niveau constant. Pour identifier une aptitude individuelle à apprendre, il faudrait mesurer la répétabilité de la progression sur plusieurs transitions indépendantes du même joueur, avec son temps de jeu, son rôle et les partenaires disponibles.

[Calcul](../../server/chronologies/apprentissage.py) · [Tests](../../server/chronologies/test_apprentissage.py)

```sh
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python3 server/chronologies/apprentissage.py dossier_XML resultats
(cd server/chronologies && python3 -B -m unittest discover)
```

[Suite — Le 9 adapte-t-il son choix à la situation ?](41_DECISIONS_NEUF.md)
