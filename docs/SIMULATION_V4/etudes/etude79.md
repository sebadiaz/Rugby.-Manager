# Rugby Manager • 0.79 — Que vaut la prévision du recruteur ?

Sur 218 joueurs, pondérer l’écart de mètres par course selon le nombre de courses réduit de 24,3 % l’erreur quadratique moyenne sous racine (RMSE) par rapport à la reconduction brute. L’avantage sur une référence neutre est beaucoup plus incertain. Pour établir une liste courte, mesurer séparément la qualité du classement.

## Protocole

[Export du projet](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/percussion_joueurs.csv) repris de 0.78, sans exiger six feuilles par saison. On conserve les joueurs disposant d’au moins 20 courses admissibles chaque saison. La cible est l’écart entre les mètres par course observés et ceux attendus selon le contexte, en 2018–2019. Zéro signifie conforme aux attentes. Les indicateurs sources sont déjà ajustés sur la première saison, notamment pour le poste. Les modèles de contexte initiaux ne sont pas réestimés ici.

Pour chaque joueur, les paramètres du recruteur sont ajustés sur les autres joueurs de 2017–2018. Seuls son indicateur initial x, son numéro de poste et son volume initial n peuvent servir à sa prévision. Le modèle bayésien empirique suppose une aptitude normalement distribuée autour de μ et un bruit de variance inversement proportionnelle à n. Il prédit μ + n/(n+k) × (x−μ). Le rapport k entre variance de bruit par course et variance des aptitudes est estimé par vraisemblance restreinte avec moyennes par poste, ou vraisemblance avec μ fixé à zéro. L’hypothèse de variance commune est approximative.

## Prévoir les mètres par course

| Méthode | RMSE en m | Erreur absolue moyenne en m | Corrélation des rangs |
|---|---:|---:|---:|
| Reconduction brute | 1,153 | 0,814 | 0,340 |
| Moyenne par poste | 0,952 | 0,719 | −0,170 |
| Pondération selon le volume vers le poste | 0,904 | 0,685 | 0,195 |
| Moitié de l’écart brut | 0,914 | 0,678 | 0,340 |
| Zéro pour tous | 0,889 | 0,669 | indéfinie |
| Pondération selon le volume vers zéro | 0,873 | 0,658 | 0,335 |

Pour la dernière ligne, k médian vaut 422,5. Un écart initial de +1 m donne environ +0,09 m avec 40 courses et +0,32 m avec 200 courses. Ces valeurs ne sont ni des probabilités de réussite ni des coefficients de progression. Le modèle surestime encore la cible de 0,240 m en moyenne.

Intervalles à 95 % du gain de RMSE du modèle centré sur zéro, par 10 000 rééchantillonnages appariés des joueurs à prévisions fixes. Face au brut, +0,124 à +0,445 m. Face à zéro, −0,005 à +0,036 m. Face au demi-écart, −0,020 à +0,106 m. Le modèle centré a été ajouté après examen des premiers résultats. Une autre saison est nécessaire pour confirmer le choix. Les intervalles ignorent les dépendances entre coéquipiers, le réajustement et la sélection du modèle.

## Repérer les futurs meilleurs porteurs

Nombre de joueurs communs entre les premiers du classement prévu et les premiers du classement observé, sur le seul indicateur des mètres ajustés.

| Taille de liste | Brut | Pondération vers le poste | Pondération vers zéro |
|---|---:|---:|---:|
| 11 | 2 | 0 | 1 |
| 22 | 5 | 2 | 3 |
| 44 | 13 | 10 | 14 |

Le classement relatif des méthodes dépend de la taille de la liste. On ne peut pas déclarer une méthode supérieure pour recruter. Les joueurs disparus de la seconde saison ne sont pas évalués. Ces chiffres ne mesurent ni le potentiel à long terme ni les qualités défensives.

## Proposition pour le jeu

Afficher l’écart observé, le nombre de courses et une prévision prudente sur la fiche du recruteur. Pour une liste de 22, signaler ceux qui entrent uniquement dans une des deux listes brute et pondérée et demander une nouvelle observation dans le jeu. Tester ensuite si ces observations améliorent la sélection à budget constant. Garder la compétence du joueur indépendante de l’avis du recruteur.

## Reproduction

Exécuter `python3 recruteur79.py` avec NumPy, pandas et SciPy. previsions79.csv contient les valeurs par joueur. Dans bilan79.csv, les bornes delta_inf et delta_sup comparent chaque ligne au modèle bayes par poste. Les dernières lignes de controles79.txt comparent les références au modèle centre. Les axes dix et zero mesurent respectivement les écarts de fréquence des courses de 10 m ou plus et sans gain, en fractions. La méthode centrée sur zéro ne domine pas systématiquement sur ces autres axes.
