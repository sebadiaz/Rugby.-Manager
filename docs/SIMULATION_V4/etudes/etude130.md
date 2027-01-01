# Rugby Manager • 1.30 • Quand faut-il cesser de croire le premier pas ?

Le 9 hésite entre deux couloirs. Le défenseur ferme l’un d’eux. Son premier mouvement indique parfois le mauvais côté. Le 9 peut-il prévoir le côté finalement fermé sans connaître le profil adverse ?

## Le même défenseur face au même 9

Chaque ligne résume les lectures correctes aux rencontres 21 à 24 sur 5 000 séquences synthétiques. Le 9 suit le même adversaire pendant 24 duels. Un taux de discordance de 85 % signifie que le premier pas indique le mauvais côté dans 85 % des tirages en moyenne.

| Discordance avant et après le 12e duel | Premier pas seul | Historique complet | Quatre observations récentes |
|---|---:|---:|---:|
| 15 → 15 % | 84,81 % | 84,81 % | 84,01 % |
| 85 → 85 % | 15,30 % | 84,66 % | 77,04 % |
| 15 → 85 % | 15,30 % | 26,67 % | 77,04 % |
| 85 → 15 % | 84,81 % | 47,11 % | 84,01 % |
| 50 → 50 % | 49,78 % | 49,33 % | 50,24 % |

**Le cas décisif est le changement de comportement.** Face à un adversaire qui passe de 15 à 85 %, la mémoire courte gagne 50,37 points sur le cumul en fin de séquence. Face à un spécialiste stable à 85 %, elle en perd 7,62. Le résultat proche de 50 % dans le témoin aléatoire permet de contrôler que le 9 ne lit pas le côté réellement fermé avant de jouer.

## Mécanisme

Le côté fermé est équiprobable. Le premier mouvement est inversé avec la probabilité fixée par le scénario. Après la décision, si le dénouement est visible, le 9 enregistre une concordance ou une discordance. Il estime le risque de discordance par (1 + discordances) / (3 + observations), soit une loi initiale bêta(1, 2). Au-dessus de 50 %, il inverse son interprétation. À égalité il suit le premier mouvement. Ce biais initial et la règle d’égalité favorisent le retour à un jeu franc. Les taux de feinte et la date de rupture restent privés au simulateur.

Les premières lectures après bascule sont difficiles. Aux duels 13 à 16, la mémoire courte atteint seulement 31,46 % contre 15,26 % pour le cumul dans le scénario 15 → 85 %. Il faut donc étudier [le coût d’une attente](etude131.md).

Le scénario stylise une feinte par une discordance visible. Il ne prouve aucune intention et ne distingue pas un leurre volontaire d’une correction de trajectoire. Les 24 duels constituent une expérience de répétition, sans prétendre qu’un tel face-à-face se répète 24 fois en match. Les résultats évaluent la lecture d’un couloir, pas la réussite d’une passe.

[Code](../../../server/etudes/tempo/feintes.py) · [Résultats, graine 13009](../../../server/etudes/tempo/feintes.csv)
