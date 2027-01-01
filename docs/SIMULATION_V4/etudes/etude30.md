# Rugby Manager 0.30 — Consolidation du modèle

**Décision.** Utiliser Ridge comme référence simple pour prévoir la marge au score et garder le modèle hiérarchique comme contrôle. Pour simuler une passe, évaluer séparément ce que le porteur a vu, ce qu’il croit et ce qu’il peut exécuter. Le test de score ne valide aucun trait individuel.

## 1. Prévisions hors apprentissage

[Extraits Rugby-Data](https://github.com/transientlunatic/Rugby-Data) de Super Rugby Pacific. 78, 78, 66, 62 et 67 matchs respectivement de 2022 à 2026. La couverture est partielle. Les 67 rencontres de 2026 vont du 13 février au 30 mai. [Archives officielles 2026](https://super.rugby/superrugby/fixtures/archives/2026-super-rugby-pacific/) pour vérification ponctuelle. Les résultats disponibles ne décrivent ni le placement des joueurs ni leur état mental.

| Modèle | Erreur absolue moyenne en validation 2023–25 | Erreur absolue moyenne en 2026 | Racine de l’erreur quadratique moyenne en 2026 |
|---|---:|---:|---:|
| Écart moyen du passé | 15,44 | 15,29 | 19,83 |
| Ridge, pénalité 100 | 13,67 | 12,32 | 15,63 |
| PLS, une composante | 13,82 | 12,98 | 16,28 |
| Hiérarchique par club | 14,10 | 12,37 | 15,53 |

Cible en points, score A moins score B. Les trois modèles utilisent les mêmes historiques. Pour chaque club, les points marqués et encaissés sur les 3 et 10 dernières rencontres sont centrés sur 25 et divisés après sommation par le nombre de matchs disponibles dans la fenêtre augmenté de 3. Ce choix ramène les historiques courts vers une valeur neutre. Les quatre différences A moins B et les indicatrices de club signées forment les entrées. Aucun résultat du jour ou futur n’est utilisé. Les historiques sont actualisés entre journées.

Chaque année de validation est prédite à partir des années antérieures. Le programme retient la plus faible erreur absolue moyenne sur les 206 rencontres de validation parmi cinq pénalités Ridge et une à huit composantes PLS. Les deux algorithmes standardisent les variables sur l’apprentissage. Le modèle mixte utilise les quatre différences en effets fixes et une force aléatoire gaussienne par club, soustraite pour B. Son rapport de variances est estimé par maximum de vraisemblance restreint. Réajustement sur les 284 matchs antérieurs à 2026 puis coefficients gelés. Les années 2024–25 ayant déjà servi aux études précédentes, elles sont volontairement utilisées en validation.

Différence d’erreur absolue moyenne avec Ridge sur 2026, intervalles exploratoires à 95 % par 10 000 rééchantillonnages des 14 semaines observées, sans réajustement.

- Moyenne du passé moins Ridge — +2,97 points [+0,34 à +5,49].
- Modèle mixte moins Ridge — +0,05 [−0,42 à +0,50].
- PLS moins Ridge — +0,66 [−0,09 à +1,39].

Les deux derniers intervalles comprennent zéro. Le choix dépend aussi du coût des grosses erreurs. Les semaines partagent des clubs et des historiques, donc les intervalles sont approximatifs. Ces tests ne fournissent pas de p-values par trait. Une composante PLS prédictive n’identifie aucune dimension psychologique.

## 2. Dictionnaire et redondances

Le catalogue reprend 60 entrées du fichier Rugby-60-variables-cadres.csv et ajoute 23 concepts des versions 0.21 à 0.29. Il constitue une sélection de travail, sans prétention d’exhaustivité. Le statut historique « Testé » de sept lignes est conservé sans refaire ces tests. Sept autres étaient calculables et 46 restaient à mesurer. Les 23 ajouts sont candidats. La nouvelle classification distingue 49 indicateurs à observer, 21 états ou traits à inférer et 13 paramètres à estimer. Une variable observable peut manquer dans les données présentes.

| Termes rapprochés | Décision |
|---|---|
| Temps d’avance, marge de danger, marge d’interception | Conserver marge, arrivée du porteur moins arrivée du défenseur |
| Désapprentissage et abandon d’un indice trompeur | Utiliser adaptation après contradiction et oubli pour le simple passage du temps |
| Flexibilité et révision | Mesurer revision après l’action, estimer inhibition comme propension à suspendre le réflexe |
| Engagement au duel et engagement à l’entraînement | Garder engagement pour le délai moteur et motivation pour les séances |
| Confiance tactique et affinité | Séparer la fiabilité attribuée d’une préférence personnelle |
| Pression et anxiété | Distinguer enjeu observable, pression comme sensibilité et anxiete comme état momentané |
| Compétence, potentiel et avis du coach | Ne jamais actualiser le plafond supposé à partir d’une seule non-sélection |

La matrice 83 × 83 se lit par deux identifiants. Une cellule contient la cible candidate de leur interaction. Les 24 paires sont reportées symétriquement. Une case vide signifie qu’aucun test n’a été défini. interactions30.csv donne le protocole proposé pour chaque paire. Ces hypothèses ne sont pas des corrélations estimées.

## 3. Règle commune aux agents

Chaque joueur reçoit une vue locale du même instant. Son état courant contient une tension T et une croyance B sur la tendance du défenseur à couvrir le côté opposé. Le noyau autonome combine les versions 0.24 et 0.29.

- T actualisée = 0,7 × T précédente + 0,3 × ton perçu × sensibilité.
- Probabilité de réexaminer = borne entre 0 et 1 de (propension individuelle − 0,1 × T actualisée).
- Si le 15 est visible, seul son placement perçu détermine le danger. Sinon le porteur consulte B et considère la couverture probable au-dessus de 0,7.
- Le porteur envisage la passe si le 13 ferme sa course et si la passe est possible. Il y renonce s’il réexamine son choix et perçoit un danger.
- Après la décision, si le déplacement est vérifiable, B suivante = B + vitesse d’apprentissage × (observation − B). Sinon B reste inchangée.

Tous ces coefficients sont expérimentaux. La liaison tension–révision est une nouvelle hypothèse et n’est pas estimée par les matchs. Dans un moteur complet, les agents sans ballon devront avoir leurs propres actions admissibles. Les intentions seront résolues ensemble avant toute mise à jour des observations.

Le test C++ applique la règle à 30 états indépendants pendant 100 pas avec entrées synthétiques. Il vérifie l’invariance à l’ordre de calcul, les bornes, la mémoire en absence d’information, le refus d’une passe indisponible et le délai d’effet d’une observation. Il ne contient pas la physique ni les règles d’un match complet et n’a pas été intégré au dépôt.

## 4. Priorité de validation

Annoter les sorties de ruck où la position du 15 est vérifiable. Relever séparément le mouvement du 13, la visibilité du 15, l’intention du 9, le choix exécuté et la réussite technique. Coder une visibilité inconnue comme manquante. Évaluer successivement les modèles avec contexte seul, puis effets de joueur et de club, puis mémoire et interaction avec la visibilité. Réserver des rencontres entières. Comparer les probabilités par score de Brier et calibration. Cette étape permettrait de savoir si la mémoire apporte un gain qui résiste au changement d’adversaire.

## Reproduction

Python 3 avec NumPy, pandas, SciPy et scikit-learn. Le script régénère previsions30.csv à partir de matchs30.csv. Le programme C++17 utilise uniquement la bibliothèque standard.

```sh
python3 modeles30.py
g++ -std=c++17 -O2 -Wall -Wextra -Werror agents30.cpp -o test30
./test30
```
