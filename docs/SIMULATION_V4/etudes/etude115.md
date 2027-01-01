# Rugby Manager • 1.15 • Comment un jeune gagne la confiance du 9

## Décision pour le moteur

Le statut de capitaine donne un poids initial à la parole du joueur. Ensuite, le 9 conserve pour chaque partenaire un historique d’annonces vérifiables. Il distingue le témoin d’origine du joueur qui relaie l’annonce. Le choix du capitaine et l’identité du partenaire le plus fiable sur une situation tactique peuvent ainsi diverger.

## Huit matchs, douze décisions par match

Dans le scénario stable, le capitaine donne un avis juste dans 60 % des cas et le jeune dans 85 %. Le 9 les estime initialement à 75 % et 62,5 %. Le mot jeune sert uniquement à identifier le joueur initialement moins écouté. L’âge ne détermine aucune aptitude. Après chaque action, un contrôle indépendant fournit la vérité avec une probabilité fixée, sans erreur quand il est disponible.

| Part des actions vérifiées | Jeune jugé plus fiable après huit matchs | Bon choix en cas de désaccord au huitième match |
|---|---:|---:|
| 10 % | 66,64 % | 63,07 % |
| 35 % | 97,20 % | 77,16 % |
| 100 % | 99,98 % | 78,55 % |

Il s’agit de la mémoire complète et des mêmes 5 000 séries par condition. Les égalités ne comptent pas comme un dépassement. La justesse en désaccord est mesurée avant la mise à jour, les égalités valent un demi-succès. Même si le 9 connaît les deux fiabilités, le jeune se trompe parfois lorsque les avis divergent. Le repère théorique est 0,85 × 0,40 / (0,85 × 0,40 + 0,15 × 0,60), soit 79,07 %.

## Quand les rôles s’inversent

Le capitaine est fiable à 85 % et le jeune à 60 % pendant les quatre premiers matchs. Ils échangent ensuite ces taux. Le 9 ne reçoit aucune alerte. On vérifie indépendamment 35 % des actions.

| Fin du match | Jeune devant avec mémoire complète | Jeune devant avec mémoire récente |
|---|---:|---:|
| 4 | 1,12 % | 7,34 % |
| 5 | 5,16 % | 44,46 % |
| 6 | 12,60 % | 72,66 % |
| 7 | 22,60 % | 85,22 % |
| 8 | 33,38 % | 88,64 % |

Au huitième match, le 9 tranche correctement 39,62 % des désaccords en mémoire complète et 70,85 % en mémoire récente. Quand le jeune est meilleur dès le début, la mémoire complète conserve l’avantage, avec 97,20 % de classements corrects contre 93,14 %. L’oubli réduit le retard de réaction et augmente le risque de révision injustifiée.

## Pourquoi un vote peut protéger une réputation erronée

Une autre méthode récompense chaque avis confirmé par un troisième joueur. Celui-ci est fiable à 75 % lorsqu’il observe indépendamment, mais il reprend parfois mot pour mot l’avis du capitaine. Dans ce test, le 9 ignore cette dépendance. Pour le scénario où le jeune est toujours meilleur, la probabilité exacte qu’il soit jugé strictement plus fiable après 96 décisions est donnée ci-dessous.

| Part de répétitions du capitaine | Probabilité de dépassement |
|---|---:|
| 0 % | 95,18 % |
| 10 % | 79,11 % |
| 20 % | 49,04 % |
| 30 % | 19,61 % |
| 50 % | 0,50 % |

Deux seuils sont à distinguer. Sur 96 décisions, à 20 % de copies, le jeune a déjà moins d’une chance sur deux de dépasser le capitaine. À long terme, l’écart attendu des confirmations par décision est 0,125 − 0,555 × taux de copie. Il devient négatif au-delà de 22,52 %. Le premier seuil dépend de l’avantage initial du capitaine et de la durée. Aucun de ces nombres n’est un seuil universel du rugby.

Le calcul exact compte les désaccords selon une loi binomiale de paramètre 0,43. Pour k désaccords, le jeune doit obtenir strictement plus de (k + 1) / 2 confirmations, car il part avec une confirmation de retard. Le script echo.py compare le calcul exact aux fréquences simulées.

## Méthode et limites

Chaque avis porte sur un choix binaire passe ou feinte, équiprobable. Les deux sources sont indépendantes conditionnellement à l’action. La confiance initiale est représentée par six succès sur huit pour le capitaine, cinq sur huit pour le jeune. Le contrôle neutre donne quatre sur huit aux deux. La mémoire récente multiplie par 0,95 à chaque décision les comptes de succès et d’échecs au-delà d’un succès et d’un échec de référence. Elle ajoute ensuite les preuves vérifiées. La demi-vie est d’environ 13,5 décisions, y compris les actions non contrôlées.

Le programme utilise la combinaison des rapports de vraisemblance de l’étude 1.14. Le score de Brier porte sur toutes les décisions. La colonne justesse_desaccord porte uniquement sur les annonces divergentes. Les trois profils comprennent aussi une égalité à 72 % de fiabilité réelle pour contrôler les classements trompeurs. Les six méthodes sont testées avec trois fréquences de vérification et deux taux de copie. Les tirages sont partagés entre méthodes. Une méthode fondée sur le vote ignore le contrôle indépendant et inversement.

Ces résultats sont synthétiques. Le modèle suppose une vérité observable après coup sans erreur de vérification et un changement brutal de fiabilité. Il n’estime aucune personnalité réelle, aucun effet de l’âge et aucune performance de plaquage. Il ne modifie pas le dépôt principal.

## Reproduction

Compiler avec `g++ -std=c++17 -Wall -Wextra -Werror -O2 test.cpp -o test115`, lancer `./test115 > essais.csv` puis `python3 echo.py`. Les fichiers confiance.hpp et partage.hpp contiennent les règles de mise à jour et de combinaison. essais.csv regroupe les résultats par match et echo.csv les probabilités exactes. Les colonnes jeune_devant et justesse_desaccord sont des pourcentages, les estimations de confiance et les probabilités de echo.csv sont des proportions.
