# 44 — Qui porte le premier ballon quand le jeu se bloque ?

Le 10 est un peu plus souvent le premier porteur après deux phases sans gain sur les deux saisons. Les différences individuelles de réaction se répètent peu. Ces observations ne justifient pas de bonus permanent de leadership pour les agents.

## Part des premières courses après ruck

| Maillot | 2017–18, au moins un gain | 2017–18, deux sans gain | 2018–19, au moins un gain | 2018–19, deux sans gain |
|---|---:|---:|---:|---:|
| 8 | 9,78 % | 8,07 % | 8,27 % | 10,31 % |
| 9 | 3,86 % | 3,31 % | 2,74 % | 3,15 % |
| 10 | 6,16 % | 7,49 % | 6,02 % | 6,99 % |
| Toutes les courses étudiées | 2 126 | 694 | 1 862 | 572 |

En 2018–19, le 10 porte 40 des 572 premiers ballons après deux phases sans gain. La différence d’environ un point est descriptive. Le sens de l’écart s’inverse pour le 8 et le 9 entre saisons. En cas de retard au score, la part du 9 passe de 2,22 % à 3,33 % en 2018–19 contre 3,03 % à 3,10 % en 2017–18.

## Exemples individuels

Don Armand porte 10 fois sur 102 après deux phases sans gain contre 17 sur 308 avec au moins une avancée en 2017–18. La saison suivante, les chiffres sont 6 sur 53 contre 8 sur 199. Pour Jonathan Ross, ils passent de 3 sur 37 contre 19 sur 123 à 9 sur 33 contre 14 sur 131. Ces exemples illustrent la variabilité des petits effectifs. Les données ne précisent ni qui appelle le ballon ni les options de passe.

## Comparaison entre saisons

| Contexte | Joueurs comparables | Corrélation des rangs ajustés | Variation relative de l’erreur de Brier en ajoutant la réaction individuelle |
|---|---:|---:|---:|
| Équipe menée contre égalité ou avance | 200 | −0,033 | +0,034 % |
| Deux phases sans gain contre au moins une avancée | 121 | −0,126 | +0,100 % |

La prédiction du premier porteur se dégrade légèrement dans les deux cas. Pour le blocage, le Brier passe de 0,929969 à 0,930899. L’intervalle à 95 % de la hausse absolue par match est [0,000448 à 0,001425]. Pour le retard, cet intervalle inclut zéro.

- Corpus des 240 matchs dont les scores finaux sont vérifiés au [chapitre 41](41_DECISIONS_NEUF.md). Première période uniquement, avant 40 minutes et la première limite détectée pour chaque équipe selon les minutes des titulaires, le banc et les codes 21, 41, 42. Quinze titulaires présumés présents. Leur disponibilité réelle reste inconnue.
- Première course identifiée après ruck gagné, avec ou sans passes intermédiaires. Les phases où le pied précède la course sont exclues. Pour le blocage, deux phases consécutives entre rucks gagnés de la même possession sont nécessaires. Chacune doit avoir gagné zéro mètre ou moins pour qualifier le blocage. Cette sélection recoupe l’analyse du score.
- Modèle logistique multinomial sur les quinze titulaires. La référence inclut identité, maillot, club, adversaire, domicile, terrain, rang de phase, tranche de dix minutes, autre contexte et réaction du poste et du poste dans le club. La variante ajoute une interaction joueur × contexte. Ajustement sur 2017–18, test sur 5 485 sorties dont 2 014 en retard et, pour le blocage, sur 2 434 sorties dont 572 exposées. Intervalles par 10 000 rééchantillonnages de matchs ou de clubs à modèles fixes. Le CSV exprime le gain comme une réduction de l’erreur.
- Diagnostic distinct des prévisions. Ajuster séparément la référence dans chaque saison. Pour chaque joueur, comparer sa part observée moins sa part attendue entre les deux situations. Calculer la corrélation de Spearman pour ceux qui comptent au moins vingt occasions dans chaque situation à chaque saison. Les colonnes 2017 et 2018 désignent les années de début de saison. Les listes se recoupent.

Pour les replays, suivre séparément le joueur qui propose une solution, celui qui choisit le destinataire et celui qui porte effectivement. Seul le dernier rôle est mesuré ici.

[Résultats](../../server/chronologies/initiative.csv) · [Joueurs](../../server/chronologies/initiative_joueurs.csv) · [Postes](../../server/chronologies/initiative_postes.csv) · [Calcul](../../server/chronologies/initiative.py) · [Tests](../../server/chronologies/test_initiative.py)

```sh
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/initiative.py dossier_XML resultats
(cd server/chronologies && python3 -B -m unittest discover)
```

[Suite — Les profils individuels se retrouvent-ils la saison suivante ?](45_PROFILS_CROISES.md)
