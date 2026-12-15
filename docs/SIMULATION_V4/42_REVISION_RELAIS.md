# 42 — Le 9 change-t-il de relais après une phase sans gain ?

Dans les 112 matchs de test, lorsque le même 9 enchaîne deux passes complètes à deux sorties de ruck consécutives, le partenaire change dans 2 904 cas sur 3 240 après stagnation ou recul (89,6 %), contre 2 313 sur 2 523 après progression (91,7 %). Après ajustement, l’écart est de +0,02 point [−1,05 à +1,06]. Ces données ne justifient aucune règle automatique de changement après une phase sans gain.

## Lorsque le premier relais est le 10 et que la phase ne gagne aucun mètre

| Suite de la seconde passe | Autre joueur (469) | Même joueur (286) | Écart ajusté en points, IC à 95 % |
|---|---:|---:|---:|
| Pied avant le ruck suivant ou la rupture | 12 (2,6 %) | 46 (16,1 %) | −10,39 [−14,19 à −6,65] |
| Ruck gagné ou essai | 401 (85,5 %) | 195 (68,2 %) | +12,70 [+6,74 à +18,55] |
| Gain de 3 m au ruck gagné ou essai | 103 (22,0 %) | 82 (28,7 %) | −1,91 [−9,16 à +5,24] |
| Ruck gagné ou essai, hors phases au pied | 401/457 (87,7 %) | 195/240 (81,3 %) | +4,72 [−1,05 à +10,44] |

Un coup de pied peut viser le territoire. Le suivi s’arrête au pied, même si le ballon est ensuite récupéré. Le dernier calcul sélectionne sur une action ultérieure et sert uniquement à comprendre les différences de continuité. Le botteur peut être un autre joueur de la phase.

Après un premier relais par le 8 sans gain, seuls 3 retours vers le même joueur sont observés sur 283. On relève 108 passages du 8 au 10 via le 9, dont 19 phases au pied. Dans l’autre sens, on observe 39 passages du 10 au 8 via le 9, dont 37 rucks gagnés ou essais. Ces effectifs ne permettent pas de prescrire un enchaînement. Les [transitions par poste](../../server/chronologies/revision_transitions.csv) incluent un cas où deux joueurs distincts sont codés au poste 10.

## Protocole et réutilisation

- Les [scores reconstruits](41_DECISIONS_NEUF.md) limitent le corpus à 240 rencontres. Les 7 463 paires de 2017–18 servent à estimer les modèles et les 5 763 de 2018–19 concernent 40 demis de mêlée. Une séquence longue peut produire plusieurs paires.
- Le premier geste après chaque ruck gagné doit être une passe complète du même PLID au poste 9. On infère le partenaire à partir de la course, passe ou frappe immédiatement suivante dans la même phase et le même camp. Le gain initial est la différence longitudinale entre les rucks. Les options non servies, les consignes, les intentions et les départs du 9 échappent à cette comparaison.
- Chaque régression logistique utilise le 9, le poste du premier partenaire, les équipes, le domicile, la position du second ruck, le temps, le score, le rang de phase et le nombre de passes avant la première course, plafonné à deux. Pour les issues, ajouter le gain initial borné à ±10 m et l’indicateur de non-progression. Les écarts ajustés comparent les résidus moyens des groupes, avec 10 000 rééchantillonnages de matchs à modèles fixes. Analyse exploratoire sans correction multiple. Les groupes peuvent différer par la disponibilité du soutien ou la pression défensive.
- Dans les [résultats](../../server/chronologies/revision_relais.csv), A et B désignent respectivement sans gain et avec gain pour le changement. Pour les autres lignes, ils comparent un autre partenaire au même joueur après une phase sans gain. Les écarts restent vides sous dix observations dans un groupe.
- Les [sept exemples](../../server/chronologies/revision_relais.json) donnent les identifiants des deux rucks, les joueurs au format PLID-poste et le temps du second ruck en MMSS. Ce sont les premiers cas disponibles par transition et issue. Pour tester les agents, masquer la suite au second ruck et comparer séparément partenaire, pied, progression et conservation. Les positions hors ballon restent à reconstruire.

[Calcul](../../server/chronologies/revision_relais.py) · [Tests](../../server/chronologies/test_revision_relais.py)

```sh
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/revision_relais.py dossier_XML resultats
(cd server/chronologies && python3 -B -m unittest discover)
```

[Suite — Le 9 revient-il vers un partenaire après une erreur ?](43_CONFIANCE.md)
