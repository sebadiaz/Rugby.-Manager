# Rugby Manager • 1.14 • Qui a réellement vu la feinte ?

## Choix pour les agents

Chaque message doit conserver l’action concernée et le premier observateur, même quand le capitaine le relaie. Le défenseur peut alors compter une seule fois les copies. Il faut également estimer si les témoins ont vu l’action sous des angles différents. Plusieurs observateurs peuvent partager une erreur sans se parler.

## Un signal, trois voix

Le 7 interprète l’action du 9 adverse. Le capitaine et le 12 répètent son avis au 9 défenseur. Celui-ci dispose aussi de ses propres observations, quand elles sont disponibles. Face à un adversaire aux habitudes stables, le scénario central donne les résultats suivants.

| Traitement des messages | Couverture | Brier | Erreurs avec forte confiance |
|---|---:|---:|---:|
| Observation personnelle seule | 54,45 % | 0,2165 | 4,42 % |
| Avis du 7 compté une seule fois | 55,65 % | 0,2104 | 6,33 % |
| Trois messages comptés séparément | 53,93 % | 0,2197 | 9,20 % |
| Trois messages, capitaine surévalué | 52,34 % | 0,2303 | 11,69 % |

Le Brier est l’erreur quadratique moyenne sur la probabilité de feinte. Plus il est bas, meilleure est la prévision. Une erreur avec forte confiance est une feinte annoncée à plus de 70 % suivie d’une passe, ou une feinte observée après une prévision inférieure à 30 %. Le dénominateur est l’ensemble des duels. Un agent très hésitant peut donc avoir peu d’erreurs de ce type sans bien prévoir.

## Trois témoins directs

Aucun message n’est ici une copie. Pour simuler une vue commune, les trois témoins partagent le même tirage d’erreur dans une fraction des duels. Le reste du temps, les erreurs sont indépendantes. Cette hypothèse ne reconstitue pas le champ visuel réel.

| Fréquence du tirage commun | Trois avis traités séparément | Majorité comptée comme un seul avis |
|---|---:|---:|
| 0 % | 56,81 % | 56,37 % |
| 75 % | 54,60 % | 55,82 % |
| 100 % | 53,93 % | 55,65 % |

Ces chiffres mesurent la couverture face au 9 stable. Avec 75 % de tirages communs, le regroupement gagne 1,23 point face au profil stable, 0,05 point face à une inversion à la pause et 0,10 point face au 9 adaptatif. Dans ce dernier cas, les erreurs avec forte confiance passent de 12,76 % à 7,70 %. Le gain de prévision ne se transforme pas nécessairement en gain physique. Les différences minimes ne permettent pas de conclure à une supériorité.

## Protocole reproductible

Le programme C++17 évalue 486 combinaisons de paramètres. Chaque configuration utilise 10 000 matchs synthétiques de 16 duels avec les mêmes graines. Les scénarios partagent donc les tirages. Le défenseur prend sa décision avant de recevoir les observations du duel. Il n’utilise celles-ci que pour ses décisions suivantes. Les relais sont supposés instantanés entre duels et sans déformation.

Le défenseur voit 70 % des actions avec une fiabilité conditionnelle de 82 %. Le 7 observe toujours avec une fiabilité de 70 %. Le capitaine et le 12 répètent indépendamment le 7 avec une probabilité de 0, 0,5 ou 1. Sinon ils observent eux-mêmes avec une fiabilité de 70 %. La méthode prestige attribue 95 % au capitaine, même quand il répète. La méthode groupe écarte les copies, compte la majorité des témoins externes comme une seule observation fiable à 70 % et s’abstient en cas d’égalité. L’observation personnelle reste séparée.

Le défenseur estime la probabilité que le 9 adverse feinte dans 80 % plutôt que 20 % des cas. Les indications sont combinées par rapports de vraisemblance pour l’action passée. La croyance est ensuite actualisée pour le régime adverse, avec probabilité de changement supposée de 0, 5 ou 20 % par duel. Les tableaux utilisent 5 %. Les choix tactiques et le calcul physique de couverture reprennent les versions 1.11 à 1.13. Un adversaire stable conserve sa fréquence, le deuxième l’inverse à la pause, le troisième adapte sa fréquence aux engagements passés du défenseur.

Le modèle ne mesure ni les vrais plaquages ni les qualités psychologiques réelles d’un capitaine. Il ne fait pas évoluer la confiance selon les résultats. Pour la prochaine expérience, masquer les fiabilités à l’agent et ne l’autoriser à apprendre la crédibilité d’un témoin que lorsqu’une vérification indépendante est possible.

Compiler avec `g++ -std=c++17 -Wall -Wextra -Werror -O2 test.cpp -o test114`, puis lancer `./test114 > bilan.csv`. Les assertions vérifient le filtrage des copies, la conservation de la croyance neutre sans information et les équivalences des méthodes aux limites. Dans bilan.csv, copies, vision_commune et bascule sont des proportions. Les colonnes couverture, erreurs_confiantes et feintes sont des pourcentages. Le prototype reste séparé du dépôt principal.
