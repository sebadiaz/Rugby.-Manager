# Rugby Manager 0.13 — L’expérience commune du 9, du 10 et du 12 aide-t-elle à prévoir le score ?

**Décision pour le moteur.** Conserver l’historique des associations. Aucun bonus fixe de points ou de victoire n’est justifié par cet essai. La stabilité des compositions étudiée en 0.12 et l’amélioration du score sont deux questions distinctes.

## Évaluation chronologique

Le panel reprend les copies locales du projet issues de [transientlunatic/Rugby-Data](https://github.com/transientlunatic/Rugby-Data). Une ligne représente un match. Les deux XV sont comparés dans la même ligne. Le périmètre est élargi par rapport à la version 0.12 aux rencontres disponibles avec les deux XV, y compris les Rebels quand ils jouaient. Les 78 scores de 2022 initialisent les niveaux. Deux matchs de 2022 sans composition exploitable ne mettent pas à jour les joueurs. Les 78 matchs de 2023 et 66 de 2024 servent à estimer les coefficients, les 62 de 2025 à mesurer l’erreur. Les compositions vides de 2026 sont exclues.

La cible est la marge finale de A sur B, A étant le premier club indiqué. Le modèle apprend un avantage moyen pour cette position via la constante. Le stade effectif et le terrain neutre ne sont pas renseignés dans cette extraction. Ce contrôle du terrain est donc partiel. Les prédictions supposent les XV connus. Les niveaux sont mis à jour après chaque date de match, même en 2025, sans réestimation des coefficients sur les résultats de 2025. Il s’agit d’une prévision avant chaque rencontre, pas d’une projection de toute la saison en février.

| Modèle Ridge, pénalité 10 | Erreur absolue moyenne 2024 | Erreur absolue moyenne 2025 | Racine de l’erreur quadratique moyenne 2025 |
|---|---:|---:|---:|
| Niveau des équipes | 14,525 | 14,275 | 18,118 |
| Base avec composition | 15,065 | 14,545 | 18,267 |
| Base et trois binômes | 15,011 | 14,537 | 18,210 |
| Base, binômes et trio | 14,962 | 14,541 | 18,271 |

Les erreurs sont en points de rugby. La colonne 2024 utilise uniquement 2023 pour estimer les coefficients. En 2025, le modèle complet améliore 28 prédictions sur 62 face à la base. Pour 17 matchs, les deux trios ont la même fréquence antérieure dans ces rôles, ce qui réduit l’information disponible.

## Incertitude sur le gain moyen en 2025

Un gain positif correspond à une baisse de l’erreur absolue. Pour chaque rencontre on soustrait les erreurs sur le même résultat.

| Ajout | Gain moyen | Intervalle bootstrap à 95 % | p bilatérale |
|---|---:|---:|---:|
| Binômes à la base | +0,0081 | −0,075 à +0,098 | 0,862 |
| Trio après les binômes | −0,0044 | −0,129 à +0,119 | 0,945 |
| Ensemble à la base | +0,0038 | −0,128 à +0,137 | 0,958 |

20 000 rééchantillonnages des 13 semaines ISO avec remise et toutes les 8 192 inversions de signe des sommes hebdomadaires. La p-value porte sur le gain prédictif, pas sur un coefficient Ridge. Le test suppose une symétrie des écarts hebdomadaires et une indépendance entre blocs. Les mêmes équipes reviennent d’une semaine à l’autre. Avec une seule saison de test et des prédictions issues des mêmes modèles, ces intervalles sont exploratoires. Ils ne mesurent pas la variabilité entre saisons ni un effet causal.

## Variables disponibles avant le coup d’envoi

Chaque variable entre comme différence A moins B. La standardisation est calculée sur l’échantillon d’ajustement.

- Le niveau initial vaut zéro. Après chaque match, on calcule le résidu de la marge par rapport à quatre points d’avantage conventionnel pour A et à l’écart de niveau antérieur. Chaque club reçoit 10 % du résidu de son point de vue. Ces paramètres sont des choix de modélisation.
- La base ajoute l’expérience individuelle et une approximation de la performance passée, chacune moyennée sur le XV et sur le trio. L’expérience vaut log(1 + titularisations). La performance est la somme des résidus signés des matchs commencés, divisée par le nombre de titularisations augmenté de 12 pour limiter les extrêmes. Elle reste influencée par les partenaires et l’adversaire.
- La stabilité du XV comprend le nombre de joueurs conservés, le nombre de postes inchangés, le nombre de postes inchangés parmi les trois visés et la moyenne de log(1 + titularisations communes) sur les 105 paires. La comparaison porte sur la dernière feuille disponible, même de la saison précédente.
- Les binômes ajoutent la moyenne spécifique des trois paires 9–10, 9–12 et 10–12, tous postes antérieurs confondus. Le trio ajoute log(1 + départs communs dans ces rôles exacts). Ces compteurs traversent les saisons et les clubs.

## Vérifications de robustesse

| Variante | Base | Avec binômes et trio |
|---|---:|---:|
| Ridge, pénalité 1 | 15,039 | 15,069 |
| Ridge, pénalité 50 | 14,142 | 14,172 |
| Ridge, pénalité 100 | 14,132 | 14,140 |
| Ridge sans historique des 105 paires | 14,585 | 14,569 |
| Ridge avec remise à zéro annuelle des liens | 14,267 | 14,198 |
| Ridge avec une variable de présence par joueur | 15,374 | 15,315 |
| Régression PLS | 14,267 | 14,874 |

La PLS utilise une composante pour la base et deux pour le modèle complet, choisies parmi 1 à 6 selon l’erreur de 2024. Les indicatrices individuelles signées valent +1 pour A, −1 pour B, zéro sinon. Leur pénalité commune est choisie sur la base de 2024 parmi 10, 30, 100 et 300. Ces variantes changent le signe du gain. Aucune n’est sélectionnée comme gagnante sur 2025.

## Limites et prochaine mesure

Les noms sont rapprochés par normalisation Unicode puis conservation des lettres a–z. Les 660 identifiants sont propres à ce fichier. Homonymes et variations d’orthographe restent possibles. L’absence de remplacements et de minutes communes empêche de mesurer le temps réellement partagé. La marge finale mélange la défense, la conquête, le jeu au pied et les actions des remplaçants. Une hypothèse plus précise à tester sur des événements horodatés serait la probabilité de franchir après une sortie de ruck où les trois joueurs sont effectivement disponibles, à pression et position de départ comparables.

## Reproduction

Placer analyse13.py et matchs13.csv ensemble, installer NumPy et scikit-learn puis lancer `python3 analyse13.py`. Le script écrit previsions13.csv. Les colonnes niveau, base, paires et trio sont les marges prévues. Les colonnes finissant par avant sont les différences de niveau et d’expérience transformées avant standardisation. Dans le fichier d’entrée A1 à A15 et B1 à B15 identifient les titulaires. Les identifiants ne correspondent pas aux codes locaux de la version 0.12.

Références des extractions locales par saison, selon sources.json.

- 2022 — a12ea42e423180e138fecd2d06d5811a9d811cea
- 2023 — 74c5fe592b99f166b69172d277e8534ac5dda873
- 2024 — ec7c808b907d822ec89a9112ee31e2d1b91450dc
- 2025 — 5a5ec187e79d537b7f4352ec73ba3769e4e9153b
