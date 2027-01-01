# Rugby Manager • 0.90 — Récupération sur deux appuis

## Le duel de référence

Le porteur de 115 kg subit une impulsion latérale de 97,75 N·s face au défenseur de 85 kg. Le modèle 0.89 fournit sa vitesse latérale initiale de 0,85 m/s. La hauteur effective vaut 1 m et la distance au bord initial de l’appui vaut 16 cm. Comme en 0.89, le premier pas peut étendre la zone d’appui de 22 cm. Le second ajoute au plus 15 cm, 200 ms plus tard. Chaque extension est limitée à 2 m/s après 80 ms de latence.

| Pose initiale | Choc centré | Choc décalé de 18 cm avec transmission intégrale de la rotation |
|---|---|---|
| 200 ms | Un pas, marge +1,16 cm | Un pas, marge +0,04 cm |
| 250 ms | Deux pas, marge +10,56 cm | Deux pas, marge +5,80 cm |
| 300 ms | Deux pas, marge +2,83 cm | Deux pas insuffisants, marge −2,79 cm |

À 300 ms dans le dernier cas, l’orientation du bassin réduit la première extension de 22 à 20,11 cm. Le déséquilibre restant augmente jusqu’à la pose suivante à 500 ms. Il faut alors 15,70 cm supplémentaires, pour 12,90 cm disponibles. Les arrondis expliquent l’écart d’un centième entre la différence affichée et la marge calculée.

## Sensibilité aux hypothèses

À 300 ms, avec un moment d’inertie effectif de 8 kg·m², transmettre au bassin 0 %, 50 % ou 100 % de la rotation du tronc donne des marges de +2,83, +1,41 ou −2,79 cm. À transmission intégrale, un moment de 12 kg·m² redonne une marge positive de 0,31 cm. Ces faibles marges ne sont pas des prédictions individuelles fiables.

Sur la grille de 5 ms, sans rotation et avec orientation initiale neutre, les premiers pas posés de 125 à 315 ms permettent une récupération en un ou deux pas. Avec un décalage positif de 18 cm et une transmission intégrale, la plage devient 130–280 ms. Une orientation initiale de −20° qui compense la rotation donne 125–310 ms. À +20°, elle tombe à 160–220 ms. Ces plages décrivent des scénarios alternatifs. Elles ne mesurent pas la probabilité de rester debout.

## Équations et portée

L’idée d’évaluer la récupération en un nombre limité de pas s’inspire de [Koolen et coll., 2012](https://www.ambarish.com/paper/2012_Capturability_IJRR_Part1.pdf), un travail de robotique. Les constantes et le couplage tronc-bassin sont des hypothèses de simulation.

Avec une impulsion J et un bras de levier signé r, la vitesse angulaire initiale vaut Jr/I. Elle décroît exponentiellement avec une constante τ = 0,30 s. La rotation du tronc vaut (Jr/I)τ[1 − exp(−t/τ)]. L’angle du bassin est son angle initial plus une fraction de cette rotation. L’extension latérale accessible est la longueur disponible multipliée par le cosinus de cet angle, borné à zéro si négatif. Le joueur ne peut pas réorienter son pas indépendamment du bassin dans cette version.

Avec ω = √(9,81/h), la distance manquante après le premier pas est le besoin de 0.89 moins l’extension projetée. Si elle reste positive, on la multiplie par exp(ωΔt) avant de tester le second pas. Le bord d’appui sert de point de pression idéal. Le modèle ignore la phase de transfert entre les pieds, la rotation hors de l’axe vertical, les efforts latéraux persistants et le soutien des partenaires. La translation longitudinale n’est pas recalculée ici.

Dans le moteur, conserver séparément la marge, le prochain appui disponible et la rotation. Une marge négative après deux pas doit laisser ouverte la possibilité d’un soutien ou d’un pas supplémentaire. Aucune chute 3D ni libération du ballon n’est simulée.

## Reproduction

Compiler avec `g++ -std=c++17 -Wall -Wextra -O3 test90.cpp -o test90`, exécuter `./test90 > essais90.csv` puis `python3 bilan90.py` avec pandas. Les 222 345 configurations déterministes couvrent 61 instants de première pose. Les contrôles vérifient la symétrie par inversion, le retour au cas de 0.89 sans rotation et la formule développée du second appui.

Dans le CSV, issue 1 indique une récupération possible au premier pas, 2 au second, 3 une insuffisance après deux pas. Le code 0 est réservé à la stabilité initiale, absente de cette grille. Pour les cas résolus en un pas, la marge concerne ce premier pas. Les fichiers duels90.csv, plages90.csv et sensibilite90.csv fournissent les extraits utiles.
