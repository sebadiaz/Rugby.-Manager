# Rugby Manager • 1.29 • Que faire quand le deuxième défenseur est masqué ?

Une menace locale peut justifier une réaction immédiate du porteur. Pour modifier durablement sa lecture de la ligne, le 9 a besoin d’indices concordants. Deux règles issues de [1.28](etude128.md) sont comparées sur une nouvelle graine (12903), sans modifier les seuils.

- **Trois phases** prend la moyenne des minima corrigés. Si le voisin est masqué, elle utilise le défenseur visible seul.
- **Deux voisins** exige au moins deux phases sur trois où les deux défenseurs sont visibles. Sur ces phases, elle calcule la moyenne corrigée de chacun puis prend la plus faible. Sinon elle s’abstient.

## Validation synthétique sur 10 000 paires par condition

| Condition | Fausses alertes, trois phases | Fausses alertes, deux voisins | Détection, trois phases | Détection, deux voisins |
|---|---:|---:|---:|---:|
| Ordinaire | 5,42 % | 5,50 % | 71,53 % | 71,26 % |
| Un seul défenseur accélère chez les négatifs | 17,06 % | 13,20 % | 71,53 % | 71,26 % |
| Voisin masqué sur 70 % des phases en moyenne | 15,76 % | 1,42 % | 83,25 % | 14,26 % |
| Montée faible, +0,45 unité | 5,42 % | 5,50 % | 21,66 % | 22,09 % |

**Le faible taux de fausses alertes sous visibilité réduite a un coût.** La seconde règle s’abstient dans 78,22 % des situations. Les pourcentages du tableau incluent les abstentions comme absence d’alerte. Sur les 2 178 paires où elle se prononce, elle détecte 1 426 montées (65,47 %) et produit 142 fausses alertes (6,52 %). Une abstention ne permet pas de conclure que la ligne reste passive.

## Proposition pour le joueur autonome

1. Conserver séparément le danger immédiat posé par le défenseur proche et les indices d’une montée coordonnée. Un joueur isolé peut couper une passe même si ses partenaires restent en retrait.
2. En cas de masque, conserver l’état « inconnu » pour la ligne. N’en déduire ni que le large est libre, ni que le 10 est condamné. Réévaluer les receveurs réellement visibles.
3. Pour chaque décision du 9, enregistrer les adversaires perçus, les temps de fermeture estimés, le nombre de vues communes, les options disponibles et la décision finale. La consigne adverse reste réservée à l’évaluation hors match.
4. Tester sur les mêmes scènes le coût des interceptions, des passes abandonnées et des occasions manquées. Les études 128–129 évaluent des alertes. Elles ne démontrent pas de gain de victoire ni de bénéfice de jeu.

Le voisin est masqué indépendamment à chaque phase. Les rôles restent stables. Des écrans persistants, changements de vis-à-vis et feintes collectives sont à tester. Une nouvelle graine vérifie la reproductibilité statistique dans ce générateur, sans remplacer la validation vidéo.

## Reproduction

Dans [server/etudes/tempo](../../../server/etudes/tempo), avec Python 3.10 ou supérieur sans paquet externe, lancer

```sh
python3 retours.py
python3 pression_ligne.py
python3 validation.py
python3 -m unittest -v
```

[Validation](../../../server/etudes/tempo/validation.csv) · [Tests](../../../server/etudes/tempo/test_lecture.py)
