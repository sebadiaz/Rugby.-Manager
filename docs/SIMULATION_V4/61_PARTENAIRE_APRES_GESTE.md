# Un partenaire reçoit-il moins le ballon après une erreur ?

Aucune des douze comparaisons ne met en évidence de changement fiable après correction de Holm. Pour les agents, conserver les habitudes des duos comme piste de travail. Ces données ne justifient pas de réduire automatiquement la probabilité de servir un joueur après une erreur, ni de la renforcer après une course réussie.

## Les deux premières minutes

Sur les 8 145 passes retenues en 2018–19 au [chapitre 60](60_MEMOIRE_PASSES.md), on cherche les partenaires ayant récemment joué le ballon dans une autre séquence ou possession. Les écarts ci-dessous sont exprimés en points de pourcentage après soustraction des probabilités prévues, avec intervalles individuels à 95 %.

| Dernier geste du partenaire | Passeur | Réceptions probables / occasions exposées | Écart ajusté [IC 95 %] | p brute | p Holm |
|---|---|---:|---:|---:|---:|
| Erreur en course | Tous | 21 / 382 | −2,59 [−5,43 à +0,25] | 0,073 | 0,804 |
| Erreur en course | 9 | 10 / 185 | −2,87 [−7,16 à +1,42] | 0,187 | 1 |
| Passe incomplète | Tous | 36 / 271 | −1,92 [−6,07 à +2,23] | 0,362 | 1 |
| Passe incomplète | 9 | 19 / 140 | −1,99 [−8,40 à +4,42] | 0,540 | 1 |
| Ligne d’avantage dépassée | Tous | 138 / 1 938 | +1,42 [−0,02 à +2,85] | 0,053 | 0,637 |
| Ligne d’avantage dépassée | 9 | 68 / 1 026 | +1,61 [−0,30 à +3,52] | 0,098 | 0,879 |

Exemple de calcul pour les erreurs en course, tous passeurs confondus. On observe 21 réceptions contre 27,24 prévues sur 382 occasions, soit −1,63 point. Après les autres courses, on observe 392 réceptions contre 336,57 prévues sur 5 795 occasions, soit +0,96 point. La différence vaut −2,59 points. Une partie de l’écart vient donc de la sous-estimation des réceptions dans le groupe de comparaison.

## De 121 à 300 secondes

Tous passeurs confondus, les écarts ajustés sont de −0,51 point après une erreur en course, +1,43 point après une passe incomplète et −0,21 point après une ligne d’avantage dépassée. Les trois p-values corrigées valent 1. Pour le 9, ils sont respectivement de +0,07, +3,99 et +0,07 points (p corrigées de 1, 0,866 et 1). Les deux fenêtres n’incluent pas les mêmes occasions. Elles ne permettent pas d’estimer une durée de perte de confiance.

## Définition des occasions

- Une occasion correspond à un partenaire potentiel du passeur sur une passe admissible. Plusieurs candidats peuvent être comptés pour une seule passe. Un même geste peut précéder plusieurs passes. Les effectifs ne représentent donc pas des nombres d’erreurs distinctes.
- On retient pour chaque candidat son dernier geste enregistré parmi course, passe ou pied dans la même équipe et la première période, avant la passe étudiée dans le flux. Son horloge doit être strictement antérieure et son numéro de possession ou de séquence différent. Un pied ou une passe non classée interrompt le suivi. L’analyse du [chapitre 43](43_CONFIANCE.md) exigeait que le 9 ait lui-même servi le partenaire auparavant. Ici tout passeur peut avoir été à l’origine du geste.
- Pour les courses, le résultat 119 est comparé aux autres résultats. Le code seul ne précise pas qu’il s’agit d’un en-avant. Pour les passes, on compare le type 174 au type 169. Pour la ligne d’avantage, on compare le qualificatif 109 aux codes 110 et 111. Le groupe 9 est inclus dans tous les passeurs.
- La destination probable est déduite de l’action suivante et la disponibilité des titulaires reste approximative. La position hors ballon, la responsabilité d’une passe incomplète et les consignes restent inconnues.

## Calcul et limites

On reprend le modèle de transfert du chapitre 60, avec référence ajustée sur les 128 matchs admissibles de la première saison, puis historique des duos mis à jour à chaque nouvelle date. Pour chaque candidat, on soustrait la probabilité prévue à l’indicateur de réception. On compare les résidus moyens des deux groupes. Le CSV utilise le suffixe 1 pour le geste étudié et 0 pour sa référence.

Les erreurs types regroupent les contributions au contraste par match avec correction G/(G−1) pour G matchs et référence t à G−1 degrés de liberté. Les prédictions sont traitées comme fixes. Holm couvre trois gestes, deux groupes de passeurs et deux fenêtres. Les joueurs se répètent entre matchs, les habitudes peuvent déjà absorber certains changements et la seconde saison a servi à des analyses antérieures. L’étude reste exploratoire.

Depuis server/chronologies avec les XML SuperScout, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 python -B partenaire_apres_geste.py /chemin/vers/Data /tmp/partenaire_apres_geste.csv
```

[Douze comparaisons et effectifs](../../server/chronologies/partenaire_apres_geste.csv) · [Calcul](../../server/chronologies/partenaire_apres_geste.py)

Suite — [Rôles dans les réseaux de passes](62_CENTRALITES.md).
