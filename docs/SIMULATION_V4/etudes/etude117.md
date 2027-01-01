# Rugby Manager • 1.17 • Des groupes sans appartenance initiale

## Décision pour le moteur

Éviter de donner à chaque agent accès aux relations de tous ses partenaires. Dans ce prototype, cette connaissance combinée à une forte influence sociale conduit systématiquement à deux camps. Un échantillon limité d’avis donne des groupes beaucoup moins stables. Il faut donc calibrer qui connaît qui avant de vouloir simuler une crise.

## Trois saisons, 45 joueurs, 990 relations

Les 60 vestiaires initiaux sont réutilisés sous sept règles. Chaque lien est au hasard positif ou négatif avec la même probabilité. Il n’existe ni groupe préalable, ni relation neutre. À chaque tour, 15 % des liens en moyenne sont réévalués simultanément. Une saison représente vingt tours, sans transferts.

| Règle en saison 3 | Groupes moyens | Modularité des liens positifs | Témoin mélangé | Paires dont l’appartenance commune change depuis la saison 2 |
|---|---:|---:|---:|---:|
| Aucune influence | 4,22 | 0,100 | 0,101 | 36,4 % |
| Influence modérée | 3,53 | 0,125 | 0,100 | 39,7 % |
| Influence forte, tous les partenaires | 2,00 | 0,451 | 0,099 | 0,7 % |
| Influence forte, quatre avis | 4,00 | 0,108 | 0,100 | 37,8 % |
| Influence forte sans rapprochement par hostilité commune | 5,40 | 0,353 | 0,315 | 29,4 % |

Une paire change de statut lorsque ses deux membres passent du même groupe à des groupes différents ou inversement. On ne compare pas les numéros attribués aux groupes. Le changement de signe d’une relation est une autre mesure. Dans la variante forte complète, 4,3 % des relations changent de signe entre les saisons 2 et 3.

### Stabilité dans le temps

Les groupes sont détectés sur les liens positifs par optimisation locale de la modularité puis agrégation, sans imposer leur nombre. Le témoin permute les signes entre les 990 paires en gardant le nombre de liens positifs, mais sans préserver le nombre d’amis de chacun. Même le hasard donne environ quatre groupes. Chaque réseau a un témoin par saison et les tableaux en présentent les moyennes.

Pour éviter de mesurer uniquement la séparation que l’algorithme vient de construire, on fige les groupes détectés en fin de saison 2 et on examine les relations en fin de saison 3. Avec la règle forte complète, 99,4 % des relations internes et 0,9 % des relations externes sont positives. Avec quatre avis, les proportions atteignent 51,4 % et 49,6 %. Ces chiffres sont des moyennes par réseau.

## Mécanisme

Pour deux joueurs i et j, chaque tiers k apporte le produit des signes des liens i–k et j–k. Deux amitiés et deux hostilités donnent un vote positif, des signes opposés un vote négatif. La somme est divisée par la racine du nombre d’avis. La probabilité du lien positif vaut (1 + tanh(force × somme normalisée + biais)) / 2. La force vaut 0, 0,35 ou 0,70. Le tableau utilise un biais nul. Les variantes avec biais de −0,1 et +0,1 figurent dans bilan.csv.

La règle à quatre avis tire les tiers avec remise à chaque tour et pour chaque paire. Elle modifie à la fois la précision et la force du signal lorsque les avis convergent. La règle sans rapprochement neutralise les votes issus de deux hostilités. Elle ne laisse que 13,4 % de liens positifs en saison 3. Ce changement de densité explique l’importance du témoin propre à chaque réseau.

## Limites et prochaine expérience

Le modèle favorise structurellement la séparation en deux camps. Il n’observe aucun vestiaire réel et ne démontre aucun effet sur la performance. Tous les joueurs se connaissent, les relations sont réciproques et l’hostilité initiale est artificiellement fréquente. Un test plus réaliste consisterait à introduire des relations neutres et des contacts limités par les entraînements, les postes et les minutes partagées. Il faudrait vérifier si les classements restent stables quand les liens sont asymétriques.

## Reproduction

Installer les dépendances avec `python3 -m pip install -r requirements.txt`, puis exécuter `python3 groupes.py` et `python3 visuel.py`. Le premier génère les 1 680 lignes de mesures, les moyennes et les matrices de la graine 0. Le second crée vestiaire117.html, utilisable hors ligne. Le tri par groupe final sert à la lecture visuelle et ne participe pas à la simulation. Les matrices utilisent +1 et −1 et une diagonale nulle. Le dépôt principal reste inchangé.
