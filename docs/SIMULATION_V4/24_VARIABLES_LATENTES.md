# 24 — Quelles tendances individuelles persistent d’une saison à l’autre ?

Sur les 242 rencontres anglaises, trois pistes ressortent parmi quatorze indicateurs. La passe après contact est le meilleur candidat pour étudier une préférence. Le passage de la ligne d’avantage renseigne aussi sur les qualités physiques et techniques. Le soutien dépend beaucoup du rôle et des partenaires. L’étude reste exploratoire. Aucun de ces indicateurs ne suffit à attribuer un caractère à un joueur réel.

[Résultats complets](../../server/chronologies/latentes-bilan.csv) · [Stabilité croisée](../../server/chronologies/latentes-stabilite.csv) · [Calcul](../../server/chronologies/latentes.py) · [Profils et contexte des matchs](23_CHRONOLOGIES_REELLES.md)

## Ce que les matchs permettent de mesurer

| Indicateur | Occurrences positives / occasions en 2018–2019 | Brier du contexte | Avec effet individuel | Corrélation des rangs entre saisons |
|---|---:|---:|---:|---:|
| Passe après contact, code 122 parmi les courses | 2 207 / 28 525 | 0,069882 | 0,069646 | 0,401 |
| Ligne d’avantage dépassée, code 109 parmi 109, 110, 111 | 9 886 / 22 021 | 0,237475 | 0,236479 | 0,387 |
| Course codée en soutien, type 106 parmi les courses | 1 613 / 28 525 | 0,052977 | 0,052941 | 0,224 |

Les corrélations de Spearman portent sur les 229 joueurs avec au moins 20 occasions par indicateur dans chacune des deux saisons. Pour ce diagnostic descriptif, on estime les effets dans chaque saison séparément. Les corrélations croisées entre indicateurs différents vont de −0,147 à +0,123. La persistance est surtout propre au geste. Les trois indicateurs ont été retenus après examen des résultats. L’analyse ne démontre ni trois facteurs psychologiques indépendants ni un facteur général de personnalité.

### Lecture des signaux

- **Continuité au contact.** Une passe après contact est enregistrée plus souvent chez certains joueurs à contexte comparable. Le dénominateur inclut des courses sans occasion de passer. Il manque la position du soutien, le bras disponible et la hauteur du plaquage. Un taux faible ne mesure pas l’égoïsme.
- **Progression au contact.** Le franchissement de la ligne d’avantage peut refléter l’élan, le gabarit, le choix de l’intervalle ou un décalage déjà créé. À distinguer d’une percée dans le dernier rideau et du courage.
- **Soutien.** Le type 106 indique une course avec ballon. Les joueurs disponibles qui ne reçoivent jamais la passe restent invisibles. Il faudrait mesurer leur déplacement avant la réception.
- **Autres pistes.** Les tests sur le départ du 9, le pied du 9, le pick and go, le box kick, le pied d’occupation, le pied rasant, la passe incomplète, l’erreur en course, la couverture, l’assistance et le plaquage dominant sont insuffisants pour conclure à un effet stable. Les conduites rares et celles imposées par le poste offrent peu de comparaisons.

### Validation et incertitude

Le modèle de référence est une régression logistique binaire distincte par indicateur. Il utilise poste déclaré de 1 à 15, club, adversaire, domicile, période, chronomètre, position longitudinale, bande de dix mètres et distance latérale à la touche. Le type du geste est inclus pour les issues de course et de plaquage lorsqu’il ne définit pas lui-même la cible. Les observations sans coordonnées valides sont écartées. Les 14 analyses partagent certaines actions et leurs effectifs ne doivent pas être additionnés.

Sur les 130 matchs de 2017–2018, le modèle estime une probabilité p par occasion. Pour chaque PLID, on cumule U = somme(y − p) et I = somme(p × (1 − p)). On approche la variance entre joueurs par max(0, somme(U² − I) / somme(I²)). Avec cette variance V, le terme individuel vaut V × U / (1 + V × I). C’est une approximation locale d’un intercept aléatoire sur l’échelle logit. Elle réduit les effets peu renseignés vers zéro. Elle ne modélise pas les variations individuelles de sensibilité à la pression. Un joueur absent de l’entraînement garde le seul contexte.

