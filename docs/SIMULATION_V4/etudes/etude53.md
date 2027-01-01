# Rugby Manager 0.53 — Deux états simultanés ou un état qui dure ?

**Choix de conception.** Le moteur connaît les états qu’il simule. Le staff ne connaît que leurs indices. Conserver cette séparation pour que le jeu rende possible une erreur de diagnostic. Une série de gestes ratés peut conduire à proposer une observation supplémentaire avant de modifier le rôle d’un joueur.

## 1. Comparaison sur les séries historiques

Brier moyen en test, plus faible si la prévision est meilleure. Le score est la demi-somme des carrés des écarts aux indicatrices des catégories. Comparer les modèles sur une même ligne.

| Cible | Prévisions | Markov ordre 2 | HMM 2 | HMM 4 | FHMM | HSMM |
|---|---:|---:|---:|---:|---:|---:|
| Titularisation Super Rugby 2025 | 1 530 | 0,20624 | 0,20487 | 0,20365 | 0,20366 | 0,20438 |
| Titularisation NPC 2025 | 1 680 | 0,18580 | 0,18403 | 0,18307 | 0,18337 | 0,18287 |
| Vitesse, seconde suivante | 884 | 0,14918 | 0,19469 | 0,15032 | 0,15773 | 0,19219 |
| Équipe qui marque ensuite | 201 | 0,25024 | 0,24974 | 0,25371 | 0,25013 | 0,24221 |

Le FHMM combine deux chaînes binaires indépendantes dans leur évolution et quatre distributions d’observation conjointes. Le HSMM est un modèle semi-markovien à deux régimes. Dans chaque régime, la probabilité de sortie dépend du temps déjà passé, avec quatre classes 1, 2, 3 et 4 ou plus. Les huit sous-états sont donc deux régimes avec mémoire de durée. Chaque séquence commence en durée 1 par hypothèse. La durée est comptée en observations, donc en matchs, secondes ou marques selon la série.

Les HMM classiques et les deux variantes sont ajustés par Baum-Welch avec six initialisations, 150 itérations au maximum et pseudo-effectif de 0,01. Le plus grand log de vraisemblance d’apprentissage détermine l’initialisation retenue. La prévision précède l’incorporation de l’observation. Les tests vérifient les sommes de probabilités, la factorisation et les émissions partagées entre durées.

## 2. Interprétation et incertitude

Le HMM à deux états est une référence suffisante pour tester la sélection. Par rapport à lui, le FHMM en Super Rugby change le Brier de −0,00121, avec intervalle bootstrap à 95 % de −0,00383 à +0,00116. Le HSMM en NPC donne −0,00116 avec intervalle de −0,00248 à +0,00013. Pour la prochaine marque, son écart de −0,00753 a un intervalle de −0,01775 à +0,00176. Les faibles effectifs laissent beaucoup d’incertitude. Pour la vitesse, la mémoire des deux dernières classes donne le meilleur résultat brut du tableau.

Dans le HSMM de sélection entraîné en Super Rugby, les régimes donnent 7,7 % et 80,0 % de chances de titularisation conditionnelles à l’état. Leurs probabilités de sortie au fil des quatre classes de durée sont respectivement 1,0 / 25,7 / 12,5 / 7,7 % et 9,0 / 4,5 / 8,7 / 5,9 %. Ce sont des paramètres estimés sur les compositions, sans attribution à une blessure, une émotion ou une décision du coach.

Le rééchantillonnage apparié porte sur 4 000 tirages de clubs, matchs ou blocs GPS de 30 secondes. Il ne couvre pas l’incertitude d’entraînement ni les comparaisons multiples. Les mêmes tests ont déjà servi à l’étude 0.52. Cette extension est exploratoire.

## 3. Expérience simulée — distinguer fatigue et doute

