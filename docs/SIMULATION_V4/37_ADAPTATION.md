# Quand l'attaque piétine, change-t-elle de distribution ?

Le jeu au pied devient plus fréquent après des phases sans gain. Une grande partie de la différence est déjà prévisible à partir de la zone et du contexte. Les données ne justifient pas de déclenchement automatique après deux ou trois phases.

## Séries comparables

Dans les 5 247 sorties de 2018–19 ayant au moins trois phases antérieures admissibles, on compte les phases consécutives sans gain en remontant depuis le ruck actuel. Les compteurs du tableau sont exclusifs et plafonnés à trois. Zéro signifie que la dernière phase a fait avancer l'équipe. Un pied peut être immédiat ou suivre une ou plusieurs passes avant la première course.

| Série sans gain | Sorties | Pieds observés | Taux | Taux prévu sans les gains | Écart ajusté avec la ligne précédente en points, IC à 95 % |
|---|---:|---:|---:|---:|---:|
| 0 | 2 480 | 95 | 3,83 % | 4,83 % | — |
| 1 | 1 457 | 99 | 6,79 % | 7,37 % | +0,43 [−0,94 à +1,85] |
| 2 | 685 | 54 | 7,88 % | 7,44 % | +1,02 [−1,18 à +3,32] |
| 3 ou plus | 625 | 71 | 11,36 % | 9,98 % | +0,94 [−2,02 à +3,81] |

Les écarts ajustés comparent les moyennes du résultat moins sa probabilité prévue. Aucun saut d'une ligne à la suivante n'est établi avec précision.

## Deux phases sans gain contre au moins une avec gain

Ce second calcul inclut les sorties où seules deux phases antérieures sont connues. Il regroupe toutes les séries de deux phases ou davantage. Le taux de pied passe de 6,45 % à 10,60 % en 2017–18, puis de 6,84 % à 12,24 % en 2018–19.

| Suite en 2018–19 | Au moins un gain (5 757) | Deux phases sans gain (1 936) | Écart ajusté en points, IC à 95 % |
|---|---:|---:|---:|
| Course directe | 13,4 % | 10,7 % | −1,41 [−2,87 à +0,09] |
| Une passe puis course | 49,9 % | 46,6 % | — |
| Au moins deux passes puis course | 29,9 % | 30,5 % | −1,18 [−3,35 à +1,00] |
| Pied avant la course | 6,8 % | 12,2 % | +1,77 [+0,30 à +3,22] |
| Changement de catégorie par rapport à la dernière phase | 53,9 % | 56,1 % | +1,08 [−1,32 à +3,51] |

Le changement est un indicateur transversal. Entre les deux lignes des 22 m, l'écart ajusté au pied atteint +2,39 points. Quand la dernière phase seule est déjà sans gain, l'effet supplémentaire associé à la précédente est incertain (+1,44 point, intervalle de −0,29 à +3,17). Pour au moins trois phases sans gain contre au moins un gain sur trois, l'écart ajusté au pied est de +2,03 points [−0,35 à +4,50].

## Construction et validation

- Le gain est la variation longitudinale entre deux rucks gagnés consécutifs du même camp dans une même possession, selon le chapitre 36. Chaque variation doit être nulle ou négative pour prolonger la série. Avancer de deux mètres puis reculer de cinq donne une seule phase sans gain.
- La sortie évaluée peut terminer la possession. On n'exige pas un ruck gagné supplémentaire. Les quatre catégories décrivent les actions du camp, tous postes confondus. Les gestes sont lus dans l'ordre XML, dans la phase suivante et dans la limite de 32 lignes. On tolère les annotations 2, 10, 12 et 18 intercalées dans la même phase. Les 1 141 sorties sans premier geste identifié, 51 observations invalides et 941 suites indéterminées sont exclues.
- En imposant des lignes strictement consécutives après le premier geste, on conserve 14 896 sorties au lieu de 17 380. Les taux après deux phases passent alors de 8,0 % à 14,3 %, avec un écart ajusté de +2,00 points. Sur le périmètre élargi incluant les suites indéterminées, le pied immédiat passe de 203/6 076 à 133/2 034.
- La régression multinomiale de référence apprend sur 9 687 sorties de 2017–18 et prédit 7 693 sorties de 2018–19. Elle utilise club, position, distance à la touche, score, temps, période, rang et catégories des dernières phases. Le Brier à quatre classes vaut 0,556618, puis 0,556309 avec le dernier gain binaire et 0,555980 avec les indicateurs de deux et trois phases sans gain. Le gain supplémentaire des séries sur le dernier gain seul est incertain, y compris pour le pied pris isolément.
- Intervalles par rééchantillonnage de matchs entiers à modèle fixe, 5 000 tirages pour les écarts et 10 000 pour le Brier. Analyses exploratoires multiples, sans correction simultanée. Les sorties se recouvrent. On ignore les annonces, la disponibilité des partenaires et la pression défensive. Un changement de distribution n'implique pas que le plan ait été abandonné.

## Rejeu

Charger [adaptation.jsonl](../../server/chronologies/adaptation.jsonl) dans [Situations](../../docs/situations/index.html). Les 20 séquences issues de 20 rencontres offrent trois départs indépendants chacune. Cinq exemples par catégorie, avec uniquement des pieds immédiats pour les exemples au pied. Cette sélection équilibrée ne sert pas au calcul des fréquences. Les placements hors ballon sont reconstruits.

Premier exemple, Bristol contre Bath le 31 août 2018. À 47 min 30 s, le ruck se situe au mètre 34. Les deux suivants sont aux mètres 30 et 27. Le camp botte directement en sortie du troisième ruck. Les choix des agents restent libres.

[Résultats et contrôles](../../server/chronologies/adaptation.json) · [Modèle](../../server/chronologies/adaptation.py)

```sh
export OPENBLAS_NUM_THREADS=1
python3 server/chronologies/adaptation.py dossier_XML > /tmp/adaptation.json
python3 server/chronologies/scenes_adaptation.py dossier_XML > /tmp/adaptation.jsonl
(cd server/chronologies && python3 -m unittest test_adaptation test_motifs)
node server/test-interface-style.js
```

Suite — [Les styles des clubs persistent-ils ?](38_STYLES_CLUBS.md)
