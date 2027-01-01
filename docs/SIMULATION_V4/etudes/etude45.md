# Rugby Manager 0.45 — Quand les erreurs s’enchaînent

**Décision pour le moteur.** Laisser chaque joueur réagir au score et garder une mémoire de ses actions. Mesurer la circulation de ces réactions entre partenaires avant d’ajouter une pénalité automatique de moral après trois erreurs. Dans cette expérience, la fréquence des séries provient surtout du nombre d’échecs déjà présents.

Après un essai, avec fatigue et mémoire longue, 23 542 des 50 000 séquences contiennent au moins trois échecs consécutifs. En réordonnant les résultats au hasard à nombre de ratés identique pour chaque séquence, on en attend 46,51 %. L’excès observé est de 0,58 point sur les valeurs non arrondies. Il inclut aussi l’effet du calendrier des attaques et du retour progressif à l’équilibre.

## Lecture

Chaque ligne est un scénario de 50 000 séquences fictives appariées. Chaque phase sollicite deux défenseurs, tous deux doivent réussir leur tâche. Un échec du duo ne signifie ni essai encaissé ni plaquage raté. Les trois premières colonnes chiffrées indiquent le pourcentage de phases réussies. La dernière indique le pourcentage de séquences avec au moins une série de trois échecs ou plus sur douze phases. Par défaut, les joueurs réagissent à leurs propres actions et le capitaine se tait. Une phase ne représente pas une minute.

## Événement initial et fatigue, diffusion persistante 

| Configuration | Phases 1 à 3 | Phases 10 à 12 | Ensemble | Série de trois échecs ou plus |
|---|---:|---:|---:|---:|
| Neutre · frais | 76,09 | 76,96 | 76,67 | 10,93 |
| Essai encaissé · frais | 62,50 | 70,55 | 67,12 | 24,69 |
| Erreur locale · frais | 68,77 | 74,76 | 72,62 | 15,95 |
| Succès local · frais | 81,64 | 78,60 | 79,70 | 8,05 |
| Neutre · fatigue | 64,25 | 64,36 | 64,39 | 29,78 |
| Essai encaissé · fatigue | 51,73 | 58,46 | 55,61 | 47,08 |
| Erreur locale · fatigue | 57,48 | 62,36 | 60,67 | 36,77 |
| Succès local · fatigue | 69,48 | 65,87 | 67,22 | 25,21 |

## Après un essai, joueurs fatigués 

| Configuration | Phases 1 à 3 | Phases 10 à 12 | Ensemble | Série de trois échecs ou plus |
|---|---:|---:|---:|---:|
| Courte, individuelle | 54,16 | 63,84 | 60,63 | 36,71 |
| Courte, diffusion | 54,31 | 63,81 | 60,70 | 36,53 |
| Longue, individuelle | 51,54 | 58,54 | 55,55 | 47,26 |
| Longue, diffusion | 51,73 | 58,46 | 55,61 | 47,08 |

## Intervention du capitaine après un essai, fatigue et diffusion persistante 

| Configuration | Phases 1 à 3 | Phases 10 à 12 | Ensemble | Série de trois échecs ou plus |
|---|---:|---:|---:|---:|
| Silence | 51,73 | 58,46 | 55,61 | 47,08 |
| Trois concernés dès la phase 2 | 53,51 | 59,38 | 56,96 | 43,90 |
| Un par secteur dès la phase 2 | 52,61 | 59,15 | 56,45 | 45,12 |
| Trois concernés à la phase 6 | 51,73 | 59,17 | 56,11 | 46,10 |

## Contrôle sans retour sur les actions, joueurs fatigués 

| Configuration | Phases 1 à 3 | Phases 10 à 12 | Ensemble | Série de trois échecs ou plus |
|---|---:|---:|---:|---:|
| Neutre · individuel | 64,13 | 63,90 | 64,06 | 29,33 |
| Neutre · diffusion | 64,13 | 63,90 | 64,06 | 29,33 |
| Essai · individuel | 51,61 | 58,57 | 55,67 | 46,32 |
| Essai · diffusion | 51,79 | 58,58 | 55,74 | 46,06 |
| Erreur locale · individuel | 57,12 | 62,15 | 60,39 | 36,59 |
| Erreur locale · diffusion | 57,47 | 62,12 | 60,55 | 35,92 |
| Succès local · individuel | 69,63 | 65,30 | 66,95 | 24,76 |
| Succès local · diffusion | 69,28 | 65,19 | 66,73 | 25,12 |

## Écarts appariés en points sur les douze phases, fatigue et mémoire longue

| Comparaison | Δ réussite | Erreur type | Δ séries | Erreur type |
|---|---:|---:|---:|---:|
| Diffusion après essai | 0,06 | 0,02 | -0,18 | 0,09 |
| Diffusion après erreur locale | 0,13 | 0,02 | -0,57 | 0,11 |
| Diffusion après succès local | -0,26 | 0,02 | 0,30 | 0,09 |
| Capitaine ciblé tôt | 1,35 | 0,02 | -3,18 | 0,08 |
| Capitaine réparti tôt | 0,84 | 0,01 | -1,96 | 0,06 |
| Capitaine ciblé tard | 0,50 | 0,01 | -0,98 | 0,04 |

## Les échecs se suivent-ils plus souvent que prévu ?

