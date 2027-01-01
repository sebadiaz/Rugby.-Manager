# Rugby Manager 0.68 — Le potentiel que le recruteur ne voit pas

## Décision de conception

Pour le premier moteur de carrière, conserver un plafond individuel par domaine et une vitesse d'apprentissage propre à chaque domaine. Faire agir le staff sur la vitesse en premier lieu. Afficher au recruteur une estimation du niveau futur au poste avec une fourchette d'incertitude. La mobilité durable des plafonds reste une option expérimentale.

## Quatre architectures comparables

Le test croise deux questions. Les trois compétences partagent-elles le même plafond ? Un passage chez un entraîneur spécialisé peut-il le relever ? Les deux graines de 6 000 joueurs donnent 12 000 profils, chacun rejoué avec quatre architectures et deux parcours de formation, soit 96 000 trajectoires de 16 à 30 ans. Les huit trajectoires d'un joueur partagent son niveau initial, sa vitesse d'apprentissage et sa réceptivité.

Dans le parcours témoin, le staff reste identique. Dans l'autre, un spécialiste intervient du 19e au 22e anniversaire puis le staff habituel reprend. Écarts moyens de note tactique sur 100 pour le même joueur avec et sans spécialiste.

| Plafond | À 22 ans | À 26 ans | À 30 ans | Gain physique à 30 ans |
|---|---:|---:|---:|---:|
| Unique fixe | 2,81 | 1,22 | 0,57 | 0 |
| Unique évolutif | 3,54 | 2,38 | 1,91 | 1,30 |
| Distincts fixes | 2,81 | 1,22 | 0,57 | 0 |
| Distincts évolutifs | 5,01 | 4,69 | 4,58 | 0 |

Avec le plafond unique évolutif, le gain technique à 30 ans atteint aussi 1,30. Ce transfert est imposé par la structure. Sans stage, à 30 ans, 41,70 % des joueurs ont un écart d'au moins dix points entre leur meilleure et leur moins bonne compétence avec des plafonds distincts, contre 0,067 % avec un plafond unique. Les écarts initiaux de plafonds sont choisis dans le générateur. Ce test montre ce que chaque architecture permet de représenter.

## Ce que le recruteur peut estimer

Le rôle fictif donne 15 % au physique, 25 % à la technique et 60 % à la tactique. Les estimations suivantes portent sur les plafonds distincts fixes, hors stage, avec un bruit de mesure indépendant d'écart type trois points. Le recruteur dispose d'une évaluation annuelle depuis 16 ans. Une régression Ridge sur les historiques prédit séparément le plafond pondéré, la vitesse d'apprentissage pondérée et le niveau au poste à 26 ans. Pour chaque objectif, on compare les 10 % les mieux classés avec les 10 % effectivement en tête. Un choix au hasard retrouverait en moyenne 10 % du groupe.

| Âge | Plafond | Vitesse | Niveau à 26 ans | Dernière note seule pour le niveau à 26 ans | Erreur absolue moyenne à 26 ans |
|---|---:|---:|---:|---:|---:|
| 18 | 31,00 % | 35,00 % | 54,25 % | 48,50 % | 2,79 |
| 20 | 39,25 % | 36,75 % | 69,50 % | 63,75 % | 1,91 |
| 22 | 43,25 % | 37,00 % | 77,75 % | 69,50 % | 1,40 |

À 18 ans, en abaissant le bruit à un point, le rappel du futur groupe de tête atteint 72,50 %. Il tombe à 40,00 % avec cinq points. L'évaluation du recruteur est donc un paramètre de jeu à tester séparément du développement du joueur.

## Incertitude sur le niveau à 26 ans

Un second ajustement utilise 3 000 joueurs pour entraîner, 1 000 pour calibrer les écarts absolus et 2 000 pour tester, par graine. Le 901e écart ordonné de calibration définit la demi-largeur pour une couverture visée de 90 %. Les moyennes des deux graines sont les suivantes.

| Âge de l'observation | Demi-largeur sur 100 | Couverture observée |
|---|---:|---:|
| 18 | 5,40 | 88,28 % |
| 20 | 3,93 | 91,18 % |
| 22 | 2,92 | 90,63 % |

Exemple fictif pour l'interface à 18 ans avec une prévision centrale de 76. Afficher « Niveau estimé à 26 ans entre 71 et 81 pour ce rôle ». Cette couverture est collective et dépend de la population simulée. Elle ne constitue pas une garantie individuelle.

## Hypothèses et reproduction

Chaque année, la compétence augmente d'une fraction de la distance restante au plafond. La fraction initiale est uniforme entre 0,10 et 0,30 par domaine. Les compétences initiales vont de 36 à 52. Le plafond commun va de 70 à 87. Les plafonds distincts lui ajoutent trois écarts uniformes entre −9 et +9, centrés par joueur pour préserver la moyenne. La réceptivité varie de 0,5 à 1,5. Le spécialiste multiplie la vitesse tactique par 1 + 0,5 × réceptivité. Dans les modèles évolutifs, il ajoute chaque année 1,5 × réceptivité au plafond tactique seul ou 0,5 × réceptivité à chacun des trois plafonds communs. Les gains sont plafonnés à 100. Le budget de hausse est donc identique avant écrêtage.

La prévision principale utilise 4 000 joueurs pour entraîner et 2 000 pour tester par graine. Les mesures sont standardisées et la pénalisation Ridge est fixée à 10. Les modèles fixes et évolutifs produisent les mêmes données hors stage. Leur comparaison prédictive ne permet donc pas de décider si un plafond réel évolue.

Le script vérifie la moyenne des plafonds initiaux, l'identité des deux parcours avant intervention et les limites de progression. Exécuter `python3 potentiel68.py` avec NumPy, pandas et scikit-learn dans le répertoire extrait. Les quatre CSV sont recréés.

Ces résultats sont synthétiques. Le modèle ne simule ni blessures, ni déclin physique, ni effets du temps de jeu. Aucun coefficient n'est estimé sur des rugbymen réels. Le moteur principal reste inchangé.
