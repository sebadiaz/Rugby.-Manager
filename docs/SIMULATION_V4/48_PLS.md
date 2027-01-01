# 48 — PLS2, Ridge et p-values des comportements

**Pour la prévision, conserver l’historique de chaque geste comme référence.** La PLS2 aide à décrire les dimensions communes. Dans cette étude, imposer des composantes communes aux neuf résultats coûte en précision. Les relations observées décrivent les scores saisonniers ajustés du [chapitre 47](47_ANALYSE_MULTIVARIEE.md).

## 1. Stabilité individuelle

![Coefficients standardisés et intervalles individuels](../../server/chronologies/pls.svg)

Pour chaque score de 2018–19, une régression linéaire distincte utilise les neuf scores standardisés de 2017–18. Le tableau donne le coefficient du même geste en première saison. Le VIP mesure séparément l’importance de la variable pour l’ensemble des neuf sorties dans la PLS2 à trois composantes. Il ne teste pas une hypothèse.

| Geste | VIP | β ajusté | IC individuel à 95 % | p brute HC3 | p de Holm |
|---|---:|---:|---:|---:|---:|
| Pick and go | 1,434 | 0,513 | 0,284 à 0,742 | 0,0000209 | 0,000146 |
| Passe après contact | 1,223 | 0,479 | 0,300 à 0,659 | 0,000000532 | 0,00000425 |
| Gain de ligne | 1,270 | 0,443 | 0,292 à 0,594 | 0,0000000488 | 0,000000439 |
| Soutien | 1,146 | 0,371 | 0,169 à 0,573 | 0,000410 | 0,00246 |
| Couverture | 0,861 | 0,282 | 0,098 à 0,467 | 0,00295 | 0,0148 |
| Plaquage dominant | 0,146 | 0,192 | 0,018 à 0,365 | 0,0307 | 0,1228 |
| Assistance | 0,934 | 0,185 | −0,012 à 0,381 | 0,0650 | 0,1951 |
| Passe incomplète | 0,534 | 0,170 | −0,027 à 0,368 | 0,0908 | 0,1951 |
| Erreur en course | 0,774 | 0,130 | −0,048 à 0,308 | 0,1514 | 0,1951 |

Un écart-type supplémentaire de pick and go en première saison est associé à 0,513 écart-type de plus en seconde, à huit autres scores constants. Les intervalles sont individuels. Le plaquage dominant illustre pourquoi un intervalle individuel excluant zéro peut coexister avec une p-value corrigée supérieure à 0,05.

**Entre gestes différents**, la plus petite p-value brute HC3 concerne assistance puis plaquage dominant (β = 0,298, p = 0,00369). Elle atteint 0,266 après correction sur les 72 liens. Aucun ne passe le seuil corrigé de 5 %.

## 2. Validation prédictive

Les 131 joueurs ont au moins 20 occasions par geste et par saison. On apprend les relations entre saisons chez quatre groupes de joueurs et on évalue le cinquième. Les 5 plis externes sont répétés 20 fois avec les mêmes partitions qu’au chapitre 47. Une seconde validation à 5 plis à l’intérieur de chaque apprentissage choisit les réglages par erreur quadratique moyenne sur les neuf cibles. Les variables et cibles sont standardisées dans chaque apprentissage.

| Méthode | Erreur standardisée | Variation d’erreur par rapport au geste seul |
|---|---:|---:|
| Historique du geste | 0,936036 | référence |
| ACP à 3 composantes puis régression | 1,022682 | +9,26 % |
| PLS2 à 3 composantes | 0,997881 | +6,61 % |
| PLS2 avec sélection de 1 à 9 composantes | 1,009202 | +7,82 % |
| Ridge classique | 0,964603 | +3,05 % |
| Ridge pénalisant seulement les huit autres gestes | 0,935983 | −0,006 % |

Pour la PLS2 réglée, la hausse d’erreur est comprise entre 4,89 et 10,93 % selon l’intervalle bootstrap à 95 %. Trois composantes sont sélectionnées dans 37 des 100 ajustements externes. Le Ridge qui laisse libre la pente du même geste préfère une forte pénalisation des autres (10 ou 100 dans 97 ajustements sur 100). Son gain de 0,006 % reste incertain [−0,235 à +0,248 %]. Les deux Ridge comparent λ parmi 0,01, 0,1, 1, 10 et 100 sur une perte moyenne. Pour les seuils de 10 et 30 occasions, la PLS2 réglée augmente aussi l’erreur, de 4,43 % et 8,09 %.

## 3. Ce que testent les p-values

- La [PLS2](https://scikit-learn.org/stable/modules/cross_decomposition.html) utilise la covariance des scores des deux saisons pour construire ses composantes. Les [VIP](https://www.mathworks.com/help/stats/plsregress.html) sont calculés sur la cohorte entière pour décrire la projection, sans sélection de variables.
- Les p-values du tableau proviennent des régressions non pénalisées à neuf prédicteurs et constante, test bilatéral du coefficient nul avec erreurs-types robustes HC3 et approximation de Student à 121 degrés de liberté. Les neuf diagonales et les 72 liens croisés forment deux familles de Holm séparées. Cette correction ne couvre pas l’ensemble des explorations du projet.
- Le CSV fournit aussi les corrélations de Spearman et leurs p-values bilatérales calculées sur 49 999 permutations des profils de deuxième saison au sein du poste dominant de première saison. Holm est appliqué séparément. Six gestes passent ce test de rang, dont l’assistance (p corrigée 0,0219), contre cinq en régression ajustée. Les questions statistiques diffèrent.
- Les intervalles de prévision utilisent 10 000 tirages de joueurs à pertes fixées. Le modèle de contexte du chapitre 24 reste préajusté sur la première saison. Les calculs ne propagent pas son incertitude ni toutes les dépendances entre coéquipiers. Ces résultats exploratoires requièrent une saison indépendante avant calibration du moteur.

[81 relations et tests](../../server/chronologies/pls_variables.csv) · [Comparaison détaillée, gains positifs pour une erreur réduite](../../server/chronologies/pls_comparaison.csv) · [Script](../../server/chronologies/pls.py) · [Tests](../../server/chronologies/test_pls.py)

```sh
cd server/chronologies
OPENBLAS_NUM_THREADS=1 python3 pls.py dossier_XML initiative_joueurs.csv resultats
python3 carte_pls.py resultats/pls_variables.csv > resultats/pls.svg
python3 -B -m unittest discover
```

[Suite — 18 variables de contexte avant le geste](49_CONTEXTE_ENRICHI.md)
