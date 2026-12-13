# Situations de jeu (lot 9)

Le premier banc isolait surtout des sanctions et des remises en jeu. Ce lot
ajoute **27 situations** : 12 de conquête, 3 de chandelle et 12 de lecture,
couverture, soutien ou turnover. Les 3 graines sont jouées dans les 2 sens.
Le moteur de jeu n’a pas été modifié. Les scènes sont des fixtures
synthétiques, pas des replays de matchs réels.

| Famille | Cas | Variantes rejouables | Ce qu’on mesure |
| --- | ---: | --- | --- |
| `TURNOVER` | 2 | Ballon échappé : défenseur proche ou loin | Qui ramasse ; après renversement, l’ancien soutien couvre et l’ancien défenseur se propose, sans réinitialisation des agents. |
| `UPUNDER` | 3 | Même configuration, geste maîtrisé ou non ; annonce avant frappe | Choix réel du 9, vol, arrivée sous le ballon, émission et audition de l’appel. |
| `ALIGNEMENT` | 6 | Lancer sur n°4/n°8, touche volée, pas droit, appel au maul, devant contre milieu | Cible en mètres, vol, possession et transfert au 9 ; l’appel doit changer la cible réelle. |
| `CONQUETE` | 6 | Mêlée tournée dans les deux sens, sous le seuil, perdue, conservée, simulée | Reformation sans turnover, introduction conservée et équipe qui porte après la mêlée. |
| `LECTURE` | 6 | Deux appuis, intérieur/extérieur couvert ; soutien au sol ; axe libre | Option choisie, passe tentée, identité du receveur pendant le vol puis ballon réellement reçu. |
| `COUVERTURE` | 2 | Dernier défenseur de face ou décalé | Tentative de plaquage réelle ou retour vers l’axe, mètres concédés. |
| `SOUTIEN` | 2 | Ailes tenues avec ballon au centre ou près des touches | Largeur du soutien, profondeur, intercalé du 15 et effet miroir. |

## Trois résultats rouges à conserver

| Cas rouge | Observé sur le moteur de départ | Ce qui ferait passer le test |
| --- | --- | --- |
| `ALIGNEMENT-APPEL-CHANGE-CIBLE` | `LINEOUT_FRONT` et `LINEOUT_MIDDLE` sont réellement annoncés mais ciblent le même n°6 à 11,1 m dans 6 comparaisons sur 6. | L’annonce lue par les agents doit modifier le lancer réel, à profils et tirages constants. |
| `UPUNDER-APPEL-AVANT` | Le 9 choisit la chandelle et la frappe ; 0 appel `KICK_HIGH` émis ou entendu en 6 essais. | Le 9 annonce avant la frappe avec assez de temps pour qu’un partenaire proche entende et puisse choisir. |
| `SOUTIEN-AILE-MIROIR` | Dans les 3 répétitions du sens B, la rotation du terrain change la répartition des ailiers dans le témoin. | L’ailier qui tient le côté ouvert se lit dans le repère du ballon et de son équipe. |

Si une condition d’entrée du cas rouge manque, le banc affiche
« PRÉCONDITION ABSENTE » et échoue. Une chandelle qui n’a jamais été bottée
ne prouve rien sur l’annonce. Une fois la dette levée, le cas devient un
test vert normal.

## Rejouer

```sh
node server/v4/banc-scenes.js --phase TURNOVER --trace
node server/v4/banc-scenes.js --phase ALIGNEMENT --trace
node server/v4/banc-scenes.js CONQUETE-TOURNEE UPUNDER-APPEL-AVANT --graines 3 --trace
```

En conquête, **MOTEUR** signifie qu’un tirage, un angle, un pool de sauteurs
ou une entrée de phase est contrôlé. La mêlée tournée est un test
d’arbitrage à l’angle, pas un test de la décision de faire tourner le pack.
Le turnover injecte le lâcher après une courte préhistoire, mais ne fixe
ni le ramasseur ni les buts après le changement de possession.
La chandelle fixe les profils de joueurs entre les graines pour tester
le même choix et laisse varier le tirage du moteur après la décision.

## Situations encore manquantes

Le [lot sur les sorties négociées](../../SIMULATION_V4/24_CHOIX_DE_SORTIE_NEGOCIE.md) ajoute ensuite le départ au ras, le refus du 8, la décision du 9, la passe sous la montée et la chandelle sans chasseur en place.

| Priorité | Situation à isoler | Témoin à ajouter |
| --- | --- | --- |
| 1 | Touche courte ou complète (nombre réel de joueurs), lancer devant/milieu/fond, ballon joué par le sauteur ou par le 9 | Même zone et mêmes spécialistes, appel différent ; compter les participants et mesurer le premier geste après capture. Un lancer sur le n°4 n’est pas une touche à quatre joueurs. |
| 1 | Sortie de mêlée tournée par la poussée, mêlée écroulée, essai de pénalité | Même placement avec poussées différentes ; conserver ou refaire l’introduction selon l’événement. |
| 1 | Turnover au grattage, à l’interception et au contre-ruck | Comparer relance immédiate, conservation et dégagement ; suivre les deux camps au-delà du premier geste. |
| 2 | 9 au ras d’un ruck : petit côté ouvert, puis fermé par un pilier visible | Déplacer seulement le garde ; observer le choix et la première course/passe, pas seulement l’orientation. |
| 2 | Fixer-donner, croisée, leurre et passe sautée | Aucune cible forcée ni défenseur déplacé pendant la scène ; témoin où garder est préférable. |
| 2 | Chandelle annoncée, refusée, contestée ou contrée | Même géométrie, disponibilité d’un chasseur ou changement de possession après l’appel. |
| 2 | Offload après contact, soutien intérieur et soutien extérieur | Même plaquage, disponibilité des soutiens ou fermeture d’un couloir ; distinguer action demandée et réellement exécutée. |
| 2 | Renversements après deux temps de jeu, défense désorganisée après franchissement | Même premier ruck, suivre 9/10, deux ailiers et arrière sur une seconde phase sans réinitialisation. |
