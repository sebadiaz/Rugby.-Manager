# Rugby Manager • 1.26 • Détecter le changement aide-t-il à choisir la bonne action ?

À deux points de retard, après une forte accélération, attendre une confirmation fait perdre du temps. Au troisième relevé, le gain moyen sur la mémoire longue vaut 0,261 point pour une réaction directe et 0,145 pour la confirmation. Au sixième relevé, l’ordre s’inverse avec 0,094 et 0,156 point.

## Cinq lectures possibles du même match

Le 9 dispose toujours des six actions de [1.21](etude121.md). Les règles directe et confirmée de [1.25](etude125.md) utilisent la moyenne des trois dernières durées seulement quand l’alerte est active. Sinon elles reprennent les douze. La règle prudente moyenne à parts égales la référence de 45 s et la moyenne des trois dernières durées. Aucune règle ne reçoit le rythme réel.

Chaque chiffre donne la perte en points de victoire modélisée face au témoin qui connaît le délai moyen exact. Une valeur basse est préférable. Le score est de −2 et il reste 45 s. Le troisième relevé désigne le troisième délai observé après la rupture, ou son équivalent en rythme stable.

| Délai moyen | Douze durées | Trois durées | Prudente | Directe | Confirmée |
|---|---:|---:|---:|---:|---:|
| 45 → 45 s | 0,057 | 0,205 | 0,052 | 0,064 | 0,065 |
| 25 → 75 s | 0,723 | 0,177 | 0,136 | 0,644 | 0,616 |
| 75 → 25 s | 0,891 | 0,100 | 0,154 | 0,630 | 0,746 |
| 45 → 60 s | 0,127 | 0,199 | 0,103 | 0,130 | 0,133 |
| 60 → 45 s | 0,080 | 0,205 | 0,052 | 0,101 | 0,096 |

La règle prudente offre un compromis intéressant sur ces scénarios. Elle bénéficie de la présence fréquente de 45 s dans le protocole. À rythme stable, son gain sur la mémoire longue vaut 0,0046 point, avec un intervalle de −0,0012 à +0,0105. L’avantage reste incertain. Après une forte accélération, la mémoire courte gagne 0,791 point [0,720 à 0,863] mais coûte 0,149 point à rythme stable.

## Pourquoi le score compte

À −4, après trois observations d’une accélération de 75 à 25 s, la réaction directe perd 0,00655 point par rapport à la mémoire longue. À −2, elle en gagne 0,261. Le même signal de rythme ne justifie donc pas une préférence automatique pour un geste. Seule l’estimation des occasions à venir devrait changer. Le 9 réévalue ensuite chaque option disponible.

## Portée et prochaine expérience

Les 20 000 scènes utilisent les mêmes tirages entre stratégies. Le temps restant est fixé pour isoler l’effet de la lecture du jeu. Les rangs 1, 3, 6 et 8 sont des expériences comparables, pas quatre décisions prises dans les 45 dernières secondes d’un même match. Les intervalles à 95 % du [CSV](../../../server/etudes/tempo/decision.csv) comparent chaque règle aux douze durées sur 100 groupes appariés de 200 situations, selon [1.22](etude122.md). Les comparaisons sont exploratoires. Les écarts ne mesurent pas des victoires constatées sur le terrain.

Le signal porte uniquement sur le rythme. Il ne permet pas de distinguer une défense plus agressive, un changement de consigne et un ralentissement dû aux arrêts. Avant intégration, comparer une pondération progressive des mémoires à ces cinq stratégies sur des rythmes moins centrés sur 45 s, avec des interruptions et des délais incomplets.

[Reproduire les deux études](etude125.md#protocole-et-vérification)
