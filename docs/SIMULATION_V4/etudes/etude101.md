# Rugby Manager • 1.01 • Quand personnaliser un débriefing ?

Après trois défaites, le coach corrige une lecture de jeu pendant six séances. Le test fait varier la forme du débriefing tout en gardant la même liberté tactique sur le terrain. L’erreur initiale est persistante si le coach ne revoit jamais son jugement.

## Résultat à la sixième séance

Probabilité moyenne de décision correcte, en pourcentage. La sensibilité de la confiance à l’inadéquation du style est fixée à 1. Les en-têtes indiquent l’écart-type de l’erreur initiale avant bornage sur une échelle de 0 à 1.

| Méthode | 0 | 0,15 | 0,30 | 0,60 |
|---|---:|---:|---:|---:|
| Équilibrée | 63,84 | 63,84 | 63,84 | 63,84 |
| Première impression conservée | 64,08 | 63,89 | 63,42 | 62,67 |
| Révision à poids égaux | 63,96 | 63,90 | 63,77 | 63,56 |
| Révision pondérée par la précision | 64,08 | 63,99 | 63,95 | 63,92 |
| Coach supposant une erreur de 0,10 | 64,06 | 63,98 | 63,79 | 63,47 |

À 0,30, la pondération gagne 0,11 point sur le style équilibré et 0,53 sur la première impression conservée. Le coach qui suppose une erreur de 0,10 perd 0,15 point face à la pondération correcte. Le modèle donne à cette dernière la dispersion réelle des erreurs, avantage à tester ensuite avec une dispersion estimée. Le bénéfice maximal de connaître parfaitement les préférences reste faible, environ 0,24 point par rapport au style équilibré.

## La confiance remonte avant la maîtrise

À 0,30, la révision à poids égaux finit avec plus de confiance que le style équilibré (0,737 contre 0,728), mais moins de maîtrise (0,596 contre 0,600). Les premières séances ont laissé un retard. Pour le jeu, suivre les deux états séparément et conserver une estimation révisable des préférences de chaque joueur.

## Hypothèses et contrôles

- Les 120 graines fournissent chacune deux réseaux de 45 joueurs avec les mêmes profils, soit 240 vestiaires appariés. Les 44 joueurs hors leader sont moyennés par réseau. Le leader relaie normalement la tension. Celle-ci reste figée après trois défaites selon la dynamique de l’étude 100. Le test isole le débriefing.
- La préférence pour le dialogue est supposée égale à 0,65 × autonomie + 0,35 × sensibilité au stress. Ce lien est hypothétique. Un style de 0,2 est direct, 0,5 équilibré et 0,8 dialogué. La méthode prudente fait la moyenne du style équilibré et du premier avis.
- Le premier avis reçoit une erreur gaussienne puis est borné. Chaque séance livre un nouvel indice indépendant de bruit 0,30 utilisable à la séance suivante. La révision pondérée combine moyenne de population 0,5, premier avis et indices passés avec des poids inverses des variances (0,02725 pour la population). Approximation en raison du bornage. Si l’avis initial est parfait, il est conservé.
- La confiance commence à 0,6. Chaque séance conserve 70 % du niveau précédent et 30 % d’une cible bornée entre 0 et 1 valant 0,8 moins deux fois la sensibilité du modèle multipliée par le carré de l’écart de style. Cette pénalité symétrique favorise par construction une bonne estimation.
- La maîtrise démarre à 0,4 × capacité d’apprentissage. Elle gagne à chaque séance 0,35 × capacité × confiance × marge restante. Le choix reprend la logistique de la version 100 avec consigne souple et autant de cas à maintenir qu’à modifier. Aucun bonus direct de performance.
- Une fois la pénalité supprimée, les huit méthodes donnent le même score. Avec une sensibilité de 0,5 et un bruit de 0,30, le gain pondéré sur la méthode équilibrée tombe à 0,052 point. Les résultats décrivent les hypothèses du simulateur. Aucune observation humaine ne valide ici les effets, les préférences ou le taux de réussite.

## Reproduction et test réel

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 compatibilite.py`. Le fichier moyennes.csv regroupe les séances 1, 3 et 6. Le fichier paires.csv livre les probabilités par réseau à la sixième séance. Les scores bruts sont compris entre 0 et 1.

Pour calibrer, demander séparément au joueur son format préféré et au coach sa prédiction avant l’exercice. Comparer ensuite deux formats de même durée, avec le même contenu tactique, en équilibrant l’ordre. À la séance suivante, tester la lecture sur une situation nouvelle, sans aide. Cette mesure distingue la satisfaction immédiate du transfert de l’apprentissage.
