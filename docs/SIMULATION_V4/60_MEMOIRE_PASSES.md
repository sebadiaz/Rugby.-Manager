# Les passes précédentes aident-elles à prévoir le prochain partenaire ?

Sur 8 145 passes de 2018–19, ajouter les trois variables de mémoire au modèle entraîné sur 128 matchs réduit la perte logarithmique de 0,31 % à poids égal par match. Le gain est modeste et se retrouve à poids égal par passeur. L’historique actualisé est la piste à approfondir pour les agents. Les données ne permettent pas de mesurer la confiance personnelle.

## Comparaison avec la référence complète

| Pondération | Sans mémoire | Avec mémoire | Différence [IC 95 %] | p brute | p Holm |
|---|---:|---:|---:|---:|---:|
| 112 matchs | 2,13831 | 2,13166 | −0,00665 [−0,01064 à −0,00265] | 0,00131 | 0,00917 |
| 384 passeurs | 2,20805 | 2,20282 | −0,00522 [−0,00774 à −0,00271] | 0,000052 | 0,000523 |

Une différence négative indique une meilleure prévision. L’ajout conjoint des trois variables est évalué ici. Les tests qui isolent chacune d’elles utilisent la référence intermédiaire entraînée sur les 64 premiers matchs admissibles.

## Que faut-il garder en mémoire ?

| Ajout à la référence intermédiaire et aux autres variables | Différence par match | p brute | p Holm |
|---|---:|---:|---:|
| Historique du duo mis à jour entre matchs | −0,01158 | 0,000000314 | 0,00000408 |
| Historique du duo figé à la fin de la première saison | −0,00210 | 0,163 | 0,980 |
| Même destinataire récent | −0,00009 | 0,636 | 1 |
| Retour au dernier passeur récent | +0,00008 | 0,569 | 1 |

La référence intermédiaire enrichie (2,16611) reste moins précise que la référence complète seule (2,13831). Les deux variantes historiques sont comparées à une base commune sans historique. Le tableau ne teste pas directement leur différence.

Dans la simulation, tester un ajustement limité et orienté de A vers B parmi les partenaires disponibles. Recalculer l’historique après les rencontres, en tenant compte des occasions et du rôle attendu. Mesurer aussi la diversité des destinataires pour éviter qu’un choix initial se renforce mécaniquement. Aucun bonus automatique de réciprocité ou de confiance permanente ne se justifie ici.

## Définition des variables

On reprend les [passes du chapitre 33](33_RESEAU.md). Le destinataire probable est le prochain acteur du même camp dans les cinq secondes, au sein de la même phase. Les 14 autres titulaires sont les candidats pendant la partie admissible de la première période. Ils ne sont pas forcément démarqués. Les données ne décrivent ni les appels ni toutes les courses de soutien.

- Historique du duo orienté dans le même club. Pour chaque passe de A où B figure parmi les candidats, on ajoute au numérateur l’indicateur de réception probable par B moins la probabilité prévue pour B. Le dénominateur vaut 4 plus la somme des p(1 − p) correspondants. Cette régularisation ramène les petits historiques vers zéro. Seules les dates strictement antérieures sont utilisées.
- Répétition. B est le dernier destinataire probable de A dans les 60 secondes précédentes.
- Réciprocité. B est le dernier passeur probable vers A dans les 60 secondes précédentes. Une transmission dont la réception est horodatée à la seconde du geste courant est exclue. Les deux indicatrices utilisent uniquement les liens déjà confirmés dans le même match.

Sur 3 576 passes avec un partenaire précédemment servi, le même destinataire revient 616 fois (17,2 %). Sur 1 294 passes avec un passeur précédent identifié, le ballon lui revient 76 fois (5,9 %). Ces deux sous-ensembles peuvent se recouper.

## Protocole

Parmi les 242 rencontres, 240 ont des passes admissibles. Les 64 premières de 2017–18 (4 651 passes) servent au modèle de contexte et d’identités du chapitre 33. Les 64 suivantes (4 679 passes) servent à ajuster les trois coefficients par régression logistique multinomiale pénalisée, avec les logarithmes des probabilités du premier modèle comme base fixe. On évite ainsi de calculer les écarts des duos sur les passes qui ont ajusté la référence. Un premier essai sans cette séparation avait inversé le signe du coefficient historique. Il a été écarté pour ce biais.

En 2018–19, les coefficients restent fixes. L’historique évolue après chaque journée sauf pour la variante figée à la fin de 2017–18. Chaque retrait d’une variable entraîne un nouvel ajustement des autres coefficients sur les 64 matchs de calibration. Le contrôle supplémentaire réentraîne la référence sur les 128 rencontres de 2017–18. Le transfert applique les trois coefficients précédents à cette référence, en repartant avec des compteurs de duos vides au début de 2018–19.

Tests t appariés sur les pertes logarithmiques moyennes par match ou par passeur. Correction de Holm sur les 14 contrastes, intervalles individuels à 95 %. Les comparaisons sont exploratoires. Les clubs reviennent entre matchs, les historiques se cumulent et les contrôles supplémentaires ont été décidés après lecture des premiers résultats. Un historique peut compenser des choix tactiques mal représentés dans le modèle de référence.

## Reproduction

Depuis server/chronologies avec les XML SuperScout, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 python -B memoire_passes.py /chemin/vers/Data /tmp/d60
```

[Tests et coefficients](../../server/chronologies/memoire_passes.csv) · [Fréquences](../../server/chronologies/memoire_frequences.csv) · [Calcul](../../server/chronologies/memoire_passes.py)

Suite — [Distribution après le geste du partenaire](61_PARTENAIRE_APRES_GESTE.md).
