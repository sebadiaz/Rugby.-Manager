# Rugby Manager 0.49 — Changer de poste

**Décision pour le moteur.** Mémoriser les acquis du joueur par compétence. Le numéro de départ fournit une estimation initiale. Vérifier ensuite les gestes clés et les conditions propres à la première ligne. Un score global élevé peut masquer une lacune décisive.

![Transfert initial](matrice49.png)

## Test à 30 ans avec encadrement standard

Les pourcentages donnent la part des 50 000 profils fictifs qui franchissent les seuils dans les délais. La médiane concerne tous les profils. Le symbole >48 indique que moins de la moitié y parviennent pendant la fenêtre étudiée.

| Transition | Initial sur 100 | Seuil global à 24 semaines | Avec gestes clés à 24 semaines | Avec gestes clés à 48 semaines | Médiane complète en semaines |
|---|---:|---:|---:|---:|---:|
| 11 vers 14 | 88,81 | 100 % | 100 % | 100 % | 3 |
| 9 vers 10 | 90,98 | 100 % | 85,97 % | 99,85 % | 15 |
| 8 vers 5 | 86,63 | 98,37 % | 27,62 % | 88,74 % | 31 |
| 11 vers 15 | 69,77 | 34,77 % | 7,85 % | 70,72 % | 40 |
| 11 vers 15, pied renforcé | 75,58 | 55,25 % | 27,62 % | 88,74 % | 31 |
| 15 vers 11 | 74,13 | 39,40 % | 27,14 % | 88,42 % | 31 |
| 12 vers 10 | 75,94 | 71,83 % | 7,85 % | 70,72 % | 40 |
| 10 vers 12 | 68,46 | 2,37 % | 1,84 % | 28,93 % | >48 |
| 6 vers 4 | 80,00 | 15,23 % | 9,37 % | 41,25 % | >48 |
| 7 vers 4 | 66,67 | 0 % | 0 % | 0,47 % | >48 |

## Trois enseignements

1. Pour le 11 vers le 15, porter la note de jeu au pied initiale de 2 à 4 sur 5 réduit la médiane de neuf semaines. À niveau de départ standard, un encadrement renforcé la ramène à 33 semaines. Les durées sont des réglages de jeu.
2. Le 8 vers le 5 passe facilement le seuil global. Le contrôle complémentaire révèle un déficit de poussée collective. Pour le 10 vers le 12, la puissance supposée fixe rend le passage difficile. Tester un ouvreur puissant avant d’écarter ce parcours.
3. Une première version imposait le même seuil au changement de côté qu’aux gestes techniques. Le 11 vers le 14 demandait alors 46 semaines. La version livrée traite la familiarité latérale dans la note globale seulement. La médiane tombe à trois semaines. Cette sensibilité appelle une calibration sur des joueurs ayant effectivement alterné les deux côtés.

## Calcul et limites

Chaque poste possède 22 exigences de 0 à 5. Pour une cible B et une origine A, la part manquante de chaque compétence est B × max(B − A, 0) divisée par la somme des B². Le score de référence vaut 100 fois un moins la somme des parts manquantes. La matrice comprend 210 changements et 15 témoins. Un score de 100 signifie que le profil type couvre les exigences du modèle.

Pour chaque joueur, deux multiplicateurs uniformes modulent les déficits physiques (0,6 à 1,4) et techniques (0,65 à 1,35). Les déficits de vitesse, puissance, endurance et portée sont fixes pendant le test. Les autres diminuent selon exp(−k × semaines). Le taux k vaut 0,055 multiplié par l’apprentissage, l’ouverture au changement, la lecture tactique, l’encadrement et le facteur d’âge 1 − 0,018 × (âge − 22). Les trois premiers multiplicateurs sont uniformes, respectivement de 0,6 à 1,4, de 0,7 à 1,3 et de 0,75 à 1,25. Les mêmes tirages servent à toutes les comparaisons.

La règle complète exige au moins 90 sur 100 et au plus 0,5 point de déficit sur 5 pour chaque compétence technique demandée à 4 ou 5, hors côté. Les trois âges sont 22, 30 et 34 ans. Les coefficients d’encadrement valent 0,8, 1 et 1,2. Les données ne mesurent ni la performance en match ni le bénéfice de carrière par rapport au maintien au poste. Aucun vieillissement pendant les 48 semaines, volume de séances ou oubli du poste précédent n’est simulé.

## Première ligne et références

La [règle 3 de World Rugby, articles 10 à 12](https://passport.world.rugby/laws-of-the-game/laws-by-number/3-team/) réserve les postes en mêlée disputée aux joueurs annoncés pour ces postes et impose aux équipes de veiller à leur formation et à leur expérience. Le prototype laisse les délais d’accès aux postes 1, 2 et 3 indéterminés pour tout changement. La fonction de vérification attend deux informations externes, les postes annoncés et ceux où formation et expérience sont confirmées. La note ne donne aucune autorisation.

[James et coll.](https://pubmed.ncbi.nlm.nih.gov/15841596/) montrent des différences entre joueurs occupant un même poste sur 22 matchs d’une équipe professionnelle. [Beard et coll.](https://pubmed.ncbi.nlm.nih.gov/30909309/) comparent les exigences physiques par groupe de postes et niveau de compétition. Ces travaux motivent l’individualisation. Ils ne donnent pas les coefficients et délais de ce prototype.

## Reproduction

Avec Python 3, NumPy et Matplotlib, exécuter `python3 postes49.py`. Le script produit la matrice, les profils, les transitions au seuil global et les résultats du contrôle complémentaire. Les délais sont exprimés en semaines entières. ND indique un changement en première ligne sans validation. Les contrôles vérifient la diagonale, les bornes, le sens des transitions, la progression cumulée et les conditions de première ligne.
