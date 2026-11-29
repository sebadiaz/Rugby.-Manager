# 20 — Les centres (12 et 13)

> **Statut : spécification du propriétaire (29 novembre 2026), découpée en tâches RM4-G77 à G82 ; G77, G78 (crochet) et G80 codés.**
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
| G78 | **Le porteur choisit sa façon de perforer** selon ses gestes maîtrisés et ce qu'il voit : crochet ou changement d'appuis face à un défenseur isolé, percussion face à un défenseur plus léger, passe après contact quand un soutien arrive. | crochet fait (§ 6) ; percussion et passe après contact existent déjà (moteur et chistera) |
| G79 | **Deuxième ouvreur :** le joueur au bon jeu au pied et à la bonne vision qui reçoit en premier relais envisage le pied (touche, coup de pied pour l'ailier) ; réutilise les lectures du 10 (doc 18) sans lire le numéro. | à faire |
| G80 | **Défense glissée** comme choix du défenseur : il glisse vers l'extérieur quand il voit un surnombre adverse au large et un partenaire intérieur qui couvre son vis-à-vis ; ce n'est pas un ordre collectif. | fait (§ 7) |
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

## 6. G78 en détail (crochet décidé par le porteur)

- **Geste :** `gestes.crochet`, de 0 à 3, explicite ou déduit de l'agilité (seuils 58, 70 et 82). À 0, le crochet n'est
  jamais une option.
- **Lecture** (`lireCrochet`) : il faut les quatre conditions suivantes.
  - Un seul défenseur est vu devant, entre 1,5 et 7 m, dans le couloir du porteur.
  - Ce défenseur est isolé : aucun partenaire à lui à moins de 5 m.
  - Il y a de l'herbe libre du côté opposé à son épaule.
  - Le crochet ne part jamais vers la touche.
- **Amplitude :** elle suit l'agilité, de 1,5 à 3 m/s latéraux. Le moteur tranche le duel.
- **Mesure (24 matchs de 20 min en mode agents) :**
  - le crochet décidé reste rare (0,7 s de course par match), car une défense en ligne laisse peu de défenseurs isolés ;
  - aucun écart significatif : défenseurs battus 9,1 ± 0,7 contre 8,9 ± 0,6, passes 105 ± 4 contre 109 ± 5.
- **Essai retiré :** l'amplitude du crochet automatique du moteur a été tirée de l'agilité au lieu de la vitesse.
  - Les trois-quarts aux appuis vifs couraient de côté.
  - Ils subissaient moins de contacts (642 contre 737), mais franchissaient moins (36 contre 45) et marquaient moins
    d'essais (9 contre 16), sur 8 graines de 40 min.
  - L'amplitude reste donc tirée de la vitesse.

## 7. G80 en détail (défense glissée choisie par le défenseur)

- **Candidat de placement `DRIFT_OUT`** (`candidatsDefense`) : en jeu courant, la défense étant en jeu, le défenseur
  glisse si les trois conditions suivantes sont réunies.
  - Il voit plus d'attaquants que de défenseurs à son extérieur.
  - Un partenaire juste à son intérieur, de 2 à 10 m, peut prendre son vis-à-vis.
  - Le porteur est à plus de 8 m de lui. Plus près, c'est le plaquage qui prime.
- **Ce qu'il fait :** il glisse d'un cran vers l'extérieur depuis sa position actuelle, et non depuis son poste
  nominal, en restant aligné sur sa ligne. Le pas va jusqu'à 4 m ; il augmente avec le surnombre vu et la lecture du
  jeu du défenseur.
- **Priorité :** 61 à 67, juste au-dessus de « tenir la ligne » (60) et sous le plaquage. Aucun ordre collectif.
- **Mesure (24 matchs de 20 min en mode agents, mêmes graines) :**

  | Version | Franchissements | Défenseurs battus | Essais | Glissement |
  |---|---|---|---|---|
  | Avant | 6,3 ± 0,5 | 9,1 ± 0,7 | 1,1 ± 0,2 | — |
  | Après | 6,0 ± 0,6 | 8,7 ± 0,7 | 0,8 ± 0,2 | 395 s·joueur par match |

  Le glissement est fréquent et visible. Les écarts sur les franchissements, les défenseurs battus et les essais
  restent dans le bruit statistique.
- **Variante retirée :** glisser en reculant d'1 m ouvrait l'intérieur (franchissements 7,2, défenseurs battus 10,6).
- **Tests :** `node server/test-v4-defense-reading.js`.
