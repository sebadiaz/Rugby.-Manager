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
