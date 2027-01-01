# Rugby Manager • 1.21 • Combien de temps reste-t-il pour une autre occasion ?

À deux points de retard près des 22 adverses, le 9 peut servir son 10 pour un drop ou prolonger l’attaque. Une phase encore vivante reste exploitable lorsque le chronomètre arrive à zéro. Le temps nécessaire pour retrouver une occasion après interruption devient alors déterminant.

## Isoler l’effet de la formule

Sur les mêmes 20 000 situations, prolonger la formule logistique de [1.20](etude120.md) jusqu’à la limite juste avant zéro puis passer au régime de dernière possession change **9 128 décisions** à −2. Les drops passent de 2 017 à 10 185. À −4, 2 788 décisions changent, dont 1 194 abandons du drop. Ce contrôle reconstruit uniquement la règle de valorisation sur de nouveaux tirages.

Avec la transition continue, à −2, la part des drops varie de **0,03 point** entre une seconde et zéro. À −4, un drop ne suffit plus pour passer devant. Les 13 choix à 60 secondes supposent que le jeu pourra reprendre et que l’équipe aura encore une chance.

| Secondes restantes | Probabilité d’une nouvelle occasion | Drop à −2 | Drop à −4 |
|---:|---:|---:|---:|
| 120 | 96,94 % | 7,775 % | 3,700 % |
| 60 | 74,52 % | 22,250 % | 0,065 % |
| 45 | 59,40 % | 29,785 % | 0 % |
| 30 | 38,49 % | 38,830 % | 0 % |
| 15 | 14,43 % | 46,645 % | 0 % |
| 1 | 0,10 % | 50,895 % | 0 % |
| 0 | 0 % | 50,925 % | 0 % |

Les colonnes de drop comptent les choix du 9. La réussite du tir est aléatoire dans le modèle de décision. Le calcul intègre sa probabilité sans tirer le résultat du geste.

## Méthode

On suppose deux délais exponentiels indépendants de moyenne τ/2, pour réorganiser le jeu puis retrouver une occasion. Pour t secondes et τ = 45 s, on pose x = 2t/τ. La probabilité que leur somme soit inférieure à t vaut w = 1 − (1 + x) exp(−x).

Chaque issue vaut (1 − w) × valeur terminale + w × valeur logistique de 1.20. Le terme logistique utilise t/60 minutes. Un essai vaut 5 ou 7 points avec 75 % de transformation. Dans le régime terminal, une marque gagnante vaut 1, la perte vaut 0 et une phase conservée vaut q = 0,25. Un drop manqué est perdu. Le 9 maximise la moyenne pondérée des issues de chaque option. La continuité porte sur les valeurs, le meilleur choix individuel peut basculer.

100 groupes de 200 situations partagent chacun un niveau de jeu à la main et un niveau au pied. Les six options sont servir le 8, ouvrir au large, partir au ras, conserver, jouer au pied pour l’essai et servir le 10 pour le drop. Les coefficients synthétiques figurent dans [scenarios](../../../server/etudes/tempo/tempo.py). Les situations de 1.19 et le script de 1.20 n’ont pas été récupérés. Aucune fréquence ne constitue une consigne pour le moteur.

**Sensibilité.** À −2 et zéro seconde, faire passer q de 0,10 à 0,40 ramène la part de drops de 63,745 % à 36,245 %. La valeur du soutien doit donc être estimée avant calibration. La même durée moyenne est utilisée pour toutes les issues. Le modèle ignore la durée du geste, les pénalités et les possibilités de récupération propres à chaque action. La valeur moyenne à −4 augmente parfois lorsque le temps diminue, conséquence des valeurs terminales choisies. Elle ne justifie pas d’attendre pour attaquer.

## Reproduction

Depuis la racine du dépôt, avec Python 3.10 ou plus récent et sans paquet externe, exécuter

```sh
cd server/etudes/tempo
python3 -m unittest -v
python3 tempo.py
python3 rupture.py
```

Graine 12109. [horloge.csv](../../../server/etudes/tempo/horloge.csv) donne les effectifs par option et la valeur moyenne en pourcentage. Le contrôle affiche marge, effectif, drops avant et après le changement de formule, puis nombre total de choix modifiés. Suite dans [l’étude 122](etude122.md).
