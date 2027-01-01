# Rugby Manager 0.54 — Après un plaquage manqué

**Décision pour le moteur.** L’agent dépense de l’énergie selon son effort. Le staff révise son estimation de la fatigue après avoir vu le résultat. Appliquer en plus une pénalité automatique de fatigue pour un échec compterait deux fois le même signal dans cette version.

## Du geste observé au diagnostic

Le réseau dynamique combine deux états binaires persistants, fatigue et doute. Un joueur peut présenter les deux, l’un ou aucun. À chaque duel, le contexte et les états influencent attention, initiative, anticipation, retard et réussite. Une montée précoce peut gagner du temps ou coûter cher si la lecture est fausse. Le doute évolue en fonction du résultat et de l’expérience. La charge suivante dépend du coût de la montée, du retard et de l’économie liée à l’anticipation.

Les 16 combinaisons de pression, expérience, audace et lecture, chacune basse ou haute, ont le même poids. Chaque contexte est conditionné séparément avant la moyenne. Les chiffres proviennent d’une énumération exacte des branches du modèle, sans données de match ni estimation clinique.

| Moment | Fatigue | Doute |
|---|---:|---:|
| Probabilité initiale | 40,00 % | 24,50 % |
| État du joueur au moment du duel, réestimé après avoir vu son échec | 57,87 % | 33,92 % |
| État suivant après échec | 55,67 % | 49,43 % |
| État suivant après réussite | 34,85 % | 16,96 % |

Dans un second calcul, on impose l’échec ou la réussite en gardant identiques tous les événements antérieurs. La fatigue suivante ne change pas, car elle ne dépend pas directement du verdict. La probabilité de doute augmente de 33 points chez le débutant et 20 points chez l’expérimenté. Ces valeurs sont écrites dans les équations. L’écart observé entre branches ordinaires comprend aussi la sélection de joueurs déjà fragilisés.

## Intervention unique avant le prochain duel

Une intervention est reçue avec une probabilité de 80 %. Le capitaine atténue le doute. Un relais diminue la charge mais occasionne un coût de replacement. Un repère tactique favorise l’attention et l’anticipation. Les actions suivantes se déroulent sans nouvelle consigne. Les probabilités de réussite sur quatre duels sont des moyennes par duel.

| Politique | Réussite |
|---|---:|
| Aucune intervention | 65,35 % |
| Capitaine systématique | 67,19 % |
| Relais systématique | 68,72 % |
| Repère systématique | 65,95 % |
| Choix adapté, deux indices fiables à 80 % | 69,09 % |
| Choix avec connaissance exacte des deux états | 69,69 % |

Le staff sélectionne l’action de meilleure espérance après mise à jour bayésienne. Les deux indices sont indépendants conditionnellement aux états et ont chacun 80 % de sensibilité et de spécificité. L’information parfaite ne garantit pas la réception du message. Avec la même règle nominale confrontée à 27 combinaisons d’intensité réelle des interventions, l’adaptation dépasse la meilleure action fixe dans 24 cas. L’écart varie de −0,06 à +0,58 point. Ce contrôle n’explore pas toutes les incertitudes du modèle.

## Que coûte le relais au partenaire ?

La réussite du joueur seul encourage le staff à déléguer. On retranche donc une perte hypothétique sur une seule intervention du coéquipier, divisée par quatre pour la comparer à l’objectif moyen. Elle s’ajoute au coût de replacement déjà subi par le joueur. Les probabilités de choix sont calculées avec deux indices fiables à 80 %.

| Coût ponctuel supposé | Relais | Capitaine | Repère |
|---|---:|---:|---:|
| 0 point | 76,64 % | 23,36 % | 0 % |
| 5 points | 53,40 % | 41,62 % | 4,98 % |
| 10 points | 28,51 % | 66,51 % | 4,98 % |
| 20 points | 0 % | 85,20 % | 14,80 % |

Le relais est une délégation partielle de charge. Le second joueur n’est pas encore simulé. Le coût net est un critère de décision, pas une probabilité de succès de l’équipe. Remplacer ensuite le forfait par un second agent avec sa propre fatigue et un couloir à défendre.

## Reproduction et limites

Lancer `python3 modele54.py` dans le répertoire décompressé, avec NumPy. Les tables contiennent des proportions entre 0 et 1, sauf la première colonne de collectif54 en points. Les fichiers couvrent les 16 contextes, le contrôle causal, 54 variantes d’information et d’horizon, 27 variantes de paramètres et sept coûts de relais. Les contrôles vérifient les masses de probabilité, les bornes de valeur de l’information et les effets directs imposés.

Les coefficients sont hypothétiques et l’environnement reste fixe sur l’horizon. L’échec désigne un duel défensif manqué. Il n’y a ni collision 2D ni conséquence territoriale. On ne peut pas attribuer une valeur p empirique aux écarts calculés. Pour calibrer, mesurer séparément l’effort antérieur, le retard, le résultat, la réaction déclarée et la couverture abandonnée. Le prototype Python est indépendant du moteur C++.
