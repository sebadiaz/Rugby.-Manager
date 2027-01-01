# Les mêmes défenseurs reviennent-ils davantage après un échec d’une saison à l’autre ?

Le [chapitre 58](58_DISTANCE_DEFENSE.md) montre un surcroît moyen de réintervention après un plaquage manqué. Les joueurs qui présentent le plus grand écart une saison ne se retrouvent pas systématiquement en tête la suivante. Pour le moteur, utiliser la fréquence moyenne comme contrôle des simulations et laisser la réintervention dépendre de la situation. Les résultats disponibles ne justifient pas de note permanente de réaction à l’échec.

## Classement des défenseurs

Pour chaque paire du chapitre 58, on soustrait l’indicateur de retour après un plaquage complet de celui après un manqué. Le retour signifie que le même joueur est le premier plaqueur principal au duel admissible suivant. La moyenne des différences donne un score par joueur et par saison. On compare les rangs de ces scores pour les PLID communs.

| Tolérances | Minimum de paires par saison | Joueurs | ρ de Spearman | IC 95 % | p brute |
|---|---:|---:|---:|---:|---:|
| 5 m et 3 s | 1 | 138 | −0,039 | [−0,224 à 0,155] | 0,649 |
| 5 m et 3 s | 2 | 55 | −0,158 | [−0,390 à 0,096] | 0,253 |
| 2 m et 2 s | 1 | 100 | −0,035 | [−0,206 à 0,146] | 0,744 |
| 2 m et 2 s | 2 | 36 | −0,068 | [−0,410 à 0,306] | 0,703 |
| 10 m et 5 s | 1 | 162 | −0,044 | [−0,221 à 0,140] | 0,574 |
| 10 m et 5 s | 2 | 77 | −0,101 | [−0,320 à 0,136] | 0,382 |

Parmi les 138 joueurs de la comparaison principale, 37 ont un score différent de zéro en 2017–18, 35 en 2018–19 et seulement 13 dans les deux saisons. Une différence nulle peut venir de deux absences de retour, de deux retours ou de différences qui se compensent. Tous les joueurs admissibles restent dans le calcul, y compris les ex æquo.

Les intervalles proviennent de 5 000 rééchantillonnages des joueurs appariés avec recalcul des rangs. Les p-values bilatérales utilisent 20 000 permutations de la seconde saison. Les six p-values corrigées de Holm valent 1. Les joueurs partagent des matchs et les paires restent fixes. La rareté des retours et le petit nombre de paires limitent la capacité à repérer une tendance stable. Les résultats ne prouvent pas une inversion des comportements.

## Vérification sur les fenêtres avant appariement

Le modèle logistique mixte apprend sur les 12 816 fenêtres de 2017–18. Il inclut le poste, le club, le résultat initial, la continuité de la possession, le délai, la distance et l’indicateur de délai de 15 s au plus. Les termes continus sont log(1 + distance en mètres) et log(délai en secondes). On inclut leur produit et les interactions du manqué avec chacun de ces termes et avec la continuité.

La référence comporte une constante aléatoire par joueur. Le second modèle ajoute une pente individuelle indépendante pour le manqué. Les effets fixes hors constante suivent la pénalisation du chapitre 56. On intègre les effets aléatoires par quadrature de Gauss-Hermite à 9 points par dimension. Un contrôle à 13 points avec des écarts types initiaux de 0,5 et 0,9 retrouve une pente d’écart type inférieur à 0,00001.

| Test sur les joueurs déjà vus en 2017–18 | Joueurs | Retours / fenêtres | Perte de référence | Avec pente |
|---|---:|---:|---:|---:|
| Après manqué | 265 | 60 / 856 | 0,23487 | 0,23487 |
| Toutes les issues initiales retenues | 351 | 407 / 8 929 | 0,16265 | 0,16265 |

Chaque joueur pèse autant dans la perte logarithmique. Quand la dispersion estimée de la pente est inférieure à 0,00001, le calcul reprend la prévision de référence. Les différences sont alors nulles et le test apparié est indéfini. Les deux cellules restent vides et ces comparaisons comptent pour 1 dans la correction de Holm des huit tests.

Les distances et délais entre duels sont connus après coup. Ce modèle sert à analyser les séquences observées. Ces variables futures doivent rester hors des entrées de décision de l’agent. Les saisons déjà explorées et la sélection de fenêtres complètes limitent la généralisation.

## Reproduction

Depuis server/chronologies avec les XML SuperScout, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 python -B stabilite_retour.py /chemin/vers/Data /tmp/d59
```

[Corrélations](../../server/chronologies/stabilite_retour.csv) · [Modèles mixtes](../../server/chronologies/prevision_retour.csv) · [Calcul](../../server/chronologies/stabilite_retour.py)

Suite — [Historique des partenaires de passe](60_MEMOIRE_PASSES.md).
