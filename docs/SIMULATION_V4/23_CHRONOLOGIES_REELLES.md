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

## Rejouer les situations

Sur l’accueil, ouvrir [Rejouer les situations réelles](../situations/index.html). Choisir un type et un match, puis jouer en mode auto (75 secondes pour les mêlées et touches, 20 pour les autres situations), faire une pause, avancer de 0,1 s ou revenir à un instant calculé. « Repartir » reprend la même graine. Comparer à graine fixe en coupant les annonces, ou en jeu courant et au contact en éloignant les soutiens 6 et 7 ou en rapprochant la défense. Les agents conservent leurs décisions individuelles.

Exemple vérifiable : Worcester – Saracens du 29 septembre 2017, action 14685556 du match 118052 à 60′00. Worcester lance, Saracens prend la balle, puis une course, un plaquage et un ruck sont codés. Filtrer « Touche volée ». La simulation peut rendre la balle au lanceur. Aucun test ne lui impose un vol.

### Extraction

Le catalogue embarqué sélectionne une scène par match parmi 35 catégories. La priorité va aux catégories les moins représentées, aux suites renseignées et à différentes zones. Les fréquences de cet échantillon ne mesurent donc pas la fréquence réelle des actions.

Depuis la racine, avec les XML du dossier Data de la révision indiquée plus haut, utiliser des chemins de sortie neufs.

```sh
python3 server/chronologies/situations.py dossier_XML selection.js
python3 server/chronologies/situations.py dossier_XML situations.jsonl --toutes
node server/test-rejeu-reel.js
node server/test-v4-scenario-harness.js
```

Ouvrir le JSONL sous « Sources et catalogue complet ». Le navigateur traite le fichier localement. Les 82 207 points de départ distincts comprennent 45 940 rucks, 25 783 actions ballon en main (dont les décisions avant un coup de pied), 4 649 touches, 3 469 mêlées et 2 366 mauls. Les fenêtres peuvent se recouvrir. Les renvois, touches rapides, coordonnées hors domaine, porteurs sans numéro de 1 à 15 en jeu courant et cas sans catégorie exploitable sont notamment écartés. Les pertes sont des issues observées, aucune possession adverse n’est attribuée d’avance.

Chaque identifiant associe FXID et ActionRow.ID. On conserve les deux équipes, le point de l’action, la période et le temps source. A désigne le camp de l’événement initial. La suite montre au plus cinq événements sélectionnés parmi les 31 lignes suivantes, dans les 20 secondes, en ordre source. Les temps négatifs sont ignorés. Une fin de séquence, un changement de période ou un renvoi interrompt la lecture. Les résultats, rotations, annonces et intentions ne sont jamais injectés dans les agents.

### Limites

La largeur du terrain est adaptée de 68 à 70 m. L’attaque va vers la droite. Le lancer est ramené sur la ligne de touche. Les regroupements utilisent un n°8 et un adversaire hypothétiques au contact. En jeu courant seul le numéro du porteur est repris. Les autres placements sont des hypothèses, sans tracking vidéo, score, fatigue, effectifs réels ni historique des décisions. Les personnalités sont neutres. La graine détermine les caractéristiques synthétiques et les tirages. Le coup de pied observé n’est pas déclenché automatiquement. Les séquences sans suite exploitable montrent seulement le fait initial.

Les tests démarrent les 242 cas dans un contexte JavaScript avec les scripts navigateur. Ils rejouent un cas par catégorie pendant 200 pas et vérifient que changer le résultat historique ne change pas la simulation. Les 82 207 occurrences ne sont pas toutes exécutées par cette suite.

## Campagnes de décisions individuelles

Dans le laboratoire, sélectionner une variante et un joueur. Le moteur joue la référence en parallèle à graine identique. Le terrain affiche la variante. Le panneau compare les décisions du porteur, les annonces et les premiers écarts du journal. Le curseur masque les informations postérieures. Les changements de réglage redémarrent les deux essais.

Depuis la racine, avec Node uniquement

