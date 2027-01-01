# Rugby Manager • 0.97 — Qui reçoit les passes et qui influence le vestiaire ?

## Les circuits de passe

Sur 31 passeurs de 11 clubs, 23 conservent le même premier destinataire entre 2017–2018 et 2018–2019 parmi les partenaires suivis. Le classement porte sur la part de passes reçues par occasion. Le modèle de contexte de la première saison désigne le futur premier destinataire dans 24 cas. L’écart d’un joueur ne suffit pas pour départager les méthodes.

| Question | Résultat | Référence uniforme | p exploratoire |
|---|---:|---:|---:|
| Même premier destinataire observé | 23/31 | 12,1 % | 0,0010 |
| Premier destinataire prévu en saison 1 devenu premier observé en saison 2 | 24/31 | 12,1 % | 0,0010 |
| Même partenaire au plus fort excédent sur le modèle de chaque saison | 6/31 | 12,1 % | 0,393 |
| Même premier destinataire observé, hors n° 10 | 15/30 | 11,7 % | 0,0068 |
| Même plus fort excédent, hors n° 10 | 4/30 | 11,7 % | 0,947 |

Un excédent est le taux observé moins le taux attendu dans le contexte. Les deux questions ont des cibles différentes. Les 6 cas ne sont pas un sous-ensemble défini des 23. Le résultat ne mesure aucune amitié. Il peut aussi refléter le bruit des petits effectifs et les limites du modèle initial.

### Les demis de mêlée

Sur les 20 mêmes n° 9 analysables avec et sans les passes vers le n° 10, 17 gardent le même premier destinataire en incluant le 10. Ils sont 10 après exclusion. Sept passent de stable à instable, aucun dans le sens inverse. L’exclusion change le classement des partenaires disponibles. Elle ne représente pas un match où le n° 10 serait absent.

## Protocole

[Export du projet](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/reseau.csv). Les 370 lignes par club, passeur, receveur et postes donnent 351 couples orientés après regroupement des effectifs. Les filtres par poste sont appliqués avant le regroupement. Le contrôle unique retire les couples associés à plusieurs combinaisons de postes et retrouve 23/31 et 6/31. Avec au moins 40 occasions par ligne et par saison, ces résultats deviennent 16/22 et 3/22.

Une occasion est une passe complète retenue avec le partenaire au sein du XV de départ dans la fenêtre initiale. Un joueur peut être déjà marqué ou hors du champ de vision. Une passe contribue à plusieurs dénominateurs. Chaque lien est observé au moins 20 fois chaque saison. Les sorties de club et les nouveaux duos ne sont donc pas évalués. Sur 33 passeurs, il faut au moins trois candidats et une réception observée en saison 2 pour être inclus.

Pour chaque passeur, les ex æquo se partagent le poids du premier rang. Le taux de référence est la moyenne des inverses du nombre de candidats. Le test bilatéral inverse les signes des différences au hasard uniforme pour les 11 clubs, soit 2 048 combinaisons, avec poids égal par club. Les tableaux rapportent les taux par passeur. Tests sans correction multiple, dépendants de la symétrie des écarts. La référence uniforme ne tient pas compte des rôles. Le modèle initial intègre notamment club, postes, receveur, zone et phase. Ses résidus de première saison sont calculés dans son échantillon d’apprentissage.

## Traduction dans le jeu

1. Conserver par duo et par contexte le nombre d’occasions, les passes observées et celles attendues. À chaque action, le porteur doit d’abord déterminer les options qui lui sont accessibles.
2. Séparer les relations hors terrain. Un partenaire souvent servi ne reçoit aucun bonus automatique d’amitié, d’autorité ou de confiance.
3. Distinguer quatre rôles possibles de leadership. Le meneur tactique coordonne le jeu, le motivateur réagit aux erreurs, le médiateur intervient dans les tensions et le représentant relaie les préoccupations du groupe. Le capitaine peut assumer plusieurs fonctions. [Fransen et collègues](https://pubmed.ncbi.nlm.nih.gov/24660668/) apportent un point de comparaison multisport, sans fournir de coefficient propre au rugby.
4. Tester séparément deux perturbations. Changer les postes tout en conservant les relations sociales, puis changer le leader motivationnel en gardant les consignes et les placements. Une modification automatique des affinités dans le premier test signalerait un couplage indu.

Pour mesurer l’influence sociale, recueillir à plusieurs dates les nominations des coéquipiers dans chaque rôle et les interactions après erreur. L’export actuel ne permet pas de déduire une contagion émotionnelle ni de valider des clans.

## Reproduction

Lancer `python3 liens97.py` avec pandas et NumPy. bilan97.csv regroupe les comparaisons. passeurs97.csv détaille les scores individuels. La variante lisse atténue les excédents de la première saison par le facteur n/(n+60). controles97.txt contient le tableau apparié des n° 9. Aucun changement dans le dépôt du jeu.
