# Le 9 change-t-il d’état au fil des rucks ?

Le rang de phase associé à la zone du terrain explique presque tout le gain de prévision observé. Une fois la situation tactique prise en compte, le modèle à deux états cachés ne détecte aucun gain supplémentaire convaincant. Ces données ne permettent donc pas d’attribuer au joueur un état psychologique de confiance ou de prudence.

## Un cas à rejouer dans les 22 mètres du 9

Fréquence du jeu au pied parmi les premières actions identifiées du 9 après ruck gagné, entre 0 et 22 m inclus. Le rang est le champ PlayNum du fournisseur. Les deux lignes décrivent des groupes de situations distincts.

| Phase | 2017-18 | 2018-19 |
|---|---:|---:|
| 1 | 246 / 786 (31,3 %) | 234 / 713 (32,8 %) |
| 2 | 249 / 460 (54,1 %) | 216 / 403 (53,6 %) |

Une relance courte pour préparer un dégagement est une hypothèse à vérifier en vidéo. Les possessions qui atteignent la deuxième phase sont sélectionnées. Ces fréquences brutes ne mesurent donc pas l’effet causal d’attendre un ruck.

Pour tester les agents, rejouer une sortie de ruck à 15 m de sa ligne, puis une variante de deuxième phase, à placement et pression identiques. Mesurer sur plusieurs graines le choix du 9 et la disponibilité des poursuivants. Comparer ensuite les distributions sur un ensemble de scènes variées. Les taux ci-dessus ne sont pas des consignes individuelles. Aucun changement du moteur.

## Comparaison temporelle

Apprentissage sur 19 364 décisions de 130 matchs en 2017-18. Évaluation sur 16 096 décisions de 112 autres matchs en 2018-19. Cible à trois classes, passe, course ou pied, conditionnellement à une intervention du 9 selon le filtre de [l’analyse initiale](23_CHRONOLOGIES_REELLES.md). Le score de Brier somme les erreurs quadratiques des trois probabilités puis prend la moyenne sur les décisions. Plus il est bas, mieux le modèle prédit.

| Modèle | Brier en test |
|---|---:|
| Position, proximité de touche, période et chrono | 0,171513 |
| Contexte et geste précédent ou absence de précédent | 0,170642 |
| Contexte et deux états cachés | 0,170971 |
| Contexte, rang de phase plafonné à 5 et interaction avec la zone de 25 m | 0,167669 |
| Modèle tactique ajoutant geste précédent, délai, continuité de possession et progression | 0,167589 |
| Modèle tactique avec deux états cachés | 0,167589 |

Le modèle tactique réduit le Brier de 2,29 % par rapport au contexte seul. Gain absolu de 0,003924, intervalle à 95 % par match [0,002224 ; 0,005658] et par joueur [0,000870 ; 0,006937]. Le gain supplémentaire sur le modèle avec rang et zone atteint seulement 0,000080, avec un intervalle par match de −0,000194 à +0,000352. Les deux regroupements utilisent séparément 10 000 rééchantillonnages appariés du test, à modèles fixes. Cette saison a déjà servi à explorer plusieurs modèles. Une troisième saison permettrait une confirmation indépendante.

## Contrôles

- Une chaîne relie les décisions du même joueur, club, match et période, à 120 s au plus entre rucks. Le geste précédent doit être horodaté entre son ruck inclus et le suivant exclu. On obtient 3 286 chaînes en test.
- Les états A et B décalent les log-cotes course/passe et pied/passe de la régression ajustée sur la première saison. Quatre initialisations et une pénalité quadratique sur sept paramètres. La prévision utilise le filtre avant observation du geste courant. Le lissage arrière sert uniquement à l’ajustement. Le contrôle sans historique propage la distribution des états sans la corriger après chaque geste, en conservant les covariables de la régression.
- Avec le contexte seul, les probabilités A vers B et B vers A atteignent 89 % et 79 %. Avec le modèle tactique, elles reviennent toutes deux à 50 % et les états deviennent indiscernables. À 30 s, le gain reste négligeable. À 300 s, les états deviennent persistants mais dégradent le Brier tactique de 0,000342.
- Pour conserver la comparaison initiale, le tableau suit l’ordre XML. Exclure les 116 gestes datés avant leur ruck laisse 19 298 observations en apprentissage et 16 046 en test. Les Brier correspondants sont 0,171654 pour le contexte, 0,167820 avec rang et zone, 0,167736 pour le modèle tactique.

## Reproduction depuis la racine

Avec NumPy, SciPy, scikit-learn et les XML des deux saisons, les commandes suivantes reproduisent le [bilan détaillé](../../server/chronologies/markov-bilan.json), le contrôle d’horloge et les tests.

```sh
export OPENBLAS_NUM_THREADS=1
python3 server/chronologies/markov.py dossier_XML > /tmp/markov.json
python3 server/chronologies/controle_horloge.py dossier_XML
python3 server/chronologies/test_markov.py
```

Dans le bilan, les effectifs par rang suivent l’ordre passe, course, pied. La clé 5 regroupe les phases 5 et suivantes. Les trois valeurs de vers_B sont la probabilité initiale de B puis les probabilités de rejoindre B depuis A et depuis B.

Suite — [Qui botte après la sortie du 9 ?](27_RELAIS_DU_9.md)
