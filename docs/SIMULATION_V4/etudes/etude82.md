# Rugby Manager • 0.82 — Que mesure la note du porteur ?

Sur 146 joueurs, la note obtenue à partir de huit indicateurs classe presque exactement les joueurs comme le seul écart de mètres par course aux attentes du modèle de contexte (ρ de Spearman = 0,9995). La réduire à six indicateurs donne une mesure plus distincte et plus stable entre saisons. Son apport pour prévoir les mètres futurs reste incertain.

## Trois comparaisons

| Mesure | Stabilité des rangs entre saisons | Corrélation avec les mètres ajustés de la saison suivante |
|---|---:|---:|
| Mètres ajustés | 0,362 | 0,362 |
| Facteur à huit indicateurs | 0,366 | 0,366 |
| Facteur à six indicateurs | 0,480 | 0,390 |

La stabilité du facteur à six indicateurs a un intervalle bootstrap à 95 % de 0,344 à 0,597. Son avantage de stabilité par rapport aux mètres seuls est de 0,117 avec un intervalle de 0,012 à 0,226. Chaque score est alors comparé à lui-même la saison suivante. À cible identique, les mètres futurs, l’avantage tombe à 0,028 avec un intervalle de −0,050 à +0,112. Le centrage des scores par poste donne une stabilité de 0,496 pour le facteur à six indicateurs.

## Hypothèse de mesure

[Export du projet](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/percussion_joueurs.csv) repris de 0.81. Les 146 joueurs ont des observations complètes sur les deux saisons pour un même identifiant et poste. Le seuil de 20 courses admissibles par axe et par saison favorise les joueurs suivis régulièrement. Les variables sont des écarts aux attentes du modèle de contexte.

Une analyse factorielle confirmatoire explorant deux structures compare une dimension commune à deux dimensions corrélées. La première regroupe mètres, courses d’au moins dix mètres, mètres sur courses avec plaqueur identifié, courses sans gain et code inefficace. La seconde regroupe code dominant, plaquage principal manqué et défenseurs multiples. Ces codes décrivent les actions. Leur signification dépend aussi du comportement adverse.

Estimation gaussienne sur corrélations avec facteurs de variance unitaire, résidus indépendants et charges bornées à ±0,995. Les matrices de corrélation sont calculées séparément par saison. Les scores de régression appliquent les poids de 2017–2018 aux indicateurs standardisés dans chacune des saisons. Les rangs sont relatifs au groupe. Le script réestime aussi les charges en 2018–2019 à titre diagnostique.

| Huit indicateurs | Résidu moyen quadratique sous racine entre corrélations, saison initiale | Même calcul la saison suivante, modèle initial figé |
|---|---:|---:|
| Un facteur | 0,136 | 0,132 |
| Deux facteurs | 0,085 | 0,171 |

Pour le deuxième facteur, la charge du plaquage manqué passe de 0,820 à 0,225 lors du réajustement. Dans les deux modèles à huit indicateurs, la charge des mètres atteint la borne supérieure. Des mesures issues des mêmes courses peuvent partager des erreurs. Cette structure ne justifie pas deux aptitudes permanentes.

## Variante à six indicateurs

On retire les courses d’au moins dix mètres et les mètres avec plaqueur identifié, qui réutilisent la distance parcourue. Pour reproduire la note exploratoire, appliquer aux variables standardisées les poids du modèle 6v_1f_1 dans charges82.csv.

| Indicateur | Poids arrondi |
|---|---:|
| Mètres ajustés | +0,410 |
| Courses sans gain | −0,397 |
| Code inefficace | −0,066 |
| Code dominant | +0,144 |
| Plaquage principal manqué | +0,099 |
| Défenseurs multiples | +0,083 |

Les poids ne sont ni des pourcentages ni des effets causaux. La variante a été choisie en examinant les données. Les intervalles reposent sur 5 000 rééchantillonnages appariés des joueurs à poids fixes. Ils ignorent la sélection de la variante, les incertitudes de calibration et la dépendance entre partenaires. Les valeurs p de bilan82.csv testent une corrélation de rang nulle.

## Conséquence pour le recrutement et le coaching

Afficher la note comme résumé du jeu ballon en main, avec les indicateurs détaillés. Éviter de la cumuler avec les mètres pour calculer le potentiel. Une troisième saison indépendante permettrait de contrôler sa stabilité.

Pour étudier la relation entraîneur-joueur, enregistrer séparément les décisions sur des scènes inédites avant entraînement, juste après et à distance. Comparer les mêmes situations sous plusieurs niveaux de pression, en alternant l’ordre. Distinguer exactitude du choix, confiance annoncée avant le choix et réussite technique. Pour isoler le rôle du coach, répartir plusieurs joueurs entre méthodes et plusieurs entraîneurs par méthode. Aucune mesure individuelle de personnalité ou de pression vécue dans ces fichiers ne permet de tester ces interactions par SEM ou PLS-SEM.

## Reproduction

Lancer `python3 mesure82.py` avec NumPy, pandas et SciPy. bilan82.csv contient les corrélations, charges82.csv les coefficients, scores82.csv les scores individuels. Dans 8v_2f_1, le dernier chiffre repère la première dimension du modèle à deux facteurs sur huit indicateurs. controles82.txt conserve les comparaisons appariées.
