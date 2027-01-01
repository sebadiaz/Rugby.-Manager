# Rugby Manager • 1.12 • Le 9 et le défenseur apprennent en cours de match

## Décision pour le moteur

Conserver plusieurs lectures par adversaire. Une fréquence globale décrit un adversaire régulier. Une mémoire récente aide après un changement de plan. Une mémoire des transitions distingue une alternance d’une série aléatoire. Le défenseur peut comparer ces prévisions après chaque action observée. Le 9 peut apprendre de la même façon les habitudes du défenseur.

## Couverture moyenne sur 80 minutes

Chaque colonne correspond à 5 000 matchs synthétiques de 16 duels chacun par stratégie. La couverture est la possibilité physique d’atteindre la zone à temps. Aucun plaquage n’est simulé.

| Défense | Habitude stable | Inversion à la pause | Alternance probable | 9 adaptatif |
|---|---:|---:|---:|---:|
| Toujours partir au large | 46,98 % | 46,80 % | 46,73 % | 18,76 % |
| Choix aléatoire pondéré | 43,34 % | 43,14 % | 43,27 % | 43,36 % |
| Mémoire longue | 60,17 % | 47,57 % | 40,63 % | 39,30 % |
| Mémoire récente | 58,88 % | 53,23 % | 34,52 % | 41,33 % |
| Markov à un pas | 57,00 % | 49,30 % | 55,76 % | 39,39 % |
| Mémoire récente et tirage aléatoire à parts égales | 51,10 % | 48,23 % | 38,99 % | 42,99 % |
| Prévisions combinées | 59,27 % | 51,28 % | 50,77 % | 41,31 % |

Après inversion, la couverture de la mémoire longue descend de 64,17 % entre les minutes 20 et 40 à 30,67 % entre 40 et 60. La mémoire récente atteint encore 44,01 % sur ce troisième segment. La fatigue ne commence qu’à la minute 60.

Avec alternance, le modèle combiné passe de 45,63 % sur huit duels à 56,08 % sur 32. Face au 9 adaptatif, il reste entre 41 et 42 %. Les différences de quelques dixièmes entre stratégies ne permettent pas de désigner un vainqueur fiable. La fréquence des duels change aussi le nombre d’observations disponibles avant la pause.

## Hypothèses et règles

La partie dure 80 minutes divisées en quatre segments égaux. Les occasions sont régulièrement espacées. Pour chaque séquence, le 9 et le défenseur choisissent simultanément, à partir du passé uniquement. La mémoire est remise à zéro entre les matchs. Les actions antérieures sont connues sans erreur. Les profils physiques et distances sont retirés à chaque duel. Seules les habitudes sont conservées.

- Stable. La probabilité de feinte est de 20 % ou de 80 %, avec autant de matchs dans chaque groupe.
- Inversion. Ces probabilités s’échangent à la pause sans avertissement pour le défenseur.
- Alternance. Le 9 commence au hasard puis change d’action avec une probabilité de 80 %.
- Adaptatif. Le 9 estime la probabilité de départ au large avec une mémoire récente. Si cette estimation dépasse la fréquence de défense mixte qui égalise les deux couvertures, il feinte dans 80 % des cas, sinon dans 20 %. Chaque défense provoque donc sa propre série d’attaques.

La mémoire longue utilise (1 + feintes) / (2 + duels), moyenne d’une loi bêta avec a priori uniforme. La mémoire récente multiplie les anciens comptes par 0,7 avant d’ajouter chaque observation. La chaîne de Markov utilise deux comptes bêta conditionnés par l’action précédente. La combinaison part de poids égaux et multiplie le poids de chaque méthode par la probabilité qu’elle attribuait à l’action réellement observée. Elle ne connaît pas le scénario. La colonne proba_feinte de la trace vaut 0,5 par convention pour les stratégies fixes qui ignorent cette probabilité.

Les décisions sont limitées à attendre ou partir franchement. Le calcul de mouvement vient de la version 1.11, rayon 0,60 m, correction maximale 90 ms. La fatigue réduit l’accélération de 15 % et ajoute 55 ms de lecture dans le dernier segment. Les coefficients sont des hypothèses. Les seuils de la décision et du tirage mixte sont calculés à partir des effectifs simulés du lot 0 de la version 1.11. Le choix mixte part au large environ 25,7 % du temps à l’état frais et 25,4 % en fatigue. Il ne s’agit pas d’un tirage à parts égales.

## Limites et reproduction

Le défenseur n’utilise pas encore le découpage en neuf zones de la version 1.11. Le 9 adaptatif a accès au seuil du modèle, ce qui facilite sa réponse. Les scénarios ne sont pas des profils estimés sur des joueurs réels. Le contrôle suivant devrait introduire des signaux ambigus et des observations manquantes avant d’envisager une intégration.

Compiler avec `g++ -std=c++17 -Wall -Wextra -Werror -O2 duel.cpp -o duel`. Exécuter `./duel > resultats.csv` puis `python3 bilan.py`. Les fichiers resultats.csv et bilan.csv contiennent les effectifs et les taux. Le fichier exemple.csv retrace le premier match adaptatif de 16 duels pour chaque défense. Les mêmes graines sont réutilisées entre stratégies pour comparer les décisions. Le prototype est indépendant du dépôt principal.