```sh
node server/test-campagne-reelle.js
node server/chronologies/campagne.js types 0 35 7 > serie.jsonl
node server/chronologies/bilan.js < serie.jsonl > bilan.csv
node server/chronologies/campagne.js lot 0 10 7,11 situations.jsonl > lot-0.jsonl
```

Le mode types conserve le premier exemple de chaque libellé dans l’ordre du fichier. Le mode lot prend les lignes à partir de l’index indiqué (base zéro), dans la limite de la taille demandée. Sans fichier, les 242 cas embarqués servent de source. Pour le catalogue complet, avancer l’index de la taille de chaque lot. Chaque ligne produite contient un identifiant, une graine et les cinq essais avec leurs traces par joueur. Le fichier est lu en flux. La variable RM_DUREE_SCENE force une fenêtre de 1 à 90 secondes. Tous les essais avancent par pas de 0,1 s.

### Résultats de la graine 7

[175 essais détaillés](../../server/chronologies/campagne-35.csv) sur 35 scènes. La première campagne à 20 secondes a été complétée par 70 essais à 75 secondes pour les touches et mêlées. Le tableau retient uniquement la fenêtre auto. Seul le camp A change. Les valeurs sont des hypothèses expérimentales.

| Réglage initial A | Scènes avec choix ou annonces différents | Scènes avec journal différent | Passes réussies A | Coups de pied A |
|---|---:|---:|---:|---:|
| Référence | — | — | 49 | 14 |
| Prise de risque à 90 sur 100 | 2 | 2 | 55 | 14 |
| Lecture du jeu à 35 sur 100 | 33 | 16 | 42 | 11 |
| Fatigue aiguë et de fond à 75 % | 33 | 29 | 36 | 10 |
| Fréquence du jeu au pied à 2,5 | 14 | 13 | 44 | 26 |

Le comparateur suit, par agent des deux camps, la liste ordonnée des choix de porteur et annonces, répétitions comprises. Le journal compare les couples équipe et type dans l’ordre. Les deux comparaisons ignorent le seul décalage temporel. Un changement de trajectoire ou de destinataire peut donc laisser le journal identique. Les compteurs de passes et pieds sont cumulés sur les fenêtres, sans extrapolation à 80 minutes.

La colonne erreurs relève les erreurs de décision, effectifs invalides ou positions non finies. Les événements NO_PLAN et ACTION_FAILED sont des indices à analyser en contexte. Un événement peut être légitime si la cible disparaît. Ces cas ont été sélectionnés pour leur diversité et partagent une seule graine. Aucune fréquence ne sert de probabilité de décision.

## Suivre une offre de passe

[Ouvrir la scène du 10 dans le laboratoire](../situations/index.html?scene=118053-14687004&joueur=A10&graine=7). Observer à partir de 44,8 s. Le cercle identifie le joueur suivi. Le segment en pointillés rejoint la cible demandée au dernier pas. Le moteur peut limiter le déplacement. Une cible reste une intention, sans garantie de réception. Le curseur restitue la cible enregistrée à cet instant.

Le placement individuel du joueur qui se propose à la passe fournit déjà sa cible. Une seconde planification tentait de tenir la largeur sans ordonnée, puis écartait cette action trois secondes. En plein jeu, l’agent suit maintenant directement son choix de placement. Pendant un ruck, les déplacements propres à la phase restent prioritaires. Une première expérience appliquant la cible de plein jeu dès le ruck a été abandonnée après quatre matchs (graines 1, 3, 4 et 5, moyennes de 176,5 passes réussies et 49 touches).

[Comparaison sur les 35 références](../../server/chronologies/offre-passe-35.csv) de la graine 7 en durée automatique. Les colonnes avant et après additionnent les événements NO_PLAN de tous les agents et de tous les buts. La valeur initiale provient de la campagne précédente. Les autres compteurs décrivent la version corrigée. Le total passe de 8 509 à 4 235. Aucun NO_PLAN pour BE_PASS_OPTION, aucun DECISION_ERROR. Les autres buts peuvent rencontrer des impasses temporaires. Ce bilan n’établit pas à lui seul la qualité des placements.

