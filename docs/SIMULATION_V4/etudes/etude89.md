# Rugby Manager • 0.89 — Avancer tout en perdant l’équilibre

## Un duel de référence

Le porteur de 115 kg avance à 4,5 m/s et le défenseur de 85 kg arrive à 3,5 m/s en sens contraire. Après 100 ms, la poussée longitudinale nette favorise la défense de 500 N. On suppose une vitesse latérale initiale du défenseur de 2 m/s par rapport au porteur, immobile latéralement. Les vitesses latérales s’égalisent au choc. L’impulsion transmise au porteur vaut 97,75 N·s et sa vitesse latérale devient 0,85 m/s. Le contact ultérieur n’exerce aucune force latérale dans cette approximation.

Pour une hauteur effective de 1 m et un bord d’appui à 16 cm de la projection initiale du centre de masse, le premier appui est insuffisant. La position extrapolée initiale atteint 27,14 cm. On calcule alors l’extension minimale de la zone d’appui nécessaire pour pouvoir se rééquilibrer.

| Instant de pose | Avance depuis la prise | Extension requise | Extension disponible | Marge |
|---|---:|---:|---:|---:|
| 100 ms | 11,00 cm | 15,24 cm | 4 cm | −11,24 cm |
| 150 ms | 16,19 cm | 17,82 cm | 14 cm | −3,82 cm |
| 200 ms | 20,75 cm | 20,84 cm | 22 cm | +1,16 cm |
| 250 ms | 24,69 cm | 24,37 cm | 22 cm | −2,37 cm |
| 300 ms | 28,00 cm | 28,50 cm | 22 cm | −6,50 cm |

L’extension disponible suppose 80 ms de latence, puis 2 m/s d’extension jusqu’à 22 cm. Chaque ligne représente un essai alternatif avec un seul pas. Une pose trop précoce offre peu d’extension. Une pose tardive laisse croître le déséquilibre. Une marge négative signifie que ce pas ne suffit pas. Un deuxième pas, la prise du défenseur ou les soutiens peuvent encore modifier l’issue.

## Sensibilité

Plages de pose possibles sur une grille de 0 à 500 ms par pas de 1 ms. Les limites sont propres aux hypothèses numériques.

| Bord initial | Vitesse d’extension | Extension maximale | Plage possible |
|---|---:|---:|---:|
| 12 cm | 2 m/s | 22 cm | Aucune |
| 16 cm | 2 m/s | 22 cm | 177–217 ms |
| 20 cm | 2 m/s | 22 cm | 135–359 ms |
| 16 cm | 1,5 m/s | 22 cm | Aucune |
| 16 cm | 1,5 m/s | 30 cm | 236–316 ms |

Dans le cas central, la marge maximale atteint 1,80 cm à 190 ms. Le moteur pourrait comparer l’instant où le pied est réellement disponible à cette plage. Ne pas imposer un bonus de masse ni une chute automatique.

## Hypothèses et calcul

Le critère est inspiré de [Hof, Gazendam et Sinke, 2005](https://pubmed.ncbi.nlm.nih.gov/15519333/). Pour un pendule inversé linéaire de hauteur effective h, ω = √(9,81/h) et ξ = x + v/ω. Avec un centre de pression fixé au bord b si ξ dépasse b, l’extension requise à t vaut max(0, ξ initial − b) × exp(ωt). Sinon le modèle suppose que le centre de pression peut être placé immédiatement à ξ. La marge au seuil est théorique, sans réserve pour une nouvelle perturbation.

Le modèle combine la translation longitudinale de 0.88 avec une approximation latérale indépendante. Il suppose un contrôle idéal de l’appui initial, une hauteur constante et un déplacement instantané du centre de pression à la pose. L’extension désigne le déplacement du bord accessible, pas la longueur anatomique du pas. Le moment d’inertie du tronc, la rotation du bassin, les appuis du défenseur et les forces latérales persistantes restent absents. Aucune fréquence réelle de chute n’est estimée.

## Exécution et vérifications

Compiler avec `g++ -std=c++17 -Wall -Wextra -O3 test89.cpp -o test89` puis lancer `./test89 > essais89.csv` et `python3 fenetre89.py`. Le C++ évalue 9 720 combinaisons à extension imposée, puis Python étudie 24 profils de disponibilité du pas dans le duel de référence. Les colonnes pas et pas_requis sont exprimées en mètres. Les limites de temps vides dans fenetres89.csv indiquent une plage vide.

Les assertions vérifient la symétrie gauche-droite, la conservation de la quantité de mouvement latérale au choc, le cas sans perturbation, la croissance de l’extension requise et la concordance avec une intégration de Runge-Kutta d’ordre 4 à 1 ms. Ce sont des contrôles du calcul. Les paramètres du jeu restent à mesurer sur des duels filmés.
