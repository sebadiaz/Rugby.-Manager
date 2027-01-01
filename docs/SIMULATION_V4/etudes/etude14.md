# Rugby Manager 0.14 — À qui arrive la passe ?

## Décision pour le moteur

Tester une mémoire orientée du passeur vers chaque partenaire, alimentée après la journée. Laisser désactivés les bonus automatiques « même partenaire dans la minute » et « renvoi à celui qui vient de me servir ». La mesure concerne la destination probable des passes complètes. Elle n’estime ni la réussite technique, ni la confiance ressentie, ni le choix entre passer, porter et botter.

## Ce que contient le dépôt

Il s’agit ici du corpus 2017–2018 du projet, distinct du Super Rugby de la version 0.13. Les résultats par action ci-dessous sont ceux archivés dans le [dossier chronologies](https://github.com/sebadiaz/Rugby.-Manager/tree/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies). Le code et les tableaux ont été lus, sans réexécution des XML bruts. Le contrôle agrégé de la section suivante a été exécuté séparément.

[reseau.py](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/reseau.py) retient une passe codée 169 suivie dans les cinq secondes par l’action admissible d’un coéquipier dans la même séquence de jeu. Le destinataire est inféré. La fenêtre couvre la première période avant les changements détectés avec les titulaires. La position du ballon et le rang de jeu renseignent le contexte. Les coordonnées simultanées des défenseurs et des soutiens manquent. Un titulaire n’est donc pas nécessairement une cible accessible.

[reseau.json](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/reseau.json) recense 9 330 passes en 2017 et 8 145 en 2018. En 2018, 1 742 des 4 388 passes retenues du 9 vont au 10, soit 39,70 %. Ce taux descriptif dépend des filtres précédents.

## Test de destination sur 112 matchs de 2018

Le [modèle de mémoire](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/memoire_passes.py) ajuste d’abord les rôles et les individus sur la première partie de 2017, puis les coefficients de mémoire sur la suite de 2017. Le transfert réemploie ces coefficients sur une référence entraînée sur les 128 matchs de 2017. Dans ce transfert, le compteur de binôme repart à zéro au début de 2018. Seuls les jours déjà terminés de 2018 alimentent son historique. La répétition et la réciprocité sont calculées pendant le match sur une fenêtre de 60 secondes.

Les valeurs suivantes sont reprises de [memoire_passes.csv](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/memoire_passes.csv), également fourni sous le nom resultats14.csv. La perte logarithmique moyenne par match diminue quand les probabilités attribuées aux destinataires observés augmentent. Le gain est la perte sans le terme moins celle avec le terme. Les tests de retrait utilisent la référence partielle, distincte du transfert.

| Comparaison par match | Gain | p corrigée de Holm |
|---|---:|---:|
| Transfert des trois termes sur la référence complète | +0,006649 | 0,00917 |
| Historique actualisé dans le modèle à référence partielle | +0,011581 | 0,00000408 |
| Historique figé à la fin de 2017 | +0,002104 | 0,980 |
| Répétition du destinataire | +0,000091 | 1,000 |
| Réciprocité | −0,000083 | 1,000 |

Le transfert passe de 2,13831 à 2,13166, soit une baisse relative de 0,31 % de la perte. L’intervalle à 95 % du gain par match est de +0,00265 à +0,01064. Le gain reste positif quand chaque passeur a le même poids, p corrigée = 0,000523. La version à référence partielle avec mémoire reste moins précise que la référence complète seule (2,16611 contre 2,13831). Les tests ne permettent pas d’attribuer causalement les écarts à la psychologie des joueurs.

## Nouveau contrôle agrégé sur les binômes

Le fichier duos14.csv reprend les 370 lignes de [reseau.csv](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/reseau.csv) sans les deux colonnes de noms. Chaque ligne décrit un club, deux joueurs orientés et leurs postes, avec au moins 20 occasions par saison. Plusieurs partenaires peuvent être associés à la même passe. Les occasions ne doivent donc pas être additionnées pour compter les passes.

Pour chaque ligne, la probabilité de référence q est le nombre prévu en 2018 divisé par le nombre d’occasions. La correction est logistique avec logit(q) + 0,6677075 × (k − np) / [4 + np(1 − p)], où n, k et p sont les occasions, le total observé et la fréquence prévue de 2017. Il s’agit d’une approximation binaire avec une probabilité moyenne par ligne, sans renormalisation entre coéquipiers. Le coefficient provient du projet. Ce contrôle de sensibilité utilise les mêmes saisons, avec sélection des binômes présents les deux années. Il ne valide pas indépendamment le modèle.

| Sous-ensemble | Lignes | Erreur absolue de fréquence avant, en points | Après | p sur l’écart quadratique |
|---|---:|---:|---:|---:|
| Tous | 370 | 2,502 | 2,536 | 0,260 |
| Passeur 9 | 288 | 2,424 | 2,456 | 0,448 |
| Passeur 10 | 67 | 3,083 | 3,081 | 0,953 |
| Au moins 50 occasions par saison | 154 | 2,151 | 2,160 | 0,571 |

Les erreurs sont pondérées par les occasions 2018. Pour la comparaison principale, cinq clubs sur onze améliorent leur erreur quadratique. Le test bilatéral inverse les signes des contributions des clubs selon les 2 048 combinaisons. L’indépendance et la symétrie des clubs sont des hypothèses fragiles. Les p-values de cette exploration sont brutes. Ni l’écart agrégé ni les tests du dépôt ne justifient un malus permanent après une erreur.

## Prototype C++17

memoire14.hpp conserve un état par club, passeur et receveur. Il cumule l’écart entre destination observée et probabilité prévue, ainsi que la somme des p(1 − p). Il multiplie chaque poids admissible par l’exponentielle de la correction puis normalise sur les candidats. L’état reste figé jusqu’à closeDay(). Le code implémente uniquement le terme historique, sans les deux termes de court terme. Il n’a pas été évalué sur les XML. Une restriction supplémentaire aux cibles visibles dans le jeu modifierait la référence et imposerait de recalibrer le coefficient.

Les probabilités transmises à observe doivent être celles du modèle de base avant la mémoire. Une cible impossible reste à zéro. Un exemple technique intégré au test fait passer un poids de 0,40 à environ 0,545 après cinq observations identiques et clôture de la journée. Il ne s’agit pas d’une fréquence mesurée sur le terrain.

## Reproduction

Placer les fichiers ensemble. Python 3 standard suffit au contrôle agrégé. Le programme réécrit controle14.csv avec les fréquences par binôme. Le test C++ vérifie le changement de journée, les deux directions de la relation, la séparation des clubs, la normalisation et le rejet des entrées invalides.

```sh
python3 analyse14.py
g++ -std=c++17 -Wall -Wextra -Werror -pedantic test14.cpp -o test14
./test14
```

La prochaine mesure utile requiert l’instant de libération, les positions de toutes les cibles et des défenseurs, le temps avant contact, la cible tentée et le résultat, y compris les ballons perdus. Ces données permettraient de distinguer disponibilité, décision et exécution.
