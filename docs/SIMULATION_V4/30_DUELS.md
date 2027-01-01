# Difficulté du duel et effets individuels

Sur les 242 rencontres des chapitres précédents, on estime le risque que le premier plaquage principal enregistré sur une course soit codé manqué. Les deux effets individuels sont des estimations continues, conditionnelles aux variables disponibles.

## Dictionnaire pour le simulateur

| Variable | Type et unité | Utilisation |
|---|---|---|
| Plaquage manqué | Binaire, 0 ou 1 | Cible historique |
| Difficulté de la situation | Probabilité de 0 à 1 | Risque de base selon le contexte |
| Classe de difficulté | Ordinale, 1 à 5 | Contrôle du classement sur une autre saison |
| Effet du plaqueur | Quantitatif latent, logit | Positif si le défenseur réduit le risque |
| Effet du porteur | Quantitatif latent, logit | Positif si le porteur augmente le risque |

On ajoute au logit du contexte l'effet du porteur et on retranche celui du plaqueur. Une régression logistique fixe le contexte, puis on estime conjointement les deux séries de coefficients avec une pénalité quadratique de 10 fois la demi-somme des carrés. Les joueurs inconnus reçoivent un effet nul. La structure s'inspire du modèle de Rasch avec une difficulté variable. Ces coefficients reflètent aussi les facteurs non observés comme la vitesse, le soutien et les consignes.

## Validation temporelle

L'apprentissage sur 2017–18 utilise 18 571 duels. Les quintiles de risque du contexte seul sont fixés sur cette saison. En 2018–19, les 16 222 duels donnent les résultats suivants.

| Difficulté | Duels | Risque moyen prévu | Manqués observés |
|---|---:|---:|---:|
| 1 | 3 008 | 3,89 % | 3,76 % |
| 2 | 3 090 | 6,30 % | 5,89 % |
| 3 | 3 236 | 9,43 % | 8,00 % |
| 4 | 3 356 | 14,86 % | 14,66 % |
| 5 | 3 532 | 24,49 % | 21,43 % |

Le classement se vérifie, avec une surestimation de 3,06 points dans la classe supérieure. Le score de Brier descend de 0,094957 pour le contexte à 0,094787 avec le plaqueur seul, 0,094730 avec le porteur seul et 0,094521 avec les deux. Le gain combiné de 0,46 % reste modeste. Son intervalle absolu à 95 % par match est de 0,000107 à 0,000761. Les intervalles par plaqueur et par porteur sont également positifs. L'apport spécifique de chacun par rapport à l'autre reste incertain selon le regroupement.

En comparant le code manqué à tous les autres résultats, le gain tombe à 0,27 % et l'intervalle par porteur inclut zéro. Les intervalles utilisent séparément 10 000 tirages de matchs, de plaqueurs ou de porteurs, à modèle fixe. Les deux saisons ont déjà servi à explorer plusieurs hypothèses.

## Sélection et précautions

- Le code 2 indique une tentative, le résultat 161 un manqué. Les 10 663 lignes de code 12 sont ignorées pour éviter le double comptage. Le périmètre strict oppose uniquement 153 (complet) et 161 (manqué).
- Sur 87 668 lignes de code 2, on retire 17 919 assistances, 11 099 lignes sans course correspondante, 5 603 associations ambiguës, 8 217 interventions suivantes et 345 lignes hors périmètre. Il reste 44 485 duels, dont 34 793 stricts.
- On exige une course adverse unique avec mêmes période, séquence, possession et phase et des coordonnées en miroir sur 100 × 68 m. Le premier défenseur est déterminé par l'ordre XML. Cette sélection peut sous-représenter les actions complexes. Le taux obtenu ne correspond pas au taux officiel.
- Le contexte inclut les postes, équipes, zone, distance à la touche par bandes, période, rang de phase, score et type de course. Ce dernier doit déjà être connu si le modèle est utilisé en simulation. Les résultats du contact restent exclus des prédicteurs.

[Profils d'apprentissage](../../server/chronologies/duels.csv) · [Bilan et contrôles](../../server/chronologies/duels.json)

Le seuil d'affichage de 30 duels par rôle donne 250 profils de plaqueur et 240 de porteur. Une personne peut figurer dans les deux groupes. La colonne manques dénombre les échecs du défenseur dans les deux rôles. La colonne attendus_contexte additionne les probabilités sans effets individuels. Exemple pour Mako Vunipola en attaque, 14 plaquages manqués par ses adversaires sur 85 duels contre 6,62 attendus. Cet exemple est descriptif et ne valide pas à lui seul une aptitude permanente. Aucun coefficient n'est appliqué automatiquement au moteur.

```sh
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/duels.py dossier_XML resultats
python3 server/chronologies/test_duels.py
```

Suite — [Charge récente, score et duel précédent](31_DYNAMIQUE_DUELS.md)
