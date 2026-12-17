# Quels profils relient les gestes techniques au réseau de passes ?

Un axe se retrouve nettement d’une saison à l’autre chez les 149 joueurs suivis au même poste. Il décrit la place du joueur dans la circulation du ballon. Il dépend surtout de la part de passes reçues et de la proximité avec des partenaires centraux. Les gestes techniques contribuent peu à cet axe. Les groupes de joueurs obtenus par classification sont instables.

## Ce que mesure le premier axe

Les charges indiquent la relation entre chaque variable standardisée et le facteur. Les deux colonnes proviennent de deux ajustements séparés, avec orientation et ordre des axes harmonisés.

| Variable | 2017–18 | 2018–19 |
|---|---:|---:|
| Centralité de vecteur propre | 0,961 | 0,959 |
| Part des passes reçues | 0,951 | 0,940 |
| Part des passes émises | 0,512 | 0,523 |
| PageRank | 0,410 | 0,506 |
| Ligne d’avantage dépassée | −0,255 | −0,146 |
| Course de soutien | −0,227 | −0,094 |
| Passe après contact | 0,152 | −0,013 |

On applique ensuite la même règle de calcul apprise en première saison aux deux saisons. Pour le premier axe, la corrélation des rangs ajustés par poste atteint 0,502 (p brute 0,00010, p Holm 0,0012). En exigeant 20 occasions par geste et par saison au lieu de 10, elle atteint 0,565 chez 93 joueurs (p Holm 0,0012).

| Contrôle sur les 149 joueurs | Corrélation des rangs | p Holm |
|---|---:|---:|
| Retrait de la centralité de vecteur propre | 0,491 | 0,0012 |
| Retrait de la part reçue | 0,456 | 0,0012 |
| Retrait des deux | 0,184 | 0,301 |

Après chaque retrait on réestime les facteurs et on retient celui dont les charges ressemblent le plus au premier axe initial sur les variables restantes. Après le double retrait, cette ressemblance tombe à 0,648. La stabilité dépend donc largement de ces deux mesures issues des mêmes passes.

## Profils individuels et classification

Le [fichier des scores](../../server/chronologies/af_reseau_scores.csv) indique le PLID, le nom, le poste et les deux scores du premier axe. Un score positif situe le joueur au-dessus du centre de son poste sur cet axe. L’unité est celle du modèle factoriel. Par exemple, au poste 10, Marcus Smith passe de +0,12 à +0,44 et Owen Farrell de −1,10 à +1,76. Ces variations illustrent les limites d’une note permanente.

La congruence mesure la ressemblance des charges entre saisons. La corrélation mesure la stabilité des rangs des joueurs pour une règle de calcul fixe. Ces deux critères peuvent diverger.

| Axe | Congruence | Corrélation | p Holm |
|---|---:|---:|---:|
| 1 | 0,979 | 0,502 | 0,0012 |
| 2 | 0,740 | 0,130 | 0,494 |
| 3 | 0,939 | 0,103 | 0,567 |
| 4 | 0,271 | 0,151 | 0,376 |
| 5 | 0,207 | 0,401 | 0,0012 |

L’axe 3 associe intermédiarité et rupture du réseau après retrait. Les joueurs changent souvent de rang sur cet axe. Pour l’axe 5, le classement se répète avec la règle initiale, mais les charges se recomposent fortement au second ajustement.

Les k-moyennes sont ajustées sur les scores de 2017–18 puis les mêmes centres sont appliqués à 2018–19. Pour deux, trois et quatre classes, les indices de Rand ajustés sont respectivement −0,003, 0,118 et 0,056. Les silhouettes de première saison vont de 0,155 à 0,178. Les données ne dégagent pas de familles durables d’organisateurs, de perforateurs ou de soutiens.

## Liens directs entre gestes et réseau

Parmi 108 corrélations, une seule passe le seuil corrigé de 5 % avec 100 000 permutations. En 2018–19, les joueurs à forte intermédiarité ont moins d’erreurs en course que prévu (ρ = −0,306, p brute 0,00028, p Holm 0,030). Le premier calcul à 10 000 permutations donnait p Holm 0,054. La précision numérique a été augmentée après cette observation. En 2017–18, le lien est faible (ρ = −0,060, p Holm 1). Ce résultat exploratoire ne justifie aucun bonus technique.

## Méthode et limites

- Les [six mesures de réseau](62_CENTRALITES.md) reposent sur au moins trois réseaux admissibles par saison au même maillot. Les deux mesures de diversité sont exclues pour préserver l’effectif. Seuls les gestes au poste déclaré correspondant au maillot retenu sont comptés pour le joueur.
- Les [neuf indicateurs techniques](47_ANALYSE_MULTIVARIEE.md) couvrent ligne d’avantage, passe après contact, soutien, pick and go, erreur en course, passe incomplète, assistance, plaquage dominant et couverture. Les modèles logistiques de contexte sont ajustés sur 2017–18. Les résidus par joueur sont la somme des écarts observé moins prévu divisée par la racine de la somme des variances de Bernoulli.
- Chaque variable est centrée par poste et saison. Les échelles de première saison servent à la projection. L’analyse parallèle du chapitre 25 avec 2 000 permutations retient cinq puis six facteurs au seuil de 10, quatre puis quatre au seuil de 20. Les KMO de 0,608 et 0,633 au seuil principal indiquent une structure commune limitée. Pour comparer les charges on impose la dimension initiale aux deux ajustements avec rotation varimax.
- Les corrélations utilisent les rangs centrés par poste et des permutations des joueurs au sein du poste. Holm corrige ensemble les neuf tests d’axes et les trois contrôles à 10 000 permutations. Les 108 liens directs constituent une famille séparée. Les clubs, les partenaires partagés et la réutilisation des saisons limitent l’interprétation. Les réseaux ne couvrent que les débuts de match, les gestes techniques couvrent des périodes plus larges.
- Pour la simulation, comparer les distributions de scores par poste après plusieurs matchs. Fixer un quota individuel de réceptions risquerait de reproduire artificiellement les mesures utilisées pour évaluer les agents.

## Reproduction

Depuis server/chronologies, utiliser les XML SuperScout et la table du chapitre 62.

```sh
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python -B facteurs_reseau.py /chemin/vers/Data centralites_joueurs.csv /tmp/d63
```

[Dimensions](../../server/chronologies/af_reseau_dimensions.csv) · [Charges](../../server/chronologies/af_reseau_charges.csv) · [Stabilité](../../server/chronologies/af_reseau_stabilite.csv) · [Contrôles](../../server/chronologies/af_reseau_controle.csv) · [Liens](../../server/chronologies/af_reseau_liens.csv) · [Classes](../../server/chronologies/af_reseau_classes.csv) · [Calcul](../../server/chronologies/facteurs_reseau.py)

Suite — [CCA et PLS entre gestes et réseau](64_BLOCS_TECHNIQUE.md).
