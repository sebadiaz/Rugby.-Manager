# Le 8 ou le 10 vient de porter. Qui joue après le 9 ?

Le poste du dernier porteur aide à prévoir le joueur qui intervient après la passe du 9. L'historique des passes apporte surtout une information supplémentaire sur la probabilité de jeu au pied. Les annonces et les intentions restent inconnues.

## Rejouer 156 paires

Charger [coordination.jsonl](../../server/chronologies/coordination.jsonl) dans [Situations](../../docs/situations/index.html). Dans chaque paire, le 8 puis le 10 est placé au sol au ruck. La première paire concerne Nic White lors d'Exeter contre Gloucester, aux chronos 01 min 02 s et 00 min 51 s. Les scènes sont ordonnées par poste du dernier porteur.

Même match, période et identifiant de 9, avec une passe du 9 observée. La somme des écarts absolus des deux coordonnées est limitée à 15 m. On garde la paire la plus proche par match avant contrôle de compatibilité du catalogue. Ce sous-ensemble illustratif ne sert pas au calcul des fréquences. Les partenaires sont replacés par le simulateur. La suite historique ne détermine aucune décision des agents. Les tests vérifient l'import et le premier pas des 312 scènes.

## Premier acteur observé après la passe du 9

Sur la saison 2018–19, 12 508 passes du 9 sont admissibles et 10 889 permettent d'identifier le poste suivant. On exige une course, une passe ou un pied immédiatement après la passe, par un autre joueur du même camp dans la même phase. Le flux ne garantit pas la réception effective.

| Dernier porteur avant ruck | Passes du 9 | Suite identifiée | Poste 8 ensuite | Poste 10 ensuite |
|---|---:|---:|---:|---:|
| 8 | 1 290 | 1 164 | 0 | 413 |
| 10 | 417 | 341 | 33 | 0 |
| Autre poste connu | 10 493 | 9 099 | 733 | 2 997 |

Ces zéros ne justifient aucune interdiction. En 2017–18, le 8 réapparaît dans 1 cas sur 1 605 et le 10 dans 4 sur 447 après avoir porté. Un agent doit vérifier si le partenaire est relevé, disponible et en position de recevoir. Le dernier porté est un indice indirect de cette disponibilité.

## Apport prédictif hors saison d'apprentissage

Régressions logistiques pénalisées ajustées sur 2017–18 et évaluées sur 2018–19. Plus le Brier est faible, meilleure est la prévision. Comparer les colonnes d'une même ligne.

| Cible | Apprentissage | Test | Contexte | + poste du porteur | + historique de passes |
|---|---:|---:|---:|---:|---:|
| Poste suivant parmi 8, 10 ou autre | 14 029 | 10 889 | 0,486972 | 0,471385 | 0,471112 |
| Idem si autre porteur connu que 8 ou 10 | 11 636 | 9 099 | 0,497621 | 0,489032 | 0,489124 |
| Pied du 9 ou après une chaîne de passes | 17 706 | 14 205 | 0,093592 | 0,088787 | 0,087641 |

Le gain du poste du porteur pour la première cible atteint 0,01559, intervalle à 95 % par match [0,01329 à 0,01793]. Il reste positif pour les autres porteurs [0,00627 à 0,01089]. Ajouter les passes antérieures donne un gain incertain sur le poste suivant [−0,00061 à 0,00116], mais positif sur le pied [0,00070 à 0,00159]. Les intervalles par 9 concordent. Les deux rééchantillonnages séparés utilisent 10 000 tirages à modèles fixes.

Le contexte reprend position, couloir, rang, temps, période, score, club et identité du 9 du chapitre 27. On remonte la phase du ruck jusqu'à sa limite ou au regroupement précédent. On retient le dernier poste identifiable en course, le nombre de passes plafonné à trois et la participation de chaque poste 8, 9 et 10 comme passeur. Les postes viennent de la feuille de match. Le pied suit la définition du chapitre 27, y compris les relais après plusieurs passes.

Sur 35 460 sorties, 3 549 sont exclues pour incohérence temporelle entre le ruck et les courses ou passes antérieures ou le geste du 9. Ce filtrage peut sélectionner certaines situations. La disponibilité réelle, la pression et les consignes ne sont pas observées. Les saisons ont déjà servi à explorer plusieurs modèles.

## Reproduction

[Comptages et intervalles](../../server/chronologies/coordination.json). Utiliser les XML historiques avec leurs noms d'origine.

```sh
export OPENBLAS_NUM_THREADS=1
python3 server/chronologies/coordination.py dossier_XML > /tmp/coordination.json
python3 server/chronologies/scenes_coordination.py dossier_XML > /tmp/coordination.jsonl
python3 server/chronologies/test_coordination.py
node server/test-interface-style.js
```

Suite — [Mesurer le répertoire au pied](29_MESURES_PIED.md)
