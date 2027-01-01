# Rugby Manager • Étude 0.75
## La passe après contact selon le score, le temps et le soutien

Le porteur peut comparer la probabilité de victoire associée à deux options disponibles au même instant. L'exemple suppose qu'en protégeant le ballon, il ira au ruck. Si le joueur peut poursuivre sa course ou si un maul se forme, il faut réévaluer cette alternative.

### Ce que montrent les matchs

Source des deux extraits CSV fournis dans l'archive — [Rugby-Data](https://github.com/transientlunatic/Rugby-Data), objet a12ea42e423180e138fecd2d06d5811a9d811cea, Super Rugby Pacific 2022. Les 659 marques reconstituent les 69 scores du fichier de référence. Une marque après la 80e est exclue de la cible. La transformation est regroupée avec l'essai. Les horodatages à la minute limitent la précision.

Pour chaque rencontre, on conserve l'écart domicile à la minute t incluse. On lui ajoute successivement les différentiels de points inscrits entre t et 80 dans les rencontres d'apprentissage. La fraction des écarts finaux strictement positifs estime la probabilité de victoire à domicile. Un nul vaut zéro victoire. Le modèle suppose que le différentiel futur se transpose entre équipes et entre scores. Il ignore la possession, le terrain, la force des équipes et les cartons.

Dans le test chronologique, 44 matchs précèdent la date du premier des 24 matchs de test. Un match à la même date reste hors apprentissage et hors test. Le score de Brier mesure la moyenne des erreurs de probabilité au carré. La référence attribue 1 au domicile en tête, 0,5 à égalité et 0 sinon.

| Minute | Modèle | Référence | Écart modèle moins référence, intervalle à 95 % |
|---|---:|---:|---:|
|40|0,1530|0,2500|−0,210 à +0,001|
|60|0,0794|0,1354|−0,161 à +0,028|
|70|0,0699|0,1250|−0,131 à +0,006|
|75|0,0308|0,0417|−0,052 à +0,013|

Bootstrap apparié, 20 000 rééchantillonnages des 24 matchs, apprentissage fixe. Tous ces intervalles recouvrent zéro. Les équipes se répètent et le test est petit. En retirant chaque match à tour de rôle sur les 69, la référence fait même mieux à la 75e (0,0616 contre 0,0655). Ce second contrôle rétrospectif utilise aussi des matchs ultérieurs.

### Expérience simulée

Les contacts synthétiques de la version 0.74 sont rejoués avec vision nette et sans avance défensive. On intègre la probabilité de réussite de chaque passe pour la continuité directe. Les styles représentent des seuils de tentative et ne constituent pas des mesures psychologiques.

Scénario central sur cinq minutes, à une seule marque possible de sept points. On suppose 25 % de chances de marquer après continuité directe, 10 % après conservation lente, 25 % d'encaisser après perte et 85 % de conservation sur ruck ou maul. Sinon le score reste inchangé. Ces hypothèses ne proviennent pas des 69 matchs.

Ensuite, on utilise les différentiels historiques restants après t + 5, dans les deux sens pour neutraliser le domicile. À la 75e, il ne reste plus de temps après cet horizon. Les résultats à cette minute sont donc entièrement simulés. Les points nets attendus EP valent 7 × (probabilité de marquer − probabilité d'encaisser). WP désigne la probabilité de victoire stricte à 80 minutes.

| Style | EP nets | WP à −4 en 75e | WP à +4 en 75e |
|---|---:|---:|---:|
|Protection systématique|0,251|8,80 %|94,78 %|
|Prudent|0,350|10,14 %|94,86 %|
|Neutre|0,409|11,14 %|94,70 %|
|Confiant|0,434|11,92 %|94,28 %|

Le gain du prudent sur la protection à +4 atteint seulement 0,08 point de probabilité. Il serait imprudent de figer ce classement dans le moteur.

### Règle individuelle proposée

G représente le gain de WP si l'équipe marque, C la baisse si elle encaisse, par rapport à un score inchangé. Soient q la sécurité du ruck, a la chance de marquer en continuité, b après ruck conservé et l la chance d'encaisser après perte. Si les pertes ont les mêmes conséquences dans les deux branches, la passe est préférable lorsque sa probabilité de réussite dépasse

p* = q × (bG + lC) / (aG + lC).

Si le dénominateur est nul, ces scénarios ne départagent pas les choix. Utiliser alors la possession ou la progression territoriale comme critère secondaire. Une pénalité de trois points seule à −4 en 75e illustre cette limite. L'hypothèse d'une seule marque empêche d'envisager deux pénalités.

| Minute | Seuil à −4 | Seuil à +4 |
|---|---:|---:|
|60|54,4 %|63,1 %|
|70|46,5 %|71,9 %|
|75|34,0 %|85,0 %|

À +4 en 75e, le seuil est q. Sur les 12 combinaisons par valeur de q (a de 10 à 35 %, l de 10 à 40 %, b fixe à 10 %), le style neutre domine à q = 70 %, prudent à 85 %, protection à 95 %. À −4, le style confiant domine dans 27 cas sur 36. Les neuf exceptions correspondent à a = b. Ces décomptes dépendent de la grille choisie.

Pour le moteur, le joueur estime p et q avec les informations qu'il perçoit. L'entraîneur peut travailler l'arrivée du soutien et la précision de cette estimation. Pour isoler ces effets, rejouer les mêmes scènes en variant séparément le délai du soutien et l'erreur de perception. Mesurer les pertes, la calibration de p et q et la valeur des choix. Aucun effet causal de l'entraîneur n'est estimé ici.

### Reproduction

Avec Python 3, pandas et NumPy, exécuter dans le dossier décompressé `python3 modele75.py` puis `python3 controle75.py`. Le premier importe contacts75.py et régénère les tableaux, dont bilan74.csv et mesures74.csv recalculés. decisions75.csv contient le scénario central. sensibilite75.csv inclut les variantes de 3, 5 et 7 points et les écarts de −14 à +14. Les probabilités sont des fractions. Un seuil vide indique que les deux options sont indiscernables pour la victoire selon le modèle.
