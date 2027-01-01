# Rugby Manager 0.35 — Quand personnaliser les consignes ?

**Choix proposé pour le jeu.** Démarrer avec des repères communs et une marge de choix. Observer les réactions pendant les exercices ordinaires. Pour changer durablement les consignes, rechercher une réaction répétée sur des situations comparables. Conserver un indicateur d’incertitude et rendre le choix réversible.

## Appuis scientifiques

- [Malkin et coll., 2025](https://pubmed.ncbi.nlm.nih.gov/40302184/) étudient les pratiques d’entraînement en rugby à XV et les résultats des joueurs. Leur synthèse motive le suivi de l’engagement et de l’apprentissage.
- [Étude de profils auprès de 317 sportifs en équipe](https://pubmed.ncbi.nlm.nih.gov/33176275/). Exigence, structure et domination psychologique sont distinctes. Un joueur qui demande une consigne précise ne demande pas à subir de pression personnelle.
- [Delrue et coll., 2019](https://doi.org/10.1016/j.psychsport.2019.04.003) observent que les réponses au soutien à l’autonomie et au contrôle varient peu selon les motivations individuelles. Cela justifie d’inclure une hypothèse sans interaction.

Aucune de ces publications ne fournit les coefficients du prototype. La compatibilité est une hypothèse expérimentale. Le profil de préférence ne mesure ni la créativité, ni la discipline, ni un diagnostic d’anxiété.

## Matrice d’engagement simulé sur 100

Trois profils de préférence équiprobables, 8 000 joueurs fictifs chacun. Chaque groupe comprend autant de joueurs sensibles que peu sensibles à la pression personnelle. Hypothèse de forte interaction, résultats arrondis.

| Préférence du joueur | Consigne précise | Repères et choix | Choix étendu | Consigne avec pression personnelle |
|---|---:|---:|---:|---:|
| Guidage | 76 | 72 | 52 | 67 |
| Mixte | 64 | 72 | 64 | 55 |
| Autonomie | 52 | 72 | 76 | 43 |

La pénalité de pression personnelle est inscrite dans le générateur. Le test porte sur la capacité du coach à identifier une préférence malgré le bruit. La quatrième pratique sert uniquement de comparaison.

## Budget de 30 séances

Le témoin sans essai utilise le format mixte dès le début. Les autres essaient chacune des trois méthodes sans pression personnelle une, deux ou six fois, puis conservent leur choix. Tous les joueurs ont le même nombre de séances. Les observations comportent une erreur normale indépendante d’écart-type 4, 10 ou 16. Trois forces d’interaction donnent 27 configurations, sur les mêmes 24 000 joueurs.

- Choix direct — retenir la meilleure moyenne observée.
- Confirmation — séparer les observations en deux blocs de même taille. Retenir la méthode gagnante si elle gagne les deux blocs, sinon rester en mixte. Cette règle demande au moins deux essais par méthode.
- Choix prudent — quitter le mixte uniquement si la meilleure moyenne le dépasse de 1,96 fois l’écart-type théorique de leur différence. Le coach connaît le bruit dans ce scénario. Ce seuil est une règle de jeu, sans garantie statistique après sélection du meilleur résultat.
- Choix idéal — accès à l’engagement réel pour chaque méthode, uniquement comme repère théorique après les essais.

### Exemple avec forte interaction, bruit 10 et deux essais par méthode

| Politique | Engagement après les essais | Progression totale | Moins engagés qu’en mixte après le choix |
|---|---:|---:|---:|
| Mixte sans essai | 71,99 | 12,314 | 0 % |
| Mixte après essais | 71,99 | 12,178 | 0 % |
| Direct | 72,85 | 12,261 | 11,02 % |
| Confirmation | 72,73 | 12,252 | 2,96 % |
| Prudent | 72,13 | 12,193 | 0,20 % |
| Idéal | 74,65 | 12,447 | 0 % |

La confirmation évite environ huit choix défavorables pour cent joueurs par rapport au choix direct. Elle aide aussi moins de joueurs, 24,51 % contre 43,86 %. Le gain du choix direct sur la progression par rapport au mixte après les mêmes essais est de 0,083 point. Les essais coûtent 0,135 point par rapport au mixte permanent. Le bilan devient légèrement négatif.

Sur la grille, le choix direct dépasse le mixte sans essai dans 2 configurations sur 27, toutes deux avec forte interaction et bruit faible. La confirmation le dépasse dans 1 sur 18. Ces fréquences dépendent du choix de la grille, de la préférence moyenne imposée et de la durée. Elles ne prédisent aucune proportion de clubs réels. Sans interaction et avec un bruit de 10 et deux essais, le choix direct diminue l’engagement de 58,06 % des joueurs par rapport au mixte, car le générateur donne au mixte un avantage commun de deux points.

## Équations et limites

Le style s et la préférence p valent −1, 0 ou 1. L’engagement est une base individuelle moins 2 × |s| plus h × (2sp − s²), où h vaut 0, 3 ou 6. La pression personnelle soustrait 6 ou 12 points. La dose utile est la somme sur trente séances des engagements divisés par 100. Le gain est la marge au plafond multipliée par 1 − exp(−vitesse × dose). Les notes de départ, plafonds et vitesses restent identiques entre politiques.

Le test sous pression retranche au niveau final 3 ou 7 points selon la sensibilité et 2 de plus si le style dominant est imposé. L’indice d’intention de rester mélange 60 % d’engagement et 40 % de la base individuelle. Ces deux sorties sont des illustrations mécaniques. Elles ne mesurent ni la probabilité réelle de prolonger un contrat ni le rendement en compétition.

Les essais synthétiques supposent que le style reste stable, que la préférence ne change pas et qu’aucune séance ne laisse de trace émotionnelle sur la suivante. Pour isoler la personnalisation sur le terrain, alterner les méthodes dans un ordre aléatoire sur exercices comparables, puis réserver une épreuve sans consigne. Relever séparément l’engagement, la réussite différée, les décisions sous pression et les prolongations réellement proposées et acceptées.

## Reproduction

Avec Python 3 et NumPy, exécuter `python3 coaching35.py`. Le script reproduit resultats35.csv, soit 936 lignes comprenant les trois profils et le total. La colonne repetitions indique le nombre d’essais par méthode dans le scénario. La ligne mixte_sans_essai reste le témoin sans observation dans chaque scénario. Les taux moins_bien_pct et mieux_pct concernent l’engagement final par rapport au mixte pour le même joueur.
