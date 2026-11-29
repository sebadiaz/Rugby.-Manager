# 20 — Les centres (12 et 13)

> **Statut : spécification du propriétaire (29 novembre 2026), découpée en tâches RM4-G77 à G82 ; G77 codé.**
> Objectif : que les centres perforent la ligne de trois façons (puissance, appuis, technique de passe) selon CE QU'ILS
> SONT, défendent bien et lisent la défense glissée. Aucun comportement par numéro.

## 1. Ce que dit la spécification (résumé fidèle)

- **En attaque**, les centres perforent la ligne de trois façons :
  - par la **puissance** : casser un plaquage, ou fixer plusieurs défenseurs en reculant au contact ;
  - par l'**agilité** : des appuis qui empêchent le défenseur d'intervenir correctement ;
  - par la **technique** : combinaisons de passes, passe après le plaquage.
- **Le gabarit varie :**
  - les centres modernes sont souvent lourds (plus de 100 kg, gabarit de troisième ligne) ;
  - des centres légers perforent par la passe et la trajectoire de course (Sella, Boniface) ;
  - il existe des « centres de poche » (Codorniou, 1,69 m pour 69 kg).
- **En défense**, ce sont de bons plaqueurs de la ligne, avec l'ouvreur et les ailiers. Ils peuvent choisir une
  **défense glissée**, qui réduit l'espace latéral et aide leur ailier.
- **Premier centre :** souvent plus technique. Il passe beaucoup et peut jouer au pied (touche, coup de pied pour son
  ailier, dégagement). C'est un « deuxième ouvreur », le *second five-eighth* des Néo-Zélandais.
- **Second centre :** souvent plus rapide ou plus costaud. Il subit moins la pression du premier rideau et a plus
  d'espace pour lancer sa course.
- **Les deux postes ne sont pas interchangeables** pour tous les joueurs.

## 2. Comment cette demande s'accorde avec la règle permanente

- **Pas de profil imposé :** « 12 = passeur, 13 = perforateur » n'est jamais une règle du jeu. Un 12 joue en deuxième
  ouvreur parce que sa passe, sa vision et son jeu au pied sont bons. Un 13 perce parce que sa vitesse, ses appuis ou sa
  masse le lui permettent, et parce qu'il **voit** plus d'espace (moins de pression du premier rideau). Ce dernier point
  sort de la perception, pas d'une règle.
- **L'aptitude se calcule** (décision du 15 novembre) : un joueur est meilleur premier ou second centre selon le niveau
  de ses caractéristiques. Il n'existe ni note de poste ni poste interdit.
- **Le moteur tranche chaque duel** (plaquage, passe, coup de pied) selon les caractéristiques des deux joueurs.

## 3. Constat de départ (mesures existantes, GOAP, 10 matchs de 20 min, doc 19 § 3)

| N° | Courses | Défenseurs à 3 m au contact | Plaquages |
|---|---|---|---|
| 12 | 2,4 à 2,9 | 1,1 | 2,8 à 3,2 |
| 13 | 1,6 à 2,1 | 1,1 à 1,2 | 2,9 à 4,0 |

**Défaut du moteur :** la réussite d'un plaquage ne dépend que de `plaquage du défenseur − vitesse du porteur`, plus la
masse depuis la morphologie. Elle ignore les appuis et la puissance du porteur. Les caractéristiques `agilite`,
`equilibre`, `crochet` et `raffut` du doc 15 sont encore « à créer ». Un centre lourd et un centre agile ne perforent donc
pas différemment, et un centre de poche n'a aucun moyen propre de passer.

## 4. Tâches

