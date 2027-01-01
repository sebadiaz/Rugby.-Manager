# Rugby Manager • 0.85 — Freiner et repartir après une feinte

Le prototype mesure la capacité à atteindre un décalage latéral minimal dans le temps imparti. Il ne simule ni collision ni plaquage. Les paramètres sont hypothétiques. La séparation du freinage et de la relance s’inspire de [travaux sur le changement de direction en rugby à XV](https://pubmed.ncbi.nlm.nih.gov/21886011/).

## Comparaison centrale

50 000 trajectoires par configuration, mêmes bruits pour les stratégies. Départ immobile, seuil 0,25, 700 ms disponibles, décalage minimal de 20 cm, accélération de 5 m/s², freinage de 7 m/s², pause d’appui de 50 ms.

| Stratégie | Ordre correct à temps face à une feinte | Ordre correct et distance atteinte avec feinte | Même critère sans feinte |
|---|---:|---:|---:|
| 0. Premier choix maintenu | 31,72 % | 30,85 % | 73,66 % |
| 1. Révision avec premier ordre exécuté | 87,15 % | 25,52 % | 73,58 % |
| 2. Révision avec annulation précoce | 87,15 % | 27,56 % | 75,09 % |
| 3. Annulation et contrôle de faisabilité | 31,63 % | 30,76 % | 76,78 % |

Avec feinte, la stratégie 1 corrige à temps 30 977 premières erreurs au niveau de la commande, mais seules 593 corrections atteignent aussi la distance demandée. La stratégie 2 en récupère 1 610. La stratégie 3 préserve davantage de bons départs mais termine 45 cas derrière la stratégie 0. L’écart de 0,09 point ne permet pas de désigner un vainqueur général.

Passer de 50 à 0 ms de pause fait monter les 593 corrections à 1 127, contre 322 à 100 ms. Avec une pause de 50 ms, le passage du freinage de 4 à 10 m/s² porte les corrections physiquement abouties de 335 à 779. Ces comparaisons concernent la stratégie 1 et ne mesurent aucun effet réel d’entraînement.

## Modèle

L’accumulateur de 0.84 reçoit toutes les 10 ms un indice bruité. En cas de feinte les indices favorisent en moyenne le côté opposé pendant 200 ms. Un premier franchissement déclenche un ordre, un franchissement opposé autorise au plus une révision. La commande est disponible après 100 ms. Le surcoût fixe de 80 ms de la version 0.84 est remplacé par le modèle physique afin de ne pas compter deux fois la réorientation. Les taux de commande ne sont donc pas directement comparables.

Le centre du corps est représenté par un point. Le déplacement accéléré est calculé par intégration analytique avec plafond de 4 m/s. Lors d’une inversion à vitesse v avec freinage b, il faut v/b secondes et v²/(2b) mètres supplémentaires dans le sens initial pour s’arrêter. Le défenseur attend ensuite la durée d’appui avant de repartir. Exemple à 1,4 m/s et 7 m/s², il avance encore de 14 cm pendant 200 ms.

Les politiques 2 et 3 annulent le premier ordre si la révision survient avant ou au début du mouvement. La politique 3 simule en plus la position que donnerait le nouvel ordre à l’échéance. Elle ne connaît pas la direction réelle de la cible. Elle connaît exactement le délai et la distance demandée, ce qui en fait un témoin idéal. Le test rejoue cette décision à partir du premier changement enregistré, sans possibilité d’en proposer un deuxième. Le filtre est dans test85.cpp.

## Contrôles et limites

Le test couvre 1 512 combinaisons réutilisant les mêmes tirages. Il vérifie analytiquement les distances, le freinage, l’arrêt, le redémarrage, l’annulation et les décomptes. À commande fixe, augmenter la distance exigée ne peut améliorer la réussite. Ce contrôle a échoué pour la stratégie 3 car la distance modifie aussi la décision. Il reste actif pour les trois premières stratégies. Pour la quatrième, le test vérifie que chaque correction acceptée vers le bon côté atteint la distance.

Le critère ne pénalise pas le dépassement de la cible. Il ignore la course longitudinale, la rotation du bassin, la fatigue et la qualité du contact. Le prochain essai devrait utiliser un couloir de capture borné, une vitesse initiale non nulle et une estimation bruitée de l’échéance.

## Reproduction

Compiler avec `g++ -std=c++17 -O3 -Wall -Wextra test85.cpp -o test85` puis lancer `./test85 > essais85.csv`. Les fichiers defense84.hpp et mouvement85.hpp contiennent la décision et le déplacement. Dans le CSV, orientation désigne la commande correcte disponible, distance_seule le décalage dans le bon sens indépendamment de la commande, orientation_et_distance leur intersection. Les deux colonnes de corrections ne comptent que les premiers choix erronés corrigés vers le bon côté. Les effectifs ne sont pas indépendants entre configurations.
