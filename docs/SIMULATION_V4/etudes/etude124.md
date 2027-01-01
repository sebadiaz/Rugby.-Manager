# Rugby Manager • 1.24 • Quand le 9 doit-il revoir son estimation ?

Le match ralentit. Le 9 continue à jouer comme s’il pouvait retrouver rapidement une occasion. À −2, avec 45 secondes restantes, trois nouvelles observations suffisent pour que le 9 à mémoire courte choisisse le drop 7 549 fois sur 20 000. Celui qui garde les douze dernières durées le choisit 4 809 fois. Lequel perd le moins de chances de gagner selon le modèle ?

## Après trois observations du nouveau rythme

Perte moyenne en points de victoire modélisée, avec le même témoin que dans [1.23](etude123.md).

| Changement du délai moyen | Fixe | Douze durées | Trois durées | Prudente |
|---|---:|---:|---:|---:|
| Ralentissement de 25 à 75 s | 0,307 | 0,848 | 0,202 | **0,147** |
| Accélération de 75 à 25 s | 0,508 | 1,040 | **0,113** | 0,188 |

Après le ralentissement, la mémoire longue coûte 0,540 point [0,486 à 0,595] de plus que la référence fixe. Après l’accélération, elle coûte 0,533 point [0,492 à 0,574] de plus. La référence prudente limite la réaction à une série exceptionnellement lente, mais retarde aussi la prise en compte d’une accélération.

## Combien de temps l’ancienne estimation pèse-t-elle ?

Gain de la moyenne des douze observations sur la référence fixe à −2. Les nombres négatifs indiquent une perte.

| Nouvelles observations parmi les douze | Ralentissement | Accélération |
|---:|---:|---:|
| 0 | −1,718 | −0,826 |
| 3 | −0,540 | −0,533 |
| 6 | +0,005 | −0,158 |
| 9 | +0,208 | +0,225 |
| 12 | +0,274 | +0,463 |

À six observations après ralentissement, l’intervalle [−0,010 à +0,021] inclut zéro. À neuf observations, les deux gains sont positifs avec des intervalles qui excluent zéro. Le protocole ne teste pas sept ou huit observations.

## Interprétation pour les agents

Le scénario remplace les n dernières durées par des tirages au nouveau rythme. Chaque ligne représente un historique possible avant la même décision à 45 secondes du terme. Les douze observations peuvent remonter loin dans le match. Elles ne se déroulent pas dans les 45 dernières secondes. À n = 12, utiliser les lignes de rythme stable de [1.23](etude123.md). La mémoire courte oublie mécaniquement toutes les anciennes durées au troisième relevé.

Pour tester une adaptation individuelle, faire tenir au 9 deux estimations, courte et longue. Mesurer si leur divergence persiste avant de privilégier la plus récente. Le joueur ne doit jamais recevoir le moment du changement ni le rythme réel du scénario. Comparer ensuite les fausses alertes à rythme constant et le retard de réaction après changement sur de nouvelles graines. Ce mécanisme reste à tester.

[Protocole et commandes](etude123.md) · [120 lignes de résultats](../../../server/etudes/tempo/apprentissage.csv)
