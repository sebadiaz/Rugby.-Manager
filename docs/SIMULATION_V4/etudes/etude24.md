# Rugby Manager 0.24 — Quand le capitaine et le 10 ne sont pas d’accord

**Recommandation pour le moteur.** Dans la mémoire du 9, distinguer la personne qui parle, celle qui a vu la situation et le ton perçu. Quand le capitaine relaie le 10, son intervention peut rassurer le 9 sans apporter une deuxième lecture de la défense. Conserver la décision finale chez le 9.

## Points d’appui

- [Greenlees et coll., 1999](https://pubmed.ncbi.nlm.nih.gov/10597579/) ont interrogé 66 joueurs de rugby à XV de six équipes avant un match. Leurs mesures de confiance collective expliquent 6,3 % de la variance de l’anxiété cognitive et 22 % de celle de l’affect positif. Une mesure avant le match ne renseigne pas sur la vitesse de propagation entre deux rucks.
- [Fransen et coll., 2015](https://doi.org/10.1037/xap0000033) ont manipulé la confiance exprimée par un leader auprès de 102 basketteurs. Le niveau de confiance déclaré par les partenaires variait avec celui exprimé par le leader. La transposition au choix tactique du 9 est une hypothèse.
- [Serrano Romero, étude néo-zélandaise, p. 112](https://www.researchbank.ac.nz/server/api/core/bitstreams/409beed6-43d2-4043-beff-8bc9a799c5f2/content#page=112) décrit des groupes de leaders et des relais entre entraîneurs et joueurs. Dans notre scénario, le 10 occupe le rôle de leader tactique informel et le capitaine est un autre joueur.

## Une décision au pied du ruck

Deux choix sont praticables, passe au 10 ou départ au ras avec soutien. Chacun a une chance sur deux d’être le meilleur dans les situations fictives. On cherche la meilleure option, indépendamment de la réussite du geste. Le 9 lit la défense. Le 10 annonce sa préférence et le capitaine donne son propre avis ou relaie fidèlement celui du 10.

Les taux de lecture correcte sont fixés pour l’expérience à 72 % pour le 10, 66 % pour le capitaine qui observe directement et 79 % pour le 9 au calme. La pression retire dix points au 9. Ces nombres ne proviennent pas des études. Les erreurs des observateurs directs sont supposées indépendantes à situation donnée. Un relais recopie exactement le signal du 10. Les sources sont supposées connues du 9, hypothèse favorable à la méthode.

Chaque avis vaut +1 pour la passe ou −1 pour le ras, multiplié par log(p/(1−p)), avec p la fiabilité supposée de la source. Une somme positive privilégie la passe. Le calcul qui distingue les origines ne compte chaque observation qu’une fois. Le calcul naïf traite tout message du capitaine comme une observation directe. Seules les actions jugées disponibles restent candidates. Sans couloir ni soutien, le moteur doit chercher une autre option. Le prototype teste ces contraintes séparément des mesures de justesse.

## Résultats exacts sous ces hypothèses

| Situation, ton neutre | 9 seul | Suivre le capitaine | Compter les trois voix | Distinguer les sources |
|---|---:|---:|---:|---:|
| Calme, avis indépendant | 79 % | 66 % | 81,46 % | 81,46 % |
| Calme, relais du 10 | 79 % | 72 % | 72 % | 79 % |
| Pression, avis indépendant | 69 % | 66 % | 77,16 % | 77,16 % |
| Pression, relais du 10 | 69 % | 72 % | 72 % | 72 % |

En lecture indépendante, le capitaine et le 10 divergent dans 42,96 % des cas fictifs. Dans ce sous-ensemble, le 10 a raison dans 57,0 % des cas (0,72 × 0,34 / 0,4296). Le 9 reste plus fiable que ce seuil dans toute la grille. Il tranche donc selon sa propre lecture lors de chaque désaccord. Si sa fiabilité descendait sous ce seuil, le même calcul privilégierait le 10. Le résultat dépend des hypothèses et n’impose aucune hiérarchie universelle.

Sous pression et ton neutre, quand le capitaine relaie le 10, les deux calculs choisissent aussi souvent la bonne option. Le score de Brier, erreur quadratique moyenne des probabilités, passe néanmoins de 0,1901 à 0,1774 en distinguant les sources. Compter deux fois une voix peut rendre le 9 trop sûr de son choix.

## Transmission émotionnelle et récupération

Le 9 entend le capitaine durant quatre phases, puis ne reçoit plus de signal émotionnel pendant six phases. Les avis tactiques restent disponibles. La tension initiale vaut zéro. À chaque phase, elle conserve 70 % de la valeur précédente et intègre 30 % du produit ton × sensibilité. Le ton vaut −1 pour rassurant, 0 pour neutre et +1 pour inquiet. La sensibilité vaut 0, 0,5 ou 1. La fiabilité du 9 perd 0,08 fois la tension signée. Ce lien linéaire et le temps de récupération sont choisis pour le test.

| Sous pression, sensibilité maximale, avis indépendants | Phase 4 | Phase 10 |
|---|---:|---:|
| Rassurant | 79,77 % | 77,47 % |
| Neutre | 77,16 % | 77,16 % |
| Inquiet | 74,55 % | 76,86 % |

La diminution de l’écart découle de la règle de mémoire. À sensibilité nulle, le ton ne change rien. Le prototype simule uniquement la transmission du capitaine au 9. Il ne couvre ni les réactions en chaîne du reste de l’équipe, ni la pression calculée à partir du score et du chronomètre.

## Reproduction et suite

Le programme autonome C++17 énumère 36 configurations sur dix phases. Chaque ligne du CSV pondère exactement les deux situations et toutes les combinaisons de trois avis. Il n’y a ni tirage aléatoire ni échantillon de matchs réels. Les deux dernières colonnes sont vides en l’absence de conflit.

```sh
g++ -std=c++17 -Wall -Wextra -Werror leadership24.cpp -o test24
./test24 > resultats24.csv
```

Pour valider le mécanisme, relever sur vidéo avec son les appels réellement audibles, la direction du regard, le délai entre appels, la marge au score, le temps restant et la disponibilité des soutiens. Marquer l’origine inconnue quand on ne peut pas savoir si le capitaine relaie le 10. Faire juger les options avant de montrer le résultat du geste. Comparer ensuite les prévisions sur des rencontres réservées en intégrant les erreurs communes de lecture. La fiabilité tactique testée ici doit rester distincte de la conformité de la course annoncée étudiée en 0.23.
