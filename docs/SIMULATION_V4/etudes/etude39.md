# Rugby Manager 0.39 — Qui accompagne le départ du 9 ?

**Règle candidate.** Le 9 peut changer le plan annoncé par le 10. Le 8 signale son engagement. Le 7 conserve sa propre lecture du danger et assure le soutien s’il n’a pas reçu de confirmation. Le 10 se replace pour distribuer. L’intérêt de cette sécurité dépend du temps disponible et de la capacité du 6 à offrir une solution au large.

## Le compromis entre contact et relance

50 000 scènes fictives identiques pour chaque politique. Dans le scénario central, 75 % de probabilité de percevoir l’annonce à temps, 80 % de précision pour lire le besoin de renfort et 2,5 s de replacement après le contact.

| Politique | Soutien suffisant à temps | Relance prête sans le 6 | Relance prête avec recours possible au 6 |
|---|---:|---:|---:|
| 7 seul | 48,51 % | 48,47 % | 48,47 % |
| 8 seul | 43,50 % | 43,46 % | 43,46 % |
| 7 et 8 systématiquement | 70,52 % | 43,83 % | 60,41 % |
| Un seul selon le délai estimé | 58,59 % | 58,55 % | 58,55 % |
| Lecture commune, deux si danger | 67,41 % | 55,65 % | 63,10 % |
| Lectures individuelles | 64,76 % | 52,76 % | 60,24 % |
| Lectures individuelles avec confirmation du 8 et sécurité du 7 | 68,03 % | 52,25 % | 62,05 % |

La relance exige simultanément les renforts nécessaires au contact, le 10 en position de distribution, les deux centres replacés et un avant dans le couloir extérieur. Le 6 peut remplacer cet avant dans la dernière colonne. Les taux portent sur toutes les scènes, sans conditionner au succès de la première étape. Une relance prête ne signifie ni possession gagnée ni franchissement.

## Pourquoi communiquer ?

En lecture indépendante, chacun peut croire que l’autre interviendra. Dans 2 212 scènes sur 50 000, aucun des deux ne s’engage. Avec la règle de sécurité, cette situation disparaît par construction. Les engagements doubles passent de 39,36 à 50,98 %. Le bénéfice net pour la relance avec le 6 est de 907 situations sur 50 000. Sans le 6, 255 relances de moins sont prêtes. Un départ en soutien et une arrivée à temps sont deux événements distincts.

## Le temps de sortie change la décision

| Délai après contact, avec le 6 | Un seul estimé le plus rapide | Les deux systématiquement | Lecture commune | Sécurité du 7 |
|---|---:|---:|---:|---:|
| 1,5 s | 47,93 % | 14,50 % | 42,51 % | 36,34 % |
| 2,5 s | 58,55 % | 60,41 % | 63,10 % | 62,05 % |
| 3,5 s | 58,59 % | 70,52 % | 67,41 % | 68,03 % |

Un délai long permet de se replacer. L’adversaire pourrait aussi se réorganiser. Le modèle ne valorise pas cet effet, donc ce tableau ne recommande pas de ralentir les sorties. À 1,5 s, le 10 est prêt dans 83,70 % des scènes et les deux centres dans 99,25 %. À 2,5 s ces valeurs atteignent 99,89 % et 100 %. Cela dépend des positions initiales choisies.

## Protocole et limites

[Hendricks et coll., 2018](https://pubmed.ncbi.nlm.nih.gov/28481676/) analysent 4 479 plaquages et 2 914 rucks internationaux et étudient les déterminants techniques des résultats du contact. Notre expérience se limite à la disponibilité spatiale. Les valeurs de temps, de vitesse et les besoins en renforts sont des hypothèses de jeu.

Le 9 court de 2 à 8 m en profondeur entre 4 et 6 m/s. Le futur contact est décalé latéralement de ±1 m. Les partenaires sont initialement engagés vers le large à 2 m/s. Après une réaction de 120 à 370 ms, augmentée de 450 ms en cas d’annonce manquée, ils se réorientent à 4,5–6,5 m/s. L’arrivée des soutiens est comparée à une échéance de 400 à 1 050 ms après le contact. Une scène sur quatre en moyenne exige deux soutiens. Cette règle expérimentale ne découle pas des lois du rugby.

Le délai relatif d’arrivée est perturbé de ±300 ms. La lecture commune est une référence de coordination. Les lectures individuelles utilisent des erreurs différentes pour les deux joueurs. Le 7 de sécurité s’engage également si le 8 ne vient pas ou si la confirmation n’est pas entendue. L’audibilité du 7 est réutilisée pour cette confirmation, qui ne coûte aucun délai supplémentaire. Les positions futures du contact et les temps réels servent de base aux estimations bruitées, hypothèse optimiste.

En cas d’engagement double et de pression faible, le second peut repartir 350 ms après son arrivée ou le contact si celui-ci est plus tardif, à condition que le premier soit arrivé à temps. Le 6 est représenté par un délai indépendant de 0,9 à 3,5 s. Les 10, 12 et 13 visent des points de replacement prédéfinis dès qu’ils perçoivent le départ. Ils ne choisissent pas encore de poursuivre volontairement l’ancienne combinaison. Le prototype ne comprend ni collisions, ni arbitrage, ni grattage effectif, ni décision initiale entre passe et course.

## Reproduction

```sh
g++ -O3 -Wall -Wextra -Werror -std=c++17 soutien39.cpp -o test39
./test39 > grille39.csv
```

Le fichier contient 567 lignes. Les modes 0 à 6 suivent le premier tableau. Pression 0 désigne toutes les scènes, 1 et 2 les sous-groupes exigeant un et deux soutiens. Diviser les effectifs par n pour calculer les fréquences. Les tests vérifient les inclusions entre critères, l’absence de double soutien avec un seul joueur et l’absence de départ sans accompagnateur dans le mode 6. Le programme C++ est indépendant du dépôt principal.
