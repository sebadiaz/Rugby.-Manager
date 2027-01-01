# Rugby Manager • Expérience 100
## Après trois défaites, faut-il laisser le 9 changer l’annonce du 10 ?

Le 10 demande d’ouvrir. Si la défense ferme le couloir avant la sortie du ballon, le 9 doit pouvoir revoir ce choix. Le modèle oppose deux situations où la bonne réponse est connue, maintenir l’annonce ou s’en écarter. La qualité d’exécution du geste est hors du test.

### Résultats de la variante qui sépare progression et obéissance

Leader neutre, mémoire de 0,50, débriefing maximal dans l’échelle simulée. Probabilité moyenne calculée du choix adéquat.

| Situation | Consigne stricte | Consigne souple |
|---|---:|---:|
| Avant la série, annonce valable | 90,60 % | 82,14 % |
| Avant la série, annonce à modifier | 56,57 % | 73,81 % |
| Après trois défaites, annonce valable | 82,08 % | 68,19 % |
| Après trois défaites, annonce à modifier | 39,31 % | 57,03 % |

Si q est la part des annonces à modifier, le score moyen est (1 − q) × conforme + q × adaptation. À coût d’erreur égal, la consigne souple passe devant au-delà de 32,93 % avant la série et 43,94 % ensuite. Le seuil après la série varie de 40,14 % à 47,46 % selon la mémoire de tension. Il s’agit d’une propriété des coefficients choisis. Le taux réel de changements nécessaires reste inconnu.

### Personnaliser l’autonomie

Avec la mémoire centrale après trois défaites, le seuil est de 39,61 % pour une lecture tactique supérieure à 0,5 et de 47,91 % pour le reste. Pour une sensibilité au stress supérieure à 0,5, il vaut 46,52 % contre 41,35 % pour les autres. Ces découpages se recoupent. À 43 % d’annonces à modifier, la recommandation diffère donc selon la lecture tactique. La simulation fait passer chaque joueur par le même exercice générique, sans échantillon spécifique de demis de mêlée.

Quand le leader cesse de relayer sa tension au lieu de la transmettre au double, l’adaptation en consigne souple passe de 56,81 % à 57,25 %. Le leader agit ici uniquement sur ses voisins directs puis par propagation. Aucun discours collectif ni effet de prestige n’est simulé.

### Contrôle du biais d’apprentissage

Avec une consigne stricte, sans débriefing, l’adaptation atteint 33,85 %. Avec débriefing maximal, elle tombe à 31,98 % si chaque progrès renforce aussi l’obéissance. Elle monte à 39,31 % si la progression améliore uniquement la lecture. Le signe dépend du choix de modélisation. Pour le jeu, conserver séparément maîtrise, autonomie et pression. Le débriefing représente le contenu pédagogique supposé efficace. On ne peut en déduire un effet des années d’expérience du coach.

### Méthode et reproduction

Les 240 réseaux de l’étude 99 comportent 45 joueurs. Pour chaque graine, les deux structures partagent les mêmes profils individuels. Sensibilité, lecture, apprentissage et autonomie suivent quatre tirages indépendants bêta(2,2). Le joueur de plus forte intermédiarité sert de leader. Les moyennes portent sur les 44 autres, puis sur les réseaux à poids égal.

La tension initiale est nulle. Chaque défaite ajoute 0,12 + 0,32 × sensibilité à une fraction de la tension précédente (0,25, 0,50 ou 0,70) et à 0,25 fois la moyenne pondérée des tensions transmises par les voisins. Le leader transmet zéro, une ou deux fois sa tension. Le résultat est borné entre zéro et un. Les défaites sont imposées. Les contrôles vérifient que le profil du leader n’a aucun effet avant la deuxième défaite.

La probabilité est la logistique d’un score de lecture augmenté du poids de la consigne si elle est valable et diminué du même poids sinon. Ce compromis est imposé par construction. Les scripts donnent les équations exactes. Les chiffres sont des espérances synthétiques, sans observations de matchs ni tests de significativité.

Installer avec `python3 -m pip install -r requirements.txt`. Lancer `python3 crise.py` pour la variante couplée (moyennes.csv, seuils.csv, details.csv) puis `python3 independant.py` pour la variante dissociée (independant.csv, seuils_independants.csv). Les colonnes conforme et adaptation sont des probabilités entre 0 et 1. Les détails par réseau couvrent le scénario central après trois défaites de la première variante.

### Test terrain proposé

Figer les images à la sortie du ruck avant de voir la décision. Faire coder indépendamment par deux entraîneurs l’annonce connue, les options encore disponibles et l’intérêt de changer. Garder une catégorie indéterminée si l’annonce est inaudible. Distinguer une mauvaise lecture d’une passe techniquement manquée. Pour estimer l’effet de la pédagogie, comparer des exercices équivalents, avec débriefing tactique ou simple répétition, en alternant leur ordre entre groupes.
