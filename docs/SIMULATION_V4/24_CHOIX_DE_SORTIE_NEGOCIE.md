# Choisir la sortie : plan du 10, révision du 8, dernier mot au 9

**Décisions du propriétaire, 13 décembre 2026.** Les joueurs connaissent des
lancements travaillés à l’avance, mais ils ne sont pas exécutés par une
machine à séquences. **Le 10 choisit le plan de départ**, le **8 peut
proposer un changement jusqu’au moment de jouer**, et le **9 tranche en
dernier** pour cette sortie. La décision n’attribue pas la possession. Si le
8 doit jouer le ballon, il doit toujours l’avoir à disposition, en situation
de le jouer légalement. Chacun fait son geste, l’arbitre et le moteur en
tranchent le résultat. Ce document couvre ruck et mêlée, pas un changement du
protocole de touche. Les noms d’appels ci-dessous sont des contrats de test,
pas des paroles déjà implémentées.

| Moment | 10 | 8 | 9 |
| --- | --- | --- | --- |
| Avant la sortie | Lit la ligne et choisit un lancement connu. Il annonce une option et la condition qui la rend intéressante. | Prépare son rôle ; signale s’il est disponible, lié, sous pression ou voit une meilleure solution. | Écoute, se rend jouable à la base et garde une solution de repli. |
| Le ballon devient accessible | Se place pour l’option qu’il a annoncée ou devient soutien si le plan change. | Peut dire « laisse », « je pars » ou proposer un autre départ. **Prêt n’est pas parti.** | Confirme, change ou annule après avoir relu la balle et la montée. Un départ au ras par le 9 est une option à part entière. |
| Le premier geste part | Adapte sa course au geste observé, pas à une promesse. | Ne joue que si le ballon lui est accessible et si le départ est légal. | Son dernier mot ne rend pas une passe, une course ou un coup de pied automatiquement exécutable. |

## Quatre options à préparer et à comparer

| Option | Déclencheur plausible | Motif pour changer ou renoncer |
| --- | --- | --- |
| **Départ du 9 au ras** | Garde absent, mal orienté ou en retard ; le 9 peut tenir le ballon et un soutien peut suivre. | Le garde referme avant la sortie ; le 9 a intérêt à servir court ou plus loin, ou à conserver si rien n'est propre. |
| **Court/avant lancé** | Un soutien en retrait s’annonce réellement disponible et atteint l’intervalle avant le défenseur. | Receveur au sol, lié, déjà devant, ou chargé trop tôt. Le porteur peut protéger le ballon plutôt que forcer. |
| **Large** | Le 10 voit un côté exploitable et peut être servi avec assez de temps, sans couper les courses des autres. | Une montée ferme le couloir, masque la cible ou réduit le temps de lâcher. Le 9 peut jouer avant la fermeture, retarder tant que c’est autorisé, garder ou changer de côté. |
| **Chandelle / up-and-under** | Le botteur et les chasseurs peuvent se coordonner ; le ballon peut retomber dans une zone contestable. | Personne n'est en place derrière à la préparation : annoncer **assez tôt** pour permettre le replacement. Vérifier de nouveau à la frappe ; si personne ne peut courir légalement et arriver utilement, renoncer ou choisir une autre option. |

« Derrière » dans une scène décrit le **placement** des chasseurs prêts,
pas une réécriture de la règle de hors-jeu. Tester séparément le replacement,
la lecture de trajectoire et le duel sous le ballon. Ne pas traiter une
absence d'option de chasse comme une instruction de tirer de toute façon.

## Contrat causal

1. **Ruck :** le 10 peut publier `RUCK_PLAN_…` pendant la préparation pour
   cette phase. Le 9 doit avoir **entendu** le plan avant de le confirmer
   (`RUCK_FINAL_…`), le remplacer ou jouer le repli sans attendre si le
   ballon est urgent. Le 8 ne change pas un plan dans un tableau partagé :
   il communique ce qu’il voit ; le 9 décide avec ce qu’il a entendu ou vu.
