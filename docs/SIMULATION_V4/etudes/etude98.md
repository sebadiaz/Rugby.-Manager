# Rugby Manager • 0.98 — Quel joueur relie le vestiaire ?

## Décision pour le moteur

Distinguer le joueur bien connecté, celui qui relie des groupes et le capitaine désigné. Leur influence dépend des autres chemins disponibles et de la capacité des partenaires à reprendre les échanges. Conserver ces propriétés dans le graphe social de chaque équipe. Ne pas attribuer une pénalité automatique de moral au départ du joueur le plus central.

## Résultats

Variation relative moyenne de la propagation d’un signal entre joueurs de groupes différents après un départ. Les valeurs sont calculées sur 120 vestiaires par type, à influence 0,4 et sans liens de tension. Chaque comparaison conserve les mêmes émetteurs et destinataires avant et après intervention.

| Vestiaire et report des échanges | Joueur aléatoire | Premier PageRank | Premier en intermédiarité |
|---|---:|---:|---:|
| Cloisonné, aucun report | −3,55 % | −8,75 % | −10,72 % |
| Cloisonné, report intégral | +1,79 % | +0,72 % | −3,09 % |
| Ouvert, aucun report | −3,04 % | −5,82 % | −5,58 % |
| Ouvert, report intégral | +2,01 % | +2,94 % | +2,65 % |

Dans les vestiaires cloisonnés sans report, le départ du premier intermédiaire réduit davantage la propagation que celui du premier PageRank dans 62 cas. L’inverse survient 16 fois. Les deux classements désignent le même joueur dans les 42 autres cas. Pour le départ de l’intermédiaire, les 10e et 90e centiles des variations sont −15,37 % et −6,73 %.

La mise sur le banc est simulée par une division par deux des poids des liens du joueur. Avec les mêmes paramètres, la variation pour l’intermédiaire atteint −8,11 % sans report et −1,23 % avec report intégral. Rien ne garantit qu’un remplaçant communique moins. Ce coefficient est une hypothèse.

## Protocole reproductible

240 réseaux synthétiques de 45 joueurs, avec trois groupes initiaux de 15. Les groupes ne représentent aucun club réel. La probabilité d’un lien est de 32 % dans un groupe et de 1,8 % ou 9 % entre groupes. Un anneau par groupe et deux liens entre groupes garantissent la connexité. Les poids sont compris entre 0,5 et 1,5.

PageRank utilise un facteur de 0,85. L’intermédiarité compte les plus courts chemins pondérés traversant chaque joueur, avec une longueur égale à l’inverse du poids. Le calcul suppose des chemins uniques, les poids étant continus. Une variante de Louvain regroupe les joueurs par modularité. Après appariement optimal aux groupes initiaux, l’accord moyen est de 99,57 % pour les vestiaires cloisonnés et 80,63 % pour les ouverts. Il mesure la récupération d’une structure imposée. L’analyse de propagation utilise les groupes initiaux.

Chaque joueur conserve la moitié du signal au tour suivant et ajoute une fraction α de la moyenne pondérée de ses voisins. α vaut 0,2 ou 0,4. On injecte une unité chez chaque joueur à tour de rôle et on cumule les réponses sur huit tours. Pour chaque retrait, le joueur concerné est exclu des sources et destinataires de référence. Sur le banc, il peut encore relayer le signal. Les deux variantes divisent les poids par le total des liens restants ou par le total initial. Sans report et avec des poids positifs, la diminution ou la stabilité est garantie par construction. Avec report, les partenaires restants peuvent acquérir davantage de poids.

Les liens de tension facultatifs relient 3,5 % en espérance des paires sans lien positif. Pour un signal négatif, ils fournissent un canal supplémentaire à demi-poids. Le modèle ne simule ni opposition de signe ni conflit réel. Leur activation dans les vestiaires cloisonnés à α = 0,4 ramène la baisse de 10,72 % à 6,93 % sans report pour le premier intermédiaire.

## Interprétation et limites

Le signal est abstrait. Une moindre diffusion pourrait freiner une démotivation ou limiter un encouragement. Les pourcentages ne mesurent ni moral, ni performance, ni probabilité de victoire. Les relations sont symétriques et fixes pendant huit tours. Il reste à tester des liens dirigés, des réactions distinctes aux signaux positifs et négatifs et une reconstruction progressive des relations après transfert.

Exécuter `python3 vestiaire98.py` avec NumPy, pandas et SciPy. reseaux98.csv donne les identifiants locaux et les communautés. essais98.csv contient 5 760 comparaisons. variation_pct correspond au report intégral et fixe_pct à l’absence de report. comparaison98.csv résume les deux hypothèses. bilan98.csv détaille uniquement le report intégral. Les tests contrôlent la connexité, la normalisation du PageRank, l’équivalence d’un départ et d’une suppression du nœud, et la monotonie sans report. Prototype indépendant du dépôt de jeu.
