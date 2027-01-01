# Rugby Manager 0.56 — Quand ignorer sa mémoire ?

## Décision de conception

Le 8 conserve une estimation du placement initial du 12. Séparer sa vitesse de mise à jour de la confiance accordée au souvenir. Les essais suggèrent aussi de mesurer la régularité des placements adverses avant d'utiliser cet historique.

## Expérience

Le mouvement et les contacts viennent de agents55.cpp, mode 7. Le 8 glisse sur appel ou indice visuel seulement si la position latérale estimée du 12 est sous 9,5 m. Le 12 commence entre 6,9 et 8,7 m en position resserrée, quatre mètres plus loin en position large. Son placement observé ajoute une erreur uniforme de ±1 ou ±2 m. Ce changement de bruit touche uniquement le jugement du 8 sur le 12.

Chaque série contient 24 actions. L'ordre 0 passe du jeu resserré au large après 12 actions. L'ordre 1 inverse cette succession. L'ordre 2 tire chaque placement à pile ou face. Les autres paramètres sont retirés à chaque action, y compris l'état du 9. Seule la mémoire du 8 persiste. Deux graines, 4 000 séries par graine et condition, mêmes tirages pour les quatre stratégies. Les conditions réutilisent les mêmes nombres aléatoires. Au total 4 608 000 évaluations de phases appariées.

- 0. Lecture de la position actuelle seule.
- 1. Mémoire lente, mise à jour de 15 % de l'écart à chaque nouvelle observation.
- 2. Mémoire rapide, mise à jour de 65 %.
- 3. Mémoire rapide avec priorité à la vue si l'écart absolu dépasse 2,5 m. Ce seuil est expérimental.

Les stratégies à mémoire mélangent à parts égales observation actuelle et mémoire antérieure, sauf à la première action et en cas de priorité à la vue. La mémoire est actualisée après la décision, même en cas de désaccord. Le résultat du plaquage n'entre pas dans cette mise à jour.

## Franchissements à 10 m en pourcentage

Moyennes pondérées sur les 24 actions et les deux graines. Une valeur basse favorise la défense.

| Erreur | Ordre | Vue | Lente | Rapide | Priorité à la vue |
|---|---|---:|---:|---:|---:|
| ±1 m | Resserré puis large | 7,668 | 7,725 | 7,719 | 7,666 |
| ±1 m | Large puis resserré | 7,658 | 7,858 | 7,753 | 7,667 |
| ±1 m | Aléatoire | 7,696 | 7,906 | 8,174 | 7,783 |
| ±2 m | Resserré puis large | 7,837 | 7,838 | 7,774 | 7,762 |
| ±2 m | Large puis resserré | 7,821 | 7,946 | 7,775 | 7,753 |
| ±2 m | Aléatoire | 7,868 | 8,135 | 8,439 | 7,993 |

La mémoire rapide avec priorité à la vue gagne environ 0,07 point dans les deux scénarios structurés à ±2 m. Le bénéfice disparaît pratiquement à ±1 m. En ordre aléatoire, la lecture immédiate fait mieux dans les deux cas.

## Zoom sur le changement

Graine 56, ordre 0, erreur ±2 m. Sur les actions 5 à 12, la mémoire lente réduit les franchissements de 0,238 point par rapport à la vue seule (IC 95 % de −0,297 à −0,179). Sur les actions 13 et 14 elle ajoute 1,450 point (1,170 à 1,730). Pour la mémoire rapide avec priorité à la vue, ce surcoût tombe à 0,238 point (0,110 à 0,365). Avec la graine 156, il est de 0,163 point (0,045 à 0,280).

## Reproduire

Dans le dossier extrait, conserver prior.txt issu de la version 0.55.

```sh
g++ -std=c++17 -Wall -Wextra -Werror -O3 memoire56.cpp -o sim
./sim > nouvelle_serie.csv
diff resultats56.csv nouvelle_serie.csv
```

Le CSV fournit les fenêtres inclusives, le taux de franchissements, la différence en points contre la lecture immédiate et la fréquence de glissade du 8. Les intervalles à 95 % utilisent la moyenne des différences appariées par série ±1,96 erreur standard sur 4 000 séries, sans correction pour comparaisons multiples. Ils quantifient la variation des tirages dans le modèle uniquement. Le code de la version précédente est joint à titre de comparaison.

## Portée

Cette expérience porte sur la mémorisation du placement. Les effets de l'entraîneur, la fatigue cumulative, la réaction après un échec et le partage de l'information avec le 7 restent à isoler. Avant de généraliser, tester une mémoire pondérée par la régularité des dernières observations sur des adversaires qui changent de rythme à des moments imprévisibles.
