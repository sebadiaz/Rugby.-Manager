# Rugby Manager 0.19 — Qui décide du départ au ras ?

## Décision de conception

Le 10 propose le moment de la sortie vers lui. Le 8 signale une ouverture près du ruck. Le 9 peut conserver le plan ou partir lui-même. Dans ce prototype, la première vérification à ajouter au départ individuel est la disponibilité du 7. Le message du 8 peut servir de second avis. Le rendre obligatoire n’apporte pas de gain net reproductible lorsque le 9 contrôle déjà le soutien.

## Comparaison sur la troisième série de tirages

Chaque règle rejoue les mêmes 4 712 départs, canal sans erreur. La colonne « ras » compte uniquement les décisions initiales. L’issue est celle de la possession entière, sur six phases supplémentaires au maximum.

| Mode et règle | Ras | Franchissements | Pertes au sol | Trajectoires coupées | Six phases conservées | Mètres validés moyens |
|---|---:|---:|---:|---:|---:|---:|
| 0 Référence 0.18 | 0 | 4 385 | 114 | 211 | 2 | 8,75 |
| 1 Suivre le 10 | 0 | 4 387 | 114 | 210 | 1 | 8,72 |
| 2 Lecture du 9 seul | 1 228 | 4 272 | 263 | 176 | 1 | 9,54 |
| 3 Suivre le signal du 8 | 1 023 | 4 303 | 236 | 173 | 0 | 9,36 |
| 4 Accord du 8 et du 9 | 819 | 4 308 | 215 | 189 | 0 | 9,20 |
| 5 Initiative du 8 ou du 9 | 1 432 | 4 267 | 284 | 159 | 2 | 9,73 |
| 6 Accord et soutien du 7 | 238 | 4 389 | 117 | 206 | 0 | 8,90 |
| 7 Lecture du 9 et soutien du 7 | 359 | 4 389 | 117 | 206 | 0 | 8,99 |

Le mode 7 gagne 168 franchissements et en perd 51 face au mode 2. Le gain net est de 2,48 points de pourcentage, avec un intervalle de simulation à 95 % de +1,87 à +3,08 points. Les pertes au sol diminuent de 146 et les trajectoires coupées augmentent de 30. L’équipe progresse moins en moyenne avant l’arrêt de la séquence. La mesure de mètres cumule les phases gagnées, y compris si un ballon est perdu plus tard.

Le mode 4 gagne 36 franchissements nets face au mode 2. Une fois le contrôle du 7 activé, passer du mode 7 au mode 6 retire 121 départs initiaux, avec cinq franchissements gagnés et cinq perdus. L’intervalle de simulation de l’écart est de −0,13 à +0,13 point. Sur les deux premières séries, les soldes de cette dernière comparaison étaient +4 et −3. L’avantage propre au contrôle du 7, mode 7 face au mode 2, était de +97 et +113. Ces écarts incluent le coût ou le bénéfice de renoncer à un départ. Le modèle ne démontre pas qu’un 7 proche cause à lui seul ces gains.

## Transmission du signal du 8

| Règle | Franchissements, signal intact | Message tardif possible | Message inversé dans 15 % des tirages |
|---|---:|---:|---:|
| Suivre le 8 | 4 303 | 4 300 | 4 244 |
| Accord du 8 et du 9 | 4 308 | 4 300 | 4 316 |
| Initiative du 8 ou du 9 | 4 267 | 4 272 | 4 195 |
| Accord et soutien du 7 | 4 389 | 4 390 | 4 387 |

Le canal 0 conserve le signal. Le canal 1 tire un retard uniforme de 0 à 300 ms et ignore le signal au-delà de 160 ms. En son absence, le 9 décide selon sa lecture. Il n’attend pas le message. Le canal 2 inverse l’indication binaire avec une probabilité de 15 %, sans retard. La promotion d’un faux signal positif est particulièrement coûteuse en mode 5, avec 365 pertes au sol contre 284. Le petit gain du mode 4 avec bruit peut venir d’une moindre fréquence de départs. Aucune supériorité du bruit ne peut en être déduite.

## Protocole et hypothèses

Le banc C++ reprend les 1 178 sorties initiales conservées de la version 0.18. Il tire quatre scénarios par scène et par graine (1801, 1802, 1903), huit modes et trois canaux, soit 339 264 lignes. La dernière graine utilise les mêmes géométries avec de nouveaux tirages. Les contrôles sans message sont volontairement dupliqués entre canaux. Les intervalles rééchantillonnent 4 000 fois les 1 178 scènes avec leurs quatre tirages et les modes appariés. Ils ne décrivent pas des matchs réels.

Sur chaque phase, le 10 estime la disponibilité du large et du 7 avec deux erreurs de ±200 ms. Il propose l’attente correspondant au plus tardif, augmentée de 200 ms et bornée entre 0 et 1 200 ms. En mode 0, l’erreur est commune aux deux estimations comme en 0.18. Le 8 recommande le ras s’il estime le décalage latéral du premier défenseur à au moins 1,55 m vers l’extérieur et son retard de replacement à au moins 400 ms. Le 9 utilise 1,35 m et 300 ms. Les erreurs maximales respectives du 8 et du 9 sont 0,45 et 0,95 m, 180 et 350 ms. Le 8 est donc supposé mieux informé. Le contrôle du 7 exige que le soutien soit estimé prêt au plus tard 200 ms après la sortie minimale. Les incertitudes sont hypothétiques et ne représentent pas des traits individuels mesurés.

Le 9 qui part utilise la course avec feinte du prototype et ne passe plus durant cette phase. Le 10 assure la relève à la distribution après plaquage du 9, avec 250 ms ajoutées au temps d’accès. Les positions sont reconstruites localement à la phase suivante. Les charges du 7, du 10 et de la défense ainsi que les temps de sortie restent liés aux actions précédentes. Le 8 intervient comme observateur abstrait. Les options de renversement, passe directe au 12, départ du 8 ou coup de pied sont absentes. Le signal du 10 est toujours reçu. Le franchissement est défini par la ligne locale plus deux mètres, il ne vaut pas essai. Une trajectoire coupée termine la simulation sans attribuer automatiquement la possession à l’adversaire.

## Reproduction

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror ruck19.cpp -o ruck19
./ruck19 > negociations19.csv
python3 analyse19.py
```

Le script requiert NumPy et pandas. Il contrôle l’unicité des lignes, le nombre de phases, les stratégies indépendantes du canal et les 4 383 puis 4 406 franchissements de la référence 0.18. Dans negociations19.csv, appel8, recu9, depart9 et attente1 décrivent la première phase. Le code −1 signale un appel écarté pour retard. ras et attente cumulent les décisions de la possession. Les attentes sont en ms. Dans bilan19.csv, attente est la moyenne par phase. Aucun fichier du dépôt du jeu n’est modifié.
