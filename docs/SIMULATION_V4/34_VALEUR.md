# Passe ou départ du 9, quel objectif ?

Un même choix peut favoriser la progression et réduire la probabilité d'atteindre le prochain ruck gagné. Pour le jeu, suivre les deux indicateurs séparément. Les données disponibles ne permettent pas d'attribuer une note d'intelligence tactique au demi de mêlée.

## Ce qui est mesuré

Les XML des 242 matchs fournissent 16 087 décisions pour l'apprentissage en 2017–18 et 12 856 pour le test en 2018–19 après le filtre temporel du chapitre 28. On garde le premier geste du 9 après ruck gagné lorsque c'est une passe ou une course. Le pied direct est exclu.

- **Choix** — variable nominale, passe ou départ individuel.
- **Exécution** — catégorie du geste dans la source. Parmi les 12 508 passes de test, 12 115 portent le code 169 (passe complète). D'autres codes indiquent notamment une passe décisive. On ne peut pas assimiler tous les autres codes à des erreurs.
- **Continuité** — indicateur binaire, essai du même camp ou premier ruck suivant gagné franchement (401), dans la même période, séquence et possession. Le parcours des lignes s'arrête au premier essai, ruck, pied, turnover, renvoi ou marqueur de fin. Un zéro peut correspondre à un dégagement voulu ou à une séquence interrompue.
- **Progression** — différence longitudinale entre les deux rucks en mètres. L'objectif à trois mètres est atteint si le prochain ruck gagné est au moins trois mètres plus loin ou si l'équipe marque un essai, quelle que soit la distance.
- **Valeur attendue** — probabilité estimée d'atteindre l'objectif connaissant le contexte et le choix. L'écart entre réalisation et probabilité contient les actions des partenaires, de l'opposition et les événements imprévus.

Parmi les 12 115 passes codées complètes, 2 557 débouchent sur l'objectif à trois mètres. Une passe techniquement réussie ne suffit donc pas à établir que l'équipe a progressé.

## Comparaison sur la saison de test

Les taux bruts concernent 12 508 passes et 348 départs. Pour les deux colonnes pondérées, une régression logistique apprise en première saison estime la probabilité p de départ. Le poids vaut p pour une passe, 1−p pour une course. Cela privilégie les contextes représentés dans les deux groupes. Les intervalles à 95 % reposent sur 5 000 rééchantillonnages de matchs avec poids fixés.

| Objectif | Passe brute | Course brute | Passe pondérée | Course pondérée | Écart course moins passe, points |
|---|---:|---:|---:|---:|---:|
| Continuité | 78,3 % | 69,8 % | 79,5 % | 69,8 % | −9,7 [−15,1 à −4,4] |
| Au moins 1 m ou essai | 36,7 % | 48,9 % | 38,4 % | 48,7 % | +10,3 [+4,9 à +15,6] |
| Au moins 3 m ou essai | 21,2 % | 33,0 % | 21,9 % | 33,0 % | +11,1 [+5,9 à +16,7] |
| Au moins 5 m ou essai | 13,5 % | 21,0 % | 13,7 % | 21,0 % | +7,3 [+3,1 à +11,5] |

Entre les deux lignes des 22 m, les écarts pondérés restent de −11,2 points pour la continuité et +11,3 pour la progression à trois mètres. En retirant les séquences arrêtées par un coup de pied, ils valent −10,7 et +11,6 points. Ce dernier contrôle sélectionne sur un événement postérieur à la décision.

Le modèle reprend le contexte du chapitre 28, dont le dernier porteur, les passes précédentes, le rang, la position, le score, le club et le 9. La probabilité médiane de course est de 2,76 %. Les occasions de courir sont rares et un intervalle défensif visible par le joueur échappe au modèle. Aucune conclusion causale sur ce qu'aurait produit le geste opposé.

## Peut-on prédire la qualité d'un choix ?

Ajouter le geste et ses interactions avec la zone et la largeur réduit le Brier de continuité de 0,167081 à 0,166838. Pour trois mètres, le score passe de 0,166769 à 0,166383, mais l'intervalle de gain par match inclut zéro. Le modèle prévoit 37,1 % de progression sur les départs effectivement choisis contre 33,0 % observés. Conserver cette incertitude avant tout usage individuel. Les deux saisons ont déjà servi à explorer plusieurs hypothèses.

## Rejeu

Charger [les 42 scènes](../../server/chronologies/valeur.jsonl) dans [Situations](../../docs/situations/index.html). Dans chaque paire, le même 9 passe puis, dans une autre scène du même match et de la même période, part lui-même. Le dernier porteur a le même poste, 8 ou 10. On minimise la somme des écarts de coordonnées, plafonnée à 15 m, sans sélection sur le gain. Première paire, Ben Youngs contre Bath à 46 min 04 s et 56 min 44 s. Les positions hors ballon sont reconstruites et les décisions restent libres. L'import et le premier pas sont testés pour chaque scène.

[Résultats détaillés](../../server/chronologies/valeur.json) · [Analyse](../../server/chronologies/valeur.py)

```sh
export OPENBLAS_NUM_THREADS=1
python3 server/chronologies/valeur.py dossier_XML > /tmp/valeur.json
python3 server/chronologies/scenes_valeur.py dossier_XML > /tmp/valeur.jsonl
(cd server/chronologies && python3 -m unittest test_valeur test_coordination test_relais)
node server/test-interface-style.js
```

Suite — [Les gains différés sur trois phases](35_HORIZONS.md)
