# Rugby Manager 0.52 — Que révèlent les états cachés ?

**Décision pour le moteur.** Tester une mémoire de sélection à deux états pour les titulaires du premier match. Conserver un modèle simple pour la vitesse et la prochaine marque. Laisser la psychologie indéterminée tant que les données ne permettent pas de la mesurer.

## Trois chronologies indépendantes

- Déplacement d’un joueur. Les 28 850 mesures Doppler d’une mi-temps sont agrégées par seconde. Seules les secondes d’au moins neuf relevés et sans segment invalidé sont retenues. Quatre classes de vitesse moyenne, avec seuils de 0,5, 1,5 et 3 m/s. Apprentissage avant 2 000 s, test après coupure et réinitialisation. Une seule trace, sans poste ni possession fiables.
- Prochaine marque. Super Rugby Pacific 2022, 69 matchs dont le score a pu être reconstitué. Essais et pénalités jusqu’à la minute 80 incluse. La transformation est rattachée à l’essai. Prévision du côté domicile ou extérieur à partir des marques déjà observées. Les 48 matchs avant le 1er mai servent à ajuster le modèle, les 21 autres au test.
- Prochaine titularisation. Les quinze titulaires du premier match disponible de chaque club sont suivis jusqu’à la fin de la série disponible. Un joueur absent du XV peut revenir. Ce protocole diffère de la version 0.50 qui repartait des titulaires de chaque rencontre. Seules les équipes-saisons dont tous les XV disponibles sont complets sont retenues. Noms normalisés au sein du club. Super Rugby 2022–2024 pour l’apprentissage, 2025 pour le test. Le test supplémentaire en NPC 2025 reprend l’apprentissage Super Rugby sans ouverture. Aucun motif d’absence n’est observé.

## Résultats hors apprentissage

Perte de Brier, demi-somme des carrés des erreurs sur les probabilités des catégories. Plus elle est faible, meilleure est la prévision. Comparer les modèles à l’intérieur de chaque ligne. M1 et M2 utilisent la dernière observation ou les deux dernières. Les modèles H2 à H4 ont respectivement deux à quatre états cachés.

| Test | Prévisions | Constante | M1 | M2 | Logistique | H2 | H3 | H4 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Vitesse | 884 | 0,30895 | 0,15033 | 0,14918 | 0,15024 | 0,19469 | 0,16037 | 0,15032 |
| Prochaine marque | 201 | 0,24766 | 0,25096 | 0,25024 | 0,24076 | 0,24974 | 0,25132 | 0,25371 |
| XV Super Rugby | 1 695 | 0,24139 | 0,21210 | 0,20721 | 0,20654 | 0,20653 | 0,20465 | 0,20417 |
| XV sans ouverture | 1 530 | 0,24345 | 0,21239 | 0,20624 | 0,20671 | 0,20487 | 0,20335 | 0,20365 |
| XV NPC sans ouverture | 1 680 | 0,24184 | 0,18887 | 0,18580 | 0,18490 | 0,18403 | 0,18403 | 0,18307 |

## Un faux indice de certitude

Dans le test initial sur les XV, chaque séquence commence nécessairement par une titularisation. Le modèle à trois états donne à un état une probabilité de titularisation de 99,998 %. En retirant cette première observation avant apprentissage et filtrage, les probabilités des trois états deviennent 4,2 %, 67,2 % et 83,7 %. La sélection de la cohorte reste identique. Ce contrôle change aussi la période évaluée. Il montre la sensibilité de l’interprétation au protocole.

Deux états suffisent à obtenir une grande partie du gain. Dans le contrôle sans ouverture, H2 réduit le Brier de 0,00752 face à M1 en Super Rugby et de 0,00484 en NPC. Les intervalles exploratoires à 95 % du gain sont [0,00143 à 0,01378] et [0,00013 à 0,00928]. La supériorité de H4 face à la logistique reste incertaine dans les deux compétitions. Les trois ou quatre catégories estimées ne constituent donc pas une hiérarchie universelle.

## Méthodes et limites

Chaque HMM catégoriel est ajusté par Baum-Welch en C++, six initialisations, 150 itérations au maximum, pseudo-effectif de 0,01. Sélection de la meilleure vraisemblance d’apprentissage. En test, on calcule la distribution prédictive avant d’incorporer chaque observation. La première observation de chaque séquence initialise le filtre et ne compte pas dans l’évaluation. M2 revient à M1 si l’avant-dernière observation manque. Les modèles de Markov observables ajoutent 0,5 par catégorie. La logistique emploie la dernière observation et les fréquences cumulées. Pour le score, elle ajoute la marge et la minute de la dernière marque. Pour le XV, elle ajoute le numéro initial, le rang du match et la marge précédente. Ces variables ne sont pas communes aux trois jeux.

Le bootstrap rééchantillonne 4 000 fois des blocs de 30 secondes, des matchs ou des clubs selon la tâche. Les intervalles ne comprennent pas l’incertitude d’apprentissage ni une correction pour comparaisons multiples. Les blocs GPS voisins restent dépendants. Les tableaux comparent plusieurs modèles sur les mêmes tests et ne constituent pas une validation finale après sélection.

## Reproduction et provenance

Les séries dérivées sont incluses. Depuis le répertoire décompressé, avec Python, NumPy, pandas, scikit-learn et un compilateur C++17 sous Linux, lancer les commandes suivantes.

```sh
g++ -std=c++17 -O3 -fPIC -shared hmm.cpp -o hmm.so
python3 analyse52.py
python3 analyse52.py --sans-ouverture
python3 analyse52.py --npc
```

Dans les fichiers etats52, p0 à p3 sont les probabilités d’observation et t0 à t3 les transitions. Les numéros d’état sont arbitraires. Le fichier series.csv préserve l’ordre des lignes. Le préfixe 2026 des identifiants NPC est un code technique pour séparer les séquences du Super Rugby, les matchs sont ceux de 2025. Le script optionnel extraire.py exige les extraits .mini du projet et les CSV Rugby-GPS-trajectoire et Rugby-mi-temps.

GPS adapté des [données S1 de Howe, Aughey, Hopkins, Cavanagh et Stewart](https://doi.org/10.1371/journal.pone.0236024.s001), sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), avec filtrage et discrétisation. Marques et compositions issues des copies du projet de [Rugby-Data](https://github.com/transientlunatic/Rugby-Data). Les feuilles n’ont pas été revérifiées individuellement.

## Pour étudier la psychologie

Enregistrer par occasion le joueur éligible, sa position, l’option disponible, l’annonce, la décision, le résultat et l’horodatage. Relier les séquences à un ressenti rapporté indépendamment du geste. Tester d’abord si un état latent améliore les prévisions au-delà du poste, de la fatigue et du scénario tactique. Une absence du XV ne suffit jamais à attribuer un état mental.
