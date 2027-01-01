# Rugby Manager • 1.11 • Comment défendre face à la feinte du 9 ?

## Résultat pour le moteur

Le 9 montre une passe. Il peut servir un partenaire au large ou garder le ballon au ras. Dans le prototype, un défenseur qui tient compte de la distance et du temps disponible pour couvrir le large peut éviter de se déplacer trop tôt. À 50 % de feintes, cette lecture améliore la couverture de 47,58 % à 53,98 % sur un lot indépendant. À 60 %, la même méthode recommande d’attendre dans les neuf configurations et le gain disparaît.

| Fréquence supposée des feintes | Attente | Demi-engagement | Départ franc | Choix selon la situation |
|---|---:|---:|---:|---:|
| 20 % | 37,24 % | 61,11 % | 76,13 % | 77,44 % |
| 40 % | 43,83 % | 46,37 % | 57,10 % | 61,32 % |
| 50 % | 47,12 % | 39,01 % | 47,58 % | 53,98 % |
| 60 % | 50,41 % | 31,64 % | 38,06 % | 50,41 % |

Il s’agit de la proportion de situations où la cible reste physiquement accessible dans le temps imparti. Ce n’est ni un taux de plaquages réussis ni une mesure de la fréquence réelle des feintes. Dans ce scénario, le défenseur est frais, le rayon de couverture fixé à 0,60 m et le délai supplémentaire de correction à 90 ms pour un départ franc.

## Ce qui fait basculer le choix

Sur les vraies passes, l’attente couvre 30,65 % des cibles et le départ franc 95,16 %. Sur les feintes, les valeurs sont 63,59 % et 0 %. Ce zéro dépend de la géométrie défavorable au retour dans ce modèle. Même en supprimant le retard de correction, le départ franc ne couvre que 32 feintes sur 30 000. Le modèle force un déplacement initial vers le large et exclut la possibilité de partir tôt au ras.

Le seuil théorique entre les deux stratégies fixes vaut le gain du départ franc sur les passes divisé par la somme de ce gain et de sa perte sur les feintes. Il est estimé sur le premier lot, avec la même valeur pour les deux types de couverture. Il passe de 50,7 % à 63,8 % avec la fatigue simulée. Chez un défenseur frais, en faisant varier le rayon de 0,40 à 0,80 m, le seuil passe de 59,8 % à 43,1 %. Ces valeurs ne doivent pas être codées en dur.

## Comment l’agent choisit

On compare onze engagements allant de 0 à 1 par pas de 0,1. Le premier lot de 30 000 configurations détermine le meilleur engagement pour chaque fréquence supposée de feintes. Le second lot de 30 000 configurations évalue ces décisions. Chaque configuration est rejouée avec une passe puis une feinte. Les deux résultats sont pondérés par la fréquence choisie. Les situations sont identiques entre stratégies, avec des graines 111 et 112 pour les deux lots.

La variante adaptative découpe la distance latérale de la cible large et son délai en trois intervalles de même largeur chacun. Dans adaptation.csv, la zone vaut 3 fois la classe de distance plus la classe de délai, les classes allant de 0 à 2. À 50 % de feintes, elle attend pour les zones 2 et 5, qui offrent le plus de temps pour une distance faible ou intermédiaire. Elle s’engage franchement ailleurs. À 40 %, elle choisit aussi un engagement de 20 % dans les zones 1 et 5. L’avantage sur une réponse adaptative limitée à deux choix est alors de 0,87 point. Le délai potentiel au large est supposé estimé sans erreur avant la décision. Cette hypothèse avantage la variante adaptative.

## Hypothèses et contrôles

Le déplacement est latéral, depuis le repos. Le geste précoce commence 120 à 340 ms avant la révélation du choix. La lecture prend 120 à 280 ms. La fatigue ajoute 55 ms et réduit l’accélération de 15 %. L’accélération de départ varie de 4 à 7 m/s² et la vitesse maximale de 5 à 7 m/s. Le défenseur utilise au départ une fraction de ces deux limites. Après lecture, il dispose de ses capacités entières. Lors d’une feinte, le retard supplémentaire vaut 0 ou 90 ms multiplié par l’engagement.

La cible intérieure est située à 0,7–1,8 m du point initial et doit être couverte après 0,56–0,92 s. La cible extérieure est à 1,7–3,6 m pour 0,75–1,17 s. Les tirages sont uniformes indépendants et hypothétiques. La position et la vitesse sont continues lors du freinage. Le programme calcule les deux positions extrêmes accessibles à l’échéance en tenant compte du temps de freinage et du plafonnement de la vitesse. Il n’exige aucune vitesse finale particulière. Les tests vérifient notamment l’arrêt, le retournement et les limites de vitesse. Aucun contact, soutien, déplacement longitudinal ou deuxième défenseur n’est modélisé.

## Reproduction

Compiler avec `g++ -std=c++17 -Wall -Wextra -Werror -O2 test.cpp -o test111`, puis exécuter `./test111 > essais.csv` et `python3 bilan.py`. Le code C++ se trouve dans feinte.hpp et test.cpp. Les fichiers essais.csv et zones.csv donnent les effectifs. Les scripts produisent politiques.csv et adaptation.csv. Aucun paquet Python externe requis. Le dépôt du jeu reste inchangé.
