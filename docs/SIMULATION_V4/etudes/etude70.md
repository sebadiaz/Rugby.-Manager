# Rugby Manager 0.70 — Le coût d’un changement de direction

## Décision pour le moteur

Donner au numéro 8 deux capacités de déplacement distinctes, la propulsion et la correction de trajectoire. Les mesurer relativement à la masse. Conserver séparément la maîtrise du contact. Si le jeu stocke déjà une accélération mesurée, ne pas la diviser à nouveau par la masse.

## Expérience

Les 40 000 tirages de base sont rejoués pour sept profils et quatre intentions de course du 12, soit 1 120 000 configurations appariées. Le 10 peut porter ou passer. Les courses du 12 ont le même poids et ne se différencient qu'après réception. Contrairement à la version 0.69, toutes les attaques entrent dans le dénominateur, car le placement du 8 peut modifier le choix du 10.

Le plafond d'accélération est la force horizontale nette effective divisée par la masse, en m/s². La vitesse limite du 8 reste à 6,3 m/s. La force est un paramètre du simulateur, sans équivalence directe avec un test de musculation. On ne suppose aucune composition particulière des dix kilos supplémentaires.

| Profil | Masse | Propulsion / correction en N | Tentative du 8 | Franchissement à 10 m |
|---|---:|---:|---:|---:|
| 0 Référence | 100 kg | 900 / 900 | 14,09 % | 6,074 % |
| 1 Force inchangée | 110 kg | 900 / 900 | 12,62 % | 6,420 % |
| 2 Compensation partielle | 110 kg | 945 / 945 | 13,37 % | 6,250 % |
| 3 Compensation complète | 110 kg | 990 / 990 | 14,09 % | 6,074 % |
| 4 Force accrue | 100 kg | 945 / 945 | 14,79 % | 5,933 % |
| 5 Correction préservée | 110 kg | 900 / 990 | 13,69 % | 6,172 % |
| 6 Propulsion préservée | 110 kg | 990 / 900 | 13,06 % | 6,342 % |

La probabilité de réussite du 8 au contact vaut 85 % dans ce tableau. Le programme vérifie que les profils 0 et 3 ont exactement le même risque par scène après moyenne des directions. Cette égalité découle du modèle. La masse ne modifie directement ni la collision ni le rayon de contact.

## Test complémentaire

Le profil 1 concède 0,169 point de plus que la référence en jeu serré et 0,523 point au large. Les profils 5 et 6 ont été ajoutés pour examiner cet écart. Au large, préserver la correction limite le surcroît à 0,131 point, contre 0,419 point en préservant la propulsion. Une correction est définie par une variation de vitesse demandée formant un angle de plus de 45 degrés avec la vitesse actuelle, au-delà de 0,1 m/s. Cette convention exploratoire regroupe freinage et redirection. Elle ne les isole pas l'un de l'autre. Les efforts mécaniques cumulés des profils ne sont pas égalisés.

## Quelle amélioration au contact compenserait le retard ?

Quand le 8 tente un plaquage, on rejoue la scène avec échec puis succès forcés. La différence indique si ce geste change le franchissement final malgré la couverture des autres défenseurs. Pour une probabilité de réussite p, le risque moyen vaut le risque en cas d'échec moins p multiplié par la fréquence des gestes décisifs.

Dans le profil 1, 2,685 % des attaques dépendent de ce geste. Passer de 85 à 91 % de réussite réduit les franchissements de 6,420 à 6,259 %. Il faudrait environ 97,9 % pour rejoindre le profil 0 à 85 %. Sur la course initiale maintenue, le seuil théorique dépasse 100 %. Dans cette variante aucune amélioration du geste seul ne suffit. Ce calcul ne prédit pas la réussite réelle d'un joueur.

## Données publiées et limites

[Posthumus et coll., 2020](https://doi.org/10.3390/sports8060085) ont étudié 39 professionnels de Super Rugby en Nouvelle-Zélande. Les différences de force absolue, de vitesse et de composition corporelle entre groupes motivent la séparation de ces paramètres. [Étude longitudinale de 291 professionnels](https://doi.org/10.1136/bmjsem-2021-001235). Les paramètres du simulateur ne sont pas ajustés sur ces cohortes. Aucune conclusion sur une prise de masse individuelle, une blessure ou une reconversion de poste ne peut être tirée de ce test.

## Reproduction

Avec Python 3, NumPy, pandas et g++, exécuter dans le dossier extrait

```sh
g++ -std=c++17 -Wall -Wextra -Werror -O3 masse70.cpp -o sim
./sim > phases70.csv
python3 bilan70.py
```

Le fichier des phases est régénéré. Le tableau resultats70.csv distingue les décalages de 0 à 2 m (serré) et de 3 à 5 m (large). Direction 0 pour la course maintenue, −1 pour le crochet intérieur, 1 pour l'extérieur, 2 pour le freinage axial. Les intervalles à 95 % portent sur les différences appariées contre la référence à 85 %, avec regroupement des directions par scène. Ils quantifient uniquement le bruit des tirages. Le prototype reste indépendant du moteur principal.
