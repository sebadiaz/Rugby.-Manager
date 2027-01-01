# Rugby Manager 0.18 — Le 9 doit-il attendre ses soutiens ?

## Décision pour le prototype

Donner au 9 deux estimations avant la sortie, le temps nécessaire au replacement du 7 et celui de l’attaque au large. Tester une petite marge quand ces estimations sont fiables. Quand elles sont très imprécises, la grille ne départage pas clairement cette tactique d’une attente fixe. Aucune durée universelle ne peut être tirée de ces essais synthétiques.

## Construction de la possession

Le moteur reconstruit les 1 944 scènes de 0.17, les 1 504 mises au sol du 10 et les 1 178 sorties offensives du cas de référence. Le 7 vient en 450 ms, le plaqueur peut revenir après 750 ms plus son repositionnement, le deuxième soutien a 150 ms de retard et applique la règle tenant compte du temps et de la force, ici équilibrée. Seules les sorties gagnées amorcent la nouvelle simulation.

Chaque sortie est suivie de quatre séries de tirages par graine. Les stratégies affrontent les mêmes tirages par rang de phase. Elles conservent leurs propres temps de sortie et indices de charge. Deux graines distinctes de simulation donnent chacune 4 712 départs par condition. Les 207 328 lignes par graine comprennent des contrôles dupliqués. Ces lignes ne sont pas indépendantes.

La possession s’arrête au premier franchissement, sur une trajectoire coupée, en cas de perte au sol ou après six phases supplémentaires. Le franchissement est le dépassement de deux mètres au-delà de la ligne défensive locale. Il ne vaut ni essai ni victoire. La dernière phase non sécurisée ne donne pas de mètres au cumul. Les mètres des phases déjà gagnées restent comptés même lors d’une perte ultérieure. Les sorties ne sont pas toutes des rucks.

## Décisions et hypothèses

- Les attentes sont des délais supplémentaires après la première sortie permise par le banc de duel. L’attente adaptée correspond au temps estimé restant pour que le 7 et le large soient prêts, majoré éventuellement de 200 ms, puis borné entre 0 et 1 200 ms.
- Le 9 sert toujours le 10. Quand les soutiens extérieurs sont prêts, le 10 peut réviser sa course pour passer sur un contact prévu à 400 ms. Sinon, il porte. Cette alternative stricte pénalise les sorties immédiates. Les passes directes du 9 au 12, le départ au ras et le jeu au pied restent à introduire.
- Les délais de base du large vont de 900 à 2 150 ms et ceux du 7 de 1 050 à 2 200 ms. Le large prend 300 ms de plus après un deuxième soutien engagé, 180 ms de plus après un contact du 12 ou du 14 et 100 ms par unité de charge du 10. Le 7 ajoute 220 ms par unité de charge. Ces hypothèses sont imposées.
- La défense se replace en 1 500 à 2 750 ms, ajustés de 160 ms par unité de charge et du décalage testé. Elle démarre à 5 m si prête, 7 m si elle manque de 450 ms au plus, sinon 9 m. Le seuil de franchissement lui-même varie donc avec ce choix géométrique.
- Le retard du 7 augmente son délai au prochain contact. Le retard du large augmente celui du deuxième soutien. Les charges du 7, du 10 et de la défense commencent à 1 et évoluent entre 0 et 6. Une attente d’au moins 550 ms retire une unité à la mise à jour après contact gagné. À partir de 4 unités, le 10 passe de 5 à 4,2 m/s en portage et son délai moteur passe de 80 à 200 ms. Sans évolution de charge, les indices restent à 1.
- Les positions sont reconstruites localement à chaque phase. Le terrain n’est pas parcouru en continu par trente joueurs. L’effet du score, la stratégie du staff, les sanctions et les communications ne sont pas encore simulés.

## Vérification sur la deuxième graine

Le délai fixe de 800 ms est le plus performant pour les franchissements parmi les délais fixes examinés sur la première graine. La comparaison suivante utilise l’autre graine, sans décalage défensif et avec évolution de charge. L’erreur d’estimation est commune aux stratégies pour une phase donnée, centrée et uniforme sur une grille discrète.

