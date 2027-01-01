# Rugby Manager • 1.09 • Les automatismes des 8, 9, 10, 12 et 15

**Décision pour le moteur.** L’expérience récente de ces duos ne justifie pas un bonus automatique sur le score. Conserver un historique par paire et par rôle pour tester des actions précises, comme la transmission de l’annonce du 10 au 9 ou le soutien du 12 après une prise d’intervalle.

## Prévision de l’écart de points

On prévoit les points de l’équipe à domicile moins ceux du visiteur. L’erreur absolue moyenne est exprimée en points de match. Un chiffre faible indique une meilleure prévision.

| Variables ajoutées à la référence | 2024, 96 matchs | 2025, 94 matchs |
|---|---:|---:|
| Aucune | 15,781 | 16,161 |
| Moyenne des dix duos | 15,751 | 16,266 |
| Dix duos séparés | 15,604 | 16,570 |
| 9 et 10 uniquement | 15,792 | 16,161 |
| 10 et 12 uniquement | 15,704 | 16,148 |

Les dix duos améliorent la prévision sur 52 matchs sur 96 en 2024 puis sur 44 sur 94 en 2025. En moyenne pondérée sur les deux années, l’erreur augmente de 0,113 point. Même le gain observé pour le 10 et le 12 les deux années reste inférieur à un dixième de point par match. Ces comparaisons exploratoires ne permettent pas de sélectionner une paire gagnante.

## Trois contrôles

1. **Autres groupes.** Pour chacune des 3 003 combinaisons de cinq numéros parmi quinze, on compare le modèle avec ses dix duos à sa propre référence qui tient compte de la stabilité de ces cinq postes. Le groupe étudié se classe 542e en 2024, 1 707e en 2025 et 709e au cumul. Le classement porte sur la réduction d’erreur. Il ne prouve aucune supériorité tactique. Les groupes partagent les mêmes matchs et de nombreux joueurs.
2. **Temps réellement partagé au coup d’envoi.** Quand deux titulaires actuels ont débuté respectivement a et b des trois matchs précédents au même numéro, le nombre attendu de départs communs sous répartition indépendante est a × b / 3. On retire cette valeur du nombre observé. L’ajout des dix écarts à une référence incluant les dix valeurs attendues réduit l’erreur de 0,106 point en 2024 et l’augmente de 0,657 en 2025. Cet indicateur ne mesure pas les minutes partagées.
3. **Régularisation et compétition.** Avec une pénalisation ridge de 100 au lieu de 10, le modèle à dix duos perd environ 0,04 point en 2024 et 0,02 en 2025. En 2025, à pénalité 10, l’erreur baisse de 0,109 en Super Rugby Pacific mais augmente de 0,885 en NPC. Le résultat varie avec le contexte.

## Données et méthode

Les extraits locaux de [Rugby-Data](https://github.com/transientlunatic/Rugby-Data) contiennent 424 matchs de Super Rugby Pacific (2022 à 2025) et de NPC néo-zélandais (2024 et 2025) réunis. On retient 296 matchs avec le XV actuel et les trois précédents disponibles pour chaque équipe dans la saison. Les premières rencontres servent à construire les historiques. Les noms normalisés sont pseudonymisés. Les lacunes des extraits ou les variantes de noms peuvent rompre artificiellement une série.

La référence inclut la compétition, les différences domicile-visiteur de marge moyenne antérieure dans la saison, de marge au dernier match, de titulaires reconduits même à un autre poste, de départs aux mêmes numéros sur trois matchs pour le XV puis pour les cinq postes étudiés. Le modèle enrichi ajoute pour chaque paire la différence de nombre de titularisations communes aux mêmes numéros sur les trois rencontres précédentes. Les compositions sont supposées connues avant le coup d’envoi. Aucun résultat du match cible ne sert à le prévoir.

La régression ridge est ajustée uniquement sur les années précédentes après standardisation sur l’apprentissage. La pénalité principale vaut 10. En 2024, les 106 matchs d’apprentissage proviennent tous du Super Rugby Pacific. En 2025, l’apprentissage couvre 202 matchs des deux compétitions. Le test mesure la prévision de la marge, pas une relation causale. Il ne contrôle pas les blessures, la météo, la qualité propre de chaque joueur, les consignes ou les changements de staff.

## Prochain test utile pour les agents

Sur une sortie de mêlée, conserver l’adversaire, les aptitudes individuelles et la vitesse de montée défensive. Modifier séparément la familiarité entre les 9 et 10 et celle entre les 10 et 12. Mesurer le délai avant la passe, la fréquence des changements d’annonce compris et la proportion de courses de soutien synchronisées. Une bonne lecture suivie d’une mauvaise passe doit rester identifiable. Ces mesures nécessitent des événements horodatés ou des séquences simulées, absents des compositions.

## Reproduction

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 analyse.py`. Les fichiers xv.csv et matchs.csv suffisent. Les variables de chaque match, les prévisions annuelles, les scores et les 3 003 comparaisons figurent dans les CSV correspondants. sortie.txt conserve le résultat de référence. Le script extraction.py documente seulement la récupération des scores depuis les extraits .mini d’origine non inclus. Les références se trouvent dans sources.json.
