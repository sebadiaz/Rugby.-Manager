# 41 — Le 9 adapte-t-il son choix à la situation ?

En fin de match, le 9 botte plus souvent directement après un ruck gagné quand son équipe mène. Une partie de cette différence persiste après prise en compte du terrain et des acteurs. Aucun des quatre effets individuels testés ne permet de classer solidement les joueurs selon leur faculté d’adaptation.

## Pied direct en deuxième saison

| Moment | Situation du 9 | Pieds / sorties | Observé | Prévu sans score |
|---|---|---:|---:|---:|
| Avant la dernière vingtaine | Devant | 421 / 3 408 | 12,35 % | 12,27 % |
| Avant la dernière vingtaine | Derrière | 293 / 3 780 | 7,75 % | 8,25 % |
| Dès la 60e minute en seconde période | Devant | 131 / 1 280 | 10,23 % | 9,59 % |
| Dès la 60e minute en seconde période | Derrière | 81 / 1 732 | 4,68 % | 6,53 % |

En fin de match, l’écart brut de 5,56 points se décompose en 3,06 points prévus par le modèle de base et **2,50 points résiduels**. Intervalle à 95 % par match [0,57 à 4,36] et par joueur [0,85 à 4,21]. La plus grande partie du résidu vient des équipes menées qui bottent moins que prévu. Avant cette fenêtre, le résidu vaut +0,58 point [−0,72 à +1,87] par match. Ces intervalles séparés ne testent pas directement la différence entre périodes. Les égalités figurent dans les [comptages](../../server/chronologies/decisions_neuf_situations.csv).

Pour une simulation, comparer des sorties de ruck similaires en variant le score. Mesurer la fréquence du pied du 9 séparément de celle du pied après passe au 10. Les positions des poursuivants, la pression et les annonces restent inconnues. L’écart résiduel ne doit pas être ajouté mécaniquement aux probabilités des agents.

## Stabilité des réactions individuelles

Régression logistique à trois issues, passe, course ou pied. Entraînement sur 17 412 sorties en 2017–18, test sur 12 299 sorties de 31 demis déjà observés, dans 112 matchs de 2018–19. Le modèle de base utilise terrain, largeur, rang de phase, chronomètre, période, poste du porteur et volume de passes de la phase entrante, domicile, club et joueur. Son Brier vaut 0,149888. Les effets communs ajoutent marge bornée à ±21, fin de match, interactions de la marge avec la fin et les 22 défensifs, adversaire et dernière passe du 9. Brier de 0,150591 puis 0,151511 avec réactions propres au club.

| Interaction ajoutée au modèle avec réactions du club | Réduction relative de l’erreur de Brier |
|---|---:|
| Joueur × marge | +0,118 % |
| Joueur × fin de match | +0,065 % |
| Joueur × adversaire | −0,128 % |
| Joueur × dernière passe | −0,146 % |
| Les quatre ensemble | −0,083 % |

Tous les intervalles par match de ces cinq comparaisons incluent zéro. La dernière passe antérieure dans la période, hors passe après contact, est codée complète 11 440 fois et incomplète 219 fois. Elle est absente 443 fois ou d’un autre type 197 fois. Une passe incomplète ne suffit pas à attribuer la faute au passeur. Le faible effectif et la régularisation choisie limitent la détection. Les intervalles utilisent 10 000 rééchantillonnages à modèle fixe, sans correction multiple. [Scores et intervalles](../../server/chronologies/decisions_neuf.csv)

## Contrôle du score

Le champ brut score_advantage diffère de la marge du camp en possession sur 15 063 des 31 617 sorties admissibles des deux saisons, avant sélection des joueurs revus. Même en inversant son signe pour les visiteurs, 3 591 écarts subsistent. Les analyses antérieures qui utilisent directement ce champ doivent être réévaluées avant toute interprétation du sens de la marge.

Ce chapitre cumule les essais (5, ou 7 pour le code 209), transformations réussies (2), pénalités et drops réussis (3) déjà inscrits dans le flux et strictement antérieurs au ruck selon la période et le chronomètre. On soustrait les points adverses à ceux du camp au ruck. Les deux totaux finaux concordent sur 240 matchs sur 242. Les deux autres sont exclus. Cette vérification ne garantit pas chaque horodatage intermédiaire.

[Calcul](../../server/chronologies/decisions_neuf.py) · [Tests](../../server/chronologies/test_decisions_neuf.py)

```sh
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python3 server/chronologies/decisions_neuf.py dossier_XML resultats
(cd server/chronologies && python3 -B -m unittest discover)
```

[Suite — Le 9 change-t-il de relais après une phase sans gain ?](42_REVISION_RELAIS.md)
