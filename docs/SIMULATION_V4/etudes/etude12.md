# Rugby Manager 0.12 — Comment se maintient un trio 9–10–12 ?

## Décision pour le moteur

Le sélectionneur devrait tenir compte des associations déjà utilisées et de la rotation de l’ensemble du XV. Pour les agents, conserver séparément l’expérience commune de chaque paire, les titularisations des trois joueurs ensemble et les titularisations dans les rôles exacts. L’historique des compositions ne mesure ni les affinités, ni le leadership, ni les conflits entre personnes.

## Échantillon et traçabilité

11 franchises communes du Super Rugby, 11 premières compositions disponibles par franchise et par saison en 2023, 2024 et 2025. Les 363 XV représentent 5 445 places de titulaires et 330 transitions entre deux feuilles successives observées au sein d’une saison. Deux adversaires peuvent apparaître dans les données du même match. Les Rebels ne sont pas communs aux trois saisons. Le fichier 2026 contient des noms vides. Les calendriers disponibles peuvent omettre des rencontres.

Recalcul à partir des copies locales du projet issues de [transientlunatic/Rugby-Data](https://github.com/transientlunatic/Rugby-Data). Références locales des objets 2023, 2024 et 2025 dans l’ordre.

- 74c5fe592b99f166b69172d277e8534ac5dda873
- ec7c808b907d822ec89a9112ee31e2d1b91450dc
- 5a5ec187e79d537b7f4352ec73ba3769e4e9153b

Changements d’entraîneur repris de Rugby-staff.csv, fenêtre 11, sans nouvelle vérification externe. Les noms normalisés en lettres latines minuscules sont remplacés par des identifiants locaux au club, stables entre saisons. Variantes orthographiques et homonymies restent possibles. Chaque XV contient 15 identifiants distincts. Le total de places occupées par des noms absents la saison précédente concorde dans chacun des 22 cas avec la table du staff.

## Le trio se maintient-il en bloc ?

| Saison | Reconductions sur 110 | Référence désynchronisée |
|---|---:|---:|
| 2023 | 33 | 27,40 |
| 2024 | 34 | 32,42 |
| 2025 | 37 | 30,24 |
| Ensemble | 104 | 90,06 |

À chaque transition on code le maintien du titulaire au même poste. Les numéros 9, 10 et 12 sont reconduits respectivement 210, 218 et 210 fois. Pour chaque club-saison, on garde la séquence du 9 et décale circulairement celles du 10 et du 12 indépendamment. Les 100 combinaisons par club-saison préservent les taux et l’ordre cyclique de chaque série. La convolution des distributions donne p unilatérale = 0,00198 pour au moins 104 maintiens simultanés. Sur neuf feuilles par club, 85 contre 75,30 attendus, p = 0,0107.

Ce test mesure la synchronisation des changements. Il suppose des décalages équiprobables et indépendants entre clubs-saisons. Une rotation générale, le calendrier ou des blessures peuvent expliquer la synchronisation. Parmi les 35 trios des postes 9 à 15, le 9–10–12 est seulement 21e par excédent de stabilité. Le 11–14–15 arrive premier (+8,08 points), un classement exploratoire sans correction multiple.

## Résultat précédent et rotation

| Autres postes modifiés sur 12 | Même trio | Taux |
|---|---:|---:|
| 0 à 2 | 37/70 | 52,9 % |
| 3 à 4 | 35/100 | 35,0 % |
| 5 à 12 | 32/160 | 20,0 % |

Après victoire, 65/167 reconductions (38,9 %). Après défaite, 39/161 (24,2 %). Deux nuls sont exclus du contraste. La régression linéaire de probabilité avec effets fixes club × saison donne +20,03 points après victoire. En ajoutant le rang de la rencontre et le nombre exact de changements aux douze autres postes comme effets catégoriels, l’écart est de +13,45 points. En retirant une franchise à la fois, il varie de +10,26 à +17,25 points. Pour les 220 transitions espacées de neuf jours au plus, l’écart ajusté est de +15,11 points.

Le test de signe sur les contributions résiduelles des 11 franchises utilise 2 048 inversions bilatérales, p = 0,0244 puis 0,0713. L’hypothèse de symétrie et d’indépendance des contributions est fragile avec des adversaires communs. La rotation peut elle-même découler du résultat. Ces tests exploratoires ne permettent pas d’isoler une causalité et ne fournissent pas de bonus psychologique.

## Entraîneur et renouvellement

Sur 2024 et 2025, les huit clubs-saisons avec nouvel entraîneur comptent 21 maintiens sur 80, contre 50 sur 140 dans les quatorze autres. Pour comparer les changements à l’intérieur des clubs, le script prend la différence 2024 moins 2025 de chaque club puis la demi-différence entre les moyennes des clubs changeant en 2024 et en 2025. Résultat de −0,167 maintien par dix transitions, soit −1,67 point. Parmi 9 240 affectations théoriques de cinq changements en 2024 et trois en 2025 sans doublon, p bilatérale = 0,857. Les trois clubs sans changement participent au réservoir de permutation. Les nominations ne sont pas aléatoires. Le contraste ne justifie pas une remise à zéro des automatismes.

## Nouveaux trios et relations préexistantes

Sur 242 XV de 2024 et 2025, 52 reprennent le trio exact de la fenêtre précédente, 42 recomposent les rôles avec trois joueurs déjà observés et 148 incluent au moins un titulaire absent des onze feuilles précédentes du club. Cette dernière catégorie peut inclure un retour de blessure ou une promotion interne. Elle ne prouve aucun recrutement.

Parmi ces 148 cas, 98 conservent une paire ayant déjà débuté ensemble et 50 aucune. Parmi les 42 recompositions, 14 réunissent trois joueurs déjà titulaires ensemble dans d’autres rôles. Deux autres ont chacune des trois paires déjà observées sans aucun départ à trois. Les 26 autres ont une ou deux paires observées. Les comptes portent sur des compositions, avec répétitions.

## Mise en œuvre proposée

Avant le match, lire les trois compteurs de départs communs par paire, le compteur à trois tous postes et le compteur à trois dans ces rôles. Pendant le match, la visibilité et les actions échangées peuvent modifier la confiance directionnelle du modèle 0.11. Après le match, actualiser les compteurs d’exposition puis, séparément, les souvenirs d’actions. Ne pas utiliser les changements du prochain XV comme prédicteurs disponibles avant sa sélection. Le test suivant devra comparer la valeur prédictive des paires et du trio sur des saisons tenues à l’écart. Aucune relation sociale n’est directement étiquetée ici.

## Reproduction

Dans le même répertoire, exécuter `python3 analyse12.py` avec `xv12.csv`. Python standard 3.9 ou ultérieur. Le programme réécrit `groupes12.csv` (22 bilans club-saison) et `liens12.csv` (242 observations). Les colonnes depart des paires comptent les départs communs de la saison précédente, tous postes. Le suffixe 10 désigne le nombre de transitions et 11 le nombre de feuilles. L’écart de score est calculé du point de vue du club.
