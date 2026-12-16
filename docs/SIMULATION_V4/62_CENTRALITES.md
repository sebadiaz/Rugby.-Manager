# Quels rôles dans les réseaux de passes se retrouvent d’une saison à l’autre ?

À maillot identique, la part des passes reçues, la connexion aux partenaires centraux et la part des passes émises sont les repères les plus solides pour tester les agents. Les joueurs conservent en partie leur rang sur ces trois mesures. Les données ne permettent pas de séparer entièrement le joueur du système de son club.

## Le 9 distribue, le 10 relie

En 2018–19, sur 171 réseaux d’équipe, chaque réseau ayant le même poids, le 9 émet en moyenne 54,61 % des passes retenues. Le 10 en reçoit 28,63 %. Les deux joueurs appartiennent au même groupe de passes dans 147 réseaux sur 171, contre 157 sur 184 en 2017–18.

| Maillot | Passes émises | Passes reçues | Intermédiarité | Paires privées de chemin après retrait |
|---|---:|---:|---:|---:|
| 9 | 54,61 % | 2,99 % | 11,53 % | 9,14 % |
| 10 | 13,70 % | 28,63 % | 13,71 % | 10,26 % |

Retirer le 10 du graphe observé coupe un peu plus de chemins que retirer le 9 en moyenne. Cette suppression statique ignore les courses de soutien, la réorganisation et les passes qu’un remplaçant pourrait faire. Elle ne mesure pas une perte de performance réelle.

## Stabilité au sein du poste

La comparaison principale exige au moins trois réseaux exploitables au même maillot chaque saison. La dernière colonne porte le seuil à cinq. Les coefficients sont des corrélations entre rangs relatifs au sein des postes.

| Mesure | Joueurs | Corrélation | p brute | p Holm | Corrélation à cinq matchs |
|---|---:|---:|---:|---:|---:|
| Part reçue | 183 | 0,476 | 0,00005 | 0,00080 | 0,480 |
| Centralité de vecteur propre | 183 | 0,442 | 0,00005 | 0,00080 | 0,494 |
| Part émise | 183 | 0,334 | 0,00005 | 0,00080 | 0,400 |
| PageRank | 183 | 0,144 | 0,062 | 0,394 | 0,135 |
| Intermédiarité | 183 | 0,142 | 0,065 | 0,394 | 0,100 |
| Rupture après retrait | 183 | 0,148 | 0,056 | 0,394 | 0,201 |
| Entropie des destinataires | 51 | 0,508 | 0,00065 | 0,00650 | 0,652 |
| Deux destinataires différents | 51 | 0,023 | 0,883 | 1 | 0,074 |

Les deux dernières mesures exigent au moins deux passes émises par réseau. Au seuil de cinq matchs, elles couvrent 23 joueurs, contre 121 pour les autres mesures. Une entropie élevée peut refléter un volume de passes élevé. En comparant deux passes tirées sans remise dans chaque réseau, la stabilité disparaît. Ces indicateurs décrivent des aspects différents de la diversité. Une note de créativité serait prématurée.

## Exemples individuels

| Joueur | Maillot | Mesure | 2017–18 | 2018–19 | Réseaux par saison |
|---|---:|---|---:|---:|---:|
| Faf de Klerk | 9 | Part émise | 57,73 % | 61,09 % | 14 / 8 |
| Danny Care | 9 | Part émise | 55,38 % | 61,08 % | 12 / 9 |
| Marcus Smith | 10 | Part reçue | 28,27 % | 31,89 % | 14 / 9 |
| Owen Farrell | 10 | Part reçue | 26,95 % | 33,49 % | 10 / 9 |

## Construction et tests

Les filtres du [chapitre 33](33_RESEAU.md) donnent un destinataire probable entre titulaires au début du match. Sur 17 475 passes, 16 288 restent dans les 355 réseaux équipe-match d’au moins 20 passes, couvrant 225 rencontres. Chaque arc va du passeur vers le partenaire probable et porte le nombre de transmissions. Les scores individuels sont des moyennes des réseaux admissibles, sans pondération par leur volume.

- PageRank suit les arcs pondérés avec amortissement 0,85 et redistribution uniforme en l’absence de sortie. La centralité de vecteur propre utilise les volumes cumulés dans les deux sens, avec ajout de 10⁻⁸ à chaque case et normalisation à somme un.
- L’intermédiarité mesure la fraction des plus courts chemins orientés passant par le joueur, avec une unité par arc et partage entre chemins de même longueur. La rupture compte les paires ordonnées de coéquipiers devenues inaccessibles parmi les 182 paires distinctes restantes. Les chemins peuvent réunir des passes de possessions différentes.
- Les groupes sont obtenus par fusion gloutonne augmentant la modularité du graphe symétrisé. Le fichier omet les groupes isolés. Le champ relais donne le premier maillot maximisant une intermédiarité positive.
- L’entropie de Shannon est divisée par log(14). La diversité à deux passes est la fraction des paires de passes du joueur visant deux partenaires différents, calculée exactement.
- Pour chaque mesure et PLID, on privilégie le maillot qui maximise le plus petit effectif saisonnier, puis le total, puis le numéro le plus bas. Les groupes d’au moins trois joueurs ayant une variance non nulle chaque saison contribuent aux tests. Les rangs moyens des ex æquo sont centrés et divisés par l’effectif du poste avant corrélation globale.
- Les p-values bilatérales reposent sur 20 000 permutations de la seconde saison au sein des postes. Holm couvre 16 tests. Les saisons déjà explorées, les matchs partagés et les tactiques communes aux joueurs d’un club limitent l’interprétation. Les numéros de maillot ne décrivent pas chaque rôle tactique.

## Reproduction et simulation

Recalculer ces indicateurs sur les mêmes fenêtres simulées. Comparer les distributions par poste et la concentration des échanges sans imposer de quota de passes aux agents. Depuis server/chronologies avec les XML SuperScout, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 python -B centralites.py /chemin/vers/Data /tmp/d62
```

[Tests](../../server/chronologies/centralites_tests.csv) · [Joueurs](../../server/chronologies/centralites_joueurs.csv) · [Postes](../../server/chronologies/centralites_postes.csv) · [Groupes par match](../../server/chronologies/centralites_groupes.csv) · [Calcul](../../server/chronologies/centralites.py)

Suite — [Analyse factorielle des gestes et des réseaux](63_FACTEURS_RESEAU.md).
