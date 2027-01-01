# Rugby Manager 0.17 — Qui doit disputer le ballon au sol ?

## Décision de simulation

Faire réévaluer la situation au plaqueur après le relâchement. Si un coéquipier est déjà mieux placé ou si le ruck est formé, ne pas lancer une nouvelle prise à la main. Pour le deuxième soutien offensif, utiliser à la fois le temps d’arrivée et le rapport de force perçu. La version actuelle suppose une estimation parfaite de ce rapport et donne donc une borne optimiste.

## Ce qui relève des règles

Les règles [14.5 à 14.7 de World Rugby](https://passport.world.rugby/laws-of-the-game/laws-by-number/14-tackle/) imposent au plaqueur de relâcher immédiatement, de se dégager ou se relever, de permettre la libération du ballon et de respecter son côté d’accès. Le porteur au sol doit rendre le ballon disponible immédiatement. Les règles [15.2, 15.7, 15.11 et 15.17](https://passport.world.rugby/laws-of-the-game/laws-by-number/15-ruck/) encadrent la formation du ruck, la liaison, la prise antérieure du ballon et le délai de cinq secondes après l’appel de l’arbitre. Un défenseur peut conserver une prise antérieure au ruck s’il demeure sur ses pieds.

Le code teste les conditions de prise des mains et la limite de cinq secondes séparément. Les joueurs arrivant au contact sont supposés debout, correctement liés et entrés du bon côté. Le plaqueur est supposé avoir relâché immédiatement. La pénalité, le hors-jeu, la liaison physique, la libération effective et le coup de sifflet ne sont pas simulés. Le délai de cinq secondes ne démarre pas au plaquage. L’appel reste un test unitaire hors du déroulement des duels.

## Population et comparaison

Le 9 sert le 10 qui conserve le ballon. Le 12 et le 14 sont reculés de 1,5 m. Sur les 1 944 scènes initiales de la version 0.16, 440 franchissements sans contact sont exclus. Les 1 504 contacts restants sont interprétés comme des plaquages au sol. Le banc croise quatre arrivées du 7, trois temps de relevé du plaqueur, trois retards du second soutien, trois rapports de force et deux politiques du plaqueur. Ces 216 configurations sont rejouées avec quatre stratégies. Les 1 299 456 lignes ne constituent pas des observations indépendantes. Les probabilités de match ne sont pas estimées.

- 0 laisse un seul attaquant soutenir.
- 1 mobilise un deuxième soutien lorsqu’il arrive avant la résolution du duel.
- 2 le mobilise si la défense a commencé à saisir le ballon ou si son premier joueur arrive au plus 60 ms après le premier soutien.
- 3 applique la règle 2 et engage aussi le renfort dès qu’un avantage défensif de force est identifié.

Le 7 représente un renfort proche avec une arrivée imposée. Le premier soutien est le plus rapide du 7, du 12 et du 14. Le second est un renfort abstrait dont le retard est fixé relativement au premier. Le 9 reste libre pour la sortie. Côté défense, seul le premier joueur éligible conteste. Le retour du plaqueur est mis en concurrence avec deux autres défenseurs. Aucune seconde poussée défensive n’est ajoutée.

## Résultats

Pour les comparaisons suivantes, le plaqueur revient après 750 ms plus le temps de repositionnement éventuel. Le second soutien est disponible 150 ms après le premier.

| Arrivée du 7 | Défense | Un seul soutien | Deux systématiques | Selon le temps | Temps et force |
|---|---|---:|---:|---:|---:|
| 450 ms | Équilibrée | 1 020 | 1 178 | 1 178 | 1 178 |
| 450 ms | Plus forte | 590 | 1 111 | 948 | 1 111 |
| 750 ms | Équilibrée | 365 | 518 | 518 | 518 |
| Sans le 7 | Équilibrée | 47 | 103 | 103 | 103 |

Les valeurs comptent les sorties offensives sur 1 504 contacts. À 450 ms et à force égale, le mode 3 engage 751 renforts au lieu de 1 504. La médiane de sortie parmi les ballons conservés passe de 1 391 à 1 433 ms. Le maintien de la possession a donc un coût de 42 ms en médiane dans ce cas. L’effet sur la phase suivante demeure inconnu.

Dans la grille complète, le mode 2 perd 1 986 sorties face au mode 1 dans 38 configurations. Le mode 3 égale le nombre de sorties du mode 1 dans les 216 configurations et mobilise 139 469 renforts contre 162 627, soit 14,2 % de moins. Ce résultat dépend directement du barème de duel et de la connaissance de la force. Si l’avantage défensif est manqué dans 20 % des décisions de manière indépendante, le coût attendu est de 397,2 sorties sur 324 864 contacts rejoués par stratégie. Ce calcul de sensibilité est analytique. Les fausses alertes coûtent des engagements supplémentaires.

## Retour du plaqueur

Sans le 7, avec force équilibrée et renfort systématique à 150 ms, la défense laisse sortir 214 ballons si le plaqueur se retire, et 103 s’il revient à 750 ms. Il est premier dans 196 scènes et atteint le ballon avant formation du ruck dans 193 de ces scènes. Quand le 7 arrive en 450 ms, le même plaqueur reste premier défenseur dans 196 scènes mais ne prend jamais le ballon à la main. Son retour ne modifie alors pas le nombre de sorties dans ce scénario. Arriver premier parmi les défenseurs ne suffit donc pas.

## Hypothèses à revoir

Les temps sont exprimés en ms après la mise au sol. La prise commence 120 ms après arrivée du défenseur et aboutit 320 ms plus tard si le soutien n’est pas encore là. Une égalité entre début de prise et formation du ruck interdit la nouvelle prise. Le duel dure ensuite 500 ms. Le score de défense additionne un indice de force (−200, 0 ou +200), une avance temporelle bornée et un terme de +120 si la prise est antérieure, −80 sinon. La contribution du renfort décroît avec le temps restant avant résolution. Le score positif attribue le ballon à la défense. Ces paramètres sont des hypothèses de jeu. Aucun ne constitue une prescription arbitrale ni une mesure physique. Les cas extrêmes de récupération indiquent la sensibilité de la grille, notamment à l’absence des autres avants.

## Reproduction

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror ruck17.cpp -o ruck17
./ruck17 | gzip -1 > duels17.csv.gz
python3 analyse17.py
```

Le script requiert pandas. Les colonnes arrivee7 = 9999 et retour = 0 indiquent respectivement un 7 absent et un plaqueur qui se retire. premier vaut 1 pour le plaqueur, 2 pour un partenaire et 0 en sortie libre. mains indique une prise commencée avant le ruck. Les temps indisponibles valent −1. Dans le bilan, garde compte les sorties offensives, vite les sorties dans les deux secondes, avant les récupérations avant ruck et engage2 les renforts effectivement arrivés à temps. Les médianes excluent les ballons perdus.
