# Rugby Manager 0.22 — Le 9 remplaçant et les explications du coach

**Décision proposée.** Garder en mémoire le ressenti du joueur, puis mesurer son engagement et ses acquis séparément. Éviter de déduire une baisse de potentiel de son statut de remplaçant. Ce prototype autonome explore une hypothèse de conception. Aucune modification du moteur de jeu.

## Ce que les recherches mesurent

[De Backer et coll., 2018, modèle final et figures 1–2](https://doi.org/10.1371/journal.pone.0205559) suivent des joueurs de volley et de handball. Les coefficients publiés concernent la justice perçue. Être remplaçant (−0,38), perdre (−0,16) et recevoir davantage de justifications que d’habitude (+0,29) sont associés à cette perception, avec p < 0,001 dans chaque cas. L’association aux justifications varie selon le contrôle psychologique perçu (+0,24 à faible contrôle, +0,35 à fort contrôle, interaction p = 0,023). Cela ne justifie pas de rendre un coach plus contrôlant. Les observations portent sur les explications après match. Un joueur absent de la feuille reste un cas distinct.

[Malkin et coll., 2025](https://doi.org/10.1080/02640414.2025.2486864) synthétisent 29 études en rugby à XV. Les relations individualisées et l’autonomie comptent dans l’engagement. Cette revue ne donne aucune équivalence chiffrée entre justice ressentie et progrès tactique.

## Expérience reproductible

Un même 9 est remplaçant huit semaines, puis retrouve des conditions neutres pendant seize semaines. L’entraînement disponible reste identique. Le scénario central suppose huit victoires et compare les 70 calendriers possibles de quatre entretiens, ainsi que zéro et huit entretiens. Une explication vaut par hypothèse une unité supplémentaire sur l’échelle de justification. Cette conversion est arbitraire. Les coefficients publiés servent uniquement de repères numériques.

| Entretiens | Engagement S8 sur 100 | Moyenne S1–8 | Niveau S8 | Niveau S24 |
|---|---:|---:|---:|---:|
| Aucun | 68,99 | 73,70 | 65,53 | 75,177 |
| S1 à S4 | 72,46 | 79,28 | 65,92 | 75,539 |
| S2, 4, 6, 8 | 75,80 | 77,67 | 65,81 | 75,537 |
| S5 à S8 | 77,74 | 76,74 | 65,74 | 75,536 |
| Chaque semaine | 81,21 | 82,32 | 66,13 | 75,893 |

Les quatre entretiens tardifs donnent un meilleur engagement à la date du bilan. Les quatre premiers protègent davantage les premières séances. À 24 semaines, le calendrier des quatre entretiens pèse bien moins que leur présence dans ce scénario. L’écart entre les deux calendriers extrêmes est de 0,003 point. Le modèle ne représente aucun coût d’entretien, transfert, abandon ou changement de sélection.

## Règles proposées et sensibilité

Au départ, mémoire M = 0 et niveau tactique N = 60. Chaque semaine, le signal D vaut 0,38 + 0,16 × défaite − pente × entretien pendant les huit semaines sur le banc, puis zéro. Les indicateurs valent zéro ou un.

- Rétention r = 2 puissance (−1 / demi-vie).
- M devient r × M + (1 − r) × D.
- Engagement E = 0,85 − couplage × sensibilité × M, borné entre 0 et 1.
- N augmente de vitesse × E × (100 − N). Le plafond est fixe.

La sensibilité représente une hypothèse de réaction individuelle. À demi-vie de trois semaines, dans le scénario central, l’avantage des entretiens tardifs sur l’engagement en S8 passe de 2,63 à 7,91 points quand la sensibilité passe de 0,5 à 1,5. Cette interaction est imposée par la formule. Elle ne démontre aucun trait de personnalité réel.

Grille de 324 paramétrages, avec demi-vie 1, 3 ou 6 semaines, sensibilité 0,5, 1 ou 1,5, pente 0,24, 0,29 ou 0,35, couplage 0, 0,25 ou 0,5, vitesse 0,01 ou 0,025 et huit victoires ou huit défaites. Les scénarios centraux utilisent 3, 1, 0,29, 0,5, 0,025 et huit victoires.

Pour les 216 paramétrages avec couplage positif, le maximum d’engagement en S8 revient aux semaines 5 à 8 et le maximum de niveau en S8 aux semaines 1 à 4. En S24, l’écart absolu entre ces deux calendriers reste inférieur à 0,03 point sur 100. Avec une demi-vie courte, un calendrier mixte peut arriver premier à une précision sans intérêt pratique. Les 108 contrôles avec couplage nul donnent exactement le même parcours pour les 70 calendriers. Les 23 328 lignes sont des calculs déterministes, sans p-value empirique.

## Validation à prévoir sur le terrain

Suivre chaque semaine les attentes avant sélection, statut annoncé et minutes jouées, explication reçue, perception d’équité, engagement aux séances et résultat d’un test de lecture sans conseil. Distinguer repos, blessure et choix sportif. Pour le 9, varier la montée défensive et le soutien du 7, puis coder séparément pertinence du choix et précision de la passe.

Estimer les variations chez le même joueur avec effets par joueur et entraîneur. Tester si l’explication de la semaine prédit l’engagement suivant après ajustement sur engagement antérieur, fatigue, résultat et temps de jeu. Réserver une autre saison pour valider la prédiction. Les feuilles de match seules ne permettent pas cette estimation.

## Reproduction

Dans le dossier extrait, lancer `python3 analyse22.py` avec Python 3.9 ou supérieur. Le script régénère scenarios22.csv et vérifie les contrôles. Les engagements du CSV sont exprimés de 0 à 1. La colonne semaines vide correspond à zéro entretien.
