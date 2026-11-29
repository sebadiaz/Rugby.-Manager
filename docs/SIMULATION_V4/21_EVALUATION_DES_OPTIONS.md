# 21 — Évaluer ses options au lieu d'empiler des déclencheurs

> **Statut : conception (29 novembre 2026) ; G83 (module de projection) codé ; G84 branché derrière l'option `projection: true`, désactivée par défaut.** Écrite après le retrait de G78 (crochet) et G80 (défense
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

## 5. G83 fait : ce que montre la preuve

- **Module :** `engine/ai/projection.js`. Ce module est pur : il ne garde aucun état, ne tire aucun hasard, et rien ne
  l'appelle encore.
- **Physique de la projection :**
  - le porteur court dans cinq directions, les mêmes pour tous (−40°, −20°, 0°, 20°, 40°), à sa vitesse du moteur ;
  - chaque défenseur vu le poursuit ;
  - le contact a lieu à 1,5 m ;
  - quand le porteur change de direction, ses appuis (agilité) freinent la poursuite. C'est un modèle physique, pas une
    règle de situation.
- **Valeur d'une course :** le terrain pris, plus 8 m × la chance estimée de casser le plaquage (formule du moteur,
  plaqueur supposé moyen), moins une possession si la course finit en touche.
- **Valeur d'une passe :**
  - elle vaut moins une possession si un défenseur peut couper la trajectoire pendant le vol ;
  - sinon, c'est la meilleure course du receveur après le vol, moins le terrain perdu en reculant ;
  - une passe vers l'avant n'est jamais proposée (loi 11).
- **Scènes :** les trois choix attendus sortent du calcul :
  - porteur rapide et agile face à un défenseur seul : course décalée ;
  - porteur lourd et lent : course droite au contact ;
  - défenseurs serrés : passe.
- **Test :** `node server/test-v4-projection.js`, 8 tests. Il vérifie aussi que le code ne lit aucun numéro et ne
  nomme aucune situation.
- **Limites :**
  - les qualités d'un défenseur inconnu sont supposées moyennes ;
  - le receveur d'une passe est supposé moyen quand le passeur ne connaît pas ses qualités ;
  - le soutien et le ruck qui suit ne sont pas projetés ;
  - la gêne due aux appuis s'applique à tous les défenseurs, y compris ceux qui ne voient pas le changement de direction ;
  - le receveur d'une passe est pris à sa position au lâcher du ballon, pas à la réception.
- **Prochaine tâche (G84) :** brancher la projection dans `lirePorteur`, derrière l'option de configuration
  `projection: true`, à la place des lectures à seuils, puis mesurer sur 30 graines.

## 6. G84 : branchement derrière une option (désactivée par défaut)

- **Code :** `lirePorteurParProjection` (`open-play.js`), activée par l'option d'agent `projection: true`, par exemple
  `configGOAP({}, { agent: { projection: true } })`.
- **Partage des décisions :**
  - le porteur choisit entre ses courses et ses passes par la projection ;
  - les coups de pied et la chistera restent lus par l'ancienne lecture, faute d'être encore sur la même échelle de
    valeur ;
  - la direction de course choisie devient une demande latérale au moteur, bornée à ±3.
- **Mesure (30 graines de 20 min en mode agents, mêmes graines, ± erreur type) :**

  | Par match | Sans | Avec projection |
  |---|---|---|
  | Essais | 1,2 ± 0,2 | 2,1 ± 0,2 |
  | Points | 11,6 ± 1,0 | 16,9 ± 1,4 |
  | Franchissements | 6,6 ± 0,6 | 7,7 ± 0,6 |
  | Courses | 74,8 ± 2,1 | 83,8 ± 2,5 |
  | Rucks | 60,9 ± 2,0 | 71,6 ± 2,4 |
  | Plaquages | 83,6 ± 2,3 | 93,6 ± 2,7 |
  | Passes | 108,2 ± 3,9 | 74,5 ± 3,3 |
  | Coups de pied | 9,6 ± 0,6 | **1,1 ± 0,2** |

- **Bilan :** le jeu à la main devient nettement plus dangereux. Mais **les coups de pied disparaissent** : le porteur
  décide à chaque instant entre courir et passer, et le moteur n'a plus l'occasion de choisir un coup de pied.
  L'option ne peut donc pas devenir la valeur par défaut en l'état.
- **Prochaine tâche (G85) :** évaluer les coups de pied sur la même échelle (mètres attendus).
  - Terrain gagné au point de chute projeté, selon la portée et la précision du botteur.
  - Moins la valeur d'une possession rendue, pondérée par la chance de la récupérer (contestation, couverture adverse
    vue).
  - Plus, en fin de match, la valeur des points ou du temps.
  - On remplace ainsi les lectures à seuils de dégagement, de petit coup de pied, de passe au pied et de drop.
