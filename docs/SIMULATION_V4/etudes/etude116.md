# Rugby Manager • 1.16 • Trois défaites et une sélection contestée

## Le résultat qui change la décision du manager

Dans les vestiaires cloisonnés, après trois défaites et trois sélections contestées par les mêmes six joueurs, une explication adressée à ces six joueurs porte la confiance moyenne à 59,0 sur 100. Un message de même intensité adressé aux six proches du capitaine la porte à 59,1. Pourtant, l’écart entre les groupes vaut respectivement 2,1 et 13,0 points. Afficher uniquement la moyenne masquerait cette différence.

## Distinguer une baisse générale d’une fracture entre groupes

Valeurs du troisième tour, moyennées sur 120 vestiaires cloisonnés avec préférence pour les avis proches. L’écart est calculé dans chaque vestiaire entre les moyennes du groupe le plus confiant et du moins confiant.

| Situation | Confiance moyenne | Écart entre groupes |
|---|---:|---:|
| Aucun choc | 70,0 | 1,6 |
| Trois défaites seules | 55,1 | 1,9 |
| Six contestataires du même groupe, sans défaites | 64,5 | 16,8 |
| Trois défaites et deux contestataires par groupe | 50,1 | 2,2 |
| Trois défaites et six contestataires du même groupe | 49,6 | 16,9 |

Dans ce modèle, la concentration des frustrations suffit à produire un écart. La dispersion individuelle reste élevée même avec deux contestataires par groupe. Les trois groupes existent avant la crise. Ces résultats ne prouvent ni l’apparition spontanée de clans ni la perte effective d’autorité du coach.

## Comparer les interventions

Résultats au sixième tour après trois interventions, lorsque les contestataires appartiennent au même groupe et que l’équipe a perdu trois fois.

| Intervention | Ensemble | Six contestataires | Écart entre groupes |
|---|---:|---:|---:|
| Silence | 55,5 | 42,0 | 10,4 |
| Capitaine favorable, auprès de ses proches | 59,1 | 46,0 | 13,0 |
| Explication aux six concernés | 59,0 | 65,1 | 2,1 |
| Capitaine opposé, auprès de ses proches | 51,9 | 37,9 | 14,3 |

Le capitaine ne touche en moyenne que 0,89 contestataire parmi ses six contacts prioritaires. Dans 76 des 120 vestiaires cloisonnés, son intervention favorable laisse un écart plus élevé que le silence. Dans les 120 vestiaires ouverts, ce cas se présente 79 fois. Il est donc possible d’aider les joueurs concernés tout en aidant davantage leurs partenaires.

### Contrôle à message identique

On impose au capitaine de s’adresser à six joueurs et on fait varier le nombre de contestataires parmi eux. L’effet direct est constant pour chaque destinataire.

| Contestataires touchés | Ensemble | Six contestataires | Écart entre groupes |
|---|---:|---:|---:|
| 0 | 59,1 | 42,3 | 13,5 |
| 2 | 59,1 | 50,5 | 8,9 |
| 4 | 59,1 | 58,1 | 4,5 |
| 6 | 59,0 | 65,1 | 2,1 |

À destinataires identiques, le coach et le capitaine ont exactement le même effet par construction. Le modèle ne permet donc pas de départager leur crédibilité personnelle. Trois tours après l’arrêt des interventions, les écarts restent de 8,6 points pour les proches du capitaine contre 1,6 pour le groupe directement concerné. Sans préférence pour les avis proches, ces écarts valent 8,7 et 1,5.

## Protocole et limites

Les 240 réseaux synthétiques de l’étude 1.01 utilisent 120 graines, chacune donnant un réseau ouvert et un réseau cloisonné de 45 joueurs répartis en trois groupes de quinze. Le capitaine a le degré pondéré le plus élevé. Ses proches sont classés selon les relations directes et les chemins en deux étapes. La confiance initiale varie entre 63 et 77 sur 100 et la sensibilité entre 0,7 et 1,3.

À chaque tour, la confiance combine 55 % de la valeur personnelle précédente, 35 % de la moyenne des voisins et 10 % du niveau initial. Le poids de chaque lien est multiplié par exp(−k × écart absolu de confiance sur l’échelle 0–1), avec k égal à 0 ou 5. Les valeurs sont mises à jour simultanément puis limitées à l’intervalle 0–1.

Aux tours 1 à 3, chaque défaite retire 5,5 points à tous et chaque décision contestée 16 points aux mêmes six joueurs, avant modulation par leur sensibilité. Aux tours 4 à 6, le message ajoute ou retire 10 points aux six destinataires. Aux tours 7 à 9, aucun nouveau choc. Ces coefficients sont hypothétiques et favorisent mécaniquement une réparation ciblée. Une explication n’est pas nécessairement convaincante en réalité. Les joueurs ne changent pas de groupe, les liens de base restent fixes et le modèle ne mesure pas les victoires futures.

## Pour le moteur

Suivre la confiance individuelle envers le coach, l’écart entre groupes et la liste des joueurs directement touchés par une décision. Conserver la portée du message séparément de sa crédibilité. Le prochain contrôle utile consiste à faire varier la fiabilité passée de la parole du coach et du capitaine à destinataires identiques.

## Reproduction

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 crise.py`. Le fichier reseaux.py régénère les réseaux. essais.csv détaille les essais et bilan.csv fournit les moyennes sur une échelle de 0 à 1. Les plans c0 à c6 contrôlent le nombre de joueurs concernés parmi les destinataires. Les tests vérifient l’identité des scénarios avant intervention et l’équivalence entre c6 et coach. Aucun changement dans le dépôt principal.