```sh
node server/test-v4-offre-passe.js
node server/build-ai-bundle.js --check
node server/test-v4-ruck-release.js
```

### Contrôle après correction sur dix matchs complets

[Relevés par graine](../../server/chronologies/offre-passe-10-matchs.csv), révision 2d0396a, graines 1 à 10, pas de 0,1 s. Les deux camps sont cumulés, sauf les scores. La référence avant changement figure dans « Mesure GOAP ».

| Moyenne par match | Avant | Après |
|---|---:|---:|
| Points | 45 | 49,3 |
| Essais | 5 | 6,3 |
| Passes réussies | 264 | 241 |
| Rucks | 215,8 | 198,2 |
| Mêlées | 18,2 | 19,7 |
| Touches | 38,4 | 41,2 |
| Coups de pied | 41,3 | 42,8 |
| Pénalités | 22,5 | 21,1 |

**Verdict en attente.** Le défaut local du receveur est corrigé. Les volumes de passes et de touches se dégradent sur cet échantillon. La médiane de touches atteint 41 (25 dans la référence anglaise). Conserver le correctif en brouillon. Examiner les motifs de sortie, les choix du 9 et les appels entendus, puis répéter les comparaisons sur d’autres graines. Aucun quota ajouté.

## Rejouer avant et après le pied

Le sélecteur « Départ du rejeu » donne accès à 888 paires sur deux saisons, dont 507 coups de pied d’occupation, 375 box kicks, 5 pieds rasants et un petit pied. Dans chaque paire, on peut rejouer la décision du porteur puis sélectionner le lancer historique. Le camp A désigne le camp actif au départ, donc il change entre les deux scènes. Les deux simulations sont indépendantes. Le jeu ne force ni le coup de pied ni la sortie. Les temps proviennent du chronomètre du match.

Exemple Gloucester – Exeter du 1er septembre 2017, première période. [Choix du 9 de Gloucester à 0′31](../situations/index.html?scene=118011-14394655&joueur=A9&graine=7) et [lancer d’Exeter à 0′46](../situations/index.html?scene=118011-14394658&joueur=A2&graine=7). Changer le départ conserve la paire et réinitialise le filtre de situation.

Sur les 4 649 touches admissibles, le dernier geste retenu est un pied du camp lanceur dans 2 302 cas, un pied adverse dans 1 132 cas, un plaquage ou une perte dans 626 cas. Pour 589 autres cas, le contexte reste indéterminé. Ces proximités dans le flux ne prouvent pas la cause de la sortie. En particulier, un pied du camp lanceur ne suffit pas à identifier une pénaltouche.

La recherche remonte au plus 31 lignes de la même période, ignore les codes 15, 17 et 26, et s’arrête au premier autre geste. Un pied de code 4 et résultat 193 doit précéder le lancer de 0 à 90 secondes. Parmi les 1 132 pieds adverses, 888 satisfont aussi les critères de position, numéro et catégorie du convertisseur. Les deux fichiers JS sont générés depuis le JSONL enrichi, dans un répertoire de sortie vide.

```sh
python3 server/chronologies/situations.py dossier_XML enrichi.jsonl --toutes
mkdir saisons
python3 server/chronologies/duos.py enrichi.jsonl saisons
node server/test-rejeu-duos.js
```

## Décision du 9

Le fait SELF_WIDE représente la largeur tenue par le joueur. RECEIVER_OPEN reste une perception du 10. Quand celui-ci est marqué à moins de 3 m, se décaler soi-même ne suffit plus à remplir la précondition de PASS_TO_10. Le 9 peut encore chercher un groupe d’avants ou un autre partenaire si les conditions le permettent. Sans cible de placement, aucun HOLD_WIDTH n’est lancé pour se proposer.

Les deux incidents de la graine 7 sont couverts par `node server/test-rejeu-distribution.js`. Sur les mêmes 35 scènes que le relevé précédent, les refus sans cible passent de 4 à 0. Le total NO_PLAN passe de 4 235 à 4 237 (+1 sur 118011-14394650 et 118012-14401665). Aucun NO_PLAN sur BE_PASS_OPTION, aucune erreur de décision. Les nombres de passes et pieds du camp A et la longueur du journal sont identiques scène par scène.

