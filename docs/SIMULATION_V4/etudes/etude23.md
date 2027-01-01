# Rugby Manager 0.23 — Quand le 9 peut-il se fier à l’appel du 10 ?

**Décision proposée.** Ne pas accorder de bonus fixe au duo selon ses titularisations communes. Estimer séparément la fiabilité des appels observés pour chaque partenaire et chaque mouvement. Le 9 décide en dernier à partir du couloir qu’il perçoit.

## Données de match

Les travaux sur [les paires du XV de France](https://doi.org/10.1080/17461391.2017.1291742) et [l’expérience collective internationale](https://pmc.ncbi.nlm.nih.gov/articles/PMC7739698/) motivent la mesure des titularisations partagées. Notre test porte sur un autre niveau de compétition et une autre cible.

Source des extraits de travail anonymisés par identifiants numériques dans matchs23.csv — [Rugby-Data](https://github.com/transientlunatic/Rugby-Data), Super Rugby Pacific 2022 à 2025. Les 284 rencontres disponibles ne couvrent pas intégralement toutes les saisons. Deux rencontres de 2022 sans XV complet contribuent uniquement à la forme récente. Les noms rapprochés après retrait des accents, espaces et signes peuvent confondre des homonymes ou séparer des variantes. Les colonnes A et B indiquent les postes des deux équipes dans l’ordre du fichier.

L’objectif est l’écart signé des points de la première équipe moins ceux de la seconde. Chaque variable est calculée avant le match en différence entre les deux équipes. La régression Ridge de référence utilise la somme des dix derniers écarts divisée par le nombre de matchs disponibles dans cette fenêtre augmenté de trois, le nombre de titulaires reconduits depuis le dernier XV connu et les titularisations antérieures individuelles aux postes 4, 5, 9, 10, 12 et 13. Les modèles suivants ajoutent les titularisations ensemble aux postes indiqués dans cet ordre. Tous les compteurs d’expérience sont transformés par log(1 + effectif) et démarrent en 2022. Un changement de club conserve les compteurs individuels. L’expérience mesure ici les titularisations observées, sans les remplacements.

Standardisation sur l’apprentissage, pénalité 10. Ajustement sur 154 matchs pour tester 2024, puis sur 220 pour tester 2025. Les résultats passés de la saison de test actualisent la forme et les compteurs, sans réajustement des coefficients avant l’année suivante.

| Ajout au modèle | Erreur absolue moyenne 2024 (66) | 2025 (62) | Total (128) |
|---|---:|---:|---:|
| Aucun | 14,264 | 15,465 | 14,846 |
| 9 et 10 | 14,469 | 15,412 | 14,926 |
| 4 et 5 | 14,920 | 15,519 | 15,210 |
| 12 et 13 | 14,467 | 15,487 | 14,961 |
| Les trois duos | 15,260 | 15,475 | 15,364 |

Le duo 9–10 réduit l’erreur sur 60 matchs. Son gain moyen est de −0,080 point, intervalle exploratoire à 95 % de −0,325 à +0,165 par 10 000 rééchantillonnages de semaines entières. Cela préserve les regroupements hebdomadaires, sans traiter toutes les dépendances entre matchs des mêmes clubs. Avec une pénalité de 1 le gain est de −0,243 et avec 100 il vaut +0,064. Le signe est fragile. L’écart final dépend de nombreux événements et ne permet pas de trancher sur la coordination locale, l’amitié ou le leadership.

## Prototype C++ indépendant

Le 9 observe si le 10 suit la course annoncée lorsque cela est vérifiable. Sept courses conformes sur huit donnent une estimation lissée de (7 + 2)/(8 + 4) = 0,75. La relation inverse et les autres mouvements restent à 0,50 tant qu’ils sont inconnus. Un échec de passe ne suffit pas à incriminer le receveur.

Dans ce choix restreint, le 9 examine la marge temporelle estimée avant fermeture du couloir après prise en compte du trajet de passe. À marge positive, il suit l’appel si la fiabilité atteint 0,60 ou si le soutien au ras manque. Sinon il part au ras avec soutien ou renvoie la décision à une autre option. Les valeurs sont des hypothèses de conception. Le modèle ne calcule pas encore les trajectoires, la sécurité du départ au ras ou l’exécution du geste.

8 484 combinaisons testent 21 marges de −0,50 à +0,50 seconde, 101 niveaux de fiabilité, la présence de soutien et celle d’un appel. Sur 4 444 couloirs perçus fermés, aucune passe vers le 10. Le contrôle porte sur la logique du programme. Une mauvaise perception de la montée reste possible dans un moteur complet.

## Prochaine validation

Annoter les appels et courses du 10 même lorsque le 9 choisit une autre solution, si la course reste observable. Distinguer annonce comprise, course conforme, couloir ouvert à la décision et réception réussie. Comparer sur une saison réservée la prévision de la course par joueur et par duo. Tester séparément l’influence du capitaine lorsque son appel contredit celui du 10.

## Reproduction

Python nécessite pandas, NumPy et scikit-learn. Le script régénère previsions23.csv. Ses cinq dernières colonnes donnent les écarts prédits en points. Pour la sensibilité, remplacer alpha=10 par 1 ou 100 dans une copie du script.

```sh
python3 analyse23.py
g++ -std=c++17 -Wall -Wextra -Werror charniere23.cpp -o test23
./test23
```
