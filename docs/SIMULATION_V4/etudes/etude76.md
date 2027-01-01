# Rugby Manager • 0.76 — Lire le soutien et corriger sa confiance

À technique constante, une meilleure estimation du moment où arrive le soutien permet de conserver de l'initiative en fin de match. Cette étude porte uniquement sur des contacts synthétiques. Elle ne mesure aucun effet réel d'un entraîneur.

## Expérience

Les 22 569 lignes de contacts72.csv décrivent 7 382 scènes. On prend la première variante de chaque scène avant filtrage, puis deux réalisations aléatoires (73 et 173) du contact de la version 0.75. Seuls restent les cas où la passe est possible, le partenaire visible et la protection déboucherait sur un ruck. Cette dernière condition est connue du simulateur et simplifie la décision. Les taux s'appliquent à ces seuls cas.

À la 75e minute, le ruck conserve le ballon dans 85 % des cas. En cinq minutes, une seule marque de sept points est possible. La chance de marquer vaut 25 % après passe réussie et 10 % après ruck conservé. Une perte donne 25 % de risque d'encaisser. Pour une probabilité de réussite p, la valeur de la passe moins celle du ruck en probabilité de victoire vaut 0,25 × (p − seuil). Le seuil est 0,34 à −4 et 0,85 à +4. Le joueur passe si son estimation dépasse ce seuil.

La précision technique suit la formule de 0.75. Le joueur estime le décalage temporel du soutien avec une erreur uniforme de ±250 ms en vision partielle, ou ±50 ms en lecture affinée. Ces deux conditions utilisent exactement les mêmes occasions visibles (probabilité de visibilité de 65 %), les mêmes résultats potentiels et les mêmes tirages d'erreur redimensionnés. Le contrôle « nette » combine ±50 ms et visibilité de 95 %. On ajoute à l'estimation un biais de −10, 0 ou +10 points, puis on borne entre 0 et 1. L'avance défensive vaut 0 ou 150 ms.

## Apprentissage

Dans chaque tranche de dix points d'estimation, on ajoute à la prévision une fraction alpha de la somme des résidus (succès observé moins prévision) divisée par le nombre d'exemples augmenté de 12 pour limiter les corrections sur petits effectifs. Alpha vaut 0, 0,5 ou 1. C'est l'intensité de la correction en une étape. Elle ne mesure pas une vitesse individuelle d'apprentissage.

- brut — aucune correction.
- match — seules les passes que le profil initial aurait tentées alimentent l'apprentissage.
- atelier — toutes les options sont essayées en exercice simulé.
- defenseur — même atelier avec des tranches distinctes selon l'arrivée d'un deuxième défenseur.

Les volumes diffèrent entre match et atelier. Le contraste mélange donc quantité et diversité des exemples. Les 30 découpages aléatoires réservent environ 35 % des scènes au test, en gardant les deux réalisations d'une scène dans le même groupe. Ce sont des réutilisations du même corpus.

## Résultats à +4

Profil surestimant sa réussite de 10 points, sans avance défensive. En moyenne, 1 382 occasions testées dans 1 201 scènes par découpage.

| Lecture et apprentissage | Passes (%) | Choix sous-optimaux (%) | Perte de probabilité de victoire (points par occasion) |
|---|---:|---:|---:|
|Partielle, brut|20,32|19,71|0,726|
|Partielle, atelier à 50 %|8,87|14,41|0,357|
|Partielle, atelier à 100 %|0,00|10,39|0,139|
|Partielle, atelier à 100 % avec défenseur|0,17|10,56|0,150|
|Affinée, brut|19,16|8,77|0,141|
|Affinée, atelier à 100 %|12,36|3,84|0,033|

À −4, le même profil passe de 20,47 % de choix sous-optimaux sans correction à 20,78 % après correction complète en vision partielle, puis à 4,75 % en lecture affinée avec correction complète. Une meilleure estimation moyenne peut donc dégrader le choix près du seuil.

Avec correction complète en atelier, la lecture affinée réduit la perte moyenne dans les 360 comparaisons appariées (30 découpages × 2 avances défensives × 3 biais × 2 scores). Cette régularité dépend directement de l'erreur réduite par construction. Elle ne démontre pas qu'un exercice réel produirait cette réduction.

## Pour le moteur

Garder séparés le bruit de perception du soutien, le biais de confiance et l'amplitude de mise à jour après retour du coach. Le joueur doit décider à partir de sa perception. Seul l'évaluateur compare au choix optimal du simulateur. La prochaine mesure utile serait une estimation du temps d'arrivée annoncée par le joueur sur vidéo arrêtée, comparée au temps observé, avant et après exercice sur des séquences différentes.

## Reproduction

Dans le dossier décompressé, exécuter `python3 apprentissage76.py` avec NumPy et pandas. resultats76.csv contient les moyennes et repetitions76.csv les 30 découpages. erreur_p est l'erreur absolue moyenne en points, erreurs_choix le pourcentage de désaccord avec la décision fondée sur p et perte_WP la moyenne de 25 × |p − seuil| sur les erreurs avec zéro pour chaque bon choix, en points de probabilité.