## Mesurer les sorties

```sh
TRACER_TOUCHES=1 node server/chronologies/comparer.js 10 1 > traces.jsonl
node server/chronologies/bilan-touches.js < traces.jsonl
```

Le relevé sépare attribution, remise rapide, incrément du compteur lineouts et événement TOUCHE_LANCER. Les six dernières colonnes répartissent uniquement les incréments. Une sortie directe est détectée en vol, un rebond pendant la course au ballon au sol. Les 50:22 et plaquages en touche sont isolés grâce au journal. Le champ type de chaque trace conserve la nature du ballon en vol, y compris les ballons échappés. Le contrôle échoue si le total ne correspond pas au compteur des deux camps.

## Profils individuels sur 242 matchs

Dans le laboratoire, « Profils observés » relie une fiche à ses scènes. Le sélecteur « Une scène par joueur » donne accès à 616 joueurs. Le catalogue général, les paires et ces exemples représentent ensemble 2 625 points de départ distincts. Ces exemples privilégient les porteurs et les suites renseignées. Les statistiques sont calculées sur les 242 XML entiers, sans se limiter aux scènes choisies.

Le regroupement par identifiant PLID puis PosID donne **682 joueurs et 1 395 fiches joueur–poste**. Les homonymes restent distincts et les changements de club sont conservés. Le numéro de maillot sert au placement. Le poste déclaré dans la feuille sert à la comparaison, même si le joueur change de rôle en cours de jeu. Les codes 16 à 23 sont présentés séparément. Cinq fiches contiennent des actions sans minutes positives, avec des taux par 80 minutes indisponibles.

### Attribuer une décision

Le code collectif du ruck ne désigne pas le 9. On part des rucks gagnés (23, résultat 401), puis on cherche le premier geste 1, 3 ou 4 en ordre du flux. Le camp, la période, le SetNum et la séquence doivent rester identiques. Seuls les codes 2 et 12 du même camp peuvent s’intercaler. On vérifie le PLID et le club du participant avant d’attribuer ce geste. Il peut s’agir d’un autre joueur que le demi de mêlée. Une course identifiée après ruck ne prouve pas un départ au ras.

**41 797 gestes attribués** dont 41 794 avec une abscisse du ruck dans [0,100]. Les quatre bandes utilisent la coordonnée source. Les autres au poste sont tous les autres PLID au même PosID, pondérés par leurs occasions. L’abscisse n’est pas transformée en distance à sa propre ligne faute de validation de l’orientation de chaque rencontre.

| Exemple à rejouer | Passes après ruck, x 23–50 | Pieds | Courses | Part au pied | Autres 9 au pied |
|---|---:|---:|---:|---:|---:|
| [Faf de Klerk](../situations/index.html?scene=118014-14423024&joueur=A9) | 326 | 118 | 14 | 25,8 % | 20,2 % |
| [Nic White](../situations/index.html?scene=118011-14394694&joueur=A9) | 378 | 121 | 8 | 23,9 % | 20,2 % |
| [Willi Heinz](../situations/index.html?scene=118011-14394852&joueur=A9) | 391 | 85 | 4 | 17,7 % | 20,6 % |
| [Danny Care](../situations/index.html?scene=118015-14420495&joueur=A9) | 453 | 99 | 10 | 17,6 % | 20,6 % |

Les liens montrent une scène du joueur, toutes zones confondues. Pour retrouver les chiffres du tableau, sélectionner 23-50 dans la fiche. Le taux de pieds après ruck inclut le premier geste de code 4. Le volume de pieds de jeu par 80 minutes et les types de pieds utilisent les qualifiants 185 et 186. Les plaquages (2) et manqués (12) peuvent se recouvrir. Ils restent séparés. Les taux décrivent l’utilisation du joueur dans son équipe, avec les adversaires et le contexte de ces saisons. Ils ne mesurent directement ni son agilité ni sa personnalité. La consultation seule ne modifie aucun agent. Le test de style optionnel est décrit plus bas.

