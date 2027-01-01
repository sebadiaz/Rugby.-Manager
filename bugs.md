# Rugby Manager — bugs et fonctionnalités à terminer

Audit initial du **23 octobre 2026**. Sources examinées sur `main` au commit `4939ad06839d015b26830c8855bc52f58870becc`.

Ce fichier donne une liste opérationnelle à partir du code, de reproductions isolées, de simulations et d'un parcours de la démo. Il complète [TODO_AUDIT.md](TODO_AUDIT.md), qui conserve les preuves et l'historique détaillés, et [ROADMAP_FOOTBALL_MANAGER.md](ROADMAP_FOOTBALL_MANAGER.md), qui suit la profondeur de gestion. Ne pas supprimer leurs historiques, recréer une fonction déjà livrée ou interpréter une ancienne mesure comme l'état actuel.

## Laboratoire GOAP — observations du 13 décembre 2026

- **Fenêtre de rejeu corrigée.** Sur 35 références de graine 7, les 8 mêlées et 6 touches n’avaient encore aucun événement journalisé à 20 s. À 75 s, toutes ont produit des événements. Le mode auto prolonge ces deux phases sans accélérer le moteur.
- **Correction testée — A10 et la disponibilité pour la passe.** Sur la scène `118053-14687004` (« Au-delà des 15 m »), référence, graine 7, 75 s, A10 produit 90 événements `NO_PLAN` pour `BE_PASS_OPTION`, le premier à 44,9 s. Reproduit séparément dans les événements de l’agent. Le plan symbolique tentait HOLD_WIDTH sans ordonnée, puis bannissait cette action pendant trois secondes. L’agent utilise désormais sa cible individuelle en plein jeu et respecte le placement de phase au ruck. Sur la même scène, 0 échec BE_PASS_OPTION et 74 rapprochements sur 78 pas observés. Reproduire avec `node server/test-v4-offre-passe.js`.
- **Corrigé en branche — décision du 9.** Avant correction, les [35 références rejouées](server/chronologies/offre-passe-35.csv) ne présentent plus de NO_PLAN pour BE_PASS_OPTION. On relevait quatre refus HOLD_WIDTH sans cible pour DISTRIBUTE_BALL, tous sur A9, graine 7. Scène 118011-14394650 à 2,0 et 5,3 s, scène 118025-14486135 à 4,0 et 7,3 s. Le fait SELF_WIDE ne modifie plus RECEIVER_OPEN. Les 35 rejeux donnent zéro refus sans cible et deux NO_PLAN de plus. [Détails et test de régression](docs/SIMULATION_V4/23_CHRONOLOGIES_REELLES.md#décision-du-9).
- **À vérifier sur plusieurs graines.** Dans les 6 touches et 8 mêlées de référence, les premiers événements arrivent systématiquement à 30 s (lancer) et 44 s (flexion). Isoler l’effet des placements reconstruits, des temporisations et de la graine avant tout réglage. [Données de la campagne](server/chronologies/campagne-35.csv).

**Contre-épreuves du 18 décembre sur [main à 91df2db](https://github.com/sebadiaz/Rugby.-Manager/tree/91df2db).**

- **Offre de passe d’A10.** Rejouer la référence `118053-14687004` avec `lancer(scene, graine)`, 750 pas de 0,1 s. Compter dans les événements d’A10 les `NO_PLAN` de but `BE_PASS_OPTION`. Graines 7 / 11 / 17 : **90 / 119 / 84** sur main, **0 / 0 / 0** sur [la branche de la PR #63 à 15275c5](https://github.com/sebadiaz/Rugby.-Manager/tree/15275c5). À la graine 7, le test de branche relève 74 rapprochements effectifs vers la cible en 78 pas avec offre. Pour accepter une intégration, retrouver ces trois compteurs nuls, un déplacement effectif et un placement de ruck préservé dans les deux sens, sans imposer de passe. [Test de branche](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c5/server/test-v4-offre-passe.js).
- **Premier événement des conquêtes.** Même point d’entrée et mêmes graines, arrêt au premier événement du journal. Pour la touche `118023-14491369`, lancer à 30 s, remise rapide à 0,1 s, lancer à 30 s respectivement. Pour la mêlée `118031-14547819`, première flexion à 44 s dans les trois essais. La remise rapide est un contre-exemple à une attente universelle de 30 s. Pour évaluer le rythme, séparer remises rapides et alignements, puis faire varier la distance initiale des avants à la marque et enregistrer leur arrivée et le premier événement. Ces deux reconstitutions ne mesurent pas les durées des phases d’un match complet. [Rejeu](https://github.com/sebadiaz/Rugby.-Manager/blob/91df2db/docs/situations/rejouer.js).

## GOAP — excès de touches à expliquer (13 décembre 2026, ouvert)

Sur le moteur de `3ebfb57`, `node server/chronologies/comparer.js 10 1` donne 38,4 lancers par match en moyenne. La médiane de 39,5 dépasse celle des 242 matchs anglais (25). Dix simulations sur dix dépassent le troisième quartile réel (28) et cinq le maximum observé (39). [Mesures par graine et limites de comparaison](docs/SIMULATION_V4/23_CHRONOLOGIES_REELLES.md#mesure-goap).

**Mesure en branche.** 416 incréments et 416 lancers sur dix rencontres, dont 212 sorties au pied en jeu courant, 148 pénaltouches et 56 plaquages en touche. Six remises rapides et six attributions sans remise enregistrée. Examiner ces six interruptions, les choix de pied de type TOUCHE et les sept cartons jaunes de la graine 3. [Relevé par graine](server/chronologies/touches-10-matchs.csv).

**Contrôle hors des dix graines précédentes, 18 décembre, [91df2db](https://github.com/sebadiaz/Rugby.-Manager/tree/91df2db).** GOAP standard, graine 11, 4 800 s, pas de 0,1 s jusqu’au sifflet. Brancher [l’observateur de touches de la PR #63](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c5/server/chronologies/origines-touches.js) avant le premier tick. Sur 32 attributions, 31 incréments de `lineouts`, 31 événements `TOUCHE_LANCER`, aucune remise rapide et une attribution sans lancer (plaquage en touche à 80 min 09,4 s). Parmi les 31 lancers, 9 proviennent de pénaltouches, 7 d’un coup de pied direct, 13 d’un coup de pied après rebond et 2 d’un plaquage en touche. Le total dépasse le troisième quartile réel (28) et reste dans l’étendue mesurée. Pour valider le compteur sur cette graine, retrouver une correspondance un à un entre les 31 incréments et les lancers. L’origine de l’excès sur plusieurs matchs reste ouverte.

À vérifier avant correction : distinguer sorties en jeu courant, pénaltouches, porteurs poussés dehors, remises rapides et lancers rejoués. Contrôler chaque incrément de `lineouts` contre le fil du match et la définition Opta 6. Les données ne prouvent pas que les agents bottent trop. Rejouer sur d’autres graines et profils, sans plafonner les actions.

## Banc de phases isolées du 13 décembre 2026

Neuf nouveaux cas testent le maul, l’avantage, l’enchaînement essai–transformation et le coup d’envoi. Ils complètent les scènes déjà présentes (ruck, mêlée, touche, réception au pied). Commande : `node server/v4/banc-scenes.js --phase MAUL`, ou un identifiant exact. [Guide et limites des preuves](docs/replays/labo-situations/PHASES.md).

Aucune correction moteur ici. Priorité suivante côté maul : opposer deux scènes non injectées (pack qui avance / défense qui bloque) et enregistrer qui demande effectivement la sortie, qui joue le ballon et quand. Le test actuel d’arbitrage à l’arrêt ne démontre pas cette décision d’agent.

**Extension du même banc.** 44 cas supplémentaires : passes, ballons libres, touche rapide, jeu au pied et 50:22, marque, en-but, jeu rapide, sanctions, chrono, poussée du maul et discipline. Voir le [tableau des phases](docs/replays/labo-situations/TABLEAU-PHASES.md) pour les témoins, les limites et les prochains cas. Aucun correctif moteur n'est revendiqué.

**Situations de jeu (27 cas supplémentaires, 123 au total).** [Fixtures, observations et commandes](docs/replays/labo-situations/SITUATIONS-DE-JEU.md). Aucun changement moteur. Trois écarts reproduits :
- **Touche** (`ALIGNEMENT-APPEL-CHANGE-CIBLE`) : avec les mêmes profils et tirages, `LINEOUT_FRONT` et `LINEOUT_MIDDLE` visent tous deux le n°6 à 11,1 m (6/6). Vérifier que la cible suit l’appel effectif, pas seulement l’annonce.
- **Chandelle** (`UPUNDER-APPEL-AVANT`) : six chandelles choisies et bottées par le 9, aucune annonce `KICK_HIGH` avant la frappe. Attendu : annonce, audition locale, décision indépendante, ballon frappé seulement si l’option reste valide.
- **Largeur** (`SOUTIEN-AILE-MIROIR`) : le rôle de l’ailier éloigné du ballon n’est pas invariant lorsque le terrain tourne (3 échecs côté B). Ne pas corriger en permutant les numéros dans le test ; relire le repère de la ligne.

**Sorties négociées.** Le 10 choisit le plan, le 8 peut proposer une révision tardive, le 9 tranche et peut jouer au ras. [Contrats et onze scènes](docs/SIMULATION_V4/24_CHOIX_DE_SORTIE_NEGOCIE.md). Trois écarts suivis : dialogue ruck absent, révision du 8 entendue sans nouvelle décision tracée du 9, choix ras/passe asymétrique en miroir. Deux témoins supplémentaires : la défense qui monte peut bloquer le lâcher malgré une demande de passe ; un ailier devant le botteur ne constitue pas un chasseur prêt. Aucun changement de comportement du moteur dans cette tranche.

**Profils et adaptation (22 cas supplémentaires).** [Résultats et matrice des stratégies](docs/SIMULATION_V4/25_PROFILS_ET_PLANS_EN_MATCH.md).
- `ADAPTATION-ATTAQUE-GOAP` et `ADAPTATION-LARGEUR-GOAP` : bloc moteur mis à jour mais plan GOAP non rafraîchi. Six demandes d'occupation enregistrées, six passes au lieu du coup de pied que joue le témoin avec le plan actualisé. La consigne de largeur reste également ancienne pour l’ailier.
- `PROFILS-JAUNE-RETOUR-BALLON-VIVANT` : 6/6 réintégrations dès l'échéance du compteur alors que le jeu est encore vivant. Distinguer fin du délai, autorisation de retour et effectif.
- À modéliser séparément : qualification d'un plaquage dangereux et carton rouge, précision d’un dégagement réellement mal frappé, puis réactions tactiques à ces événements. Le témoin « touche manquée » de ce lot est une récupération adverse avant la touche, pas une mesure de mauvaise frappe. Pas de changement moteur.

## Constat d'arbitrage du 5 décembre 2026 — décisions de porteur encore prises par le moteur

### [x] FUNC-RM-032 — Sans intention `jeu` de l'agent, le porteur GOAP retombe dans l'arbre de décision LEGACY — P1

**Constat (arbitre, espion sur `choisirActionPorteur`, GOAP, graines 1 et 2, 40 min).** Le moteur tire au hasard des passes, des coups de pied par zone, du jeu au large et des contacts, et applique `piedOuvreur` au porteur `numero === 10`.

| Décision | Moteur | Agent |
|---|---|---|
| Passes | 98 et 93 | 91 et 114 |
| Coups de pied | 14 et 14 | 3 et 1 |
| Jeu au large | 11 et 11 | — |
| Contact | 13 et 22 | — |

Environ la moitié des passes et plus de 80 % des coups de pied du mode GOAP sont donc décidés à la place du joueur, contrairement aux points 3 et 6 de la règle permanente. Script : `fallback.js` (scratchpad de session).

**Acceptation.**
- En GOAP, sans intention, le porteur continue sa course et le moteur ne choisit ni passe, ni coup de pied, ni contact.
- Les agents émettent une intention à chaque décision de porteur.
- Mesurer ensuite, sans recalage, les coups de pied (43,5 par match aujourd'hui), les points et les essais.

**Essai du 5 décembre 2026 : non livré, mesures ci-dessous** (3 matchs GOAP complets par variante, graines 1 à 3).

| Variante | Points | Essais | Coups de pied | Passes |
|---|---|---|---|---|
| Repli coupé, lecture par défaut (`lirePorteur`) | 34 à 50 | 3 à 5 | 8 à 13 | 326 à 423 |
| Repli coupé, projection (`projection: true`, doc 21) | 59 à 104 | 6 à 15 | 24 à 33 | 170 à 261 |
| Projection seule, repli conservé | 49 à 111 | 5 à 14 | 27 à 35 | 218 à 291 |

- **Lecture par défaut.** `lirePorteur` renvoie volontairement « rien » dans les lectures serrées pour laisser le moteur décider. Une fois le repli coupé, le porteur ne tape presque plus. Ce n'est pas livrable : le projet refuse un patch où il n'y a presque aucun coup de pied.
- **Projection.** Elle décide sans seuil et sait tout évaluer, y compris la chandelle ajoutée dans l'essai. Mais elle surévalue les courses : les scores explosent, et ce défaut existe déjà quand le repli est conservé.
- **Conclusion.** Il faut d'abord calibrer les GESTES projetés : course, contact et plaquage projetés contre la physique du moteur (G84). Ensuite seulement on pourra activer la projection par défaut et couper le repli.
- **Diff de l'essai conservé** (chandelle comme geste et option projetée évaluée avec l'arbitrage du moteur, repli coupé) : `func-rm-032-essai.patch`, dans le scratchpad de la session.

**Corrigé le 6 décembre 2026** (doc 21 § 10).
- **Repli coupé.** En GOAP, sans décision du porteur, il garde le ballon et court ; le moteur ne choisit plus pour lui. La projection est active par défaut (`projection: false` pour l'ancienne lecture). Nouveau geste `chandelle`.
- **Diagnostic.** La course projetée était juste : sur 505 courses choisies, 6,7 m promis contre 5,9 m réels. Les essais venaient de la DÉFENSE : après chaque passe, les défenseurs qui plaquaient le passeur se voyaient interdits de plaquer pendant 1 s. Leur action était abandonnée faute de porteur pendant le vol, et l'abandon était compté comme un échec. Le receveur filait sans opposition, souvent jusqu'à l'en-but, sans un seul plaquage manqué.
- **Corrections, côté agent défenseur, sans rien imposer :**
  - ce plaquage abandonné à cause d'une passe n'interdit plus rien ;
  - un plaquage refusé faute de porteur (ballon en vol) n'interdit plus rien ;
  - un ballon attrapé ou un nouveau porteur fait réévaluer le but tout de suite.
- **Consigne par défaut** « notre moitié » : 35 → 30 m (doc 21 § 8, choix du propriétaire), pour revenir dans la fourchette de coups de pied.
- **Mesure (4 matchs GOAP complets) :**

  | Par match | Valeur | Repère |
  |---|---|---|
  | Points | 58 (36 à 86) | 25 à 70 |
  | Essais | 7,3 (3 à 12) | 2 à 8 |
  | Coups de pied | 37 | 30 à 80 |
  | Passes | 218 | — |
  | Plaquages | 244 | — |

- **Reste.** Les essais sont dans le haut de la fourchette et varient fortement d'une graine à l'autre. Voir aussi FUNC-RM-033 (passes ignorées par le moteur).

### [ ] FUNC-RM-034 — À la sirène, le moteur force encore le coup de pied en touche d'un porteur n°9 à 15 (GOAP) — P2

**Constat (arbitre, 6 décembre 2026).** Dans `choisirActionPorteur` (bloc « SONNERIE », loi 5.7), le moteur impose `KICK` en touche à un porteur `numero >= 9`, avant de lire l'intention de l'agent. C'est une décision prise à la place du joueur, et elle lit le numéro (points 1 et 3 de la règle permanente).

**Acceptation.**
- En GOAP, l'agent qui sait que la sirène a sonné, et connaît le score, choisit lui-même de sortir le ballon ou de jouer.
- LEGACY est inchangé.

**Reproduction moteur du 11 décembre, [main à 89fdcab](https://github.com/sebadiaz/Rugby.-Manager/blob/89fdcab/engine/rugby-engine.js#L4494-L4512).** Graine 4, GOAP, seconde période, équipe du porteur en tête 10–0. Placer le porteur à mi-terrain, défenseur à 20 m, injecter une intention de course avec `setAgentIntent`, puis appeler `choisirActionPorteur`. Avant la sirène, les 8, 9 et 10 des deux camps obtiennent `RUN_AGENT`. À la sirène, les deux 8 obtiennent `RUN` et les quatre 9/10 obtiennent `KICK` en touche. Critère complémentaire : à situation et décision identiques, permuter ces maillots et vérifier que la course demandée peut être exécutée. Cette scène isole l’arbitrage moteur d’une intention déjà émise.

**Autres réserves de l'arbitre à suivre.**
- La course par défaut, sans décision de l'agent, ne doit pas choisir la trajectoire à sa place.
- `_designerAvantLance` dans les combinaisons de lancement.
- Pas de recalage sur les totaux : ne toucher qu'aux consignes et aux gestes.

### [x] FUNC-RM-033 — Le moteur ignorait les passes décidées par le porteur GOAP pendant 1,8 s après chaque réception — P2

**Constat initial (erroné).** On pensait que le porteur ne décidait que dans les 0,35 s suivant la réception. En réalité, `ball.age` est l'âge de la dernière VUE du ballon, et le porteur redécide en continu : 321 décisions après 0,5 s de course sur 20 min.

**Vrai défaut.** Le moteur refusait les passes que le porteur demandait : 429 ticks refusés sur 2 graines × 20 min.
- **Fenêtre d'enchaînement (295 ticks).** `!(porteur._enchaine > 0)` interdisait toute passe d'agent pendant 1,8 s après une réception, identique pour tous. Ce reste de LEGACY servait au contraire à *favoriser* l'enchaînement. C'était une valeur forfaitaire, contraire au point 6.
- **Receveur invalide (170 ticks).** La projection envisageait des passes de plus de 25 m, que le moteur refuse.

**Corrigé le 6 décembre 2026.**
- **Prise de balle.** Le receveur repasse dès qu'il a sécurisé le ballon. Le temps se compte depuis la RÉCEPTION réelle, en fin de vol (réserve de l'arbitre : d'abord compté depuis le lancer, il était mangé par le vol). Il dépend de SES mains : 0,25 + 0,5 × (1 − passe/100) s, soit 0,35 s à 80 et 0,55 s à 40. C'est une hypothèse de geste, à calibrer. Contrôle en match : passes enchaînées à 0,4 s pour une prise de 0,33 s, à 0,7 s pour 0,63 s.
- **Projection.** Une passe de plus de 25 m n'est plus une option (règle du moteur).
- **Résultat.** Il reste 116 ticks refusés, pour des causes légitimes : sortie de ruck, sirène, receveur couché.
- **Mesure (4 matchs GOAP complets) :**

  | Par match | Avant | Après |
  |---|---|---|
  | Points | 58 | 64 |
  | Essais | 7,3 | 9 (8 à 10) |
  | Coups de pied | 37 | 41 |
  | Passes | 218 | 270 |
  | Rucks | — | 204 |
  | Plaquages | 244 | 239 |

- **Reste.** Les essais passent au-dessus de la fourchette (2 à 8), parce que l'attaque est débloquée face à une défense encore bridée. La cause principale est BUG-RM-023 : rien n'est recalé ici, c'est la défense qu'il faut rendre juste.

### [ ] BUG-RM-023 — Sortie de ruck GOAP : 4 s d'indisponibilité pour TOUS les joueurs à 6 m, et plaquage instantané jusqu'à 2,6 m — P1

**Comparaison du 11 décembre — dernier relayeur disponible.** Même [banc de scènes](https://github.com/sebadiaz/Rugby.-Manager/blob/f5d2ac9/server/v4/banc-scenes.js#L478-L492) exécuté contre les moteurs [main à 89fdcab](https://github.com/sebadiaz/Rugby.-Manager/tree/89fdcab) et [branche à f5d2ac9](https://github.com/sebadiaz/Rugby.-Manager/tree/f5d2ac9). Dans `RELAIS-8-SEUL`, ruck protégé, 8 libre à la base, durée injectée de 1,5 s, fautes désactivées, graines 3/5/7 et deux sens. Sur main, 6 ballons injouables sur 6 : le 8 passe de `DISTRIBUTE_BALL` à `SECURE_RUCK`, aucune action de sortie acceptée. Sur la branche, le 8 sort le ballon et agit 6 fois sur 6. Contrôle `RELAIS-8-9-ARRIVE` avec le 9 à 8 m : sa présence ne change jamais le score maximal de liaison du 8 sur main ; elle l’augmente dans les six scènes sur la branche. Pour accepter cette partie, conserver les deux résultats de la branche après intégration, dans les deux sens. L’indisponibilité des gardes et la portée de plaquage restent à traiter séparément.

**Constat (6 décembre 2026).** Deux valeurs forfaitaires se compensent, contraires au point 6 de la règle permanente.
- **Indisponibilité forfaitaire.** `_imposerRecuperationRuck` rend indisponibles pendant 4 s TOUS les joueurs à moins de 6 m du ruck, liés ou non. Un garde ou un pilier du ruck, debout et jamais lié, ne peut plus plaquer. Trace (graine 1, 577 s) : le n°12 A, à 0,6 m du porteur, a son plaquage refusé (`NOT_AVAILABLE`) et laisse partir un essai de 45 m.
  - Mesure (4 graines de 20 min) : 11 essais, dont 7 en solitaire de plus de 35 m, aucun plaquage manqué.
- **Plaquage instantané.** Côté GOAP, le plaquage est instantané sous 2,6 m et possible jusqu'à 3,7 m (`_contactPlaquageGOAP`, `rayonPlaquage`). La projection du porteur, elle, suppose un contact à 1,5 m.
- **Essai de correction, non livré.** Limiter l'indisponibilité aux joueurs réellement engagés (liés, gratteur, au sol). Les essais tombent à 1,9 par 20 min (repère 1,6), mais il y a alors 158 rucks et 213 plaquages par 20 min. Le porteur qui sort le ballon est plaqué en moyenne 0,38 s après, à 2,2 m, sans avoir pu passer (38 cas sur 52).
- **Second essai (6 décembre 2026), non livré.** Patch de travail conservé hors dépôt.
  - **Contenu de l'essai :**
    - récupération limitée aux joueurs engagés ;
    - portée de plaquage tirée de la taille du plaqueur (0,5 × taille + 0,6 m), la même dans le moteur, la projection, le placement et l'interception ;
    - ligne de hors-jeu de la défense au pied le plus en arrière de SES joueurs liés au ruck, dans le moteur comme dans la perception (`enJeu`, `onside`).
  - **Résultat (20 min, plusieurs graines) :** environ 3,5 essais, 108 rucks et 173 plaquages. C'est trop, pour un repère d'environ 45 rucks par 20 min.
  - **Cause trouvée.** À chaque sortie de ruck, la défense compte 0 joueur lié (`liésDef=0`, recul 0,00 m). Les défenseurs GOAP ne se lient jamais au ruck, seuls les attaquants le font (réserve connue de l'arbitre). La ligne « pied le plus en arrière » reste donc sur le ballon : des défenseurs attendent à 0,1 à 0,5 m de la ligne, à 0,9 à 2,4 m du relayeur, qui est plaqué avant de pouvoir passer.
  - **Suite.** D'abord, le défenseur qui le choisit (gratteur, pousseur) doit pouvoir se lier au ruck (`BIND_RUCK` côté défense, selon ses caractéristiques). Ensuite seulement, on reprend la ligne au pied le plus en arrière et la portée tirée de la taille. Ne pas recaler l'indisponibilité pour compenser.
- **Troisième essai (8 décembre 2026) : contre-ruck choisi par le défenseur, branche `claude/sharp-faraday-2c0k9h`, NON fusionné.** Portée de plaquage et temps d'indisponibilité inchangés ; LEGACY inchangé.
  - **Relecture des deux séquences (graine 9, pas de 0,1 s).** Sur `da56e56` : à 24:23, B13 plaque A15 puis garde (`GUARD_PILLAR_OPEN`, puis `CLOSE_GAP`) et sort à 3,07 m ; à 30:19, B11 part couvrir le fond. Aucun défenseur lié, aucun grattage, sortie par A9. Sur main, ces chronos ne montrent plus les mêmes actions : **les séquences sont déplacées**. Elles ont donc été rejouées en scène contrôlée, à partir de l'état historique juste après le plaquage (positions, vitesses, caractéristiques ; plaquage recréé par `_plaquerSurPlace`) :
    - **24:23.** B13 (relevé à +0,8 s) perçoit un ballon exposé pendant ~1,9 s, sans risque ; il pèse DEFEND 43 contre CONTEST_BREAKDOWN 41 (profil contest 0,1, grattage 0,63). C'est un choix pondéré serré, pas un blocage. Le seul autre défenseur proche, B8, voit trois attaquants autour du ballon et garde le bord. A7 et A8 se lient à +3,4 s, A9 sort à +3,8 s et passe au 14. Le résultat est **identique avant et après le patch** (même sortie, octet pour octet) : dans cette scène, aucun défenseur n'a d'intérêt à se lier.
    - **30:19.** B11 choisit COVER_BACKFIELD 47 (contre CONTEST 25). B12, lui, choisit de gratter et pose les mains à +1,9 s, avant le soutien (+3,1 s). Le moteur ne donne pas le turnover, A9 sort à +3,8 s, puis A8 est plaqué à +4,9 s. Identique sur main et avec le patch : sur main, ce cas n'est plus un abandon du ballon exposé.
  - **Contenu du patch.**
    - **Agent.** `CONTESTER AU SOL` a deux gestes. Gratter (mains) tant que le ruck n'est pas formé, ou si le joueur a déjà légalement les mains. Sinon, se lier et pousser (`BIND_RUCK`, contre-ruck, loi 15.10). Le geste se choisit sur la lecture du ruck par le joueur.
      - Priorité du contre-ruck : 32 × préférence de ruck (déformée par le déblayage) + 60 × avantage de poussée **perçu**. L'avantage compare les gabarits vus des corps engagés, ou arrivant avant lui, de chaque côté ; si un gabarit est inconnu, on compte les corps.
      - DEFEND (garder, rester dans la ligne) reste en concurrence, et le sélecteur garde son engagement et son hystérésis.
      - Aucun numéro, aucun quota. Les poids sont des hypothèses.
    - **Moteur.** S'il n'y a pas de grattage et qu'au moins un défenseur est **lié**, un tirage de probabilité max(0, (D−A)/(D+A)) décide si le ballon est poussé de leur côté (D et A : `forceMaul` des seuls liés). Sans défenseur lié, il n'y a aucun tirage de plus. Événement « Contre-ruck ».
    - **Ligne de hors-jeu (loi 15.4), défense.** Elle passe par le défenseur lié le plus en arrière, ou par le ballon si aucun n'est lié. Elle est la même dans le moteur (`_ligneHorsJeuRuck`, arbitre à 0,5 m) et dans la perception (`ligneHorsJeuRuck`, joueur à 0,3 m).
  - **Corrections demandées par l'arbitre (validé avec réserves).**
    - Le moteur refuse la liaison d'un plaqueur pas encore relevé (`solVisuel`, loi 15.5), et celle d'un défenseur placé devant la ligne de son camp (pas de hors-jeu « blanchi » par la liaison).
    - La ligne de hors-jeu est bornée à la ligne de but.
    - La documentation est à jour : `docs/REGLES_RUGBY.md` §3.
    - Entrée latérale toujours acceptée : il n'y a pas de porte d'entrée au ruck, simplification déjà déclarée.
  - **Ligne côté attaque.** Elle reste au ballon. Le moteur laisse le ballon au point de plaquage, devant les attaquants liés, qui se placent 0,5 à 1,3 m derrière. Appliquer la loi 15.4 à l'attaque mettait hors-jeu, à ses propres yeux, le joueur qui vient jouer le ballon à la base. Mesuré : replis BECOME_ONSIDE de l'attaque ×2,5, passes de 58 à 28 sur 20 min. C'est un **défaut de géométrie du moteur, distinct de la correction** : il faudrait modéliser le ballon présenté derrière les pieds.
  - **Ruck formé trop tôt.** Ce cas n'est pas observé dans les deux scènes : le ruck n'est formé que par un attaquant réellement lié (+3,1 et +3,4 s). Il reste un défaut distinct : le moteur passe en phase `RUCK` dès le plaquage, et compte donc un « ruck » à chaque plaquage, avant toute liaison.
  - **Tests.** Fichier `server/test-v4-contre-ruck.js`, 15 sur 15, sur des rucks réels modifiés, en miroir A et B. Il couvre :
    - le ballon exposé avec soutien tardif (jamais de mains avant d'être relevé) ;
    - le soutien rapide avec ruck formé (plus de mains) ;
    - le défenseur qui choisit de se lier et qui pousse (contre-ruck possible, jamais forcé) ;
    - le défenseur en infériorité, qui garde ;
    - la mauvaise entrée et le joueur au sol, refusés ;
    - une ligne identique pour le moteur et la perception, qu'un défenseur non lié ne déplace pas ;
    - le relayeur qui joue face à des défenseurs hors-jeu ;
    - la résolution du moteur (domination, équilibre, aucun tirage sans lié).

    `test-v4-grattage` (7 sur 7) et `test-v4-liaison-ruck` (4 sur 4) passent. **`test-v4-ruck-release` échoue** : 68 sorties de ruck sur les 20 premières minutes des graines 1 et 2, pour un seuil de 80 (86 sur main). Le seuil n'est pas baissé.
  - **Mesures par match** : 80 min, pas de 0,1 s, mêmes graines, avant (main 1136e79) puis après. Graines 1 à 9 ; les graines 1, 2 et 9 étaient demandées.

    | Graine | Rucks avec liaison défensive | Grattages réussis | Contre-rucks gagnés | Ballons injouables | Relayeurs plaqués avant leur 1re action | Essais |
    |---|---|---|---|---|---|---|
    | 1 | 0 → 33 | 7 → 4 | 0 → 0 | 3 → 4 | 12 → 15 | 9 → 4 |
    | 2 | 0 → 44 | 5 → 12 | 0 → 1 | 5 → 5 | 23 → 27 | 10 → 3 |
    | 9 | 0 → 39 | 3 → 7 | 0 → 1 | 1 → 3 | 6 → 11 | 4 → 8 |
    | 3 | 0 → 28 | 5 → 2 | 0 → 0 | 2 → 6 | 38 → 29 | 9 → 7 |
    | 4 | 0 → 40 | 4 → 8 | 0 → 1 | 6 → 8 | 24 → 38 | 8 → 11 |
    | 5 | 0 → 33 | 6 → 10 | 0 → 0 | 3 → 11 | 27 → 34 | 8 → 7 |
    | 6 | 0 → 32 | 6 → 8 | 0 → 2 | 5 → 6 | 24 → 24 | 10 → 6 |
    | 7 | 0 → 28 | 8 → 6 | 0 → 1 | 6 → 10 | 38 → 28 | 11 → 7 |
    | 8 | 0 → 38 | 7 → 0 | 0 → 0 | 12 → 6 | 22 → 28 | 4 → 3 |
    | **Moyenne** | **0 → 35,0** | **5,7 → 6,3** | **0 → 0,7** | **4,8 → 6,6** | **23,8 → 26,0** | **8,1 → 6,2** |

    Les autres moyennes bougent aussi : rucks 205 → 195, sorties 189 → 176, plaquages 239 → 229, pénalités de ruck 16,6 → 15,7.
  - **Verdict : bug toujours ouvert.**
    - **Ce qui marche.** Les défenseurs choisissent maintenant de se lier, sur environ 18 % des rucks, et le contre-ruck existe sans être forcé.
    - **Ce qui ne s'améliore pas.** Le problème visé ne recule pas : les relayeurs plaqués avant leur première action passent de 23,8 à 26,0 par match. Les ballons injouables augmentent (4,8 → 6,6) et les sorties de ruck baissent.
    - **Diagnostic (graine 9, patch final).** Sur les 11 relayeurs plaqués, aucun ne l'est par un défenseur qui était lié au ruck précédent. Dans 9 cas sur 11, aucun défenseur n'était lié à ce ruck : le plaqueur est un défenseur non lié, resté au ras de la ligne du ballon. La ligne ne recule que dans les rucks avec liaison (environ 1 sur 5), donc la liaison seule ne libère pas le relayeur.
    - **Non élucidé.** Il reste à établir pourquoi les injouables et les relayeurs plaqués augmentent en moyenne. Une version intermédiaire, avec la ligne 15.4 appliquée aussi à l'attaque, faisait ramasser des avants à la place du 9 ; elle a été retirée.
    - **Écart d'essais.** La baisse des essais (8,1 → 6,2) est un effet mesuré, pas un objectif. Elle n'est pas significative au vu de la dispersion entre graines.
- **Quatrième essai (9 décembre 2026) : pousser quand c'est utile, poussée réelle prouvée. Branche `claude/sharp-faraday-2c0k9h`, NON fusionné.** Objectif : non pas plus de joueurs « liés », mais un défenseur qui choisit de pousser quand c'est utile, et une poussée qui a un effet réel. Portée de plaquage, temps d'indisponibilité et LEGACY inchangés.
  - **Point de départ vérifié (main `1136e79`, graine 9, pas de 0,1 s).** Aucun défenseur lié sur les 17 premières sorties de ruck, aucune demande de liaison défensive. Deux défauts du troisième essai sont corrigés :
    - la liaison défensive passait par CONTEST_BREAKDOWN, un but de grattage ;
    - le moteur comptait dans la force du ruck tout avant numéroté de 1 à 8 à moins de 8 m, lié ou non. Un turnover ne prouvait donc pas qu'une poussée avait pesé.
  - **Agent.**
    - **Nouveau but `COUNTER_RUCK` (G52), réalisé par `BIND_RUCK`.** `SECURE_RUCK` reste réservé à l'équipe en possession. Le but est applicable quand, à ses yeux, un attaquant est lié au-dessus du ballon et que le défenseur n'a pas les mains dessus. Sa priorité vaut 32 × goût du regroupement + 60 × avantage de poussée **perçu** (poids : hypothèses). DEFEND reste en concurrence.
    - **Avantage perçu.** Il compare les masses vues des corps liés, ou arrivant avant que sa propre liaison soit faite. L'horizon vaut son temps d'arrivée plus la durée du geste `BIND_RUCK` du catalogue d'actions (0,8 s, la même pour tous : hypothèse d'ingénierie, le moteur lie le joueur dès son arrivée). Un joueur debout près du ballon mais non lié (le 9 à la base) ne pousse pas.
    - **Grattage.** `CONTEST_BREAKDOWN` ne vise plus que le grattage : ballon exposé, ruck non formé à ses yeux, ou mains déjà posées. Sa formule d'origine est rétablie.
  - **Moteur (GOAP seulement).**
    - **Force du ruck.** Seuls pèsent les joueurs réellement engagés au-dessus du ballon, quel que soit leur numéro : liés, ou gratteur debout les mains sur le ballon.
    - **Bilan de résolution (`_bilanRuck`).** Le moteur garde, pour chaque ruck résolu :
      - les liés de chaque camp ;
      - la contribution de chacun ;
      - la probabilité et le tirage du contre-ruck ;
      - l'issue : conservé, grattage, contre-ruck ou injouable.
    - **Tirage isolé (`_tirageContreRuck`).** Le tirage du contre-ruck est séparé des autres tirages, ce qui permet aux tests de le fixer.
    - **Formation au sens de la loi 15.2 (`_ruckFormeLoi`).** Le ruck est formé quand un attaquant est lié ET un défenseur debout au contact ; la phase interne `RUCK` ne suffit pas.
  - **Lois 14 et 15.** Ruck formé (15.2) : il faut un joueur de chaque camp ; la phase interne et la seule liaison d'un attaquant ne suffisent pas. Le défenseur qui arrive sur un attaquant déjà lié forme le ruck par son propre contact, donc pas de mains (15.11). Le gratteur arrivé avant la formation peut continuer. Contre-ruck par la poussée : loi 15.10. Entrée debout : 15.5. Ligne : 15.4, côté défense seulement (limite de géométrie déjà documentée).
  - **Preuve contrôlée (`server/test-v4-contre-ruck.js`, 21 sur 21 ; miroir A/B, 6 graines chacune).** Deux scènes de même géométrie au point de contact :
    - l'attaquant X (90 kg) lié au-dessus du ballon, avec le 9 à la base ;
    - le défenseur P (110 kg) déjà lié ;
    - le sujet S (112 kg) debout, de son côté, à 1,6 m.

    Seul change le soutien attaquant Y (118 kg, à 4 m). Toute la chaîne est tracée.
    - **Scène POUSSE, Y au sol.** S lit un avantage de 0,42 à 0,64 et choisit COUNTER_RUCK. Il exécute BIND_RUCK, transmet l'intention `lier`, et le moteur accepte la liaison. Sa force entre dans le bilan.
      - **Effet contrefactuel :** au même tirage, fixé entre la probabilité sans lui et la probabilité avec lui, le ballon change de camp seulement parce qu'il a poussé. Par exemple, P seul donne 0,50 et P + S donnent 0,72. Résultat : 6 sur 6 dans chaque miroir.
    - **Scène GARDE, Y court vers le ballon.** S voit l'avantage baisser (même graine) et choisit DEFEND : aucune intention de liaison, aucune contribution à la poussée, pas de contre-ruck. Résultat : 6 sur 6 dans chaque miroir.
    - **Tests séparés pour la formation du ruck :**
      - ballon exposé : mains légales ;
      - le gratteur seul ne forme pas le ruck ;
      - attaquant seul lié : pas de ruck ;
      - ruck formé : un joueur de chaque camp.
    - **Sur main `1136e79`, le test échoue (6 sur 21) pour la raison attendue.** Scène POUSSE : « but choisi : COUNTER_RUCK ; obtenu DEFEND ». Scène GARDE : le moteur ne rend aucun compte des poussées, et un avant non lié y pèse.
  - **Cas historiques de la graine 9.** Rejoués depuis la photo prise sur `da56e56` : le déroulé est identique sur main et avec le patch.
    - **24:23.** Ballon exposé environ 3 s. B13 choisit DEFEND (choix de grattage pondéré, inchangé). Quand A7 se lie, B8 voit trois attaquants : avantage nul, il garde. A9 sort à +3,8 s.
    - **30:19.** B12 gratte sans turnover. Au ruck suivant (+5,4 s), B4 (0,68 m) et B12 voient A6 lié et A7 arriver : avantage nul, ils défendent.

    Dans le match complet, les deux chronos ne montrent plus ces phases, sur main comme sur le patch. Les 17 premières sorties de la graine 9 restent sans liaison défensive : aucune n'offrait d'avantage de poussée.
  - **Dix matchs complets** : avant = main `1136e79`, après = patch. 80 min, pas de 0,1 s, GOAP, graines 1 à 10, réglages identiques. « Poussée effective » = ruck où un défenseur lié figure dans les contributions de force du bilan moteur.

    | Graine | Rucks avec liaison défensive | dont poussée effective | Grattages réussis | Contre-rucks gagnés | Ballons injouables | Relayeurs plaqués avant leur 1re action | Essais |
    |---|---|---|---|---|---|---|---|
    | 1 | 0 → 4 | 0 → 4 | 7 → 5 | 0 → 1 | 3 → 4 | 12 → 14 | 9 → 3 |
    | 2 | 0 → 5 | 0 → 5 | 5 → 11 | 0 → 2 | 5 → 5 | 23 → 23 | 10 → 5 |
    | 3 | 0 → 3 | 0 → 3 | 5 → 3 | 0 → 0 | 2 → 4 | 38 → 24 | 9 → 11 |
    | 4 | 0 → 7 | 0 → 7 | 4 → 8 | 0 → 1 | 6 → 6 | 24 → 25 | 8 → 6 |
    | 5 | 0 → 4 | 0 → 4 | 6 → 6 | 0 → 1 | 3 → 2 | 27 → 25 | 8 → 7 |
    | 6 | 0 → 8 | 0 → 6 | 6 → 8 | 0 → 2 | 5 → 3 | 24 → 21 | 10 → 6 |
    | 7 | 0 → 7 | 0 → 7 | 8 → 8 | 0 → 2 | 6 → 6 | 38 → 36 | 11 → 6 |
    | 8 | 0 → 7 | 0 → 7 | 7 → 4 | 0 → 1 | 12 → 3 | 22 → 15 | 4 → 3 |
    | 9 | 0 → 7 | 0 → 6 | 3 → 3 | 0 → 1 | 1 → 3 | 6 → 7 | 4 → 9 |
    | 10 | 0 → 6 | 0 → 4 | 6 → 3 | 0 → 0 | 5 → 3 | 24 → 32 | 4 → 5 |
    | **Moyenne** | **0 → 5,8** | **0 → 5,3** | **5,7 → 5,9** | **0 → 1,1** | **4,8 → 3,9** | **23,8 → 22,2** | **7,7 → 6,1** |

    - **Autres moyennes :** rucks 205,5 → 186,8 ; sorties 189,2 → 170,6 ; plaquages 240,3 → 222,5 ; pénalités de ruck 16,6 → 18,4.
    - **Écarts appariés (± 2 erreurs types) :** essais −1,6 ± 2,2 ; relayeurs plaqués −1,6 ± 3,7 ; injouables −0,9 ± 2,0 ; grattages +0,2 ± 1,9. Aucun n'est établi sur 10 matchs.
    - Le troisième essai liait 35 défenseurs par match, en majorité sans effet. Celui-ci en lie 5,8, presque toujours (5,3) avec une contribution réelle. Les 11 contre-rucks gagnés n'existent que par des défenseurs liés : sans liaison défensive, le moteur ne fait aucun tirage.
  - **Tests de non-régression.** Tous passent :

    | Test | Résultat |
    |---|---|
    | `test-v4-contre-ruck` | 21/21 |
    | `test-v4-grattage` | 7/7 |
    | `test-v4-liaison-ruck` | 4/4 |
    | `test-v4-ruck-release` | 90 sorties, seuil 80 (main 86) ; il échouait au troisième essai |
    | `test-v4-goals` | OK |
    | `test-v4-troisiemes-lignes` | OK |
    | `test-v4-personnalite` | OK |
    | `test-v4-agent-controller` | OK |
    | `test-v4-goals-actions-doc` | 52 buts |
    | `test-v4-browser-bundle` | OK |
    | `test-v4-top14-micro-actions` | OK |

    - **Mesure de `test-v4-troisiemes-lignes` corrigée.** La tendance « bons gratteurs » compte désormais les ballons gagnés **au ruck**, comme le dit son intitulé ; le seuil n'est pas touché. Elle comptait tous les turnovers, dont les touches volées, qui dépendent du seul déroulé : 10 contre 2 sur ce banc. Mesure au ruck : 9 contre 1 grattages.
  - **Commandes reproductibles.**
    - Tests : `node server/test-v4-contre-ruck.js`.
    - Mesure d'un match : `node server/mesure-bug-rm-023.js match <graine> 4800`.
    - Version avant : `git worktree add /tmp/avant 1136e79`, puis la même commande avec `R=/tmp/avant/engine/`.
    - Rejeux historiques :
      1. Photo sur `da56e56` : `R=<da56e56>/engine/ node server/mesure-bug-rm-023.js photo /tmp/photo9.json`.
      2. Rejeu de 24:23 : `node server/mesure-bug-rm-023.js rejeu /tmp/photo9.json 1463.4 B13`.
      3. Rejeu de 30:19 : `node server/mesure-bug-rm-023.js rejeu /tmp/photo9.json 1819 B11`.
  - **Limites.**
    - L'horizon d'arrivée et les poids (32, 60) sont des hypothèses d'ingénierie.
    - La vitesse perçue d'un joueur vient de son orientation, avec le délai de perception : un soutien qui vient de changer de direction peut être mal lu.
    - Le contre-ruck se tranche en une fois à la sortie du ruck : il n'y a pas de poussée progressive du ballon.
    - La ligne 15.4 n'est toujours pas appliquée à l'attaque (géométrie du ballon).
    - Le moteur entre en phase `RUCK` dès le plaquage ; seul `_ruckFormeLoi` dit la formation au sens de la loi.
    - Rucks et sorties baissent d'environ 9 %, et les pénalités de ruck montent un peu ; l'effet n'est pas établi sur 10 matchs.
    - **Après l'arbitrage (validé avec réserves).** Deux écarts ont été corrigés :
      - `_ruckFormeLoi` suit désormais 15.2 : un défenseur debout au contact suffit, lié ou non (E1) ;
      - il n'y a plus de tirage de contre-ruck sans attaquant lié, un cas jamais observé (E2).

      Deux écarts restent dans l'ancien code et ne sont pas traités ici :
      - `forceMaul` lit encore le numéro quand la masse manque (E3) ;
      - les commentaires de `_tickRuck` citent d'anciens numéros de loi : 15.12, 15.9 et 15.16, au lieu de 15.11, 15.6 et 15.19 (E5).

      `test-invariants` est à relancer en entier avant toute fusion.
  - **Verdict.**
    - **Le contre-ruck est démontré.** Le défenseur choisit de pousser quand c'est utile, la liaison est légale, et la poussée a un effet réel prouvé par le contrefactuel.
    - **BUG-RM-023 reste ouvert.** Ses critères d'acceptation, indisponibilité de 4 s pour tous à 6 m et portée de plaquage, ne sont pas traités : la demande l'interdisait ici. Les relayeurs plaqués avant leur première action (22,2 par match) ne reculent pas de façon établie.
- **Cinquième essai (10 décembre 2026) : indisponibilité et portée, mesuré puis NON livré.** Point de départ : `b6cb16a`, 20 min, graines 1, 2 et 9 cumulées, pas de 0,1 s.

  | Version | Essais | Relayeurs plaqués avant d'agir | Rucks |
  |---|---|---|---|
  | `b6cb16a` | 9 | 68 | 287 |
  | + seuls les joueurs liés ou ayant les mains sur le ballon se dégagent, en 0,6 à 1,8 s selon leur agilité | 9 | 302 | 470 |
  | + contact seulement à la portée du plaqueur (0,5 × taille + 0,6 m) | 18 | 112 | 270 |

  - **Lecture.** Libérer les gardes et piliers non liés fait plaquer le relayeur presque à chaque sortie. Réduire la portée ouvre la ligne : environ 24 essais par match. Les deux réglages ne font que déplacer le défaut. Comme demandé plus haut, l'indisponibilité n'est pas recalée pour compenser.
  - **Cause mesurée (graine 2, dégagement des seuls engagés).** Le relayeur est plaqué 0,1 s (médiane) après la sortie, à 0,4 m du ballon. Le plaqueur est un défenseur non lié, à 2,3 m à la sortie, qui se tient **légalement** à 1,5 m de son côté du ballon. Le plaquage GOAP est instantané sous 2,6 m.
  - **Défaut de fond : la géométrie du ruck.** Le moteur réduit le ruck à un point : le ballon reste au point de plaquage, et le relayeur le prend sur ce point. Dans un vrai ruck, le ballon est présenté derrière les pieds des attaquants liés et du plaqué. La ligne défensive passe par le pied le plus en arrière de la défense, au-delà des corps. Le 9 se trouve donc à 2 ou 3 m de corps plus loin des gardes. C'est la même limite qui empêche d'appliquer la loi 15.4 à l'attaque (troisième essai).
  - **Prochaine étape.** Modéliser la profondeur du ruck : position du ballon à la base, derrière le dernier attaquant lié, et ligne défensive au-delà des corps au sol et liés. C'est un préalable. Ensuite seulement : dégagement des seuls engagés, puis portée tirée de la taille, avec des mesures sur 10 matchs.
- **Sixième essai (10 décembre 2026) : profondeur, contact physique et écran des corps, prototypes NON livrés.** Moteur de `537a5fe` copié hors du dépôt ; matchs de 1 200 s (`node mesure.js <graine> 1200`), graines 1, 2 et 9 cumulées.
  - **Profondeur mesurée.** À la sortie (graine 2), l'attaquant lié le plus en arrière se tient 1,3 m derrière le ballon (médiane ; 1,0 à 1,4 m). Aucun défenseur n'est lié. Le défenseur non lié le plus proche du ballon est à 1,5 m en médiane, à 0,6 m pour le premier quart. Il n'est ni lié ni au ballon, mais au contact au-dessus de lui, de son côté : c'est déjà ce que retient `_ruckFormeLoi` pour juger le ruck formé.
  - **Prototypes, tous en GOAP seulement :**
    - **D** : dégagement des seuls engagés (liés ou mains sur le ballon), en 0,6 à 1,8 s selon l'agilité (cinquième essai) ;
    - **P** : portée de contact physique. Plus de contact instantané sous 2,6 m. Le contact se fait si `distance − vitesse de fermeture × 0,3 s ≤ bras`, avec `bras = 0,5 × taille + 0,6 m` du plaqueur et 0,3 s de plongeon. La fermeture est la vitesse relative qui rapproche les deux joueurs. Plafond inchangé : `rayonPlaquage` 3,7 m ;
    - **C** : un défenseur au contact au-dessus du ballon à la sortie (debout, de son côté, à 1,5 m au plus) est pris dans le ruck, il se dégage aussi ;
    - **E** : écran des corps. Pas de contact si un joueur au sol ou en dégagement se trouve sur le segment plaqueur–porteur, à moins de 0,35 m.

  | Version | Essais | Rucks | Sorties | Relayeurs plaqués avant d'agir | dont sous 1 s | Plaquages | Grattages |
  |---|---|---|---|---|---|---|---|
  | `537a5fe` | 9 | 287 | 237 | 68 | 37 | 358 | 22 |
  | D + P | 11 | 359 | 305 | 176 | 171 | 494 | 12 |
  | D + P + E | 9 | 334 | 287 | 162 | 151 | 470 | 11 |
  | D + P + C | 15 | 272 | 230 | 111 | 96 | 355 | 2 |
  | D + P + C + E | 14 | 248 | 207 | 89 | 71 | 337 | 4 |
  | P seul (indisponibilité de 4 s gardée) | 14 | 205 | 154 | 48 | 18 | 262 | 12 |

  - **Lecture.**
    - C et E réduisent nettement les plaquages éclair du relayeur, mais le total reste au-dessus de `537a5fe` (89 contre 68). Les grattages s'effondrent (22 → 4), sans cause établie.
    - Avec D + P + C + E, le plaqueur restant part de 2,8 m (médiane) et plaque en 0,4 s. C'est souvent un garde qui rattrape un relayeur qui n'a pas encore joué : retard du 9 (attente de 0,15 s, temps de prise de 0,25 à 0,75 s, passe interdite dès qu'un défenseur est à portée), ou avant qui part au ras.
    - **P seul affaiblit la défense dans tout le jeu** : 262 plaquages au lieu de 358, 14 essais au lieu de 9. Le contact instantané à 2,6 m porte la défense du moteur.
  - **Conclusion.** Aucun de ces réglages n'est livré, et BUG-RM-023 reste ouvert. La portée de plaquage ne peut pas descendre à une valeur physique tant que la défense ne ferme pas mieux ses intervalles (alignement, montée, glissement), puisque le rayon de 2,6 m compense ce défaut. Avant de changer l'indisponibilité ou la portée, il faut donc d'abord :
    1. mesurer et améliorer la fermeture défensive en jeu courant, avec la portée P ;
    2. expliquer l'effondrement des grattages sous D.
    Les formules P, C et E ci-dessus servent de point de départ ; leurs constantes (0,3 s, 0,35 m, 1,5 m) sont des hypothèses d'ingénierie à calibrer.
- **Banc de scènes (11 décembre 2026, mission `docs/replays/labo-situations/CLAUDE-Tests-par-situation.md`, lot 1).**
  - **Commandes.**
    - `node server/v4/banc-scenes.js` joue tous les cas (8 s environ) ; `node server/v4/banc-scenes.js MIROIR-DECISION` en joue un ; `--liste`, `--graines 3,5,7`, `--sortie <dossier>`, `--trace`.
    - `node server/test-v4-banc-scenes.js` échoue si un cas n'est pas conforme, ou si une dette passe au vert (« DETTE LEVÉE » : il faut alors la retirer de la liste).
  - **Méthode.** `scenario-harness` en `strict: true` avec `configGOAP()`, départ direct, pas de 0,1 s, graine fixe. Arrêt au premier événement utile ; une échéance dépassée est rapportée « ÉVÉNEMENT ABSENT », jamais comme un succès. Chaque scène est jouée dans les deux sens (A attaque, puis B attaque par rotation de 180°), avec les caractéristiques de joueurs réels copiées du même effectif : l'attaquant n reçoit celles de A n, le défenseur n celles de B n, quel que soit le sens. Trace JSONL horodatée en cas d'échec. Les niveaux de preuve sont séparés : MOTEUR (une loi du moteur, l'agent est neutralisé), GOAP (décision d'agent), SÉQUENCE (pas encore écrit).
  - **Cas verts :** relevé 14.5, grattage loin et proche, miroir A/B, contre-ruck poussé (GOAP, et « test moteur à tirage contrôlé »), garde, sortie d'un garde lié, portée d'un duel qui se ferme.
  - **Asymétrie A/B trouvée et corrigée (ordonnanceur).** Le décalage des premières décisions et le budget de 6 décisions par pas servaient A1..A15 avant B1..B15. À caractéristiques identiques, le soutien décidait à 0,1 s quand A attaquait mais à 0,4 s quand B attaquait (lié à 0,2 s contre 0,5 s), et le plaqueur l'inverse. Le cas MIROIR-DECISION est ROUGE sur la version précédente et VERT après correction (mêmes instants, même liaison, même issue).
    - Correction (`engine/ai/agent-scheduler.js`) : décalage par un rang tiré du numéro identique dans les deux équipes, budget par défaut = nombre d'agents (le report n'est plus systématique), départage par ancienneté de la demande puis par l'équipe qui a perdu le plus de départages (alternance à égalité). Coût : +3 % de temps de calcul (45,6 s contre 44,2 s par match). Arbitrage : trois passages, réserves corrigées.
    - Restent : l'ordre des appels de voix est toujours A puis B dans le même pas ; le placement de secours du moteur (`_slotDefense`, joueur sans intention) n'est pas symétrique par miroir (garde à 4,77 m contre 4,89 m).
  - **Dettes (rouge attendu, BUG-RM-023 reste ouvert) :**
    - SORTIE-GARDE-NON-LIE [MOTEUR] : un garde jamais lié, à 1,4 m, est indisponible 4 s comme un joueur lié (`_imposerRecuperationRuck`, 6 m / 4 s forfaitaires).
    - PORTEE-ECART-GRANDIT [MOTEUR] : contact à 2 m alors que le porteur (6 m/s) distance le défenseur (3 m/s) (`_contactPlaquageGOAP`).
    - GRATTEUR-TIENT-LE-BALLON [GOAP] : graine 5, dans les deux sens, issue « MELEE_RUCK_INJOUABLE » alors qu'un gratteur debout tient le ballon (lois 14.7 et 14.11 : il a la possession).
  - **Régression, 10 matchs complets** (4 800 s, graines 1 à 10, moyennes par match, ordonnanceur d'avant → ordonnanceur corrigé) :

    | Points | Essais | Rucks | Sorties | Relayeurs plaqués avant d'agir | dont < 1 s | Grattages | Turnovers ruck | Injouables | Pénalités ruck | Plaquages |
    |---|---|---|---|---|---|---|---|---|---|---|
    | 57,6 → 49,6 | 6,1 → 5,6 | 186,8 → 205,7 | 170,6 → 185,0 | 22,2 → 25,8 | 8,6 → 9,2 | 5,9 → 7,4 | 7,0 → 8,0 | 3,9 → 6,3 | 18,4 → 16,3 | 222,5 → 242,1 |

    Aucune erreur ; scores de 25 à 70 points. Les joueurs ne perdent plus jusqu'à 0,4 s par décision : plus de plaquages et de rucks, un peu moins de points. Le repère de 70 à 180 rucks était déjà dépassé avant (186,8). Les ballons injouables augmentent (voir RELAIS-8-SEUL ci-dessous).
  - **Fenêtre du relayeur (sortie du ruck, C)** — `node server/v4/banc-scenes.js RELAIS-9-LARGE` etc. Ruck réel de 1,5 s ; le relayeur est posé à la base et choisit seul. Relevés : sa première DEMANDE et sa première action ACCEPTÉE par le moteur, et s'il est plaqué avant d'agir. Graines 3, 5 et 7, deux sens (première demande, issue) :

    | Cas | Demandes (6 scènes) | Issue |
    |---|---|---|
    | RELAIS-9-COURT (soutien court) | 4 passes au 10, 1 course, 1 dégagement | course plaquée 1,8 s après |
    | RELAIS-9-LARGE (couloir libre) | 5 passes au 12 ou au 13, 1 dégagement | passes exécutées en 0,2 s |
    | RELAIS-9-FERME (aucune option) | 6 courses | ruck suivant |
    | RELAIS-10-COURT | 6 drops depuis la ligne médiane | 2 réussis |
    | RELAIS-10-LARGE | 3 drops, 3 passes au 13 | 1 drop réussi |
    | RELAIS-10-FERME | 6 drops | 3 réussis |

    - Dans tous ces cas, le relayeur agit 0,2 s après la sortie, avant d'être plaqué (vert). Contrôle négatif RELAIS-AU-SOL : un 9 au sol ne reçoit pas le ballon (vert).
    - L'écart A/B de la graine 7 (le 9 dégage dans un sens, passe dans l'autre) vient du placement de secours du moteur pendant le ruck. Il s'applique aux joueurs encore sans intention avant leur première décision et suit des couloirs absolus (`channelY`, créneaux `_slotDefense` par numéro) : dès 0,2 s, les joueurs éloignés dérivent vers la même touche dans les deux sens. Ce n'est pas corrigé ici.
    - **RELAIS-8-SEUL, dette levée le même jour.** Constat avant correction (6 scènes sur 6) : le 8 posé à la base, sans autre partenaire près, choisit d'abord DISTRIBUTE_BALL (25,6) puis SECURE_RUCK quand la menace monte (40,6), et se lie. Personne ne joue le ballon : mêlée pour ballon injouable au bout de 2,2 s. En vrai, le dernier attaquant se détache et joue. Le but DISTRIBUTE_BALL ne perçoit pas que personne d'autre ne viendra.
      - **Correction** (`engine/ai/goals.js`). Le joueur estime, d'après ce qu'il VOIT, si un autre partenaire libre (debout, non lié, de notre côté) peut jouer le ballon. C'est le cas s'il est déjà à 4 m ou s'il y court et l'atteindra, à sa vitesse d'approche observée, dans le délai de la loi 15.17 (5 s). Si personne d'autre ne le peut ET que le ballon est déjà protégé à ses yeux (ses partenaires engagés, lui exclu, au moins aussi nombreux que leurs joueurs engagés), se lier ne garde pas le ballon : SECURE_RUCK perd l'essentiel de son intérêt (facteur 0,15, le même que pour un ruck déjà tenu). Face à un gratteur que personne ne tient, se lier reste ce qui garde le ballon : sans cette condition, GRATTAGE-PROCHE régressait. Aucun numéro n'est lu. Arbitrage en trois passages : validé avec réserves, puis vitesse d'approche observée au lieu de la vitesse de pointe supposée, puis condition de ballon protégé, VALIDÉ. Réserve résiduelle, antérieure au patch : dans la lecture du ruck (`goals.js`, `lire`), les partenaires qui arrivent sont encore chronométrés avec la vitesse du joueur lui-même quand leurs qualités ne sont pas visibles (valeur supposée, point 6), à corriger de la même façon.
      - **Résultats.** Le 8 ramasse et part au ras (RELAIS-8-SEUL, 6 sur 6). Contrôle RELAIS-8-9-ARRIVE, même scène avec un 9 qui arrive de 8 m : le 8 garde tout son intérêt pour se lier (40,5 contre 6,1) et le 9 sort le ballon. Contrôle RELAIS-8-9-LOIN, le 9 partant de 9 à 35 m : aucun ballon injouable ; jusqu'à 10 m, le 9 sort le ballon, au-delà le 8 joue.
      - **Régression, 10 matchs complets** (4 800 s, graines 1 à 10, moyennes par match, avant → après) : ballons injouables 6,3 → 5,2 (dont « sans relayeur » 5,6 → 4,4) ; relayeurs plaqués avant d'agir 25,8 → 23,0 ; grattages 7,4 → 9,0 ; rucks 205,7 → 196,5 ; plaquages 242,1 → 230,6 ; essais 5,6 → 5,9 ; points 49,6 → 52,2 (de 37 à 84) ; mêlées 20,8 → 20,1 ; touches 36,8 → 38,5. La version d'avant reproduit à l'identique la mesure de l'ordonnanceur (simulation déterministe).
    - **Drop depuis la ligne médiane** : voir BUG-RM-024.
  - **Reste du lot 1 :** le niveau SÉQUENCE (de la base du ruck à la première action du relayeur, tous les agents actifs).

### [ ] BUG-RM-025 — Ruck : le moteur déclare le ballon injouable vers 3 s, sans annonce « utilisez-le » ni délai de 5 s (lois 15.17, 15.20) — P2

**Constat (arbitrage du 11 décembre 2026).**
- Le moteur sort le ballon à la durée cible (environ 1,8 s), attend au plus 1,2 s le joueur qui a choisi de le jouer, puis accorde une mêlée s'il n'y a personne de libre à 4 m (`rugby-engine.js`, résolution du ruck, `INJOUABLE_SANS_RELAIS`).
- La loi 15.17 n'accorde la mêlée qu'après l'annonce « utilisez-le », plus 5 s. La loi 15.20 ne la donne que si le ballon ne sortira probablement pas dans un délai raisonnable.
- Les agents raisonnent avec le délai de la loi (5 s, `goals.js`). Un partenaire qui arrive en 3 à 5 s peut donc être attendu à tort. Le banc (RELAIS-8-9-LOIN) ne l'a pas reproduit, mais l'écart existe.

**À faire.** Annonce « utilisez-le » au ruck, quand le ballon est gagné et disponible, puis 5 s ; mêlée seulement ensuite. Mesurer les rucks et les ballons injouables avant et après. C'est un changement moteur : arbitrage obligatoire.

### [ ] BUG-RM-024 — Drop-goal à 51 m réussi une fois sur deux : le 10 le tente à chaque sortie de ruck au milieu du terrain — P2

**Constat (banc de scènes, 11 décembre 2026).**
- Dans RELAIS-10-COURT et RELAIS-10-FERME, le 10 à la base d'un ruck sur la ligne médiane tente un drop dans 12 scènes sur 12 et en réussit 5. Dans RELAIS-10-LARGE, il tente 3 drops et fait 3 passes.
- Cause :
  - le moteur (`rugby-engine.js`, résolution du drop) donne `probaReussiteTir(51 m, 1 m, adresse) × 0,7`, soit environ 0,5 ;
  - `probaReussiteTir` vaut 1,05 − d/150 − angle/160, soit 0,71 à 51 m face aux poteaux ;
  - la projection de l'agent (`engine/ai/projection.js`, `evaluerDrop`) reprend la même formule, et la valeur de 3 points dépasse alors celle d'une possession.
- Une chance d'un sur deux pour un drop de 51 m en pleine action est très au-dessus du rugby réel, où ce geste est rare et le plus souvent manqué. En match complet (10 matchs, graines 1 à 10, 4 800 s) : 1,7 drop tenté et 1,0 réussi par match, bien au-dessus du rugby réel, où le drop-goal est rare.

**Correction (11 décembre 2026, mode GOAP).**
- **Sources.**
  - Rapports officiels World Rugby du Tournoi des Six Nations, 9 éditions : [2006](https://resources.world.rugby/worldrugby/document/2022/08/24/65c31402-bb17-4b4c-9722-2a5dc80c8cae/6_Nations_Analysis_2006.pdf) (2005 et 2006), [2010](https://resources.world.rugby/worldrugby/document/2022/08/24/fb20c447-65a9-455a-9c80-22a7f046c767/6_Nations_Analysis_2010.pdf) (2008 à 2010), [2012](https://resources.world.rugby/worldrugby/document/2022/08/24/4dc3ce7c-150f-498b-832e-f925df750040/6_Nations_Analysis_2012.pdf) (2011 et 2012), [2016](https://resources.world.rugby/worldrugby/document/2022/08/24/60d0fb55-08b6-4657-b2ac-bfb7afd9b472/6_Nations_analysis_2016.pdf), [2017](https://resources.world.rugby/worldrugby/document/2022/01/26/16fb40d2-2ee9-464c-90cc-e74d52d99796/6_Nations_analysis_2017.pdf).
  - Réussite au drop : 29, 31, 31, 47, 47, 36, 15, 10 et 50 %, médiane 31 %. Contrôle de l'arbitre en cumulant les tentatives : environ 32 %.
  - Réussite aux pénalités : 65, 72, 80, 71, 74, 75, 72, 84 et 80 %, médiane 74 %.
  - Drops réussis par match : 0,3 à 0,7.
- **Geste.** Un drop vaut un tir au but posé au même endroit (distance, angle, adresse du botteur), dont la cote est multipliée par l'écart observé : (0,31/0,69)/(0,74/0,26) ≈ 0,16 (`probaReussiteDrop`). Cette formule remplace le × 0,7 sans source. La projection de l'agent utilise exactement la même, avec un garde-fou de test.
- **Hypothèse de calibrage.** Drops et pénalités sont supposés tentés aux mêmes distances ; les rapports ne donnent pas celles des drops.
- **Courbe, adresse 70, face aux poteaux :** 63,5 % à 20 m, 47,2 % à 30 m, 36,3 % à 40 m, 27,9 % à 51 m (avant : 64, 59, 54 et 50 %). La régression ci-dessous a été jouée avec le rapport 0,166 (sans 2011), courbe 64,6 / 48,5 / 37,5 / 28,9 %.
- **LEGACY est inchangé** (× 0,7) : 3 matchs comparés avant/après sont identiques.
- **Banc :** depuis la ligne médiane, le 10 dégage au lieu de tenter le drop (RELAIS-10-COURT et RELAIS-10-FERME).
- **Régression, 10 matchs GOAP complets** (4 800 s, graines 1 à 10, avant → après) :
  - drops tentés 17 → 0, réussis 10 → 0 ;
  - points par match 52,2 → 48,5 (de 37 à 59) ; essais 5,7 contre 5,9 avant ;
  - rucks 196,5 → 199,4 ; plaquages 230,6 → 234,4 ; mêlées 20,2 et touches 38,6, sans changement.
- **À surveiller.** Le Tournoi des Six Nations montre environ 0,3 à 1,7 tentative par match (2005 : environ 1,7 ; 2006 : environ 1 ; 2016 : 10 en 15 matchs ; 2017 : 4 en 15). Zéro sur 10 matchs est trop peu : même au taux de 2017, la probabilité de n'en voir aucun n'est que d'environ 7 %. Le geste est juste ; la cause est à chercher dans l'arbitrage de l'agent entre la valeur de 3 points et le prix d'une possession. **BUG-RM-024 reste ouvert** jusqu'à ce qu'une scène de banc près des 22 m, en fin de match serré, montre qu'un 10 qui maîtrise le geste peut encore choisir le drop, sans quota. Les situations de drop réelles (près des 22 m, score serré en fin de match) restent à reproduire au banc, sans quota.
- **Scène de banc (11 décembre 2026), `server/v4/banc-scenes.js`.** Ruck à ~30 m de la ligne adverse, relayeur 10, entourage FERME. Le 10 sort vers x ≈ 70, à 8 m des 22. Seuls changent le tableau d'affichage posé avant le départ, ou la maîtrise du geste. Graines 3, 5 et 7, dans les deux sens.
  - `DROP-FIN-SERREE` (75:00, mené de 1) : 6/6. Le 10 demande `KICK:DROP`, le moteur l'accepte et tire : 4 réussis, 2 ratés.
  - `DROP-CONTROLE-ORDINAIRE` (20:00, 0-0) : aucune demande de drop.
  - `DROP-CONTROLE-MENE-DE-10` (75:00, mené de 10) : aucune demande de drop.
  - `DROP-CONTROLE-SANS-GESTE` (même fin serrée, `gestes.drop = 0`) : aucune demande de drop.
  - Commande : `node server/test-v4-banc-scenes.js` (26 cas, 23 OK et 3 dettes rouges attendues, environ 19 s).
  - Le drop n'a donc pas disparu de la décision : il reste choisi quand trois points valent plus que la possession.
- **Piège de mise en scène corrigé.** Le premier essai posait l'horloge à 66:00 sans marquer la mi-temps comme jouée. Le moteur sonnait alors la fin de la 1re période (loi 5.7), et le 10 était forcé de taper en touche. Ce n'était pas une défaillance de l'agent. `jouerRelais` pose maintenant `miTempsJouee` quand le temps dépasse la mi-temps.
- **Constats non verrouillés.**
  - La décision n'est pas monotone avec la distance : en avançant la scène de 16, 20, 24, 28 et 32 m, le 10 tente le drop à 16, 20, 24 et 32 m, mais court à 28 m.
  - À 24 et 32 m, il le tente aussi dans le contexte ordinaire (20:00, 0-0).
  - Non expliqué : à étudier avant toute retouche de `evaluerDrop` / `prixPossession`, sans régler pour un taux.
  - **Expliqué le 12 décembre 2026 : piège de mise en scène.** Les joueurs non posés restent en colonne à 24 m du ruck d'origine, à des places fixes du terrain. Avancée de 28 à 30 m, la scène tombe sur cette colonne : l'ailier défenseur 11, posé à x = 74, se retrouve à 1,6 m puis 0,7 m du 10. À 30 m il est même derrière le ruck, côté attaque. `evaluerDrop` refuse alors le geste (un défenseur à moins de 2,2 m), à juste titre.
    - Correction : les scènes près des 22 posent toute la défense (`DEFENSE_22` : ligne, 9 derrière le ruck, ailiers, arrière au fond).
    - Avec cette défense, la décision redevient régulière. En fin serrée, le drop est tenté à 16, 20, 24, 28 et 32 m ; mené de 10, jamais.
    - À 0-0 en 20e minute, il est tenté à partir de 24 m (10 vers x ≥ 73). Exemple à x = 73 : drop à p ≈ 0,55, soit 0,55 × 40 − 0,45 × 45 ≈ 2,9, contre 1,4 pour la meilleure course. C'est un arbitrage de consigne (`valeurTroisPoints.base`, `prixPossession`), pas un défaut de geste : à discuter avec le propriétaire, sans régler pour un taux.
- **Miroir de la chistera corrigé (12 décembre 2026), `engine/ai/open-play.js` `lireChistera`.**
  - Le côté du plaqueur valait `Math.sign(plaqueur.y - me.y) || 1`. Plaqueur pile en face (même y) : le cas était attribué au côté +y ABSOLU du terrain, et les receveurs de ce côté étaient exclus.
  - Même scène en miroir (fin serrée près des 22, D7 pile en face à 2,3 m, 12/13/15 en appui) : drop dans le sens A, chistera vers le 12 dans le sens B.
  - Correction : plaqueur pile en face, aucun côté n'est exclu.
  - Preuve : cas `MIROIR-CHISTERA`, rouge 6/6 sur l'ancien code (graines 3, 5, 7, deux sens), vert sur le nouveau.
  - En match, un plaqueur exactement au même y est rare : l'effet est surtout visible au banc, mais c'était une valeur liée à l'axe du terrain (règle CLAUDE.md, point 6).
- **Nouvelle dette `DROP-AVEC-SOUTIEN`.** Même scène, trois partenaires en appui : le 10 passe maintenant au 12 dans les deux sens, sans comparer avec le drop.
  - Cause : la « chistera » est lue par l'ancienne lecture et renvoyée telle quelle par `lirePorteurParProjection` (« la chistera reste lue par l'ancienne lecture tant qu'elle n'est pas projetée »). Elle court-circuite la comparaison : le drop et les autres options ne sont même pas évalués (la trace ne contient que la passe, sans valeur).
  - Ici, le défenseur est encore à 2,3 m, sans contact, et le moteur exécute une passe ordinaire (`PASS_AGENT`, pas `CHISTERA_AGENT`).
  - Le cas ne vérifie pas le choix (pas de drop imposé) : il vérifie que la première demande vient de la comparaison des options.
  - Depuis le correctif du miroir, la dette touche les deux sens au lieu d'un : priorité à la lecture de la chistera DANS la comparaison des options (`open-play.js`, `lirePorteurParProjection`).
  - Même asymétrie à vérifier ailleurs (signalée par l'arbitre) : `engine/ai/individual-placement.js:153`, `Math.sign(me.y - bal.y) || 1` (un défenseur au même y que le ballon ne regarde que le côté +y pour juger s'il est débordé). Un cas miroir au banc doit le montrer avant toute correction.
  - Arbitrage : VALIDÉ AVEC RÉSERVES (texte de la dette corrigé ; `test-v4-caracteristiques` relancé jusqu'au bout chez nous : code 0, sans échec).
- **Invariants complets (réserve d'arbitrage du drop v2)**, 11 décembre 2026, sur le moteur de `a9952c7` (drop GOAP, RELAIS-8, ordonnanceur) :
  - `server/test-invariants.js` en 4 tranches parallèles (un test sur quatre par tranche, selon son rang) : 40 + 40 + 40 + 40 = **156 tests, 0 échec**, code de sortie 0 pour chaque tranche ;
  - chaque test a tourné une seule fois. Le seul titre en double (« avantage : une nouvelle sanction sifflée annule l'avantage en cours… ») correspond à deux tests distincts, lignes 200 et 252 du fichier.
- **Reste ouvert** : zéro tentative sur 10 matchs reste sous la fourchette réelle. La scène montre que la décision existe ; reste à savoir si les situations qui la déclenchent apparaissent assez souvent en match. Il faut un échantillon plus large (30 matchs ou plus) et compter les sorties de ruck près des 22 en fin de match serré, avant de conclure.

**Reste.**
- Voir BUG-RM-026 (courbe du tir posé) et FUNC-RM-035 (la maîtrise du drop ne joue pas sur sa réussite).
- Le chemin de décision secondaire `lireDrop` (`engine/ai/open-play.js`), utilisé seulement quand la projection est coupée, garde sa propre estimation de la chance : ce n'est pas la formule du moteur.

### [ ] BUG-RM-026 — Tir au but posé : courbe linéaire trop sévère de près, trop généreuse de loin — P2

**Constat (arbitrage du 11 décembre 2026).**
- Pocock et al. 2018 (Coupe du monde 2015, 558 tirs, *European Journal of Sport Science*, tableau I) donnent logit = 5,779 − 0,103 × distance (m) − 0,023 × angle (°).
- Face aux poteaux, cela fait 97,6 % à 20 m et 62,9 % à 51 m. Le moteur donne 91,7 % et 71,0 %, avec un croisement vers 45 m.
- Le drop (BUG-RM-024) hérite de l'écart : environ 22 % à 51 m avec la courbe de Pocock, contre 28 % avec celle du moteur.
- Repères de la même étude : 75 % de réussite moyenne, 88 % à 32 m face aux poteaux, seuil de 75 % atteint à 42 m.

**À faire.** La courbe est partagée avec LEGACY (pénalités, transformations) : il faut une décision du propriétaire, soit GOAP seul, soit les deux modes avec un nouveau calibrage LEGACY, puis un arbitrage et une comparaison avant/après. L'adresse du botteur doit rester un écart en cote, sans valeur supposée.

### [ ] BUG-RM-027 — Banc de scènes, lots 2 à 4 : mêlée, touche, réception, 2 contre 1, pénalité — P1

**Méthode (12 décembre 2026).** Petits moments de match plutôt que matchs complets (demande du propriétaire). `server/v4/banc-scenes.js`, mode strict, `configGOAP()`, graines 3, 5 et 7, deux sens (rotation de 180°), caractéristiques de joueurs réels. Commande : `node server/test-v4-banc-scenes.js` (42 cas dont 10 dettes, environ 70 s, conforme : les cas verts sont verts et les dettes restent rouges).
- `jouerFixe('melee'|'touche')` : les deux packs sont posés (`formationMelee`, `formationTouche`). Le rituel du moteur (environ 55 s pour la mêlée, 30 s pour la touche) n'est pas chronométré ; s'il dépasse 120 s, le relevé est « ÉVÉNEMENT ABSENT (rituel) ». Relevé sur 10 s après l'introduction ou le lancer : paroles des joueurs (`agent.scrum` et `agent.touche`), sortie du ballon, porteurs, première action, événements.
- `jouerPied` : coup de pied d'occupation ou chandelle. Relevés : point de chute, premier contact au sol, receveur le plus proche (distance à la chute puis 1 s après), nombre de joueurs qui choisissent CONTEST_AERIAL_BALL, premier à toucher le ballon.
- `jouerDeuxContreUn` (12 et 13 contre 13 adverse) et `jouerPenalite` (choix du capitaine selon distance, score et temps).

**Corrigé dans ce lot (arbitrage en cours au moment d'écrire).**
- **Combinaisons imposées en GOAP** (`rugby-engine.js`, `_lancerCombinaison`). Après une sortie de mêlée par le 9, une touche ou un maul, le moteur tirait au sort une combinaison du playbook, une fois sur deux (`cfg.combinaisons.proba`), et l'imposait par numéros (« Lancement après le maul : percussion du 12 »), y compris en GOAP. En GOAP, plus aucune combinaison n'est imposée : chaque joueur choisit seul. Cas MOTEUR `COMBINAISON-GOAP` : rouge sur l'ancien moteur (combinaison armée sur mêlée, touche et maul), vert sur le nouveau. Le contrôle LEGACY en arme toujours. LEGACY identique sur 3 matchs. `_choisirCombinaison` consommait le tirage aléatoire : les matchs GOAP changent de déroulé.
- **L'arrière fuyait le ballon retombé** (`engine/ai/goals.js`, COVER_BACKFIELD). Cas `RECEPTION-BALLON-ARRETE` (coup de pied d'occupation) : l'arrière, le plus proche du point de chute (7,6 m), reculait vers sa ligne (11,5 m une seconde plus tard), et c'est le talonneur, sans geste au pied, qui venait ramasser puis dégager. Cause : pendant le coup de pied, la « possession » du moteur reste au botteur, si bien que l'arrière jugeait encore la menace adverse alors que le ballon était au sol. Quand le ballon perçu est AU SOL (LOOSE), la couverture du fond ne vaut plus que sa valeur de jeu ordinaire, et le ballon libre se dispute. Rouge 4 scènes sur 6 avant, vert 6 sur 6 après. Précision de l'arbitre : le plus proche à la chute n'est pas toujours l'arrière. À la graine 5, c'est un pilier, et ce cas était déjà vert avant.
- **Arbitrage : VALIDÉ AVEC RÉSERVES** (rapport du 12 décembre 2026). Les deux correctifs respectent CLAUDE.md et les lois du jeu, et ne sont pas verts par construction. LEGACY est identique sur 4 graines et 2 configurations. `test-invariants` a été interrompu par la limite de temps, à 74 tests sur 156, sans échec. Cette suite ne joue que du LEGACY, qui reste identique. Rejouée seule avec une limite de 3000 s sur le code final : 76 tests OK sur 156, aucun échec, mais encore interrompue par la limite (code 124, machine chargée) ; verdict complet non obtenu.
  - **Réserve principale : moins de passes en GOAP.** Une part des passes venait du playbook. Sur 2 matchs, avant puis après : 352 → 225 et 295 → 252 passes ; 229 → 183 et 220 → 213 rucks. Mesure sur 6 matchs GOAP complets (graines 1 à 6, 4 800 s, moyennes, avant → après) : passes réussies 274,8 → 223,0 (de 172 à 252 après) ; rucks 199,3 → 187,5 (de 149 à 213) ; points 54,7 → 44,2 (de 32 à 67). Tout reste dans les repères, mais la baisse des passes est nette. Ce n'est pas à compenser par un réglage : c'est à traiter dans les buts des joueurs (lecture de la sortie de mêlée et de touche).
  - **Banc :** la référence de loi du rituel est corrigée (loi 19.4 : 30 s). Les cas `TOUCHE-SORTIE` et `TOUCHE-MAUL-PRES-LIGNE` ne contrôlent vraiment le maul ou la première action que dans 4 scènes sur 6. Les 2 autres sont des ballons perdus au saut.
- **`test-v4-contre-ruck` : la scène GARDE a cassé à la graine 7 (B défend), réparée sans toucher aux assertions.** Le ruck de départ est tiré d'un match GOAP réel. Sans les combinaisons, l'histoire de ce match change : ruck en (76 ; 63) au lieu de (39 ; 4), et le soutien Y (attaquant n° 4) choisit BE_PASS_OPTION et s'arrête à 0,9 m du ruck au lieu de se lier. Avant, Y était le n° 1, parce que le n° 4 portait le ballon. S, qui voit que personne n'arrive plus (avantage lu 0,42), pousse à juste titre, mais la scène ne montrait plus « un soutien qui arrive ». Y est maintenant le n° 1 : 21 tests sur 21 sur l'ancien et sur le nouveau moteur.
  - Constat à suivre (dette du 2 contre 1) : un 2e ligne qui sprinte vers un ruck menacé (un défenseur debout à 1,6 m) choisit d'être option de passe, à la place fixe de sa référence de poste collée au ruck, et reste figé 2 s.

**Ce que montrent les moments (constats).**
- **Mêlée.** Le dialogue est complet : le 9 consulte le 10, puis le 8 ; la consigne est SCRUM_8_BREAK ; le 8 annonce SCRUM_8_GOING (passe) avant le geste ; le 9 l'entend et replanifie. Le 8 passe au 10, qui lance l'aile. Cas vert `MELEE-SORTIE-ANNONCE`.
- **Touche.** Le 9 appelle, le 10 conseille, les avants entendent l'annonce ; c'est symétrique (`TOUCHE-SORTIE` et `TOUCHE-MIROIR` verts). Graine 5 : turnover par le 8 défenseur. Près de la ligne, le sauteur demande le maul, et le maul se forme (`TOUCHE-MAUL-PRES-LIGNE` vert). Le maul avance d'environ 0,6 m/s ; il y a l'annonce « utilisez-le », puis le 9 sort le ballon. Graine 7 : maul écroulé, essai de pénalité et carton jaune.
- **Réception.** Après le correctif, le 15 ramasse le ballon retombé dans les 6 scènes. Sur chandelle, 2 receveurs contestent (`RECEPTION-CHANDELLE` vert).
- **Pénalité.** Le capitaine décide selon le score et le temps : à égalité, poteaux ; mené de 6 en fin de match, touche ; devant en fin de match, poteaux (`PENALITE-SELON-LE-SCORE` vert).

**Dettes levées le 12 décembre 2026 (suite du même lot, un cas rouge avant, vert après).**
- **`MELEE-MIROIR`.** Cause trouvée : le côté ouvert d'une mêlée, d'un ruck ou d'une sortie était départagé en ABSOLU quand le point est pile au milieu du terrain (`m.y < 35 ? 1 : -1`, `porteur.y <= 35 ? 1 : -1`). Mêlée jouée à y = 35 : la ligne arrière et le 9 partaient vers la même touche dans les deux sens (le 10 servait l'aile 11 dans un sens, l'aile 14 dans l'autre). Nouvelle méthode `_coteOuvert(y, sensRef, departageLegacy)` : hors égalité, rien ne change ; à égalité, le départage est relatif au sens d'attaque en GOAP, et LEGACY garde exactement le sien. Cinq sites corrigés (ligne arrière en mêlée, côté d'introduction, placement du 10 et des trois-quarts au ruck, lancement du 10).
- **`RECEPTION-MIROIR`.** Cause trouvée : l'écart tiré au sort d'un coup de pied (chandelle, petit pied, passe au pied) s'appliquait en y ABSOLU. La même chandelle partait à droite du botteur dans un sens, à sa gauche dans l'autre (balle à y = 38,4 dans les deux sens, donc le 10 premier au ballon dans un sens, le 9 dans l'autre). En GOAP, l'écart est tiré dans le repère du botteur (`rot = sens`) ; loi du tirage inchangée, équipe A inchangée, LEGACY inchangé. La « touche la plus proche » du coup de pied passe aussi par `_coteOuvert`.
- **`PENALITE-MIROIR`.** Le « bruit » de décision du capitaine, tiré de son NUMÉRO et des coordonnées ABSOLUES de la marque, est remplacé par sa prise de risque (`personality.js`, `priseDeRisque`, ±0,3 au plus comme avant, nul à 50). Le test `test-v4-penalty-choice` avait une scène qui était une quasi-égalité (touche 1,9 contre rapide 1,8) départagée par ce hasard ; la marque est passée de 60 m à 50 m (touche 1,4 contre rapide 1,8), assertion et seuils inchangés.
- **Arbitrage de ces trois correctifs : VALIDÉ AVEC RÉSERVES.** LEGACY est identique, empreinte de l'état complet tous les 25 pas, sur 3 matchs (graines 2, 4, 9). Le calcul du miroir a été vérifié : une rotation de 180° inverse x et y à la fois, donc multiplier l'écart du pied par le sens est exact. Suite à son avis, la prise de risque décale ENSEMBLE la touche et le jeu rapide (les deux paris) contre les poteaux. Documenté dans `docs/SIMULATION_V4/16_PERSONNALITE_DES_AGENTS.md`.
- **Départages et tirages absolus restants (relevés par l'arbitre, non corrigés).**
  - Couloirs des ailes (`COULOIR_BASE`) : le 11 est à y = 7 et le 14 à y = 63 pour les DEUX équipes ; le 11 de A est à sa droite, celui de B à sa gauche. Les ailes sont aussi désignées en absolu par `channelY` (lignes 4056, 4328, 6233, 7720). C'est la plus grosse asymétrie restante ; le banc y échappe parce que le harnais de scène fixe les couloirs.
  - Coup d'envoi et renvoi aux 22 m : variantes gauche/droite en absolu, tirage pondéré dans un ordre absolu, bruit de chute en y absolu.
  - `Math.sign(...) || 1` sur `channelY` (lignes 4329, 4091, 8397) et repli absolu dans `_meleeFeedPos` (ligne 7280).
  - La loi 19.13 donne le choix du côté d'introduction au demi de mêlée : en GOAP, ce choix est fait par le moteur (convention de départage seulement) et devrait revenir au 9.
- Le banc compte 43 cas ; à la date du 13 décembre 2026, 5 dettes rouges attendues (7 avant les levées de `MELEE-CIBLE-DU-HUIT` et `MELEE-NEUF-EXCLU`). Restent à étudier : la direction du décalage de prise de risque (haute : touche) est un choix d'ingénierie à discuter, et les valeurs forfaitaires de `penalty-choice.js` ci-dessous.

**Dettes encore rouges (à corriger sans script) :**
- `MELEE-CIBLE-DU-HUIT` : **dette levée le 13 décembre 2026.** Le 8 choisit lui-même son receveur (`scrum-call.js`, `huitReceveur`) : parmi les partenaires qu'il voit, hors du paquet, à hauteur ou derrière lui, à moins de 20 m (portée que le moteur acceptait déjà), sans adversaire à 3 m, il retient celui qui maximise 0,36 × espace libre (plafonné à 12 m) − 0,16 × longueur de la passe, le compromis du porteur en jeu courant. Il le demande (`meleeVers`) ; le moteur ne vérifie que la légalité à l'instant de la passe, et un receveur devenu illégal n'est pas remplacé : le 8 garde le ballon. Sans demande de receveur (LEGACY), le choix historique 10 puis 9 est inchangé. Le cas du banc garde son verdict (sur ses six scènes le 8 choisit le 10, démarqué et en retrait) ; les tests `receveur du 8` et `moteur : la passe du 8 va au receveur QU'IL a choisi` (`server/test-v4-scrum-call.js`) montrent le choix suivre les positions et non les numéros. Reste dans `huitChoix` le pseudo-bruit tiré du numéro (`me.numero * 53`) et le seuil de 15 m, relevés plus bas. **Réserves de l'arbitre (VALIDÉ AVEC RÉSERVES)** : (1) valeurs forfaitaires restantes dans `huitReceveur` : 3 m de marquage (seuil dur), portée 20 m identique pour tous les 8 (le porteur en jeu courant a une portée propre au passeur), poids 0,36/0,16 ; deux termes seulement, sans la projection d'`open-play.js` (le commentaire, trop fort, a été corrigé) ; (2) `huitChoix` et `huitPeutPartir` : pseudo-bruit tiré du numéro (`me.numero*53`, `*37`), qui vaut un dé ne dépendant que de l'identifiant de mêlée, et seuil de 15 m ; (3) le moteur ne contrôle la liaison du receveur que par la géométrie (tout le paquet est devant le 8) ; (4) une demande PASSE sans `meleeVers` valide retombe encore sur « 10 puis 9 » désignés par le moteur (inatteignable dans le flux normal) ; (5) le choix est figé à l'annonce, pas de replanification ni de marquage vérifié à l'instant de la passe. Test miroir `sensAttaque −1` ajouté.
- `MELEE-NEUF-EXCLU` : **dette levée le 13 décembre 2026.** Le rôle de demi du dialogue de mêlée se LIT dans la situation (`scrum-call.js`, `estDemi`) : le joueur libre (hors du bloc, `_lie` faux) le plus près de la base tel qu'il voit ses partenaires, à moins de 6 m (hypothèse d'ingénierie), verrouillé pour la phase et pris avant la sortie du ballon. Il interroge le « relais » = le partenaire libre le plus proche de lui (`relaisDuDemi`), puis le 8, et tranche. Le 8 annonce à CELUI QUI L'A APPELÉ (`appeleur`), qui accuse et se retire. `avisDuDix` ne filtre plus sur `numero >= 10` (partenaires libres). Transport (`local-communication.js`) : le 8 prévient un partenaire nommé (plus « le 9 » obligatoirement), l'accusé n'est plus réservé au n°9 mais reste adressé au 8 ; trois assertions de `test-v4-local-communication.js` adaptées à cette règle (elles figeaient les numéros), pas d'assouplissement d'un seuil. Moteur, GOAP seulement (`_meleeAgents`) : sans 9 libre, `_demiDeMeleeDisponible` ne suit plus l'ordre de numéros 14, 11, 12, 13, 7, 10, 15 mais prend l'arrière (n° ≥ 10) libre le plus près de la marque ; LEGACY inchangé (3 matchs complets identiques). Dans la scène, le 10, le plus près, prend la base, interroge le 11, appelle, le 8 annonce et part, le demi se retire. **Réserves de l'arbitre (VALIDÉ AVEC RÉSERVES), traitées** : (1) hors-jeu du demi défenseur remplaçant (loi 19) : le moteur sifflait pénalité contre le remplaçant du 9 défenseur dès l'introduction (`numero <= 9` seul exempté, déjà vrai à HEAD) ; en GOAP il est maintenant exempté comme le demi (cas du banc `MELEE-NEUF-ADVERSE-EXCLU`, rouge avant, vert après) ; LEGACY garde son hors-jeu historique ; (2) garde d'identité : le 8 n'obéit plus qu'à l'appel de CELUI qui l'a interrogé, et un accusé n'est accepté qu'à une annonce du 8 réellement entendue et adressée à soi (tests négatifs ajoutés). **Réserves restantes** (2e arbitrage : VALIDÉ AVEC RÉSERVES MINEURES) : tout coéquipier peut encore interroger le 8 par `SCRUM_8_ASK`, devenir son `appeleur` puis le lancer (aucun code ne le fait, aucun test ne l'interdit) ; le demi désigné par le moteur est réévalué à chaque pas et, s'il change en cours de mêlée, l'ancien peut être sifflé après la grâce de 2,5 s (3 pénalités restantes sur 3 matchs avec un 9 exclu, cause non cherchée) ; l'accusé refusé par le transport (annonce expirée) est maintenant capté sans perdre le pas de l'agent ; l'ordre de numéros 14, 11, 12, 13, 7, 10, 15 de `_demiDeMeleeDisponible` s'applique encore hors mêlée en GOAP (lanceur de touche de repli) ; le remplaçant du moteur et le « demi » lu par les agents sont deux critères voisins (le moteur exige n° ≥ 10 ; ni la passe ni le service ne comptent dans son choix) ; sur un ballon volé à l'introduction le demi ne prend plus son rôle (le dialogue n'a pas lieu) ; deux demis simultanés restent possibles en théorie (égalité de distance, partenaire non vu), non observés ; seuils 6 m / 1,5 s / 0,75 s / 2,4 s non calibrés. `test-invariants` n'a pas fini en 25 minutes sur la machine chargée de l'arbitre. **Reste** : le 8 est toujours repéré par son numéro (queue de paquet servie par `huitV` côté moteur et `_intentionsAgents.get(equipe + '8')`) ; le repli sans 9 ni arrière libre, la liste `[6,7,8,9]` d'`huitPeutPartir` et le pseudo-bruit du numéro sont inchangés ; le choix du remplaçant en GOAP ignore encore les caractéristiques (technique de service) : un arrière à bonne passe devrait être préféré à un autre un peu plus près.
- `DEUX-CONTRE-UN-SOUTIEN` [GOAP] : toujours rouge, mais la cause a été déplacée (13 décembre 2026). Il y en avait deux :
  - *Le soutien* visait sa place de poste (`referenceAttaque`, à x fixe) ou une course `ATTACK_GAP` calée sur la position ACTUELLE du ballon. Corrigé : au contact imminent (un adversaire que je vois atteint le porteur dans mon horizon de lecture, avec SA vitesse et le rayon de plaquage du moteur), le soutien note chaque point qu'il atteint avec la lecture de passe du PORTEUR (`projection.js`, `evaluerPasse`) et prend le meilleur ; la place de poste n'est qu'un point parmi d'autres ; `ATTACK_GAP` vise là où le porteur SERA et seulement un intervalle atteignable. Résultat sur le cas : retrait de 4 à 6 m (7 avant), écart de 6 à 12 m (12 à 13 avant).
  - *Le porteur* ne passe jamais : sa projection valorise sa course (11,4 au départ, 7,6 au contact) au-dessus de la meilleure passe (8,9, puis 5,1). Après une passe, le défenseur unique poursuit le receveur ; après une course, il poursuit le porteur : l'engagement d'un défenseur sur l'un ou l'autre n'est pas modélisé, donc un 2 contre 1 n'est jamais vu comme un surnombre. C'est la prochaine tâche : la décision du porteur (`projection.js`), pas le soutien (voir l'essai du 13 décembre ci-dessous : deux premières pistes mesurées et retirées).
  - Mesure sur 6 graines GOAP complètes (HEAD → soutien lisant la passe du porteur), moyennes : passes 223,0 → 235,3 ; rucks 187,7 → 188,7 ; plaquages 224,7 → 227,7 ; coups de pied 35,8 → 49,0 ; essais 5,2 → 5,7 ; points 45,7 → 48,7. Écarts dans le bruit d'un match à l'autre (mesure faite avant l'ajout de la marge d'indifférence ci-dessous, non refaite) ; le coût de calcul n'augmente pas (environ 530 s par match avec douze matchs en parallèle dans les deux cas).
  - *Essai du 13 décembre 2026, retiré* : deux changements de `projection.js` ont été mesurés pour que le porteur voie le 2 contre 1. (1) Pendant le vol de la passe, le défenseur reste engagé sur le porteur, et ne se tourne vers le receveur que selon SA lecture du jeu : sur la scène, aucun effet (passe 8,9 contre course 11,4, inchangés). (2) Les défenseurs de la projection de course visent le point de la course du porteur qu'ils atteignent avant lui (comme le plaqueur du moteur), au lieu de la position actuelle : la course tombe de 11,4 à 7,5 et la passe de 8,9 à 7,0, la course reste devant, et sur 6 graines complètes les passes passent de 256 à 194 en moyenne, les rucks de 199 à 162, les plaquages de 239 à 203, les coups de pied de 43,5 à 59,5 (essais 5,8 contre 5,5, points 45,3 contre 41,7). Les passes s'éloignent des ordres de grandeur d'un match réel : aucun des deux n'a été gardé. Conclusion : la pure poursuite n'est pas la seule cause ; le coût du retrait et la valeur de la passe elle-même (le receveur court avec les mêmes défenseurs à ses trousses) restent à examiner.
  - *Miroir* : tient au niveau de la FONCTION, pas de la scène. Le test unitaire `IND-13` (`server/test-v4-individual-placement.js`) donne le même écart latéral et le même retrait dans les deux sens (0,05 m). Il a révélé un défaut corrigé : plusieurs points ont exactement la même valeur dans la lecture de passe du porteur, et un écart de 0,01 m sur un défenseur vu changeait le choix. Le maximum est donc cherché sur TOUS les points atteignables (place de poste comprise), puis le plus proche du soutien est gardé parmi ceux qui sont à moins d'une marge du maximum (`vitesseMs × DT`, un pas de la projection à sa vitesse). Reste un départage par l'ordre quand deux points sont exactement à la même distance (place de poste d'abord, puis le y le plus bas, un repère absolu) ; il n'a pas été rencontré sur ces scènes.
  - *Scène complète* : les deux sens ne donnent pas le même résultat aux graines 1, 3, 4 et 6 (écart latéral de 6,2 à 12,5 m selon le sens ; passe reçue dans un seul sens à la graine 6). La graine 5 est symétrique, la 2 à 0,09 m près. **La source est en amont de ce changement** (mesure de l'arbitre, positions des 30 joueurs au pas de 0,1 s, graines 1 et 3) : le monde de la scène n'est déjà pas symétrique sur `HEAD`. Les plus grands écarts viennent des n° 14, en attaque et en défense (0,19 m et 0,08 m à 0,3 s, 0,76 m et 0,33 m à 0,6 s), et les n° 7 et 11 divergent dès 0,1 s. **Origine localisée le 13 décembre 2026** (sonde sur la scène, graine 1, pas de 0,1 s) : les premiers écarts sont les ailiers (n° 11 attaquant à 0,008 m dès 0,1 s, n° 14 attaquant à 0,076 m à 0,2 s, puis 0,19 m à 0,3 s et 0,76 m à 0,6 s), puis les n° 12, 8 et 5. C'est la convention de couloirs ABSOLUS, commune aux deux équipes et à LEGACY : `COULOIR_BASE` du moteur (11 à y = 7 m, 14 à y = 63 m pour A comme pour B) et, côté IA, `referenceAttaque` (11 à y = 6, 14 à y = 64) et `canalDefensif` (`ORDRE_CANAUX`). La scène B est la rotation de 180° de la scène A, pas ces couloirs : les joueurs éloignés dérivent donc vers des places qui ne sont pas l'image l'une de l'autre. Les couloirs ne sont d'ailleurs pas exactement symétriques entre eux (4/5 : 24 et 42, image attendue 46 ; 6/7 : 20 et 48, image 50). Les rendre relatifs à l'équipe toucherait LEGACY et la mise en place du coup d'envoi : non fait. Avant ce changement la scène semblait symétrique parce que le soutien ignorait les défenseurs ; la lecture de passe, discontinue, amplifie des écarts de 0,1 m. À faire : décider si les couloirs doivent devenir relatifs à l'équipe en GOAP (mise en place du coup d'envoi comprise), puis ajouter à `IND-13` un rejeu de scène complète (graines 1, 3, 4, 6).
**Valeurs supposées ou scripts relevés en lisant le code (point 6 de CLAUDE.md, non corrigés) :**
- `engine/ai/scrum-call.js` : les rôles du dialogue viennent des numéros (`[6,7,8,9].includes(o.numero)`). Il y a aussi un seuil `versLigne <= 15`, un pseudo-bruit `me.numero*37` et `puissance ?? 60`. Aux lignes 39 et 55, le « bruit » de décision est lui aussi tiré du numéro du joueur (relevé par l'arbitre).
- `engine/ai/lineout-call.js` : les rôles viennent aussi des numéros, et le bruit de `numero*37`.
- `engine/ai/penalty-choice.js` : en plus du bruit absolu ci-dessus, il y a des valeurs forfaitaires de touche (35 % à 5 m). La formule `pTir` ignore l'adresse du botteur, et la fin de match est fixée à `b.t > 4800*0.75`.
- `rugby-engine.js`, `_traiterPenalite` : carton jaune tiré au sort, 25 %, pour une faute à 5 m ou moins.
- `engine/ai/individual-placement.js:153` : `Math.sign(me.y - bal.y) || 1`, même asymétrie que la chistera, signalée par l'arbitre.
- `engine/ai/individual-placement.js`, `ATTACK_GAP` : la course à hauteur est réservée aux numéros 4 à 8, 10, 12 et 13, avec une profondeur (1,8 ou 2,8 m) et un décalage (9 ou 17 m) tirés de `num <= 8` : dépendance au numéro (points 1 et 2 de CLAUDE.md), présente avant le soutien en offre de passe, que celui-ci n'a pas levée. À remplacer par ce que le joueur perçoit et par ses caractéristiques.
- `engine/ai/individual-placement.js`, `lireOffrePasse` (relevé par l'arbitre le 13 décembre 2026) : grille de candidats forfaitaire (pas latéral de 3 m jusqu'à ±21 m, reculs 1 / 2,5 / 4 / 6 m, écart minimal 3 m, seuil de recul 0,45 m alors que le moteur sanctionne dès 0,3 m, marges de 2 m aux bords) ; instant d'évaluation = premier contact d'un adversaire quelconque, trajectoires en ligne droite ; défenseur de ma vitesse quand la sienne m'est inconnue. À dériver des intervalles entre défenseurs perçus et de la vitesse du soutien.

**À faire, dans l'ordre.**
1. La décision du porteur du 2 contre 1 : modéliser qu'un défenseur unique ne peut pas s'engager à la fois sur le porteur et sur le receveur (`projection.js`).
2. Le 8 repéré par la situation et non par son numéro (le demi sans 9 est fait).
3. Les valeurs forfaitaires de `penalty-choice.js`.
4. Les autres départages absolus du moteur (`m.cote` du maul, touche la plus proche, `Math.sign(...) || 1` sur `channelY`).

Chaque correction aura un cas rouge avant et vert après.

### [ ] FUNC-RM-035 — La maîtrise du drop (`gestes.drop`) ne joue pas sur sa réussite — P3

**Constat.** Le moteur tranche le drop avec l'`adresse` du tir au but. Ni le niveau de maîtrise du geste (1 = notions, 3 = spécialiste) ni la précision au pied n'interviennent : un spécialiste du drop et un joueur qui en a des notions ont la même chance (doc 15 : caractéristique `drop` « à créer »).

**À faire.** Faire dépendre la réussite du niveau de maîtrise et de la précision au pied, à partir de données sourcées, dans la même formule pour le moteur et pour la projection.

**Acceptation.**
- Seuls les joueurs engagés se dégagent du ruck, en un temps tiré de LEURS caractéristiques.
- La portée de plaquage (dernier pas et bras) vient des caractéristiques du plaqueur (taille, vitesse), elle est la même pour la projection et pour le moteur, et il faut le temps de la fermer.
- Mesurer, sans recalage, les rucks (repère 70 à 180 par match), les plaquages et les essais.

## Bilan du 5 décembre 2026 (suite) — sortie de ruck sans numéro

### [x] FUNC-RM-031 — La sortie de ruck GOAP donnait le ballon au n°9 parce qu'il porte le 9 — P2

**Constat.** Réserve de l'arbitre : `aPortee.find(j => j.numero === 9)` choisissait le relayeur, et le ruck attendait « le 9 » (`neuf9`, `neufPret`, `serviceRapide`). C'était un rôle désigné par le maillot, contraire à la règle « rien n'est scripté ».

**Corrigé.**
- **Moteur (GOAP).** Le joueur libre qui a choisi de jouer le ballon le demande (intention `ramasser`). Le moteur le lui remet s'il est libre et à portée ; s'il y a plusieurs volontaires, le plus proche le prend. Sinon le ballon va au joueur libre le plus proche.
- **Attente.** Le ruck attend au plus 1,2 s un volontaire qui n'est pas encore à portée, et n'attend personne si nul ne s'est proposé.
- **Événement.** Nouvel événement `RUCK_SORTIE` (« Sortie de ruck par le n°X »). LEGACY est inchangé.
- **Agent.** Un attaquant dont le but est `DISTRIBUTE_BALL` va à la base du ballon et le demande.
- **Mesure** (graines 1 et 2, 20 min) : 137 sorties, dont 126 par un volontaire.

  | Joueur qui sort le ballon | Sorties |
  |---|---|
  | n°9 | 118 |
  | n°10 | 8 |
  | avants et autres | 11 |

  C'est encore surtout le 9, mais par son choix (préférence pondérée de distribution), et un autre prend le ballon quand il n'est pas là.
- **Test.** `server/test-v4-ruck-release.js` : le 9 qui demande reçoit le ballon, et dans la contre-épreuve c'est le 10 qui demande et le reçoit, dans les deux sens.

- **Décision de repli prise depuis la base.** En GOAP, le moteur ne décide plus à la place du joueur qui a ramassé à la base. Il ne tire plus de chandelle (probabilités fixes 0,25 et 0,15), ni de percée à 0,10, et ne désigne plus d'avant lancé (`_designerAvantLance`). Le joueur décide seul par son intention ; le moteur lui laisse seulement 0,15 s, le temps que le ballon arrive.
  - Une première version avait ouvert cette branche à tout ramasseur. L'arbitre l'a REFUSÉE, puisque le moteur y décide à la place du joueur.
  - LEGACY est inchangé.
  - **Test** (graines 1 et 2, 20 min, hors combinaisons de lancement) : 0 chandelle tirée par le moteur et 0 désignation. Le même espion compte 4 chandelles et 284 désignations en LEGACY.

**Reste à traiter :**
- mesurer les ballons injouables, avant puis après le patch ;
- le reste de la logique de porteur LEGACY (`_tickPorte`) lit encore le n°9 et le n°10, ce qui sort du périmètre GOAP de ce patch.

## Audit du 5 décembre 2026 — décisions immédiatement après plaquage

### [x] BUG-RM-022 — Le plaqueur abandonne un ballon exposé avant l’arrivée du soutien — P1

**Reproduit** sur [`da56e56`](https://github.com/sebadiaz/Rugby.-Manager/commit/da56e56), GOAP, match de 40 min, graine 9, pas de 0,1 s. À 24:23,4, B13 plaque A15 vers (63,22 ; 44,55). Après son retour du bon côté, B13 est à 0,34 m du point (+1,0 s). Il choisit `DEFEND / CLOSE_GAP`, sort à 3,07 m (+2,1 s), alors que le premier soutien admissible d’A est encore à 7,45 m. A9 recycle. À 30:19, B11 quitte aussi A15 pour la couverture du fond avant l’arrivée du soutien. Sur les graines 1, 4 et 9 : 535 transitions contact → `RUCK` suivies, dont 176 avec aucun soutien admissible à 4 m ou moins au déclenchement (plaqueur initialement en jeu). Le filtre strict (plaqueur à 2,5 m ou moins après 0,3 s, puis à plus de 3 m, debout, animation terminée et soutien adverse encore à plus de 4 m) retient 2 cas. Ce n’est ni une mesure exhaustive ni une fréquence réelle.

**Cause.** Le plaquage bascule directement en `RUCK` ; le plaqueur couché à l’écran n’est pas à terre côté moteur (`solVisuel` sans `auSol`). `CONTEST_BREAKDOWN` demande seulement l’arrivée dans un rayon de 3 m et n’émet aucun geste de récupération. Le moteur, lui, exige moins de 2,5 m et un numéro dans `contestants`, liste qu’il établit lui-même. En scène contrôlée et en miroir, un 7 debout à 1 m choisissant de contester gagne le ballon avec tirage forcé à zéro si son numéro est dans la liste ; sans ce numéro, le même scénario donne mêlée pour ballon injouable. [Plaquage](https://github.com/sebadiaz/Rugby.-Manager/blob/da56e56/engine/rugby-engine.js#L3536-L3565) · [Grattage](https://github.com/sebadiaz/Rugby.-Manager/blob/da56e56/engine/rugby-engine.js#L6402-L6427) · [But agent](https://github.com/sebadiaz/Rugby.-Manager/blob/da56e56/engine/ai/agent-controller.js#L37-L47)

**Acceptation.** Distinguer plaquage et ruck formé ([lois 14 et 15](https://passport.world.rugby/fr/les-regles-du-jeu/regles-du-jeu-par-numero/14-le-plaquage/)). Le plaqueur lâche puis se relève ; s’il revient légalement devant un ballon exposé, lui permettre de choisir de le jouer. Un second défenseur légal doit pouvoir le devancer sans désignation du moteur. Si le ballon est protégé ou le ruck formé, l’agent choisit la garde ou un contre-ruck légal selon ce qu’il voit. Exiger un test miroir, un contrôle sans soutien, un contrôle avec soutien rapide, et une relecture des deux séquences ci-dessus. Ne pas forcer une récupération ni fixer un quota de turnovers.

**Traité le 5 décembre 2026.**
- **Moteur (GOAP).** Le grattage devient un geste que le défenseur DEMANDE (intention `contester`). Le moteur constate s'il a les mains sur le ballon (`_contesterAuRuck`). Il faut qu'il soit :
  - debout, non lié, de son côté, à 1,2 m du ballon ;
  - relevé de son plaquage (loi 14.5 : le marqueur `solVisuel` doit être écoulé) ;
  - arrivé avant la formation du ruck, c'est-à-dire avant qu'un attaquant soit lié au-dessus du ballon (loi 15). Arrivé avant, il peut continuer. Déblayé à plus de 1,5 m, il perd le ballon.
- **Plus de liste de numéros.** La liste `contestants` n'est plus lue en GOAP : n'importe quel défenseur qui gratte compte.
- **Issue tranchée par le moteur.** Le grattage du joueur pèse sur le turnover et sur la pénalité « ballon non rendu ». Avec un gratteur sur le ballon et sans soutien, le ruck n'attend plus 4 s.
- **IA.**
  - Nouveau fait `SELF_CONTESTING` (constat moteur) et nouvelle action A67 `JACKAL_BALL`.
  - `CONTEST_BREAKDOWN` vise désormais « mains sur le ballon ».
  - L'occasion se pèse à MON grattage quand je vois le ballon exposé et que j'y serai avant le premier attaquant que je vois arriver, temps de me relever compris.
  - Avec un gratteur à 20, le joueur ne gratte jamais ; à 50 ou 85, il gratte 16 fois sur 16 en scène sans soutien.
- **Test :** `server/test-v4-grattage.js` (7 tests) :
  - miroir A/B sans soutien ;
  - n°1, 12 et 14 ;
  - issue variable, avec le turnover au gratteur ;
  - soutien lié (ruck formé : plus de mains) ;
  - gratteur arrivé avant la formation, puis déblayé ;
  - légalité ;
  - LEGACY.
- **Mesure (6 matchs GOAP complets).** Turnovers 10,7 → 13,8 par match, dans le repère de 12 à 18. Les autres valeurs sont stables : points 37, essais 4,3, rucks 249, pénalités 22,7, mêlées 17,5.
- **Reste à traiter :** le contre-ruck en poussant d'un défenseur lié, et la relecture des deux séquences de la graine 9 (24:23 et 30:19). Les deux sont traités dans les troisième et quatrième essais de BUG-RM-023 (contre-ruck démontré au quatrième), sur une branche non fusionnée.

### [x] QA-RM-012 — Les compteurs de voisinage sont présentés aux agents comme des joueurs engagés — P2

**Reproduit.** Un attaquant à 7 m du point, au sol et hors du champ du défenseur, est absent de la liste des adversaires vus mais compte dans `attackersCommitted` dès que le ballon est visible. Le moteur transmet un total à 8 m, pas des liaisons ni des arrivées légales ; le fait `ballAvailable` s’ouvre sur le chrono à 1,2 s. [État moteur](https://github.com/sebadiaz/Rugby.-Manager/blob/da56e56/engine/rugby-engine.js#L9981-L9994) · [Perception](https://github.com/sebadiaz/Rugby.-Manager/blob/da56e56/engine/ai/perception.js#L105-L115)

**Acceptation.** Séparer joueurs visibles, temps d’arrivée estimé, joueurs réellement engagés et ballon jouable. Un joueur masqué ou au sol ne doit pas compter comme un soutien engagé. Distinguer un joueur qui arrive à 2 m en course d’un joueur à 2 m derrière le regroupement ou indisponible.

**Traité le 5 décembre 2026.** Chaque agent lit le ruck sur SA perception (`ruckLu` dans `deriveSituation`) :
- les joueurs **engagés** (liés, ou debout à 1,5 m du ballon de leur côté) ;
- ceux qui **arrivent** (de leur côté, debout, courant vers le ballon), avec un temps d'arrivée estimé d'après leur vitesse et leur fatigue visibles ;
- son propre temps, relevé compris.

Un joueur au sol, non vu, du mauvais côté ou qui ne vient pas vers le ballon ne compte pas. `risqueContestation`, `ruckDejaTenu` et le ballon exposé en dépendent. Les compteurs à 8 m restent transmis mais ne décident plus. Les tests des troisièmes lignes construisent désormais leurs scènes avec de vrais corps au lieu d'injecter des compteurs.

**Reste à traiter :** `ballAvailable` reste fondé sur le chrono de 1,2 s.

## Bilan du 5 décembre 2026 — liaison réelle au ruck

### [x] FUNC-RM-030 — Personne ne se lie au ruck en GOAP : tous les soutiens tentent de ramasser le ballon — P2

**Constat.** L'action `BIND_RUCK` n'était jamais jouée. Le but `SECURE_RUCK` avait pour objectif « avoir le ballon » (`HAS_BALL`), donc chaque soutien planifiait `SECURE_BALL`. Sur 20 min (graine 1), on comptait 198 tentatives de ramassage pour 35 réussites. Le moteur ne savait pas non plus qui était lié : seule la distance au ballon comptait, et le n°9 était préféré pour la sortie.

**Corrigé (5 décembre 2026).**
- **Moteur (loi 15).** Un joueur qui demande à se lier (intention `lier`) l'est si le moteur le constate : il est debout, de son côté, le corps au-dessus du ballon (1,5 m).
  - Lié, il tient sa place jusqu'à la fin du ruck et fait mur face aux autres corps. Il pousse quel que soit son numéro, et ne joue pas le ballon à la main : c'est un joueur libre qui le sort.
  - Les autres joueurs voient la liaison (`lie`), et elle pèse sur la fatigue.
  - Elle cesse dès que le ruck se termine.
  - LEGACY n'est pas concerné : sans intention d'agent, personne n'est lié.
- **IA.**
  - L'objectif de `SECURE_RUCK` devient « être lié » (`SELF_BOUND`). Le fait `SELF_BOUND` est celui que le moteur a constaté, et non plus une simple distance.
  - `SECURE_BALL` exige de ne pas être lié.
  - `BIND_RUCK` vise le dessus du ballon, de son côté.
- **Mesures** (graine 1, 20 min) : 165 liaisons réussies, et 28 tentatives de ramassage au lieu de 198.
- **Statistiques GOAP** (6 matchs complets, avant puis après) :

| Statistique | Avant | Après |
|---|---|---|
| Points | 34 | 39,5 |
| Essais | 3,3 | 3,8 |
| Rucks | 254 | 224 |
| Turnovers | 11 | 10,7 |
| Mêlées | 18,2 | 18,7 |
| Pénalités | 26 | 23,7 |
| Passes | 448 | 405 |
| Plaquages | 309 | 282 |
| Ballons injouables au ruck | 0,7 | 2 |

  La hausse des ballons injouables est attendue : un joueur lié ne ramasse plus.
- **Test :** `server/test-v4-liaison-ruck.js`, en vrai match. Il vérifie que :
  - des joueurs se lient dans plus de la moitié des rucks ;
  - aucun joueur lié ne sort le ballon ;
  - un joueur lié tient sa place, de son côté, et que la liaison cesse avec le ruck ;
  - LEGACY n'est pas touché.

**Reste à traiter :**
- les défenseurs ne se lient pas encore pour contre-rucker (contestation par proximité, liste `contestants` du moteur) ;
- la sortie de ruck préfère encore le n°9 quand plusieurs joueurs libres sont à portée (`aPortee.find(j => j.numero === 9)`).

## Bilan du 4 décembre 2026 — moteur de fatigue et appels sous le ballon

**Livré sur `claude/sharp-faraday-2c0k9h` puis fusionné dans `main`.**

- **Moteur de fatigue individuel** ([d8f6cfe](https://github.com/sebadiaz/Rugby.-Manager/commit/d8f6cfe), [doc 22](docs/SIMULATION_V4/22_FATIGUE.md)). Il remplace l'horloge commune aux trente joueurs. Chaque joueur s'use selon ses courses mesurées, ses regroupements et ses plaquages, lus avec sa masse et son endurance.
- **Plancher de plaquage abaissé à 0,75.** Avec 0,80, 93 % des duels d'un trois-quarts aux appuis vifs atteignaient la borne.
- **Écoute des « J'ai ! » sous un ballon en vol** ([a88b273](https://github.com/sebadiaz/Rugby.-Manager/commit/a88b273)).
- **Vérifications.**
  - Invariants : 156 sur 156.
  - Calibration LEGACY : 7,3 essais et 60 points par match, sur 20 matchs.
  - Parcours navigateur : 584 sur 584.
  - Les deux patchs ont été validés par l'agent arbitre.

### [x] BUG-RM-020 — Trop de joueurs courent sous un ballon en vol — P2

**Défaut préexistant, rendu visible par de nouvelles scènes de match.** Le test « COUP DE PIED EN VOL… pas de ruée » de `server/test-v4-individual-placement.js` échoue. Il trouve 5 joueurs de B sous le ballon à la graine 4 (t = 167 s), puis 4 à la graine 9 (t = 10,5 s).

L'IA d'avant le moteur de fatigue choisit exactement les mêmes joueurs sur les mêmes états de jeu. Le test fait décider chaque agent sur une perception d'un seul instant, sans mémoire ni appel. Le n°6 n'y connaît que 3 partenaires.

En vrai match GOAP (graines 1 à 3, 40 min), plus de 3 joueurs d'une même équipe étaient sous le ballon dans 26 échantillons équipe × instant sur environ 2 400. Après l'écoute des « J'ai ! », il en reste 21. Les cas restants sont surtout de longs coups de pied tombant dans le vide, à 24 m ou plus de tout receveur. Certains joueurs y voient peu de partenaires, et l'appel ne porte qu'à 14 m.

**Acceptation.** Laisser le test rouge tant que la cause n'est pas traitée : ne pas l'assouplir et ne pas choisir les graines. Piste : classer les joueurs au point de chute selon le temps d'arrivée, calculé avec la vitesse de chacun, plutôt que selon la distance. Un joueur qui ne peut pas arriver avant le rebond va au soutien ou à la couverture. Mesurer ensuite les ruées et les ballons tombés sans receveur sur les mêmes graines.

**Corrigé (4 décembre 2026).**
- **Classement au point de chute :** chaque joueur se classe au TEMPS d'arrivée. Il compare sa vitesse de pointe, sa fatigue comprise, aux qualités visibles des partenaires qu'il voit. La distance seule ne compte plus.
- **Temps de vol :** le moteur publie les secondes de vol restantes (`chute.resteS`). Un joueur qui ne peut pas être sous le ballon avant la chute n'y va que s'il est, à sa connaissance, le premier à pouvoir y arriver. Sinon, il va au soutien ou à la couverture.
- **Visibilité :** un ballon en l'air n'est plus masqué par les corps. Avant, le test de lecture du point de chute du même scénario échouait aussi, mais l'assertion sur la ruée, placée avant, le cachait.
- **Mesures en GOAP**, 40 min :
  - ruées de plus de 3 joueurs sous le ballon : 21 → 0 échantillons sur environ 2 100, graines 1 à 3 ;
  - ballons tombés à plus de 10 m du receveur le plus proche : 2 → 3, et à plus de 20 m : 0 → 1, sur 45 chutes, graines 1 à 4. Dans le cas à plus de 20 m, l'arrière, compté devant, est resté en couverture.
- **Piste écartée :** ne compter que les partenaires qui courent vers le point de chute a été essayé, puis retiré. Les ballons tombés loin de tout receveur passaient alors à 9.
- **Test :** `test-v4-individual-placement` passe 20 sur 20.

### [x] BUG-RM-021 — L'endurance pèse deux fois moins en fin de match qu'avant le moteur de fatigue — P2

L'invariant « un joueur endurant garde sa vitesse de pointe en fin de match » oppose une endurance de 90 à 30, sur 32 graines. Il donne 0,040037 pour un seuil de 0,04, contre 0,082 avec l'ancienne horloge. L'endurance agit désormais sur chaque effort et sur la récupération, mais son effet net sur la vitesse finale est faible. Le moindre changement sans rapport peut faire rougir le test. [Coût d'endurance](engine/rugby-engine.js)

**Acceptation.** Mesurer la marge sur trois lots de 32 graines. Si elle reste juste, revoir la part de la fatigue de fond, qui dépend le plus de l'endurance, sans faire sortir la calibration de sa fourchette. Ne jamais baisser le seuil du test.

**Corrigé (4 décembre 2026).**
- **Coût d'endurance :** `clamp(1 + (66 − endurance) / 30 ; 0,2 ; 2,5)`, au lieu du diviseur 35 et des bornes [0,35 ; 2,0]. L'endurance pèse davantage aux extrêmes, et peu sur un joueur moyen.
- **Invariant sur trois lots de 32 graines :** 0,041, 0,047 et 0,042, contre 0,040, 0,039 et 0,042 auparavant. Le seuil du test n'a pas été baissé.
- **Calibration LEGACY sur 20 matchs :** 7,0 essais et 57,8 points.
- **Variante écartée :** donner plus de poids à la fatigue de fond (0,65) renforçait l'endurance mais faisait sortir la calibration, à 8,4 essais et 65,7 points.
- **Marge :** elle reste modeste, car l'estimateur du test (vitesse maximale observée) est bruité.

### [x] QA-RM-010 — Deux dettes à la règle « rien de scripté » dans l'IA — P3

- `engine/ai/goals.js` repère le demi de mêlée partenaire par `numero === 9` (`neufAuBallon`). Il s'agit d'une lecture de numéro de poste antérieure à ce patch.
- `engine/ai/action-cost.js` et `engine/ai/individual-placement.js` écrivent en dur la perte de vitesse due à la fatigue (0,15). Elle devrait être lue depuis `FATIGUE.PERTE_VITESSE` du moteur, sinon les deux fichiers risquent de diverger au prochain réglage.

**Acceptation.** Remplacer la lecture du numéro par ce que le joueur perçoit, par exemple le partenaire qui sert le ballon au ruck. Partager la constante de fatigue avec le moteur.

**Corrigé (4 décembre 2026).**
- **Lecture du numéro supprimée :** `neufAuBallon` (`numero === 9`) devient `partenaireAuBallon`.
  - Un partenaire compte comme distributeur s'il est debout, disponible, non lié et à 4 m au plus du ballon.
  - Il sert à ma place s'il passe mieux que moi (qualité `passe` vue), ou, à qualité égale, s'il est plus près que moi. Aucun numéro n'est lu.
  - Les agents voient comme « liés » (`lie`) les corps d'une mêlée ou d'un maul.
  - Au ruck, le rayon de 2,2 m sert seulement à la charge de fatigue. Il marquait aussi le joueur debout à la base, ce qui le cachait comme distributeur (refus de l'arbitre).
  - Instants de ruck avec deux distributeurs ou plus, en GOAP sur 40 min : 3,0 % et 3,2 % (graines 1 et 2), contre 6,1 % et 5,9 % avec l'IA d'avant.
  - Nouveau test en vrai match dans `test-v4-goals` : le joueur debout à la base est vu au ballon.
- **Tests corrigés :**
  - `test-v4-goals` : dans le scénario S01, le 9 est le plaqué, au sol. Le test le met debout pour le cas « 9 au ballon », et ajoute le cas « 9 au sol, le 10 sert ».
  - `test-v4-thirty-agents` D03 : il compte aussi les plaquages d'un joueur sorti sur protocole, gardés dans `statsJoueursSortis`, au même numéro.
- **Constante de fatigue partagée :** le moteur publie `perteVitesseFatigue` dans son état. Les agents la lisent au lieu de recopier 0,15.
- **Reste à traiter :** d'autres lectures de numéro de partenaire subsistent dans l'IA (`action-cost.js`, `individual-placement.js`, `open-play.js`, `scrum-call.js`, `world-model.js`, `lineout-call.js`). Elles relèvent d'une passe dédiée.

### [ ] QA-RM-011 — Réserves de l'arbitre sur le classement au point de chute et l'endurance — P3

**Traité le 5 décembre 2026.**
- **Fatigue des partenaires :** chaque joueur voit souffler ses partenaires. La perception publie leur fatigue, et le rang au point de chute s'en sert.
- **Unités du repli :** sans vitesse connue, tout se compare en mètres et le temps de vol n'est pas lu.
- **Égalité sous une chandelle :** un épisode de ruée réapparu (4 joueurs de A, graine 2, à 1 420 s) n'était pas une course. Les quatre joueurs étaient déjà sous le ballon, à égalité de temps, et aucun ne comptait les autres devant lui.
  - Désormais, si deux partenaires peuvent tous deux être sous le ballon avant sa chute, celui qui a les mains les plus sûres le prend.
  - Les mains sûres sont la qualité « passe », celle que le moteur lit lors d'une réception disputée. Sinon, le premier arrivé passe devant.
  - Aucune constante n'est ajoutée.
- **Mesures en GOAP, 40 min :**
  - ruées de plus de 3 joueurs : 0 (graines 1 à 3) ;
  - ballons tombés à plus de 10 m du receveur le plus proche : 3 sur 56, et à plus de 20 m : 0 (graines 1 à 4). Avant, 3 sur 45 et 1 ;
  - distance médiane du receveur au point de chute : 0,4 m.
- **Rucks sans distributeur :** le chiffre d'environ 40 % comptait surtout le temps où le ballon n'est pas encore jouable, soit 70 % des instants de ruck.
  - Une fois le ballon jouable, les rucks qui restent plus d'une seconde sans distributeur ne sont que 3 à 8 %. Les rucks GOAP durent autant que ceux de LEGACY : médiane de 1,8 à 2,0 s, contre 1,6 à 1,8 s.
  - Les fautes au ruck existent bien en GOAP : 21 à 29 pénalités par match, contre 22 à 29 en LEGACY.

**Reste ouvert :** justifier le plancher d'endurance à 0,2 ; modéliser la liaison au ruck.

**Réserves initiales :**

Le patch des corrections BUG-RM-020, BUG-RM-021 et QA-RM-010 a été validé avec trois réserves non bloquantes.

- **Fatigue des partenaires ignorée :** un joueur compte sa propre fatigue, mais il estime ses partenaires à fatigue nulle (`vitesseDe(m.qualites.vitesse, 0)` dans `engine/ai/goals.js`). Il se juge donc plus lent qu'eux et leur laisse plus souvent le ballon. Piste : publier la fatigue visible des partenaires proches (essoufflement) dans la perception.
- **Unités du repli :** sans attribut de vitesse, `tempsMoi` est une distance en mètres, comparée ensuite à `resteS` en secondes. Ce cas n'arrive pas en match réel, mais le repli doit rester homogène.
- **Plancher d'endurance à 0,2 :** un joueur d'endurance 90 paie un effort environ cinq fois moins cher que la moyenne. Il faut justifier ce plancher dans la doc 22 et le surveiller dans la matrice de niveaux.
- **Liaison au ruck non modélisée :** le moteur ne distingue pas les corps réellement engagés au ruck. Un avant lié à 4 m ou moins du ballon et meilleur passeur peut donc compter comme « au ballon ».
- **Rucks sans distributeur :** environ 40 % des instants de ruck n'en ont aucun, en GOAP, avant comme après ce patch. Il faut chercher si le ballon n'est pas encore disponible pendant ces instants, ou si la base reste vraiment vide.
- **Ballons tombés sans receveur :** à suivre sur plus de graines (3 cas sur 45 à plus de 10 m, 1 à plus de 20 m). Si ces cas augmentent, revoir la règle « je ne peux pas y être à temps et quelqu'un est devant ».

## Bilan du 4 décembre 2026 — réceptions et identité des joueurs

Sur [main à 619514f](https://github.com/sebadiaz/Rugby.-Manager/commit/619514f096213d6c81faca8708c9b73c438e7af9), les trois scénarios de `server/test-invariants.js` consacrés à BUG-RM-015, 016 et 017 ont été rejoués avec succès. Les tests couvrent les deux équipes : soutien derrière le dernier joueur ayant touché le ballon, reprise sur la ligne d’essai après un coup de pied à suivre aplati par la défense, et direction de la touche rapide. Les trois entrées du 27 novembre conservent leur statut et leur historique.

### [ ] BUG-RM-018 — Après dix secondes, un joueur peut ramasser un ballon à près de 35 m — P1

**Cas limite reproduit.** GOAP, graine 4, match de 4 800 s. Dans la phase `COUP_DE_PIED_JEU`, placer un petit coup de pied de A au sol en (85, 35), les trente joueurs debout et en jeu en (50, 35), avec `_receptionEnAttente=true`. À partir de 9,80 s d’attente, un pas de 0,1 s laisse le ballon libre. À partir de 9,95 s, le même pas rend B8 porteur à x = 50,02, soit à 34,98 m du ballon. Le délai désactive la condition de proximité. Le suivi P2-90 documente ce garde-fou. Sur quatre matchs LEGACY terminés (graines 1 à 4, pas de 0,1 s), 174 réceptions suivies se terminent en phase de jeu porté. Aucune n’atteint le délai de 10 s, le maximum observé est de 5,6 s. La fréquence en GOAP reste à mesurer. [Moteur](https://github.com/sebadiaz/Rugby.-Manager/blob/619514f/engine/rugby-engine.js#L5631-L5669) · [Historique P2-90](https://github.com/sebadiaz/Rugby.-Manager/blob/619514f/TODO_AUDIT.md#p2-90-ballon-au-sol-après-un-coup-de-pied--ramassé-par-le-premier-arrivé-jamais-à-distance)

**Effet sur le score et les reprises, reproduit sur [`8270886`](https://github.com/sebadiaz/Rugby.-Manager/commit/8270886).** Graine 4, phase `COUP_DE_PIED_JEU`, petit coup de pied (`CHIP`) arrêté au milieu de l’en-but, attaquants à 32 m et défenseurs à 42 m de la ligne, tous debout et en jeu. Avec un pas de 0,1 s à partir de 9,80 s, le ballon reste libre. À partir de 9,95 s, en forçant le tirage à `0`, le moteur accorde un essai (+5) sans contact ; à `0.99`, il accorde à la défense un renvoi sur sa ligne, également sans contact. Les deux résultats sont reproduits dans chaque sens d’attaque, en GOAP et en LEGACY. Ce sont des cas isolés, pas des événements observés en match complet. [Choix du porteur et issue dans l’en-but](https://github.com/sebadiaz/Rugby.-Manager/blob/8270886/engine/rugby-engine.js#L5638-L5734)

**Vérification du 11 décembre, [moteur 89fdcab](https://github.com/sebadiaz/Rugby.-Manager/blob/89fdcab/engine/rugby-engine.js#L5688-L5734).** Le scénario d’en-but ci-dessus reproduit encore l’essai ou le renvoi sans contact dans les deux sens, en GOAP et en LEGACY. En complément, [audit du match](https://github.com/sebadiaz/Rugby.-Manager/blob/89fdcab/server/audit-regles-simulation.js), graine 4, 4 800 s, pas de 0,1 s. Relever le chronomètre d’attente à chaque appel de `_tickReceptionCoupDePied` qui aboutit à `PORTE` avec un porteur. GOAP : 21 réceptions, maximum 3,1 s ; LEGACY : 43, maximum 6,2 s. Aucune des 64 n’atteint 10 s. Ce décompte exclut les issues en essai, renvoi ou mêlée ; une graine ne permet pas d’estimer la fréquence du défaut en match.

**Acceptation.** Avant et après 10 s, garder le ballon libre tant qu’aucun joueur admissible n’est à portée. En jeu courant, le premier joueur admissible au contact devient l’unique porteur. Dans l’en-but, ni essai ni renvoi sans contact ; vérifier l’essai si l’attaquant aplatit, et le renvoi sur la ligne si la défense aplatit. Tester chaque sens en GOAP et en LEGACY, puis mesurer la durée des ballons libres en match pour repérer un éventuel blocage.

### [ ] BUG-RM-019 — Changer de maillot modifie les traits de personnalité tirés pour un joueur identifié — P2

**Réserve de la PR #58 reproduite par le constructeur du match.** GOAP, graine 4, équipe A, durée 4 800 s. Aligner successivement le même `joueurId: 'audit-6-7'` en 6 puis en 7, avec vitesse 65, plaquage 72 et puissance 70, sans personnalité explicite. La concentration passe de 47,5 à 30,1 et l’altruisme de 67,8 à 46,3. Dans les deux compositions, le joueur conserve ses 182 cm et ses 90 kg. Le numéro entre encore dans la clé du tirage des traits. L’effet sur les décisions d’un match complet n’a pas été mesuré. [Tirage des traits](https://github.com/sebadiaz/Rugby.-Manager/blob/619514f/engine/rugby-engine.js#L623-L629) · [PR #58](https://github.com/sebadiaz/Rugby.-Manager/pull/58)

**Contre-épreuve du 11 décembre sur [89fdcab](https://github.com/sebadiaz/Rugby.-Manager/blob/89fdcab/engine/rugby-engine.js#L625-L626).** Même configuration, en ajoutant le maillot 8 : concentration 47,5 / 30,1 / 40,9 et altruisme 67,8 / 46,3 / 61,5 pour les maillots 6 / 7 / 8. Taille et masse restent à 182 cm et 90 kg dans les trois compositions.

**Acceptation.** À graine, équipe et identité identiques, permuter les numéros 6, 7 et 8 et obtenir les mêmes traits. Vérifier également que deux identités distinctes peuvent différer et que les valeurs explicitement fournies gardent la priorité.

## Bilan du 27 novembre 2026 — trois défauts reproduits sur main

Scénarios moteur isolés en mode GOAP, graine 4, sur [420aab2](https://github.com/sebadiaz/Rugby.-Manager/commit/420aab2). La fréquence de ces défauts en match complet reste à mesurer.

### [x] BUG-RM-015 — Le 9 en soutien est déclaré hors-jeu sur un ballon échappé en arrière — P1

**Régression introduite par la [PR #53](https://github.com/sebadiaz/Rugby.-Manager/pull/53).** Placer A10 à x = 50 et A9 à x = 49,8, tous deux à y = 35. Quand le 10 échappe le ballon en arrière, il rebondit à x = 46,79. Le 9 reçoit un indicateur de hors-jeu de 6 s. Le scénario miroir donne le même résultat pour B9 à x = 50,2 avec un rebond à x = 53,21. [Traitement du ballon échappé](https://github.com/sebadiaz/Rugby.-Manager/blob/420aab2/engine/rugby-engine.js#L5128-L5143)

**Acceptation.** Évaluer le placement au moment où le 10 joue le ballon. Dans les deux sens, le soutien derrière le 10 peut disputer le ramassage. Un partenaire initialement devant le 10 doit être remis en jeu avant d’intervenir. [Loi 10.1](https://passport.world.rugby/laws-of-the-game/laws-by-number/10-offside-and-onside-in-open-play/)

**Corrigé (27 novembre 2026).** `_ballonEchappe` évalue le hors-jeu devant le RECEVEUR qui a joué le ballon (sa position au moment de l'échappé), plus devant le point de rebond ; le hors-jeu se replie derrière lui. Test `BUG-RM-015 (loi 10.1)` de `server/test-invariants.js`, dans les deux sens : 9 juste derrière le 10 en jeu, 12 devant le 10 hors-jeu.

### [x] BUG-RM-016 — Un coup de pied à suivre aplati par la défense donne un renvoi aux 22 — P2

**Reproduit.** A botte en jeu courant dans l’en-but de B. B15, seul à portée, aplatit. Le journal émet `RENVOI_22` et place le renvoi de B à x = 78. BUG-RM-014 couvre la distance que doit franchir un renvoi déjà choisi. Ici, l’erreur survient lors du choix de la reprise. [Réception dans l’en-but](https://github.com/sebadiaz/Rugby.-Manager/blob/420aab2/engine/rugby-engine.js#L5614-L5622)

**Acceptation.** Rejouer dans les deux camps. Après ce coup de pied en jeu courant, la défense effectue le renvoi sur sa ligne d’essai. Comme témoin, après une pénalité au but manquée puis aplatie par la défense, accorder le renvoi aux 22. [Lois 12.11–12.12](https://passport.world.rugby/fr/les-regles-du-jeu/regles-du-jeu-par-numero/12-coup-d-envoi-et-renvois/)

**Corrigé (27 novembre 2026).** Coup de pied d'attaque en jeu courant aplati par la défense dans son en-but : renvoi depuis la ligne d'essai (`_nouvelleManche` sur la ligne, `renvoiEnBut`), loi 12.12b. Le renvoi aux 22 m après pénalité ou drop manqués (12.11) n'est pas touché. Test `BUG-RM-016 (loi 12.12b)` dans les deux camps ; le test P2-93 attend désormais le renvoi d'en-but.

### [x] BUG-RM-017 — Une touche rapide vers l’avant est validée — P2

**Reproduit.** Placer le lanceur A en (40, 0) et A2 en (41,5, 8), sans défenseur à proximité. La remise rapide aboutit en phase `PORTE` avec A2 porteur, malgré un lancer de 1,5 m vers l’en-but adverse. Le filtre autorise jusqu’à 2 m d’avance. [Sélection du partenaire](https://github.com/sebadiaz/Rugby.-Manager/blob/420aab2/engine/rugby-engine.js#L2388-L2405)

**Acceptation.** Tester les deux sens d’attaque avec un partenaire devant, à hauteur puis en retrait. Le lanceur écarte la cible devant lui et peut servir chacune des deux autres si le ballon parcourt au moins 5 m et que les autres conditions de remise rapide sont réunies. [Loi 18.4](https://passport.world.rugby/laws-of-the-game/laws-by-number/18-touch-quick-throw-and-lineout/)

**Corrigé (27 novembre 2026).** Le filtre de `_tickToucheRapide` n'accepte plus qu'un partenaire à hauteur ou en retrait du lanceur (au lieu de 2 m devant), toujours à 5 m ou plus de la touche. Test `BUG-RM-017 (loi 18)` dans les deux sens : partenaire devant refusé, à hauteur et en retrait servis.

## Audit du 22 novembre 2026 — arbitrage et IA individuelle

**Version jouée et périmètre.** Moteur de [main à 37e16ba](https://github.com/sebadiaz/Rugby.-Manager/commit/37e16ba1b8765fb6fbf41dbbeea5fe83116a417e). Exécution de `node server/audit-regles-simulation.js GRAINE MODE` pour les graines 1 à 6 dans chacun des deux modes, au pas de 0,1 s. Sur la démo publique, le parcours « Match rapide » de 5 minutes avec les 30 agents cochés a produit une feuille de match à 0–7, puis la relecture s'est ouverte au coup d'envoi. Le parcours Club avec remplacement et rechargement reste à vérifier en GOAP (QA-RM-004/005).

| Événements observés par le script | LEGACY | GOAP |
| --- | ---: | ---: |
| Placements au coup d'envoi | 103 | 97 |
| Événements de passe avec passeur et receveur identifiés | 2 166 | 1 885 |
| Essais ordinaires / transformations | 48 / 48 | 42 / 42 |
| Alertes de position au ruck, avant dédoublonnage | 38 | 2 |

**Interprétation.** Aucune transformation signalée sans essai préalable. Au ruck, le détecteur compare le joueur au centre du regroupement et peut compter deux pas successifs pour le même joueur (GOAP 4, B8 à 4 848 s). Pour qualifier une faute, mesurer le dernier pied, l'appartenance au ruck, le repli et l'intervention effective. Le script ne vérifie pas systématiquement le lâcher du ballon au plaquage, les liaisons du maul, la légalité d'une marque ni le geste dessiné du juge de touche.

### [x] BUG-RM-013 — Le n°15 obtient un marque sur le coup d’envoi — P2

**Traité (22 nov.).** `_tickCoupEnvoi` ne tire plus de marque sur une reprise au centre (coup d'envoi, reprise après un score : loi 17.4 du règlement 2025 conservé dans `rules/`). La marque reste possible sur un coup de pied adverse en jeu courant et sur un renvoi aux 22 m. Test : « marque (loi 17.4) » dans `server/test-invariants.js` (80 reprises, coups longs réceptionnés dans les 22 m, 0 marque).

**Reproduit.** À partir de `new MatchEngine(8, 4800)`, avancer au pas de 0,1 s depuis l'ouverture. B botte de la médiane, A15 reçoit dans ses 22. À 3,5 s, le journal accorde un coup franc pour marque à A. La branche de réception de [`_tickCoupEnvoi`](https://github.com/sebadiaz/Rugby.-Manager/blob/37e16ba/engine/rugby-engine.js#L2058-L2066) applique le tirage de marque à cette reprise. La [loi 17.4](https://passport.world.rugby/fr/les-regles-du-jeu/regles-du-jeu-par-numero/17-le-marque/) exclut le coup d'envoi et le renvoi après un score.

**Acceptation.** Rejouer la réception à l'ouverture, après un score et sur un coup de pied adverse en jeu courant. Les deux premières se poursuivent en jeu. Dans le troisième cas, une réception directe admissible accompagnée de l'appel donne le coup franc au réceptionneur.

### [x] BUG-RM-014 — Un renvoi aux 22 valable est sanctionné comme un engagement trop court — P2

**Traité (22 nov.).** La ligne à franchir dépend du type de reprise (loi 12.6 et 12.13) : 10 m au coup d'envoi, ligne des 22 m franchie dès que le ballon avance au renvoi aux 22 m, 5 m au renvoi d'en-but. Test : « reprise (loi 12) » (4 m depuis chaque ligne, dans les deux camps). Le cas où un adversaire joue le ballon avant les 10 m (12.7) et le choix « refaire jouer ou mêlée » (12.6) n'ont pas été retravaillés ici : la mêlée reste la seule suite donnée à un engagement court.

**Reproduit sur une reprise isolée.** `new MatchEngine(7, 4800)`, puis `m._nouvelleManche('B', 22)`. Avancer au pas de 0,1 s pendant `COUP_ENVOI`. A10 frappe de x=22 vers x=26,04. À 2 s, le journal émet `COUP_ENVOI_COURT` et la phase devient `MELEE`. Pour ce renvoi, le ballon a bien franchi la ligne des 22. La [loi 12.13 et son tableau](https://passport.world.rugby/fr/les-regles-du-jeu/regles-du-jeu-par-numero/12-coup-d-envoi-et-renvois/) distingue la ligne des 22, celle des 5 m pour un renvoi d'en-but, et la distance de 10 m applicable depuis la médiane. Le [moteur](https://github.com/sebadiaz/Rugby.-Manager/blob/37e16ba/engine/rugby-engine.js#L1993-L2002) emploie le même indicateur pour ces reprises.

**Acceptation.** Tester dans les deux sens un ballon qui avance de 4 m depuis chacune des trois lignes. Depuis les 22, laisser jouer. Pour les autres reprises, vérifier les options de l'équipe adverse selon la loi 12, y compris le cas où un adversaire joue un engagement avant les 10 m.

### [x] QA-RM-008 — Le skill d’arbitrage et son script peuvent produire un verdict erroné — P2

**Traité (22 nov.).** Skill : numérotation 2025 (8 points, 9 jeu déloyal, 10 hors-jeu, 11 en-avant, 12 reprises), choix « refaire jouer ou mêlée » (12.6) et exception 12.7. Script : score recomposé avec le supplément de l'essai de pénalité (`server/audit-score.js`), égalité vérifiée (code de sortie 1), fin de match vérifiée (code 2), règles non couvertes listées. Tests : « audit : le score recomposé… ». Assistant de touche : pose vérifiée visuellement pour les deux équipes et les deux orientations ; bras de sprite retirés (plus de « quatre bras »).

Le [skill rapport-regles-rugby à a990f94](https://github.com/sebadiaz/Rugby.-Manager/blob/a990f94/.claude/skills/rapport-regles-rugby/SKILL.md) se trouve sur la branche de travail. Son tableau mélange les numéros des lois. Le [règlement conservé dans le dépôt](rules/world-rugby-laws-2025.txt) classe les points en loi 8, le jeu déloyal en 9, le hors-jeu de jeu courant en 10 et l'en-avant en 11. Son raccourci « moins de 10 m → mêlée » omet le choix de refaire jouer et l'exception de la loi 12.7.

Le [script d'audit](server/audit-regles-simulation.js) recompose les points en accordant cinq points à tous les essais, y compris ceux de pénalité déjà comptés dans `essais`. Il omet leur supplément de deux points. Exemples GOAP : graine 4, score moteur 26–19, recomposition 22–19 ; graine 5, 21–34 contre 21–32. Le script imprime les deux scores sans vérifier leur égalité ni indiquer si la limite de pas a été atteinte. **Acceptation.** Ajouter un cas à 7 points sans transformation, un cas ordinaire à 5 + 2, contrôler la phase finale et signaler explicitement les règles non couvertes.

**Assistant de touche, sur la branche a990f94.** Sur le match LEGACY de graine 1 terminé, 30 entrées en touche ont produit un signal unique portant la bonne équipe (A 12, B 18). Le test générique de rendu passe sur cinq formats mais utilise `assistants: []`. La direction du bras et la visibilité du drapeau restent à contrôler visuellement pour les deux équipes et les deux orientations.

### [x] QA-RM-009 — Trois scénarios de test échouent sur main — P1

**Traité (22 nov.).** `test-v4-facts` S08 : zéro porteur pendant le vol puis un seul porteur identifié. `test-v4-budget` D08 : scénario S02 (n°8, deux actions nécessaires) et reprise des décisions après le repli. `test-v4-attack-tactics` : fréquence agrégée sur 8 graines (28 réussies / 9 ratées), plus une seule graine. Aucun réglage d'IA modifié.

Échecs reproduits localement et visibles dans le [journal de CI](https://github.com/sebadiaz/Rugby.-Manager/actions/runs/45003254478/job/137149177342).

| Scénario | Observation | Critère de réception |
| --- | --- | --- |
| `test-v4-facts.js`, S08 | Au 5e pas, le ballon est en vol et les 30 joueurs ont `HAS_BALL=false`. Le test exige un porteur. | Vérifier zéro porteur pendant le vol et l'identité de l'unique porteur après réception. |
| `test-v4-budget.js`, D08 | Le 9 crée un plan pour se relever. Le scénario n'atteint plus le dépassement du budget de recherche. | Imposer un problème qui exige plus d'une expansion, vérifier le repli sûr puis la reprise des décisions. |
| `test-v4-attack-tactics.js`, chistera | Graine 6, 1 200 s : une réussite et deux échecs. Le test exige une majorité de réussites. | Isoler le geste réussi et le raté, vérifier passe légale ou mêlée adverse, puis mesurer la fréquence sur plusieurs graines. |

**Ordre proposé.** Corriger le marque sur engagement, distinguer les lignes de renvoi, puis fiabiliser les contrôles d'arbitrage et d'IA. Garder les réglages de l'IA inchangés tant qu'un défaut en jeu repose uniquement sur une assertion fragile.

## Audit du 7 novembre 2026 — match joué, banc et réalisme

La [démo publique](https://sebadiaz.github.io/Rugby.-Manager/) servait [`c9b85c3`](https://github.com/sebadiaz/Rugby.-Manager/commit/c9b85c3c6c1f73abea3d94d6e387c00dfd75528d) au moment de l’essai. La branche de travail mesurée était [`cf01357`](https://github.com/sebadiaz/Rugby.-Manager/commit/cf01357673015b3108aa084512923cc42854b367). Le parcours navigateur sur la démo a couvert la création d’un club, les écrans Compétitions et Préparer le match, un remplacement manuel, la feuille de match et le retour au tableau de bord avec la victoire **41–15** enregistrée. Les suites Node `test-feuille-de-match.js`, `test-match-interactif.js` et `test-parcours-club.js` ont passé sur les deux versions. Le parcours navigateur de la branche et la reprise d’un match après rechargement restent à valider.

### [x] BUG-RM-011 — Un remplaçant entré manuellement peut entrer une seconde fois à la minute prévue — P1

Sur la démo, un pilier entré manuellement avant la 50e a aussi déclenché le changement programmé. La feuille de match a compté **neuf remplacements pour huit joueurs de banc**. Reproduction moteur avec la graine 24 et un seul changement programmé à la 50e : faire entrer ce joueur au début donne deux événements `REMPLACEMENT` pour lui, à 0′ puis à 50′. Le moteur public ajoute la demande manuelle à la file et conserve l’entrée automatique. [Moteur public](https://github.com/sebadiaz/Rugby.-Manager/blob/c9b85c3c6c1f73abea3d94d6e387c00dfd75528d/engine/rugby-engine.js#L5886-L5898)

**Vérifié sur la branche fusionnée (8 nov.) :** graine 24, un changement programmé à la 50e et le même joueur entré au début — une seule entrée dans `remplacementsEffectues` ; invariants « banc » (FUNC-RM-005) OK, parcours navigateur 583 tests OK.

Le même scénario produit une seule entrée sur `cf01357`. La branche de travail identifie l’entrant par `joueurId` et annule son entrée programmée. Le ticket reste ouvert pour la réception navigateur et la mise en ligne. [Correctif sur la branche](https://github.com/sebadiaz/Rugby.-Manager/blob/cf01357673015b3108aa084512923cc42854b367/engine/rugby-engine.js#L8324-L8346) · FUNC-RM-005

**Acceptation.** Jouer un match Club et faire entrer un joueur avant sa minute prévue. Dépasser cette minute, recharger le match et le terminer. Vérifier une seule entrée dans la chronologie et dans l’archive, les statistiques attribuées au bon joueur et le résultat enregistré une seule fois au classement.

### [x] BUG-RM-012 — Un changement tactique du banc s’applique pendant le jeu — P2

Reproduit dans les deux moteurs. Avec la graine 24, attendre la phase `PORTE`, demander un remplacement manuel et avancer d’un pas de 0,1 s. Le changement est journalisé au pas suivant alors que la phase reste `PORTE`. La [loi 3.6 de World Rugby](https://passport.world.rugby/fr/les-regles-du-jeu/regles-du-jeu-par-numero/3-l-equipe/) situe les remplacements ballon mort, avec l’autorisation de l’arbitre. [Traitement des remplacements sur la branche](https://github.com/sebadiaz/Rugby.-Manager/blob/cf01357673015b3108aa084512923cc42854b367/engine/rugby-engine.js#L7818-L7840)

**Avancement (TODO_AUDIT P2-166) :** moteur corrigé — demande tactique en attente jusqu’au ballon mort (coup d’envoi non frappé, mêlée avant introduction, touche avant lancer, essai, transformation, pénalité au but, mi-temps), attente annoncée dans le fil et « en attente » dans le panneau du banc ; entrées médicales immédiates ; seconde demande refusée. Reste la réception navigateur : demande en jeu, reprise du match après rechargement avec une demande en attente.

**Dernier tir.** Sur un match court de graine 28, un changement demandé pendant le vol de la dernière pénalité remplaçait le buteur avant le calcul du tir. Le changement attend désormais la fin du tir. Si l’arbitre siffle la fin à cet arrêt, aucune entrée n’est comptabilisée. Le panneau du banc confirme aussi le numéro demandé, y compris après rechargement. En championnat, la fatigue, le moral et le compteur de matchs joués s’appuient sur les entrées réellement effectuées.

**Acceptation.** Une demande tactique en jeu passe en attente et l’interface le signale. Le sortant garde son identité et ses actions jusqu’au prochain arrêt admissible. L’entrée s’exécute une seule fois et la demande survit à une reprise du match. Vérifier aussi les changements programmés qui arrivent pendant le jeu et les cas distincts de soins ou de protocole commotion.

### Comparaison sur 50 matchs complets

Deux séries de 25 matchs de 80 minutes, graines 1–25, deux effectifs Club générés au niveau 0,5 pour chaque affiche, tactiques par défaut et pas de 0,1 s. Les mesures sont relevées à l’état `TERMINE`. La part des essais des avants inclut les lignes des joueurs sortis lorsqu’elles sont disponibles et se rapporte au total d’essais. Les données du [Six Nations masculin 2023](https://www.world.rugby/the-game/game-analysis/reports/internationals-men#overall-summary) donnent un ordre de grandeur international. Les conventions de comptage peuvent différer.

| Moyenne par match, deux équipes | Démo `c9b85c3` | Branche `cf01357` | Six Nations 2023 |
| --- | ---: | ---: | ---: |
| Essais | 6,44 | 7,08 | 6,1 |
| Passes | 475,80 | 405,32 | 314 |
| Rucks | 189,00 | 203,76 | 185 |
| Touches | 18,52 | 26,68 | 26 |
| Mauls | 5,24 | 7,44 | 11 |
| Mêlées | 12,44 | 17,12 | 11 |
| Part des essais marqués par les avants | 17,4 % (28/161) | 31,6 % (56/177) | 31 % |

**Priorités de réception.** Valider la branche dans le navigateur, du banc jusqu’au classement après rechargement, puis contrôler le commit réellement déployé. Sur le moteur, mesurer les passes sans gain de terrain par séquence (BUG-RM-005, QA-RM-003) et ventiler les mêlées selon leur déclencheur, dont en-avant, passe en avant et ballon injouable. Refaire la comparaison à graines identiques et contrôler les séquences en jeu.

## Lecture et règles de clôture

- **P0** : blocage général ou corruption systématique ; aucun P0 nouveau établi dans cette passe.
- **P1** : perte de progression, résultat de compétition trompeur ou continuité essentielle.
- **P2** : crédibilité, compréhension, profondeur de gestion et confort.
- **P3** : extension après fiabilisation de la boucle principale.
- **CONFIRMÉ** : reproduit avec les fonctions du dépôt, ou observé dans la démo et expliqué par le code.
- **ÉCART MESURÉ** : écart à une cible interne ou à un repère réel identifié ; ne constitue pas à lui seul une infraction aux lois du rugby.
- **À CONSTRUIRE / À VALIDER** : fonctionnalité ou réception ouverte ; pas un défaut présenté comme déjà reproduit.

La case du titre donne le statut du ticket. Les mesures et comptes rendus datés conservent leur valeur historique. Une fermeture exige une preuve sur le chemin réellement utilisé par le joueur, les contrôles appropriés et la conservation des anciennes carrières. Toute modification importante du moteur suit les validations rugby, statistiques et QA de `AGENTS.md` : au moins dix matchs complets, statistiques issues des actions, contrôle visuel et tests concernés. Une amélioration de score ne doit pas masquer la disparition de phases de rugby.

## Ce qui existe déjà

La version actuelle est **JavaScript / Canvas**, avec moteur partagé entre Node et navigateur. Il n'y a pas de moteur C++ à réécrire ou à supprimer.

Le code contient déjà : mode Club, composition par poste, premier XV/Équipe B/Espoirs, tactique collective, consignes et remplacements pendant le match joué, rucks/mauls/mêlées/touches, jeu au pied, calendrier daté, coupes, transferts et négociations, médical, formation, finances, direction, carrière du manager, archives et migrations de sauvegarde. Le parcours Club → Compétitions existe et s'ouvre ; il ne doit pas être décrit comme intégralement absent.

Les mêlées possèdent déjà une machine à états avec formation, crouch, bind, set, introduction, contestation et sortie. Le travail de réception du ballon et du numéro 9 est précisé en QA-RM-001, pas annoncé comme une fonctionnalité inexistante.

## Audit complémentaire — statistiques et réalisme rugby, 23 octobre 2026

**Verdict : base collective acceptable, réalisme et statistiques individuelles à corriger.** Le moteur produit les grandes phases du rugby et des scores variés. Les passes, la place des avants dans les essais et la fréquence des mauls demandent un travail de gameplay. Les erreurs d'attribution, de périmètre et de comptage doivent être corrigées avant de régler les comportements sur ces données. Aucun correctif du moteur n'est livré dans cette passe documentaire.

### Méthode et limites

Sources : `2a956b9907a90aba7f82b2494ca1917c59e64019` ; moteur SHA-256 `e95ec8c196b22e607f462dda00a59d2391bc77bce2eb569faeb9fa13796b0feb`, Node 24.19.0. **120 simulations terminées à l'état `TERMINE`, zéro erreur d'exécution**. Les graines sont réutilisées entre variantes : il s'agit de comparaisons appariées, pas de 120 affiches indépendantes. Ce contrôle Node ne remplace pas une réception visuelle des actions ni un parcours complet de carrière.

| Variante | Nombre / graines | Paramètres de l'expérience |
| --- | --- | --- |
| Rapide | 25 / 1–25 | `docs/rugby-config.json`, pas de 0,1 s comme `PAS_FIXE` du navigateur |
| Club équilibré | 25 / 1–25 | Même base, deux effectifs générés de niveau 0,5, tactique collective par défaut |
| Club avec écart | 25 / 1–25 | Niveaux 0,8 et 0,25, côté fort alterné |
| Club avec banc | 25 / 1–25 | Équilibré ; quatre remplacements construits par équipe à la 50e, postes 3/6/9/11, mêmes profils entrants pour isoler l'attribution |
| Témoin historique | 20 / 1–20 | Configuration moteur par défaut (`null`), pas de 0,2 s ; prolongement de la calibration initiale jusqu'à la fin effective |

Pour reproduire les variantes Club : RNG d'effectif `creerRng(graine * 2 + 2)` ; `genererEffectif` puis `effectifVersJoueursCfg`, `tactiqueVersConfig({})` appliquée aux blocs attaque/défense/mêlée/touche/ruck A et B. Construire `new MatchEngine(graine, 4800, config)` et appeler `tick(pas)` jusqu'à `TERMINE`, avec garde de 5 100 secondes et échec explicite si elle est atteinte. Collecter `getState().stats`, `statsJoueurs`, score, chronologie, possession et temps effectif. Le témoin diffère aussi par sa configuration : les écarts ne peuvent pas être attribués au seul pas de simulation.

La référence externe est le **Six Nations masculin 2023**, 15 matchs internationaux, [synthèse World Rugby](https://www.world.rugby/the-game/game-analysis/reports/internationals-men?lang=en). C'est un repère historique de haut niveau, pas une norme universelle pour les divisions fictives du jeu. Les plages réelles ci-dessous sont des minimums/maximums observés ; elles ne sont pas des intervalles d'acceptation obligatoires. Les définitions doivent être rapprochées avant tout recalibrage.

### Statistiques globales — deux équipes cumulées par match

| Indicateur | Club équilibré, moyenne | Six Nations 2023, moyenne [min–max] | Commentaire / proposition |
| --- | ---: | ---: | --- |
| Points | 53,96 | 48 [29–69] | Ordre de grandeur plausible ; surveiller les extrêmes selon le niveau |
| Essais | 6,44 | 6,1 [4–9] | Volume plausible, répartition des marqueurs à revoir |
| Passes réussies | **475,80** | **314 [230–398]** | Environ +52 % ; analyser les échanges sans pression ni progression |
| Rucks | 189,00 | 185 [134–228] | Proche en volume ; contrôler formation et sortie visibles |
| Mauls | **5,24** | **11 [3–20]** | Faible ; développer les choix après touche et près de la ligne |
| Mêlées | 12,44 | 11 [5–16] | Plausible ; fréquence seule insuffisante pour valider la mêlée |
| Touches | 18,52 | 26 [14–34] | Bas ; vérifier jeu territorial, sorties et choix sur pénalité |
| Coups de pied, compteur `kicks` | 52,92 | 55 [37–77] | Ordre de grandeur proche ; rapprocher les périmètres d'événements |
| Temps effectif | **31,79 min** | **37 min 38 s** [33 min 47 s–45 min 30 s] | Définition moteur à aligner avant de conclure sur le rythme |
| Pénalités concédées | 19,20 | 23 pénalités + coups francs [15–31] | Périmètres différents : pas un écart quantifié à corriger tel quel |

Autres mesures du Club équilibré : **251,16 courses/contact**, **275,48 tentatives de plaquage**, **237,88 réussies** (86,4 %), **9,16 turnovers**, **14,84 entrées dans les 22**, **0,20 carton jaune** et **2 884,57 mètres** au compteur du moteur. Ces mesures n'ont pas toutes un équivalent de même définition dans la référence choisie. Les mètres additionnent des avancées positives et ne sont pas un gain territorial net : instrumenter course, point de réception et ligne d'avantage avant de comparer à un autre fournisseur. Aucune division artificielle du compteur n'est proposée.

La dispersion existe : points **21–81** (P10–P90 : 37,8–74,2), essais **2–12**, passes **364–587** (P10–P90 : 424,4–542,0). Les P10/P90 sont interpolés sur 25 valeurs, sans prétention d'estimation robuste de la population. Une moyenne de score plausible ne compense pas le volume excessif de passes.

### Sensibilité aux configurations

| Variante | Points | Essais | Passes | Rucks | Mêlées | Touches | Mauls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rapide | 49,96 | 5,40 | 492,76 | 196,32 | 12,32 | 18,16 | 5,32 |
| Club équilibré | 53,96 | 6,44 | 475,80 | 189,00 | 12,44 | 18,52 | 5,24 |
| Club avec écart | 55,44 | 6,40 | 487,72 | 192,04 | 11,00 | 19,24 | 5,20 |
| Club avec banc | 54,92 | 6,52 | 487,76 | 192,92 | 12,32 | 18,24 | 5,28 |
| Témoin historique terminé | 50,60 | 6,25 | 504,50 | 168,25 | 10,90 | 20,70 | 4,20 |

L'excès de passes et le faible volume de mauls se retrouvent dans plusieurs variantes. Le côté fort gagne les 25 rencontres de l'expérience à très grand écart de niveau, avec 30,32 points de marge moyenne, contre 12,12 entre équipes équilibrées. La force a donc un effet ; cet échantillon extrême ne démontre pas une victoire garantie pour tout écart de niveau. Compléter par des écarts modestes, plusieurs tactiques et des compositions réellement sélectionnées par l'interface.

### Individuels — moyenne par numéro et par équipe-match

Sur le seul Club équilibré sans remplacement : **50 observations par numéro**, zéros inclus. Ce sont des statistiques de maillot, pas encore des lignes fiables de carrière ni des taux par 80 minutes effectivement jouées. Le moteur fournit cinq colonnes individuelles ; il manque notamment minutes, tentatives de passe, courses et jeu au pied par personne.

| N° / poste | Essais | Passes réussies | Plaquages réussis | Tentés | Mètres du moteur |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 / Pilier | 0,08 | 3,90 | 8,36 | 9,24 | 48,82 |
| 2 / Talonneur | 0,08 | 2,66 | 8,66 | 9,64 | 31,01 |
| 3 / Pilier | 0,00 | 1,90 | 8,30 | 9,42 | 24,35 |
| 4 / Deuxième ligne | 0,04 | 1,66 | 7,62 | 8,60 | 23,72 |
| 5 / Deuxième ligne | 0,00 | 1,54 | 9,12 | 10,34 | 18,91 |
| 6 / Troisième ligne | 0,12 | 2,84 | 9,34 | 10,32 | 55,41 |
| 7 / Troisième ligne | 0,14 | 2,24 | 9,80 | 10,84 | 43,18 |
| 8 / N° 8 | 0,10 | 1,54 | 9,98 | 11,22 | 29,35 |
| 9 / Demi de mêlée | 0,06 | 106,60 | 7,72 | 9,40 | 82,14 |
| 10 / Ouvreur | 0,20 | 51,38 | 7,42 | 8,78 | 229,42 |
| 11 / Ailier | 0,98 | 7,52 | 6,66 | 8,46 | 199,37 |
| 12 / Centre | 0,10 | 21,60 | 7,58 | 8,88 | 144,95 |
| 13 / Centre | 0,18 | 16,04 | 7,84 | 9,26 | 147,72 |
| 14 / Ailier | 0,96 | 7,50 | 6,60 | 8,58 | 201,80 |
| 15 / Arrière | 0,16 | 8,98 | 3,94 | 4,76 | 162,12 |

**Lecture rugby :** le 9 distribue davantage, les troisièmes lignes plaquent davantage et le 15 intervient moins au plaquage : la différenciation des postes existe. Le 9 réalise en moyenne 106,60 passes (P10–P90 : 84,8–127), effet à réexaminer avec le volume collectif. Le 10 cumule 229,42 mètres du moteur ; cela justifie une trace des courses et du point de réception, pas une comparaison directe à des mètres définis autrement.

**Essais :** 161 au total, dont 160 attribués à une personne et un essai de pénalité, correctement laissé sans marqueur. Les deux ailiers inscrivent **97/161, soit 60,2 % de tous les essais** ; les huit avants **28/161, soit 17,4 %**. Le repère World Rugby donne **31 % aux avants**, 66 % aux arrières et 3 % aux essais de pénalité. Il ne donne pas ici une cible spécifique pour les deux ailiers. Le manque d'essais d'avants est à examiner par origine de phase et distance à la ligne, sans imposer un quota par poste. Voir QA-RM-003.

Pour les buteurs, 91 transformations réussies sur 160 tentées (**56,9 %**) dans le Club équilibré : séparer distance, angle, attributs du tireur et position des essais avant de modifier la précision. Les essais concentrés sur les ailes peuvent influencer ce taux. Aucune cible universelle de réussite n'est déduite de cet échantillon de joueurs de niveau 0,5.

### Fiabilité des données : cinq défauts confirmés

- **BUG-RM-006 :** succès de passes supérieurs aux tentatives sur **33 des 50 lignes d'équipe** du Club équilibré ; les offloads incrémentent les succès sans incrémenter les tentatives.
- **BUG-RM-007 :** statistiques indexées par numéro ; le titulaire récupère les actions du remplaçant lors du cumul saisonnier.
- **BUG-RM-008 :** feuille de match estimant la possession par les rucks malgré l'existence d'un chronomètre moteur ; archives ne conservant pas les mesures nécessaires.
- **BUG-RM-009 :** lignes individuelles de coupe/amical rangées sous une clé dont le libellé est « Championnat », tandis que les statistiques collectives ont un autre périmètre.
- **BUG-RM-010 :** scripts arrêtant la simulation au chrono de 80 minutes et pouvant omettre la fin d'un tir ; **13/120** scores changent entre l'instantané de 80 minutes et `TERMINE` dans ce protocole.

Les sommes individuelles des passes, plaquages et mètres correspondent aux sommes d'équipe dans l'échantillon ; cela valide une addition par maillot, pas l'identité du bénéficiaire. L'essai de pénalité est une exception légitime à la somme des essais individuels. Corriger les cinq défauts avant de considérer les classements de joueurs comme une mesure fiable du réalisme.

## Résumé des priorités

| Ticket | Priorité | Nature | Travail attendu |
| --- | --- | --- | --- |
| BUG-RM-001 | P1 | Corrigé (TODO_AUDIT P2-104) | Remplacer le départage par identifiants annoncé comme une prolongation |
| BUG-RM-002 | P1 | Corrigé (TODO_AUDIT P2-105) | Empêcher un onglet ancien d'écraser la progression d'un autre |
| BUG-RM-003 | P1 | Corrigé (TODO_AUDIT P2-105) | Conserver les secours lors d'incidents successifs |
| BUG-RM-004 | P2 | Corrigé (TODO_AUDIT P2-111) | Distinguer les clubs générés portant exactement le même nom |
| BUG-RM-005 | P2 | Écart mesuré | Réduire les passes excédentaires sans casser l'attaque |
| BUG-RM-006 | P1 | Corrigé (TODO_AUDIT P2-107) | Compter les tentatives de passe avec les offloads |
| BUG-RM-007 | P1 | Corrigé (TODO_AUDIT P2-108) | Attribuer les actions à la personne, y compris après remplacement |
| BUG-RM-008 | P2 | Corrigé (TODO_AUDIT P2-109) | Conserver et afficher la possession chronométrée |
| BUG-RM-009 | P2 | Corrigé (TODO_AUDIT P2-110) | Séparer championnat, coupes et amicaux dans les statistiques |
| BUG-RM-010 | P1 | Corrigé (TODO_AUDIT P2-107) | Terminer les matchs des scripts de mesure avant de lire le résultat |
| FUNC-RM-001 | P1 | Livré (TODO_AUDIT P2-106) | Export, import et récupération de carrière accessibles |
| FUNC-RM-002 | P1 | Livré (TODO_AUDIT P2-135) | Reprendre un match joué après fermeture du navigateur |
| FUNC-RM-003 | P2 | Livré (TODO_AUDIT P2-136) | Relecture fidèle des décisions du match interactif |
| FUNC-RM-004 | P2 | À compléter | Instructions individuelles par poste |
| FUNC-RM-005 | P2 | Livré (TODO_AUDIT P2-137 à P2-143) | Gestion complète du banc et des changements en direct |
| FUNC-RM-006 | P2 | À compléter | Donner un rôle concret et explicable au capitaine |
| FUNC-RM-007 | P2 | À compléter | Rapports qualitatifs de recrutement liés aux données |
| FUNC-RM-008 | P2 | À compléter | Prévisions financières sur plusieurs saisons |
| FUNC-RM-009 | P3 | À compléter | Continuité des effectifs hors de la division du joueur |
| FUNC-RM-010 | P2 | À compléter | Qualifications continentales fondées sur les résultats |
| FUNC-RM-011 | P2 | À construire | Feuille individuelle et collective complète, minutes et filtres cohérents |
| QA-RM-001 | P1 | Validé (TODO_AUDIT P2-115) | Mêlée : temps, positions, ballon et demi de mêlée |
| QA-RM-002 | P1 | Validé (TODO_AUDIT P2-117) | Transitions de possession et phases arrêtées visibles |
| QA-RM-003 | P2 | À valider | Progression territoriale et essais construits |
| QA-RM-004 | P1 | À valider | Parcours complet de compétition et règlement unique |
| QA-RM-005 | P2 | À valider | Parcours mobile et lecture du match |
| QA-RM-006 | P2 | À valider | Mettre les états documentaires en accord avec le code |
| QA-RM-007 | P2 | Validé (TODO_AUDIT P2-116) | Réconcilier définitions, événements, affichage et archives |

## Bugs établis

### [x] BUG-RM-001 — Une égalité en coupe devient une « prolongation » sans jeu supplémentaire — P1

**Statut : CONFIRMÉ par reproduction des fonctions du dépôt.**

**Fichiers :** `docs/js/club-coupes.js` (`enregistrerResultatCoupe`, conséquences et messages), `docs/js/clubUI.js`, archives/feuilles de match ; tests de coupes et de conséquences.

**Reproduction :** créer un tableau de deux clubs identifiés `a` et `b`, puis enregistrer 20–20. Résultat observé : score encore 20–20, `vainqueurId: "a"`, `apresProlongation: true`. Le vainqueur est dérivé du hash des identifiants ; aucune durée ni action supplémentaire n'est simulée par cette fonction. Le message de coupe peut néanmoins annoncer une qualification « après prolongation ».

**Impact :** une rencontre couperet peut dépendre de l'identité informatique des clubs et non du match ; la présentation fait passer un départage abstrait pour une phase jouée. C'est une limite déjà assumée dans le commentaire du code, mais pas une prolongation effectivement simulée.

**Correction attendue :** définir le règlement de départage de chaque compétition fictive, le présenter avant le match, puis exécuter les phases prévues avec état sportif cohérent. Pour les matchs joués, conserver fatigue, cartons, banc, tactique et décisions ; pour les matchs abstraits, produire un départage explicite cohérent avec leur modèle. Ne pas inventer des points pour rendre le score différent.

**Acceptation :** égalités en match joué et abstrait, éventuelle égalité persistante et résultat rechargé ; score, vainqueur, message, qualification, finances et archive concordent. Les identifiants seuls ne décident plus de la performance sportive. Aucun règlement de championnat n'est modifié par cette correction.

### [x] BUG-RM-002 — Deux onglets peuvent écraser leurs progressions respectives — P1

**Statut : CONFIRMÉ par reproduction de deux états chargés sur le même stockage.**

**Fichiers :** `docs/js/club-sauvegarde.js` (`sauvegarderSaison`, `chargerSaison`), `docs/js/clubUI.js`.

**Reproduction :** charger deux copies A/B d'une même carrière à 401 k€. A passe à 501 k€ et sauvegarde. B, resté sur l'ancien état, passe à 391 k€ et sauvegarde : la dernière écriture remplace intégralement A. Ces changements de budget servent uniquement à isoler le conflit, pas à simuler une transaction autorisée. En usage réel, des contrats, résultats ou compositions peuvent être remplacés de la même façon. La reproduction utilise le chargeur Node et un localStorage en mémoire ; le parcours de deux vrais onglets reste à ajouter à la QA navigateur.

**Cause :** une clé unique et un remplacement complet du JSON, sans révision comparée ni protection d'écriture entre sessions. Aucun gestionnaire de conflit correspondant n'a été trouvé.

**Correction attendue :** identifier carrière, révision et session ; garantir un seul rédacteur ou un contrôle de concurrence effectif. Une simple notification `storage` n'est pas une exclusion mutuelle. À la détection d'un état plus récent, empêcher l'écriture obsolète et proposer rechargement ou conservation/export du travail local.

**Acceptation :** deux onglets, actions simultanées, onglet repris après veille et échec de stockage ; aucune progression récente perdue silencieusement. Ajouter un scénario navigateur sur les fonctions de sauvegarde et les actions réelles du Club. Garder les carrières existantes chargeables.

### [x] BUG-RM-003 — Un second incident remplace le secours de la première carrière — P1

**Statut : CONFIRMÉ par reproduction sur le stockage en mémoire.**

**Fichiers :** `docs/js/club-sauvegarde.js` (`conserverSecours`, `chargerSaison`), récupération UI.

**Reproduction :**
1. Mettre une carrière structurellement complète en version 99 ; son chargement la refuse et en conserve le JSON sous `rugbyManager.club.secours.v1`.
2. Enregistrer une autre carrière, comme le permet actuellement le jeu.
3. Simuler un JSON tronqué dans la principale, puis recharger.
4. Le secours lisible de la première carrière est remplacé par le JSON tronqué du second incident.

**Cause :** chaque échec écrit sans distinction dans la même clé de secours. Le correctif historique P0-2 conserve bien les données du premier incident ; il ne protège pas leur succession. Ne pas rouvrir son ancien scénario comme s'il n'avait jamais été corrigé.

**Correction attendue :** distinguer dernière sauvegarde valide, copie brute d'incident et carrière d'origine ; conserver plusieurs versions identifiées ou refuser l'écrasement silencieux d'un secours utile. Vérifier l'écriture avant d'affirmer qu'une copie a été préservée. Prévoir récupération/export depuis l'interface (FUNC-RM-001).

**Acceptation :** deux corruptions successives, version future puis corruption, quota empêchant le secours et récupération suivie d'une nouvelle sauvegarde. Les copies conservées restent identifiables et téléchargeables ; une donnée non écrite n'est jamais annoncée comme protégée.

### [x] BUG-RM-004 — Des clubs adverses distincts portent exactement le même nom — P2

**Statut : CONFIRMÉ dans la démo et par génération.**

**Fichiers :** `docs/js/club.js` (`genererNomClub`), `club-pyramide.js`, génération de pyramide/monde et affichage des clubs.

**Preuves :** dans la carrière de démonstration créée pendant l'audit, le classement régional contient deux « Solerac Dragons ». Sur 30 créations avec `creerRng(1)` à `creerRng(30)` du chargeur de tests, 15 présentent au moins un nom adverse répété. Exemples : « Montorel Faucons » à la graine 1, « Valfleur Loups » à la graine 2. Les identifiants sont distincts : ce n'est pas la collision d'identifiants P0-1, déjà corrigée.

**Impact :** ambiguïté dans les calendriers, classements, offres et messages ; le joueur ne peut pas toujours savoir de quel adversaire il s'agit en lisant son nom.

**Correction attendue :** réserver les noms à la génération dans un périmètre défini, ou ajouter une identité distinctive visible (localité/qualificatif). Préserver les identifiants et l'historique des anciennes carrières ; prévoir aussi l'affichage distinctif des homonymes déjà enregistrés, sans recréer les clubs.

**Acceptation :** lot de créations, changement de saison, promotion/relégation, monde et reprise d'une ancienne carrière avec homonymes. Tout lien et message permet de distinguer les deux entités.

### [x] BUG-RM-005 — Le nombre de passes dépasse encore la calibration du dépôt — P2

**Statut : RÉSOLU (8 nov.) — calibration du moteur fusionné : Passes 401,1 pour une fourchette attendue de 250–420, 14/14 catégories dans la fourchette (après P2-163, arrière intercalé). Ancien constat conservé ci-dessous.**

**Fichiers :** `engine/rugby-engine.js`, copie publiée `docs/rugby-engine.js`, `server/test-calibration-moteur.js`, `server/simulate-batch.js`, mesures territoriales.

**Reproduction :** `node server/test-calibration-moteur.js`, 20 matchs de 80 minutes, graines 1–20, pas de 0,2 s. Moyenne : **504,5 passes par match**, contre la fourchette interne **250–420**. Le test termine correctement à 13/14 catégories, son seuil global étant 12/14. Une suite verte ne clôt donc pas cet écart. La fourchette est un objectif du projet, pas une règle de World Rugby ni une mesure nouvelle de matchs réels.

**Complément mesuré :** au pas de 0,1 s avec effectifs Club équilibrés, **475,80 passes** par match, contre **314** dans le repère international choisi (environ +52 %). Corriger d’abord BUG-RM-006 et valider les périmètres ; le comptage des offloads ne suffit pas à expliquer un tel volume. Le 13/14 de la première passe reste un résultat des seuils internes, pas une certification de réalisme.

**Mesure du 01/11 (100 graines, pas 0,1 s, moteur après P2-147) :** 416,5 passes par match (426,1 sur les graines 1-20 de la calibration), 211 rucks, 264 courses. Passes par phase : 1 passe 53 %, 2 passes 25 %, 3 passes 13 %, 4+ 10 % ; ratio passes/ruck ~2,0, proche du réel (~1,9). Le n°9 fait 214 passes, l'ouvreur 92. Trois leviers essayés en apparié (100 graines), sans effet au-delà du bruit : `sortieAvant` 0,34 → 0,45 (−0,7 ± 11 passes, +4,5 rucks), → 0,55 (+4,3, +7 rucks), passe de l'ouvreur 1,5 → 1,2 (−4,0 ± 11). L'excès de passes suit celui des rucks (~6 par minute de jeu pour ~4,6 en réel), déjà étudié dans `docs/ANALYSE_MATCH_REEL.md` (P2-94) : aucun réglage simple ne réduit les actions par minute.

**À analyser :** identifier passes nécessaires au soutien et passes sans progression ; comparer sortie de regroupement, course avant passe, pression et profondeur des receveurs. Les anciens problèmes territoriaux P2-15/P1-21 ont reçu des corrections : repartir des mesures actuelles, pas des anciennes valeurs.

**Correction attendue :** une modification ciblée créant une décision et une action de rugby crédibles ; ne pas réduire simplement le compteur, supprimer des événements ou accélérer artificiellement les courses pour satisfaire une moyenne.

**Acceptation :** comparaison appariée avant/après sur mêmes graines/configurations, distribution par match et contrôle visuel. Conserver essais, possession, rucks, jeu au pied, contestations et différences entre postes. Si la cible doit évoluer, la justifier avec des références de niveau/format adaptées, sans changer le seuil pour masquer l'écart.

### [x] BUG-RM-006 — Des passes réussies dépassent les passes tentées — P1

**Statut : CONFIRMÉ par lecture et mesure.** Dans le Club équilibré : 475,80 succès contre 472,64 tentatives en moyenne ; 33/50 lignes d'équipe impossibles. Exemple graine 1, équipe B : 266 succès / 263 tentatives.

**Cause / fichiers :** branche offload de `_tickPorte` dans `engine/rugby-engine.js` et `docs/rugby-engine.js` : `passes`, `offloads` et compteur individuel augmentent, mais pas `passesTentees`.

**Correction proposée :** une convention unique tentative → résultat, utilisée par passe ordinaire, combinaison et offload. Incrémenter la tentative à l'action réelle et le succès à sa réussite ; distinguer interception, en-avant et échec. Ne pas plafonner les succès ni modifier les actions pour cacher le défaut.

**Acceptation :** scénarios de passe/offload réussi, raté et intercepté ; succès ≤ tentatives, individuellement et collectivement, accord avec les événements et conservation après archive. Vérifier le cas de la passe en cours à la fin du match.

### [x] BUG-RM-007 — Les actions d'un remplaçant enrichissent la fiche du titulaire — P1

**Statut : CONFIRMÉ par reproduction isolée et reconnu dans le commentaire du chemin de cumul.** `_statJoueur` indexe les cinq compteurs par équipe et numéro. Un remplacement conserve ce numéro ; `club-jour-match.js` utilise ensuite `compositionUtilisee` pour attribuer le total au titulaire d'origine. Dans une reproduction, 12 passes avant le changement puis une après donnent 13 au titulaire et aucune ligne au remplaçant.

**Fichiers :** moteur et copie publiée, `docs/js/club-jour-match.js`, `docs/js/club.js` (`accumulerStatsJoueurs`), affichage de fiche et archives.

**Correction proposée :** identité stable du joueur dans chaque événement et agrégat ; enregistrer entrées/sorties, minutes réelles et éventuels changements de poste. Le numéro sert à l'affichage, pas à fusionner les personnes. Garder le titulaire et l'entrant sur deux lignes.

**Acceptation :** changement manuel et programmé, blessure, carton, changement de poste et reprise de sauvegarde. Le remplaçant reçoit seulement ses actions et son temps ; la somme rejoint l'équipe hors exceptions documentées. Les anciennes statistiques impossibles à répartir restent marquées comme historiques non ventilées : aucune répartition rétroactive inventée.

### [x] BUG-RM-008 — Possession estimée et données perdues dans les archives — P2

**Statut : CONFIRMÉ par le code et une entrée contrôlée.** `club-feuille-de-match.js` affiche un ratio de rucks et affirme que le moteur ne chronomètre pas la possession ; il expose pourtant `tempsPossession`, `possessionPct` et `tempsJeuEffectif`. Une entrée contrôlée de 40/60 au chrono et 80/20 en rucks affiche 80/20. Dans l'échantillon équilibré réel, l'écart absolu moyen n'est que de 1,56 point, maximum 4 points : ne pas présenter le cas contrôlé comme un résultat fréquent.

**Fichiers :** `docs/js/club-feuille-de-match.js`, `docs/js/club-archives-matchs.js` (`compacterEtatMatch`), moteur. La compaction garde score, statistiques d'équipe et une chronologie réduite, mais pas possession/occupation/temps effectif ni statistiques individuelles.

**Correction proposée :** afficher la mesure chronométrée lorsque disponible et en conserver les bases avec les lignes individuelles dans une archive versionnée. Pour une ancienne archive, un repli estimé doit rester explicitement libellé et ne pas remplacer une mesure connue. Vérifier séparément la définition du chrono : QA-RM-007.

**Acceptation :** état direct → feuille → archive → rechargement : mêmes mesures et définition affichée. Cas sans ruck, possession déséquilibrée, ancien format et taux non calculable, sans valeur fictive.

### [x] BUG-RM-009 — Les statistiques individuelles et collectives n'ont pas le même périmètre — P2

**Statut : CONFIRMÉ dans les appels de cumul et leurs libellés.** `LIBELLE_COMPETITION.pro` vaut « Championnat » dans `club.js`. Les conséquences de coupe et d'amical dans `club-coupes.js` appellent aussi `accumulerStatsJoueurs` avec `pro` pour le premier XV. Ces performances se mélangent donc sous ce libellé. Le cumul collectif `accumulerStats`, lui, est appelé par le chemin championnat ; comparer les deux classements devient trompeur.

**Correction proposée :** séparer identité de compétition, type de rencontre et équipe (premier XV/B/Espoirs), avec filtre explicite « Toutes compétitions ». Propager `matchId` et `competitionId` à la feuille, au cumul et à l'archive, appliquer chaque résultat une seule fois. Ne pas traiter « pro » comme une compétition.

**Acceptation :** séquence championnat → coupe → amical : le filtre championnat exclut les deux autres, le total toutes compétitions se réconcilie avec les feuilles. Vérifier les trois équipes et les cumuls collectifs/individuels. Pour l'historique sans information suffisante, afficher un périmètre inconnu plutôt que recatégoriser au hasard.

### [x] BUG-RM-010 — La calibration peut lire un score avant la fin effective du match — P1

**Statut : CONFIRMÉ avec la boucle exacte des scripts.** `for (let t = 0; t < 4800; t += 0.2) tick(0.2)` peut s'arrêter pendant une transformation. Configuration moteur par défaut : graine 4, 31–18 en `TRANSFORMATION` à l'arrêt, puis **33–18** à `TERMINE` ; graine 18, 9–48 puis **9–50**. Dans l'audit complémentaire, 13/120 instantanés à 80 minutes diffèrent du score final. Cela désigne l'achèvement d'un tir déjà engagé, pas une prolongation de coupe.

**Fichiers :** `server/test-calibration-moteur.js`, `server/simulate-batch.js`, `server/test-stats-matchs.js` ; auditer les autres appels similaires.

**Correction proposée :** faire avancer jusqu'à l'état terminal, avec garde bornée et échec si non terminé ; enregistrer graine, configuration, pas et état final. Distinguer temps réglementaire et temps d'achèvement. Le test doit détecter les matchs non finis, pas leur donner des statistiques finales.

**Acceptation :** deux graines reproduites, fin sur essai/tir/pénalité et aucun tir en cours ; accord du score, chronologie et statistiques entre scripts et fin réelle. Recalculer les références affectées sans effacer les anciennes mesures datées. Ne pas modifier les règles du moteur pour satisfaire la boucle de test.

## Fonctions à terminer ou approfondir

### [x] FUNC-RM-001 — Export, import et récupération de carrière dans l'interface — P1

**État constaté :** carrière en localStorage avec migrations et secours bruts ; pas de parcours d'export/import de carrière trouvé dans les sources UI examinées. Le message de récupération renvoie au support avec le nom du club, alors que les données sont locales au navigateur.

**À livrer :** téléchargement d'une sauvegarde versionnée, import validé et prévisualisé (club, saison, date), copie préalable de la carrière courante, export des secours sans écrasement. Prévoir des emplacements de carrière identifiables si plusieurs parties sont proposées. Aucun serveur ou compte obligatoire pour cette première tranche.

**Fichiers :** `club-sauvegarde.js`, `clubUI.js`, `docs/index.html`.

**Acceptation :** aller-retour sur un autre navigateur, ancienne version migrable, version future refusée sans perte, fichier invalide, quota et annulation. Préserver résultats, identités, contrats, décisions, finances et projets ; ne jamais exécuter du contenu importé comme du code. Dépend de BUG-RM-002/003.

### [x] FUNC-RM-002 — Reprise d'un match joué après fermeture ou rechargement — P1

**Livré (TODO_AUDIT P2-135) :** journal du match joué (graine, configuration, composition et banc alignés, décisions du manager datées au pas près, temps et score), écrit au coup d'envoi, à chaque décision, toutes les secondes et à la fermeture de la page. À la relance de la même rencontre, reprise proposée, rejeu exact jusqu'au pas atteint puis pause ; refus = nouveau match. Journal effacé au sifflet final après l'envoi du résultat, ou à l'abandon. Clé : carrière (graine), date et rencontre — un journal étranger n'est jamais repris.

**État constaté :** `match` et `matchLive` de `main.js` vivent en mémoire ; la sauvegarde de carrière ne constitue pas un instantané du match interactif. La sortie explicite permet de l'annuler et de le relancer, ce qui n'est pas une reprise à la minute interrompue.

**À livrer :** journal de commandes ou état versionné permettant de retrouver graine, configuration, temps, score, joueurs, fatigue, sanctions, remplacements et consignes réellement appliquées. Reprise en pause avec choix explicite. Le règlement final doit être appliqué une seule fois, y compris après fermeture pendant l'enregistrement.

**Fichiers :** `main.js`, `club-sauvegarde.js`, `club-jour-match.js`, `clubUI.js`, moteur.

**Acceptation :** F5, fermeture d'onglet, arrêt du navigateur, mi-temps et fin de match ; même état à la reprise, aucune nouvelle inscription ni doublon de résultat, statistiques ou recettes. Aucun état ancien n'écrase une carrière plus récente.

### [x] FUNC-RM-003 — Relecture fidèle des décisions du match interactif — P2

**Livré (TODO_AUDIT P2-136) :** « Enregistrer » garde les décisions du manager (consignes, remplacements) datées au pas près et une empreinte du déroulé ; tout pas de simulation d'une relecture (génération, affichage, barre de temps, fin jouée d'un coup, contrôle de fidélité) rejoue ces décisions à leur pas. Le contrôle compare score ET empreinte. Défaut du moteur corrigé au passage : un remplacement en cours de match écrivait le remplaçant dans la composition de l'appelant. Reste : le changement de version du moteur rend toujours la relecture infidèle (elle le dit).

**État constaté :** une décision en cours de match change réellement la suite (test réussi). La relecture par graine seule ne reconstitue pas ces commandes. `rejouerDepuisHistorique` reconnaît les entrées sans instantané exploitable ; ce diagnostic existant doit être conservé.

**À livrer :** enregistrer commande, équipe, joueur concerné et tick ; conserver version du moteur/configuration et positions de référence si nécessaires. Distinguer relecture du match vécu et nouvelle simulation d'entraînement.

**Fichiers :** `main.js`, `ui.js`, archives/feuilles de match, moteur.

**Acceptation :** consigne à la mi-temps puis à la 62e minute, remplacement manuel, changement de possession et changement de version. Vérifier une trace et les événements, pas seulement le score final ; ne jamais rejouer des récompenses. Mutualiser le journal avec FUNC-RM-002.

### [ ] FUNC-RM-004 — Instructions individuelles liées au poste — P2

**État constaté :** axes tactiques collectifs branchés au moteur et rôles capitaine/buteur/lanceur ; ce socle fonctionne. La profondeur individuelle reste limitée dans la feuille de route.

**Avancement (TODO_AUDIT P2-148) :** consigne de l'ouvreur (au pied / lecture du jeu / à la main) livrée : seuls les coups de pied du n°10 changent (4,9 / 8,9 / 13,8 par match), avec possession et occupation en conséquence. Le comportement du 9 en sortie existe déjà en collectif (« Jeu d'avants »). Consigne de l'arrière (couvre le fond / standard / monte vers la ligne, P2-149) livrée : effet de position mesuré, sans effet significatif sur le score. Consigne des ailiers (repiquent / standard / restent larges, P2-150) livrée. Consigne du demi de mêlée (chandelle depuis la base / standard / sortie à la main, P2-160) livrée : le premier lot prévu (9, 10, ailiers, arrière) est complet. Consigne des centres (percussion / standard / distribution, P2-161) livrée. La suite (avants : 8, troisième ligne) reste à définir.

**À livrer :** premier lot restreint : comportement du 9 en sortie, choix main/pied du 10, largeur/repiquage d'un ailier et couverture de l'arrière. Afficher effet attendu et compromis ; les décisions dépendent des qualités et de la situation, sans garantir le résultat. Réutiliser les mêmes écrans pour les équipes dirigées.

**Acceptation :** scénarios contrôlés et matchs appariés montrant un effet sur les choix observés, non sur une statistique ajoutée artificiellement. Instructions légales et incompatibilités expliquées ; réglages conservés après reprise/changement d'équipe.

### [x] FUNC-RM-005 — Compléter la gestion du banc pendant le match — P2

**Avancement (TODO_AUDIT P2-137) :** à la mi-temps et en cours de jeu, le manager choisit le maillot relevé parmi les postes compatibles (première ligne par première ligne, loi 3 ; avant par avant ; trois-quarts par trois-quarts) ; refus expliqué ; un remplaçant n'entre qu'une fois (défaut corrigé : entré plus tôt que prévu, il entrait une seconde fois à sa minute prévue) ; joueur exclu signalé. Décisions rejouées à la reprise (FUNC-RM-002) et à la relecture (FUNC-RM-003). Blessures en match (TODO_AUDIT P2-138) : nées d'un plaquage, le blessé sort, le remplaçant prévu de son groupe entre aussitôt (à 14 si le banc est épuisé), et la blessure est reportée en carrière sur le joueur qui portait le maillot. Mêlée simulée sans première ligne formée (loi 3, TODO_AUDIT P2-139). Protocole commotion avec remplacement temporaire de 12 minutes (TODO_AUDIT P2-140), saignement (P2-142). Feuille de match incomplète (P2-143) : banc sans blessé, première ligne jamais confiée à un autre poste, équipe à 14 sans remplaçant apte, alerte dans l'aperçu.

**État constaté :** changements planifiés et changements en cours de jeu existent déjà. Le panneau de changement proposé dans `main.js` est alimenté par la liste issue de la préparation ; ne pas reconstruire ce chemin en parallèle.

**À livrer :** sélection explicite sortant/entrant depuis le banc disponible, poste couvert, fatigue et motif ; expliquer refus et risque de désorganisation. Raccorder blessures, exclusions, éventuel remplacement temporaire et contraintes de première ligne au règlement effectivement choisi. Définir ce qui est simulé avant d'ajouter un bouton.

**Fichiers :** `club-composition.js`, `clubUI.js`, `main.js`, moteur.

**Acceptation :** changement manuel avant un changement planifié du même poste, joueur déjà entré/sorti, effectif réduit, première ligne et reprise. Les minutes et conséquences concernent les joueurs réellement entrés, une seule fois.

### [ ] FUNC-RM-006 — Capitaine et leadership avec conséquences compréhensibles — P2

**Avancement (TODO_AUDIT P2-162) :** premier usage livré — consigne « Pénalités à portée de but » déléguable au capitaine, dont le sens du jeu arbitre la lecture de fin de match ; relais du brassard annoncé s'il est exclu ou remplacé ; sens du jeu affiché dans l'aperçu.

**État constaté :** capitaine désigné dans la composition ; la feuille de route le qualifie de décoratif. Ne pas confondre ce rôle avec le buteur ou le lanceur, déjà exploités.

**À livrer :** définir un premier usage concret : arbitrage d'une option tactique déléguée, communication/discipline ou gestion d'un moment sous pression. Afficher pourquoi le profil convient et les limites de son influence. Éviter un bonus automatique de score ou de vitesse.

**Acceptation :** capitaine titulaire, remplacé, exclu ou indisponible ; relais explicite. Un scénario montre la décision affectée, sans modifier les règles du match ni rendre une victoire garantie.

### [ ] FUNC-RM-007 — Rapports de recrutement qualitatifs et incertitude lisible — P2

**État constaté :** réseau de repérage, missions différées et statistiques approximatives existent. Les rapports qualitatifs restent à approfondir.

**À livrer :** points forts/faibles tirés des attributs connus, adéquation au poste et au besoin de l'effectif, coût salarial complet et niveau de confiance. Distinguer constat, estimation et information inconnue ; ne pas inventer une carrière, un historique médical ou des performances non simulées.

**Fichiers :** `club-reseau-scouting.js`, `club-transferts.js`, `club-analyse.js`, `clubUI.js`.

**Acceptation :** rapport incomplet puis renseigné, deux profils proches mais de rôles différents, sauvegarde/reprise et comparaison avec le besoin réel du club. Le texte évolue avec les données, pas au hasard de l'affichage.

### [ ] FUNC-RM-008 — Prévision financière pluriannuelle et engagements — P2

**État constaté :** grand livre, salaires et projections à quelques journées existent ; ne pas annoncer les finances absentes. La projection sur plusieurs saisons reste à développer.

**À livrer :** prévision par saison intégrant contrats signés, échéances, chantiers/entretien et revenus garantis ; séparer hypothèses de classement, promotion, coupe et recettes certaines. Montrer l'effet d'un recrutement ou d'un renouvellement avant confirmation.

**Fichiers :** `club-comptes.js`, `club-negociations.js`, `club-infrastructures.js`, `clubUI.js`.

**Acceptation :** changement de division, fin de prêt/contrat, travaux sur deux saisons et faible trésorerie ; pas de double paiement. Une prévision n'écrit aucune recette future dans le grand livre réel.

### [ ] FUNC-RM-009 — Continuité des effectifs hors de la division du joueur — P3

**État constaté :** les adversaires directs ont des effectifs et des conséquences de match ; les autres divisions et pays n'ont pas tous un suivi nominatif équivalent. Le monde et ses compétitions ne sont pas entièrement absents.

**À livrer :** choisir explicitement un périmètre de simulation détaillée et un niveau abstrait pour le reste. Préserver identité, trajectoire et données effectivement connues lorsqu'un club rejoint ou quitte la division du joueur. Ne pas fabriquer des statistiques individuelles rétroactives pour remplir une fiche.

**Fichiers :** `world.js`, `club-pyramide-france.js`, `club-effectif-adverse.js`, transitions de saison.

**Acceptation :** promotions/relégations successives, transfert vers/depuis une division abstraite, changement de club du manager, plusieurs saisons et budgets de calcul mesurés.

### [ ] FUNC-RM-010 — Qualifications continentales fondées sur la saison passée — P2

**État constaté, précisé lors de la seconde passe :** les coupes continentales existent et `club.js` calcule déjà `qualificationEuropeenne` du club humain à partir de son classement final en élite (deux premières places continentale, suivantes jusqu’à la quatrième challenge). Ne pas recréer ce mécanisme. La génération des autres participants reste fondée sur les niveaux ; vérifier la traduction effective de la qualification dans les tableaux et compléter le palmarès de qualification à l’échelle du monde.

**À livrer :** définir les places par compétition/pays, utiliser les classements et titres réellement obtenus la saison précédente, gérer réattribution/cumul et afficher la raison d'une qualification ou d'une non-qualification.

**Fichiers :** `club-coupes.js`, `club-competitions.js`, `world.js`, archives et changement de saison.

**Acceptation :** champion, vainqueur de coupe déjà qualifié, égalité au classement, changement de club du manager et ancienne carrière sans historique suffisant. Aucun résultat passé inventé ; règle de transition annoncée.

### [ ] FUNC-RM-011 — Feuilles statistiques complètes et comparables par joueur — P2

**Avancement (TODO_AUDIT P2-164) :** la feuille de match présente « Les joueurs du match » — le meilleur de chaque équipe dans six actions réellement comptées, joueurs remplacés compris, conservé par l'archive. Joueurs nommés (P2-165). Reste : minutes jouées, filtres et taux par 80 minutes.

**État constaté :** cinq compteurs individuels seulement : essais, passes réussies, plaquages tentés/réussis et mètres. Le cumul collectif de carrière n'expose qu'une partie des mesures du moteur ; les archives perdent les lignes individuelles. La priorité est de fiabiliser BUG-RM-006 à 009.

**À livrer par étapes :** identité, titulaire/entrant et minutes effectivement jouées ; tentatives et réussite de passe, courses, coups de pied, buteur, turnovers et participation aux regroupements lorsque ces actions sont réellement mesurées. Compléter la feuille collective par possession/occupation, rucks, mauls, conquête et sanctions. Chaque libellé a une définition et une unité ; aucune statistique déduite arbitrairement d'un attribut.

**Présentation proposée :** totaux par rencontre et par saison, filtres compétition/équipe/poste et taux par 80 minutes seulement si le temps réel est connu. Montrer le dénominateur des pourcentages ; absence de mesure ≠ zéro. Pour mètres et occupation, séparer distance positive parcourue avec ballon, gain net par phase et jeu au pied. Ne pas déduire la qualité d'un avant de ses seuls essais.

**Acceptation :** une feuille complète relie chaque total aux actions, survit à l'archive et aux changements de joueur, et se réconcilie avec les cumuls saisonniers filtrés. Les fiches sans minutes fiables ne présentent pas un faux taux par 80 minutes.

## Réceptions gameplay et QA

### [x] QA-RM-001 — Mêlée : chronologie, ballon et numéro 9 — P1

**État : À VALIDER visuellement et par traces sur le code actuel.** Machine à états présente ; la suite complète `test-melee.js` n'a pas terminé dans la limite de 150 s de cette passe. Ce dépassement de temps local n'est pas une preuve de défaut de règle.

**À enregistrer pour chaque étape :** tick/temps, état, point de mêlée, position/identité des 16 avants, des deux 9 et du ballon ; propriétaire logique, état tenu/au sol/en transit, fautes et équipe bénéficiaire.

**Parcours :** octroi et déplacement → formation des packs → crouch/bind/set → introduction du 9 au tunnel → talonnage/contestation → ballon vers l'arrière du pack gagnant → éventuelle sortie du 8 ou prise/relais du 9 → jeu courant. Distinguer côté d'introduction, côté de sortie, bras/joueurs et position réelle du ballon ; il ne reste pas artificiellement dans les mains du 9 pendant le talonnage.

**Cas :** les deux sens d'attaque, gain contre introduction, écroulement, rotation, liaison/perte de stabilité, introduction irrégulière, ballon bloqué, remise en place et packs incomplets. Documenter simplifications et règlement de référence ; ne pas déduire la sanction d'un simple seuil visuel de rotation.

**Acceptation :** trace déterministe, captures/vidéo à vitesse lisible et transitions cohérentes entre position logique et rendue. Aucun porteur fantôme ou téléportation trompeuse ; une faute/reset ne fait pas continuer l'ancienne séquence.

### [x] QA-RM-002 — Ballon, possession et reprises cohérents de bout en bout — P1

**État : À VALIDER.** Les phases existent ; ce ticket porte sur leur enchaînement et leur lecture, pas sur leur simple fréquence.

**Parcours :** coup d'envoi/réception, passe/offload/interception, plaquage/libération/ruck, maul, touche, pénalité, essai/transformation et reprise suivante. Contrôler simultanément état du ballon, joueur porteur, trajectoire, événement, score et équipe en possession.

**Acceptation :** aucune double possession ni joueur qui garde visuellement le ballon après sa libération ; phase annoncée conforme à l'action. Ruck/touche/maul se terminent, faute et avantage ont une conséquence identifiable, essais issus d'une action traçable. Réexécuter les invariants complets : leur timeout local interdit de les annoncer validés dans cette passe.

### [ ] QA-RM-003 — Refaire les mesures territoriales et l'attaque près de la ligne — P2

**État : À VALIDER**, en continuité de P2-15/P1-21/P2-13 de `TODO_AUDIT.md`, déjà partiellement corrigés.

**Complément actuel :** sur 25 matchs Club équilibrés, 28/161 essais d’avants (17,4 %), 97/161 pour les deux ailiers (60,2 %), 5,24 mauls et 2 884,57 mètres cumulés du moteur par match. Les variantes confirment une concentration sur les ailes ; analyser notamment les options d’avants et mauls près de la ligne, la qualité des réceptions et les boucles de recul/réavancée. Le repère international n’est pas un quota imposé aux postes.

**Avancement (TODO_AUDIT P2-125, P2-126) :** point de départ des essais corrigé (essais partis de plus de 50 m : 1,8 par match et non 2,95). Touche gagnée à moins de 10 m : maul 43 % → 70 %, essais sur ces touches 0,52 → 0,90 par match, total des essais inchangé. Reste à traiter : la part des essais partis de loin (27 %). Mesure du 31/10 (100 matchs) : le 9 perçait à la sortie d'un maul (17,6 % des sorties, 12,3 % des essais) ; corrigé (TODO_AUDIT P2-146) : 4,8 % des essais au 9, essais partis de plus de 50 m 21 %.

**Mesure du 08/11 (30 matchs) et TODO_AUDIT P2-163 :** marqueurs avants 42 %, ailiers 35 %, demis 14 %, centres 7 %, arrière 1 % ; l'arrière ne s'intercalait jamais dans la ligne. Après l'intrusion de l'arrière dans la moitié adverse : arrière 9,8 %, ailiers 28 %, centres 9 %.

**Mesures :** entrées dans les 22 m, gain net par phase à possession conservée, profondeur de réception, durée des séquences, origine des essais et postes des marqueurs. Ne pas reprendre les anciennes valeurs de l'audit comme résultats du moteur courant.

**Acceptation :** échantillon versionné et comparaison appariée avant/après ; avants et trois-quarts ont des usages distincts, les attaques construites peuvent progresser sans dépendre uniquement d'une échappée. Vérifier en images le soutien, la ligne défensive, le ballon porté, les touches/mêlées proches de la ligne. Pas de seuil arbitraire imposant qu'un poste marque un nombre fixe d'essais.

### [ ] QA-RM-004 — Saison, coupes, classement et conséquences en un seul parcours — P1

**État : À VALIDER au-delà des tests ciblés verts.**

**Relevé du 8 nov. (arbre fusionné, tout vert) :** couverts par `server/test-parcours-club.js` (286 tests) — carrière de 12 saisons avec rechargements réguliers (aucun id dupliqué, NaN ni composition impossible), fin de saison et archive, quatre coupes jouées jusqu'au vainqueur sans nul, homonymes, économie de saison ; par `server/test-consequences-match.js` (IDEM1) — appliquer deux fois un résultat ne double rien ; par le parcours navigateur (583 tests) — Équipe B, Espoirs, calendrier daté. **Reste à valider à la main :** un unique parcours navigateur continu (journée partiellement résolue, rechargement, promotion/relégation affichées).

**Parcours :** création → équipe dirigée → composition → préparation → match joué/instantané → résultat → archive → calendrier/classement → fin de saison → promotion/relégation. Inclure championnat, coupe, amical, Équipe B, Espoirs, consultation d'un adversaire et retour au club.

**Acceptation :** la compétition affichée correspond à la rencontre jouée ; points/bonus et départages suivent son règlement. Un résultat n'accorde qu'une fois statistiques, argent, fatigue, blessures et effets de direction. Tester retour/rechargement et journée partiellement résolue. Après BUG-RM-001, archive et tableau de coupe montrent le même résultat sportif.

### [ ] QA-RM-005 — Mobile : gérer une semaine puis suivre un match — P2

**État : À VALIDER sur petit écran.** La visite de cette passe couvre l'accueil, la création de club et Compétitions sur le navigateur distant ; aucun parcours mobile complet ni mesure de fluidité n'a été effectué.

**Relevé du 8 nov. (390×844, Playwright) :** 18 écrans de gestion, fiche joueur, marché, médical, composition, tactique, personnel, aperçu du match, direct et panneau de consigne — largeur de page = 390 px partout, aucun élément qui déborde, aucune erreur de page. Corrigés : panneau de consigne en jeu (texte « seconde période »/« rien n'est joué » faux en cours de match, listes à 23 px) et listes de composition (26 → 30 px). Restent : boutons de l'aperçu (40 px) et onglets internes (31 px) sous 44 px, négociation, clavier/focus des modales, mesure de fluidité et essai sur appareil réel.

**À tester :** tiroir de navigation, tableau d'effectif et classement, changement d'équipe, sélection d'un joueur, négociation, médical, préparation, consigne en match, pause et résultat. Vérifier zoom de texte, clavier, focus des modales et libellés longs.

**Acceptation :** action principale repérable, fermeture/retour toujours possible, pas d'information décisive cachée hors écran sans indice de défilement. Score, chrono, ballon, porteur et phase lisibles sans masquer l'action. Mesurer chargement et fluidité ; ne pas confondre suite headless et confort tactile.

### [ ] QA-RM-006 — Éliminer les contradictions de statut dans la documentation — P2

**État : contradiction documentaire constatée, réception à compléter.**

**Exemples :** la ligne « Gestion de la fatigue et rotation de l'effectif » de la roadmap affirme qu'aucune aide à la rotation n'existe, alors que « Rotation et gestion de la charge » et `club-rotation.js` décrivent/proposent déjà ces outils. `docs/REGLES_RUGBY.md` contient une ancienne analyse annonçant environ 647 plaquages et 495 rucks, à ne pas présenter comme les moyennes actuelles de la calibration (246,3 tentatives et 168,3 rucks sur la passe présente ; définitions à distinguer).

**À faire :** dater et référencer les mesures par commit/configuration/pas/échantillon ; séparer historique et état courant, vérifier les lignes jaunes aussi bien que rouges. Préserver les historiques utiles au lieu de les effacer.

**Acceptation :** aucun prochain chantier justifié uniquement par une ligne obsolète ; chaque déclaration d'absence confrontée au code et au parcours. Un contrôle documentaire doit pouvoir signaler une contradiction réelle sans imposer qu'il reste nécessairement des fonctions absentes.

### [x] QA-RM-007 — Définitions et rapprochement des statistiques de bout en bout — P2

**État : À VALIDER.** Référence de vocabulaire : [définitions statistiques World Rugby](https://www.world.rugby/the-game/game-analysis/definitions), utilisée pour les métriques et non comme règlement actuel des remplacements. Choisir et documenter le périmètre de chaque compteur avant de fixer des objectifs de réalisme.

**Chronométrage :** le moteur exclut les phases entières `MELEE` et `TOUCHE` du temps effectif, y compris leur partie jouée. La définition de référence commence à l'introduction ou au lancer. Aligner début/fin des séquences, possession et temps effectif ; ne pas attribuer automatiquement les 31,79 minutes au seul rythme des actions.

**Rapprochements à réaliser :** événements → joueurs → équipe → feuille → archive → saison, mêmes filtres et identités. Passes réussies ≤ tentées, plaquages réussis ≤ tentés ; somme des personnes compatible avec l'équipe. Un essai de pénalité n'a pas de marqueur individuel ; un reset de mêlée n'est pas nécessairement une nouvelle mêlée. Séparer gain sur son introduction et gain contre introduction, pénalité et coup franc, transformation et tir de pénalité, coup de pied courant et renvoi.

**Acceptation :** scénarios contrôlés de chaque cas, puis au moins dix matchs complets versionnés et une observation visuelle. Décomposer les buts par type/distance/angle/buteur, les essais par poste/origine de phase et les mètres par définition ; publier distribution et moyennes. Les anciens formats incomplets restent identifiés. Aucun indicateur validé uniquement parce qu'il entre dans une fourchette.

## Vérifications réellement effectuées le 23 octobre

**Environnement local :** Node.js 24.19.0 ; le workflow du dépôt utilise Node 20. Sources récupérées par fichier au commit cité, sans modification du code de jeu.

| Contrôle | Résultat de cette passe |
| --- | --- |
| `node server/test-audit-p0-1.js` | Réussi — 4 tests |
| `node server/test-audit-p0-2.js` | Réussi — 6 tests ; ne couvre pas les deux incidents successifs BUG-RM-003 |
| `node server/test-ruck.js` | Réussi — 8 tests |
| `RM_TOUCHE_RAPIDE=1 node server/test-touche.js` | Réussi — 8 tests ; 5 tests de simulation non exécutés dans ce mode |
| `node server/test-match-interactif.js` | Réussi — 5 tests |
| `node server/test-composition-postes.js` | Réussi — 14 tests |
| `node server/test-competitions-equipe.js` | Réussi — 21 tests |
| `node server/test-roadmap-a-jour.js` | Réussi — 3 tests |
| `node server/test-calibration-moteur.js` | Réussi — 13/14 catégories, seuil 12/14 |
| `node server/test-invariants.js` | Interrompu par la limite de 150 s ; verdict complet non obtenu |
| `node server/test-melee.js` | Interrompu par la limite de 150 s ; verdict complet non obtenu |
| Reproductions isolées | Conflit de sauvegarde, secours écrasé, noms de clubs dupliqués et départage de coupe reproduits |
| Démo publique | Accueil, création d'un club de test et navigation vers Compétitions réalisés ; homonymes observés |

Bilan : **9 suites ciblées réussies, 2 suites sans verdict complet**. Les deux longues suites tournaient avec d'autres tests (trois processus au maximum) ; ne pas assimiler leur limite locale de temps à une régression. La suite navigateur complète du dépôt, les essais mobiles et une saison entière n'ont pas été relancés.

### Calibration : moyennes cumulées des deux équipes

**Mesure initiale conservée pour historique :** 20 exécutions arrêtées par la boucle de 80 minutes, graines 1–20, `dt = 0,2 s`, réglages du script de calibration. Cette boucle ne garantit pas `TERMINE` (BUG-RM-010). En achevant ces 20 matchs, la moyenne devient **50,6 points** et **6,25 essais** ; les **504,5 passes** restent inchangées. La table initiale ci-dessous ne doit pas être présentée comme un nouveau contrôle de matchs tous terminés.

| Indicateur | Moyenne | Fourchette du dépôt | Résultat |
| --- | ---: | --- | --- |
| Essais | 6,3 | 4–8 | Dans la cible |
| Points | 50,4 | 35–65 | Dans la cible |
| Courses | 219,4 | 170–280 | Dans la cible |
| Passes | **504,5** | 250–420 | **Au-dessus** |
| Coups de pied | 64,8 | 35–70 | Dans la cible |
| Plaquages tentés | 246,3 | 220–360 | Dans la cible |
| Rucks | 168,3 | 110–180 | Dans la cible |
| Touches | 20,7 | 20–35 | Dans la cible |
| Mêlées | 10,9 | 6–15 | Dans la cible |
| Mauls | 4,2 | 3–10 | Dans la cible |
| Pénalités concédées | 17,6 | 16–28 | Dans la cible |
| Turnovers | 10,0 | 8–18 | Dans la cible |
| En-avants | 9,3 | 8–18 | Dans la cible |
| Temps de jeu effectif | 32,6 min | 32–42 min | Dans la cible |

Ce bilan ne valide pas toutes les règles ni la qualité du placement à l'écran. Aucun correctif de simulation ou de sauvegarde n'est livré par la création de ce fichier.

## Ordre de travail conseillé

1. BUG-RM-001 et BUG-RM-002/003 + FUNC-RM-001 : résultat de coupe fiable et protection de la carrière.
2. BUG-RM-006/007/010 : tentatives cohérentes, attribution aux personnes et mesures sur matchs réellement terminés.
3. BUG-RM-008/009 + QA-RM-007 : mêmes mesures et périmètres en direct, dans les feuilles, archives et cumuls.
4. QA-RM-001/002 puis BUG-RM-005 + QA-RM-003 : validation visuelle, passes utiles, conquête et options d'avants près de la ligne ; comparer avant/après sur les mêmes graines.
5. FUNC-RM-011 puis FUNC-RM-002/003 : feuilles détaillées fiables, continuité/relecture, puis enrichissement de gestion.

Pour chaque lot : une correction cohérente, sa reproduction/test et son effet observable. Pas de refonte générale du moteur ni d'annonce de fermeture sur la seule présence d'un bouton. Le décompte de 28 tickets appartenait à l’audit initial du 23 octobre. Pour le suivi actuel, compter les titres dont la case est vide. Cette mise à jour documente les constats et propositions ; aucun bug de jeu n'a été corrigé par cet audit.

## 13 décembre 2026 — LEGACY abandonné, voix des joueurs (décision du propriétaire)

- **Correction d'une erreur de ma part** : j'avais écrit que le jeu du navigateur tournait en LEGACY. C'est faux : `docs/js/main.js` passait déjà en GOAP par défaut (LEGACY seulement sur `?ai=legacy` ou case décochée). La case de l'accueil est maintenant retirée ; `?ai=legacy` et `localStorage 'rugbyManager.aiMode'` restent un crochet NON affiché, réservé à `server/test-parcours-navigateur.js` (le mode agents met ~2 min à générer un match, le parcours Club l'évitait avec LEGACY).
- **Retrait de LEGACY, étapes restantes** : (1) rendre le parcours navigateur rapide sans LEGACY (match plus court ou simulation en arrière-plan en GOAP) ; (2) migrer les 22 scripts qui construisent `new MatchEngine(seed)` sans configuration (simulate-many, test-invariants, test-calibration-moteur, test-stats-matchs, test-scores-abstraits, test-equilibre-matchs, etc.) vers GOAP, sans toucher à leurs seuils ; (3) supprimer les 36 branches `aiMode` du moteur, `_designerAvantLance`, les désignations centralisées, le drapeau. Chaque étape passe par l'arbitre.
- **Voix** (`personality.js voix()`, `local-communication.js volume`) : la caractéristique `communication`, déclarée mais jamais lue jusqu'ici, règle maintenant la portée de la voix (`rayon × voix`) et le rythme des paroles de mêlée (`0,75 s / voix`). À 50 ou plus : inchangé ; à 0 : portée et débit divisés par 2 (`C_VOIX = 0,5`, hypothèse à calibrer). Branché sur la mêlée, la touche et les appels du jeu courant. Test : un demi à communication 0 appelle plus tard qu'un demi normal.
- **Prochaine étape demandée par le propriétaire** : ne plus laisser le moteur désigner le demi de remplacement (`_demiDeMeleeDisponible`) ; les arrières libres se parlent et l'un d'eux annonce qu'il prend la base, le moteur ne constate que qui est au pied de la mêlée.
- **Arbitrage de la voix (VALIDÉ AVEC RÉSERVES)** : moteur inchangé ; à communication ≥ 50 deux matchs complets GOAP (graines 1 et 2) sont identiques à HEAD au journal près ; avec les personnalités tirées par défaut, 13 à 15 joueurs sur 30 ont communication < 50 et le match change, c'est l'effet voulu. Traité : l'ancien réglage `rugbyManager.aiMode` est maintenant ignoré (un joueur qui avait décoché la case revient aux agents ; le test de parcours utilise la clé `aiModeTest`), commentaire de `voix()` corrigé (le rythme ne vaut que pour le demi à la mêlée), docs mises à jour. **Reste** : (a) effet de la voix NON mesuré par tendance sur plusieurs graines (appels entendus ou non, sorties de mêlée, mauls de touche) ; (b) pas de test que `lineout-call` et `agent-controller` transmettent bien le volume, ni de `volume` > 1 ou `NaN` à `emit` ; (c) caractéristique à sens unique : un grand bavard parle comme un joueur moyen, `leadership` (l'appel pèse davantage) n'est pas branché.
- **`test-v4-liaison-ruck`** : après le changement de voix, une trajectoire (graine 1, 442 s) a fait ramasser le ballon par un défenseur lié après un contre-ruck réussi ; ce n'est pas un joueur lié qui sort le ballon d'un ruck vivant (le ruck est fini, loi 15), mais l'assertion ne distinguait pas ce cas. Elle le compte maintenant à part (`sortiesContreRuck`), seuil inchangé à 0 pour toute autre sortie par un lié.

