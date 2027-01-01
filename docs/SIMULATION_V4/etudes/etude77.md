# Rugby Manager • 0.77 — Que reste-t-il après le départ du coach ?

## Résultat principal

À quantité de travail égale (25 séances de chaque type), terminer par la lecture du soutien réduit les erreurs de décision dans le scénario central. L’écart dépend beaucoup du taux d’oubli fixé dans le modèle.

| Perte hebdomadaire des acquis | Confiance puis lecture | Lecture puis confiance | Alternance |
|---|---:|---:|---:|
| 0 % | 8,79 % | 8,86 % | 8,87 % |
| 1 % | 10,86 % | 12,82 % | 11,64 % |
| 4 % | 14,76 % | 17,12 % | 15,64 % |

Taux de choix sous-optimaux après dix semaines sans correction. Les résultats décrivent une expérience numérique. La diminution du bruit perceptif est programmée. Le lien entre exercice et progression reste à mesurer sur le terrain.

## Comparaison dans la durée

Trois saisons simplifiées de 20 semaines. Changement de méthode après la première saison pour CT et TC. Arrêt des séances après la semaine 50. Oubli hebdomadaire de 1 % des acquis. Chaque joueur commence avec le même état dans chaque variante. Le taux moyen initial est de 18,77 %.

| Programme | Semaine 20 | Semaine 40 | Semaine 50 | Semaine 60 |
|---|---:|---:|---:|---:|
| CC — confiance | 18,43 | 18,50 | 18,47 | 18,44 |
| TT — lecture | 11,79 | 10,13 | 9,81 | 10,54 |
| CT — confiance puis lecture | 18,43 | 10,67 | 9,31 | 10,37 |
| TC — lecture puis confiance | 11,79 | 12,30 | 13,01 | 13,64 |
| Sans séance | 18,77 | 18,77 | 18,77 | 18,77 |

Le léger avantage moyen de CT sur TT à la fin masque une forte hétérogénéité. Seuls 84 joueurs sur 192 font strictement mieux avec CT. À 4 % d’oubli, TT devance CT en moyenne. CT25 et TC25 déplacent le changement à la semaine 25 pour contrôler la quantité. Dans le scénario central, CT25 devance TC25 chez les 192 joueurs simulés. Ils partagent les mêmes scènes et les mêmes règles.

## Protocole reproductible

Lancer python3 saisons77.py avec pandas et NumPy dans le répertoire décompressé. Le script génère joueurs77.csv et bilan77.csv. Le premier détaille 192 profils × 8 programmes × 3 oublis × 5 dates × 2 scores. Le second regroupe les moyennes par programme. Le champ erreurs est un pourcentage. Le champ perte mesure des points de probabilité de victoire par occasion.

Les contacts synthétiques de 0.76 sont repris avec vision partielle et sans avance défensive. Parmi les 3 942 occasions visibles où une passe est possible et la protection déboucherait sur un ruck, 2 779 servent aux exercices et 1 163 aux évaluations sur 1 000 scènes distinctes réservées. Les deux réalisations d’une même scène restent ensemble. Les tests répètent le même panel sans alimenter l’apprentissage.

Chaque profil a un biais initial de −10, 0 ou +10 points, une vitesse v uniforme de 0,6 à 1,4 et une affinité a pour la lecture de 0,25, 0,50 ou 0,75. La réceptivité aux corrections vaut 1 − a par hypothèse. Les états z (maîtrise de la lecture) et c (correction du biais) démarrent à zéro et sont multipliés chaque semaine par 1 moins le taux d’oubli, avant séance.

- T fait évoluer z de 0,12 × v × a × (1 − z). L’amplitude de l’erreur temporelle passe de ±250 ms à ±50 ms à maîtrise complète.
- C ajuste c de 0,28 × v × (1 − a) × la moyenne de 16 écarts entre résultat binaire et probabilité prévue. Cette correction globale simplifie la méthode par tranches de 0.76. Elle peut aussi compenser une erreur de perception.
- Le joueur ajoute biais et correction à la probabilité issue du décalage temporel perçu et borne le tout entre 0 et 1. La technique reste constante.

Au score de −4 ou +4 à la 75e minute, chaque contexte pèse moitié. Le seuil de passe h vaut respectivement 0,34 ou 0,85 selon les hypothèses de 0.75. Une erreur est un désaccord avec la décision fondée sur la probabilité interne p du simulateur. Son coût vaut 25 × |p − h| points, avec zéro en cas de bon choix.

## Limites et application

Le changement de coach se limite au contenu du travail. Le changement de personne, la confiance relationnelle, les automatismes collectifs, la fatigue et la pression ressentie n’ont aucun effet propre dans cette version. Les exercices T et C ont des mécanismes différents et leur efficacité relative est imposée en partie par les paramètres. Aucun classement réel des méthodes ne peut en être déduit.

Dans le moteur, conserver séparément z et c lors d’un changement de staff. Pour calibrer l’oubli, faire annoncer le moment d’arrivée d’un soutien et la probabilité de réussite sur des clips arrêtés, immédiatement après formation, puis à deux, six et dix semaines. Utiliser des séquences inédites de difficulté comparable à chaque évaluation. Estimer séparément la dégradation de la précision temporelle et celle de la confiance.
