# Rugby Manager • 1.19 • Le 9 doit-il servir le partenaire le mieux classé ?

## Recommandation

Calculer d’abord l’intérêt de la passe au 8 et au 10 selon la situation et les compétences perçues. Si le jeu doit représenter une préférence personnelle, la pondérer par l’écart de confiance entre les deux joueurs. Réserver un poids faible à cette préférence quand le 9 dispose de bonnes informations. Les résultats ne justifient pas un bonus de réussite technique lié à l’amitié.

## Une inversion de classement à faible écart

Sur 2 000 cas de test, 277 présentent un écart de confiance non nul inférieur ou égal à 0,05 en valeur absolue, sur des notes allant de −1 à +1. On échange artificiellement les deux notes en gardant exactement les mêmes compétences et la même situation. Chaque cas est rejoué sur 200 configurations, soit 55 400 comparaisons dans ce sous-groupe. Le tableau utilise les erreurs de niveau et de lecture de 0,15 et 0,60.

| Règle du 9 | Passes redirigées dans ce sous-groupe | Réussite attendue avant inversion, tous les cas |
|---|---:|---:|
| Lecture et niveau perçu | 0 % | 83,988 % |
| Bonus fixe au premier du classement | 16,02 % | 83,967 % |
| Écart de confiance ajouté au score | 1,71 % | 83,960 % |
| Priorité absolue au partenaire préféré | 100 % | 80,840 % |

La différence porte sur la sensibilité aux quasi-égalités. Sur tous les cas, les deux bonus redirigent respectivement 15,87 % et 15,63 % des décisions sous inversion. Le bonus proportionnel concentre donc davantage les changements sur les écarts de confiance importants.

## Remplacement du cadre en conservant ses compétences

On reprend le protocole de la version 1.18 avec une transmission de 0,06. Le transfert réinitialise uniquement les relations du cadre. Il inverse réellement le classement du 8 et du 10 dans 52 des 2 000 cas de test, en excluant les égalités. Dans ces 52 cas, le bonus fixe change 15,34 % des choix, le bonus proportionnel 6,03 %. Les notes après transfert peuvent changer d’amplitude, contrairement à l’inversion artificielle.

Sur les 2 000 cas réunis, le transfert modifie 0,41 % des choix avec le bonus fixe et 0,51 % avec le bonus proportionnel. Les variations de réussite attendue sont inférieures à 0,01 point en valeur absolue pour chacune de ces règles. Le modèle garde le calendrier, le niveau et les sélections identiques. Il isole l’effet relationnel du remplacement.

## Poids appris sur d’autres vestiaires

Le poids proportionnel est choisi sur les 50 premiers effectifs, sur une grille de 0 à 2 par pas de 0,1. On maximise la réussite attendue moyenne puis on applique le choix aux 50 effectifs de test. Chaque scénario a son propre poids. Les intervalles rééchantillonnent les 50 effectifs de test 5 000 fois sans réajuster le poids.

| Erreur de niveau | Bruit de lecture | Poids | Gain en points de pourcentage |
|---:|---:|---:|---:|
| 0 | 0,2 | 0,0 | 0,000 |
| 0 | 0,6 | 0,4 | 0,012 |
| 0,15 | 0,2 | 0,2 | 0,002 |
| 0,15 | 0,6 | 0,5 | 0,015 |
| 0,40 | 0,2 | 0,6 | 0,034 |
| 0,40 | 0,6 | 1,1 | 0,050 |

Dans le scénario central, le gain de 0,015 point correspond à environ 1,5 réussite supplémentaire pour 10 000 choix. L’intervalle descriptif à 95 % est de 0,005 à 0,025 point. La portée pratique est faible. Le gain dépend de la construction du modèle, où la confiance mémorise indirectement des résultats liés au niveau.

## Méthode et limites

Chaque effectif comporte 45 joueurs. Après 20 tours de construction des liens, les 40 tours suivants fournissent chacun un trio de titulaires aux postes 8, 9 et 10. Les décisions utilisent les notes antérieures au résultat du tour. Les 200 configurations par trio ne sont pas 200 observations humaines indépendantes. Les mêmes effectifs reviennent à plusieurs tours.

L’avantage spatial G du 8 sur le 10 est tiré dans une loi normale centrée d’écart-type 0,8. Pour une qualité individuelle q comprise entre 0,50 et 0,95, la probabilité de réussite vaut la logistique de 1,3 + 2(q − 0,725) + G/2 pour le 8, avec −G/2 pour le 10. Le 9 compare G bruité plus deux fois la différence de qualité bruitée à zéro. Les deux erreurs sont normales indépendantes et centrées. Le bonus fixe vaut 0,2163 en valeur absolue, moyenne des écarts absolus de confiance en apprentissage. Le bonus proportionnel non calibré multiplie l’écart par 1.

Le score est une espérance synthétique. Le modèle ignore la trajectoire physique du ballon, le risque de plaquage, les mètres gagnés et la possibilité de partir seul. Les relations ne modifient pas la capacité à réceptionner. Aucune action réelle ne calibre ces coefficients. Le dépôt principal reste inchangé.

## Reproduction

Installer les dépendances avec `python3 -m pip install -r requirements.txt` puis lancer `python3 passe.py`. reseau.py reprend les règles relationnelles. situations.csv contient les 4 000 trios avant génération des configurations. bilan.csv compare les règles et calibrage.csv contient les poids et intervalles. Les identifiants sont locaux à chaque effectif. La colonne confiance donne la note du 8 moins celle du 10 selon le 9.
