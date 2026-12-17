# Les styles des clubs persistent-ils ?

**La tendance la plus stable est le recours à un avant comme premier porteur après le ruck.** Sur onze clubs présents les deux saisons, la corrélation des rangs atteint 0,79 après prise en compte du contexte. Le signal reste compatible avec une influence de la composition de l'effectif. On ne peut pas l'attribuer au seul entraîneur.

![Recours aux avants par club et saison](../../server/chronologies/styles_clubs.svg)

## Comparer les clubs à situation similaire

On reprend les 17 380 sorties après au moins deux phases du chapitre 37. Le poste du premier porteur est connu et compris entre 1 et 15 pour 16 014 sorties, dont 7 061 en 2018–19. Pour ce seul indicateur, on exclut les coups de pied avant la première course et les postes indéterminés ou hors intervalle. Un avant a un poste déclaré de 1 à 8. Il peut recevoir après plusieurs passes.

| Club | Part des avants 2017–18 | Écart au modèle | Part des avants 2018–19 | Écart au modèle |
|---|---:|---:|---:|---:|
| Saracens | 68,5 % | +6,4 pts | 71,7 % | +8,3 pts |
| Gloucester | 67,2 % | +2,6 pts | 74,1 % | +9,3 pts |
| Exeter | 59,6 % | −4,7 pts | 63,0 % | −4,2 pts |
| Newcastle | 56,8 % | −8,0 pts | 54,4 % | −12,1 pts |

Exemple de lecture pour Newcastle en 2018–19, sur 614 premiers porteurs identifiés, 54,4 % sont des avants pour environ 66,5 % attendus. L'écart est calculé sur les situations effectivement jouées par le club. Les colonnes de la [table complète](../../server/chronologies/styles_clubs.csv) donnent les fréquences en pourcentage et les écarts en points. Bristol et London Irish ne sont présents qu'une saison chacun.

## Stabilité des écarts entre les deux saisons

| Indicateur | Corrélation de Spearman | p corrigée sur cinq comparaisons |
|---|---:|---:|
| Avant premier porteur | 0,791 | 0,0285 |
| Deux passes ou plus avant la course | 0,682 | 0,1278 |
| Course directe | 0,627 | 0,2249 |
| Changement de catégorie depuis la phase précédente | 0,573 | 0,3549 |
| Pied avant la course | 0,191 | 1,0000 |

L'alternance mesure un changement entre deux des quatre catégories du chapitre 37. Un pied peut être précédé d'une passe et ne renseigne pas sur l'intention d'occuper le terrain. Les cinq mesures ne sont pas indépendantes. Les tests bilatéraux utilisent 99 999 permutations des rangs des clubs puis une correction de Bonferroni. En retirant un club à la fois, sans réajuster les modèles, la corrélation pour les avants reste entre 0,72 et 0,88. Ces résultats exploratoires portent sur onze clubs et deux saisons déjà étudiées.

## Quel gain pour la simulation ?

Le contexte comprend zone, largeur, rang, historique de distribution, stagnation, temps, période, score, adversaire et domicile. Les postes du premier intervenant et du premier porteur de la phase précédente sont toujours inclus. La variante joueurs ajoute leurs identifiants. Le premier porteur à prédire n'entre jamais dans les variables du modèle.

| Variables | Brier avant / arrière | Brier des quatre distributions |
|---|---:|---:|
| Contexte | 0,200811 | 0,550226 |
| Contexte et club | 0,197556 | 0,550102 |
| Contexte et deux joueurs précédents | 0,200507 | 0,558124 |
| Ensemble | 0,200398 | 0,558792 |

Un Brier plus bas est préférable, à comparer dans une seule colonne. Régressions logistiques pénalisées apprises sur 2017–18 et évaluées sur 2018–19. Les écarts descriptifs de la première saison utilisent donc les observations d'apprentissage.

Pour le premier porteur, ajouter le club au contexte réduit l'erreur relative de 1,62 %. Gain absolu de 0,003255 avec intervalle à 95 % par match de 0,002087 à 0,004498 et par club de 0,001150 à 0,005637. Après ajout des deux identités, le gain tombe à 0,000109, avec un intervalle par match de −0,000245 à +0,000463. Diviser les variables indicatrices des identités par quatre renforce leur pénalisation et porte le gain du club à 0,001551. La répartition du signal entre collectif et joueurs dépend donc de la régularisation. Les intervalles reposent sur 10 000 tirages de matchs ou de clubs, à modèles fixes.

Pour les quatre distributions, le gain du club sur le contexte est incertain. Aucun coefficient n'est appliqué aux agents. Pour tester une simulation, comparer séparément le nombre de passes et le poste du premier porteur, en conservant la liberté de décision individuelle.

[Résultats et sensibilités](../../server/chronologies/styles_clubs.json) · [Calcul](../../server/chronologies/styles_clubs.py)

```sh
export OPENBLAS_NUM_THREADS=1
python3 server/chronologies/styles_clubs.py dossier_XML resultats
python3 server/chronologies/carte_clubs.py resultats/styles_clubs.csv > resultats/styles_clubs.svg
(cd server/chronologies && python3 -m unittest test_styles_clubs test_adaptation test_motifs)
```

[Suite — Que reste-t-il du profil après un changement de club ?](39_CHANGEMENTS_CLUB.md)