### Reconstruction

Depuis la racine, écrire dans un répertoire vide et conserver les fichiers JS ensemble dans docs/situations pour le navigateur. Les anciens JSONL sans acteur restent lisibles. Régénérer le fichier pour accéder aux noms.

```sh
mkdir export
python3 server/chronologies/profils.py dossier_XML export/profils.js export/zones.js
python3 server/chronologies/situations.py dossier_XML export/catalogue.js
python3 server/chronologies/situations.py dossier_XML export/complet.jsonl --toutes
python3 server/chronologies/duos.py export/complet.jsonl export
python3 server/chronologies/exemples.py export/complet.jsonl export/exemples.js
python3 server/chronologies/test_profils.py
node server/test-profils-reels.js
```

[Table des 1 395 fiches pour 682 joueurs](../../server/chronologies/profils-682.csv), encodage UTF-8 et séparateur point-virgule. Utiliser PLID et PosID ensemble pour la jointure. Les colonnes rp, rk et rc correspondent aux nombres de passes, pieds et courses après ruck. Le suffixe indique la bande d’abscisse, le champ sans suffixe couvre tout le terrain. Le champ matchs compte les apparitions avec minutes positives. Les valeurs sont des comptages. Pour recalculer la part au pied d’une zone, diviser rk par la somme rp + rk + rc de la même zone. Si la somme vaut zéro, laisser le taux vide.

```sh
node server/chronologies/export-profils.js > profils-682.csv
```

## Contrôle après séparation du passeur et du receveur

[Dix rencontres complètes et origine des lancers](../../server/chronologies/touches-10-matchs.csv). Graines 1 à 10, pas de 0,1 s, configuration GOAP standard avec placement actif. La campagne a été lancée après séparation des faits, avant le changement de version du schéma et le retrait du plan symbolique pour le mode sans placement. Comparaison avec le moteur de main et la première correction du 10.

| Moyenne par match | main | Correction du 10 | Avec correction du 9 |
|---|---:|---:|---:|
| Points | 45 | 49,3 | 49,4 |
| Essais | 5 | 6,3 | 6,3 |
| Passes réussies | 264 | 241 | 240,2 |
| Rucks | 215,8 | 198,2 | 197,8 |
| Mêlées | 18,2 | 19,7 | 19,8 |
| Touches | 38,4 | 41,2 | 41,6 |
| Coups de pied | 41,3 | 42,8 | 42,6 |
| Pénalités | 22,5 | 21,1 | 21,5 |

Score moyen 25,9 à 23,5. Les graines 3 et 4 changent de score depuis la correction du 10. La graine 3 présente sept cartons jaunes, à examiner. Sur 428 attributions, 416 lancers comptés et journalisés, six remises rapides et six attributions sans lancer ni remise rapide. Les 416 comprennent 148 pénaltouches, 56 plaquages en touche et 212 sorties sur pied de type TOUCHE (102 directes, 108 après rebond et deux 50:22). Les 212 sorties ne représentent pas tous les coups de pied tentés. Le relevé n’établit pas le taux de réussite des tentatives de touche.

**Verdict à corriger.** Médiane simulée de 41 lancers, médiane réelle de 25. Vérifier la préférence pour la touche dans les choix au pied et le poids des pénaltouches selon zone, score et pression. Comparer les tentatives et leurs issues à définition égale, sur d’autres graines. Les fiches nominatives n’interviennent pas dans ces simulations.

## Tester le style du demi de mêlée

Le laboratoire propose 54 profils de n° 9 avec au moins une zone renseignée. Choisir « Style du 9 de A en sortie de ruck » relance la scène et la référence à graine identique. Un changement de variante désactive le style, pour isoler son effet. La fiche historique et le style testé restent indépendants. Aucun rapprochement automatique entre un joueur de club et une personne réelle.

