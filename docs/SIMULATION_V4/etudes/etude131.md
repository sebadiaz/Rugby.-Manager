# Rugby Manager • 1.31 • Quand le 9 doit-il attendre le deuxième appui ?

Au moment de la passe, attendre peut révéler le côté que le défenseur va fermer. La fenêtre de passe peut aussi se réduire. On compare cinq règles aux duels 13 à 16, juste après la bascule de 15 à 85 % de discordances de [1.30](etude130.md).

## Validation sur une graine distincte

Une lecture correcte rapporte 1, une erreur 0. Attendre retranche 0,10 dans le scénario central. L’indice tardif est correct dans 80 % des tirages en moyenne. La règle sélective attend seulement si sa fiabilité supposée de 0,80 moins le coût dépasse la confiance estimée sur les quatre dernières observations visibles.

| Règle | Lectures correctes | Attentes | Utilité moyenne |
|---|---:|---:|---:|
| Premier pas | 15,11 % | 0 % | 0,151 |
| Cumul | 15,25 % | 0 % | 0,152 |
| Mémoire courte | 31,56 % | 0 % | 0,316 |
| Attente systématique | 79,89 % | 100 % | 0,699 |
| Attente sélective | 50,54 % | 51,56 % | 0,454 |

L’attente systématique gagne dans cette fenêtre. En revanche, en fin de séquence avec un défenseur franc et stable (graine 13009), son utilité est de 0,702 contre 0,848 pour le cumul. Le 9 ignore quand le comportement change. Il ne pourrait donc pas choisir sa règle à partir de la date de bascule.

## Sensibilité de l’attente sélective

Chaque expérience modifie une seule hypothèse par rapport au scénario central de validation.

| Condition | Lectures correctes | Attentes | Utilité |
|---|---:|---:|---:|
| Référence | 50,54 % | 51,56 % | 0,454 |
| Seulement 40 % des dénouements visibles après le duel | 35,81 % | 31,27 % | 0,327 |
| Indice tardif réellement fiable à 60 % | 40,42 % | 51,56 % | 0,353 |
| Coût de 0,25 | 31,56 % | 0 % | 0,316 |

Quand le 9 ne voit pas le dénouement, son historique reste inchangé. Le manque d’information peut ainsi entretenir une confiance dépassée. Quand le coût vaut 0,25, la valeur attendue de l’indice tombe à 0,55. Après quatre observations visibles, la confiance minimale de cette règle vaut 4/7. Elle n’attend donc jamais dans cette fenêtre. Ce seuil est une propriété de la formule.

## Application envisagée

Tenir une mémoire par adversaire identifié et différencier une observation absente d’un premier pas confirmé. Dans un rejeu, mesurer le temps restant avant fermeture du couloir et le temps de préparation de la passe. Utiliser ces mesures pour estimer le coût du délai avant toute intégration. Le prototype ne modélise ni trajectoire réelle, ni interception, ni réaction du défenseur à la décision du 9.

## Reproduction

Dans [server/etudes/tempo](../../../server/etudes/tempo), avec Python 3.10 ou supérieur, lancer

```sh
python3 feintes.py
python3 -m unittest -v
```

[CSV](../../../server/etudes/tempo/feintes.csv) · [Tests](../../../server/etudes/tempo/test_feintes.py). Graine 13009 pour les cinq profils, 13109 pour les quatre variantes du profil inverse. Les cinq règles partagent les mêmes tirages. Les bornes à 95 % portent sur le gain d’utilité par rapport au cumul, avec 1,96 erreur standard sur les 5 000 différences moyennes par séquence, afin de garder ensemble les duels successifs. Les intervalles quantifient le bruit des simulations.
