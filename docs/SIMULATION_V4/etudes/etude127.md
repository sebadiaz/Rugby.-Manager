# Rugby Manager • 1.27 • Après un duel, faut-il surveiller le même défenseur ?

Lorsque le duel suivant arrive dans les 15 secondes, le même plaqueur y intervient dans **56 cas sur 655 après un échec** en 2018, contre **205 sur 7 010 après un plaquage réussi**. Le rapport brut est de 2,92. Au-delà de 15 secondes, la différence change de sens. Une seule règle de « revanche » systématique serait mal fondée.

## Apprentissage en 2017, évaluation en 2018

| Délai avant le prochain duel | Premier plaquage | Prévision issue de 2017 | Retours observés en 2018 | Taux observé |
|---|---|---:|---:|---:|
| ≤ 15 s | réussi | 2,96 % | 205 / 7 010 | 2,92 % |
| ≤ 15 s | manqué | 5,84 % | 56 / 655 | 8,55 % |
| > 15 s | réussi | 7,69 % | 221 / 3 061 | 7,22 % |
| > 15 s | manqué | 9,40 % | 30 / 441 | 6,80 % |

Les taux sont estimés sur 12 816 fenêtres de 2017 avec le lissage (retours + 0,5) / (effectif + 1). Les 11 167 fenêtres de 2018 contiennent 512 retours immédiats. Chaque fenêtre a le même poids. Plus les deux scores ci-dessous sont faibles, meilleure est la prévision probabiliste.

| Variables | Perte logarithmique | Brier |
|---|---:|---:|
| Taux commun | 0,186125 | 0,043749 |
| Résultat du premier plaquage | 0,185039 | 0,043637 |
| Délai | 0,183020 | 0,043463 |
| Délai et résultat croisés | 0,181505 | 0,043348 |
| Avec distance entre les deux duels | 0,181438 | 0,043372 |

L’apport du croisement par rapport au taux commun est modeste, environ 2,48 % de réduction relative de perte logarithmique. La distance améliore à peine ce score et dégrade le Brier. L’écart observé dans le sous-groupe rapide ne suffit pas à valider une personnalité.

## Ce que le 9 sait réellement

Le temps exact jusqu’au prochain duel et sa position ne sont connus qu’après coup. Les modèles qui les utilisent décrivent des sous-groupes rétrospectifs. Transmettre ces deux valeurs à l’agent avant sa décision introduirait une fuite d’information. Pour le jeu, suivre plutôt le temps déjà écoulé, la position actuelle du plaqueur, sa remise sur les appuis et ce que le 9 peut voir. Le tableau ne calibre pas ces variables.

La source est le [tableau agrégé de la branche nº 63](https://github.com/sebadiaz/Rugby.-Manager/blob/2458f8ceb5a1e64675e201ef1d60debe5d5368fc/server/chronologies/distance_zones.csv), repris à l’identique. La [préparation](https://github.com/sebadiaz/Rugby.-Manager/blob/2458f8ceb5a1e64675e201ef1d60debe5d5368fc/server/chronologies/retour_defense.py) sélectionne des duels non chevauchants avec trois duels suivants de la même défense dans la période et un horizon de 300 secondes. Le premier de ces trois détermine le retour immédiat. La possession peut changer. Le [regroupement par distance](https://github.com/sebadiaz/Rugby.-Manager/blob/2458f8ceb5a1e64675e201ef1d60debe5d5368fc/server/chronologies/distance_defense.py) conserve les distances disponibles. Les données brutes n’ont pas été revérifiées ici. Les fenêtres peuvent partager des joueurs et des matchs. Les agrégats ne permettent pas de calculer des intervalles fiables par match.

## Peut-on contrôler le détecteur 1.25 avec les vidéos du projet ?

Dans le [fichier de repères](https://github.com/sebadiaz/Rugby.-Manager/blob/2458f8ceb5a1e64675e201ef1d60debe5d5368fc/server/chronologies/rythme_video.csv), 565 intervalles entre rucks forment 210 séries en reliant deux lignes si le match et l’horodatage du ruck commun coïncident. Deux séries atteignent douze intervalles, la plus longue en compte quatorze. Avec les horodatages stricts, il reste 394 intervalles, 173 séries et une seule série d’au moins douze. Le [filtre initial](https://github.com/sebadiaz/Rugby.-Manager/blob/2458f8ceb5a1e64675e201ef1d60debe5d5368fc/server/chronologies/rythme_video.py) écarte déjà les intervalles au-delà de 30 secondes. Ces repères ne permettent ni de rejouer douze observations suivies de huit contrôles, ni d’assimiler chaque ruck à une occasion de marquer.

Depuis [server/etudes/tempo](../../../server/etudes/tempo), lancer `python3 retours.py`. Pour l’audit facultatif, lancer `python3 audit_video.py chemin/vers/rythme_video.csv` avec le fichier lié ci-dessus. [Résultats](../../../server/etudes/tempo/retours.csv) · [Étude 128](etude128.md)
