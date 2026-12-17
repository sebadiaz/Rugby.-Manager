# Quand le jeu repart-il dans l’autre sens ?

L’espace restant jusqu’à la touche dans le sens du dernier déplacement est fortement associé au retour dans l’autre sens. En 2018–19, avec une marge de 8 à 12 m, on compte 432 inversions sur 469 phases observées (92,1 %). Avec 28 à 32 m de marge, on en compte 114 sur 502 (22,7 %). Ce sont des fréquences brutes. La touche limite mécaniquement les options.

## Définition et couverture

On suit quatre rucks A, B, C et D d’une même équipe. À C, les deux phases précédentes sont connues. Le blocage signifie que ni A→B ni B→C n’a gagné de terrain. On mesure une inversion si B→C et C→D ont des déplacements latéraux de signes opposés, chacun d’au moins 5 m. Si le premier déplacement est inférieur à 5 m, on écarte la situation du test. Si seul le second est inférieur à 5 m, on compte zéro inversion.

Les phases suivent le chapitre 36, avec coordonnées dans les limites 100 × 68 et temps strictement croissant entre rucks. Les 19 414 historiques incluent les sorties sans D valide. Le test exige D, un autre ruck gagné après une course. Une perte, un coup de pied ou une fin de séquence peuvent donc sortir de l’échantillon. Les déplacements relient les rucks. Ils ne donnent ni la trajectoire exacte du ballon ni l’intention du 9.

| Saison | Matchs | Historiques | Éligibles à 5 m | Avec D | Inversions si blocage | Autres historiques avec D |
|---|---:|---:|---:|---:|---:|---:|
| 2017–18 | 130 | 10 780 | 8 687 | 6 169 | 570/1 487 (38,3 %) | 2 012/4 682 (43,0 %) |
| 2018–19 | 112 | 8 634 | 7 152 | 4 858 | 498/1 233 (40,4 %) | 1 590/3 625 (43,9 %) |

## Analyse multivariée

Régressions logistiques réestimées séparément par saison, avec marge linéaire et quadratique, blocage, largeur absolue B→C, position longitudinale, rang dans la chaîne plafonné à 10, horloge, période, durée totale des deux phases et différence de durée. Covariance robuste regroupée par match, référence t à nombre de matchs moins un degrés de liberté. Correction de Holm par saison sur cinq contrastes et trois seuils (3, 5, 10 m). IC individuels à 95 %. Les rapports de cotes (OR) comparent les chances relatives à caractéristiques égales. Ils ne multiplient pas directement la probabilité.

| Contraste à 5 m | OR 2017–18 | OR 2018–19 [IC 95 %] | p brute 2018–19 | p Holm 2018–19 |
|---|---:|---:|---:|---:|
| Marge de 10 m contre 30 m | 17,43 | 25,98 [20,15 – 33,49] | 4,44 × 10⁻⁴⁸ | 6,66 × 10⁻⁴⁷ |
| Deux phases sans gain | 0,99 | 1,09 [0,91 – 1,29] | 0,338 | 1 |
| Largeur précédente +10 m | 1,00 | 0,86 [0,76 – 0,98] | 0,023 | 0,268 |
| Durée totale +5 s | 1,09 | 1,07 [0,94 – 1,21] | 0,300 | 1 |
| Écart de durée +5 s à durée totale constante | 1,16 | 1,10 [0,9995 – 1,22] | 0,051 | 0,511 |

Le ralentissement ressort en 2017–18 (p Holm 0,0064). La seconde saison ne confirme pas ce signal au seuil de 5 %. Les modèles décrivent des associations conditionnelles. Le score, les consignes, le placement défensif et les différences entre clubs restent des explications possibles. Les deux saisons ont déjà servi à d’autres analyses du projet.

## Variables disponibles à C

- Le rang phases et les gains gain_2 (A→C) et gain_recent (B→C) décrivent la progression. bloque est binaire.
- lateral_recent est signé sur B→C. lateral_net additionne les deux déplacements signés et lateral_cumule leurs valeurs absolues. marge vaut 68 − y en sens positif, y en sens négatif et reste vide sans direction.
- duree_2 et variation_duree (dernière durée moins la précédente) sont en secondes. progression_s divise gain_2 par duree_2 en m/s.
- passes_recent code 0, 1 ou au moins 2 passes avant la première course. meme_porteur compare les premiers porteurs identifiés des deux phases et reste vide si un joueur est inconnu.

Ces 13 variables concernent les chaînes de rucks. Plusieurs se déduisent les unes des autres. Éviter de toutes les inclure sans diagnostic de colinéarité. Les champs cible_sortie, cible_dy et cible_ruck décrivent la suite et doivent être exclus des entrées. La clé match et action_id désigne C.

## Reproduction et simulation

Depuis server/chronologies avec les XML SuperScout des deux saisons, lancer la commande suivante.

```sh
python -B dynamique_spatiale.py /chemin/vers/Data /tmp/d52
```

Le script produit dynamique_rucks.csv.gz, le [bilan des tests](../../server/chronologies/dynamique_bilan.csv) et [quatre exemples](../../server/chronologies/dynamique_exemples.json). Les suffixes 0 et 1 du bilan désignent respectivement les situations sans et avec blocage. Les exemples couvrent les quatre combinaisons de blocage et d’inversion avec déplacements francs. Les identifiants origine, intermediaire, action_id et cible_ruck permettent de retrouver A à D dans le XML.

Pour un test du moteur, initialiser les agents à C avec l’historique A→B→C et masquer D. Comparer les fréquences simulées par marge sur les mêmes chaînes, en suivant séparément la fréquence de conservation jusqu’à D. Le 9 doit pouvoir choisir selon ses soutiens, la défense et l’espace disponible. Aucune inversion automatique après deux échecs et aucun coefficient individuel de personnalité ne sont justifiés ici.

Suite — [Prévision des renversements sur la saison suivante](53_PREDICTION_INVERSION.md).
