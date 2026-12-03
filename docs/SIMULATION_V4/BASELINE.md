# BASELINE — moteur existant (RM4-G00)

Mesurée par `node server/v4/measure-baseline.js 30 --ecrire` (lecture seule, aucune modification du moteur).

## Paramètres

- SHA mesuré : `755c04ff77d833d66fcc6e88f814418c6aecfcde` (branche `claude/sharp-faraday-2c0k9h`) ; `origin/main` au moment de la mesure : `619514f096213d6c81faca8708c9b73c438e7af9`
- Graines 1..30, durée 4800 s, pas fixe dt = 0.1 s, `jouerJusquAuSifflet`, v22.23.4.
- Équipes par défaut du moteur, sans blessures configurées autrement que par défaut. Valeurs cumulées des deux équipes par match (possession : équipe A).

## Résultats

| Métrique | Moyenne | Écart-type | Min | Max |
|---|---:|---:|---:|---:|
| essais | 7.27 | 2.43 | 2 | 12 |
| points | 59.5 | 15.75 | 29 | 88 |
| passes | 418.37 | 43.99 | 334 | 497 |
| passesTentees | 422.63 | 44.29 | 338 | 498 |
| courses | 274.67 | 25 | 227 | 321 |
| metresGagnes | 1120.85 | 116.86 | 839.565 | 1319.407 |
| coupsDePied | 61.73 | 6.28 | 49 | 77 |
| plaquagesTentes | 358.6 | 32.98 | 284 | 429 |
| plaquagesReussis | 305.33 | 30.07 | 241 | 364 |
| rucks | 216.17 | 23.57 | 170 | 256 |
| melees | 16.7 | 2.62 | 12 | 22 |
| touches | 30.33 | 5.38 | 21 | 46 |
| mauls | 7.87 | 3.18 | 2 | 15 |
| penalitesConcedees | 23 | 4.66 | 15 | 34 |
| turnovers | 19.77 | 3.93 | 13 | 28 |
| enAvants | 12.73 | 2.5 | 7 | 17 |
| cartonsJaunes | 0.63 | 0.91 | 0 | 3 |
| tempsJeuEffectifMin | 34.65 | 2.62 | 29.627 | 39.325 |
| possessionA | 50.27 | 4.56 | 43 | 57 |
| essaisDuN15 | 0.37 | 0.55 | 0 | 2 |

## Données brutes

`docs/SIMULATION_V4/fixtures/baseline_30_graines.json` : une ligne par graine (`parGraine`) et 8 captures de positions des 30 joueurs (`captures`, phases RUCK, MELEE, TOUCHE, MAUL, COUP_ENVOI, PORTE, RUCK, MELEE).

## Limites

- Ce sont les statistiques du moteur tel qu'il est (placements par rôles, pas encore d'agents à buts) : elles servent de référence « avant » pour les tâches RM4-G01 et suivantes.
- Les fourchettes « réalistes » du dépôt (`server/simulate-batch.js`) restent des repères, pas des seuils : voir `docs/SIMULATION_V4/README.md`.
