# Rugby Manager • 0.88 — Qui avance après la prise ?

Le moteur doit garder trois informations distinctes. La vitesse indique qui avance maintenant. Le déplacement indique où se trouve la paire par rapport au point de prise. L’avancée maximale indique le terrain gagné avant un éventuel recul.

## Cas central

Le porteur et le défenseur pèsent chacun 95 kg et arrivent en sens opposés à 4,5 et 3,5 m/s. La prise est supposée tenir. Après 100 ms, le défenseur bénéficie d’une différence de poussée de 500 N. Ce scénario sert à tester le moteur. Ces forces et ces délais sont hypothétiques.

| Temps après prise | Vitesse commune (m/s) | Déplacement vers l’en-but adverse (cm) |
|---|---:|---:|
| 100 ms | +0,50 | +5,00 |
| 300 ms | −0,03 | +9,74 |
| 500 ms | −0,55 | +3,95 |
| 700 ms | −1,08 | −12,37 |

À 290 ms, le porteur atteint son avance maximale de 9,75 cm. La paire repasse par son point de départ vers 562 ms. Dans cet intervalle, une décision de soutien doit distinguer la position du porteur et le sens de son mouvement. Le point de prise ne coïncide pas nécessairement avec la ligne d’avantage.

## Deux sensibilités à 500 ms

À vitesses et poussée inchangées, avec un défenseur de 95 kg et 100 ms de délai, les porteurs de 80, 95 et 110 kg finissent respectivement à −15,00 cm, +3,95 cm et +20,12 cm. Dans ces trois cas, ils reculent à cet instant.

Avec deux joueurs de 95 kg et un avantage défensif de 500 N, retarder le début de la poussée de 0 à 100 puis 200 ms donne −7,89 cm, +3,95 cm puis +13,16 cm. Ces écarts découlent directement de la mécanique imposée. Ils ne mesurent pas l’effet d’un entraînement.

## Modèle longitudinal

Les vitesses d’entrée u et w sont les modules des vitesses axiales du porteur et du défenseur. À la fixation de la prise, l’approximation parfaitement inélastique donne v₀ = (mₚu − m𝒹w)/(mₚ + m𝒹). On néglige l’impulsion du sol pendant cet instant. Ensuite, la différence de force extérieure F agit après un délai d. À l’instant t, le déplacement vaut v₀t + F max(0,t−d)² / [2(mₚ + m𝒹)]. Le code calcule également le maximum atteint et la perte d’énergie cinétique axiale idéale. Cette dernière ne mesure pas un risque de blessure.

À rapprochement identique de 8 m/s et sans différence de poussée, les couples de vitesses 3/5, 4/4 et 5/3 m/s donnent −50, 0 et +50 cm à 500 ms pour deux masses égales. Conserver les deux vitesses dans l’interface entre approche et contact est donc nécessaire.

## Périmètre et vérification

Le fichier prises87.csv reprend les six groupes à stratégie 4, délai de 700 ms avant croisement, vitesse latérale de 1,6 m/s, rapprochement à 8 m/s, fermeture en 30 ms et seuil de 240 N·s. Les effectifs décrivent les prises admissibles. Les vitesses individuelles sont ajoutées par scénario, sans trajectoire individuelle mesurée. Le banc produit 1 800 lignes, soit 900 scénarios mécaniques répétés avec et sans feinte. La feinte modifie les effectifs en entrée et ne modifie pas directement la mécanique. Il ne faut pas sommer les effectifs répétés.

Les assertions vérifient la quantité de mouvement au choc, le bilan énergétique, l’impulsion extérieure, la symétrie par échange des joueurs et le maximum de progression. Compiler avec `g++ -std=c++17 -O3 -Wall -Wextra test88.cpp -o test88` puis lancer `./test88 > essais88.csv`.

Le modèle ne traite pas la rotation, les forces latérales après prise, la perte d’appui, la rupture de prise, la chute et l’arrivée des soutiens. Il ne suffit donc pas pour attribuer un plaquage réussi. [Hendricks et collègues](https://pubmed.ncbi.nlm.nih.gov/25177182/) ont étudié 60 plaquages et soulignent les limites des seules caractéristiques physiques pour prédire la domination. Le prototype est indépendant du dépôt du jeu.
