# 19 — Le 5 de devant (piliers, talonneur, deuxièmes lignes)

> **Statut : spécification du propriétaire (28 novembre 2026), découpée en tâches RM4-G71 à G76 ; G71 codé.**
> Objectif : que la puissance de combat d'un paquet d'avants se voie et pèse dans le match, parce que ses joueurs sont
> lourds, puissants et bons déblayeurs, jamais parce qu'ils portent les numéros 1 à 5.

## 1. Ce que dit la spécification (résumé fidèle)

- Le 5 de devant est la **puissance de combat** de l'équipe. Il récupère des ballons et défend avec courage.
- En jeu ouvert, il **crée des brèches** ou **fixe plusieurs défenseurs**.
- Il assure la **continuité** en nettoyant les regroupements : il empêche l'adversaire de récupérer le ballon après un
  plaquage.
- En mêlée fermée, sa **poussée** aide le talonneur et les piliers.
- Le poste a évolué : les deuxièmes lignes, longtemps cantonnés à la défense (plaquage, rucks, touche, mêlée), sont
  aujourd'hui souvent **premiers attaquants**.
- Ce sont des tâches « ingrates » mais indispensables. Certains joueurs se distinguent parce qu'ils **anticipent** et se
  trouvent bien placés en attaque.
- Certains deuxièmes lignes sont « bagarreurs » : ils viennent au secours d'un partenaire en difficulté.

## 2. Comment cette demande s'accorde avec la règle permanente

Les mêmes leviers que dans les docs 17 et 18 :

- les caractéristiques individuelles : masse, puissance, plaquage, **déblayage** (nouvelle), lecture du jeu, esprit
  d'équipe ;
- des préférences de poste pondérées ;
- la perception.

Le moteur décide toujours du résultat de chaque regroupement.

**Les bagarres ne sont pas codées.** Le jeu déloyal est sanctionné par la loi 9 : une bagarre ne peut pas être un
comportement souhaité d'un agent. On garde seulement ce que la loi permet : venir **soutenir** un partenaire isolé au
contact, ce qu'ont déjà le soutien du porteur et l'esprit d'équipe (doc 16, G49).

## 3. Constat de départ (mesure GOAP, 10 matchs de 20 min, valeurs par joueur et par match)

| N° | Courses | Défenseurs à 3 m au contact | Présence au nettoyage du ruck | Plaquages |
|---|---|---|---|---|
| 1 | 2,5 | 1,9 | 32 % | 1,6 |
| 2 | 2,8 | 2,9 | 33 % | 2,0 |
| 3 | 2,8 | 2,7 | 30 % | 2,3 |
| 4 | 3,0 | 2,0 | 35 % | 2,3 |
| 5 | 3,3 | 2,1 | 36 % | 2,3 |
| 6-8 | 2,9 à 3,5 | 1,8 à 2,8 | 31 à 34 % | 2,3 à 3,9 |
| 9-15 | 1,1 à 2,9 | 0,8 à 2,0 | 0 à 15 % | 1,0 à 4,0 |

Ce qu'on en tire :

- Les avants se distinguent des trois-quarts : ils fixent plus de défenseurs et nettoient deux à trois fois plus.
- Le 5 de devant ne se distingue pas des troisièmes lignes.
- **Défaut de règle :** dans le moteur, le poids d'un joueur dans un ruck ou un maul (`forceMaul`) venait de son
  **numéro** : 80 pour les numéros 1 à 8, 40 au-delà. C'est un résultat écrit par le maillot, donc interdit. Un
  trois-quarts de 105 kg pesait moitié moins qu'un 8 de 100 kg.

## 4. Tâches

| Tâche | Contenu | Statut |
|---|---|---|
| G71 | Poids au regroupement venu du **corps** (masse) et de la **technique de déblayage**, plus la puissance et le plaquage comme avant. Nouvelle caractéristique `deblayage` : par défaut selon le poste de formation pour un joueur généré, tirée de ses propres attributs pour un joueur de club. Un bon déblayeur préfère s'engager au ruck (aptitude, C = 0,3). | fait |
| G72 | Percussion qui fixe : le porteur lourd et puissant cherche le contact près du regroupement quand il voit plusieurs défenseurs serrés. Le moteur mesure combien de défenseurs le contact engage. | à faire |
| G73 | Premier attaquant : un avant à bonne lecture du jeu se place en « pod » devant le 9 et appelle le ballon. Ce sont des appels locaux, sans désignation. | à faire |
| G74 | Poussée en mêlée par la masse et la technique de mêlée de chaque joueur des huit ; piliers gauche et droit distincts par leurs caractéristiques (doc 15). | à faire |
| G75 | Courage défensif : un défenseur courageux (trait G48) accepte le plaquage d'un porteur plus lourd ; un timide le laisse au partenaire. | à faire |
| G76 | Validation 1 à 5 sur 30 graines : nettoyages, percussions, défenseurs fixés, plaquages, comparés aux repères réels sourcés (docs 11 à 14), sans quota. | à faire |

## 5. G71 en détail

- **Poids au regroupement :**
  `base(masse) + (plaquage − 60) × 0,2 + (puissance − 60) × 0,25 + (déblayage − 55) × 0,15`,
  avec `base = 40 + (masse − 91,4) × 1,92`, bornée entre 20 et 105.
  - Repères : 120 kg donne environ 95, 112 kg environ 80, 91 kg environ 40, 82 kg environ 22.
  - Pour les joueurs générés, les moyennes restent celles d'avant (avants 80, trois-quarts 40 en moyenne).
  - Un joueur sans masse connue garde l'ancien repère.
- **Léger décalage de l'équilibre :** le terme de déblayage ajoute environ +1,8 au poids d'un avant généré moyen et
  −2,7 à celui d'un trois-quarts. Calibration sur 20 matchs LEGACY : 13 catégories sur 14 dans les fourchettes ; les
  mêlées passent de 17,4 à 18,8 par match (fourchette 6 à 18, matchs réels jusqu'à 19) ; à surveiller.
- **Valeurs par défaut du déblayage** (joueur généré, de 1 à 15) : 72, 64, 72, 70, 70, 64, 58, 64, 35, 30, 30, 48, 42,
  30, 35. Ce sont des **hypothèses à calibrer**, pas des vérités de jeu.
- **Déblayage dérivé** (joueur de club, **hypothèse à calibrer**) : `0,45 × puissance + 0,35 × plaquage + 0,2 × endurance − 5`.
  - Il se calcule sur ses attributs propres, pas sur la forme du jour.
  - Même correction pour le grattage, l'arrivée au ruck et la course de soutien : deux joueurs aux mêmes attributs ont le
    même jeu au sol, quel que soit leur maillot.
- **Tests :** `node server/test-v4-cinq-de-devant.js`. Sur 8 graines de 40 min, avec le même effectif, un pack lourd et
  bon déblayeur concède moins de turnovers qu'un pack léger.
