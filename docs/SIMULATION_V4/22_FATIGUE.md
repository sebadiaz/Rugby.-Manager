# 22 — Moteur de fatigue

> **Statut : demande du propriétaire (3 décembre 2026) : « les qualités physiques de chaque joueur doivent être utilisées en
> permanence. De plus il faut un moteur de fatigue. »**

## 1. Constat

- La fatigue du moteur était une **horloge**. `_fatCourant = tempsMatch / dureeMatch` est le même chiffre pour les trente
  joueurs, qu'ils aient couru 8 km ou regardé la mêlée.
- Elle n'agissait qu'à trois endroits, tous lus sur cette horloge :
  - la vitesse de course, jusqu'à −10 % à la 80e, pondérée par l'endurance ;
  - un bonus de plaquage « fraîcheur » de +0,03 au coup d'envoi à −0,03 à la 80e, le même pour tous ;
  - le bruit de la mêlée.
- Les agents GOAP lisent `profile.fatigue`, mais cette valeur valait toujours 0.
- Un joueur qui enchaîne trois rucks et deux sprints n'est donc pas plus fatigué qu'un ailier resté sur son aile.

## 2. Principe

Chaque joueur porte sa propre fatigue, qui naît de **ce qu'il fait réellement** dans le match, lu avec **ses
caractéristiques physiques**. Aucune horloge n'intervient, et aucun numéro de poste n'est lu.

- **Effort de course :** il est mesuré sur le déplacement réel du joueur à chaque pas de temps. Son coût croît avec la part
  de sa vitesse maximale qu'il utilise : un sprint coûte beaucoup plus qu'un trot. Il croît aussi avec sa **masse**,
  puisque déplacer 120 kg coûte plus que 80 kg.
- **Effort de contact :** il est compté à chaque plaquage subi ou donné, et pour chaque seconde passée lié dans un ruck, un
  maul ou une mêlée. Le coût est proportionnel à la masse engagée.
- **Endurance :** un joueur endurant paie chaque effort moins cher.
- **Récupération :** quand le joueur marche ou se tient immobile (arrêts de jeu, mise en place des phases statiques), sa
  fatigue **aiguë** redescend. Elle redescend d'autant plus vite que son endurance est grande.
- **Fatigue de fond :** elle s'accumule avec tout le travail du match et ne se récupère pas pendant le match. C'est ce qui
  fait les vingt dernières minutes et ce qui donne un sens aux remplacements.

## 3. Effets (le moteur reste seul juge)

- **Vitesse maximale :** elle baisse avec la fatigue du joueur.
- **Plaquage :** la probabilité dépend de l'écart de fatigue entre le plaqueur et le porteur. Un plaqueur frais face à un
  porteur épuisé plaque plus sûrement, et inversement. L'effet est centré : à fatigue égale, il est nul.
- **Mêlée :** la force de poussée de chaque avant baisse avec sa fatigue.
- **Agents :** chaque joueur connaît sa propre fatigue (`profile.fatigue`) et celle de ses partenaires proches, qu'il voit
  souffler. Le coût de ses actions et sa vitesse projetée en tiennent compte.

## 4. Hypothèses à calibrer

Les constantes d'effort, de récupération et de perte de vitesse sont des **hypothèses d'ingénierie**, pas des vérités de
jeu. Les repères de validation, à tenir sur plusieurs graines, sont :

- un joueur moyen perd de l'ordre de 5 à 15 % de sa vitesse de pointe en fin de match ;
- les avants, qui sont lourds et souvent au contact, se fatiguent plus que les trois-quarts **parce qu'ils sont lourds et au
  contact**, et non à cause de leur numéro ;
- un joueur entré en cours de match est plus frais que celui qu'il remplace ;
- le volume de jeu du match (plaquages, rucks, essais) reste dans les fourchettes réelles du CLAUDE.md.

## 5. Tests

`node server/test-v4-fatigue.js` vérifie quatre points :

1. un joueur qui court beaucoup se fatigue plus qu'un joueur immobile ;
2. à effort égal, la masse coûte et l'endurance protège ;
3. la fatigue aiguë redescend au repos, la fatigue de fond non ;
4. un plaqueur épuisé plaque moins sûrement qu'un plaqueur frais, toutes choses égales par ailleurs.

## 6. Implémentation (3 décembre 2026)

- **Moteur :** `engine/rugby-engine.js`.
  - `_majFatigue(dt)` tourne à chaque pas de temps.
  - `chargerEffort(j, unités)` charge un effort, `fatigueDe(j)` lit la fatigue.
  - `vitesseMs(j)` donne la vitesse de pointe fatiguée.
  - `probaPlaquageDe(plaqueur, porteur, plongeon)` donne la probabilité de plaquage.
