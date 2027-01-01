# Rugby Manager 0.20 — Le 9 sait-il décider sans son entraîneur ?

## Décision pour le moteur

Stocker séparément la probabilité de suivre un conseil, les estimations de réussite par situation et la rétention entre saisons. Évaluer le joueur périodiquement sans conseil. Une décision conforme au plan peut venir d’une préférence personnelle déjà acquise. Elle ne prouve donc pas à elle seule que le joueur a obéi ou compris.

## Appui scientifique et limites

- [Malkin et coll., 2025, Journal of Sports Sciences](https://pubmed.ncbi.nlm.nih.gov/40302184/). La revue sur le rugby à XV regroupe 18 travaux qualitatifs et 11 quantitatifs. Elle soutient l’intérêt des exercices proches du jeu et distingue les effets sur la performance, l’engagement et le bien-être. Les risques de biais limitent la généralisation.
- [How Do Profiles of Need-Supportive and Controlling Coaching Relate to Team Athletes’ Motivational Outcomes?](https://pubmed.ncbi.nlm.nih.gov/33176275/). Chez 317 sportifs en équipe, les profils perçus combinant soutien et domination ont des résultats motivationnels moins favorables que les profils très soutenants et peu contrôlants. Les comportements exigeants et dominateurs sont distingués.
- [Delrue et coll., 2019](https://doi.org/10.1016/j.psychsport.2019.04.003). Dans une étude par scénarios auprès de 101 jeunes judokas, les effets du style de coaching dépendent peu du profil motivationnel. La population et la tâche limitent la transposition au rugby adulte.

Ces travaux ne fournissent pas de coefficient de personnalité pour le 9. Le test fait varier la fréquence des conseils tactiques et les occasions de comparer les choix. Il ne reproduit ni un climat autoritaire, ni un diagnostic psychologique, ni la motivation réelle des joueurs.

## Expérience

Le C++ reprend le moteur 0.19. Il rejoue chaque départ avec les mêmes tirages, une fois en jouant vers le 10 au moment proposé et une fois par un départ immédiat du 9. Les phases suivantes, jusqu’à six au total, utilisent la lecture du 9 et le contrôle du soutien du 7. Le signal du 8 est enregistré sans influencer cette expérience. Le franchissement est le dépassement de deux mètres au-delà de la ligne défensive locale, sans équivalence avec un essai.

18 848 paires proviennent de 1 178 scènes, quatre tirages par scène et quatre graines. Le script réserve 300 scènes distinctes et la graine 204 pour 1 200 tests. Les trois autres graines alimentent les trois saisons d’entraînement sur les 878 autres scènes. Les combinaisons restantes ne servent pas à l’apprentissage. Le même test sans conseil ni mise à jour est répété après chaque saison.

Chaque condition rejoue 1 024 trajectoires d’apprentissage appariées, avec 48 exercices par saison. Le joueur observe deux indices binaires, ouverture perçue et soutien estimé disponible au plus tard 200 ms après la sortie minimale. Dans ces quatre contextes, il conserve une estimation par action. Il commence avec une préférence pour le départ si une ouverture est perçue, même sans soutien. La référence du coach exige les deux indices avant de partir.

Le joueur explore au hasard dans 15 % des exercices. Le conseil est donné dans 20 ou 90 % des exercices. Lorsqu’il est donné, la probabilité de remplacer le choix initial par le conseil vaut 35 ou 90 %. Les profils diffèrent uniquement par cette probabilité. Le joueur apprend du franchissement observé et, dans 0, 25 ou 100 % des exercices, de l’autre trajectoire simulée. La relecture complète est un plafond théorique, car un entraîneur réel ne connaît pas l’issue exacte de l’action non choisie.

Chaque estimation vaut (succès pondérés + 8 × probabilité initiale) / (observations pondérées + 8). Les probabilités de départ sont 0,875 pour l’option préférée et 0,85 pour l’autre. Entre saisons, les compteurs sont multipliés par 0,8. Les coefficients sont expérimentaux. La simulation ne fait varier ni la qualité du conseil, ni le moral, ni l’identité du coach au cours de la saison.

## Résultats de la troisième saison

| Propension à suivre | Fréquence du conseil | Comparaison des options | Accord en exercice | Franchissement en exercice | Franchissement sans aide |
|---|---:|---:|---:|---:|---:|
| 35 % | 20 % | 0 % | 84,16 % | 92,05 % | 92,65 % |
| 35 % | 90 % | 0 % | 89,31 % | 92,37 % | 92,73 % |
| 90 % | 20 % | 0 % | 86,58 % | 92,22 % | 92,68 % |
| 90 % | 90 % | 0 % | 97,30 % | 93,05 % | 92,42 % |
| 90 % | 90 % | 25 % | 97,00 % | 93,07 % | 92,63 % |
| 90 % | 90 % | 100 % | 97,05 % | 93,11 % | 92,94 % |

Chez les plus réceptifs, augmenter la fréquence sans relecture change l’accord de +10,73 points et la réussite autonome de −0,26 point. Chez les moins réceptifs, les écarts sont +5,15 et +0,08 points. Le résultat autonome initial est 90,92 %. Avec forte réceptivité et conseils fréquents sans relecture, il atteint 91,81 %, 92,13 % et 92,42 % après les trois saisons. Le joueur progresse donc malgré le léger désavantage comparatif.

En relecture complète, tous les profils apprennent exactement des mêmes exemples. L’égalité des taux autonomes est une propriété vérifiée du code. Sans relecture et sur les deux profils réunis, le changement de fréquence produit −0,088 point de réussite autonome. En modifiant la force de la préférence initiale, cet effet va de −0,250 à +0,030 point. Il serait injustifié de coder une pénalité générale de coaching fréquent.

## Contrôle du scénario

| Choix au premier ruck | Franchissements sur 1 200 | Mètres validés moyens | Pertes au sol | Trajectoires coupées |
|---|---:|---:|---:|---:|
| Ouverture seule | 1 091 | 9,34 | 59 | 50 |
| Ouverture et soutien | 1 121 | 9,06 | 23 | 56 |
| Toujours servir le 10 | 1 124 | 8,77 | 22 | 54 |

Lorsque l’ouverture est perçue sans soutien, jouer vers le 10 donne 189 franchissements sur 199 contre 159 pour le départ. Avec ouverture et soutien, l’écart tombe à 106 contre 103 sur 111. La décision tactique intéressante se situe surtout dans la première situation. Les mètres validés cumulent les phases sécurisées, y compris si une perte intervient ensuite. Des fins sans franchissement après six phases expliquent les éventuels soldes.

La grille avantage la passe pour le critère de franchissement. Les exercices partagent les mêmes paramètres physiques et les mêmes règles que le test. Aucune p-value sur les agents simulés ne serait une preuve sur les joueurs réels. Avant tout bonus d’entraîneur, ajouter une défense capable d’anticiper les passes répétées et vérifier le transfert face à cet adversaire.

## Reproduction

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror ruck20.cpp -o ruck20
./ruck20 > actions20.csv
python3 analyse20.py
```

NumPy et pandas sont nécessaires. Dans actions20.csv, mode 0 signifie jouer avec le 10 et mode 1 partir au ras. Dans bilan20.csv, accord compte toutes les décisions conformes, accord_sur_appel seulement celles avec conseil. Les colonnes autonome, metres, sol et coupee sont calculées sans consigne. Les deux colonnes ras indiquent la fraction de profils choisissant le départ quand ils voient une ouverture, selon la présence du soutien. Le fichier contient les 36 bilans des douze conditions et trois saisons.
