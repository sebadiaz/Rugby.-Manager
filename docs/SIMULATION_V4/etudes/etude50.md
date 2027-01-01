# Rugby Manager 0.50 — Quelles variables aident à prévoir le prochain XV ?

**Décision de conception.** Pour prévoir qui sera reconduit, garder l’historique du joueur et la rotation de l’équipe. Pour proposer une autre position, utiliser les fréquences observées comme référence, puis examiner les compétences et les postes autorisés. Ces deux tests n’évaluent ni la valeur sportive du choix du staff ni la vitesse de reconversion.

## Deux tests sur des compositions réelles

L’observation est un titulaire d’un match donné. La cible vaut 1 si le même nom normalisé figure parmi les quinze titulaires du match suivant disponible de son équipe, même à un autre numéro. Un zéro peut correspondre à un remplacement, une blessure, du repos, un départ ou une variante orthographique. Les bancs et le motif de sélection ne sont pas connus.

Source des extraits locaux — [transientlunatic/Rugby-Data](https://github.com/transientlunatic/Rugby-Data), identifiants des versions dans sources.json. Les libellés de coach viennent du panel historique du projet, qui cite les guides Reuters de présaison. Les fichiers bruts n’ont pas été revérifiés contre des feuilles officielles. Année déterminée par la date des matchs. Deux XV successifs de la même équipe dans la saison doivent chacun comporter quinze noms distincts après normalisation et être séparés de 4 à 21 jours. Une rencontre incomplète coupe la paire. La prochaine date est supposée connue. Les historiques repartent à zéro à chaque saison. Les 134 XV de Super Rugby 2026 sont incomplets dans l’extrait, donc exclus.

Les réglages sont choisis au score de Brier sur 2024 après apprentissage en Super Rugby 2022–2023. Réajustement sur les 5 955 lignes de 2022–2024. Deux tests distincts en 2025, Super Rugby (110 paires, 1 650 lignes) et NPC (126 paires, 1 890 lignes). Le NPC est un transfert vers une autre compétition. Certains joueurs y ont aussi joué en Super Rugby.

| Modèle | Brier SR | AUC SR | Brier NPC | AUC NPC |
|---|---:|---:|---:|---:|
| Fréquence globale d’entraînement | 0,2142 | 0,500 | 0,2015 | 0,500 |
| Moindres carrés | 0,2053 | 0,616 | 0,1900 | 0,619 |
| Ridge | 0,2050 | 0,620 | 0,1912 | 0,619 |
| Lasso | 0,2061 | 0,613 | 0,1919 | 0,614 |
| Elastic Net | 0,2054 | 0,615 | 0,1908 | 0,619 |
| PLS, une composante | 0,2056 | 0,617 | 0,1925 | 0,612 |
| Logistique pénalisée | 0,2048 | 0,620 | 0,1911 | 0,619 |

Le Brier est l’erreur quadratique moyenne sur la probabilité, à minimiser. Les régressions linéaires sont bornées entre 0 et 1 après prédiction. L’AUC mesure la discrimination, 0,5 correspondant au hasard. Les modèles classent modestement les joueurs. En Super Rugby, l’écart de Brier logistique moins Ridge est de −0,00014 avec un intervalle bootstrap par club de −0,00042 à +0,00017. Aucun avantage net. Le PLS résume les données avec une composante, sans gain de précision ici.

**Joueurs absents de l’apprentissage.** Sur 242 observations de Super Rugby sans nom déjà rencontré en 2022–2024, Ridge descend à 0,555 d’AUC et 0,2312 de Brier contre 0,2329 pour la constante. Sur les 997 observations comparables du NPC, AUC de 0,618 et Brier de 0,2015 contre 0,2109. L’historique de saison en cours reste utilisable. Ne pas confondre ces observations avec autant de personnes distinctes.

## Inventaire et redondances

Le référentiel hérité contient 60 variables, dont sept marquées « Testé », sept « Calculable » et 46 « À mesurer ». Ce sont les statuts historiques. Dans inventaire.csv, usage50 distingue quatre rapprochements approximatifs avec les XV. Aucune mesure des émotions, de l’intelligence ou de la personnalité ne peut être déduite directement de ces feuilles. Les variables de simulation des versions 0.39 à 0.49 ne sont pas toutes répertoriées dans ces 60 entrées.

Le modèle emploie 14 colonnes numériques et 15 indicatrices de numéro. Les variables du joueur sont calculées au soir du match courant. Les corrélations entre nombre de postes et stabilité (−0,862), fréquence cumulée et récente (+0,768), rang du match et nombre de départs (+0,715) fragilisent la lecture isolée des coefficients.

| Retrait dans Ridge, réglage refait | Hausse du Brier SR | Hausse du Brier NPC |
|---|---:|---:|
| Historique individuel élargi | +0,00612 | +0,00674 |
| Exposition et interactions | +0,00410 | +0,00536 |
| Familiers, rotation et interaction associée | +0,00099 | +0,00106 |
| Interactions seules | +0,00055 | +0,00087 |
| Nombre de postes et stabilité | −0,00015 | −0,00001 |

Les groupes se recouvrent, leurs contributions ne s’additionnent pas. L’historique élargi enlève exposition, polyvalence, familiarité et les deux interactions. Pour le retrait de l’exposition, les intervalles exploratoires à 95 % sont [0,00047 ; 0,00746] en Super Rugby et [0,00273 ; 0,00792] en NPC. Le bootstrap rééchantillonne les clubs du test 5 000 fois sans réentraîner. Il ne couvre ni l’incertitude de sélection des réglages ni toutes les dépendances entre adversaires.

## Interaction et valeurs p

Régression linéaire de probabilité sur 2022–2024, entrées standardisées, numéro 15 de référence, erreurs types regroupées par franchise avec correction de petit échantillon et loi t à 11 degrés de liberté. Correction de Holm sur 28 coefficients hors constante.

| Terme | Coefficient | p brute | p corrigée |
|---|---:|---:|---:|
| Rotation du XV | −0,1095 | 0,000069 | 0,00193 |
| Fréquence × rotation | +0,0849 | 0,000684 | 0,01846 |
| Nombre de titularisations | +0,0412 | 0,03438 | 0,72207 |

L’interaction indique une association moins négative entre rotation et reconduction chez les titulaires réguliers. Le coefficient de rotation seul correspond à une fréquence nulle avant standardisation des produits, situation hors support chez un titulaire. Il ne représente donc pas une pénalité générale de 10,95 points. L’interaction conserve un signe positif en retirant les trois premières rencontres (p brute exploratoire ≈ 0,00050). Douze franchises restent peu nombreuses. Les tests ne donnent pas un effet causal du coach.

Contrôle descriptif en 2025 à partir du quatrième match. Régulier signifie au moins 75 % de titularisations observées. Rotation forte signifie au moins cinq changements entre le XV précédent et le XV courant.

| Reconduction | SR rotation faible | SR forte | NPC faible | NPC forte |
|---|---:|---:|---:|---:|
| Moins réguliers | 64,7 % | 61,4 % | 67,0 % | 58,2 % |
| Réguliers | 78,4 % | 77,1 % | 78,7 % | 73,1 % |

## Joueur, club et entraîneur

Un essai avec indicatrices d’identité pénalisées donne en Super Rugby 2025 un Brier de 0,20484 sans identité, 0,20459 avec club, 0,20444 avec club et coach et 0,20430 avec les trois. Grille de pénalités commune réduite dans cette comparaison. L’intervalle de l’écart du modèle complet face au Ridge principal inclut zéro. Cette approximation à régularisation commune n’est pas un modèle à composantes de variance estimées. Les coaches sont absents en 2022 et pour les Rebels, et leurs mandats se confondent souvent avec la franchise. Pour isoler leur influence, il faudrait des changements de staff, les disponibilités et des trajectoires dans plusieurs clubs.

## Contrôle de la matrice 0.49

Sur 2 510 reconductions en 2025, 237 changent de numéro. Pour chacune, on masque la destination et on retient trois numéros autres que celui de départ. Le classement empirique est calculé uniquement avec les transitions Super Rugby de 2022 à 2024. Les égalités sont départagées par le plus petit numéro.

| Méthode | Super Rugby | NPC | Total |
|---|---:|---:|---:|
| Matrice théorique 0.49 | 89/108 | 100/129 | 189/237 |
| Trois destinations historiquement fréquentes | 101/108 | 113/129 | 214/237 |

Le changement de numéro peut être ponctuel, notamment entre les ailes. Il ne prouve pas une reconversion réussie. Ces résultats ne valident pas les durées d’apprentissage de la version 0.49. Pour le moteur, utiliser la fréquence comme indice des choix plausibles du staff et garder une vérification séparée des compétences et de l’éligibilité.

## Reproduction et dictionnaire

Depuis le dossier décompressé, exécuter `python analyse.py` puis `python verif.py` avec NumPy, pandas, SciPy et scikit-learn (testé avec 1.8.0). Le panel pseudonymisé suffit. Les identifiants sont dérivés de noms normalisés, sujets aux homonymies et variantes. L’extraction optionnelle exige les fichiers .mini et Rugby-coachs-panel.csv du projet dans le dossier courant. Le fichier audit.csv donne les exclusions par saison.

- rang et repos mesurent le rang saisonnier et les jours avant la prochaine rencontre. marge et ecart mesurent le différentiel signé et absolu du match terminé.
- departs, frequence, recent et serie mesurent le nombre cumulé de départs, leur fréquence, la fréquence sur les trois dernières feuilles valides au plus et les titularisations successives sur feuilles valides. Une feuille manquante peut masquer une interruption.
- postes et stabilite comptent les numéros distincts et la fraction des départs au numéro courant. familiers est le nombre moyen de partenaires actuels déjà associés au joueur par titularisation antérieure. rotation compte les entrants depuis la dernière feuille valide, zéro à l’ouverture.
- freq_rotation et freq_pause multiplient la fréquence par la rotation ou par l’indicateur de repos supérieur à neuf jours. cible et nouveau sont des résultats futurs exclus des prédicteurs. Le poste est déduit de l’ordre des quinze noms.
