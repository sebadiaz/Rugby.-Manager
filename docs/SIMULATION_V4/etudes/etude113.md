# Rugby Manager • 1.13 • Que faire quand le défenseur perd le fil ?

## Un défaut de décision corrigé dans le prototype

Le modèle de Markov estime la probabilité d’une feinte selon la dernière action du 9. Sans action précédente connue, il estime cette probabilité à 50 %. Or le seuil de départ au large est légèrement supérieur à 50 % dans le modèle frais et encore plus élevé en fatigue. Le défenseur choisit donc systématiquement le large quand il ne sait rien. Un adversaire qui observe ce comportement peut l’exploiter.

La stratégie repli garde la mémoire de Markov mais tire une réponse mixte quand l’action précédente manque ou que sa suite n’a encore jamais été observée. La probabilité du tirage vient du jeu à somme nulle décrit plus bas.

### Couverture face au 9 adaptatif

| Observations du défenseur | Markov | Markov avec repli | Tirage mixte seul |
|---|---:|---:|---:|
| Complètes et correctes | 39,33 % | 42,13 % | 43,28 % |
| 30 % absentes, 20 % des autres inversées | 28,08 % | 40,43 % | 43,28 % |
| Aucune observation | 18,61 % | 43,28 % | 43,28 % |

En information dégradée, le défenseur passe de 71,0 % à 37,4 % de départs francs. Le 9 réagit et sa fréquence de feinte tombe de 79,6 % à 69,8 %. Le gain de couverture de 12,34 points inclut cette réaction. Les deux agents ne rejouent donc pas une séquence identique.

### Quand le repli coûte des occasions

Sous la même dégradation, le repli fait passer la couverture de 47,31 % à 46,17 % face à une alternance probable. Contre une habitude stable, la mémoire longue atteint 54,58 %, contre 43,38 % pour le tirage mixte. Après inversion à la pause, la mémoire récente atteint 49,32 %, contre 43,40 % pour le tirage mixte. Le choix dépend donc de la structure observable de l’adversaire.

## Équilibre de Nash du duel isolé

La défense cherche à atteindre la cible à temps et l’attaque à l’éviter. Le 9 choisit passe ou feinte. Le défenseur choisit parmi onze engagements latéraux, de 0 à 100 % par pas de 10 %. Les deux choisissent simultanément, sans connaître la géométrie exacte du tirage. Les gains sont les fréquences de couverture simulées de l’étude 1.11, lot 0, rayon de 60 cm, retard maximal de correction de 90 ms.

| Défenseur | Feintes du 9 | Départs francs | Attentes | Valeur défensive |
|---|---:|---:|---:|---:|
| Frais | 50,70 % | 25,73 % | 74,27 % | 46,92 % |
| Fatigué | 63,77 % | 25,42 % | 74,58 % | 32,16 % |

Le solveur minimise le meilleur gain défensif parmi les onze droites de gain selon la fréquence de feinte. Il maximise également le pire gain de chaque mélange de deux engagements, en incluant les réponses pures. Les deux valeurs coïncident à moins de 10⁻⁹. Sur le lot 1 indépendant, les garanties empiriques des deux joueurs encadrent la valeur entre 47,23 et 47,35 % à l’état frais et entre 32,48 et 32,67 % en fatigue. Ces bornes ne sont pas des intervalles de confiance.

L’équilibre dépend des informations disponibles. Si les deux joueurs connaissent la zone de distance et de délai du receveur, les zones 1 et 2 admettent une solution où le défenseur attend et le 9 feinte toujours. La zone 5 admet un mélange d’attente et d’engagement à 10 %. Les neuf zones correspondent à trois classes de distance et trois classes de délai de la version 1.11. Les duels répétés utilisent uniquement les matrices globales.

## Expérience sur 80 minutes

Chaque combinaison utilise 10 000 matchs de 16 duels, avec fatigue aux quatre derniers. Les conditions réutilisent les mêmes graines. Le 9 est stable (20 ou 80 % de feintes), inverse ces habitudes à la pause, alterne avec probabilité 80 %, s’adapte aux départs observés ou joue la fréquence d’équilibre de la période. Le 9 adaptatif utilise une mémoire avec rétention de 0,7 et choisit 80 % de feintes si la fréquence estimée de départ au large dépasse la fréquence mixte, 20 % sinon.

Seul le défenseur subit les observations manquantes ou inversées, après le duel. L’absence coupe la chaîne de transitions sans effacer les comptes. Une observation inversée est enregistrée comme vraie. Le 9 observe parfaitement les choix du défenseur. L’erreur ne modifie pas directement la mécanique du duel en cours. Les modèles longue et récente utilisent des comptes bêta initialisés à un succès et un échec, avec une rétention de 1 et 0,7. Le modèle hybride mélange à parts égales décision récente et tirage mixte.

Les paramètres sont synthétiques. Le modèle ne simule ni plaquage ni gain territorial. Le calcul d’équilibre concerne un duel isolé et sa matrice moyenne. Il ne prouve aucune optimalité sur un match complet. Le prototype C++ est séparé du dépôt principal.

## Reproduction

Lancer `python3 equilibre.py`, compiler avec `g++ -std=c++17 -Wall -Wextra -Werror -O2 duel.cpp -o duel`, puis exécuter `./duel > bilan.csv` et `python3 controle.py`. Les fichiers essais.csv et zones.csv sont les entrées de la version 1.11. equilibres.csv contient des proportions. Dans bilan.csv les colonnes manque et erreur sont des proportions, les trois dernières des pourcentages. Le contrôle vérifie les 180 lignes, l’invariance du tirage mixte aux erreurs et l’égalité exacte du repli avec cette stratégie en absence totale d’observations.
