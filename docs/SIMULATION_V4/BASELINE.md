# BASELINE — moteur existant (RM4-G00)

Mesurée par `node server/v4/measure-baseline.js 30 --ecrire` (lecture seule, aucune modification du moteur).

## Paramètres

- SHA mesuré : `1236b413356129f995da1ce2fe409c29f232b04b` (branche `claude/sharp-faraday-2c0k9h`) ; `origin/main` au moment de la mesure : `1236b413356129f995da1ce2fe409c29f232b04b`
- Graines 1..30, durée 4800 s, pas fixe dt = 0.1 s, `jouerJusquAuSifflet`, v22.23.4.
- Équipes par défaut du moteur, sans blessures configurées autrement que par défaut. Valeurs cumulées des deux équipes par match (possession : équipe A).

## Résultats

| Métrique | Moyenne | Écart-type | Min | Max |
|---|---:|---:|---:|---:|
| essais | 7.1 | 1.89 | 2 | 10 |
| points | 58.73 | 10.82 | 31 | 82 |
| passes | 417.87 | 35.98 | 346 | 507 |
| passesTentees | 421.7 | 36.17 | 347 | 509 |
| courses | 274.5 | 23.2 | 232 | 352 |
| metresGagnes | 1115.17 | 124.13 | 892 | 1357.996 |
| coupsDePied | 64.03 | 9.01 | 44 | 93 |
| plaquagesTentes | 362.03 | 31 | 311 | 466 |
| plaquagesReussis | 309.43 | 26.64 | 253 | 388 |
| rucks | 218.5 | 21.7 | 175 | 274 |
| melees | 16.5 | 3.53 | 9 | 22 |
| touches | 29.2 | 5.25 | 22 | 41 |
| mauls | 6.87 | 2.58 | 3 | 11 |
| penalitesConcedees | 23.57 | 5.53 | 16 | 37 |
| turnovers | 19.17 | 3.98 | 11 | 27 |
| enAvants | 13.03 | 3.11 | 6 | 17 |
| cartonsJaunes | 0.53 | 0.76 | 0 | 3 |
| tempsJeuEffectifMin | 34.72 | 2.58 | 31.078 | 43.703 |
| possessionA | 49.77 | 4.46 | 41 | 60 |
| essaisDuN15 | 0.47 | 0.62 | 0 | 2 |

## Données brutes

`docs/SIMULATION_V4/fixtures/baseline_30_graines.json` : une ligne par graine (`parGraine`) et 8 captures de positions des 30 joueurs (`captures`, phases RUCK, MELEE, TOUCHE, MAUL, COUP_ENVOI, PORTE, RUCK, MELEE).

## Limites

- Ce sont les statistiques du moteur tel qu'il est (placements par rôles, pas encore d'agents à buts) : elles servent de référence « avant » pour les tâches RM4-G01 et suivantes.
- Les fourchettes « réalistes » du dépôt (`server/simulate-batch.js`) restent des repères, pas des seuils : voir `docs/SIMULATION_V4/README.md`.
