# BASELINE — moteur existant (RM4-G00)

Mesurée par `node server/v4/measure-baseline.js 30 --ecrire` (lecture seule, aucune modification du moteur).

## Paramètres

- SHA mesuré : `bb8042ef9347cdb4ad0dca32ab8904967338460a` (branche `claude/sharp-faraday-2c0k9h`) ; `origin/main` au moment de la mesure : `a98130846a8ec45681242d80c2ceaf801819a021`
- Graines 1..30, durée 4800 s, pas fixe dt = 0.1 s, `jouerJusquAuSifflet`, v22.23.4.
- Équipes par défaut du moteur, sans blessures configurées autrement que par défaut. Valeurs cumulées des deux équipes par match (possession : équipe A).

## Résultats

| Métrique | Moyenne | Écart-type | Min | Max |
|---|---:|---:|---:|---:|
| essais | 7.7 | 2.3 | 4 | 12 |
| points | 61.9 | 15.84 | 34 | 88 |
| passes | 422.13 | 43.38 | 336 | 504 |
| passesTentees | 426 | 44.22 | 340 | 509 |
| courses | 273.23 | 21.95 | 217 | 333 |
| metresGagnes | 1105.53 | 97.55 | 884.558 | 1253.842 |
| coupsDePied | 61.23 | 6.71 | 49 | 76 |
| plaquagesTentes | 357.9 | 27.98 | 303 | 437 |
| plaquagesReussis | 307.83 | 25.54 | 249 | 381 |
| rucks | 218.93 | 19.51 | 169 | 260 |
| melees | 16.63 | 2.93 | 12 | 22 |
| touches | 28.4 | 4.34 | 18 | 38 |
| mauls | 6.7 | 2.33 | 2 | 11 |
| penalitesConcedees | 24.1 | 3.28 | 19 | 30 |
| turnovers | 19.23 | 3.65 | 12 | 25 |
| enAvants | 13.13 | 3.35 | 7 | 21 |
| cartonsJaunes | 0.7 | 0.69 | 0 | 2 |
| tempsJeuEffectifMin | 34.69 | 2.44 | 28.055 | 38.702 |
| possessionA | 49.73 | 4.52 | 40 | 59 |
| essaisDuN15 | 0.3 | 0.53 | 0 | 2 |

## Données brutes

`docs/SIMULATION_V4/fixtures/baseline_30_graines.json` : une ligne par graine (`parGraine`) et 8 captures de positions des 30 joueurs (`captures`, phases RUCK, MELEE, TOUCHE, MAUL, COUP_ENVOI, PORTE, RUCK, MELEE).

## Limites

- Ce sont les statistiques du moteur tel qu'il est (placements par rôles, pas encore d'agents à buts) : elles servent de référence « avant » pour les tâches RM4-G01 et suivantes.
- Les fourchettes « réalistes » du dépôt (`server/simulate-batch.js`) restent des repères, pas des seuils : voir `docs/SIMULATION_V4/README.md`.
