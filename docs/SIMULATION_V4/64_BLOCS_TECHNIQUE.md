# Les gestes techniques renseignent-ils sur le rôle dans le réseau de passes ?

Pour estimer la place future d’un joueur dans les échanges, conserver son historique de réseau comme référence. La PLS donne la piste la plus cohérente entre saisons, mais les comparaisons corrigées restent incertaines. Ajouter les neuf gestes techniques à l’historique du réseau augmente légèrement l’erreur moyenne du modèle Ridge testé.

## Une combinaison par bloc

On reprend les 149 joueurs du [chapitre 63](63_FACTEURS_RESEAU.md), avec au moins dix occasions par indicateur technique et par saison. Les deux blocs comprennent neuf gestes et six mesures de réseau. Chaque méthode choisit une combinaison linéaire de gestes et une combinaison de mesures du réseau en 2017–18. Les coefficients sont ensuite conservés.

| Méthode | Corrélation initiale | Même calcul en 2018–19 | Gestes 2017–18 et réseau 2018–19 | p brute du dernier contraste | p Holm |
|---|---:|---:|---:|---:|---:|
| CCA | 0,486 | −0,022 | 0,174 | 0,167 | 1 |
| CCA régularisée | 0,478 | 0,042 | 0,226 | 0,058 | 0,524 |
| PLS-SVD | 0,363 | 0,264 | 0,316 | 0,0048 | 0,0864 |

La CCA maximise la corrélation initiale. La variante régularisée ajoute 0,1 à la diagonale des matrices de covariance avant transformation. La PLS-SVD maximise la covariance entre scores avec des poids de norme un. Les valeurs sont des corrélations de Pearson, pas des taux de bonnes décisions.

La corrélation PLS calculée avec les deux blocs de 2018–19 a une p-value brute de 0,00545 et une p-value corrigée de 0,0926. En exigeant vingt occasions par geste, il reste 93 joueurs. La corrélation PLS entre gestes initiaux et réseau suivant atteint 0,338 (p Holm 0,377). Les deux populations se recouvrent.

## Lecture des charges PLS

Les charges sont les corrélations entre chaque variable et le score de son propre bloc. Le sens est fixé en orientant positivement le plus grand poids absolu du réseau. Les valeurs suivantes concernent le seuil de dix.

| Bloc | Indicateur | 2017–18 | 2018–19 |
|---|---|---:|---:|
| Réseau | Centralité de vecteur propre | 0,928 | 0,937 |
| Réseau | Part reçue | 0,916 | 0,930 |
| Réseau | Part émise | 0,743 | 0,737 |
| Technique | Ligne d’avantage dépassée | −0,645 | −0,620 |
| Technique | Passe après contact | 0,450 | 0,501 |
| Technique | Erreur en course | −0,473 | −0,395 |
| Technique | Course de soutien | −0,435 | −0,444 |

Ces signes décrivent des contrastes entre joueurs au même poste. Ils ne permettent pas de conclure qu’un joueur gagnerait en influence en franchissant moins souvent la ligne d’avantage.

## Contrôle prédictif par joueur exclu

Pour chaque joueur, on ajuste une régression Ridge sur les autres joueurs afin de prédire les six mesures du réseau de deuxième saison à partir des variables de première saison. Le centrage par poste et la standardisation de cette régression excluent le joueur évalué. La pénalité vaut le nombre de joueurs d’apprentissage pour une perte quadratique sommée. Le tableau donne l’erreur quadratique moyenne sur les six cibles standardisées. Les deux cohortes ont des échelles distinctes.

| Joueurs | Moyenne du poste | Gestes seuls | Réseau seul | Réseau et gestes |
|---|---:|---:|---:|---:|
| 149 | 1,2603 | 1,2414 | 1,0873 | 1,0997 |
| 93 | 1,4295 | 1,4137 | 1,2275 | 1,2506 |

L’erreur combinée dépasse celle du réseau seul de 1,14 % puis 1,88 %. Ce contrôle descriptif évalue le transfert à un joueur exclu en connaissant la seconde saison des autres joueurs. Les modèles de contexte qui ont produit les indicateurs techniques restent ceux du chapitre 63. Il faudrait une autre saison pour une évaluation prospective indépendante.

## Incertitude et reproduction

Les variables sont centrées par poste dans chaque saison et mises à l’échelle de 2017–18 pour les comparaisons de blocs. Les 20 000 permutations réattribuent les deux saisons du réseau ensemble au sein de chaque poste, en préservant la trajectoire de chaque profil de réseau. Les axes sont réestimés à chaque permutation. Les tests bilatéraux comparent les corrélations absolues. Holm couvre trois méthodes, trois comparaisons temporelles et deux seuils, soit 18 tests. Les clubs partagés et la réutilisation des saisons rendent les conclusions exploratoires.

Depuis server/chronologies avec les XML SuperScout et la table du chapitre 62, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 python -B blocs_technique.py /chemin/vers/Data centralites_joueurs.csv /tmp/d64
```

[Tests et p-values](../../server/chronologies/blocs_tests.csv) · [Poids et charges](../../server/chronologies/blocs_charges.csv) · [Erreurs par indicateur](../../server/chronologies/blocs_prevision.csv) · [Calcul](../../server/chronologies/blocs_technique.py)

Suite — [Modèles structurels et rôles entre saisons](65_MODELES_STRUCTURELS.md).
