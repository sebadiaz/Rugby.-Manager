# Rugby Manager 0.67 — Peut-on lire la persévérance sur une feuille de match ?

## Choix pour le moteur

Conserver la série de sélections dans l'historique du joueur. Éviter de l'utiliser pour attribuer une note de persévérance. Un entraîneur peut maintenir un joueur dans le groupe pour son rôle ou faute de concurrence. Une absence peut résulter d'une blessure, d'une rotation ou d'un départ.

## Expérience sur deux saisons

Sur les 12 premières rencontres observées de chaque club, on mesure le nombre de feuilles et la plus longue série consécutive. L'objectif principal est de figurer au moins trois fois sur les six feuilles suivantes du même club. Le banc compte. On retient les clubs avec au moins 18 rencontres et les joueurs inscrits au moins une fois dans les 12 premières. La première saison compte 483 parcours pour 480 joueurs, la seconde 501 pour 501 joueurs. Douze clubs par saison. Trois joueurs apparaissent pour plusieurs clubs en première saison.

| Effet par match ajouté à la plus longue série | 2017-2018 | 2018-2019 |
|---|---:|---:|
| Association brute | +5,17 points | +6,41 points |
| Même nombre de feuilles | −0,25 point | +0,27 point |
| Même nombre, même fréquence récente et même présence au dernier match | +0,11 point | −0,69 point |

Les derniers contrôles portent sur les quatre dernières feuilles des douze et sur la douzième. Modèle linéaire de probabilité par centrage au sein des groupes exactement comparables. Erreurs types regroupées par club avec correction G/(G−1) et loi t à 11 degrés de liberté. Avec contrôle du seul nombre de feuilles, les IC à 95 % vont de −4,50 à +3,99 points et de −3,51 à +4,05 points. Les p exploratoires valent 0,897 et 0,879. Douze clubs par saison limitent la précision.

## Sensibilité à la cible

À volume égal, pour au moins une feuille sur six, les écarts sont −1,43 et −1,90 point. Pour six sur six, ils deviennent +2,63 et +1,71 points. Ces comparaisons exploratoires suggèrent de distinguer retour ponctuel et continuité complète. Elles ne démontrent pas un effet stable. Les joueurs présents douze fois sur douze ne permettent pas de départager les formes de série à ce volume.

## Validation temporelle

Régression logistique L2, C = 1, variables standardisées sur la première saison, évaluées sur la seconde. Brier de 0,193027 avec le nombre de feuilles seul et 0,193420 avec la série en plus. Le score le plus faible est préférable. En ajoutant la série au modèle qui inclut déjà la fréquence récente et la dernière présence, le score passe de 0,198034 à 0,198362. Seuls quatre clubs sur douze améliorent ce score. Le fichier prediction67.csv contient aussi la perte logarithmique. La cible mesure la sélection, sans observation directe des progrès ou de la motivation.

## Mesures proposées au centre de formation

Prendre une situation de deux contre un. Noter la qualité de la lecture avant correction, puis la réaction à une consigne précise. Répéter à une semaine sans rappel et varier le côté de départ. Conserver des dénominateurs séparés.

| Dimension | Mesure proposée | Élément à contrôler |
|---|---|---|
| Persévérance | Nouvelles tentatives après un échec parmi les occasions proposées | Disponibilité et charge |
| Recherche de conseils | Demandes spontanées par séance accessible | Disponibilité du coach |
| Application | Corrections réalisées à la première occasion comparable | Compréhension initiale |
| Rétention | Réussite sans rappel à sept jours | Répétitions intermédiaires |
| Transfert | Réussite dans la configuration inversée | Niveau technique de chaque côté |

Comparer deux formats de consignes répartis aléatoirement à l'intérieur de groupes de niveau. Répéter avec plusieurs entraîneurs. Estimer séparément les effets joueur, coach et exercice avant de rechercher une interaction. Un profil de personnalité stable nécessite des observations répétées dans des contextes différents.

## Sources et reproduction

Le panel pseudonymisé est dérivé de partenaires.csv.gz du projet. Le code historique est accessible sur [GitHub](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/partenaires.py). Avec Python 3, pandas, NumPy, SciPy et scikit-learn, lancer `python3 analyse67.py`. Pour recréer le panel depuis le fichier historique, lancer `python3 extraire67.py /chemin/partenaires.csv.gz`.

Les [critères étudiés en Nouvelle-Zélande](https://www.otago.ac.nz/news/newsroom/otago-study-calls-for-moral-as-well-as-social-values-to-be-considered-in-rugby-selection-process), les [entretiens anglais en académie](https://doi.org/10.3389/fspor.2023.1120033) et la [revue du profilage des jeunes joueurs](https://doi.org/10.1080/02640414.2025.2536410) orientent le choix des comportements à observer. Aucun coefficient psychologique n'a été déduit de ces publications. Le protocole est proposé pour la simulation et reste à tester.
