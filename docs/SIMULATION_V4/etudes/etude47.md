# Rugby Manager 0.47 — Qui sera encore parmi les meilleurs à 25 ans ?

**Décision pour le jeu.** Conserver les évaluations annuelles, leur précision estimée, les minutes effectivement jouées et la progression. Afficher une projection révisable. Comparer les possibilités de jeu avant une promotion. Les résultats portent sur 50 000 joueurs fictifs suivis de 18 à 33 ans, sans sortie de carrière.

## Le classement à 18 ans

Dans le parcours réserve, 2 202 des 5 000 meilleurs à 18 ans restent dans les 5 000 premiers à 25 ans. Parmi les 5 000 meilleurs à 25 ans, 73 étaient sous la médiane à 18 ans. La corrélation des rangs de Spearman vaut 0,689. Ces classements utilisent les capacités simulées avant erreur du recruteur.

## Ce que voit le recruteur

Une régression linéaire ajustée sur les 35 000 premiers joueurs prédit la note à 25 ans. Le test porte sur 15 000 autres joueurs du même générateur. Chaque méthode retient 1 500 candidats. Le tableau compte les futurs membres du premier décile identifiés, sur 1 500. Le bruit est l’écart type de l’erreur annuelle indépendante en points.

| Bruit | Dernière note à 21 ans | Moyenne 18–21 | Moyenne et pente | Quatre notes séparées |
|---|---:|---:|---:|---:|
| 0 | 1 115 | 901 | 1 206 | 1 207 |
| 1,5 | 1 000 | 856 | 1 034 | 1 034 |
| 3 | 776 | 813 | 889 | 889 |
| 6 | 530 | 675 | 686 | 681 |

Au bruit de 3, la pente complète la moyenne avec un gain net de 76 joueurs. Par rapport à la seule note à 21 ans, le modèle moyenne et pente ajoute 188 futurs membres du premier décile et en perd 75. Il en manque encore 611. L’erreur absolue moyenne sur la note à 25 ans passe de 2,58 à 2,31 points. La pente est estimée en points par an. Ce test n’évalue pas un recruteur qui resterait systématiquement trop optimiste pour certains joueurs.

## Parcours comparés

Chaque joueur est rejoué avec les mêmes tirages de disponibilité, de concurrence et d’encadrement. Les notes sur 100 sont mesurées au début de la saison indiquée. Les offres de minutes par saison concernent les trois saisons de 18 à 20 ans, avant indisponibilité.

| Variante | Niveau à 25 ans | Tactique à 25 ans | Niveau à 33 ans |
|---|---:|---:|---:|
| Banc pro, 400 min | 70,36 | 68,77 | 75,70 |
| Rotation pro, 900 min | 71,97 | 71,27 | 76,82 |
| Réserve, 1 400 min | 72,72 | 72,43 | 77,34 |
| Titulaire pro, 1 400 min | 73,49 | 73,62 | 77,86 |
| Réserve avec mentor | 73,61 | 74,46 | 77,94 |
| Réserve et changements de staff | 72,34 | 71,94 | 76,96 |
| Réserve et absence prolongée | 70,78 | 70,16 | 75,85 |
| Même absence avec mentor | 71,61 | 72,08 | 76,43 |

Dans le scénario central, le premier volume professionnel testé qui rejoint ou dépasse la réserve à 25 ans est 1 200 minutes. En faisant varier le rendement d’une minute en réserve de 60 à 80 puis 100 % du rendement professionnel, ces repères deviennent 900, 1 200 et 1 400 minutes. Le pas est de 100 minutes. L’ordre dépend directement du rendement supposé. Les mêmes repères apparaissent en fixant l’offre à 1 300 minutes après 21 ans.

Une indisponibilité de 75 % de la saison à 20 ans abaisse la confiance moyenne de 7,45 points à 21 ans, 3,46 à 25 ans et 1,24 à 33 ans. Les changements de staff à 20, 23 et 26 ans ne modélisent qu’un coût d’adaptation. Un meilleur entraîneur pourrait compenser ce coût. Le mentor ajoute des occasions d’apprentissage et renforce la confiance selon l’affinité. Son effet favorable est introduit dans les équations.

## Hypothèses et limites

Le niveau agrège 40 % de tactique, 35 % de technique et 25 % de physique. Les aptitudes initiales partagent une composante commune. La maturité physique intervient entre 18 et 23 ans. La vitesse d’apprentissage, l’adaptabilité et l’affinité avec le mentor sont constantes. La confiance évolue. La progression dépend de la marge jusqu’à 100, de l’âge, de la disponibilité et de l’exposition au jeu. À partir de 21 ans, le niveau acquis influence les minutes proposées. La concurrence est une variation individuelle des opportunités, sans gestion des places d’un effectif complet.

Les coefficients, la baisse physique et les probabilités d’absence sont hypothétiques. Il n’y a ni effet du poste, ni retraite, ni influence de la charge sur les absences. La personnalité profonde ne change pas encore. Le modèle sert à tester les mécanismes du jeu. Les résultats ne sont pas des taux de carrière observés.

## Confrontation au terrain

Une [étude anglaise sur 3 127 joueurs](https://pubmed.ncbi.nlm.nih.gov/39912716/) distingue l’identification précoce et la conversion parmi les joueurs ayant obtenu un contrat senior. Une [étude australienne sur les parcours juniors](https://opus.lib.uts.edu.au/bitstream/10453/20434/2/02Whole.pdf#page=107) décrit la continuité des sélections entre catégories. Les sélections influencent les possibilités de jouer. Pour valider ces hypothèses, suivre aussi les jeunes non retenus, les minutes par niveau, les évaluations successives, les changements de staff et les périodes d’absence. Réserver des générations et des clubs entiers pour tester les projections.

## Reproduction

Exécuter dans le dossier décompressé avec Python 3, NumPy et SciPy.

```sh
python3 carriere47.py
```

La grille contient les moyennes par âge et parcours. Les seuils comparent chaque offre pro à la réserve. Le fichier recrutement détaille le test sur les joueurs exclus de l’ajustement. Les contrôles vérifient l’identité des conditions initiales et la cohérence des gains et pertes dans le classement.