2. **Mêlée :** comparer option du 10, réponse initiale du 8, appel initial
   du 9, révision du 8 et **nouveau choix effectif** du 9 (`SCRUM_REVISED`
   ou décision finale équivalente), puis la sortie physique. Un autre
   porteur par défaut n’est pas la preuve d’une décision révisée.
3. Chaque échange est rattaché à **une phase et une révision** : annuler à
   une perte de possession, une mêlée reformée, une fin de phase ou une
   révision plus récente effectivement entendue. Un message manquant
   n’invente pas un accord ; une version précédente ne fige pas le match.
   Le délai pour discuter ne remplace jamais celui de l’arbitre.
4. **Distinguer** la décision (passe voulue), l’exécution (ballon lâché),
   et l’issue (prise, interception, en-avant, plaquage avant lâcher).
   Aucun message ne sert de bonus de réussite, n’attribue un poste ni
   n’écrit la cible de déplacement d’un autre joueur.

## Cas du banc

| Identifiant | Vérification |
| --- | --- |
| `NEGOCIATION-MELEE-ACCORD` | L’orientation du 10 et la disponibilité du 8 arrivent avant la décision du 9 ; l’annonce du départ précède la passe réellement jouée par le 8. |
| `NEGOCIATION-MELEE-HUIT-REFUSE` | Un ballon déjà sous pression conduit le 8 à refuser ; son refus est entendu et le 9 sort le ballon sans départ du 8. |
| `NEGOCIATION-MELEE-CHOIX-REVOQUE` | Après l’accord, le ballon se dégrade : le 8 renonce et le 9 ramasse. |
| `NEGOCIATION-MELEE-NEUF-REVALIDE` | **Rouge** : le 9 entend l’abandon, mais le jeu sort autrement sans nouvelle décision tactique tracée du 9 avant le geste. |
| `NEGOCIATION-MELEE-SILENCE-HUIT` | Le 8 répond mais la réponse n’est pas entendue par le 9 ; pas d’attente indéfinie. |
| `NEGOCIATION-RUCK-DECISION-MOTEUR` | Deux entourages : sortie réellement jouée, indépendamment de la présence du dialogue. |
| `NEGOCIATION-RUCK-PLAN-AVANT` | **Rouge** : le relais est réel mais le 10 ne choisit pas de plan en amont et le 9 ne l’entend pas. |
| `NEGOCIATION-RUCK-RAS-SANS-APPUI` | Le 9 ramasse et gagne effectivement du terrain près du regroupement. |
| `NEGOCIATION-RUCK-DEPART-AU-RAS` | **Rouge en miroir** : déplacer le même garde fait basculer du ras à la passe du côté A, mais pas du côté B dans la scène inversée. Ne pas maquiller la différence en changeant les joueurs du témoin. |
| `NEGOCIATION-MONTEE-PASSE-PAS-GARANTIE` | Même choix de servir le 13 : défenseur lancé à 4 m/s, à 4 m la passe arrive ; à 2,4 m le porteur est plaqué avant le lâcher. Ce sont des positions de fixture, pas une distance à coder dans la stratégie. |
| `UPUNDER-AUCUN-CHASSEUR-PLACE` | Seul ailier proche placé devant : pas de frappe de chandelle sans annonce, audition préalable et chasseur remis en position. Le témoin actuel écarte la chandelle ; il ne valide pas encore un replacement réussi. |

`node server/v4/banc-scenes.js --phase NEGOCIATION --trace` ; pour isoler
la chandelle, `node server/v4/banc-scenes.js --phase UPUNDER --trace`.

**À implémenter/tester ensuite :** le 8 propose **positivement** une autre
option, et pas seulement un abandon ; le 9 peut accepter ou refuser la
proposition sans violer les droits sur le ballon. Rejouer une vraie montée
qui ferme un côté **entre** la préparation et la prise (le cas actuel
compare deux positions au départ du portage). Ajouter une chandelle
préparée dont le chasseur se replace, un chasseur qui ne vient pas et une
passe lâchée puis interceptée par un défenseur qui ferme réellement le
couloir. Le moteur actuel ne sait pas encore négocier tout ce protocole.

Voir aussi la [matrice des profils et des plans qui changent en match](25_PROFILS_ET_PLANS_EN_MATCH.md).
