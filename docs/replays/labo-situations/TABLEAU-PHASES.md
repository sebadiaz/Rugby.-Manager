# Rugby Manager : le banc des phases

Le banc permet de rejouer **123 cas**. Ce tableau décrit le palier à 96 ; le [lot des 27 situations de jeu suivantes](SITUATIONS-DE-JEU.md) couvre les choix et la conquête. Les trois graines par défaut (3, 5, 7) sont rejouées dans les deux sens. Aucun match complet n’est lancé par ce banc.

| Famille | Ajouts de cette tranche | Situation comparée | Résultat observé |
| --- | ---: | --- | --- |
| `PASSE` | 7 | Passe courte, receveur devant/au sol, intercepteur debout/au sol, lâcher ou réception vers l’avant | Cible réelle, transfert de possession, motif de la mêlée |
| `LIBRE` | 4 | Même lâcher arrière : soutien proche/loin, adversaire au contact, faute préalable | Joueur qui ramasse, déplacement du 9, retour à la marque sous avantage |
| `TOUCHERAPIDE` | 5 | Soutien libre, trop proche de la ligne, devant, marqué ; ballon porté dehors | Relance et réception ou touche ordonnée |
| `PIED` | 6 | Direct depuis/hors des 22, 50:22 et ses deux témoins, chasseurs devant/derrière | Marque de touche, camp qui lance, joueur éligible au plaquage |
| `MARQUE` | 4 | Direct dans/hors des 22, réception après rebond, ramassage d’un ballon lâché | Coup franc seulement dans le cas admissible testé |
| `ENBUT` | 2 | Meilleur accès à l’en-but pour le défenseur ou le chasseur | Renvoi d’en-but ou essai à cinq points |
| `JEURAPIDE` | 4 | Fautif au sol, debout, déjà replié ou proche de sa ligne | Qui peut plaquer après la remise, où est la ligne de recul |
| `SANCTION` | 5 | Tir réussi/raté/engagé avant la sirène ; pénalité en touche avant/après | Score, type de renvoi et maintien de la dernière touche |
| `CHRONO` | 3 | Ballon vivant à 80:00, touche déjà accordée, mi-temps | Ordre des événements, fin sur ballon mort, inversion du botteur |
| `MAUL` | 2 | Même placement à 5 m, seule la masse du pack attaquant varie | Maul qui avance d’au moins un mètre ou premier arrêt ; ni poussée ni tirage forcés |
| `DISCIPLINE` | 2 | Même écroulement volontaire : maul lancé ou non | Carton et exclusion ; sept points sans transformation uniquement dans le premier cas |
| **Cette tranche** | **44** | **11 familles étendues** | **Contrats du moteur ou séquences, pas des statistiques de match** |

Les **52 cas précédents** restent au banc : grattage, contre-ruck, portée du
plaquage, sorties de ruck, drop, mêlée, touche ordonnée, réception de coups
de pied, 2 contre 1, choix du capitaine, maul à l’arrêt, avantage,
transformation et coup d’envoi. Les cinq dettes de ce palier restent explicitement rouges ; le lot suivant en reproduit trois nouvelles.

## Lancer et lire les tests

```sh
node server/v4/banc-scenes.js --phase LIBRE --trace
node server/v4/banc-scenes.js PIED-5022 --graines 7 --trace
node server/test-v4-banc-scenes.js
```

`MOTEUR` : une demande, un état intermédiaire ou un tirage est contrôlé.
Exemple : le 50:22 teste l’arbitrage du dernier rebond, pas si le botteur
trouve la bonne trajectoire. `SEQUENCE` : le moteur déroule les événements
depuis le point de départ décrit, parfois une reprise directement amorcée.
Exemple : le 9 lit et ramasse le ballon libre, sans but forcé. Une trajectoire
contrôlée **ne prouve pas** le comportement du joueur en match.

| Reste à isoler | Priorité | Pourquoi |
| --- | --- | --- |
| Sortie de maul décidée par le joueur, et non par le tirage moteur | Haute | Le banc mesure désormais poussée et arbitrage, pas le choix du joueur de sortir le ballon. |
| Fixation puis passe contre défense qui glisse ou monte | Haute | La dette du 2 contre 1 reste rouge ; élargir avec un témoin où le porteur doit garder. |
| Touche volontairement jouée vite ou laissée à l’alignement | Moyenne | La légalité de la relance est testée, pas la décision du joueur d’en profiter. |
| 50:22 sans rebond injecté, avec vraie chasse adverse | Moyenne | Le test actuel ne couvre ni le choix du coup ni sa précision. |
| Carton : retour en jeu, réorganisation et poste redistribué | Moyenne | L’exclusion immédiate est couverte, pas ces conséquences collectives. |

## Détail des 44 identifiants ajoutés

