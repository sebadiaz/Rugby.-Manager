# BASELINE — moteur existant (RM4-G00)

Mesurée par `node server/v4/measure-baseline.js 30 --ecrire` (lecture seule, aucune modification du moteur).

## Paramètres

- SHA mesuré : `6d79119af5ad6a285b95431de96b16e937d01ae3` (branche `claude/sharp-faraday-2c0k9h`) ; `origin/main` au moment de la mesure : `a98130846a8ec45681242d80c2ceaf801819a021`
- Graines 1..30, durée 4800 s, pas fixe dt = 0.1 s, `jouerJusquAuSifflet`, v22.23.4.
- Équipes par défaut du moteur, sans blessures configurées autrement que par défaut. Valeurs cumulées des deux équipes par match (possession : équipe A).

## Résultats

| Métrique | Moyenne | Écart-type | Min | Max |
|---|---:|---:|---:|---:|
| essais | 7.4 | 2.12 | 5 | 12 |
| points | 60.73 | 14.05 | 43 | 90 |
| passes | 410.43 | 44.01 | 325 | 585 |
| passesTentees | 414.37 | 44.18 | 330 | 588 |
| courses | 264.9 | 24.51 | 222 | 347 |
| metresGagnes | 1098.66 | 119.98 | 902.361 | 1375.596 |
| coupsDePied | 62.93 | 7.61 | 48 | 82 |
| plaquagesTentes | 342.93 | 32.5 | 282 | 439 |
| plaquagesReussis | 297.4 | 29.59 | 239 | 386 |
| rucks | 212.1 | 22.19 | 170 | 288 |
| melees | 18.07 | 3.03 | 11 | 23 |
| touches | 28.43 | 3.9 | 19 | 37 |
| mauls | 7.63 | 2.87 | 1 | 14 |
| penalitesConcedees | 22.97 | 4.51 | 14 | 31 |
| turnovers | 18.27 | 3.64 | 12 | 25 |
| enAvants | 14.07 | 2.85 | 8 | 19 |
| cartonsJaunes | 0.87 | 0.81 | 0 | 3 |
| tempsJeuEffectifMin | 34.26 | 2.86 | 28.928 | 44.845 |
| possessionA | 48.63 | 4.19 | 41 | 58 |
| essaisDuN15 | 0.37 | 0.55 | 0 | 2 |

## Données brutes

`docs/SIMULATION_V4/fixtures/baseline_30_graines.json` : une ligne par graine (`parGraine`) et 8 captures de positions des 30 joueurs (`captures`, phases RUCK, MELEE, TOUCHE, MAUL, COUP_ENVOI, PORTE, RUCK, MELEE).

## Limites

- Ce sont les statistiques du moteur tel qu'il est (placements par rôles, pas encore d'agents à buts) : elles servent de référence « avant » pour les tâches RM4-G01 et suivantes.
- Les fourchettes « réalistes » du dépôt (`server/simulate-batch.js`) restent des repères, pas des seuils : voir `docs/SIMULATION_V4/README.md`.