| Rejeu à graine 7 | Choix à 5,8 s sans profil | Choix avec profil | Première passe observée dans la simulation |
|---|---|---|---|
| [Exeter – Newcastle, Faf de Klerk](../situations/index.html?scene=118132-16144038&graine=7&demi=21626-9) | Passe au 2 | Course | Passe au 2 à 6 s contre 5,9 s en référence |
| [London Irish – Saracens, Richard Wigglesworth](../situations/index.html?scene=118074-15001518&graine=7&demi=2691-9) | Course | Passe au 7 | Passe au 7 à 5,9 s, aucune passe dans les 7 premières secondes du témoin |
| [Gloucester – Exeter, Faf de Klerk](../situations/index.html?scene=118011-14394650&graine=7&demi=21626-9) | Pied | Pied | Aucune avant 7 s dans les deux cas |

Le profil influence une seule lecture par projection lorsque le 9 devient directement porteur à la sortie d’un ruck de son équipe. Le passage par un ballon en vol, une autre possession ou un autre porteur annule le contexte. Les coordonnées de la simulation sont orientées dans le sens de l’attaque. Une bande sans données reste neutre. Le 9 peut revoir sa décision dès la perception suivante. Une intention peut être refusée par le moteur.

Pour chaque geste déjà possible, p est sa fréquence chez les autres 9 de la zone. Le profil dispose de n gestes dont c de ce type. La proportion lissée vaut (c + 100 p) / (n + 100). L’ajustement de valeur est trois fois le logarithme naturel du rapport entre cette proportion et p, borné en valeur absolue à 2 × min(1, n / 100) mètres. Quand p vaut zéro, aucun ajustement. Les paramètres 100, 3 et 2 sont des hypothèses de jeu. Aucun ajustement direct du drop, des qualités techniques, des partenaires ou de la défense. Les options restent celles de la projection. Le test vérifie leurs valeurs avant ajustement.

Pour une simulation Node, passer à configGOAP un second argument de la forme
`{agent:{profilsRuck:{A9:'21626-9',B9:'2691-9'},zonesRuck:sortiesRuck}}`.
Les identifiants sont propres au match. Sans ce paramètre, les agents conservent leurs décisions habituelles. Le laboratoire active uniquement A9.

### Vérification temporelle des tendances

[Script de validation](../../server/chronologies/valider-styles.py). Estimation sur 130 rencontres 2017–2018, évaluation sur les 112 rencontres suivantes, saison 2018–2019. Pour chaque 9 et zone, la référence utilise les autres 9 de la première saison. Le modèle individuel ajoute les observations du joueur avec le lissage décrit plus haut. Trois issues sont comparées par score de Brier multiclasse, somme des écarts quadratiques sur passe, pied et course, moyennée par geste. Plus le score est bas, meilleure est la prévision. Les 2 433 gestes sans historique du joueur dans la zone sont exclus de ce comparatif.

| Zone | Gestes évalués | Poste seul | Profil lissé |
|---|---:|---:|---:|
| 0–22 | 1 022 | 0,50313 | 0,49495 |
| 23–50 | 3 618 | 0,35465 | 0,35107 |
| 51–77 | 5 536 | 0,07179 | 0,07168 |
| 78–100 | 3 487 | 0,08459 | 0,08459 |
| Ensemble | 13 663 | 0,18223 | 0,18062 |

Baisse relative de 0,88 %. Le signal est modeste et presque nul dans la dernière bande. Ces résultats portent sur les fréquences historiques. Ils ne valident ni l’échelle des bonus ni la qualité du match simulé. Le club, l’adversaire et les consignes restent confondus avec le style personnel. Les fiches du laboratoire regroupent les deux saisons. Pour contrôler le sens des abscisses, 1 386 des 1 500 pieds codés « dans ses 22 » du club recevant et 1 422 des 1 527 du visiteur ont x entre 0 et 22. L’accord est partiel.

```sh
python3 server/chronologies/valider-styles.py dossier_XML
node server/test-style-ruck.js
node server/test-interface-style.js
node server/test-v4-projection.js
node server/build-ai-bundle.js --check
node server/chronologies/match-profil.js 7 21626-9
```

### Dix matchs avec le style de Faf de Klerk

