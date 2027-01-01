# Rugby Manager 0.72 — Recul et équilibre du porteur

## Décision pour le moteur

Sur chaque contact, enregistrer séparément les mètres gagnés et la marge de stabilité. Si cette marge devient négative, laisser l’agent tenter un pas. Si ce pas ne suffit pas, ouvrir une nouvelle décision de soutien ou de récupération. Ne pas déclencher automatiquement une chute.

## Ce que montre le banc d’essai

Les 22 569 contacts du numéro 8 de référence de la version 0.71 sont rejoués sous 216 combinaisons. Les contacts proviennent de scènes répétées sous quatre variantes de course. On conserve les vitesses d’approche pour isoler l’équilibre du porteur. Les pourcentages sont des sorties de modèle, sans étalonnage sur des chutes réelles.

Pour un porteur de 100 kg, une hauteur effective de 1,05 m, une marge initiale de 15 cm, une extension de 20 cm après 250 ms et une fraction résiduelle de 20 %, les trois états sont exclusifs.

| État | Contacts | Part |
|---|---:|---:|
| Appui initial suffisant | 15 852 | 70,24 % |
| Un pas suffit dans le modèle | 6 492 | 28,76 % |
| Un pas insuffisant | 225 | 1,00 % |

Sur les 6 717 contacts exigeant un pas, 6 695 ne présentent pas de recul supérieur à 10 cm selon le critère 0.71. Le recul est évalué après 0,40 s avec une résultante de 300 N en faveur du défenseur. Les deux calculs sont distincts et ne s’influencent pas encore.

## Ce qui fait basculer le classement

Dans le scénario de perturbation forte (30 %), à 250 ms et 20 cm de pas, voici la proportion de situations récupérables en zéro ou un pas.

| Masse | Hauteur effective | Marge initiale | Récupérable |
|---|---:|---:|---:|
| 90 kg | 1,05 m | 15 cm | 72,24 % |
| 110 kg | 1,05 m | 15 cm | 80,17 % |
| 90 kg | 0,85 m | 15 cm | 78,05 % |
| 90 kg | 1,05 m | 25 cm | 95,76 % |
| 90 kg | 0,85 m | 25 cm | 98,38 % |
| 110 kg | 0,85 m | 25 cm | 99,88 % |

Dans cette comparaison, abaisser le centre de masse du porteur léger seul ne comble pas l’écart. Agrandir sa marge de 10 cm le comble. La marge désigne la distance utilisable dans le sens de la perturbation, pas l’écartement latéral des pieds.

Pour le porteur de 110 kg à 1,05 m et 15 cm de marge, retarder le pas de 150 à 350 ms réduit la part récupérable de 89,51 à 71,74 %. Avec un pas de 35 cm au lieu de 20 cm, elle atteint 87,63 % même à 350 ms.

## Mécanique et sensibilité

Le modèle s’inspire du [centre de masse extrapolé de Hof et coll.](https://pubmed.ncbi.nlm.nih.gov/15519333/). L’article étudie la stabilité à partir d’un pendule inversé. Son application à une perturbation de course au rugby est une hypothèse de jeu.

Le défenseur pèse 100 kg. La variation de vitesse du porteur dans l’axe est la différence absolue entre sa vitesse avant contact et la vitesse commune pondérée par les masses. Seule une fraction f de cette variation est traitée comme perturbation résiduelle. Avec ω = √(9,81/h), la correction initiale requise vaut x = f × |Δv| / ω. Pour une marge b, le déficit après un délai t vaut max(0, x − b) × exp(ωt). Un pas est jugé suffisant si son extension couvre ce déficit. Le calcul suppose une réaction d’appui au bord de la base dès le début du déficit.

La fraction f domine les résultats. Pour le profil de 100 kg du premier tableau, 0, 225 puis 5 298 contacts dépassent la portée d’un pas à 10, 20 puis 30 %. Il serait prématuré d’utiliser ces taux comme probabilités de chute.

Un second calcul statique compare le moment du poids m × g × b au moment d’une force horizontale F × z. À hauteur de force z = 0,85 m, le seuil théorique vaut 260 N pour 90 kg avec 25 cm de marge, contre 190 N pour 110 kg avec 15 cm. Ce contrôle illustre le rôle du bras de levier. Il ne valide pas les fréquences dynamiques. Il exclut glissement, rotation active du tronc et déplacement du pied.

## Reproduction

Le fichier contacts72.csv contient les contacts simulés. Exécuter `python3 modele72.py` avec NumPy et pandas pour recréer les trois tableaux. Pour régénérer aussi les trajectoires initiales depuis le dossier extrait, exécuter

```sh
g++ -std=c++17 -Wall -Wextra -Werror -O3 contact71.cpp -o sim
./sim > phases71.csv
python3 equilibre72.py
python3 modele72.py
```

Le prototype reste autonome. Il ne simule ni deux appuis articulés en trois dimensions ni les efforts d’un second défenseur. La prochaine mesure utile serait le temps entre contact et pose du pied suivant, avec le déplacement de ce pied et l’issue du duel.
