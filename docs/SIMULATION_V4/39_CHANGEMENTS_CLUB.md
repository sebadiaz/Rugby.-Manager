# 39 — Que reste-t-il du profil après un changement de club ?

La variable la plus utile à examiner ensuite est la **continuité du poste**. Parmi les joueurs qui changent de club, l’historique individuel améliore la prévision du gain de la ligne d’avantage sur 1 652 courses à un poste déjà observé. Sur les 225 autres courses, l’erreur augmente. Ces dernières concernent seulement cinq joueurs. Aucune pénalité de reconversion ne se justifie dans le moteur.

## Échantillon et mesures

Les [242 rencontres anglaises](23_CHRONOLOGIES_REELLES.md) donnent 375 identifiants PLID avec temps de jeu positif dans les deux saisons. On écarte 8 cas avec plusieurs clubs dans une saison ou plusieurs graphies du nom complet. Parmi les 35 changements de club observés et les 332 maintiens, respectivement 34 et 325 joueurs ont des observations exploitables dans chaque saison pour les indicateurs étudiés. Les feuilles attestent les apparitions, sans établir la nature du contrat.

Le tableau donne la réduction relative de l’erreur de Brier par rapport au contexte seul. Une valeur négative indique une prévision moins bonne. Les trois cibles recouvrent en partie les mêmes courses.

| Historique du joueur | Passe après contact | Ligne d’avantage dépassée | Course en soutien |
|---|---:|---:|---:|
| Même club | +0,65 % | +0,93 % | +0,15 % |
| Changement de club | +0,86 % | +0,48 % | +0,02 % |
| Changement de club, poste déjà observé | +1,08 % | +0,74 % | +0,04 % |
| Changement de club, poste non observé | −1,32 % | −1,44 % | −0,08 % |

Pour l’ensemble des changements, les intervalles par joueur et par match englobent zéro pour les trois indicateurs. La passe après contact représente 168 cas sur 2 334 courses. Son gain absolu passe de 0,000569 à 0,000049 quand chaque joueur pèse autant. Le soutien ne couvre que les courses avec ballon codées 106.

Pour la ligne d’avantage à poste déjà observé, le Brier passe de 0,229909 à 0,228208. L’intervalle à 95 % du gain absolu par match va de 0,000004 à 0,003400, tout près de zéro. À poste non observé, il va de −0,007858 à +0,001695. Ces sous-groupes peuvent partager des joueurs. Aucune différence causale entre postes ou clubs n’est établie.

## Protocole reproductible

- Entraînement sur 130 matchs de 2017–2018, évaluation sur 112 matchs de 2018–2019. On vérifie les minutes positives pour chaque triplet match, joueur et club.
- Répartition en cinq groupes par PLID modulo 5. Pour chacun, les quatre autres fournissent la régression logistique de contexte et la variance individuelle du [chapitre 24](24_VARIABLES_LATENTES.md). Les résidus de première saison du groupe exclu donnent ses effets individuels. Chaque joueur est ainsi absent de sa propre référence collective. Les autres joueurs mobiles peuvent contribuer à cette référence.
- Le poste déclaré est qualitatif. La continuité est binaire par occasion et indique si ce poste figurait parmi les occasions de première saison de ce joueur pour cette cible. Elle sert à décrire les résultats. Un poste absent du corpus peut être familier au joueur. Le filtre indépendant « club connu » exige que le club d’arrivée figure dans l’apprentissage du contexte.
- Les intervalles percentiles à 95 % utilisent 20 000 tirages à modèles fixes, séparément par joueur, match et club de deuxième saison. Seulement dix clubs d’arrivée sont représentés. Le CSV fournit aussi le gain minimal après retrait successif de chaque joueur. Ces comparaisons exploratoires, sans correction multiple, réutilisent les saisons ayant servi à sélectionner les trois cibles.

Pour Rugby Manager, tester sur une saison indépendante une pondération de l’historique par le nombre d’occasions au poste. Conserver séparément le choix du joueur et la réussite du geste. L’analyse ne mesure aucune disposition psychologique.

[Résultats détaillés](../../server/chronologies/changements_club.csv) · [Calcul](../../server/chronologies/changements_club.py)

```sh
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
python3 server/chronologies/changements_club.py dossier_XML resultats
(cd server/chronologies && python3 -m unittest discover)
```

[Suite — Les six premières apparitions révèlent-elles une vitesse d’apprentissage ?](40_APPRENTISSAGE.md)
