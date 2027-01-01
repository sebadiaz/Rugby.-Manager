# Rugby Manager 0.32 — Quand l’anticipation compense-t-elle la vitesse ?

**Décision pour le moteur.** Séparer accélération, vitesse de pointe, qualité du placement et fiabilité de la lecture. Ne pas déclencher une décote globale le jour des 30 ans. Un joueur de 35 ans doit pouvoir conserver un avantage sur les actions qu’il lit bien. L’âge seul ne suffit pas pour lui attribuer cette compétence.

## Les données publiées

[Bevan et coll., tableaux 1 et 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8867314/) rapportent 904 observations pour 291 professionnels, dont 227 suivis plusieurs saisons. Les médianes de vitesse maximale initiale disponibles pour 281 joueurs sont 7,5 m/s pour les cinq de devant, 8,6 pour la troisième ligne, 9,3 pour les demis et 9,4 pour les cinq autres arrières. Les groupes diffèrent globalement (p < 0,001). Le modèle publié rapporte +0,063 m/s par saison (IC 95 % de +0,045 à +0,082). Cette évolution dans la cohorte ne permet pas de déduire une pente de vieillissement à 35 ans.

[Barr et coll., 2014](https://pubmed.ncbi.nlm.nih.gov/24402451/) distinguent vitesse initiale, vitesse maximale et quantité de mouvement. Leur suivi sur deux ans porte sur 12 juniors et 15 seniors. Il ne révèle pas de différence significative de progression entre ces groupes. Une telle taille de groupe ne démontre pas des trajectoires identiques.

[Jones et coll., communication au congrès ISAKOS 2025](https://isakos.com/2025/Abstract/19241) ont étudié 3 451 joueurs masculins passés par cinq grandes ligues entre 2007 et 2012. À 30 ans, 88,1 % des internationaux et 50,1 % des autres étaient encore en activité selon leur estimation. Écart de 38 points. La classification selon le niveau atteint sur toute la carrière comporte de l’information future. Ne pas s’en servir comme prédicteur disponible à 20 ans. L’étude décrit la présence professionnelle, sans mesurer la cognition ni la vitesse des sortants.

[Université de Waikato, Sherwood](https://researchcommons.waikato.ac.nz/entities/publication/3568cfc1-c70c-4cb9-85b9-80527892351f) distingue l’expérience de jeu, le rappel de configurations et la décision sur le terrain. Le rappel seul ne suffit pas à prédire la qualité des décisions. Les sources retenues ne permettent pas d’estimer une courbe d’apprentissage ou une compensation mentale par âge et personnalité.

## Expérience de couverture

Le défenseur parcourt une distance rectiligne avec accélération constante jusqu’au plafond de vitesse, puis vitesse constante. Départ arrêté ou à 4 m/s, accélération de référence à 4 m/s². Les plafonds reprennent les médianes publiées comme repères. Les baisses de 0, 5 ou 10 % de vitesse et de 0 ou 10 % d’accélération sont des scénarios fictifs. Aucun âge ne les impose.

Temps supplémentaire en millisecondes pour un départ à 4 m/s, avec vitesse de pointe réduite de 5 % et accélération de 10 %.

| Groupe | 5 m | 10 m | 20 m | 30 m |
|---|---:|---:|---:|---:|
| 1 à 5 | 21 | 56 | 127 | 197 |
| 6 à 8 | 21 | 49 | 110 | 172 |
| 9 et 10 | 21 | 47 | 103 | 160 |
| 11 à 15 | 21 | 46 | 102 | 158 |

Sur 5 m départ arrêté, diminuer de 5 % la seule vitesse maximale ne coûte rien dans cette grille. Chez les 11 à 15, ajouter le déficit d’accélération coûte 86 ms sur cette même distance. Une note unique de vitesse masquerait cette différence.

## Effet des erreurs de lecture

On suppose que lire juste fait gagner G millisecondes et se tromper coûte C millisecondes par rapport à une décision neutre. Pour compenser un retard physique D en moyenne, la probabilité de lire juste doit atteindre (C + D) / (G + C). Un seuil supérieur à 1 est inaccessible. Il s’agit d’une égalité des temps moyens, distincte d’une égalité des probabilités de couverture.

Pour les 11 à 15 lancés à 4 m/s, G = 150 et C = 300, avec les deux baisses du tableau, les seuils sont 71,4 % à 5 m, 76,9 % à 10 m et 89,4 % à 20 m. À 30 m, même une anticipation parfaite laisse 8 ms de retard. À 20 m, ramener le coût du mauvais appui de 300 à 150 ms abaisse le seuil à 84,1 %. Cela donne un intérêt propre au freinage et à la correction.

Avec 95 % de lectures correctes, le gain moyen théorique est 127,5 ms. À 20 m, le joueur compense alors les 102 ms perdus. Réduire la course d’un mètre grâce au placement, sans aucune anticipation supplémentaire, lui fait gagner environ 112 ms. Le placement est supposé gratuit ici. Il faudra tester le risque de dégarnir une autre zone avant d’ajouter ces deux avantages.

## Simulation et interprétation

Le programme reprend 20 000 tirages communs par configuration. La marge entre l’arrivée de la menace et celle du défenseur de référence est uniforme entre −300 et +300 ms. La couverture est réussie si le défenseur arrive à temps. Cette distribution artificielle donne environ 50 % au témoin. Il ne s’agit pas d’un taux de plaquages réel. La course ne simule ni collision, ni virage, ni fatigue, ni réaction du porteur. Le programme est autonome.

Dans duels32.csv, profils 0, 1, 2 et 3 désignent respectivement la référence, la variation physique seule, la variation avec anticipation et la variation avec un mètre de placement favorable. Un retard négatif est une avance. Les paramètres du témoin sont répétés pour les comparaisons appariées. Dans lecture32.csv, possible vaut 0 si le seuil de précision dépasse 100 %.

## Étape de calibration

Recueillir à intervalles réguliers les temps sur 5, 10 et 30 m, le poste, les minutes jouées, les situations réellement rencontrées, les bonnes lectures et les coûts des erreurs. Distinguer entrée tardive dans les données et début de carrière. Suivre aussi les sorties de compétition et les absences. Estimer séparément la progression individuelle et la probabilité de rester observable. Comparer les résultats avec et sans pondération par cette probabilité. Tester expérience × diversité des situations et personnalité × réaction à l’erreur uniquement avec des mesures indépendantes. Ne pas imposer de bonus d’intelligence par anniversaire.

## Reproduction

C++17 et Python 3 sans dépendances. Les vérifications portent sur le code et la cohérence numérique des scénarios.

```sh
g++ -std=c++17 -Wall -Wextra -Werror -O3 compensation32.cpp -o test32
./test32
python3 verifier32.py
```
