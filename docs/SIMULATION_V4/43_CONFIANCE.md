# 43 — Le 9 revient-il vers un partenaire après une erreur ?

**Le corpus ne permet pas de conclure à une perte de confiance.** En deuxième saison, après avoir reçu la balle du 9 et fait une passe incomplète, le partenaire reçoit à nouveau 16 fois sur 76 à la prochaine passe exploitable du 9 (21,1 %). Après une passe complète de ce partenaire, on observe 516 retours sur 1 790 (28,8 %). La différence brute de −7,8 points se réduit dans les comparaisons à duo et match identiques.

## Comparer les mêmes joueurs dans le même match

Chaque erreur compte une fois. Ses témoins sont les autres occasions du même match où le même 9 sert le même partenaire et où celui-ci réalise le même type de geste sans l’erreur étudiée. On calcule la moyenne des témoins pour chaque erreur avant de moyenner les écarts. Les témoins peuvent précéder ou suivre l’erreur. Les analyses de cette section concernent les passes du partenaire.

| Saison et fenêtre | Erreurs appariées | Retour après passe incomplète | Témoins | Écart en points, IC à 95 % par match |
|---|---:|---:|---:|---:|
| 2017–18, passe suivante | 51 | 37,3 % | 41,3 % | −4,1 [−17,4 à +9,4] |
| 2018–19, passe suivante | 55 | 27,3 % | 30,6 % | −3,3 [−14,8 à +8,4] |
| 2018–19, première des trois observables | 32 | 28,1 % | 28,7 % | −0,6 [−17,8 à +18,4] |
| 2018–19, au moins une des trois | 32 | 71,9 % | 66,2 % | +5,6 [−11,8 à +24,2] |

Les deux dernières lignes suivent exactement les mêmes cas. Une récupération progressive de la confiance reste indémontrée. Pour une erreur en course, seuls 24 cas appariés permettent de mesurer le retour immédiat en 2018–19, avec un écart de −4,2 points [−17,4 à +8,7].

## Contrôle du contexte

Entraîner séparément pour chaque horizon une régression logistique sur 2017–18, sans indicateur d’erreur. La référence inclut les identités du 9, du receveur et du duo, le club, le poste, le type de geste, le délai, le changement de possession ou séquence selon les identifiants, la zone, la bande latérale et le rang de phase de la prochaine passe. Les interactions poste × zone et poste × geste complètent le modèle. Le délai et la position suivante sont connus après l’erreur et peuvent en découler. Ce calcul compare des situations observées et ne prédit pas au moment de la faute.

Pour la prochaine passe, 4 001 cas d’apprentissage et 3 443 cas de test sur 112 matchs et 37 numéros 9. Après une passe incomplète du partenaire, l’écart des résidus moyens vaut −7,3 points [−17,2 à +2,4] par match. Après une erreur en course, il vaut −0,3 point [−6,3 à +7,5]. Les intervalles reposent sur 10 000 rééchantillonnages à modèle fixe. Les fenêtres peuvent se chevaucher.

## Limites et usage en simulation

- Reprise des [filtres du réseau de passes](33_RESEAU.md) sur les titulaires de première période avant les changements détectés. On retient les passes complètes du maillot 9, toutes phases confondues. Le partenaire probable est l’auteur du geste immédiatement suivant dans la même phase sous cinq secondes. Sa passe est codée 174 ou 169, sa course porte le résultat 119 ou un autre résultat. Une passe incomplète ne désigne pas le responsable.
- On suit les prochaines passes complètes identifiables du 9 dans les 300 secondes après le geste, avec chronologie stricte. Sur 164 erreurs initiales en deuxième saison, 118 permettent de suivre une passe et 72 en permettent trois. Les autres cas restent inconnus. Le dénominateur exclut notamment les passes dont la destination est illisible.
- Mesurer la disponibilité réelle du partenaire demanderait sa position, la ligne de passe, les défenseurs et les autres solutions. Dans le moteur, journaliser les options réalisables avant le choix et leur qualité. Éviter un malus automatique de confiance. Les identifiants de la première passe et des suivantes permettent de retrouver les épisodes sans inventer de positions.

[Résultats ajustés](../../server/chronologies/confiance.csv) · [Duos appariés](../../server/chronologies/confiance_duos.csv) · [Exemples par horizon](../../server/chronologies/confiance.json) · [Calcul](../../server/chronologies/confiance.py) · [Tests](../../server/chronologies/test_confiance.py)

```sh
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/confiance.py dossier_XML resultats
(cd server/chronologies && python3 -B -m unittest discover)
```

[Suite — Qui porte le premier ballon quand le jeu se bloque ?](44_INITIATIVE.md)
