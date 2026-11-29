# 21 — Évaluer ses options au lieu d'empiler des déclencheurs

> **Statut : conception (29 novembre 2026), rien de codé.** Écrite après le retrait de G78 (crochet) et G80 (défense
> glissée), que le propriétaire a jugés scriptés : « Arrête de bidouiller, ça revient à tout scripter. »

## 1. Le problème

Une règle « si un seul défenseur est entre 1,5 et 7 m, isolé à 5 m, alors crocheter » ne lit pas le numéro. Elle reste
pourtant un **script**, car c'est le développeur qui écrit QUAND le joueur fait le geste. Empiler ces règles revient à
écrire un arbre de décision, ce que CLAUDE.md interdit (« un arbre if/else ne satisfait PAS cette exigence »).

Sont concernés :
- `lireCrochet` et `DRIFT_OUT` : retirés ;
- encore en place : `lireDrop` (portée, angle, fin de match), le choix de la pénalité jouée vite (comptes de défenseurs),
  `lirePetitPied`, `lirePassePied`, `lireChistera`.

Ce sont des lectures avec des seuils et des bonus écrits à la main ; elles sont à reprendre avec le mécanisme ci-dessous.

## 2. Le principe

Chaque joueur dispose d'**un seul** mécanisme pour toutes ses décisions de geste ou de placement :

1. **Options :** les gestes qu'il MAÎTRISE (catalogue ouvert, doc 15) et les placements possibles. La liste ne contient
   aucune condition de situation.
2. **Projection :** pour chaque option, le joueur projette ce qu'il PERÇOIT sur un court horizon (0,5 à 2 s). Il utilise
   les positions et vitesses vues, avec sa propre erreur de lecture, et un modèle simple des réactions adverses : chaque
   défenseur vu va vers le point qu'il peut atteindre.
3. **Estimation :** il en tire, avec SES caractéristiques, une chance de réussite et une conséquence.
   - Chance de réussite : la même formule que celle du moteur, mais lue avec ses croyances et non avec la vérité.
   - Conséquence : terrain gagné, ballon conservé ou perdu, points, essai encaissé.
4. **Choix :** il prend l'option de meilleure valeur attendue, déformée par sa personnalité (goût du risque, égoïsme,
   sang-froid, doc 16).

Le moteur reste seul juge du résultat. Le crochet, la percussion, la glisse défensive ou le drop ne sont alors plus
écrits nulle part : ils gagnent quand la projection les donne meilleurs.

## 3. Ce qui reste permis

- Des **données de joueur** (caractéristiques, gestes maîtrisés, personnalité) et des **consignes** d'équipe pondérées
  (plan de jeu).
- Des **valeurs** générales communes à tous : la valeur d'un mètre, d'une possession ou de trois points selon le score
  et le temps. Ce sont des hypothèses à calibrer, jamais des seuils de situation.
- Les **lois**, appliquées par le moteur.

## 4. Première tâche (G83) : preuve sur un scénario, sans toucher au match

- **Module pur** `engine/ai/projection.js`. À partir des croyances d'un joueur, il projette les joueurs vus sur un
  horizon donné et estime, pour une course dans une direction donnée, la distance gagnée avant le premier contact et la
  chance de passer ce contact (lue avec `echappeAuContact` et les caractéristiques perçues).
- **Scènes d'essai :**
  - un défenseur seul face à un porteur agile : la course décalée l'emporte ;
  - le même défenseur face à un porteur lourd et lent : la course droite au contact l'emporte ;
  - deux défenseurs serrés : la passe l'emporte.

  Ces résultats doivent sortir du calcul, sans aucune règle qui les nomme.
- **Critère :** le module ne contient aucun seuil de situation. Seuls y figurent l'horizon, le pas de temps et des
  valeurs générales.
- **Ensuite seulement :** brancher le module sur `lirePorteur` derrière une option de configuration, mesurer sur
  30 graines, puis remplacer une à une les lectures à seuils.
