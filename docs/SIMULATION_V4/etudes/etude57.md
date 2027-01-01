# Rugby Manager 0.57 — Une alerte, trois décisions

Le 8 estime la position initiale du 12 avec la mémoire adaptative de la version 0.56. Si son estimation atteint 9,5 m, il annonce le jeu large. Le 7 reçoit 80 % des messages. Si le relais est activé, le 9 en reçoit 80 % parmi ceux reçus par le 7. La probabilité de transmission complète est donc de 64 %. L'appel habituel du 7 vers le 8 reste actif dans toutes les variantes lorsque le 7 aide.

## Résultats de confirmation

Chaque mode rejoue 288 000 phases. La défense cherche à réduire la fréquence des gains adverses de 10 m.

| Mode | Réponse du 7 | Alerte du 9 | Signal du 8 | Taux |
|---|---|---|---|---:|
| 0 | Décision locale | Non | Aucun nouveau | 7,733 % |
| 1 | Reste | Non | Large | 10,063 % |
| 2 | Reste | Oui | Large | 9,849 % |
| 3 | Décision locale | Oui | Large | 7,816 % |
| 4 | Reste | Oui | Au hasard | 9,678 % |
| 5 | Reste | Oui | Inversé une fois sur quatre en moyenne | 9,747 % |
| 6 | Reste | Oui | Toujours envoyé | 11,580 % |
| 7 | Aide | Non | Large | 6,478 % |
| 8 | Aide | Oui | Large | 6,571 % |
| 9 | Aide | Oui | Au hasard | 6,737 % |
| 10 | Aide | Oui | Toujours envoyé | 5,774 % |
| 11 | Aide | Oui | Inversé une fois sur quatre en moyenne | 6,638 % |

Les consignes ne s'appliquent qu'à réception. Sinon le 7 estime le retard du 9 comme en 0.56. Le hasard utilise une pièce équilibrée. Une inversion échange large et serré avant transmission. Le 9 alerté démarre 150 ms plus tôt, avec un délai minimal de 120 ms. Cette hypothèse ne garantit aucun gain. Elle modifie les positions dont dépend le choix du 10.

## Distinguer le contenu de l'effet de la consigne

Le relais avec aide (8) gagne 1,163 point sur la référence. Le même mécanisme avec une alerte aléatoire (9) gagne déjà 0,996 point. Le contenu tactique apporte donc environ 0,166 point dans cette comparaison. La fréquence des alertes aléatoires est voisine, sans être exactement appariée. Le mode 10 fait encore mieux sans lecture du 12. Le modèle pourrait sous-évaluer le coût de l'aide systématique.

Le relais au 9 réduit les franchissements de 0,213 point lorsque le 7 reste, mais les augmente de 0,093 point quand le 7 aide. Cette inversion apparaît dans chacune des six combinaisons de graine et de scénario. Pour le moteur, le 7 pourrait transmettre son intention au 9 avec l'observation du 8. Cette variante reste à tester.

## Protocole et vérification

Le pilote (graines 57 et 157, modes 0 à 6) a motivé l'essai de la consigne inverse. Le tableau utilise uniquement les nouvelles graines 257 et 357. Chaque graine rejoue trois ordres de placement du 12 sur 2 000 séries de 24 phases. Ordre 0, serré puis large après 12 phases. Ordre 1, inverse. Ordre 2, placement aléatoire. Le bruit de perception du 8 est uniforme entre −2 et +2 m. Les tirages sont partagés entre modes et réutilisés entre ordres. Seule la mémoire du 8 persiste.

Les écarts sont exprimés en points contre le mode 0. Les intervalles à 95 % utilisent les différences appariées moyennes par série ±1,96 erreur standard au sein de chaque ligne. Les colonnes evites et ajoutes dénombrent les changements d'issue face au mode 0. Les compteurs de consignes et alertes enregistrent les messages appliqués, même si le comportement local aurait été identique.

Dans le dossier extrait, exécuter les commandes suivantes pour la confirmation.

```sh
g++ -std=c++17 -Wall -Wextra -Werror -O3 relais57.cpp -o sim
./sim > verification.csv
diff comparaison57.csv verification.csv
python3 bilan.py
```

Pour le pilote, remplacer les deux graines par 57 et 157 et conserver les modes 0 à 6. Les décisions de communication sont prises avant la course, sans délai de transmission. Ce modèle à six joueurs ne simule ni surcharge d'information, ni fatigue cumulative, ni adaptation stratégique entre phases du côté de l'attaque. Les valeurs sont des hypothèses de jeu. Aucun effet réel sur les performances des rugbymen ne peut en être déduit.
