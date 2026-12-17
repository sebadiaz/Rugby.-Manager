# La percussion se résume-t-elle à une note ?

Sur 62 296 courses dans 242 matchs, les mètres crédités par course et la fréquence des courses à zéro mètre se répètent partiellement entre saisons au même poste. Les quatre indicateurs de contact étudiés ensemble ne forment pas un facteur suffisamment reproductible. Pour les agents, évaluer séparément la progression, la mobilisation de plusieurs défenseurs et le résultat du duel.

## Mesures et stabilité

Chaque joueur doit compter au moins 20 observations de la variable au même poste dans chacune des deux saisons. Les corrélations portent sur les rangs après ajustement du contexte. La dernière colonne reprend le test avec au moins 40 observations par saison.

| Indicateur | Valeur brute 2018–19 | Joueurs | ρ | p brute | p Holm | ρ à 40 |
|---|---:|---:|---:|---:|---:|---:|
| Mètres crédités par course | 3,02 m | 218 | 0,361 | 0,00005 | 0,00080 | 0,398 |
| Course à zéro mètre | 47,44 % | 218 | 0,289 | 0,00005 | 0,00080 | 0,415 |
| Course de 10 m ou plus | 9,13 % | 218 | 0,073 | 0,293 | 0,586 | 0,073 |
| Mètres par course avec plaqueur identifié | 2,56 m | 184 | 0,314 | 0,00015 | 0,00165 | 0,310 |
| Au moins deux défenseurs associés | 47,44 % | 184 | 0,194 | 0,0119 | 0,0714 | 0,261 |
| Plaquage principal manqué | 11,11 % | 146 | 0,345 | 0,00010 | 0,00120 | 0,345 |
| Contact codé dominant | 15,37 % | 200 | 0,223 | 0,00175 | 0,01575 | 0,253 |
| Contact codé inefficace | 2,69 % | 200 | 0,221 | 0,00285 | 0,02280 | 0,352 |

La stabilité du contact dominant et du plaquage manqué devient incertaine au seuil de 40 (p Holm 0,071 et 0,082). Pour les mètres sur courses avec plaqueur, elle reste détectable (p Holm 0,044). Le taux à zéro dépend du codage des mètres. On ne peut pas en déduire la fréquence des reculs.

## Définition des huit indicateurs

Les fichiers et le dictionnaire sont référencés dans le [guide des sources](../../server/chronologies/LIRE-MOI.txt). Les occasions viennent des actions 1 attribuées à un joueur de son club, avec position valide, poste de 1 à 15 et période de jeu 1 ou 2.

- Metres est la valeur créditée à la course. Le flux ne sépare pas les mètres avant et après le premier contact. Le seuil de 10 m est une convention exploratoire.
- Le qualifier4 de la course distingue contact dominant (460), neutre (461) et inefficace (462). Les 10 523 courses sans cette classification sont exclues de ces taux. En 2018–19, 3 610 des 23 481 contacts classés sont dominants.
- Le rapprochement du [chapitre 30](30_DUELS.md) exige une seule course candidate aux coordonnées inversées du plaquage dans la même période, séquence, possession et phase. Les 44 506 courses retenues ont un plaqueur principal et des intervenants défensifs identifiés. Le nombre de défenseurs compte les PLID distincts du code 2, aides comprises. Le code 12 est exclu. Seuls les résultats principaux 153 et 161 entrent dans le taux de manqués. Ce dernier mesure un résultat partagé entre plaqueur et porteur.

Les régressions Ridge pour les mètres et logistiques pénalisées pour les indicatrices sont ajustées en 2017–18 avec le poste, le type de course, les équipes, la période, la zone, la proximité de la touche et le rang de phase. Pour chaque joueur et chaque poste, on moyenne les écarts observé moins attendu. Le poste retenu maximise le minimum des deux effectifs, puis leur somme, puis privilégie le plus petit numéro. Les rangs sont centrés et divisés par l’effectif du poste. Les p-values bilatérales utilisent 20 000 permutations au sein des postes. Holm corrige les 16 comparaisons ensemble. Les matchs partagés et les saisons déjà exploitées limitent la généralisation.

## Nouvelle analyse factorielle du contact

Le [chapitre 65](65_MODELES_STRUCTURELS.md) avait testé la percussion à partir du gain de ligne et du pick and go. On reprend ici son estimation par maximum de vraisemblance sur les écarts centrés par poste de 146 joueurs communs aux quatre nouvelles mesures, au seuil de 20. Une charge mesure l’association avec le facteur estimé.

| Charge standardisée | 2017–18 | 2018–19 |
|---|---:|---:|
| Mètres avec plaqueur identifié | 0,439 | 0,312 |
| Plusieurs défenseurs | 0,623 | 0,496 |
| Plaquage principal manqué | 0,839 | 0,553 |
| Contact dominant | 0,549 | 0,305 |

Le modèle à un facteur et deux degrés de liberté donne un χ² de 2,89 en première saison (p Holm 0,236, CFI 0,991, RMSEA 0,058), puis de 9,70 en seconde (p Holm 0,0157, CFI 0,698, RMSEA 0,171). Ici une petite p-value indique un défaut d’ajustement. Le plus grand écart entre corrélation observée et modélisée concerne les mètres et le contact dominant. On ne peut pas traiter ces quatre mesures comme interchangeables.

## Vidéo et rythme des rucks

Les [annotations vidéo](../../server/chronologies/Rugby-balises-video.csv) concernent la Dialog Rugby League 2019–20. Elles ne fournissent aucune identité permettant de les rattacher aux joueurs anglais. Les boîtes annotées décrivent les événements collectifs. Les durées ci-dessous proviennent des balises sans relecture des images.

Sur 886 balises de ruck, 565 paires de rucks consécutifs dans le flux horodaté sont sans chevauchement avec un intervalle entre débuts de 30 s maximum. Les paires peuvent partager un ruck. La sélection stricte conserve les 394 paires dont les quatre horaires bruts ont deux chiffres pour les secondes, dans 32 vidéos.

| Mesure vidéo | Médiane stricte | Quartiles | Médiane des 565 paires |
|---|---:|---:|---:|
| Durée du premier ruck annoté | 3 s | 2 à 5 s | 4 s |
| Entre les deux débuts | 10 s | 7 à 13 s | 9 s |
| De la fin du premier au début du second | 5 s | 4 à 9 s | 5 s |

Les repères ne garantissent ni la continuité de la possession ni l’absence de montage. Utiliser les liens du fichier pour vérifier les séquences avant de calibrer le tempo. La durée annotée ne mesure pas directement le délai de libération du ballon.

## Reproduction

Depuis server/chronologies avec les XML SuperScout et la table vidéo du dépôt, exécuter les commandes suivantes.

```sh
OPENBLAS_NUM_THREADS=1 python -B percussion.py /chemin/vers/Data /tmp/d66
OPENBLAS_NUM_THREADS=1 python -B facteur_contact.py /tmp/d66/percussion_joueurs.csv /tmp/d66/facteur_contact.csv
python -B rythme_video.py Rugby-balises-video.csv /tmp/d66/rythme_video.csv
```

[Effectifs](../../server/chronologies/percussion_stats.csv) · [Stabilité](../../server/chronologies/percussion_tests.csv) · [Profils par PLID](../../server/chronologies/percussion_joueurs.csv) · [Facteur de contact](../../server/chronologies/facteur_contact.csv) · [Repères vidéo](../../server/chronologies/rythme_video.csv) · [Licence des annotations](../../server/chronologies/LICENCE-video.txt)
