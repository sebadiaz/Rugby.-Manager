# Replay du plaqueur : quand rester, quand repartir ?

**10 décembre 2026 · GOAP · [trace CSV originale](rugby-manager-trace-du-plaqueur.csv) · [suivi des bugs](../../bugs.md)**

Deux séquences du match historique ont été rejouées avec le moteur, puis deux scènes contrôlées ont été exécutées sur la référence actuelle. Les contrôles ne sont pas un avant/après des deux plaquages historiques.

## 1. Les deux séquences historiques

Commit [`da56e56`](https://github.com/sebadiaz/Rugby.-Manager/commit/da56e56), graine 9, match de 40 min, pas de 0,1 s, perception non gelée et paramètres par défaut. Les temps relatifs partent du contact.

| Séquence | Comportement observé | Sortie |
|---|---|---|
| 24:23,4 : B13 plaque A15 | B13 est à 0,34 m du point à +1,0 s. Il passe à `DEFEND / CLOSE_GAP` et s’écarte à 3,07 m à +2,1 s ; le premier soutien admissible d’A est alors à 7,45 m. | A9 recycle à +3,1 s. |
| 30:19,0 : B11 plaque A15 | B11 reprend sa couverture profonde (`COVER_BACKFIELD`). À +1,9 s, il est à 3,20 m du point tandis que le premier soutien admissible d’A est encore à 9,24 m. | A9 recycle à +3,2 s. |

Les distances du soutien sont les relevés consignés dans `bugs.md`. Le CSV montre la distance du plaqueur au **point du contact**, ses objectifs et placements, ainsi que l’événement de sortie. L’objectif relevé n’est pas à lui seul une preuve que le joueur pouvait légalement jouer le ballon.

## 2. Contrôle du grattage sur la référence récente

Commit [`1136e79`](https://github.com/sebadiaz/Rugby.-Manager/commit/1136e79), graine 3, pas de 0,1 s, match configuré sur 80 min. Deux exécutions du même début de regroupement : B7 est debout du côté de son équipe à 0,7 m du point ; sa caractéristique de grattage est fixée à 85 pour le contrôle. Dans la variante avec soutien, A1 est placé près du ballon et sa liaison est établie avant le premier pas. Ces états sont construits pour isoler le comportement, pas extraits d’un deuxième match.

| Scène | Constat moteur | Issue |
|---|---|---|
| Ballon exposé, soutiens écartés | B7 obtient le statut de gratteur à +0,2 s. | Mêlée pour ballon injouable, pas de turnover. |
| A1 déjà lié | B7 n’obtient jamais ce statut. | Mêlée pour ballon injouable, pas de turnover. |

La suite `node server/test-v4-grattage.js` passe **7/7** sur la même référence. Le geste de grattage est donc observable sur cette version. Le témoin « A1 déjà lié » décrit le **critère du moteur** : il ne prouve pas qu’un ruck s’est légalement formé avec des adversaires debout en contact. Ne pas utiliser ce résultat comme preuve de contre-ruck ou de correction des deux séquences du match.

## 3. Lire et réutiliser la trace

Le CSV est en UTF-8, séparé par des points-virgules ; les décimales sont au format point. Filtrer par `scène`, puis lire le temps relatif, la distance au point, l’objectif GOAP, le placement et les événements. Le champ `phase_interne` est une étiquette moteur, pas une décision réglementaire. Les cellules vides sur le grattage et les liaisons historiques signifient « non relevé », pas « faux ». Le champ `porteur_référence_moteur` n’établit pas à lui seul qui contrôle le ballon dans une phase statique.

**Pour valider BUG-RM-023 :** comparer deux scènes de même géométrie où un défenseur choisit, selon ce qu’il perçoit, de se lier et contribuer réellement à la poussée, ou de garder sans contribuer. Vérifier la chaîne décision → intention → acceptation → effet. Rejouer aussi les équivalents des deux plaquages historiques sur le nouveau moteur ; ne pas supposer qu’une même graine reproduit les événements au même chrono après un changement. Aucun changement de moteur ni changement d’état du bug dans ce relevé.
