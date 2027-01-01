# Rugby Manager • 1.05 • Du Mondial U20 au XV de départ

## Question

Chez les sélectionnés néo-zélandais U20 sans titularisation observée en Super Rugby Pacific 2024, une place régulière en championnat provincial (NPC) en 2024 annonce-t-elle un départ en Super Rugby Pacific 2025 ?

Les deux listes initiales de 30 joueurs du Mondial U20 2023 et 2024 se recoupent sur sept noms. On conserve une ligne par joueur, soit 53 personnes. Dix ont déjà débuté en Super Rugby dans les extraits 2024. Les 43 autres constituent le groupe étudié. Six sont retrouvés dans au moins un XV de départ de Super Rugby en 2025.

| Première liste de notre échantillon | Au moins 5 départs NPC 2024 | De 0 à 4 départs NPC 2024 |
|---|---:|---:|
| 2023, y compris les resélectionnés | 3 sur 7 | 1 sur 13 |
| 2024 uniquement | 1 sur 1 | 1 sur 22 |
| Ensemble | 4 sur 8 | 2 sur 35 |

### Robustesse

L’écart brut est de 44,3 points. Le test exact bilatéral de Fisher donne p = 0,0072. Après séparation par première promotion observée, le test exact conditionnel donne p = 0,0154. À marges fixes dans chaque promotion, on additionne deux variables hypergéométriques indépendantes par convolution et on somme les probabilités des résultats au plus aussi probables que celui observé. Cette analyse suppose les joueurs échangeables dans chaque strate. Elle ignore les dépendances entre coéquipiers.

Le seuil de cinq correspond à la moitié des dix rencontres provinciales par équipe dans ces extraits. Les tests exploratoires aux seuils de trois à huit donnent des p bilatéraux stratifiés de 0,0233, 0,0535, 0,0154, 0,0154, 0,0037 et 0,0134. Ces tests multiples ne sont pas corrigés. Rien ne démontre une rupture à cinq matchs. La promotion 2023 seule donne p = 0,1011 au seuil de cinq, et le deuxième groupe ne comporte qu’un seul joueur au-dessus du seuil ou à égalité.

### Audit des identités

Le rapprochement de noms normalisés ignorait initialement Cameron Christie, enregistré comme Cam Christie. Le profil des Blues confirme les liens avec North Harbour et les U20. Avant correction, on obtenait 3 sur 7 contre 2 sur 36. La correction ajoute sept départs NPC 2024, quatre NPC 2025 et trois Super Rugby 2025 pour ce joueur. Les rapprochements non confirmés sont écartés. Les zéros signifient que le joueur n’a pas été retrouvé comme titulaire dans les extraits, y compris en cas de variante de nom. Aucun zéro ne prouve une absence de minutes, de contrat ou de progression.

### Ce que peut faire le moteur

Comparer deux jeunes ayant la même aptitude initiale et le même potentiel. Donner à chacun le même mentor. Faire varier uniquement les occasions de jouer en équipe de développement. Dans un second test, fixer le temps de jeu puis varier la qualité des corrections du mentor. Mesurer séparément la maîtrise en exercice inédit, les minutes et la sélection. Un titulaire expérimenté peut réduire les occasions de jouer sans que l’on connaisse son influence pédagogique. Aucun bonus automatique au cinquième match.

### Sources et reproduction

- [Groupe officiel 2023](https://www.allblacks.com/news/new-zealand-under-20-squad-named-for-the-world-rugby-u20-championship), hors réservistes.
- [Annonce NZ Rugby 2024](https://www.nzrugby.co.nz/news-and-events/latest-news/new-zealand-under-20-squad-named-for-world-rugby-u20-championship) et [liste détaillée 2024](https://www.nzsportswire.com/post/can-new-zealand-win-world-u20-championship).
- [Profil des Blues](https://blues.squarespace.com/cameron-christie-player-profile).
- [Rugby-Data](https://github.com/transientlunatic/Rugby-Data), extraits locaux de 70 matchs NPC en 2024 et 70 en 2025, 66 matchs de Super Rugby en 2024 et 62 en 2025. Les quatre extraits fournissent 536 XV valides. Ils ne couvrent pas nécessairement toutes les rencontres. Le NPC 2023 est écarté car trop incomplet.

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 analyse.py`. Le fichier cohorte.csv donne les quatre comptes de titularisations et les indicateurs u23 et u24 pour les listes de 2023 et 2024, indépendamment de l’âge exact. Le script reproduit les tests sur les données dérivées, sans les feuilles nominatives. Les noms ne figurent pas dans le CSV. Le cas 32 correspond au rapprochement documenté. Les effectifs combinés ne permettent ni de mesurer un effet causal de l’expérience ni d’estimer le rôle du mentor, des blessures, de la personnalité, du poste ou de la qualité initiale.