| Identifiant | Niveau | Ce qu’on vérifie |
| --- | --- | --- |
| `PASSE-COURTE` | MOTEUR | Passe arrière au 12 : réception et animation sur la même cible |
| `PASSE-CIBLE-DEVANT` | MOTEUR | Cible clairement en avant : la demande n’est pas exécutée |
| `PASSE-CIBLE-AU-SOL` | MOTEUR | Cible au sol : la demande n’est pas exécutée |
| `PASSE-INTERCEPTION` | MOTEUR | Défenseur debout dans le couloir : prise de possession |
| `PASSE-INTERCEPTEUR-AU-SOL` | MOTEUR | Même couloir, défenseur au sol : la passe arrive |
| `PASSE-LIBERATION-EN-AVANT` | MOTEUR | Passe lâchée en avant malgré un receveur en retrait : mêlée |
| `PASSE-EN-AVANT-RECEPTION` | MOTEUR | Réception perdue vers l’avant : en-avant au receveur et mêlée |
| `LIBRE-SOUTIEN` | SEQUENCE | Ballon échappé derrière : le soutien lit le ballon et vient le ramasser |
| `LIBRE-SOUTIEN-LOIN` | SEQUENCE | Même rebond, soutien plus éloigné : le 10 récupère son propre ballon |
| `LIBRE-ADVERSAIRE` | SEQUENCE | Adversaire proche : il ramasse le ballon échappé et renverse la possession |
| `LIBRE-SOUS-AVANTAGE` | SEQUENCE | Ballon échappé et repris par les fautifs : l’avantage ne disparaît pas |
| `TOUCHERAPIDE-LEGALE` | MOTEUR | Touche rapide : partenaire disponible à sept mètres et en retrait |
| `TOUCHERAPIDE-MOINS-DE-CINQ` | MOTEUR | Touche rapide refusée : partenaire à quatre mètres de la touche |
| `TOUCHERAPIDE-VERS-LAVANT` | MOTEUR | Touche rapide refusée : seul partenaire devant le lanceur |
| `TOUCHERAPIDE-SOUS-PRESSION` | MOTEUR | Touche rapide non jouée si l’unique partenaire est couvert |
| `TOUCHERAPIDE-PORTEE` | MOTEUR | Ballon porté en touche : alignement ordonné dans le moteur |
| `PIED-DIRECT-DEPUIS-LES-22` | MOTEUR | Touche directe depuis ses 22 : marque à la sortie |
| `PIED-DIRECT-HORS-DES-22` | MOTEUR | Touche directe hors de ses 22 : pas de terrain gagné |
| `PIED-5022` | MOTEUR | 50:22 : lancer conservé après rebond |
| `PIED-REBOND-DEPUIS-CAMP-ADVERSE` | MOTEUR | Rebond en touche sans 50:22 : lancer rendu |
| `PIED-REBOND-HORS-22-ADVERSES` | MOTEUR | Rebond en touche sans 50:22 : lancer rendu |
| `PIED-CHASSE-HORS-JEU` | MOTEUR | Deux chasseurs à ±2 m : seul celui derrière le botteur est en jeu à la frappe |
| `MARQUE-PRISE-DIRECTE` | MOTEUR | Réception directe dans les 22 : la marque donne un coup franc |
| `MARQUE-HORS-DES-22` | MOTEUR | Réception directe hors des 22 : pas de marque |
| `MARQUE-APRES-REBOND` | MOTEUR | Réception dans les 22 après rebond : pas de marque |
| `MARQUE-SUR-BALLON-LIBRE` | MOTEUR | Ramassage d’un ballon lâché : pas de marque dans les 22 |
| `ENBUT-APLATIT-DEFENSE` | MOTEUR | Coup de pied d’attaque aplati par la défense : renvoi sur la ligne d’en-but |
| `ENBUT-APLATIT-ATTAQUE` | MOTEUR | Coup de pied à suivre : le chasseur remis en jeu aplatit, cinq points |
| `JEURAPIDE-AU-SOL-DANS-LES-DIX` | SEQUENCE | Jeu rapide : le défenseur qui n’a pas reculé ne peut pas plaquer |
| `JEURAPIDE-DEBOUT-DANS-LES-DIX` | SEQUENCE | Jeu rapide : le défenseur qui n’a pas reculé ne peut pas plaquer |
| `JEURAPIDE-DEBOUT-REPLIE` | SEQUENCE | Jeu rapide : défenseur déjà replié, donc disponible |
| `JEURAPIDE-SUR-LA-LIGNE` | SEQUENCE | Jeu rapide : le défenseur qui n’a pas reculé ne peut pas plaquer |
| `SANCTION-POTEAUX-REUSSIE` | MOTEUR | Pénalité réussie : +3 et coup de pied de reprise au centre |
| `SANCTION-POTEAUX-RATEE` | MOTEUR | Pénalité ratée : aucun point et renvoi aux 22 |
| `SANCTION-POTEAUX-APRES-SIRENE` | MOTEUR | Tir engagé avant 80:00 : le résultat compte avant le coup de sifflet final |
| `SANCTION-TOUCHE-AU-COIN` | SEQUENCE | Pénalité au coin : l’équipe qui botte garde le lancer à cinq mètres |
| `SANCTION-TOUCHE-APRES-SIRENE` | SEQUENCE | Pénalité en touche après la sirène : la dernière touche reste à jouer |
| `CHRONO-BALLON-VIVANT` | SEQUENCE | 80:00 : ballon vivant d’abord, fin sur la nouvelle touche ensuite |
| `CHRONO-TOUCHE-DEJA-ACCORDEE` | SEQUENCE | 80:00 : une touche déjà accordée n’est pas annulée |
| `CHRONO-MI-TEMPS` | SEQUENCE | 40:00 : ballon mort, pause, puis reprise par l’autre équipe |
| `MAUL-PACK-AVANCE` | SEQUENCE | Maul porté par un pack puissant : il gagne un mètre en restant en mouvement |
| `MAUL-PACK-CONTENU` | SEQUENCE | Même placement, pack plus léger : premier arrêt sans essai |
| `DISCIPLINE-ESSAI-DE-PENALITE` | MOTEUR | Maul lancé écroulé près de la ligne : carton et sept points sans transformation |
| `DISCIPLINE-SANS-ESSAI-DE-PENALITE` | MOTEUR | Même faute sur un maul qui n’avance pas : carton, pas d’essai de pénalité |
