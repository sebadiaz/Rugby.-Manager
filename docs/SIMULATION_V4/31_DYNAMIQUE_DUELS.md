# Le risque de manquer un plaquage évolue-t-il pendant le match ?

La différence la plus visible concerne le résultat du duel précédent. Elle diminue fortement quand on compare chaque défenseur à lui-même. Les données ne justifient pas de pénalité automatique de confiance dans le moteur.

## Après un plaquage manqué

Pour chaque duel strict du chapitre 30, on cherche le dernier duel défensif admissible de ce joueur dans la même période. Le tableau compare deux résultats possibles de ce précédent. Les autres codes et l'absence de précédent ne sont pas inclus dans ces deux lignes.

| Plaquage précédent | Manqués au duel suivant en 2017–18 | Manqués au duel suivant en 2018–19 |
|---|---:|---:|
| Complet | 900 / 8 839 (10,18 %) | 740 / 7 759 (9,54 %) |
| Manqué | 182 / 1 112 (16,37 %) | 168 / 916 (18,34 %) |

L'écart brut de 8,80 points en test donne autant de poids à chaque duel. Chez les 305 défenseurs observés après les deux issues, on calcule séparément leurs deux taux, puis on moyenne leurs différences à poids égal par joueur. L'écart tombe à 1,21 point. Les populations et la pondération changent. La différence entre ces estimations ne mesure donc pas un effet causal.

En soustrayant la probabilité prévue pour chaque duel avant de calculer les écarts, on obtient les résultats suivants. Les intervalles à 95 % reposent sur 10 000 tirages de défenseurs à modèle fixe.

| Restriction | Défenseurs | Écart ajusté en points | Intervalle |
|---|---:|---:|---:|
| Toutes les paires admissibles | 305 | +1,47 | −1,58 à +4,59 |
| Changement de séquence ou de possession | 281 | +2,12 | −1,33 à +5,51 |
| Délai supérieur à 60 secondes | 281 | +1,72 | −1,78 à +5,19 |

Ces comparaisons restent imprécises, surtout pour les joueurs avec peu d'échecs. Elles n'identifient ni résilience individuelle ni baisse de confiance.

## Variables et prévision

On reprend le contexte et les identités du chapitre 30. Ici la régression logistique pénalisée estime les coefficients ensemble, avec une pénalité plus forte pour les joueurs. Le score de référence diffère donc légèrement. Chaque bloc est ajouté séparément au modèle de référence, puis tous sont réunis. Le gain est la baisse du Brier sur la saison de test.

| Bloc | Variables ajoutées | Brier | Gain |
|---|---|---:|---:|
| Référence | Situation et identités | 0,094429 | — |
| Temps | Tranche de dix minutes | 0,094389 | +0,000040 |
| Score | Écart ≤ 7 points en valeur absolue, match serré et défense en retard à partir de la 60e | 0,094478 | −0,000049 |
| Charge | Nombre de duels des deux joueurs sur cinq minutes, plafonné à trois par joueur, et cumul dans la période | 0,094528 | −0,000099 |
| Précédent | Code du dernier résultat défensif, délai ≤ 60 s et échec récent | 0,094305 | +0,000124 |
| Ensemble | Les quatre blocs | 0,094383 | +0,000045 |

Le gain d'ensemble a un intervalle par match de −0,000171 à +0,000259. Aucun bloc ne donne un gain positif robuste selon les trois regroupements par match, défenseur et porteur.

En test, les défenseurs sans duel enregistré sur cinq minutes manquent 11,98 % de leurs plaquages contre 9,51 % pour ceux qui en ont au moins trois. Le risque de référence diffère déjà (12,93 % contre 9,88 %). À partir de la 60e minute, le taux est de 10,58 % à sept points ou moins et 11,15 % au-delà. Le temps de présence effectif, les courses sans ballon, les efforts en ruck et la pression ressentie restent inconnus. Le compteur de duels mesure uniquement une partie de la charge.

## Reproduction et bornes

Sur 34 793 duels stricts, 90 ont au moins un horodatage invalide. On conserve 18 529 duels d'apprentissage et 16 174 de test. L'historique utilise les duels appariés tous codes, dans les deux rôles pour la charge. Seules comptent les lignes antérieures dans le flux, hors phase courante, dont les deux horodatages précèdent strictement les deux horodatages actuels. Un dernier résultat ambigu reste inconnu. L'historique repart à zéro à la mi-temps. Les deux saisons ont déjà servi à explorer plusieurs hypothèses.

[Comptages et intervalles](../../server/chronologies/dynamique.json) · [Calcul](../../server/chronologies/dynamique.py)

```sh
export OPENBLAS_NUM_THREADS=1
python3 server/chronologies/dynamique.py dossier_XML > /tmp/dynamique.json
python3 server/chronologies/test_dynamique.py
python3 server/chronologies/test_duels.py
```

Suite — [Les réactions individuelles se répètent-elles ?](32_REACTIONS.md)
