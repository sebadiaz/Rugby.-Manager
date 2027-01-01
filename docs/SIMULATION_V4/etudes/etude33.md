# Rugby Manager 0.33 — Qui échappe aux recruteurs ?

**Choix de conception.** Le recruteur estime le niveau et l’incertitude de sa prévision. Il ne voit jamais le plafond caché. Conserver un historique des jeunes non retenus et leur offrir une nouvelle observation à l’âge adulte. Les nombres ci-dessous évaluent le comportement du prototype. Ils ne constituent pas des fréquences réelles de réussite dans le rugby.

## Ce que les recherches permettent de retenir

- [Filières anglaises de rugby masculin, Frontiers, 2021](https://doi.org/10.3389/fspor.2021.640607). Les joueurs relativement plus âgés au sein d’une classe d’âge sont surreprésentés chez les jeunes dans cette étude. Ce déséquilibre n’est pas apparent dans les groupes seniors étudiés. Le trimestre de naissance ne mesure pas directement la maturation physique.
- [Suivi de 83 rugbymen universitaires](https://pmc.ncbi.nlm.nih.gov/articles/PMC7895839/). Les chercheurs comparent les caractéristiques initiales et la progression physique sur trois années selon l’accès ultérieur au professionnalisme. Les écarts dépendent du poste et du test. Cette étude ne donne ni formule génétique ni taux de détection des talents tardifs.
- [New Zealand Rugby, orientations de 2019](https://www.nzc.nz/media/15566/nz-rugby-advice-to-pus_talent-development.pdf). Cette note préconise de maintenir un large vivier chez les jeunes. Elle motive le scénario de seconde chance sans fixer un âge de recrutement optimal.

## Comparer les recruteurs à coût égal

À 18 ans, chaque recruteur dispose de trois observations par joueur. Le premier moyenne trois évaluations à 18 ans. Le second dispose d’une évaluation par an à 16, 17 et 18 ans. Une régression Ridge estime le niveau à 27 ans à partir de la dernière mesure et des variations antérieures. L’objectif est de retenir les 20 futurs meilleurs sur 200.

| Écart-type de l’erreur par observation | Gain moyen du suivi sur la moyenne à 18 ans | Répétitions gagnées |
|---|---:|---:|
| 1 point | +5,42 points de pourcentage | 20 sur 20 |
| 3 points | −3,69 points | 0 sur 20 |
| 6 points | −4,63 points | 0 sur 20 |

Avec deux mesures indépendantes d’erreur type 3, le bruit sur leur différence a un écart-type de 4,24 points. La moyenne de trois observations au même âge a une erreur type de 1,73 point. La croissance observée peut donc être très incertaine. Les erreurs systématiques communes aux recruteurs restent à tester.

## Quel bénéfice à rouvrir le recrutement ?

Scénario central de la simulation initiale, dispersion 1,5 et erreur type 3. Sur 20 000 joueurs réservés au test, 2 000 appartiennent aux dix premiers pour cent de leur promotion à 27 ans. Parmi eux, 111 étaient dans la moitié inférieure à 18 ans selon le niveau réel simulé. Cette définition exigeante du talent tardif concerne le classement global, sans présumer de la maturation biologique.

| Choix | Futurs meilleurs retrouvés sur 2 000 | Tardifs retrouvés sur 111 |
|---|---:|---:|
| Trois évaluations à 18 ans | 879 | 0 |
| Suivi 16–18 ans par Ridge | 810 | 0 |
| Extrapolation linéaire jusqu’à 27 ans | 512 | 20 |
| Trois évaluations à 20 ans | 1 192 | 1 |
| Une évaluation à 18, 20 et 23 ans | 1 311 | 12 |
| Trois évaluations à 23 ans | 1 472 | 44 |
| 15 places à 18 ans, puis 5 à 23 ans | 1 171 | 9 |
| Toutes les observations disponibles jusqu’à 23 ans | 1 521 | 40 |

Le dernier protocole maximise le nombre total de futurs meilleurs dans cet exemple mais retrouve quatre tardifs de moins que les trois évaluations à 23 ans. Une bonne moyenne peut masquer des erreurs ciblées. L’extrapolation brute recherche involontairement les plus fortes hausses, y compris celles dues au bruit.

Le recrutement en deux temps gagne 14,12 points de détection en moyenne sur vingt répétitions par rapport aux vingt choix définitifs à 18 ans. Il demande deux campagnes de trois observations sur tout le vivier et immobilise cinq places. Le modèle ne valorise ni les saisons de jeu perdues, ni les départs chez un rival. À bruit intermédiaire, trois observations à 23 ans retrouvent en moyenne 30,75 % des tardifs sur ces répétitions, contre 1,73 % à 20 ans.

## Générateur de carrières fictives

- La capacité physique suit une courbe logistique croissante vers un plafond individuel. L’âge au milieu de cette progression est centré sur 18 ans et borné entre 15 et 22 ans. Le générateur utilise des paramètres fictifs sans interprétation génétique.
- Chaque année, la compétence acquiert une fraction de la distance restante à son plafond. Cette fraction vaut 1 − exp(−vitesse × régularité × dose annuelle). Une grande vitesse d’apprentissage ne garantit donc pas un plafond élevé. La régularité est un paramètre simulé, sans diagnostic de personnalité.
- La note cible vaut 45 % de physique et 55 % de compétence. L’apprentissage continue quel que soit le choix du recruteur. Le dispositif isole ainsi les erreurs de détection. Il ne simule ni l’effet de la sélection sur la formation, ni les blessures, ni les changements de poste, ni le déclin après 27 ans.
- Les prévisions utilisent 20 000 joueurs fictifs pour l’ajustement et 100 promotions distinctes de 200 pour le test. La graine 33 fournit le tableau principal. Les graines 34 à 53 servent au contrôle de robustesse. La dispersion de maturation est fixée à 1,5 pour ces contrôles. Les valeurs 0 et 2,5 sont aussi disponibles dans le tableau principal.
- Les résultats sont conditionnels aux lois choisies. L’entraînement et le test sont issus du même générateur. Aucune p-value sur ces tirages ne démontrerait que ces hypothèses décrivent les joueurs réels.

## Mise en œuvre et prochaine validation

Dans la fiche du recruteur, montrer trois informations distinctes. Afficher le niveau actuel, la progression estimée avec le nombre d’observations et une date de réévaluation. Conserver les suivis de joueurs libérés. Pour valider le système sur des données de terrain, comparer les évaluations indépendantes de plusieurs recruteurs, puis vérifier les trajectoires des joueurs retenus et non retenus à poste et temps de jeu comparables.

Exécuter `python3 recrutement33.py` dans le dossier décompressé avec NumPy et scikit-learn. resultats33.csv contient les 108 variantes, dont 12 stratégies sur chacune des neuf combinaisons de dispersion et de bruit. robustesse33.csv contient 60 tests. Les colonnes suffixées pp donnent des écarts en points de pourcentage.