- **Effort de course par seconde :** `r³ · masse / 91,4`. `r` est la part de sa vitesse de pointe fraîche que le joueur a
  réellement courue sur ce pas de temps, plafonnée à 1,2. Un déplacement de plus de 1,5 fois sa vitesse est un replacement
  d'office, pas une course.
- **Effort de contact :**
  - lié dans un regroupement, d'après sa seule position : `1 · masse / 91,4` unité par seconde. Les critères sont :
    - pendant la phase RUCK, debout à 2,2 m ou moins du point de ruck, porteur exclu ;
    - en mêlée (SET, INTRODUCTION, CONTESTATION), à moins de 3 m du centre en profondeur et à moins de 1,9 m sur le côté.
      Le demi au tunnel, à environ 2,3 m sur le côté, n'est pas lié ;
    - dans un maul, à moins de 3 m de son centre ;
  - plaquage donné ou subi : `1,5 · masse / 91,4` unité.
- **Coût selon l'endurance :** `clamp(1 + (66 − endurance) / 30 ; 0,2 ; 2,5)` (BUG-RM-021).
- **Fatigue aiguë :** elle reçoit 0,03 par unité d'effort et redescend au repos, sous 35 % de la vitesse de pointe et hors
  regroupement. La constante de temps de cette récupération est de `20 s × coût d'endurance`. La mi-temps l'efface.
- **Fatigue de fond :** elle reçoit 0,0006 par unité d'effort et ne redescend pas.
- **Fatigue ressentie :** 0,5 × aiguë + 0,5 × fond.
- **Effets :**
  - vitesse de pointe × (1 − 0,15 · fatigue) ;
  - plaquage : 0,06 × (fatigue du porteur − fatigue du plaqueur) ;
  - force de mêlée de chaque avant : × (1 − 0,15 · fatigue) ;
  - bruit de mêlée : fatigue moyenne réelle des deux packs.
- **Continuité :** la fatigue survit à la recréation des équipes à chaque reprise.
  - Un remplaçant entre à zéro.
  - Un titulaire qui revient d'un protocole (commotion, saignement) retrouve sa fatigue de fond, mais pas sa fatigue aiguë.
  - Un exclu temporaire récupère sa fatigue aiguë comme au repos.
- **Agents :** `beliefs.self.fatigue` porte la fatigue réelle du joueur, puis `profile.fatigue` la reprend.
  - Elle pèse sur ses buts coûteux (COMMIT, contester, ruck).
  - Elle pèse sur sa vitesse dans le coût des actions, avec la perte que le moteur publie dans son état
    (`perteVitesseFatigue`), et non une copie.
- **Plancher de plaquage :** il passe de 0,80 à 0,75. Avec la fatigue réelle, le bonus d'horloge de première mi-temps
  (+0,03) a disparu. Il décollait jusque-là les trois-quarts aux appuis vifs de la borne 0,80, que touchaient 93 % de
  leurs duels. Sans lui, leurs appuis ne comptaient plus. Avec 0,75 :
  - les vifs battent 117 défenseurs, contre 74 pour les lourds (8 graines, 40 min) ;
  - la réussite globale au plaquage vaut 85,1 % (LEGACY, 8 graines), dans la fourchette réelle de 84 à 88 %.
- **Calibration LEGACY** (20 matchs) : 7,3 essais et 60 points par match.
  - Avec une perte de vitesse de 0,2 et sans récupération à la mi-temps, on mesurait 8,3 essais et 67 points : les avants
    lourds étaient trop lents en défense.
  - La perte de 0,15 reste dans la cible de 5 à 15 % de vitesse perdue en fin de match.
- **Endurance** (invariant, endurance 90 contre 30) : 0,041, 0,047 et 0,042 de vitesse de pointe gardée en plus en fin de
  match, sur trois lots de 32 graines (seuil 0,04). Avec l'ancien coût (diviseur 35, bornes [0,35 ; 2,0]), on mesurait
  0,040, 0,039 et 0,042. Une calibration à 20 matchs donne alors 7,0 essais et 57,8 points.
- **Fatigue ressentie selon la masse :** en fin de match, celle des joueurs de plus de 100 kg vaut environ deux fois celle
  des plus légers.
- **Hors-jeu au ruck :** 18,0 avantages par match sur 12 graines (mesure faite avec la perte de vitesse de 0,2), contre
  19,3 auparavant. Le plafond du test R12 reste à 20.