Sur les 112 matchs de 2018–2019, le gain est la baisse moyenne d’erreur quadratique des probabilités. Ces scores binaires ne sont pas directement comparables au Brier à trois issues du chapitre 23. Le CSV donne les intervalles percentiles à 95 % par 20 000 rééchantillonnages de matchs entiers puis de joueurs entiers, à modèles fixes. Les colonnes simultanées utilisent les quantiles 0,025 / 14 et 1 − 0,025 / 14 pour chaque famille d’intervalles. Les trois gains du tableau sont positifs avec les deux intervalles ordinaires. **Aucun gain ne reste strictement positif avec les deux intervalles élargis.** Le faible nombre de transferts empêche d’isoler convenablement le joueur des consignes du club. Une troisième saison indépendante serait utile.

## Variables latentes à chercher dans les vidéos

| Hypothèse | Observations nécessaires avant le choix | Comparaison à effectuer |
|---|---|---|
| Seuil de déclenchement de la passe | Distance au défenseur, vitesse de rapprochement, instant du lâcher, couloirs libres | À pression équivalente, le joueur fixe-t-il plus longtemps ? |
| Tolérance au risque de perte | Options réalisables, pression, soutien, score, temps restant, défense du fond | Choisit-il davantage une option risquée à gain attendu comparable ? |
| Recherche de continuité | Bras libre, hauteur du contact, soutien visible, tentative et résultat de la passe | Séparer la tentative de la réussite technique |
| Anticipation du soutien | Départ du soutien avant contact, angle, retard, disponibilité même sans réception | Mesurer la présence parmi les soutiens possibles |
| Révision d’un plan annoncé | Appel audible du 10, réponse du 8 ou du 9, changement défensif, geste final | Comparer les changements justifiés par un nouvel indice |
| Réactivité après erreur | Erreur antérieure, fatigue, score, trois occasions comparables suivantes | Comparer au même joueur après des séquences sans erreur |

Une annonce inaudible, un défenseur hors champ ou un angle vidéo insuffisant doivent rester inconnus. Pour les tests du moteur, figer le contexte et modifier une seule information à la fois. Exemple pour le 9, garder la même sortie, puis avancer le défenseur de deux mètres, puis rendre le soutien indisponible sur un autre essai. Noter le premier choix et le geste exécuté. L’hypothèse porte sur la façon dont le joueur réagit au changement. Aucun bonus automatique ajouté au moteur.

## Repères scientifiques

- [Fleeson, 2001](https://personality-project.org/revelle/syllabi/classreadings/fleeson.2001.pdf) distingue la variabilité au sein d’une personne et la stabilité de ses tendances agrégées. Étude générale, hors rugby.
- [Ashford et al., prise de décision en rugby à XV](https://pmc.ncbi.nlm.nih.gov/articles/PMC8149625/) étudient les indices locaux, la lecture globale et le temps disponible.
- [Prospective information for pass decisional behavior in rugby union](https://pubmed.ncbi.nlm.nih.gov/21334087/) étudie le temps de rapprochement attaquant–défenseur.
- [Hauteur du plaquage et réussite des offloads](https://doi.org/10.1177/1747954120973660) documente une contrainte physique absente du modèle.
- [Dictionnaire des événements](https://github.com/jlondal/pyrugga/blob/master/pyrugga/lookup.py). Le corpus et les conventions de lecture sont décrits au chapitre 23.

## Reproduire

Même environnement Python que pour la régression du chapitre 23. Le fichier des corrélations doit être nouveau.

```sh
python3 server/chronologies/test_latentes.py
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/latentes.py dossier_XML stabilite.csv > bilan.csv
```

[Suite de l’étude avec analyse factorielle et modèle hiérarchique](25_FACTEURS_ET_BAYES.md)
