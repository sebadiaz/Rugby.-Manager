# 45 — Les profils individuels se retrouvent-ils la saison suivante ?

**Conserver un profil continu par geste.** Pour les 131 joueurs de la cohorte principale, le profil de 2017–18 ressemble davantage au profil 2018–19 du même joueur qu’à celui d’un autre joueur de son poste dans 72,2 % des comparaisons pondérées. Le hasard donne 50 %. Attribuer une catégorie permanente au joueur ferait perdre une partie de cette information.

## Comment lire les 72,2 %

Pour chaque joueur, comparer sa distance à lui-même d’une saison à l’autre à sa distance à chacun des autres joueurs de son poste en deuxième saison. Donner un demi-point aux égalités puis le même poids à chaque joueur. Le poste de référence est celui qui représente le plus de courses admissibles en première saison. Ce score ne mesure pas la capacité à retrouver un nom parmi 131.

| Minimum d’occasions par geste et saison | Joueurs comparables | Distance standardisée | Distance sur les rangs |
|---|---:|---:|---:|
| 10 | 210 | 67,5 % | 70,6 % |
| 20 | 131 | 72,2 % | 76,4 % |
| 30 | 82 sur 84 | 76,1 % | 78,2 % |

Pour chaque ligne, aucun des 5 000 mélanges des identités de deuxième saison au sein des postes n’atteint le résultat observé. Les effectifs varient avec le seuil. Deux joueurs du dernier groupe n’ont aucun autre joueur de leur poste dans cette sélection. Les habitudes du club, les coéquipiers et le volume de jeu peuvent aussi persister.

## Ce qui se répète

Corrélation des rangs entre saisons sur les mêmes 131 joueurs, après correction du contexte du geste.

| Indicateur | ρ | Indicateur | ρ |
|---|---:|---|---:|
| Passe après contact | 0,476 | Couverture | 0,298 |
| Pick and go | 0,469 | Assistance au plaquage | 0,245 |
| Ligne d’avantage dépassée | 0,440 | Erreur en course | 0,189 |
| Course de soutien | 0,375 | Passe incomplète | 0,159 |
| Plaquage dominant | 0,158 | | |

Aucun des 72 liens entre gestes différents ne dépasse le seuil simultané de 5 % pour la cohorte principale. Une fréquence élevée de passes après contact ne permet donc pas ici d’attribuer automatiquement une autre aptitude au joueur. Les corrélations décrivent des rangs et ne mesurent pas la réussite d’une action future.

### Dimensions et groupes

Les trois premières composantes principales expliquent ensemble 45,0 % de la variance de première saison. En gardant les coefficients fixes, leurs corrélations de rang entre saisons valent 0,378, 0,158 et 0,445. La troisième associe surtout gain de ligne, soutien et passe après contact. Elle pourrait servir à décrire la progression avec ballon. Sa composition ne suffit pas à établir un trait psychologique.

Avec trois groupes ajustés sur la première saison, 54,2 % gardent la même catégorie. L’indice de Rand ajusté vaut 0,083, supérieur à la plupart des permutations par poste mais faible en valeur absolue. Pour deux, quatre et cinq groupes, il vaut 0,049, 0,026 et 0,015. Aucun découpage ne justifie d’enfermer un joueur dans un style.

### Deux mesures de pression

Sur les **mêmes 93 joueurs**, ajouter les contrastes de première course en retard au score et après deux phases sans gain du [chapitre 44](44_INITIATIVE.md) ramène le score de proximité de 73,1 % à 70,6 %. Sur les rangs, il passe de 78,1 % à 74,8 %. Ces mesures restent disponibles comme observations de situation. La différence ne constitue pas un test de leur utilité dans tous les modèles.

## Méthode et reproduction

- Les neuf résidus du [chapitre 25](25_FACTEURS_ET_BAYES.md) utilisent les modèles de contexte de première saison et la somme des écarts divisée par la racine de l’information. Les deux variables de pression sont des contrastes estimés séparément par saison. Les analyses de proximité sont descriptives sur les joueurs communs aux deux saisons.
- Distance euclidienne au carré après centrage et réduction sur 2017–18. Variante par rangs calculés séparément dans chaque saison. ACP et centres des groupes K-means estimés sur 2017–18 puis appliqués sans réajustement. Les composantes sont des résumés mathématiques. Le signe des coefficients est conventionnel.
- Permutations des lignes entières par poste. Pour les liens croisés, comparer chaque corrélation absolue au maximum hors diagonale de chaque permutation. Correction limitée à chaque cohorte. Les essais de seuils et de nombres de groupes restent exploratoires. Une troisième saison est nécessaire pour valider la généralisation.
- Aucun changement des agents. Pour le jeu, suivre séparément la fréquence des choix, la réussite et le nombre d’occasions. Les 14 indicateurs du chapitre 24 ne sont pas tous comparables entre postes. Les choix spécifiques aux 9 et aux botteurs restent hors de cette cohorte.

[Distances](../../server/chronologies/croises_distances.csv) · [Liens](../../server/chronologies/croises_liens.csv) · [Axes](../../server/chronologies/croises_axes.csv) · [Groupes](../../server/chronologies/croises_groupes.csv) · [Calcul](../../server/chronologies/profils_croises.py) · [Tests](../../server/chronologies/test_profils_croises.py)

```sh
cd server/chronologies
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python3 profils_croises.py dossier_XML initiative_joueurs.csv resultats
python3 -B -m unittest discover
```

[Suite — Fiches individuelles et intervalles par saison](46_FICHES.md)
