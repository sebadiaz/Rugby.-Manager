# Rugby Manager 0.55 — Le 8 doit-il suivre l’appel du 7 ?

**Décision proposée pour le moteur individuel.** Le 7 signale qu’il aide le 9. Le 8 utilise ce signal pour réévaluer son placement. Il conserve la responsabilité de son couloir si le 12 est trop large. Le 15 lit ensuite le déplacement réel du porteur. Aucun agent central ne distribue les rôles.

## Résultat

Part des attaques qui atteignent 10 m derrière la ligne défensive initiale. Un faible taux favorise la défense. Le 7 applique la même règle d’aide conditionnelle dans les trois colonnes. Chaque cellule repose sur 20 000 essais appariés par série.

| Décalage initial du 12 | 8 à la vue | 8 avec appel | 8 avec appel et contrôle du 12 | Même contrôle, seconde série |
|---|---:|---:|---:|---:|
| 0 m | 7,135 % | 6,135 % | 6,155 % | 6,365 % |
| +1 m | 6,645 % | 6,185 % | 6,350 % | 6,320 % |
| +2 m | 6,370 % | 6,825 % | 6,355 % | 6,260 % |
| +3 m | 6,915 % | 8,980 % | 6,575 % | 6,470 % |
| +4 m | 10,330 % | 14,695 % | 8,920 % | 9,000 % |
| +5 m | 17,710 % | 23,065 % | 14,710 % | 14,675 % |

À +5 m, le contrôle réduit le total de 4 613 à 2 942 franchissements. À largeur standard il en ajoute 4. Dans la seconde série, l’appel seul passe de 6,350 % à largeur standard à 22,885 % à +5 m, contre 7,300 % et 17,455 % à la vue. L’effet change de signe entre +1 et +2 m dans les deux séries. L’emplacement précis de cette inversion dépend de la géométrie simulée.

Le contrôle a été conçu après observation de la première série. La seconde change les tirages, en conservant toutes les hypothèses. Elle teste la répétabilité interne. Aucune de ces fréquences ne mesure des matchs réels.

## Ce qui produit le résultat

Le 9 commence avec un état de fatigue et de doute tiré du modèle 0.54 après un échec. Le 7 évalue son retard. Un appel perçu (probabilité fixée à 78 % en cas d’aide avec communication) autorise un départ du 8 dès 0,21 s. À la vue, il attend entre 0,50 et 0,75 s avant de pouvoir détecter le mouvement. Le 12 peut rentrer dès 0,50 s. Le 10 choisit à 0,85 s. Partir tôt peut fermer l’intervalle intérieur ou offrir l’extérieur.

Le 12 démarre entre x = 6,9 et 8,7 m, plus le décalage testé. En mode 7, le 8 bloque sa glissade anticipée si la coordonnée latérale perçue du 12 atteint 9,5 m, avec une erreur uniforme de ±1 m en référence. Ce seuil est un choix expérimental dans ce repère local. À +5 m le filtre ferme toujours cette option, d’où le même résultat qu’en mode 4. À largeur standard, l’aide systématique avec appel obtient 3,875 %, mieux que le contrôle conditionnel. Il reste à mesurer le coût physique sur plusieurs phases.

Le 15 compte également. À +5 m avec appel simple, supprimer sa couverture active augmente le taux de 23,065 % à 36,995 %. Le test autorise encore un arrêt par contact.

## Interpréter les fichiers

Le ralenti illustre la scène 291, choisie parce que le 8 arrête le 12 dans le troisième scénario. Les terrains montrent les modes 0, 4 et 3 à largeur standard. Cette scène illustre le mécanisme de relais intérieur uniquement.

| Mode | Comportement |
|---|---|
| 0 | Le 7 garde sa place, lecture visuelle du 8 |
| 1 | Le 7 aide toujours, lecture visuelle |
| 2 | Aide conditionnelle, lecture visuelle |
| 3 | Aide conditionnelle avec appel |
| 4 | Comme 3, sans glissade anticipée du 8 |
| 5 | Comme 3, sans couverture active du 15 |
| 6 | Aide systématique avec appel |
| 7 | Comme 3, avec contrôle du 12 par le 8 |

Chaque CSV contient 264 lignes. Le groupe 0 réunit tous les essais. Les groupes 1 et 2 le décomposent selon que le 9 est frais ou fatigué. Ne pas additionner ces trois groupes. Diviser les compteurs par n pour les fréquences. course8 cumule les distances en mètres. sauves et perdus comparent le franchissement à 10 m au mode 0, scène par scène. Les arrêts sont ventilés par numéro. La référence utilise vue = 1, rayon = 1 m et dt = 0,05 s. Les variantes de perception, rayon et pas de temps sont testées à largeur standard uniquement.

## Reproduction

Avec Python 3, NumPy, pandas et g++ depuis le répertoire extrait, exécuter les commandes suivantes. Le premier programme C++ régénère également trace.js. Le lecteur HTML contient déjà les trajectoires d’origine.

```sh
python3 depart.py
g++ -O3 -std=c++17 -Wall -Wextra -Werror agents55.cpp -o simulation
./simulation > grille55.csv
python3 bilan55.py
cd test
cp ../prior.txt .
g++ -O3 -std=c++17 verification.cpp -o verification
./verification > verification.csv
```

Deux séries de 20 000 scènes, chacune rejouée sous 11 configurations et 8 stratégies, soit 3 520 000 évaluations dépendantes. Les graines de scène et de perception passent de 55 et 551 à 155 et 1551. Les simulations vérifient la conservation des issues et les différences avec le mode 0.

## Limites et prochain test

Prototype autonome à six joueurs, sans intégration au jeu. Les déplacements sont accélérés en 2D. Le contact est probabiliste, la passe simplifiée, sans interception, en-avant, collision entre joueurs ni ruck. La fatigue ne s’accumule pas sur plusieurs phases. Les paramètres psychologiques sont hypothétiques. On ne peut pas attribuer cet effet à l’entraîneur ou à la personnalité.

Pour supprimer la dépendance au repère, remplacer le seuil fixe par la différence entre le temps de retour du 8 après glissade et le temps d’arrivée du 12 dans son couloir. Vérifier en miroir à gauche et à droite, avec plusieurs profondeurs du 12 et avec le 15 déjà occupé. Pour mesurer l’apprentissage, comparer ensuite la même situation avant entraînement, juste après et à distance, en retirant l’appel sur une partie des essais.
