# Quels rôles peut-on distinguer et retrouver une saison plus tard ?

La part des passes reçues est le repère le plus reproductible des deux mesures suivies entre saisons. Le modèle à six dimensions ne décrit pas assez bien les données pour en tirer des notes individuelles. Pour la simulation, comparer les parts de réception à poste égal sur plusieurs débuts de match. Conserver le rôle de relais comme résultat des échanges entre agents.

## Même joueur, même poste, deux saisons

La réception est la part des passes retenues de son équipe dont le joueur est le destinataire probable. L’intermédiarité mesure sa présence sur les plus courts chemins entre partenaires dans le réseau orienté du [chapitre 62](62_CENTRALITES.md). Les deux mesures initiales entrent ensemble dans chaque équation avec les indicatrices de poste.

| Mesure 2017–18 | Mesure 2018–19 | β standardisé [IC 95 %] | p brute | p Holm |
|---|---|---:|---:|---:|
| Réception | Réception | +0,572 [0,381 à 0,763] | 2,48 × 10⁻⁸ | 1,98 × 10⁻⁷ |
| Réception | Intermédiarité | +0,201 [0,016 à 0,387] | 0,0334 | 0,201 |
| Intermédiarité | Réception | −0,100 [−0,320 à 0,120] | 0,372 | 1 |
| Intermédiarité | Intermédiarité | +0,084 [−0,160 à 0,329] | 0,495 | 1 |

Sur 149 joueurs, un écart type de plus en réception initiale est associé à 0,57 écart type de plus la saison suivante, à poste et intermédiarité initiale comparables. Sur les 93 joueurs ayant au moins vingt occasions par geste et par saison, le coefficient atteint 0,633 [0,376 à 0,890], p Holm 0,000036. Les deux groupes se recouvrent. Aucun lien croisé ne passe le seuil corrigé de 5 %.

Ces équations sur mesures observées ont été ajoutées après examen des modèles de mesure. Chaque variable est centrée par poste et standardisée dans sa saison. Les erreurs types HC3 tiennent compte de l’hétéroscédasticité. Les intervalles sont individuels, la correction de Holm porte sur les huit coefficients. Ce modèle de chemins est saturé pour les relations étudiées. Il mesure des associations longitudinales, sans identifier de causalité ni fournir de validation prospective indépendante.

## Les six dimensions proposées

On reprend les quinze variables des [chapitres 63](63_FACTEURS_RESEAU.md) et [64](64_BLOCS_TECHNIQUE.md). Les affectations ci-dessous constituent des hypothèses exploratoires. Certains indicateurs ne couvrent qu’une partie du concept proposé.

| Dimension candidate | Indicateurs | Diagnostic sur les deux saisons |
|---|---|---|
| Influence offensive | Intermédiarité et rupture du réseau après retrait | Charges supérieures à 0,92 sur deux mesures issues du même graphe. |
| Distribution | Part des passes émises et passe après contact | Charges de 0,36 à 0,57. |
| Percussion | Gain de ligne et pick and go | Charges de 0,19 à 0,27. Le choix de porter au ras ne mesure pas la force du contact. |
| Disponibilité offensive | Part reçue, centralité de vecteur propre, PageRank et soutien | Le facteur repose surtout sur les réceptions et la centralité. Le soutien contribue peu et en sens opposé. |
| Maîtrise technique | Erreurs en course et passes incomplètes | Charges de 0,05 à 0,25. Le sens positif de l’axe correspond ici aux erreurs. |
| Engagement défensif | Assistance, plaquage dominant et couverture | L’indicateur prépondérant passe de la couverture à l’assistance. |

## Qualité des modèles de mesure

Le modèle réseau à un facteur regroupe six indicateurs. Celui à deux facteurs distingue réception, centralité de vecteur propre et PageRank d’un côté, intermédiarité, rupture et émission de l’autre. Le modèle à six facteurs ajoute les neuf gestes et redistribue les indicateurs selon le tableau précédent. Son périmètre différent empêche une comparaison directe des χ² avec les deux premiers.

| Modèle | Saison | χ² / ddl | CFI | RMSEA | SRMR |
|---|---|---:|---:|---:|---:|
| Réseau, un facteur | 2017–18 | 337,57 / 9 | 0,520 | 0,522 | 0,213 |
| Réseau, un facteur | 2018–19 | 266,31 / 9 | 0,604 | 0,462 | 0,168 |
| Réseau, deux facteurs | 2017–18 | 126,82 / 8 | 0,826 | 0,333 | 0,148 |
| Réseau, deux facteurs | 2018–19 | 93,15 / 8 | 0,869 | 0,282 | 0,144 |
| Six dimensions | 2017–18 | 212,00 / 79 | 0,813 | 0,112 | 0,095 |
| Six dimensions | 2018–19 | 188,87 / 79 | 0,841 | 0,102 | 0,095 |

Le CFI augmente quand le modèle améliore la référence d’indépendance. Le RMSEA et le SRMR diminuent quand les écarts se réduisent. Même à deux facteurs, la corrélation entre émission et centralité de vecteur propre est mal reproduite, avec une erreur absolue de 0,47 puis 0,44. Dans le modèle à six facteurs, la plus petite valeur propre de la matrice des corrélations latentes tombe à 0,003 puis 0,00064. Les six dimensions sont difficiles à séparer.

Le calcul utilise une vraisemblance normale sur les matrices de corrélation après centrage par poste, avec effectif de covariance égal au nombre de joueurs moins le nombre de postes. Chaque indicateur charge sur un seul facteur, les résidus sont indépendants et les facteurs corrélés ont une variance unitaire. Pour identifier les facteurs à deux indicateurs, on contraint leurs charges à l’égalité avant standardisation finale. Les estimations retiennent la meilleure convergence parmi cinq départs. Les modèles à deux et six facteurs atteignent le plancher de variance résiduelle de 0,0001. Les p-values de χ² corrigées sur douze ajustements sont donc approximatives. Une petite p-value ici signale un défaut d’ajustement. Ces diagnostics ne permettent pas de valider des traits psychologiques. Le club, les coéquipiers communs et les sélections antérieures peuvent contribuer aux associations.

## Reproduction

Depuis server/chronologies avec les XML SuperScout, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 python -B sem_roles.py /chemin/vers/Data centralites_joueurs.csv /tmp/d65
```

[Qualité d’ajustement](../../server/chronologies/sem_ajustement.csv) · [Charges](../../server/chronologies/sem_charges.csv) · [Corrélations latentes](../../server/chronologies/sem_relations.csv) · [Chemins entre saisons](../../server/chronologies/sem_chemins.csv) · [Calcul](../../server/chronologies/sem_roles.py)

Suite — [Percussion, contacts et rythme vidéo](66_PERCUSSION.md).
