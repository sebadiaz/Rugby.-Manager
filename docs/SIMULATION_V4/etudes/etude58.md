# Rugby Manager 0.58 — La confiance du 7 envers le 8

## Ce que coûtent trois annonces erronées

Le même 7 rejoue les mêmes phases dans deux histoires. Le 8 se trompe trois fois dans l'une et annonce correctement le placement du 12 dans l'autre. Les 24 annonces suivantes sont exactes dans les deux cas. Un écart positif signifie davantage de franchissements à 10 m après les erreurs. Les deux graines ont le même poids.

| Mode | Confiance après 3 erreurs | Annonces exactes pour atteindre 85 % | Écart actions 4 à 6 | Écart actions 4 à 27 |
|---|---:|---:|---:|---:|
| 0 Fixe | 90 % | Déjà atteint | 0 | 0 |
| 1 Perte rapide, retour lent | 24,72 % | 16 | +0,925 pt | +0,418 pt |
| 2 Perte lente, retour lent | 65,61 % | 8 | +0,372 pt | +0,173 pt |
| 3 Perte rapide, retour rapide | 24,72 % | 4 | +0,764 pt | +0,137 pt |
| 4 Jugement sur le résultat | 86,65 % en moyenne | Variable | +0,003 pt | +0,003 pt |

Le mode 2 amortit mieux les premières actions que le mode 3. Sur 24 actions le classement s'inverse. Pour le mode 1, le taux passe de 6,244 % à 7,169 % lors des trois premières bonnes annonces. Sur les 24 actions, il passe de 6,264 % à 6,682 %. Le mode 4 distingue à peine les deux histoires. Sa confiance moyenne redescend pourtant à 80,78 % après les 24 bonnes annonces, car il pénalise aussi les franchissements sans rapport avec la justesse du message.

## Règles choisies

La confiance C démarre à 0,90. Après une erreur, C devient C × (1 − baisse). Après une bonne annonce, C devient C + hausse × (1 − C). Les couples baisse et hausse valent respectivement (0,35 et 0,10), (0,10 et 0,10), (0,35 et 0,35) pour les modes 1 à 3. Le mode 4 applique les coefficients du mode 1 au résultat collectif. Ces coefficients et le seuil de 85 % sont des choix exploratoires. Les délais de retour en découlent arithmétiquement.

Le 12 commence au large ou serré avec probabilités égales. Le 8 transmet avant chaque action une indication binaire reçue sans perte. Les erreurs sont imposées en inversant cette indication. Le 8 conserve sa propre perception bruitée pour ses déplacements. Le 7 aide si le message indique le large et qu'un tirage uniforme est inférieur à C. Sinon il décide localement. Le 9 ne reçoit aucune nouvelle alerte. Après chaque phase les modes 1 à 3 ont accès à la catégorie réelle du placement initial, hypothèse de vérification parfaite. Les états du 9 sont retirés à chaque phase. Seule la confiance du 7 persiste.

## Contrôles et reproduction

Deux graines × 6 000 séries × 27 phases donnent 324 000 situations. Deux réponses physiques par situation sont calculées avec le moteur 0.57, puis réutilisées pour les cinq modes et les deux histoires. Le témoin fixe a exactement le même taux après la troisième phase dans les deux histoires. Les fenêtres 4–6, 7–9, 10–15 et 16–27 sont aussi regroupées en 4–27.

Le CSV donne les intervalles à 95 % des différences contre le mode fixe au sein de chaque histoire, par graine, sur les moyennes appariées des 6 000 séries. Ils ne concernent pas les différences entre histoires du tableau. Pour reproduire dans le dossier extrait, exécuter les commandes suivantes.

```sh
g++ -std=c++17 -Wall -Wextra -Werror -O3 confiance58.cpp -o sim
./sim > controle.csv
diff mesures58.csv controle.csv
python3 bilan58.py
```

## Décision de conception

Conserver séparément la précision vérifiée du message, la décision du 7 et le résultat défensif. Si l'information est invérifiable, tester une suspension de la mise à jour. Le prototype favorise déjà l'aide du 7 dans plusieurs configurations. Il ne permet pas de déduire une personnalité optimale, ni un effet de la pression ou du coaching. Ces résultats ne sont pas calibrés sur des joueurs réels.
