# Après un plaquage manqué, qui intervient au duel suivant ?

Le défenseur qui vient de manquer son plaquage réapparaît environ deux fois plus souvent au prochain duel principal enregistré de son équipe. L’écart se retrouve sur les deux saisons. Sa réussite lorsqu’il revient est beaucoup moins prévisible.

## Comparer chaque défenseur à lui-même

Chaque joueur doit être observé après les deux issues de départ. On calcule ses deux fréquences, puis on donne le même poids à chaque joueur. Le retour immédiat désigne le premier des trois duels suivants retenus, quel que soit le délai dans la fenêtre.

| Saison | Défenseurs | Après un complet | Après un manqué | Écart en points [IC 95 %] | p brute | p Holm |
|---|---:|---:|---:|---:|---:|---:|
| 2017–18 | 377 | 3,61 % | 7,89 % | +4,29 [2,24 à 6,33] | 0,000047 | 0,00052 |
| 2018–19 | 351 | 3,69 % | 7,50 % | +3,81 [1,77 à 5,85] | 0,000276 | 0,00276 |

En 2018–19, le retour sur au moins un des trois duels passe de 16,58 % à 20,74 % (p Holm 0,082). Parmi les 141 joueurs comparables qui reviennent après chacune des deux issues, la part de plaquages complets au premier retour passe de 90,09 % à 90,51 % (écart +0,42 point, IC −4,64 à +5,49, p Holm 0,869). Ces mesures complètent le [chapitre 31](31_DYNAMIQUE_DUELS.md), qui partait des duels déjà observés du joueur.

## Quand survient le retour ?

Comptages bruts en 2018–19, sans pondération par joueur. Les deux découpages se recouvrent. Le délai va de la fin du premier duel au début du suivant.

| Duel suivant de l’équipe | Après un complet | Après un manqué |
|---|---:|---:|
| Dans les 15 secondes | 205 / 7 010 (2,92 %) | 56 / 655 (8,55 %) |
| Au-delà | 221 / 3 061 (7,22 %) | 30 / 441 (6,80 %) |
| Même séquence et possession | 262 / 7 728 (3,39 %) | 62 / 727 (8,53 %) |
| Autre séquence ou possession | 164 / 2 343 (7,00 %) | 24 / 369 (6,50 %) |

En 2017–18, le contraste existe aussi dans les 15 secondes (2,95 % contre 5,78 %). Au-delà, les taux sont de 7,68 % et 9,33 %. Le seuil de 15 secondes a été exploré après lecture des résultats. Ces taux descriptifs ne démontrent aucune interaction causale.

## Protocole et limites

Sur 242 matchs, on reprend les appariements du chapitre 30. On garde le premier plaqueur principal, code 2 et résultat 153 ou 161. Les assistances et le code 12 restent exclus. Une phase définie par séquence, possession et numéro de jeu doit contenir un seul duel admissible de la défense. Les horloges de la course et du plaquage bornent chaque duel. Les quatre intervalles doivent être strictement ordonnés dans la même période pour la même défense. Le troisième duel suivant doit finir dans les cinq minutes après le duel initial. Cette condition s’applique aussi aux retours précoces. Il reste 12 816 fenêtres en 2017–18 et 11 167 en 2018–19.

Une absence peut correspondre à un remplacement, à une assistance ou à une attaque loin du joueur. Les fenêtres se chevauchent et plusieurs joueurs partagent un match. Le test t apparié sur les différences des joueurs traite les défenseurs comme indépendants. Les IC sont individuels. Holm couvre douze comparaisons, trois cibles sur deux saisons avec et sans restriction au même match.

Dans la variante au même match, on moyenne d’abord les matchs comparables de chaque défenseur. Pour le retour immédiat en 2018–19, l’écart est de +3,74 points (311 joueurs, p Holm 0,072). Pour la réussite au retour, il atteint +16,99 points (81 joueurs, p Holm 0,0067), contre +9,46 en 2017–18 (108 joueurs, p Holm 0,112). Cette sélection exige des retours après les deux issues dans le même match. Un retour peut lui-même devenir le duel de départ suivant. Le résultat est sensible à cette sélection et ne justifie pas un bonus de réussite.

## Test proposé pour les agents

Comparer sur les mêmes fenêtres la fréquence de réintervention, puis la réussite conditionnelle. Enregistrer séparément le temps passé au sol, la distance au porteur et le délai de replacement. Un plaqueur resté debout après un échec pourrait se remettre en action plus tôt. Les données ne mesurent pas cette explication. Éviter de forcer le retour ou de modifier la confiance à chaque échec.

Depuis server/chronologies avec les XML SuperScout, exécuter la commande suivante.

```sh
python -B retour_defense.py /chemin/vers/Data /tmp/d57
```

[Tests et effectifs](../../server/chronologies/retour_defense.csv) · [Détail des délais et possessions](../../server/chronologies/retour_detail.csv) · [Calcul](../../server/chronologies/retour_defense.py)

Suite — [Retour du défenseur à distance et délai comparables](58_DISTANCE_DEFENSE.md).
