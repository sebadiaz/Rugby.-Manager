# Les enchaînements récurrents entre rucks

Sur 3 952 chaînes de trois phases ou plus, 13 motifs apparaissent plus souvent qu'attendu une fois les phases mélangées dans leur chaîne. Plusieurs motifs se recouvrent. On observe un ordre récurrent des actions. Les données ne révèlent ni les annonces, ni les intentions, ni l'efficacité causale d'un plan.

## Lire les chiffres

Chaque chiffre décrit le nombre de passes du camp attaquant entre la sortie d'un ruck gagné et la première course enregistrée. On conserve les phases qui aboutissent à un autre ruck gagné. Le nombre de passes est un indice de largeur. La médiane du déplacement latéral absolu entre les deux rucks est identique sur les deux saisons.

| Code | Distribution | Médiane latérale | Phases 2018–19 |
|---|---|---:|---:|
| 0 | Course avant toute passe | 3 m | 1 122 |
| 1 | Une passe avant la course | 9 m | 5 392 |
| 2 | Deux passes ou davantage | 18 m | 3 038 |

Le code 0 ne précise pas qui porte. Le code 2 ne garantit pas une attaque au large. Le déplacement mesuré relie deux rucks, sans restituer le trajet du ballon.

## Les 13 motifs retenus

Les valeurs attendues sont les moyennes des permutations pour la saison 2018–19. Le contrôle par zone sépare les phases qui commencent à dix mètres ou moins de la ligne adverse des autres phases. Une occurrence est une fenêtre de phases consécutives.

| Motif | Observé 2017–18 | Observé 2018–19 | Attendu 2018–19 | Attendu par zone | Matchs de test concernés |
|---|---:|---:|---:|---:|---:|
| 121 | 900 | 691 | 591,0 | 586,2 | 111 |
| 212 | 607 | 444 | 383,3 | 382,9 | 110 |
| 000 | 286 | 276 | 188,4 | 200,2 | 65 |
| 2212 | 179 | 134 | 100,1 | 101,2 | 68 |
| 0000 | 167 | 153 | 98,0 | 107,9 | 43 |
| 1100 | 67 | 67 | 30,1 | 32,9 | 46 |
| 1000 | 61 | 74 | 36,6 | 39,8 | 49 |
| 00000 | 94 | 92 | 55,7 | 62,7 | 32 |
| 10000 | 36 | 37 | 16,3 | 18,9 | 30 |
| 11100 | 30 | 26 | 10,1 | 10,9 | 22 |
| 11000 | 25 | 42 | 10,2 | 12,9 | 33 |
| 000000 | 58 | 51 | 30,0 | 34,2 | 19 |
| 121212 | 27 | 29 | 13,0 | 12,5 | 20 |

Le motif 11000 combine deux phases à une passe et trois départs directs. En test, il apparaît dans 39 chaînes de 11 clubs. Le motif 121212 enchaîne trois alternances de largeur et apparaît dans 23 chaînes de 10 clubs. On ne doit pas additionner ces résultats comme des plans distincts. Par exemple, 000000 contient quatre fenêtres 000.

## Rejeu dans Rugby Manager

Charger [motifs.jsonl](../../server/chronologies/motifs.jsonl) dans [Situations](../../docs/situations/index.html). Le fichier regroupe quatre exemples de chacun des motifs 121212, 11000, 000 et 121 sur 16 matchs différents. Les 68 phases constituent des départs indépendants. Le texte de contexte indique le numéro de phase et le gain longitudinal observé. Les autres placements sont reconstruits. Les agents gardent leur liberté de décision.

Le premier exemple commence à 21 min 52 s lors de Worcester contre Sale le 9 septembre 2018. Sur 121212, les gains successifs sont 0, −1, +2, +4, −3 et −2 m. Le dernier ruck se trouve au même niveau que le premier. Ce cas permet d'étudier le maintien ou l'abandon d'une alternance malgré une progression irrégulière.

## Méthode et limites

- Même période, séquence, possession et camp pour les gestes offensifs. Les rucks doivent être gagnés franchement (401), les rangs consécutifs et la sortie identifiable. Un pied, turnover, essai, maul ou arrêt de séquence interrompt le suivi. L'analyse sélectionne donc des phases où le ballon est recyclé. Elle ne mesure pas leur probabilité de réussite.
- Fenêtres glissantes de trois à dix phases sur 2 146 chaînes de 130 matchs en 2017–18 et 1 806 chaînes de 112 matchs en 2018–19. Seuls les motifs observés au moins 20 fois dans au moins 10 matchs de la première saison sont testés. Aucun motif de sept à dix phases ne passe les deux étapes de sélection et de test.
- On mélange les codes au sein de chaque chaîne, sans en modifier la longueur ou les effectifs par code. Les fenêtres sont recomptées après chaque mélange. Les 999 permutations de la première saison sont descriptives. En test, on estime la probabilité unilatérale par (1 + nombre de tirages au moins aussi élevés) / 50 000 avec 49 999 permutations. Correction de Bonferroni sur les 174 candidats au seuil de 5 %. Les 13 motifs retenus restent sous ce seuil après 19 999 permutations séparées par zone et la même correction.
- Le test porte sur l'ordre des phases. La position des défenseurs, les courses de soutien, la fatigue et les contraintes de replacement peuvent aussi créer ces régularités. Les deux saisons ont déjà servi à explorer plusieurs hypothèses.

[Résultats des 174 motifs et statistiques par longueur](../../server/chronologies/motifs.json) · [Code](../../server/chronologies/motifs.py)

```sh
python3 server/chronologies/motifs.py dossier_XML > /tmp/motifs.json
python3 server/chronologies/scenes_motifs.py dossier_XML > /tmp/motifs.jsonl
python3 server/chronologies/test_motifs.py
node server/test-interface-style.js
```

Suite — [Quand l'attaque piétine, change-t-elle de distribution ?](37_ADAPTATION.md)
