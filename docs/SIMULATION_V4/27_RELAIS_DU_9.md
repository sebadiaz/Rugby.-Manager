# Qui botte après la sortie du 9 ?

Le 9 peut transmettre à un autre botteur. En deuxième phase dans les 22 défensifs, le choix du botteur varie beaucoup selon la distance du ruck à la touche la plus proche.

## Deux scènes à comparer

Harlequins – Gloucester, le 9 septembre 2017. À 40 min 15 s, Danny Care passe et Marcus Smith botte sept secondes après le ruck. Le ruck est à 15 m de la ligne de but et 28 m de la touche. À 71 min 09 s, le ruck est à 11 m de la ligne de but et 14 m de la touche. Care botte lui-même huit secondes après. Le score et le moment diffèrent.

Charger [relais.jsonl](../../server/chronologies/relais.jsonl) dans [Situations](../../docs/situations/index.html). Les deux premières scènes correspondent à ce match, le pied du 9 en premier. Les dix paires illustrent volontairement deux issues différentes pour un même 9 dans un même match. On minimise l'écart de profondeur parmi les paires admissibles. Les scènes reproduisent le contexte initial et fournissent la suite observée pour comparaison. Les placements hors ballon sont reconstruits. Ne pas estimer de fréquence sur cette sélection.

## Fréquences sur toutes les sorties admissibles de deuxième phase dans les 22

| Saison | Distance à la touche | Sorties | Pied du 9 | Passe(s) puis pied d'un autre joueur | Dont n°10 | Total des deux chemins |
|---|---|---:|---:|---:|---:|---:|
| 2017–18 | < 10 m | 21 | 9 | 0 | 0 | 42,9 % |
| 2017–18 | 10 à < 20 m | 234 | 152 | 40 | 27 | 82,1 % |
| 2017–18 | ≥ 20 m | 205 | 88 | 55 | 42 | 69,8 % |
| 2018–19 | < 10 m | 42 | 24 | 0 | 0 | 57,1 % |
| 2018–19 | 10 à < 20 m | 194 | 148 | 15 | 13 | 84,0 % |
| 2018–19 | ≥ 20 m | 167 | 44 | 41 | 33 | 50,9 % |

La colonne du 10 est incluse dans celle des relais. Le filtre suit une ou plusieurs passes consécutives du même camp jusqu'au pied, à période, séquence, possession et PlayNum constants, dans l'ordre XML. Une course, un contact ou tout autre événement interrompt la recherche. Un pied plus tardif reste donc possible. La séquence ne renseigne ni l'annonce préalable ni l'intention. Le rang désigne celui du ruck.

En comparant chaque 9 à lui-même avec au moins trois occasions dans chaque zone, 16 sur 23 bottent plus dans le couloir de 10 à moins de 20 m qu'au centre en 2017–18, puis 18 sur 20 en 2018–19. Écart moyen à poids égal par joueur de +15,2 points [5,2 à 25,0] puis +44,9 [30,7 à 59,0]. Le sens se retrouve, l'ampleur varie. Les intervalles à 95 % rééchantillonnent les joueurs. Les contraintes défensives et les consignes restent inconnues.

## Le profil individuel résiste-t-il à ces contrôles ?

Régression logistique binaire du pied direct du 9 sur tout le terrain. Même découpage temporel que le chapitre 26, 19 364 décisions d'apprentissage et 16 096 de test. Le Brier binaire diffère du Brier à trois classes du chapitre précédent. Chaque ligne ajoute des variables à la précédente.

| Variables cumulées | Brier test |
|---|---:|
| Position, largeur continue, temps, période, rang et interaction avec la zone | 0,060746 |
| Couloir et interactions avec zone et rang | 0,059302 |
| Écart au score borné à ±21, interactions avec la dernière vingtaine de minutes et les 22 défensifs | 0,059296 |
| Club | 0,059407 |
| Identité du 9 | 0,059235 |

Le gain du couloir vaut 0,001444, intervalle par match [0,000994 à 0,001892]. Pour l'identité, le gain de 0,000173 reste incertain [−0,000307 à 0,000635]. Les intervalles utilisent 10 000 tirages de matchs entiers, à modèle fixe. Les seuils ont été explorés sur les deux saisons. Une nouvelle saison reste nécessaire pour confirmer ces résultats.

Chez les 24 joueurs avec au moins 100 décisions par saison, on classe les écarts entre fréquence observée et fréquence prévue par le modèle incluant le club, en points de pourcentage. La corrélation de Spearman vaut 0,21 [−0,17 à 0,56] sur 3 000 tirages de joueurs. La première saison sert aussi à l'ajustement. Cobus Reinach se situe à +3,43 puis +1,90 points, Ben Spencer à +2,21 puis −2,61. Ce sont des exemples descriptifs. Une note permanente de personnalité serait prématurée.

Pour le simulateur, observer séparément le choix initial du 9 et la réaction du receveur. Faire varier la disponibilité du 10 et la pression sur le botteur dans les scènes appariées. Ne pas imposer les fréquences observées aux agents. Le moteur reste inchangé.

[Profils individuels](../../server/chronologies/relais.csv) · [Comptages et intervalles](../../server/chronologies/relais.json)

## Reproduction

Avec les XML historiques et leurs noms d'origine, depuis la racine du dépôt.

```sh
export OPENBLAS_NUM_THREADS=1
python3 server/chronologies/relais.py dossier_XML resultats
python3 server/chronologies/scenes_relais.py dossier_XML > resultats/relais.jsonl
python3 server/chronologies/test_relais.py
node server/test-interface-style.js
node server/test-logistique.js
```

Suite — [Le 8 ou le 10 vient de porter. Qui joue après le 9 ?](28_COORDINATION.md)