| Règle du 9 | Attente moyenne par phase | Franchissements | Pertes au sol | Trajectoires coupées | Six phases conservées | Mètres validés moyens |
|---|---:|---:|---:|---:|---:|---:|
| Immédiate | 0 ms | 2 800 | 1 868 | 13 | 31 | 8,50 |
| Fixe | 800 ms | 4 241 | 238 | 231 | 2 | 8,63 |
| Attendre le 7 seul | 489 ms | 4 165 | 409 | 125 | 13 | 10,29 |
| Attendre le large seul | 419 ms | 4 057 | 544 | 94 | 17 | 10,10 |
| Attendre les deux | 607 ms | 4 340 | 203 | 159 | 10 | 9,82 |
| Les deux avec marge de 200 ms | 751 ms | 4 406 | 87 | 218 | 1 | 8,81 |

Les quatre dernières lignes utilisent une erreur de ±200 ms. La marge ajoute 66 franchissements face à l’attente des deux sans marge. Elle évite 116 pertes au sol, mais produit 59 trajectoires coupées supplémentaires. La meilleure règle pour franchir ne maximise donc pas les mètres cumulés. La règle sans marge de 200 ms permet 369 troisièmes phases contre 130 avec marge. Le nombre de phases est aussi raccourci par un franchissement précoce.

| Erreur bornée | Deux soutiens sans marge | Avec marge | Écart avec marge face à 800 ms | Intervalle de simulation à 95 % |
|---|---:|---:|---:|---:|
| ±200 ms | 92,11 % | 93,51 % | +3,50 points | +2,78 à +4,22 |
| ±400 ms | 88,73 % | 92,04 % | +2,04 points | +1,25 à +2,84 |
| ±600 ms | 86,16 % | 89,52 % | −0,49 point | −1,38 à +0,38 |

Les intervalles rééchantillonnent 5 000 fois les 1 178 scènes en gardant les quatre tirages et les stratégies appariées. Ils indiquent une sensibilité à la composition de la grille, sans valider le modèle sur le rugby réel. Sur la première graine, la marge avec erreur de ±200 ms obtient 4 383 franchissements contre 4 254 pour le délai fixe.

## Relecture de la scène 52, premier tirage

Dans exemple18.csv, le 9 du mode 2 peut libérer le ballon à 1 420 ms. Le 7 revient à 1 981 ms et le large à 2 158 ms. Le 9 attend 843 ms et le premier contact est gagné. À la deuxième phase, il attend 117 ms mais le large manque de 98 ms. Le 10 porte et son équipe conserve le ballon. À la troisième, le 9 attend 272 ms. Le 10 est ralenti et le large est disponible. L’équipe franchit avec 18,11 m validés au total. En rejouant sans attente, elle perd au sol en cinquième phase après avoir déjà validé 18,14 m.

## Fichiers et reproduction

Compiler en C++17 et utiliser Python avec pandas et NumPy.

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror ruck18.cpp -o ruck18
./ruck18 52 > possessions18.csv 2> exemple18.csv
./ruck18 0 test > possessions18_test.csv 2> /dev/null
python3 analyse18.py
python3 analyse18.py test
```

Le premier argument sélectionne la scène à tracer pour le tirage 0. Un deuxième argument sélectionne la graine 1802 au lieu de 1801. Les bilans contiennent les effectifs par issue, le nombre de possessions atteignant la troisième phase, les mètres validés moyens, l’attente par phase et le pourcentage de franchissements.

Les modes 0 à 4 correspondent à la sortie immédiate, au délai fixe de 800 ms, à l’attente des deux soutiens, du 7 seul ou du large seul. Les modes 5 à 12 parcourent 200 à 1 600 ms par pas de 200, le mode 8 duplique le mode 1 pour contrôle. Les modes 13, 14 et 15 attendent les deux avec erreurs respectives de ±400, 0 et ±600 ms. Les modes 16 à 18 ajoutent 200 ms avec erreurs de ±200, ±400 et ±600 ms. Seuls les modes 0 à 4 ont été croisés avec toutes les vitesses de défense et les deux réglages de charge. Les colonnes de temps sont en millisecondes.