| Tâche | Contenu | Statut |
|---|---|---|
| G77 | **Duel au contact :** la réussite du plaquage lit aussi l'agilité du porteur (appuis) et son équilibre (casser le plaquage) ; la puissance n'y entre qu'à travers l'équilibre (dérivé de la puissance pour un joueur de club) et la masse (déjà lue au plaquage dominant). Termes centrés sur la moyenne de la population : le taux moyen reste celui calibré. Caractéristiques `agilite` et `equilibre` créées (défaut du poste de formation pour un joueur généré, dérivées des attributs propres pour un joueur de club). | fait |
| G78 | **Façon de perforer** (crochet, percussion, passe après contact) : elle doit SORTIR de l'évaluation générale des options du porteur (doc 21), jamais d'un déclencheur « face à un défenseur isolé, crocheter ». Une première version à déclencheur a été codée puis **retirée le 29 novembre 2026 à la demande du propriétaire** (c'était du script). | à refaire (doc 21) |
| G79 | **Deuxième ouvreur :** le joueur au bon jeu au pied et à la bonne vision qui reçoit en premier relais envisage le pied (touche, coup de pied pour l'ailier) ; réutilise les lectures du 10 (doc 18) sans lire le numéro. | à faire |
| G80 | **Défense glissée** : elle doit SORTIR de l'évaluation générale des placements du défenseur (doc 21), jamais d'une règle « surnombre vu + partenaire intérieur → glisser de 4 m ». Une première version à déclencheur a été codée puis **retirée le 29 novembre 2026 à la demande du propriétaire**. | à refaire (doc 21) |
| G81 | **Aptitude calculée** de premier ou second centre, affichée dans l'interface (à partir de la passe, de la vision, du pied, de la vitesse, des appuis et de la masse), sans effet direct sur le jeu. | à faire |
| G82 | **Validation sur 30 graines :** gabarits différents (centre lourd, agile, de poche) pour des façons de perforer différentes (défenseurs battus, défenseurs fixés, passes après contact), sans quota. | à faire |

## 5. G77 en détail

- **Avantage du porteur** (`echappeAuContact`) : `(agilité − 55) × 0,35 + (équilibre − 61) × 0,25`, borné à ±15.
  - Il est exprimé en points de marge de plaquage, la même échelle que `plaquage − vitesse`.
  - Un porteur moyen n'y gagne rien.
  - Sans caractéristiques connues, l'avantage vaut 0.
- **Où il joue :** dans la probabilité de plaquage, dans la marge du plaquage dominant et dans le plaquage de sauvetage.
  Le moteur tranche chaque duel.
- **Valeurs par défaut du joueur généré** (1 à 15) :
  - agilité : 35, 40, 35, 35, 35, 48, 55, 50, 72, 70, 78, 62, 68, 78, 72 ;
  - équilibre : 70, 65, 70, 62, 62, 66, 62, 70, 50, 50, 55, 66, 62, 55, 55.
- **Dérivation pour un joueur de club** :
  - agilité : `0,7 × vitesse + 0,3 × décision − 5` ;
  - équilibre : `0,6 × puissance + 0,2 × plaquage + 0,2 × endurance`.
- Ces valeurs et ces formules sont des **hypothèses à calibrer**.
- **Limites connues :**
  - **Centrage (vérifié le 29 novembre 2026) :** pondéré par les contacts réels, l'avantage moyen du porteur plaqué vaut
    +0,75 point de marge en LEGACY (2 041 contacts, 6 matchs) et −0,05 en mode agents (564 contacts), soit moins de
    0,3 % sur la probabilité de plaquage. Le centrage par poste suffit. La hausse des plaquages tentés mesurée en
    calibration (338 à 354, fourchette 220-360) vient des profils extrêmes, qui battent plus souvent leur défenseur, et
    de la variation de déroulé, pas d'un décalage moyen.
  - **Vitesse comptée deux fois :** pour un joueur de club, l'agilité dérivée lit aussi la vitesse. Rien ne garantit que
    sa moyenne tombe à 55.
- **Tests :** `node server/test-v4-duel-contact.js`. Sur 8 graines de 40 min, des trois-quarts aux appuis vifs battent
  111 défenseurs, contre 78 pour des appuis lourds.
