# Rugby Manager • 1.20 • Le choix du 9 sous pression

## Décision pour le moteur

Le 9 évalue ce que chaque option permet encore de faire en cas de réussite, de conservation ou de perte. Le score et le temps disponible déterminent la valeur de ces issues. La personnalité peut ensuite déformer la perception des options ou donner un poids supplémentaire au risque de perdre le ballon. Éviter de compter le coût de la perte deux fois chez un agent censé maximiser ses chances de gagner.

## Six options à proximité des 22 adverses

On reprend 2 000 trios des 50 effectifs de test de la version 1.19. Chaque trio rencontre 50 configurations identiques entre scénarios, soit 100 000 situations synthétiques. Le 9 peut servir le 8, ouvrir sur le 10, partir lui-même, préparer une phase de conservation, tenter un coup de pied offensif ou servir le 10 pour un drop. Le tableau donne les choix qui maximisent la valeur calculée, en pourcentage des situations. Ce ne sont pas des taux de réussite des gestes.

| Minute et écart | 8 | Large | Départ 9 | Conserver | Pied offensif | Drop |
|---|---:|---:|---:|---:|---:|---:|
| 5, égalité | 31,58 | 35,56 | 23,58 | 5,82 | 3,27 | 0,20 |
| 60, −15 | 29,31 | 38,22 | 23,85 | 1,94 | 6,69 | 0,00 |
| 78, −2 | 31,64 | 35,17 | 23,44 | 6,22 | 2,71 | 0,82 |
| 78, −4 | 30,25 | 37,44 | 23,88 | 2,99 | 5,29 | 0,14 |
| Dernière possession, −2 | 18,56 | 25,08 | 15,33 | 1,15 | 0,00 | 39,88 |
| Dernière possession, −4 | 29,82 | 37,84 | 23,91 | 2,48 | 5,95 | 0,00 |

À la dernière possession, seule une action qui fait passer devant vaut directement une victoire. Conserver ouvre une dernière occasion supposée gagnante dans 25 % des cas. Le passage de la 78e à la 80e utilise deux fonctions différentes. La hausse brutale du drop dépend de cette convention. Il faut remplacer la rupture par une estimation continue des occasions restantes avant intégration.

## Distinguer peur et erreur de lecture

À −2 sur la dernière possession, sans récupération d’un drop manqué, les probabilités simulées sont les suivantes.

| Profil | Choix du drop | Perte immédiate sans marquer | Victoire modélisée |
|---|---:|---:|---:|
| Maximisation de la valeur | 39,88 % | 25,94 % | 41,86 % |
| Lecture perturbée | 38,41 % | 25,40 % | 41,14 % |
| Aversion supplémentaire à la perte | 29,04 % | 19,74 % | 41,52 % |
| Deux effets cumulés | 28,10 % | 19,53 % | 40,75 % |

Avec une récupération possible de 10 % puis de 25 % des drops manqués, le coût de l’aversion seule passe de 0,34 à 0,31 puis 0,26 point de victoire. La valeur de référence maximise par construction le critère utilisé pour juger les choix. L’expérience mesure le coût interne des écarts à cette règle. Elle ne démontre aucun effet causal de la pression réelle.

## Paramètre décisif à calibrer

À −2, faire varier de 10 % à 40 % la probabilité supposée de gagner après conservation fait passer la part des drops de 63,12 % à 21,18 %. En conservant la valeur centrale de 25 % mais en décalant la log-cote de réussite du drop de −0,6 ou +0,6, la part des drops va de 18,29 % à 64,78 %. Le zéro observé pour le pied offensif à −2 tient aussi au signal partagé de qualité de jeu au pied et aux équations de ce prototype. Aucune de ces fréquences ne devrait être imposée au moteur.

## Méthode et reproduction

Avant la dernière possession, la valeur est la logistique de la marge ajustée divisée par 1,5 + racine des minutes restantes. Les ajustements sont +1,6 pour la possession, −0,8 pour sa perte et +3 pour le drop. L’essai est valorisé à +5 ou +7 avec une transformation supposée réussie à 75 %. La pression perceptive ajoute aux valeurs un bruit normal d’écart-type 0,04. L’aversion retire 0,12 fois la probabilité de perte. Les deux effets sont testés indépendamment du chronomètre. Les trios apportent les qualités synthétiques du 8 et du 10. Les positions, la qualité du pied et les ouvertures sont représentées par des tirages gaussiens. Les trajectoires, pénalités et réactions des défenseurs ne sont pas simulées.

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 pression.py`. Le fichier situations.csv est repris de la version 1.19. Le fichier bilan.csv contient les variantes, les choix et la perte de valeur en points de pourcentage dans la colonne regret. Les contrôles vérifient les probabilités, la somme des choix, le regret nul du profil de référence et l’absence de drop choisi par ce profil sur la dernière possession à −4. Le dépôt C++ reste inchangé.
