# Rugby Manager • 1.34 • Quand le 9 se croit prévisible

Le 9 a mal lu trois des quatre derniers duels visibles. Doit-il jouer à l’opposé de son intuition ? Sur 5 000 séquences de 24 duels face au défenseur adaptatif de [1.32](etude132.md), ce réflexe coûte **14,12 points de bonnes lectures** par rapport à la mémoire courte seule.

## Comment déclencher une alerte sans lire les intentions

Sur quatre duels observés, le 9 vérifie deux conditions. Il a fait au moins trois erreurs et il a réagi au premier mouvement de la même façon au moins trois fois, en le suivant ou en le contredisant. L’alerte est calculée avant le duel courant. Elle signale une série d’échecs, sans établir que le défenseur en a compris la cause.

La référence utilise les quatre dernières discordances observées entre le premier pas et le côté fermé, comme dans [1.30](etude130.md). Inverser revient à choisir l’autre côté que celui déduit de cette mémoire. Si le 9 a déjà corrigé son interprétation du premier pas, une inversion supplémentaire peut annuler la correction.

| Réponse du 9 | Bonnes lectures | Inversions | Attentes | Utilité |
|---|---:|---:|---:|---:|
| Mémoire seule | 46,23 % | 0 % | 0 % | 0,462 |
| Inverser sur alerte | 32,12 % | 50,56 % | 0 % | 0,321 |
| Inverser aux dates d’un autre 9 | 44,54 % | 50,56 % | 0 % | 0,445 |
| Tirer à pile ou face | 50,20 % | 49,73 % | 0 % | 0,502 |
| Attendre sur alerte | 49,43 % | 0 % | 18,85 % | 0,475 |
| Attendre toujours | 80,15 % | 0 % | 100 % | 0,702 |

Le témoin décalé échange les calendriers d’inversion entre deux séquences indépendantes. Le nombre total d’inversions reste identique. Le défenseur réagit aux choix réellement joués dans chaque séquence. À fréquence égale, les inversions déclenchées par les propres alertes du 9 perdent **12,43 points** [12,06 à 12,79] face à ce témoin. L’alerte dépend des choix précédents, ce qui empêche d’attribuer toute la différence à un seul geste.

Les règles sont comparées sur les mêmes tirages (graine 13409). Le témoin aléatoire conserve ou inverse la décision avec une probabilité égale. L’indice tardif est fiable à 80 % et coûte 0,10 unité par attente. Une bonne lecture rapporte 1. La précision de cet indice est supposée indépendante du défenseur. Le coût n’est pas calculé à partir d’une trajectoire de passe.

[Validation et délai entre inversions](etude135.md) · [Code](../../../server/etudes/tempo/variation.py) · [Résultats](../../../server/etudes/tempo/variation.csv)
