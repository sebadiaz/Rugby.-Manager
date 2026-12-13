# Références événementielles pour les 30 agents

[Corpus, convertisseur et conventions](../../server/chronologies/LIRE-MOI.txt) · [Mesures par rencontre](../../server/chronologies/Rugby-242-matchs.csv) · [Index vidéo](../../server/chronologies/Rugby-balises-video.csv)

## Reproduire la comparaison

Depuis la racine, avec Node et Python 3 sans dépendances supplémentaires

```sh
node server/test-chronologies.js
node server/chronologies/reperes.js
node server/chronologies/comparer.js 10 1 > matchs.jsonl
python3 server/chronologies/chronologie.py match.xml > actions.csv
python3 server/chronologies/agreger.py dossier_XML nouveau.csv
```

Le banc fait jouer les 30 agents GOAP au pas de 0,1 s jusqu’au sifflet. Chaque ligne JSON contient graine, score, compteurs des deux équipes et temps effectif. La sortie d’erreur présente moyennes simulées et quartiles calculés par interpolation linéaire. La feuille de match du Club compare les totaux des deux camps aux médianes réelles. Un compteur absent pour un camp exclut la comparaison. Les matchs courts ne sont pas extrapolés.

## Corpus anglais

[Archive SuperScout](https://github.com/jlondal/pyrugga/tree/716af4ee92eb899cce0e0a92a0ece86457a7e750/jupyter/tuts/Data) · [Dictionnaire](https://github.com/jlondal/pyrugga/blob/ca7ecdb/pyrugga/lookup.py)

242 identifiants distincts du 1er septembre 2017 au 14 avril 2019. Les 434 081 lignes comprennent aussi des récapitulatifs et des contributions simultanées. Les quartiles décrivent une compétition et une époque. Aucun agent ne lit ces chiffres pour choisir une action.

| Événement | Total | Médiane par match |
|---|---:|---:|
| Passes codées | 78 293 | 316 |
| Courses | 63 151 | 256,5 |
| Plaquages codés | 87 668 | 360 |
| Plaquages manqués | 10 663 | 44 |
| Rucks | 47 290 | 196 |
| Pied | 13 385 | 54 |
| Turnovers | 6 662 | 27 |
| Lancers | 6 104 | 25 |
| Mêlées | 3 934 | 16 |
| Mauls | 2 395 | 10 |
| Pénalités concédées | 4 939 | 21 |
| Essais | 1 399 | 6 |

Les codes 2 et 12 peuvent se recouvrir. Ne pas comparer toutes les passes aux seules passes réussies. Les 47 290 rucks ont deux bornes identiques. Aucune durée exploitable dans ce lot.

Après un ruck, première action admissible de la même équipe dans le même SetNum, period et sequence_id, en ordre source (autres codes ignorés) : 35 730 passes, 5 015 courses, 4 015 coups de pied, 234 rucks, 2 296 indéterminés. Pour identifier un départ du 9, vérifier porteur, poste et phase sur le XML. Une course seule ne le démontre pas.

## Observation internationale et contre-factuels

[Afrique du Sud 31–29 Nouvelle-Zélande, 2 octobre 2021](https://github.com/jlondal/pyrugga/blob/master/jupyter/tuts/2961_RSAFvNEWZ_advanced_superscout.xml). Ce match distinct comporte 2 378 lignes, 139 rucks dont 12 de durée nulle. Médiane brute de 3 s. Les nombres pour 0, 1, 2, 3, 4, 5, 6, 7 et 8 s ou plus sont respectivement 12, 11, 37, 31, 19, 8, 6, 5 et 10.

| Temps match | Fait codé | Variante à tester dans le moteur |
|---|---|---|
| 00:01–00:06 | Envoi Pollard, réception Ioane, échec de Nkosi | Décaler le premier poursuivant et observer la couverture |
| 00:07–00:10 | Nche et Etzebeth au contact, ruck, contributions successives dont Savea et Moody | Retarder le soutien et vérifier la possibilité réelle de contester |
| 00:11–00:15 | Passe Weber, réception Retallick, contact puis ruck | Avancer un défenseur dans le couloir et observer la replanification du 9 |
| 00:20–00:24 | Box kick de Weber, réception Vermeulen | Déplacer les chasseurs et relever les décisions de poursuite et le hors-jeu |

Les variantes sont des hypothèses. Aucun appel entre joueurs n’est établi. Pour chaque expérience conserver la graine et les perceptions individuelles, le choix, la réussite technique et la décision arbitrale. Comparer les distributions par zone, numéro, phase, score et pression. Distinguer une information absente d’un zéro. Aucun scénario ne doit imposer un but à un coéquipier.

## Vidéos et autres sources

- [CodeProcessor](https://github.com/CodeProcessor/rugby-events-dataset) fournit 38 CSV partiels. 886 rucks, 721 touches, 533 mêlées, 151 coups de pied et cinq lignes atypiques. Les 75 intervalles écartés du calcul restent identifiables par -1. Les horloges vidéo incluent les arrêts. Vérifier les images et les ralentis avant mesure. [Exemple à 33 min 57](https://www.youtube.com/watch?v=-jjiBDD1spU&t=2037s).
- [Détection vidéo](https://github.com/CodeProcessor/sports-events-detection) pour proposer des segments à confirmer manuellement. Tester séparément les faux positifs et les événements oubliés.
- [Rugby Sequences](https://github.com/rorybunker/rugby-sequences) contient 490 lignes ordonnées sans chronomètre. Comparer les motifs de phases après traduction des codes.
- [Rugby Data](https://github.com/transientlunatic/Rugby-Data) et [RugbyPass](https://www.rugbypass.com/live/england-vs-ireland/?g=936541) complètent les faits de score et de remplacement selon couverture.
- [CEA R7](https://kalisteo.cea.fr/wp-content/uploads/2022/04/README_R7.html) propose sur demande trois séquences de 40 s à 50 images/s. Le suivi à VII sert à étudier les trajectoires. Les choix tactiques à XV nécessitent une validation distincte.

Poursuivre les essais par paires de situations : mêlée stable ou tournée avec départ du 8, touche courte ou fond avec maul, passe sous pression ou en-avant, perte au contact ou soutien à temps, pénaltouche réussie ou manquée, transition sur turnover, franchissement et couverture, sortie de camp et poursuite. Les CSV agrégés ne permettent pas de reconstituer ces séquences à eux seuls.

## Mesure GOAP

Moteur `3ebfb57`, configuration GOAP standard, 80 minutes jusqu’au sifflet, pas de 0,1 s. Chaque ligne est un match simulé. Les passes sont les passes réussies du moteur.

| Graine | Score | Essais | Passes | Rucks | Mêlées | Touches | Pied | Pénalités |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 31–34 | 6 | 251 | 203 | 14 | 34 | 50 | 27 |
| 2 | 12–17 | 3 | 258 | 214 | 23 | 37 | 41 | 23 |
| 3 | 24–28 | 6 | 264 | 216 | 18 | 40 | 44 | 21 |
| 4 | 8–18 | 3 | 310 | 219 | 21 | 40 | 42 | 17 |
| 5 | 5–13 | 2 | 289 | 249 | 23 | 39 | 31 | 24 |
| 6 | 15–26 | 5 | 295 | 210 | 22 | 40 | 39 | 17 |
| 7 | 32–29 | 8 | 217 | 228 | 17 | 32 | 25 | 25 |
| 8 | 36–11 | 5 | 259 | 210 | 15 | 42 | 48 | 25 |
| 9 | 36–32 | 9 | 272 | 205 | 13 | 43 | 52 | 22 |
| 10 | 20–23 | 3 | 225 | 204 | 16 | 37 | 41 | 24 |
| Moyenne | 45 pts | 5 | 264 | 215,8 | 18,2 | 38,4 | 41,3 | 22,5 |

La médiane simulée de 39,5 touches dépasse le troisième quartile réel (28). Écart à étudier en priorité. Les médianes de courses (247,5), rucks (212), mêlées (17,5), mauls (10) et essais (5) restent dans les intervalles interquartiles réels. Les pénalités (23,5) dépassent légèrement le troisième quartile (23). Dix matchs ne suffisent pas à valider le moteur.
