# Rugby Manager 0.25 — Comment une équipe perd-elle dix-huit points d’avance ?

**Décision pour le moteur.** Laisser les joueurs réagir aux erreurs qu’ils perçoivent. Ne pas déclencher de malus collectif à partir de la seule évolution du score. Les données disponibles permettent de compter des renversements, sans en établir la cause psychologique.

## Trois avances perdues

L’extrait [Rugby-Data](https://github.com/transientlunatic/Rugby-Data) de Super Rugby Pacific 2022 (objet a12ea42e423180e138fecd2d06d5811a9d811cea) fournit 69 matchs dont le score a été reconstitué, sur 78 disponibles dans les fichiers de travail. L’échantillon est incomplet. Les transformations sont regroupées avec les essais. Sur 659 actions de marque, une en prolongation est exclue. Les temps sont à la minute et peuvent différer d’une unité entre sources.

| Équipe en tête | Adversaire | Première avance ≥ 15 | Minute | Marge finale du leader |
|---|---|---:|---:|---:|
| Blues | Hurricanes | 18 | 68 | −1 |
| Moana Pasifika | Waratahs | 17 | 21 | −6 |
| Waratahs | Hurricanes | 15 | 36 | −4 |

Sur les 42 matchs où une équipe atteint au moins 15 points d’avance, 39 premiers leaders gagnent et trois perdent. Avec un seuil de 18, une défaite sur 32. Avec 20, aucune sur 23. Le risque dépend du temps restant. Ces fréquences descriptives ne donnent pas une probabilité de défaite à une minute donnée.

[Blues–Hurricanes, Rugby Australia](https://www.rugby.com.au/match-centre/205/2022/523026). Les Hurricanes passent de 14–32 à 33–32 grâce à trois essais dont deux transformés. Leur possession atteint 85 % dans les dix dernières minutes. Une analyse du placement et du volume de défense est nécessaire avant d’attribuer ce retour à la psychologie.

## L’ordre des marques est-il particulier ?

Le script permute 50 000 fois les actions de chaque match entre ses créneaux de marque, en conservant pour chacune l’équipe et les points. Les scores finaux restent identiques. Ce contrôle retire aussi les effets de renvoi, de possession, de fatigue et de stratégie. Il ne représente pas un match de rugby réaliste.

- Trois vainqueurs ont été menés d’au moins 15 points. Sous permutation, la moyenne atteint 3,34 et les quantiles 2,5 % et 97,5 % vont de 0 à 7. La fréquence simulée d’au moins trois cas est 66,45 %. Le dénominateur de ce test est l’ensemble des 69 rencontres.
- Sur 589 paires de marques consécutives dans un même match, 265 viennent de la même équipe (45,0 %), contre 303,87 en moyenne après permutation (51,6 %). Test exploratoire unilatéral vers les petites valeurs, p ≈ 0,00018, avec correction de Monte-Carlo de un au numérateur et au dénominateur. En retirant le match où les deux équipes marquent à la même minute, p ≈ 0,00016. Les marques alternent davantage que dans ce contrôle. Ce résultat ne mesure aucune contagion émotionnelle.

[Wergin et coll., 2025](https://pubmed.ncbi.nlm.nih.gov/40360146/) ont étudié la régulation des émotions lors d’effondrements et de récupérations à partir de vidéos et d’entretiens avec 22 sportifs de quatre équipes. Cette recherche qualitative menée dans d’autres sports motive l’expérience sans en calibrer les paramètres.

## Expérience C++ sur trois défenseurs

Chaque joueur suit sa propre tension de 0 à 1. Le défenseur central commence à 1 dans la condition de choc, sinon tous commencent à 0. Une erreur a pour probabilité 0,10 + 0,20 × tension. Après chaque phase, chacun conserve 55 % de sa tension, ajoute 0,25 en cas d’erreur personnelle et ajoute un coefficient de 0, 0,10 ou 0,20 multiplié par la proportion de voisins ayant fait erreur. Les ailiers du groupe ont un voisin et le centre deux. Le recadrage expérimental divise les tensions par deux après la deuxième phase. Il s’agit d’une hypothèse imposée, sans mesure d’efficacité du capitaine.

Chaque configuration rejoue les mêmes 100 000 séries de tirages sur huit phases. Une rupture désigne ici au moins une phase où deux défenseurs ou plus font erreur ensemble. Elle ne représente pas nécessairement un franchissement. Aucun score n’entre dans les calculs.

| Influence des voisins | Recadrage | Sans choc | Avec choc | Effet du choc en points |
|---|---|---:|---:|---:|
| Nulle | Non | 22,71 % | 29,51 % | +6,79 |
| Modérée | Non | 23,99 % | 31,38 % | +7,39 |
| Forte | Non | 25,30 % | 33,31 % | +8,02 |
| Forte | Oui | 24,57 % | 31,01 % | +6,44 |

Avec choc et sans recadrage, passer de zéro à forte influence porte le nombre moyen d’erreurs de 3,10 à 3,38. Pour distinguer cette hausse de la synchronisation, on associe ensuite les trois trajectoires à des séries différentes par 50 décalages circulaires. Chaque joueur conserve toutes ses erreurs et leur chronologie. La fréquence des séquences avec rupture atteint alors 33,89 %, contre 33,31 % pour les groupes d’origine. Ce test ne montre donc aucun excès de séquences avec erreur simultanée dans ce scénario. Il ne teste pas directement la propagation décalée d’une phase à l’autre.

## Test suivant dans le moteur

Rejouer les mêmes attaques avec un 12 qui monte trop tôt et mesurer à la phase suivante le déplacement du 13, le retard de couverture du 15 et la largeur du couloir exploitable. Conserver les trajectoires offensives, la fatigue et les tirages identiques entre variantes. Distinguer une mauvaise compensation tactique d’une réaction émotionnelle en désactivant chacune séparément. Le prototype actuel ne simule ni espace, ni possession, ni score.

## Reproduction

Python 3 avec NumPy et compilateur C++17. Le fichier marques25.csv reprend les actions disponibles. D et E identifient l’équipe à domicile et à l’extérieur. Le script régénère avances25.csv. Dans simulations25.csv, les deux colonnes de ruptures sont des effectifs sur 100 000, la dernière étant une moyenne sur les décalages. L’erreur standard quantifie uniquement le bruit de simulation sur la différence appariée.

```sh
python3 analyse25.py
g++ -O2 -Wall -Wextra -Werror -std=c++17 defense25.cpp -o test25
./test25 > simulations25.csv
```
