# Rugby Manager 0.36 — Qui peut aider le titulaire écarté ?

**Proposition.** Quand une recrue prend la place du 10, offrir au manager un entretien individuel et la possibilité de solliciter un coéquipier que l’ancien titulaire écoute. Suivre ensuite les réactions du groupe sur plusieurs semaines. L’effet de chaque option doit dépendre des relations que le coach connaît réellement.

## Pourquoi séparer le capitaine et les autres leaders ?

[Fransen et coll., 2014](https://pubmed.ncbi.nlm.nih.gov/24660668/) ont interrogé 4 451 joueurs et entraîneurs de neuf sports. 44 % ne plaçaient le capitaine en tête d’aucun des quatre rôles étudiés, tactique, motivationnel, social et de représentation. Une [étude de quatre équipes de haut niveau](https://eprints.staffs.ac.uk/7311/1/Inter-team%20relations%20in%20elite%20team%20sport.pdf) distingue les communications en match et les personnes auxquelles les joueurs demandent conseil à l’entraînement. Ces résultats inspirent le choix du réseau. Ils ne mesurent pas l’effet d’un entretien en rugby.

## Expérience sur douze semaines

Les mêmes 1 000 vestiaires fictifs de 30 joueurs sont rejoués dans chaque configuration. Le 10 perd sa place pendant quatre semaines. Le joueur qui le remplace est initialement peu consulté. Le signal de mise à l’écart cesse ensuite. Les trois groupes de dix sont tirés au sort au départ. Leur existence est une hypothèse. La simulation ne fait pas émerger ces groupes à partir de conflits.

Dans chaque ligne du réseau, cinq sources de conseil sont initialement retenues. Un poids élevé de i vers j signifie que i écoute j. Il n’implique aucune réciprocité. En forte affinité, les scores de liens dans le même groupe sont multipliés par cinq avant sélection et normalisation. Dans le scénario dynamique, chaque semaine conserve 80 % des poids et ajoute 20 % de nouveaux poids. Les contacts évoluent indépendamment de la frustration. Les médiateurs sont désignés une seule fois à partir du réseau initial.

La tension de chaque joueur vaut la moitié de sa tension précédente plus la tension moyenne de ses contacts pondérée par sa sensibilité (0,75 à 1,25) et par un facteur de transmission (0, 0,20 ou 0,35). Le 10 reçoit en plus 0,25 chaque semaine pendant quatre semaines. Le calcul est simultané. On exprime les résultats sur 100. Il s’agit d’un indice expérimental, sans équivalence avec une probabilité de conflit ou de départ.

## Résultat principal à la quatrième semaine

Affinité forte, mise à jour des poids de 20 %, transmission 0,35, soutien 0,60. Chaque médiateur consacre un quart de son temps aux quatre joueurs qui l’écoutent le plus. L’effet sur chacun est proportionnel à son poids d’écoute. Le capitaine est désigné indépendamment des liens. Le leader central maximise la somme des poids reçus. Le relais entre groupes maximise les poids reçus hors de son groupe. Le proche est la personne que le titulaire écarté écoute le plus parmi les joueurs admissibles.

| Médiateur | Tension du 10 | Moyenne des 29 autres | Vestiaires où la moyenne des autres est inférieure à celle obtenue avec le capitaine |
|---|---:|---:|---:|
| Aucun | 47,58 | 1,147 | — |
| Capitaine | 47,29 | 1,137 | — |
| Joueur tiré au sort | 47,31 | 1,137 | 46,1 % |
| Leader central | 46,91 | 1,122 | 64,1 % |
| Relais entre groupes | 46,95 | 1,123 | 64,7 % |
| Proche du 10 | 44,33 | 1,058 | 93,2 % |

L’avantage moyen du proche sur le capitaine est de 3,0 points chez le 10 et seulement 0,079 point chez les autres. Le modèle donne directement plus de poids à une personne écoutée. Choisir le proche avec une connaissance parfaite de ces poids est donc favorable par construction. Les 93,2 % indiquent la fréquence d’un avantage, même infime.

Dans une autre hypothèse, un entretien agit directement sur le 10 en retirant 60 % de sa tension après chaque mise à jour des quatre premières semaines. L’indice du 10 atteint 12,57 et celui des autres 0,363. Le coefficient de l’entretien ne dépend pas du poids d’écoute et l’intervention vise une seule personne. Cette variante constitue un repère de simulation, sans comparaison empirique d’efficacité avec les médiateurs.

## La diffusion peut se poursuivre après l’incident

Sans intervention, les neuf autres membres du groupe du 10 passent de 2,92 à 2,83 puis 1,30 aux semaines 4, 8 et 12. Les vingt joueurs extérieurs passent de 0,35 à 0,63 puis 0,48. Le 10, lui, passe de 47,58 à 4,94 puis 1,38. Une seule moyenne pour tout le club masquerait le décalage. Sans affinité particulière, les deux moyennes à quatre semaines sont très proches, 1,17 et 1,16.

## Limites et prochaine vérification

Le nombre de contacts, la force de transmission et l’efficacité des interventions sont choisis pour l’expérience. Le test sans transmission vérifie que le mécontentement reste limité au titulaire. Les contrôles vérifient également les bornes et la normalisation des liens. La simulation ne mesure ni la jalousie, ni le prestige de la recrue en lui-même, ni l’effet sur le choix d’une passe. Il faut garder séparées la confiance technique et les relations de conseil.

Pour prolonger l’étude, masquer une partie des liens au manager et mesurer à partir de quel niveau d’erreur la sélection d’un médiateur cesse d’apporter un avantage. Ne pas donner automatiquement au moteur l’accès aux préférences privées d’un joueur.

## Reproduction

Exécuter `python3 vestiaire36.py` avec NumPy. Le fichier bilan36.csv comporte 588 lignes, soit 28 configurations, sept interventions et trois dates. Le budget 0 applique l’effet à tous les joueurs qui écoutent le médiateur, sans répartir son temps. Le budget 1 impose quatre destinataires et n’est testé que pour la transmission 0,35 et le soutien 0,60. Les colonnes de tension sont sur 100. moyenne_cumulee inclut les 30 joueurs depuis la première semaine. Le prototype est indépendant du moteur de jeu.
