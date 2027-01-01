# Le même défenseur revient-il quand le jeu se déplace autant ?

Oui, dans les situations comparables des deux saisons. Pour un même défenseur, le retour au duel principal suivant est plus fréquent après un manqué. La distance entre les lieux des duels et le délai qui les sépare ne suffisent pas à expliquer cet écart. La position réelle du joueur après le premier contact reste inconnue.

## Comparaison principale

On reprend les 23 983 fenêtres du [chapitre 57](57_RETOUR_DEFENSE.md). Chaque paire associe un plaquage manqué à un complet du même joueur la même saison. Dans les deux cas, on exige le même statut de continuité de la séquence et de la possession. Les distances entre duels doivent différer de 5 m au maximum et les délais de 3 s au maximum. Deux déplacements de 18 et 21 m peuvent ainsi être appariés.

| Saison | Paires | Joueurs | Après complet | Après manqué | Écart en points [IC 95 %] | p brute | p Holm |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2017–18 | 704 | 291 | 2,59 % | 6,03 % | +3,44 [0,93 à 5,96] | 0,00747 | 0,02241 |
| 2018–19 | 542 | 247 | 2,91 % | 8,20 % | +5,30 [2,22 à 8,37] | 0,00081 | 0,00543 |

L’appariement conserve 704 des 1 398 manqués en première saison et 542 des 1 096 en seconde. Les écarts absolus moyens entre les deux situations appariées sont respectivement de 1,65 m et 0,88 s puis 1,56 m et 0,94 s. Les taux concernent uniquement cette sélection. Chaque défenseur a le même poids.

## Sensibilité aux critères

| Écarts maximums entre situations | Écart 2017–18 | p Holm | Écart 2018–19 | p Holm |
|---|---:|---:|---:|---:|
| 2 m et 2 s | +4,70 points | 0,0143 | +6,12 points | 0,0054 |
| 10 m et 5 s | +3,42 points | 0,0152 | +5,36 points | 0,0015 |
| 5 m et 3 s dans le même match | +5,13 points | 0,0431 | +7,76 points | 0,0224 |

Dans le même match, il reste 257 puis 207 paires. Chaque variante change la population retenue. La taille des écarts entre variantes ne mesure donc pas l’effet du seuil.

## Lecture pour la simulation

Pour les duels espacés de 15 secondes au plus en 2018–19, les fréquences brutes de retour sont les suivantes. Il s’agit ici de distances entre les lieux des deux duels, avant appariement.

| Distance | Après complet | Après manqué |
|---|---:|---:|
| Moins de 5 m | 50/1 215 (4,12 %) | 10/79 (12,66 %) |
| De 5 à moins de 15 m | 118/3 684 (3,20 %) | 26/309 (8,41 %) |
| Au moins 15 m | 37/2 111 (1,75 %) | 20/267 (7,49 %) |

Pour tester les agents, enregistrer au premier contact l’état du défenseur, puis son temps au sol, sa trajectoire et sa distance au porteur au moment où il reprend la course. Comparer ensuite les fréquences simulées à ces observations avec les mêmes filtres. La distance finale et le délai futur servent à l’évaluation hors ligne et doivent rester invisibles à l’agent lors de sa décision. Un retour rapide pourrait venir du fait que le défenseur reste debout. Aucune mesure directe de motivation ne figure dans ces données.

## Méthode et limites

La distance euclidienne relie les coordonnées des deux courses associées aux duels, dans le même repère offensif puisque la défense et la période restent identiques. Le délai relie la fin du premier duel au début du suivant. La réapparition comme premier plaqueur principal est la cible. Les assistances restent exclues.

L’algorithme maximise le nombre de paires sans remise, puis minimise la somme des écarts absolus divisés par leurs seuils. Il ignore la cible pour choisir les paires. Le test t bilatéral porte sur les différences moyennes par joueur. Les intervalles sont individuels et la correction de Holm porte sur les huit comparaisons. Les fenêtres peuvent se recouvrir, les joueurs partagent des matchs et les saisons ont déjà été explorées. Les distances et délais peuvent eux-mêmes dépendre du premier plaquage. Ces associations ne permettent pas d’isoler une cause psychologique.

Depuis server/chronologies avec les XML SuperScout, exécuter la commande suivante.

```sh
python -B distance_defense.py /chemin/vers/Data /tmp/d58
```

[Comparaisons](../../server/chronologies/distance_defense.csv) · [Fréquences par zone](../../server/chronologies/distance_zones.csv) · [Calcul](../../server/chronologies/distance_defense.py)

Suite — [Stabilité individuelle des retours entre saisons](59_STABILITE_RETOUR.md).
