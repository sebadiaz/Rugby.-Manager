# Rugby Manager • 1.02 • Sortie du XV et promesse de retour

## Données de sélection

Les extraits locaux de [Rugby-Data](https://github.com/transientlunatic/Rugby-Data) fournissent 751 fenêtres équipe-match de quatre XV consécutifs renseignés, soit 11 265 observations joueur-match. Les données exploitables couvrent le NPC néo-zélandais de 2021 à 2025 et le Super Rugby Pacific de 2022 à 2025. Les extraits sont incomplets. Aucune fenêtre de 2026 ne passe les contrôles.

Pour chaque titulaire au match M, on regarde s’il était aussi titulaire à M−2 et M−1, tous postes confondus. Une sortie signifie que son nom manque dans le XV à M+1. Un retour signifie qu’il figure de nouveau dans le XV à M+2. Les séries se limitent à une équipe et une saison. Pour les joueurs de la première ligne du tableau, 384 changements de numéro à M+1 sont correctement distingués des sorties.

| Historique à M | Sortie à M+1 | Retour à M+2 parmi les sorties suivies |
|---|---:|---:|
| Trois titularisations consécutives ou plus | 1 401 / 5 570 (25,2 %) | 674 / 1 217 (55,4 %) |
| Titulaire à M mais absent d’au moins un des deux XV précédents | 2 235 / 5 695 (39,2 %) | 595 / 1 930 (30,8 %) |

L’écart de retour atteint 24,6 points. L’intervalle descriptif à 95 % obtenu par 10 000 rééchantillonnages des 26 couples compétition-équipe va de 21,5 à 27,9 points. La dépendance entre adversaires reste possible. L’écart de sortie est de −14,1 points (−15,7 à −12,4). Taux de retour après série longue, 54,5 % en NPC et 56,0 % en Super Rugby Pacific. Les fins de saison et feuilles manquantes excluent 184 et 305 sorties du calcul de retour selon le groupe.

Les noms sont rapprochés après normalisation dans une même équipe. Les homonymes, variantes orthographiques et matchs absents des extraits peuvent fausser les séquences. Ni présence sur le banc, ni blessure, ni mérite, ni favoritisme, ni annonce du coach ne sont identifiés. Le statut antérieur peut refléter le niveau du joueur ou son rôle. L’écart observé ne démontre aucun effet psychologique.

## Expérience de simulation

On rejoue les 1 217 mêmes sorties suivies après série longue, sous trois communications fictives. On suppose que le motif de sélection ne change pas. L’indice de frustration initial vaut 1 pour le silence, 0,60 pour une explication sans garantie et 0,25 pour une promesse de retour. À M+2, on garde 60 % de cet indice, on ajoute 1 si le joueur ne revient pas et encore 1 pour une promesse déçue. L’indice est arbitraire et sans plafond.

| Communication | Retour | Pas de retour | Moyenne |
|---|---:|---:|---:|
| Silence | 0,60 | 1,60 | 1,046 |
| Explication | 0,36 | 1,36 | 0,806 |
| Promesse | 0,15 | 2,15 | 1,042 |

Dans ces hypothèses, une promesse est préférable à une explication si sa probabilité de réalisation dépasse 79 %. En gardant la fréquence observée de 55,4 %, le classement bascule lorsque le surcoût d’une promesse déçue dépasse 0,471 unité. Ce résultat dépend entièrement de la pénalité choisie. Une promesse réelle peut aussi modifier la décision du coach. Le fichier scenarios.csv explore trois mémoires et cinq surcoûts.

## Traduction dans le moteur

Le joueur conserve une attente de titularisation, un engagement éventuel du staff avec échéance et une confiance dans la parole du coach. À l’annonce du XV, distinguer la déception sportive, le respect de l’engagement et l’équité perçue. Si le coach promet seulement de réexaminer le poste, juger la tenue de l’entretien. Une blessure connue peut rendre une promesse conditionnelle inapplicable. Pour étudier le favoritisme, il manque les joueurs disponibles, leurs performances comparables et les critères de choix annoncés avant la sélection.

## Reproduction

Lancer `python3 analyse.py` dans le dossier décompressé avec NumPy et pandas. transitions.csv contient les observations dérivées sans les noms. Les variables serie, sortie, deplacement et suivi indiquent respectivement la présence dans les trois XV, la sortie, le changement de numéro en restant titulaire et la disponibilité du cinquième XV. Filtrer sortie et suivi à 1 avant de calculer le retour. Le script observations.py documente l’extraction initiale. Il requiert les dix extraits locaux .mini non inclus dans le dossier parent. sources.json répertorie les références des fichiers sources. L’analyse des transitions se reproduit sans ces extraits.
