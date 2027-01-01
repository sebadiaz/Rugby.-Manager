# Rugby Manager • 0.94 — Fatigue et choix du remplaçant

## Décision pour le moteur

Comparer le risque de perte du titulaire à celui du remplaçant sur les duels restant à jouer. Une minute de sortie fixe ignore la qualité du banc et le rythme des efforts. Les résultats concernent les arrachages simulés dans les scènes à deux appuis de 0.93. Ils ne mesurent ni la probabilité de victoire ni la performance globale d’un joueur.

## Test sur 80 minutes

Titulaire à 100 points de prise, charge uniforme et intensité centrale. Les deux fatigues sont actives. Les pourcentages sont des moyennes pondérées sur tout le match, conditionnelles aux duels avec tentative d’arrachage. Les gains sont en points de pourcentage par rapport à 16,283 % sans remplacement.

| Prise initiale du remplaçant | Sortie après la minute | Arrachages | Gain |
|---|---:|---:|---:|
| 85 | Aucun changement | 16,283 % | 0 |
| 90 | 66 | 15,778 % | 0,506 |
| 95 | 55 | 14,713 % | 1,570 |
| 100 | 46 | 13,312 % | 2,972 |

Avec un remplaçant à 90, sortir après 65 minutes donne 15,781 % contre 15,778 % après 66 minutes. Cet écart minime ne justifie pas une décision à la minute près. La fatigue physique seule donne un minimum après 68 minutes, la fatigue mentale seule favorise le maintien du titulaire. La baisse de prise domine dans cette grille par construction.

| Répartition de la charge, banc à 90 | Intensité ×0,5 | ×1 | ×1,5 |
|---|---:|---:|---:|
| Première période plus chargée | Aucun | 61 | 42 |
| Uniforme | Aucun | 66 | 57 |
| Deuxième période plus chargée | Aucun | 68 | 62 |

Les neuf lignes de scénario sont connues à l’avance du calcul. Si une seule minute devait être choisie pour ces neuf cas, 68 minimise le plus grand écart à la meilleure stratégie de chaque cas (0,703 point). Ce résultat est propre à cette grille. Pour le jeu, recalculer la décision aux arrêts de jeu en utilisant les efforts constatés et plusieurs hypothèses sur la suite du match.

## Hypothèses et calcul

Le script extrait la stratégie sélective de 0.93 avec retour de 40 ms et résistance transitoire de 40 %. Chaque point de la grille de prise (80, 90, 100) et de détection (0, 30, 60 ms) agrège 135 configurations avec traction. Les valeurs intermédiaires sont interpolées bilinéairement. Le champ passes mesure les sorties dans le créneau, sans réception simulée.

Les deux états P et M commencent à zéro. Après chaque minute, avec intensité i et poids de charge w, on ajoute i × w / 100 à P et i × (0,5 + 0,5w) / 90 à M, plafonnés à 1. Les scénarios isolés désactivent l’un ou les deux termes. La prise vaut 80 + (prise fraîche − 80) × (1 − P). Le délai de détection vaut 60 M millisecondes. À la pause, P est multiplié par 0,70 et M par 0,50. Chaque entrant commence frais. Les poids de charge sont 1 et 1, ou 1,5 et 0,5 dans un ordre ou l’autre. Ils pondèrent aussi la fréquence relative des duels. Tous les coefficients sont hypothétiques.

## Données publiées et limites

Une [étude internationale sur 18 matchs masculins](https://pubmed.ncbi.nlm.nih.gov/26658134/) relève généralement de meilleures performances de course chez les remplaçants, mais l’effet technique est incertain. Un [essai croisé chez 20 amateurs](https://pubmed.ncbi.nlm.nih.gov/37463669/) rapporte une baisse de qualité technique sur certaines séries de plaquages sous fatigue mentale. Ces travaux motivent la distinction entre dimensions physique et cognitive. Ils ne fournissent aucune conversion en force de prise ou délai de détection. Le modèle ne traite pas la discipline, les blessures, le poste, le score, les autres missions du joueur ou le coût d’utiliser le banc.

## Reproduction

Lancer `python3 fatigue94.py` avec pandas et NumPy. Le dossier contient les agrégats essais93.csv en entrée. strategies94.csv couvre 5 904 combinaisons. La valeur 80 signifie maintien. bilan94.csv regroupe les minima sur 144 scénarios. minutes94.csv détaille les trajectoires centrales avec remplaçant à 90. grille94.csv donne les neuf points d’interpolation. Les contrôles vérifient la reproduction de ces points, l’identité avant la pause et la neutralité d’un remplacement à niveau identique sans fatigue. Le prototype Python reste indépendant du moteur C++.
