# Rugby Manager 0.29 — Quand faut-il réviser une passe ?

**Proposition.** Séparer la lecture du premier pas du 13, la disponibilité de l’information sur le 15 et la capacité du porteur à modifier sa décision. Utiliser la mémoire quand le 15 échappe au regard. Garder la priorité aux informations présentes et vérifier régulièrement si l’adversaire a changé de consigne.

## Un résultat qui dépend de la défense

Pour 100 situations, le rendement est le nombre de brèches moins les passes perdues. Il ne tient compte ni du terrain gagné ni de la valeur d’une possession. Dans le tableau suivant, le 15 est extérieur. Le porteur interprète correctement le 13 avec une probabilité de 95 % et réexamine son choix dans 90 % des occasions. Sous forte perturbation, sa probabilité de voir le 15 passe de 90 % à 45 %.

| Mémoire | Calme | Perturbation modérée (70 % de visibilité) | Forte (45 %) |
|---|---:|---:|---:|
| Aucune | 19,09 | 17,25 | 15,14 |
| Mise à jour lente | 19,36 | 18,03 | 15,97 |
| Mise à jour rapide | 19,37 | 18,25 | 16,70 |
| Trois observations concordantes | 19,46 | 18,34 | 16,86 |

Quand la visibilité baisse fortement, la règle des trois observations apporte 1,716 point au porteur qui revoit souvent sa décision. Elle n’apporte que 0,474 point si la révision se fait dans 25 % des occasions. La différence de 1,242 point illustre une interaction prévue par le code, où consulter la mémoire exige de réexaminer son choix.

## Le coût d’une habitude devenue obsolète

Le 13 suit les épaules ou protège systématiquement le côté opposé au 15. Il change de consigne à mi-série sans prévenir l’attaquant. Chaque ligne présente les cinq premières occasions après le changement puis les vingt suivantes. Le joueur reste dans le cas de forte perturbation décrit ci-dessus.

| Nouvelle consigne du 13 | Mémoire | Cinq premières | Vingt suivantes |
|---|---|---:|---:|
| Répartition fixe | Aucune | 3,10 | 2,72 |
| Répartition fixe | Lente | 3,74 | 6,38 |
| Répartition fixe | Rapide | 6,50 | 8,21 |
| Répartition fixe | Trois observations | 4,82 | 7,97 |
| Suivre les épaules | Aucune | 27,20 | 27,24 |
| Suivre les épaules | Lente | 22,56 | 24,76 |
| Suivre les épaules | Rapide | 23,76 | 25,45 |
| Suivre les épaules | Trois observations | 23,94 | 26,46 |

Le souvenir de la répartition fixe retarde la reprise des passes utiles. La règle des trois observations efface son hypothèse à la première contradiction vérifiée. Le porteur peut néanmoins attendre plusieurs actions avant d’en observer une.

## Ce qui résiste aux contrôles

- Avec le 15 intérieur, le gain de la règle des trois observations face à l’absence de mémoire passe de 1,716 à 0,415 point en forte perturbation. Les deux positions sont asymétriques, car les couloirs sont à 0 et 9 m et le 13 à 5 m.
- Avec le 15 extérieur, si une passe perdue coûte deux brèches, la mémoire rapide atteint 15,400 contre 15,337 pour trois observations. L’écart est trop mince pour retenir une règle universelle.
- Pour les profils sans sensibilité programmée, le changement de pression laisse toutes les sorties identiques. Les résultats des deux positions ont été reproduits après regroupement du code dans un exécutable unique.

## Protocole reproductible

Le programme reprend le duel 0.28. Pour chaque position du 15 et chaque réglage, il rejoue les mêmes 1 000 séries de 50 scènes dans les deux ordres de défense. Les séries commencent avec une mémoire neutre. Ce sont des confrontations fictives, sans équivalence avec la durée d’un match. Les 50 000 scènes de départ sont réutilisées. Il n’y a pas de test statistique sur des joueurs réels.

L’attaque commence par envisager une passe si le 13 semble fermer la course. Quand il révise son choix et voit le 15, le porteur ne passe que vers le côté opposé au 15. S’il révise sans voir le 15, il annule la passe lorsque sa mémoire suggère une répartition fixe. Après la scène, le premier pas du 13 est supposé vérifiable sans erreur si le 15 était visible. Cette hypothèse avantage la mémoire et mérite un test avec des observations imparfaites.

Les mémoires lente et rapide démarrent à 0,5 et se rapprochent de 10 % ou 50 % de l’écart vers 1 quand le 13 part du côté opposé au 15, vers 0 sinon. Au-delà de 0,7, l’attaquant privilégie la course s’il manque la couverture dans son champ visuel. La troisième règle retient trois observations vérifiées consécutives du côté opposé. Une occasion non observée ne modifie aucune mémoire.

Lecture du 13 à 70 ou 95 %, révision à 25 ou 90 %, visibilité au calme de 90 %, avec baisse supposée de 0, 20 ou 45 points sous pression. La réussite technique des passes reste à 95 %. Le 15 a 150 ms de retard et 300 ms supplémentaires sur passe. Les capacités physiques, la distribution des feintes et les tirages sont communs. Cette étude ne modélise ni la fatigue, ni l’âge, ni une personnalité clinique.

## Appuis et limites

[DeCouto et coll.](https://pubmed.ncbi.nlm.nih.gov/38234241/) ont observé des décisions plus lentes et moins précises pour les menaces périphériques dans une tâche de basket à quatre contre quatre. Dans cette expérience, la pression affectait peu la décision et le regard. [Wilson et coll.](https://pubmed.ncbi.nlm.nih.gov/20384011/) ont observé une attention accrue au gardien sous anxiété lors de penalties au football. Ces tâches distinctes motivent un scénario sans effet et des scénarios de sensibilité. Elles ne fournissent pas de paramètres de rugby à XV.

Prochaine validation utile sur vidéo : masquer la fin de l’action, recueillir séparément le côté perçu du 13, la position estimée du 15 et le choix final. Mesurer si les décisions se révisent après une information contradictoire. Réserver des adversaires inconnus pour le test.

## Fichiers et exécution

Les fichiers bilan29.csv et interieur29.csv donnent les effectifs par bloc. Ordre 0 commence par les épaules, ordre 1 par la répartition fixe. Blocs 0 et 1 avant le changement, 2 et 3 après. Les blocs pairs portent sur les cinq premières occasions. Les colonnes de mémoire utilisent 0, 10, 50 et 3. Les deux fichiers comparaison regroupent les rendements et les coûts alternatifs.

```sh
g++ -std=c++17 -O2 -Wall -Wextra -Werror profils29.cpp -o test29
./test29 7 > bilan29.csv
./test29 3 > interieur29.csv
python3 analyse29.py
python3 analyse29.py --interieur
```
