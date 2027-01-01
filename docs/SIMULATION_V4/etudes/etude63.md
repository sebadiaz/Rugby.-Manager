# Rugby Manager 0.63 — Le premier retour après un plaquage manqué

## Décision pour le moteur

Conserver le moment du premier retour comme cible de validation. Les données disponibles ne justifient pas de pénalité automatique de fatigue ou de concentration aux duels 2 et 3. Un joueur qui revient dès le premier duel sort par définition du décompte des premiers retours tardifs, même s'il intervient de nouveau.

## Décomposition des 23 983 fenêtres

Les fenêtres de 2017 et 2018 retiennent les trois duels observés suivants de la même défense et de la même période, en cinq minutes au maximum. Tous les délais sont inclus. La version 0.62 distinguait notamment le sous-ensemble des duels à 15 secondes ou moins. Les fenêtres peuvent se recouper.

| Premier retour du défenseur | Après réussite | Après échec |
|---|---:|---:|
| Duel 1 | 928 / 21 489 (4,32 %) | 187 / 2 494 (7,50 %) |
| Duel 2 ou 3 | 3 329 / 21 489 (15,49 %) | 319 / 2 494 (12,79 %) |
| Au moins un retour | 4 257 / 21 489 (19,81 %) | 506 / 2 494 (20,29 %) |
| Duel 2 ou 3 parmi ceux absents au duel 1 | 16,19 % | 13,83 % |
| Plaquage réussi au premier retour parmi les revenants | 3 929 / 4 257 (92,30 %) | 437 / 506 (86,36 %) |

Le surplus immédiat de 3,18 points est compensé en grande partie par 2,70 points de premiers retours tardifs en moins. La différence cumulée de 0,48 point change de signe selon la saison (−0,78 en 2017 et +2,00 en 2018). Chez les seuls joueurs absents au duel 1, l'écart tardif est de −3,38 points puis −1,14 point. Ce sous-groupe ne permet pas de mesurer la fatigue consécutive à une intervention immédiate.

## Pourquoi la qualité du plaquage demande une précaution supplémentaire

Le taux brut de réussite au premier retour est inférieur de 5,93 points après un échec. Dans le tableau historique, en donnant le même poids aux joueurs observés dans les deux conditions sur la saison, les écarts sont −3,12 points en 2017 et +0,42 en 2018 (p de Holm 0,561 et 0,869). En restreignant la comparaison au même match, ils deviennent +9,46 et +16,99 points (p de Holm 0,112 et 0,0067). Les populations et les pondérations changent. Une faible p-value ne corrige pas un éventuel biais de sélection.

### Contrôle négatif sur données artificielles

Le script génère 100 000 séries par longueur. Chaque duel a une probabilité indépendante de réussite de 90 %. Seules les séries qui contiennent les deux types de résultats initiaux sont retenues. Chaque série comparable a le même poids. On mesure la réussite suivante après échec moins après réussite.

| Duels | Paires chevauchantes | Paires disjointes | Cibles indépendantes à sélection identique |
|---|---:|---:|---:|
| 4 | +33,31 pts | −0,45 pt | −0,25 pt |
| 6 | +20,01 pts | +0,30 pt | −0,12 pt |
| 10 | +11,13 pts | +0,13 pt | −0,05 pt |
| 16 | +6,66 pts | +0,01 pt | +0,05 pt |

Un même duel peut être le résultat de la paire précédente et le point de départ de la suivante. Quand une série courte n'a qu'un échec, celui-ci est souvent précédé et suivi d'une réussite. La sélection élimine les séries sans échec. Le contrôle illustre ce mécanisme possible. Il ne chiffre pas le biais réel des matchs, où les retours ne sont pas systématiques. Ne pas soustraire les écarts simulés des écarts observés.

## Mesure manquante

Il faut conserver trois indicateurs distincts par fenêtre, un par duel, même après un premier retour. Pour tester le coût différé, comparer la présence puis la réussite aux duels 2 et 3 suivant la participation au duel 1. Distinguer une occasion accessible d'une absence de possibilité de plaquer. Relever le temps au sol, la course de retour, les contacts récents, la zone, la possession et le poste. Utiliser des fenêtres disjointes en sensibilité et tenir compte des répétitions par joueur et par match. La fatigue mentale exige une mesure indépendante de la charge physique.

## Reproduction

[Table source](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/retour_defense.csv) et [code historique](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/retour_defense.py). Les données brutes XML ne sont pas retraitées. Avec Python 3 et NumPy, exécuter `python3 analyse63.py` dans le dossier extrait. Le script reconstruit les effectifs du premier retour tardif par soustraction, sans doubler les lignes du contrôle par match, puis génère le contrôle négatif avec la graine 63.
