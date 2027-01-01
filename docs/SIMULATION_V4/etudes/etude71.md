# Rugby Manager 0.71 — Atteindre, contenir et faire reculer

## Décision de conception

Évaluer séparément la fréquence des contacts du 8, les mètres concédés sur contact tenu et les franchissements collectifs. Dans les scènes de couverture, conserver la mobilité du 8 change davantage le résultat collectif que dix kilos supplémentaires à mobilité identique.

## Résultats du scénario central

Le porteur pèse 100 kg. Une fois la prise assurée, la résultante horizontale imposée favorise la défense de 300 N pendant 0,40 s. Le recul signifie plus de 10 cm en arrière du point de contact. Le franchissement désigne 10 m gagnés depuis la ligne défensive initiale. Il peut se produire avant la fin d'un contact tenu.

| Profil du 8 | Contact par attaque | Gain moyen si tenu | Recul si tenu | Franchissement collectif |
|---|---:|---:|---:|---:|
| 0 · 100 kg, 900 N | 14,11 % | 1,279 m | 0,098 % | 6,036 % |
| 1 · 110 kg, 900 N | 12,63 % | 1,206 m | 0,287 % | 6,379 % |
| 2 · 110 kg, 945 N | 13,37 % | 1,231 m | 0,266 % | 6,202 % |
| 3 · 110 kg, 990 N | 14,11 % | 1,257 m | 0,248 % | 6,038 % |

Les forces indiquées dans la première colonne pilotent la course. Elles sont distinctes de la résultante imposée après contact. Les profils 0 et 3 ont exactement les mêmes trajectoires avant le contact, ce que vérifie le script. Les 10 kg supplémentaires réduisent alors le gain moyen du porteur de 2,1 cm. La différence de 7,3 cm entre 0 et 1 inclut un changement des occasions de plaquer.

Les 27 combinaisons de masses du porteur (90, 100, 110 kg), d'avantages de poussée (0, 300, 600 N) et de durées (0,25, 0,40, 0,60 s) donnent entre 0,333 et 0,351 point de franchissements supplémentaires pour le profil 1 face au 0. Entre 3 et 0, l'écart absolu ne dépasse pas 0,0043 point. Ces plages représentent un test de sensibilité.

## Pourquoi si peu de reculs ?

Pour le profil 0, 241 des 22 569 contacts simulés présentent des vecteurs de vitesse opposés à 60 degrés près. Les 10 410 contacts transversaux et 11 918 contacts avec des vitesses proches en direction dominent. Les gains moyens correspondants sont 0,55 m, 0,94 m et 1,59 m. Cette classification mesure les directions de course, pas la posture des joueurs. Le 8 couvre un espace latéral et la géométrie des départs favorise la poursuite.

## Banc de contact isolé

Les deux joueurs ont une vitesse de 5 m/s, le porteur de 100 kg avance dans l'axe. L'angle du défenseur est compté depuis la course directement opposée. Dans ce test de contact déjà établi, le signe négatif signifie un recul.

| Angle | Défenseur 100 kg | Défenseur 110 kg |
|---|---:|---:|
| 0° | −0,120 m | −0,210 m |
| 30° | +0,014 m | −0,069 m |
| 60° | +0,380 m | +0,314 m |
| 90° | +0,880 m | +0,838 m |

À 0°, le défenseur de 110 kg obtient −0,095 m sans avantage de poussée et +0,019 m si le porteur bénéficie de 300 N. La poussée peut inverser le signe du déplacement. Le banc isole la mécanique, sans simuler l'accès au contact.

## Calcul et limites

Sur la composante longitudinale, une prise tenue impose une vitesse commune initiale v = (m8 × v8 + mp × vp) / (m8 + mp). Le déplacement à t vaut v × t − F × t² / (2 × (m8 + mp)). La trajectoire maximale jusqu'à la fin du contact sert à vérifier le passage des 10 m. Le modèle suppose une collision parfaitement inélastique sur cet axe. Il ignore les rotations, la hauteur du centre de gravité, la posture, les appuis individuels, le soutien et la libération du ballon. La résultante est un paramètre de scénario. Le calcul ne reproduit pas une mise au sol réelle.

Les deux graines de 20 000 scènes de la version 0.71 sont rejouées avec quatre profils et quatre intentions du 12, soit 640 000 configurations dépendantes. La probabilité de tenir le contact reste fixée à 85 %. En cas d'échec, la simulation poursuit l'action comme en 0.70. Les autres défenseurs conservent leurs arrêts instantanés. Aucune valeur n'est calibrée pour prédire un duel réel.

[Hendricks, Karpul et Lambert, 2014](https://pubmed.ncbi.nlm.nih.gov/25177182/) ont analysé 60 plaquages à partir des vitesses précontact, des masses et des résultats des duels. Leur critère de domination diffère de notre seuil de recul. Leurs fréquences ne constituent donc pas une cible de calibration directe.

## Reproduction

Avec g++, Python 3, pandas et NumPy, exécuter dans le dossier extrait

```sh
g++ -std=c++17 -Wall -Wextra -Werror -O3 contact71.cpp -o sim
./sim > phases71.csv
python3 bilan71.py
```

Le fichier des phases est régénéré. Les trois tableaux de sortie sont inclus. Le moteur principal reste inchangé.
