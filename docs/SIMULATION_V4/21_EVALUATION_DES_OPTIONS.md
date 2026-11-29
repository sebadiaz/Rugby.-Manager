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
- La **physique et les formules du moteur** (vitesse de course, vol du ballon, duel au contact), lues avec les
  caractéristiques des joueurs concernés.
- **Aucune valeur supposée ou forfaitaire** (décision du propriétaire, 29 novembre 2026 : « je ne veux rien de
  scripté, ce sont les caractéristiques des joueurs qui font la différence »). Pas de défenseur « moyen supposé », pas
  de « 8 m après un plaquage cassé », pas de « valeur d'une possession ». Ce que vaut une option se PROJETTE.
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
- **Critère :** le module ne contient ni seuil de situation ni valeur supposée. Seuls y figurent le pas de temps de
  la projection, la physique et les formules du moteur, et les caractéristiques des joueurs.
- **Ensuite seulement :** brancher le module sur `lirePorteur` derrière une option de configuration, mesurer sur
  30 graines, puis remplacer une à une les lectures à seuils.

## 5. G83 fait : ce que montre la preuve

- **Module :** `engine/ai/projection.js`. Ce module est pur : il ne garde aucun état, ne tire aucun hasard, et rien ne
  l'appelle encore.
- **Révision du 29 novembre 2026 :** les valeurs supposées de la première version ont été retirées à la demande du
  propriétaire. Elles concernaient un défenseur supposé courir à 65 et plaquer à 60, le gain de « 8 m après un plaquage
  cassé », la « valeur d'une possession » et la gêne de poursuite de « 0,3 ».
- **Ce qui vient des joueurs :**
  - **Vitesses :** ma vitesse et celle de chaque défenseur VU, convertie par la physique du moteur. La perception
    transmet désormais les qualités des joueurs vus : vitesse, plaquage, agilité, équilibre, masse et lecture du jeu.
  - **Duel au contact :** la formule du moteur, avec MES appuis et mon équilibre contre SON plaquage.
  - **Horizon :** de 1 à 3 s selon MA lecture du jeu.
  - **Receveur d'une passe :** ses propres qualités.
- **Projection d'une course :**
  - toutes les directions de −60° à +60°, tous les 10°, sont examinées, de la même façon pour tous ;
  - chaque défenseur vu me poursuit à sa vitesse ;
  - au contact (1,5 m, distance du moteur), si je casse le plaquage, la course CONTINUE d'être projetée sans le
    défenseur battu. Aucun forfait.
- **Options écartées :**
  - une course qui sort en touche et une passe que je vois interceptable ne sont pas des options ;
  - une passe vers l'avant n'est jamais proposée (loi 11).
- **Valeur d'une passe :** la meilleure course du receveur après le vol du ballon (physique du moteur), moins le
  terrain rendu en reculant.
- **Interception :** c'est la règle du moteur. Un défenseur placé dans le couloir de la passe (1,2 m + 0,12 m par
  mètre de passe) peut l'intercepter, mais aucune passe de moins de 3 m ne l'est.
- **Hypothèses restantes, à calibrer :**
  - **Horizon :** il va de 1 à 3 s selon la lecture du jeu ; cette conversion est une hypothèse. Sans lecture du jeu
    connue, l'horizon est de 1 s, et non une valeur moyenne.
  - **Joueur sans qualités connues :** il est cru du niveau du porteur. Ce cas ne se produit pas en match, puisque tout
    joueur vu transmet ses qualités.
  - **Masse :** elle est perçue mais pas utilisée, car le moteur ne l'emploie que pour le plaquage dominant (ballon
    reculé), pas pour la réussite du plaquage. À projeter avec le ruck qui suit.
- **Scènes :** les trois choix attendus sortent du calcul :
  - porteur rapide et agile face à un défenseur seul : course décalée ;
  - porteur lourd et lent : course droite au contact ;
  - défenseurs serrés : passe.
- **Test :** `node server/test-v4-projection.js`, 12 tests. Il vérifie aussi que le code ne lit aucun numéro, ne
  nomme aucune situation et ne contient aucune valeur supposée.
- **Limites :**
  - le soutien et le ruck qui suit ne sont pas projetés ;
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
- **Mesure à refaire :** les chiffres ci-dessus datent de la première version, celle qui avait des valeurs supposées.
- **Prochaine tâche (G85) :** projeter aussi les coups de pied.
  - Le vol et le point de chute se calculent avec la portée et la précision du BOTTEUR.
  - Qui arrive le premier au ballon se calcule avec les vitesses des joueurs vus, à la manière d'une passe.
  - Il n'y aura aucune valeur forfaitaire de possession.
  - On remplace ainsi les lectures à seuils de dégagement, de petit coup de pied, de passe au pied et de drop.
