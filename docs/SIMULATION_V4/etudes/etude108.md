# Rugby Manager • 1.08 • Changer de club ou attendre une place ?

## Résultat principal

Dans les compositions étudiées, on observe 658 transitions joueur-saison après une à trois titularisations sur dix. Pour 280, aucune équipe suivante ne peut être attribuée dans la même compétition. Les 378 transitions comparables concernent 291 identifiants nominaux. On appelle régulier un joueur titulaire au moins cinq fois dans les dix premières compositions disponibles la saison suivante, tous postes confondus.

| Équipe suivante | Réguliers | Proportion | Départs moyens sur dix |
|---|---:|---:|---:|
| Autre équipe | 17 / 37 | 45,9 % | 4,51 |
| Même équipe | 137 / 341 | 40,2 % | 4,11 |

L’écart brut est de +5,8 points. L’intervalle à 95 % par 10 000 rééchantillonnages des identifiants va de −11,0 à +22,3 points. Le test exact bilatéral de Fisher donne p = 0,598 en traitant les transitions comme indépendantes, approximation fragile. En Super Rugby, l’écart change de signe selon la saison. Pour 2023 vers 2024, les résultats sont 2 sur 10 contre 41 sur 90. Pour 2024 vers 2025, ils sont 5 sur 8 contre 20 sur 64.

En comparant à compétition, saison et nombre de départs initial identiques puis en pondérant selon la répartition des 37 changements, l’écart atteint +7,1 points. Ajouter la famille de postes le porte à +16,2 points, mais ces groupes deviennent très petits. Cette instabilité et la sélection des joueurs retrouvés interdisent de conclure à un effet propre du changement de club. Les données ne distinguent pas mutation, prêt ou changement de statut.

## Concurrence dans l’équipe de destination

On prend le numéro le plus fréquent du joueur dans ses dix premières compositions d’équipe, à égalité le premier rencontré. On recherche dans l’équipe de destination, pendant cette même saison initiale, le nombre maximal de titularisations d’un autre joueur à ce numéro. Six départs sur dix définissent un titulaire établi.

Parmi les joueurs qui changent d’équipe, 12 sur 27 deviennent réguliers en présence de ce titulaire historique, contre 5 sur 10 sans lui. Le résultat varie selon le seuil retenu. À huit départs, les deux taux sont de 46,2 % et 45,8 %. Le bilan passé du concurrent renseigne peu sur la place réellement accessible.

### Contrôle rétrospectif

Parmi les 242 transitions avec titulaire établi, on vérifie après coup si cet ancien titulaire débute au moins une fois à un poste quelconque dans la même équipe sur les dix compositions suivantes de la nouvelle saison.

| Ancien titulaire | Joueurs restés | Joueurs arrivés | Ensemble |
|---|---:|---:|---:|
| Aucune titularisation retrouvée | 26 / 48 | 5 / 10 | 31 / 58 (53,4 %) |
| Au moins une retrouvée | 60 / 167 | 7 / 17 | 67 / 184 (36,4 %) |

L’écart de 17,0 points a un intervalle descriptif de +1,0 à +33,5 points par rééchantillonnage des identifiants des candidats. L’essentiel des observations concerne les joueurs qui restent. Plusieurs joueurs peuvent partager le même concurrent et les dix places à un numéro sont limitées. Ces choix simultanés peuvent à eux seuls créer une association. Les seuils ont été explorés et aucune correction de multiplicité n’est appliquée.

**Cette information est future au moment du recrutement.** Le moteur ne doit pas l’utiliser comme un renseignement connu. Une absence du XV peut aussi refléter une blessure, une place sur le banc, une variante de nom ou une sortie de la compétition.

## Test proposé pour le moteur

Comparer le même jeune dans deux effectifs, à potentiel, entraînement et entraîneur identiques. Dans chaque effectif, faire varier la disponibilité du titulaire et le nombre de doublures. Enregistrer séparément les places prévues avant la saison, les minutes effectivement jouées et la progression à un exercice technique identique. Un joueur peut changer de statut sans avoir acquis de nouvelle compétence. Aucun bonus automatique de progression lié à une mutation.

## Données et reproduction

Extraits locaux du dépôt [Rugby-Data](https://github.com/transientlunatic/Rugby-Data), Super Rugby Pacific 2022 à 2025 et NPC néo-zélandais 2024 à 2025. Les saisons NPC antérieures et le Super Rugby 2026 sont exclus pour couverture inégale. Pour chaque compétition et saison, le rapprochement utilise les noms complets normalisés, sans accents ni ponctuation. Un identifiant avec plusieurs équipes dans la même compétition et saison est écarté pour cette saison. Les homonymes et les changements de graphie restent possibles. Le statut de retour se fonde sur tous les XV présents dans l’extrait, les volumes sont limités aux dix premiers. L’équipe des Rebels de 2024 est exclue de la comparaison principale car absente en 2025 dans les fichiers. Deux transitions retrouvées à faible volume y sont ainsi exclues.

Les 280 transitions sans équipe suivante identifiée représentent 42,6 % des 658 cas. Elles restent sans résultat dans transitions.csv. La population comprend tous les âges. Les compositions ne permettent pas d’établir une révélation tardive, l’influence d’un entraîneur, la motivation ou la progression technique.

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 analyse.py` dans le dossier décompressé. Le fichier xv.csv contient les compositions pseudonymisées. Les résultats se trouvent dans transitions.csv, concurrence.csv, suivi.csv et la sortie de référence sortie.txt. Le script extraction.py documente la préparation initiale depuis les extraits .mini non inclus et leurs références sources.json. Il est inutile pour reproduire les calculs à partir de xv.csv.
