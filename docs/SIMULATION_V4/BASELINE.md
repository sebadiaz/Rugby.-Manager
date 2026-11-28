# BASELINE — moteur existant (RM4-G00)

Mesurée par `node server/v4/measure-baseline.js 30 --ecrire` (lecture seule, aucune modification du moteur).

## Paramètres

- SHA mesuré : `b70e6d366048f89f85835a7083548339d9715f02` (branche `claude/sharp-faraday-2c0k9h`) ; `origin/main` au moment de la mesure : `a98130846a8ec45681242d80c2ceaf801819a021`
- Graines 1..30, durée 4800 s, pas fixe dt = 0.1 s, `jouerJusquAuSifflet`, v22.23.4.
- Équipes par défaut du moteur, sans blessures configurées autrement que par défaut. Valeurs cumulées des deux équipes par match (possession : équipe A).

## Résultats

| Métrique | Moyenne | Écart-type | Min | Max |
|---|---:|---:|---:|---:|
| essais | 7.03 | 2.29 | 3 | 12 |
| points | 58.8 | 14.58 | 25 | 92 |
| passes | 416.13 | 38.37 | 345 | 479 |
| passesTentees | 420.47 | 38.41 | 351 | 481 |
| courses | 271.27 | 23.7 | 214 | 321 |
| metresGagnes | 1065 | 97.54 | 898.011 | 1273.586 |
| coupsDePied | 64.87 | 8.23 | 51 | 82 |
| plaquagesTentes | 353.17 | 31.41 | 266 | 416 |
| plaquagesReussis | 306.07 | 27.61 | 241 | 367 |
| rucks | 215.1 | 21.64 | 161 | 253 |
| melees | 17.4 | 2.67 | 12 | 23 |
| touches | 28.57 | 4.79 | 19 | 37 |
| mauls | 8.33 | 2.56 | 5 | 14 |
| penalitesConcedees | 22.63 | 2.98 | 17 | 30 |
| turnovers | 18.9 | 4 | 8 | 26 |
| enAvants | 13.9 | 2.18 | 10 | 19 |
| cartonsJaunes | 0.7 | 0.94 | 0 | 3 |
| tempsJeuEffectifMin | 34.88 | 2.22 | 29.76 | 38.92 |
| possessionA | 48.5 | 5.27 | 35 | 62 |
| essaisDuN15 | 0.27 | 0.44 | 0 | 1 |

## Données brutes

`docs/SIMULATION_V4/fixtures/baseline_30_graines.json` : une ligne par graine (`parGraine`) et 8 captures de positions des 30 joueurs (`captures`, phases RUCK, MELEE, TOUCHE, MAUL, COUP_ENVOI, PORTE, RUCK, MELEE).

## Limites

- Ce sont les statistiques du moteur tel qu'il est (placements par rôles, pas encore d'agents à buts) : elles servent de référence « avant » pour les tâches RM4-G01 et suivantes.
- Les fourchettes « réalistes » du dépôt (`server/simulate-batch.js`) restent des repères, pas des seuils : voir `docs/SIMULATION_V4/README.md`.
