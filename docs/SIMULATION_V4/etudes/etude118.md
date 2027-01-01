# Rugby Manager • 1.18 • Remplacer un cadre sans hériter de sa réputation

## Décision pour le moteur

Chaque joueur conserve trois évaluations distinctes de chaque partenaire. Le nouveau venu reprend le poste et les qualités sportives du sortant dans cette expérience, mais aucune relation. Le reste de l’effectif conserve ses souvenirs. Si le 9 apprécie le 8 et lui fait confiance, rien ne garantit que le 8 partage ces deux jugements.

## Trois saisons et 100 effectifs de 45 joueurs

Chaque saison compte 20 tours. Après la première, on compare trois trajectoires avec exactement les mêmes événements. Le cadre reste, il est remplacé, ou un autre joueur tiré au hasard est remplacé. Le cadre est celui qui reçoit la plus grande somme de confiance tactique. La recrue possède les mêmes caractéristiques et obtient les mêmes réussites, échecs et sélections que son prédécesseur. Seuls ses liens entrants et sortants repartent de zéro.

Le tableau donne la proportion des 44 joueurs restants dont le partenaire le plus fiable diffère de celui du scénario sans transfert. On suit le numéro de place dans l’effectif. Si le remplaçant devient le premier choix à la place du sortant, cela ne compte pas comme un changement. Les deux dernières colonnes refont le classement en excluant cette place des deux scénarios.

| Tours après remplacement | Départ du cadre | Autre départ | Entre anciens, cadre parti | Entre anciens, autre départ |
|---|---:|---:|---:|---:|
| 1 | 10,57 % | 2,55 % | 0,27 % | 0,11 % |
| 5 | 10,25 % | 2,77 % | 1,11 % | 0,64 % |
| 20 | 9,75 % | 3,25 % | 1,80 % | 1,41 % |
| 40 | 8,05 % | 2,50 % | 1,82 % | 0,93 % |

Le coefficient de transmission vaut 0,06. À 20 tours, le changement de premier choix est plus fréquent après le départ du cadre dans 75 effectifs sur 100. Le cadre est initialement le premier choix de 4,72 partenaires en moyenne. Sa définition favorise donc un effet direct important. La réorganisation entre les anciens reste limitée. À 20 tours, l’écart absolu moyen entre les notes de confiance des anciens et celles du scénario sans transfert vaut 0,0027 sur une échelle de −1 à +1.

### Intégration de la recrue

Après 20 tours la confiance moyenne reçue par le remplaçant du cadre vaut 0,258 contre 0,427 pour le cadre conservé. Après 40 tours elle vaut 0,396 contre 0,476. Le retard diminue. Ces écarts ne mesurent ni des points de niveau ni une baisse de performance en match.

## Peut-on apprécier un rival ?

En fin de première saison, 1 167 des 4 036 relations orientées entre concurrents dont la rivalité dépasse 0,15 ont aussi une affinité supérieure à 0,10, soit 28,9 %. Les seuils sont exploratoires. L’écart absolu moyen entre les jugements réciproques atteint 0,155 pour l’affinité, 0,202 pour la confiance et 0,227 pour la rivalité entre concurrents. Les deux premières dimensions vont de −1 à +1, la dernière de 0 à 1. Ces résultats viennent des règles simulées et ne décrivent pas une population réelle.

## Règles et contrôles

Chaque poste possède trois candidats. Tous les liens commencent à zéro. Une rencontre entre deux joueurs est tirée avec une probabilité de 10 % par tour, ou 28 % entre concurrents. Le choix du titulaire dépend du niveau individuel et d’une variation aléatoire. La rivalité conserve 85 % de sa valeur et augmente selon l’ambition du joueur lorsque son concurrent est sélectionné à sa place. L’affinité dépend du contact, de la sociabilité du partenaire, d’une appréciation individuelle et de la rivalité. La confiance dépend des résultats observés et des avis transmis par les partenaires appréciés et jugés fiables.

Une première formule ajoutait les avis reçus à chaque tour, ce qui gonflait artificiellement la confiance. Le modèle final utilise l’écart entre l’avis reçu et l’opinion actuelle. Un avis identique ne produit ainsi aucun renforcement indirect. Une érosion de 1 % par tour demeure. Les coefficients de transmission 0, 0,03 et 0,06 sont comparés après la première saison. Sans transmission, les notes entre anciens doivent rester identiques dans les trajectoires appariées. Cette propriété, les bornes et la diagonale nulle sont vérifiées par le programme.

La simulation n’inclut pas les blessures, les minutes effectivement partagées, les changements de poste ni l’effet de la confiance sur la sélection. Aucun groupe social n’est imposé, mais les contacts dépendent du poste. La vérification suivante devrait comparer la qualité des décisions en match lorsque deux partenaires classés presque à égalité échangent leur rang.

## Reproduction

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 relations.py`. Les fichiers profils.csv, essais.csv et bilan.csv contiennent les profils agrégés, les comparaisons par graine et les moyennes. Les quatre archives NPZ donnent pour la graine 0 les matrices référence et transfert, dans l’ordre affinité, confiance, rivalité. La ligne i désigne le joueur qui juge la colonne j. Les indices vont de 0 à 44. Aucun changement dans le dépôt principal.
