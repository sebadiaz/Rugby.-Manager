# Rugby Manager • 1.22 • Le 9 lit-il correctement le rythme du match ?

À −2, avec 45 secondes à jouer, un 9 qui croit avoir besoin de 45 secondes pour retrouver une occasion alors que 25 suffisent choisit **3 160 drops supplémentaires sur 20 000 situations**. Dans le cas inverse d’un jeu lent, il laisse passer des occasions de drop.

## Comparaison à situations identiques

Le 9 utilise toujours τ = 45 s. Le témoin connaît la durée moyenne supposée par le scénario. Les deux voient les mêmes probabilités de réussite et de conservation. Chaque choix est évalué avec la durée du scénario selon [la méthode 1.21](etude121.md).

| Marge | Temps restant | Durée du scénario | Choix différents | Écart net de drops | Perte moyenne en points de victoire modélisée |
|---:|---:|---:|---:|---:|---:|
| −2 | 45 s | 25 s | 3 661 | +3 160 | 0,508 [0,462 à 0,553] |
| −2 | 45 s | 45 s | 0 | 0 | 0 |
| −2 | 45 s | 75 s | 2 503 | −2 245 | 0,307 [0,283 à 0,332] |
| −2 | 60 s | 75 s | 3 025 | −2 669 | 0,437 [0,397 à 0,478] |
| −4 | 60 s | 25 s | 632 | −630 | 0,063 [0,046 à 0,080] |

**Le score inverse parfois le sens de l’erreur.** À 60 secondes et pour un rythme de 25 secondes, surestimer le délai ajoute 2 605 drops à −2 et en retire 630 à −4. À −4, un drop réussi laisse encore un point à rattraper. Sa valeur dépend donc de la possibilité de retrouver le ballon.

Sur les sept instants testés à −2, la perte maximale apparaît à 45 secondes dans le scénario rapide et à 60 secondes dans le scénario lent. À zéro seconde tous les agents appliquent la même valeur terminale. Ce résultat découle de la formule.

## Mesure et limites

La perte par situation vaut 100 fois la différence entre la valeur du choix témoin et celle du choix du 9. Le témoin maximise cette même fonction, la perte est donc positive ou nulle par construction. Les intervalles à 95 % utilisent la moyenne des 100 moyennes de groupe ± 1,96 erreur standard entre groupes. Ils mesurent la variabilité des tirages synthétiques à paramètres fixés. Les lignes partagent les mêmes situations. Aucune estimation sur des joueurs réels n’est disponible ici.

## Test proposé pour le moteur

Rejouer les mêmes positions à −2 et −4 en variant seulement le délai perçu par le 9. Journaliser le score, le temps, les six valeurs, les options réellement disponibles, l’appel du 10 et la décision finale du 9. Séparer le cas où le 10 est sous pression du cas où le 9 estime mal la durée. Pour calibrer τ, mesurer séparément les reprises après score et les nouvelles possessions après perte, en incluant les matchs terminés avant la prochaine occasion comme observations censurées.

[Résultats complets](../../../server/etudes/tempo/lecture.csv) • [Code et reproduction](etude121.md#reproduction). Les colonnes de drops en trop ou manqués comparent les décisions au témoin, indépendamment de la réussite du tir.