Deux états binaires commencent à zéro. Chacun s’active avec probabilité 6 % par étape et se dissipe avec probabilité 12 %. Les deux suivent exactement la même dynamique. Le risque d’erreur est de 10 % sans cause, 36 % avec une seule et 62 % avec les deux. Un indice supplémentaire signale la fatigue avec une sensibilité et une spécificité égales. Les paramètres sont connus du filtre. Les 5 000 trajectoires de 80 étapes sont identiques d’une variante à l’autre.

| Fiabilité de l’indice de fatigue | Cause distinguée correctement |
|---|---:|
| 50 %, indice sans information | 50,0 % |
| 60 % | 63,8 % |
| 70 % | 75,5 % |
| 80 % | 84,6 % |
| 90 % | 91,9 % |

Le calcul porte sur les 168 567 instants où une seule cause est active, y compris les gestes réussis. On compare les probabilités des deux explications exclusives après observation, avec un demi-point pour une égalité. Ces instants ne sont pas indépendants. Sans indice distinctif, l’égalité exacte est imposée par la symétrie du modèle. La détection du doute seul reste plus difficile, son Brier ne passe que de 0,1810 à 0,1725. Ces taux ne sont pas des diagnostics humains.

## 4. Coût du filtre C++

Une passe séquentielle sur 30 agents pendant 4 800 secondes. Médiane de 11 exécutions après une chauffe, machine virtuelle AMD EPYC 9V74, g++ 14.2 avec optimisation O3. Matrices denses ajustées sur le GPS, entrées aléatoires préparées avant chronométrage. Une hausse de fréquence sert uniquement à tester le débit. Il faudrait recalibrer les transitions pour changer de pas de temps dans le jeu.

| Filtre | 1 Hz, 144 000 mises à jour | 10 Hz, 1 440 000 mises à jour |
|---|---:|---:|
| HMM 2 | 0,45 ms | 4,87 ms |
| FHMM | 1,33 ms | 13,90 ms |
| HSMM | 5,08 ms | 48,95 ms |

Ces durées couvrent l’incorporation d’une catégorie observée et la prédiction de la distribution des états suivants. Elles excluent entraînement, acquisition des indices, décisions, collisions, rendu et échanges réseau. Le banc est autonome.

## 5. Données et reproduction

Même série dérivée que 0.52. Seuls les titulaires du match d’ouverture sont suivis, mais l’observation imposée est retirée avant apprentissage et test dans les deux compétitions. Les XV de Super Rugby de 2022 à 2024 entraînent les modèles, avec exactement les mêmes paramètres appliqués aux deux tests. Les noms ont été normalisés au sein du club. Une absence du XV reste de motif inconnu. Dans series.csv, le préfixe 2026 des identifiants NPC sert à distinguer les séries de 2025. Les 69 rencontres de Super Rugby 2022 sont réparties avant le 1er mai (48) et ensuite (21). Les marques regroupent essai et transformation et excluent les actions après la minute 80. Source des extraits de compositions et marques du projet — [Rugby-Data](https://github.com/transientlunatic/Rugby-Data).

Les [données GPS de Howe et coll.](https://doi.org/10.1371/journal.pone.0236024.s001), sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), ont été filtrées puis agrégées par seconde en quatre classes de vitesse, seuils 0,5, 1,5 et 3 m/s. Une seule mi-temps, coupure à 2 000 secondes. La première observation de chaque séquence initialise le filtre et ne compte pas dans les scores.

Depuis le dossier décompressé, avec Linux, g++, Python 3, NumPy et pandas, lancer les commandes suivantes.

```sh
g++ -std=c++17 -O3 -fPIC -shared hmm53.cpp -o hmm53.so
python3 analyse53.py
python3 identite53.py
g++ -std=c++17 -O3 banc53.cpp -o banc
python3 poids53.py | ./banc
```

Le fichier JSON contient les matrices de transition et d’émission. Les états sont numérotés arbitrairement. Les sorties CSV séparent résultats historiques, expérience simulée et temps mesurés. Pour la suite, tester des observations indépendantes de la tâche, par exemple la baisse de vitesse à distance et contexte comparables et une autoévaluation recueillie sans montrer le résultat du modèle.
