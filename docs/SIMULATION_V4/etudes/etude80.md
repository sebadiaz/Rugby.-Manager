# Rugby Manager • 0.80 — Où consacrer huit observations supplémentaires ?

Sur les 218 joueurs de 0.79, deux classements utilisant les mêmes mètres par course ajustés laissent 17 des 22 futurs premiers hors de leurs deux listes. Le second classement pondère les écarts selon le nombre de courses. Il apporte ici peu de nouvelles pistes. Un autre indicateur mérite un essai sur une saison indépendante.

## Huit places après une première sélection de 22

On conserve les 22 premiers du classement brut de 2017–2018, qui comprennent cinq des 22 premiers en 2018–2019. On choisit huit autres joueurs parmi les 196 restants en utilisant uniquement les indicateurs initiaux. La cible reste le classement des 22 premiers en mètres ajustés. Chaque ligne mobilise donc 30 places au total.

| Critère des huit places | Cibles supplémentaires | Total retrouvé | Mètres ajustés moyens des huit en deuxième saison |
|---|---:|---:|---:|
| Suite du classement brut | 0 | 5 | +0,091 |
| Estimation bayésienne centrée | 0 | 5 | +0,036 |
| Moyenne des rangs | 0 | 5 | +0,061 |
| Courses longues et rareté des courses sans gain | 1 | 6 | +0,165 |
| Fréquence ajustée des courses d’au moins 10 m | 2 | 7 | +0,412 |

Les critères supplémentaires ont été explorés après examen des désaccords. Ces deux joueurs constituent une piste fragile. Aucune nouvelle observation vidéo n’a été recueillie. Le budget représente un nombre de dossiers à examiner, chaque dossier étant supposé de coût identique. Ce test ne mesure pas ce que le recruteur apprendrait après avoir revu ces joueurs.

## Accord et désaccord

| Groupe | Joueurs | Futurs premiers parmi les 22 | Médiane des courses initiales |
|---|---:|---:|---:|
| Accord | 14 | 3 | 68 |
| Brut seul | 8 | 2 | 40,5 |
| Pondéré seul | 8 | 0 | 128 |
| Hors des deux listes | 188 | 17 | 78,5 |

L’accord donne 3/14 contre 2/16 pour le désaccord. Le test exact bilatéral de Fisher donne p = 0,642, à titre exploratoire. Les deux classements partagent leurs données et ne représentent pas deux avis humains indépendants. Les rangs imposent des dépendances et la taille de l’échantillon limite la comparaison.

Même un arbitrage parfait entre les 16 dossiers controversés, en gardant les 14 accords et huit autres joueurs, n’aurait retrouvé que cinq cibles. Le problème est donc aussi celui des joueurs absents des listes.

## Arbitrage à budget fixe

Pour 22 places, l’arbitrage conserve les 14 accords puis classe les autres selon le rang centile des courses longues moins le rang centile des courses sans gain. Il retrouve quatre futurs premiers et donne le meilleur écart moyen de cette comparaison (+0,093 m contre −0,005 pour la liste brute). Ces critères changent de classement selon le nombre de places. Pour une cible et des listes de 44, le classement pondéré trouve 14 joueurs et le brut 13. On ne peut pas attribuer une supériorité générale à une méthode.

## Application proposée

Donner au responsable du recrutement deux objectifs séparés dans le jeu. Il peut faire réexaminer un dossier contesté ou élargir le vivier à partir d’une autre compétence. Mesurer les nouveaux candidats identifiés à budget fixe. Sur une saison indépendante, figer avant le test les huit places réservées aux courses longues et comparer avec les huit suivants du classement brut. Il faudra aussi vérifier la couverture par poste. Aucune modification du moteur n’a été faite.

## Fichiers et contrôles

Source des agrégats — [export du projet](https://github.com/sebadiaz/Rugby.-Manager/blob/15275c54017de0baf51147dbf2a89b81b4a42cd9/server/chronologies/percussion_joueurs.csv). Les trois indicateurs sont des écarts aux attentes du modèle de contexte. Le classement brut utilise l’écart initial sans pondération supplémentaire. Seuls les joueurs ayant au moins 20 courses admissibles chacune des deux saisons entrent dans le test. Le classement ignore les quotas de postes et ne mesure pas le potentiel global.

Dans l’export 0.79, le nom poste servait à la fois au numéro et à la moyenne prédite par poste. Le fichier previsions79_corrigees.csv sépare poste et moyenne_poste. Les autres colonnes ont été vérifiées identiques. L’ancienne archive reste inchangée.

Avec Python, pandas, NumPy et SciPy, exécuter `python3 recalcul79.py` puis `python3 recrutement80.py`. Les fichiers groupes80.csv et budget80.csv donnent les variantes à 11, 22 et 44 places. audit80.csv détaille les 218 dossiers pour la cible de 22. Les cinq dernières lignes de controles80.txt indiquent les résultats des huit places supplémentaires dans l’ordre centre, complement, dix, rang_moyen, brut.
