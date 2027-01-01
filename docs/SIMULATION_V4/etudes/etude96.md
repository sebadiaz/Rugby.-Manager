# Rugby Manager • 0.96 — Que transmettre au nouvel entraîneur ?

## Décision proposée

Conserver les observations datées du joueur avec leur contexte et l’identité du coach. Séparer la tendance de l’entraîneur à juger l’équipe plus ou moins fatiguée de l’écart propre à chaque joueur. Le nouvel entraîneur peut ainsi réexaminer un désaccord passé sans figer un trait de personnalité.

## Résultat des saisons 2 et 3

Risque moyen d’arrachage dans les duels modélisés, après changement d’entraîneur. Les mêmes matchs sont rejoués pour chaque méthode. Un chiffre plus faible est préférable.

| Méthode | Biais du joueur stable | Disparu | Inversé |
|---|---:|---:|---:|
| Moyenne sans historique | 15,830 % | 15,743 % | 15,835 % |
| Historique complet transmis | 15,743 % | 15,774 % | 15,864 % |
| Historique remis à zéro puis reconstruit | 15,799 % | 15,797 % | 15,799 % |
| Huit matchs récents | 15,789 % | 15,797 % | 15,815 % |
| Huit matchs et correction collective | 15,758 % | 15,763 % | 15,777 % |

Garder tout l’historique avantage le profil stable dans cette configuration particulière. Le renversement du biais du coach peut compenser une ancienne erreur. L’avantage ne se généralise pas. Si la déclaration du joueur devient neutre, la moyenne sans historique arrive en tête.

Quand le biais du joueur s’inverse, la correction collective réduit le risque de 0,038 point par rapport aux huit matchs seuls (intervalle apparié approximatif à 95 % de 0,034 à 0,043). Les intervalles quantifient le bruit des simulations. Ils ne mesurent pas la validité des hypothèses. Le gain est modeste.

## Protocole reproductible

600 trajectoires de trois saisons de 20 matchs, soit 36 000 matchs de base. Six scénarios rejouent les mêmes efforts. Le coach reste ou change au début de la deuxième saison. Son erreur systématique initiale de +0,08 ou −0,08 sur une échelle de 0 à 1 est inversée si le coach change. Le joueur ajoute +0,18 ou −0,18 à son ressenti, puis maintient ce décalage, le supprime ou l’inverse. Ces variations sont imposées indépendamment. Le modèle ne démontre aucun effet du coach sur la confiance.

Le moteur de 0.94 calcule la fatigue physique et mentale, avec un titulaire à 100 et un remplaçant à 90. Les deux états repartent à zéro à chaque match. Le signal de fatigue interne pèse 70 % de physique et 30 % de mental. Les bruits gaussiens de ressenti et d’observation ont pour écarts-types 0,06 et 0,12. Les signaux individuels sont bornés entre 0 et 1.

Dès la 40e minute, contrôle toutes les cinq minutes jusqu’à la 75e. Au premier signal supérieur ou égal à 0,56, le remplaçant entre. Le seuil commun est repris du modèle à huit observations de 0.95 pour isoler les changements de méthode. Chaque mise à jour individuelle utilise uniquement les écarts joueur moins coach observés à la pause des matchs antérieurs. On soustrait la moyenne de ces écarts à la déclaration du joueur avant de la combiner à parts égales avec celle du coach. Les variantes recent et reset_recent donnent 25 % de poids à la dernière différence, avec ou sans remise à zéro lors du changement de coach.

La correction collective utilise douze différences coach moins coéquipier à la pause du match courant. Chaque coéquipier a un biais persistant centré sur zéro (écart-type 0,15) et un bruit par match (0,134). La moyenne des différences est retranchée à l’évaluation du coach avant traitement individuel. La variante demi_equipe réduit de moitié la correction individuelle. Ces différences sont simulées directement. Un biais commun du vestiaire serait confondu avec celui du coach. Les observations des douze partenaires sont supposées disponibles à la pause. La simulation ne mesure ni conflits ni motivation.

## Fichiers

Exécuter `python3 relation96.py` avec NumPy et pandas. grille94.csv fournit les neuf risques de référence. bilan96.csv détaille les périodes, les méthodes et les scénarios. maintien indique le pourcentage de matchs sans remplacement. erreur40 mesure l’erreur absolue moyenne du signal à la pause. paires96.csv contient les résultats par trajectoire sur les saisons 2 et 3. Dans les deux fichiers, coach 1 indique un changement et 0 un maintien. Les assertions vérifient l’identité de la première saison entre scénarios et la réinitialisation prévue. Prototype autonome, sans modification du dépôt.