[Résultats et écarts par graine](../../server/chronologies/styles-10-matchs.csv). Seul A9 reçoit le profil 21626-9. Référence sans style dans touches-10-matchs.csv, mêmes graines 1 à 10. Les colonnes delta soustraient cette référence à la variante.

| Moyenne par match | Sans profil | A9 avec profil |
|---|---:|---:|
| Score A | 25,9 | 32,1 |
| Score B | 23,5 | 20,3 |
| Essais | 6,3 | 6,4 |
| Passes réussies | 240,2 | 228 |
| Rucks | 197,8 | 189,5 |
| Mêlées | 19,8 | 18,7 |
| Touches | 41,6 | 39,4 |
| Pieds | 42,6 | 42,7 |
| Pénalités | 21,5 | 22,3 |

354 lectures ajustées, 64 changements de famille de geste en retirant le bonus des mêmes options, aucune erreur de décision. Les graines 1, 7 et 9 donnent les mêmes résultats. Les scores divergent fortement aux graines 8 et 10. Les trajectoires peuvent diverger après une seule décision. Cet essai ne mesure pas un avantage propre au joueur. **Verdict à corriger.** Les passes reculent et les touches restent élevées. Le profil reste optionnel.

```sh
for i in 1 2 3 4 5 6 7 8 9 10
do
  node server/chronologies/match-profil.js "$i" 21626-9
done > matchs.jsonl
node server/chronologies/bilan-styles.js < matchs.jsonl
```

## Prévoir le choix du 9 par régression logistique multinomiale

Dans le laboratoire, le tableau « Que choisira le 9 après le ruck ? » permet de déplacer le ruck, changer le chronomètre, le club et le demi. Cliquer sur « Reprendre le ruck affiché » copie le contexte de la scène. Les trois probabilités sont conditionnelles à un ruck gagné où le 9 joue le premier geste identifié. On ne prédit ni qui prendra la balle ni la réussite de la décision. Le nom de l’acteur historique sert à sélectionner le profil lorsqu’il est connu. Ce calcul est indépendant de la simulation GOAP.

[Entraînement reproductible](../../server/chronologies/logistique.py) · [Mesures](../../server/chronologies/logistique-bilan.json) · [Coefficients](../situations/modele-ruck.js)

Les 19 364 gestes de 2017–2018 servent à l’estimation. Les 16 096 de 2018–2019 servent au test. Le premier modèle utilise les variables mesurées avant le geste, dont l’abscisse, zone, segments linéaires continus pour la distance, proximité de la touche et son carré, chronomètre et période. Les modèles suivants ajoutent des indicatrices de club puis de joueur. Une catégorie inconnue n’ajoute aucun coefficient. La normalisation softmax donne les probabilités de passe, course et pied. La régularisation L2 utilise C = 0,25. Les 13 663 cas communs sont ceux où un historique du joueur existe dans la zone.

| Modèle | Brier sur tout le test | Brier sur les cas communs |
|---|---:|---:|
| Proportions individuelles lissées par zone | — | 0,18062 |
| Contexte | 0,17151 | 0,16839 |
| Contexte et club | 0,17169 | 0,16852 |
| Contexte, club et joueur | 0,17190 | 0,16878 |

Un score bas indique une meilleure prévision. Sur les cas communs, le modèle de contexte réduit le Brier de 6,77 % par rapport aux proportions individuelles lissées. L’ajout de l’identité après le club donne un écart de +0,00021, avec intervalle à 95 % de −0,00077 à +0,00125 par rééchantillonnage de 2 000 lots de matchs de test entiers, modèles fixes. Le gain de prévision individuel reste incertain. Le placement défensif, les annonces et les partenaires disponibles manquent à ces données. Ces associations ne permettent pas d’inférer une cause ou un caractère.

Environnement testé avec NumPy 2.3.5 et scikit-learn 1.8.0. Produire le fichier des coefficients sous un nouveau nom, puis comparer les prévisions Python et JavaScript après actualisation des deux fichiers générés.

```sh
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/logistique.py dossier_XML modele-ruck.js > logistique-bilan.json
node server/test-logistique.js
node server/test-interface-style.js
```