| Configuration | Séries observées (%) | Phases indépendantes (%) | Ordre aléatoire (%) | Excès vs ordre aléatoire (points) | Erreur type (points) |
|---|---:|---:|---:|---:|---:|
| Neutre, frais | 10,93 | 9,81 | 10,42 | 0,51 | 0,11 |
| Essai, frais | 24,69 | 23,68 | 24,17 | 0,52 | 0,15 |
| Neutre, fatigue | 29,78 | 28,62 | 29,07 | 0,71 | 0,16 |
| Essai, fatigue, mémoire courte | 36,53 | 35,38 | 36,01 | 0,51 | 0,17 |
| Essai, fatigue, mémoire longue | 47,08 | 46,46 | 46,51 | 0,58 | 0,17 |
| Même cas, capitaine ciblé tôt | 43,90 | 43,32 | 43,70 | 0,20 | 0,17 |

## Interprétation et limites

- La persistance fait passer les séries de 36,53 à 47,08 % après le choc collectif avec fatigue et diffusion. À persistance longue identique, la diffusion entre partenaires ne fait varier ce taux que de −0,18 point. Le réseau redistribue les états par moyenne. Il ne peut à lui seul amplifier un choc uniforme. Le modèle permet de tester une convergence émotionnelle, pas une panique contagieuse avec amplification.
- L’intervention ciblée précoce évite en solde net 1 591 séquences avec série sur 50 000. Le modèle suppose que le capitaine sait qui est touché et que le message reçu aide. Le secteur touché est aussi plus exposé au départ. L’intervention tardive dispose de moins de phases pour agir. Le test ne distingue pas ces avantages d’une efficacité psychologique propre au moment choisi.
- La fatigue est fixe. Ni la minute de jeu, ni les changements de joueurs, ni le score précis ne sont simulés. Le succès local est une impulsion positive de départ. Le modèle n’impose aucune série de plaquages réussis. L’état unique simplifie fortement la distinction entre anxiété, colère et confiance.

## Protocole reproductible

Quinze défenseurs forment trois secteurs de cinq. À chaque phase, l’attaque conserve le secteur précédent avec probabilité 65 %, sinon elle tire un secteur uniforme, éventuellement le même. Elle commence dans le premier secteur avant ce tirage. Deux voisins consécutifs sur un anneau défendent. L’adversaire ne change pas sa stratégie entre variantes.

Chaque joueur reçoit une aptitude uniforme de 0,82 à 0,92 et une sensibilité de 0,7 à 1,1. L’état initial est la sensibilité multipliée par zéro, −0,90 pour trois joueurs et −0,45 pour les autres après essai, ou −0,90 ou +0,65 pour les trois seuls joueurs après un événement local. La probabilité individuelle vaut l’aptitude moins 0,07 si fatigue, plus 0,16 fois l’état, bornée entre 0,01 et 0,99.

L’état au pas suivant conserve 68 ou 92 % de sa valeur. Avec diffusion, il est préalablement mélangé à 40 % avec une moyenne de quatre partenaires (35 % pour chacun des deux voisins locaux, 15 % pour chacun des deux homologues). Le retour individuel ajoute 0,08 en cas de réussite personnelle ou soustrait 0,25 en cas d’échec. L’état reste entre −1 et 1. Le capitaine vise trois joueurs une seule fois, avant la phase 2 ou 6. Chacun a 80 % de chances de recevoir le message qui réduit de 65 % l’intensité d’un état négatif. L’intervention répartie vise le premier joueur de chaque secteur.

Le témoin indépendant utilise les taux de réussite observés à chaque phase et calcule par récurrence la probabilité d’une série en supposant les phases indépendantes. Le témoin à ordre aléatoire énumère les 4 096 suites binaires possibles, puis pondère la probabilité de série par la distribution observée du nombre d’échecs. Les erreurs types sont calculées sur les différences appariées entre séquences. Elles mesurent le bruit de simulation et ne valident pas les coefficients sur le terrain.

## Fichiers et commandes

Le CSV contient 256 réglages et 12 phases chacun. Les événements 0 à 3 correspondent au cas neutre, à l’essai, à l’erreur locale et au succès local. Réseaux 0 et 1 pour mémoire courte sans et avec diffusion, 2 et 3 pour mémoire longue avec et sans diffusion. Capitaine 0 silencieux, 1 ciblé tôt, 2 réparti tôt, 3 ciblé tard. Fatigue et retour sont binaires. Les six dernières colonnes sont renseignées à la phase 12 seulement. Les écarts comparent chaque intervention au silence et chaque réseau silencieux à son témoin individuel de même persistance. Le graphique fonctionne hors ligne avec ses données intégrées.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror dynamique45.cpp -o simulation
./simulation > grille45.csv
python3 analyse45.py
python3 tableau45.py
```

## Validation à rechercher

[Emotions and performance in rugby](https://doi.org/10.1016/j.jshs.2016.05.007) étudie 189 moments chez 22 joueurs professionnels et observe une association entre forte anxiété ou colère et moindre performance. [Fransen et coll.](https://pubmed.ncbi.nlm.nih.gov/26687878/) testent la confiance exprimée par le leader au football. [Totterdell](https://pubmed.ncbi.nlm.nih.gov/11125650/) étudie les liens entre humeurs au cricket. Ces études ne fournissent aucun coefficient directement transférable à ce scénario.

Sur des matchs réels, coder la zone attaquée, les défenseurs exposés, la charge récente, les interventions audibles et les résultats des douze occasions défensives suivantes. Associer aux images un rappel individuel assisté par vidéo pour distinguer l’émotion ressentie de l’action visible. Comparer les partenaires proches et éloignés à situation identique. Valider sur des matchs entiers laissés de côté et comparer au témoin à ordre aléatoire.
