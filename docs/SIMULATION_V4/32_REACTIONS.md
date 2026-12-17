# Les réactions individuelles se répètent-elles ?

**Décision pour le jeu.** Conserver les observations de match. Les résultats disponibles ne justifient pas de note permanente de résilience, de résistance à la fatigue ou de sang-froid chez les défenseurs. Les mesures portent sur les plaquages manqués. Les états mentaux restent inconnus.

## Stabilité sur deux saisons

Pour chaque défenseur et chaque saison, on calcule le taux de plaquages manqués moins le risque moyen prévu dans chacune des deux situations comparées. La différence de ces deux écarts donne un indicateur continu. Un signe positif correspond à davantage d'échecs qu'attendu dans la première situation par rapport à la seconde.

| Situations comparées | Défenseurs | Corrélation des rangs entre saisons | Intervalle à 95 % |
|---|---:|---:|---:|
| Après un manqué contre après un plaquage complet | 102 | +0,044 | −0,176 à +0,257 |
| Au moins deux duels dans les cinq dernières minutes contre zéro ou un | 167 | −0,014 | −0,172 à +0,146 |
| Dès la 60e minute, écart de sept points ou moins contre écart supérieur | 118 | −0,037 | −0,232 à +0,157 |

Chaque joueur doit avoir au moins 20 duels admissibles par saison et au moins deux observations de chaque côté de la comparaison par saison. Les intervalles reposent sur 5 000 rééchantillonnages de joueurs, à prévisions fixées. Le modèle de référence du chapitre 31 inclut les identités et les quatre blocs de contexte. Il est ajusté en 2017–18, puis conservé en 2018–19. Les résidus de la première saison sont donc calculés sur l'apprentissage.

## Les classifications résistent-elles au changement de saison ?

77 joueurs sont comparables sur les trois axes. On standardise leurs valeurs de la première saison puis on ajuste les k-moyennes avec 30 initialisations. On réutilise la même échelle et les mêmes centres pour classer les observations de la saison suivante.

| Groupes | Même groupe un an après | Indice de Rand ajusté |
|---|---:|---:|
| 2 | 62,3 % | 0,007 |
| 3 | 55,8 % | 0,069 |
| 4 | 45,5 % | 0,077 |

L'indice vaut 1 pour deux répartitions identiques et avoisine zéro quand la ressemblance correspond au hasard compte tenu des tailles de groupes. Avec deux classes, la plus grande réunit 54 joueurs puis 59 sur 77. L'accord brut de 62,3 % est donc trompeur. En portant le minimum par situation à trois, il reste 36 joueurs communs et une des quatre classes est vide en deuxième saison. À cinq, seuls cinq joueurs restent et aucune classification n'est ajustée.

## Prévision sur les 16 174 duels de test

On teste également des réactions continues sur tous les duels sans sélection par volume. On ajoute à la régression logistique du chapitre 31 une interaction par défenseur et par axe, codée +0,5 ou −0,5 et zéro hors comparaison. Les joueurs inconnus n'ont pas d'ajustement. Les groupes exploratoires ne sont pas utilisés pour prédire les duels.

| Modèle | Brier, plus bas préférable |
|---|---:|
| Référence | 0,094383 |
| Réaction à l'échec | 0,094433 |
| Réaction à la charge | 0,094531 |
| Réaction au score en fin de match | 0,094398 |
| Trois réactions | 0,094591 |

La hausse d'erreur avec les trois réactions est d'environ 0,22 % en relatif. Son intervalle absolu par match va de +0,000077 à +0,000337. Les intervalles par plaqueur et par porteur vont dans le même sens. Les données ont déjà servi à explorer plusieurs hypothèses.

## Que pourrait-on détecter avec ce volume ?

Contrôle synthétique séparé des observations historiques. On conserve les situations réelles et les risques de référence. Dans chaque répétition, chaque joueur reçoit au hasard un signe fixe pour les deux saisons. Dans la situation exposée uniquement, on multiplie ou divise sa cote d'échec p/(1−p) par le facteur indiqué. Avec un risque initial de 10 %, le facteur 2 produit ainsi 18,2 % ou 5,3 %. Les issues sont simulées indépendamment. Les historiques d'exposition restent fixes, même après un échec simulé.

| Proportion de simulations détectant un signal | Facteur 1,5 | Facteur 2 | Facteur 3 |
|---|---:|---:|---:|
| Après échec | 11,8 % | 38,6 % | 92,5 % |
| Charge récente | 31,2 % | 86,5 % | 100 % |
| Fin serrée | 11,9 % | 30,8 % | 85,6 % |

Pour chaque axe, 1 000 simulations par facteur. On compte les corrélations de rang supérieures au 95e percentile de 1 000 simulations sans effet individuel supplémentaire. Ce contrôle illustre la sensibilité du protocole à des effets hypothétiques. Il ne donne pas la probabilité qu'un joueur possède un trait. Une réaction modérée peut facilement passer inaperçue. Une saison indépendante et davantage d'occasions par joueur seraient particulièrement utiles après échec et en fin serrée.

[Résultats historiques](../../server/chronologies/reactions.json) · [Contrôle synthétique](../../server/chronologies/sensibilite.json)

```sh
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
python3 server/chronologies/reactions.py dossier_XML > /tmp/reactions.json
python3 server/chronologies/sensibilite.py dossier_XML > /tmp/sensibilite.json
(cd server/chronologies && python3 -m unittest test_reactions test_dynamique test_duels)
```

Suite — [Réseau des passes entre titulaires](33_RESEAU.md)
