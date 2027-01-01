# Réseau des passes entre titulaires

**Résultat pour la simulation.** Les liaisons entre postes donnent des repères descriptifs. Une préférence permanente pour un partenaire précis ne se vérifie pas assez pour l'intégrer aux décisions des agents.

![Transitions observées par numéro de maillot](../../server/chronologies/reseau.svg)

Chaque pourcentage utilise comme dénominateur les passes retenues du poste indiqué en ligne. Les numéros de maillot des titulaires servent de repères de poste. Les lignes du tableau décrivent des transitions distinctes, sans supposer qu'elles se suivent dans une possession.

| Passeur → partenaire probable | 2017–18 | 2018–19 |
|---|---:|---:|
| 8 → 9 | 129 / 329 (39,2 %) | 97 / 304 (31,9 %) |
| 9 → 10 | 2 040 / 5 013 (40,7 %) | 1 742 / 4 388 (39,7 %) |
| 10 → 12 | 309 / 1 313 (23,5 %) | 282 / 1 147 (24,6 %) |
| 12 → 13 | 98 / 491 (20,0 %) | 91 / 448 (20,3 %) |
| 13 → 15 | 66 / 295 (22,4 %) | 61 / 223 (27,4 %) |

## Duos individuels

Le [tableau des 370 liens orientés](../../server/chronologies/reseau.csv) conserve les mêmes identifiants, club et maillots avec au moins 20 occasions par saison. Une occasion est une passe retenue du premier joueur pendant la présence supposée du second, quelle que soit sa destination. Une passe contribue aux occasions de plusieurs partenaires. Les colonnes de volumes ne doivent donc pas être additionnées entre partenaires.

En 2018–19, sur les 127 passes retenues de Danny Care lorsque Marcus Smith est supposé présent, Smith intervient ensuite 43 fois pour 53,0 attendues. Pour Sonatane Takulua et Toby Flood, on observe 130 transitions sur 240 contre 117,1 attendues. Ce sont des exemples descriptifs, sans preuve de confiance ou de désaccord. Les attentes somment les probabilités du modèle individuel, ajusté sur la première saison.

## Extraction et limites

Sur 242 fichiers, 32 650 passes complètes de première période (type 169) sont examinées. La ligne suivante indique une course, une passe ou un pied par un coéquipier différent dans 23 659 cas admissibles, avec mêmes période, séquence, possession et phase et délai de 0 à 5 s. Cette proximité permet d'inférer le partenaire probable. Le marquage ne fournit pas de confirmation directe de la réception.

La sélection se limite aux quinze titulaires du camp qui passe. Elle s'arrête avant la première des limites suivantes, à savoir 40 minutes, la durée de jeu la plus courte d'un titulaire, le premier carton, mouvement de joueur ou événement attribué à un remplaçant du camp. On vérifie les coordonnées de départ. Il reste 17 475 liens sur 240 matchs. Les minutes cumulées ne garantissent pas la présence simultanée en cas de sortie temporaire. Cette sélection rétrospective, sensible aux annotations et aux remplacements, ne représente pas les fins de match. Elle ne renseigne ni le placement des autres joueurs ni les passes réellement possibles.

## Comparaison temporelle

Apprentissage sur 9 330 liens dans 128 matchs, test sur 8 145 dans 112 autres. Régression logistique multinomiale sur les 14 coéquipiers supposés présents. Probabilité nulle pour le passeur. La pénalité quadratique est plus forte sur les paramètres individuels que sur le contexte. Les effets inconnus valent zéro.

| Modèle cumulatif | Brier | Perte logarithmique | Premier choix correct |
|---|---:|---:|---:|
| Poste du passeur, club, zone, bande latérale, rang de phase et interactions avec le poste | 0,816134 | 2,16431 | 34,24 % |
| Identité du partenaire et préférence du passeur pour chaque poste | 0,817081 | 2,16313 | 34,12 % |
| Effet spécifique du duo orienté | 0,816605 | 2,16260 | 34,07 % |

Le duo améliore légèrement la perte logarithmique. Le gain de Brier face au modèle individuel est de +0,000475, intervalle à 95 % par match de −0,000087 à +0,001066. Face au modèle de postes, il vaut −0,000471 [−0,001952 à +0,001028]. Les intervalles par passeur incluent aussi zéro. Les modèles sont fixes pendant les 10 000 rééchantillonnages. Les deux saisons ont déjà servi à explorer plusieurs hypothèses.

Pour tester les agents, comparer leurs distributions par poste sur des scènes avec placement connu. Pour estimer une préférence relationnelle, il faudrait annoter les partenaires disponibles avant le lâcher, leur distance et la pression défensive.

[Résultats et matrices des deux saisons](../../server/chronologies/reseau.json)

```sh
OPENBLAS_NUM_THREADS=1 python3 server/chronologies/reseau.py dossier_XML resultats
python3 server/chronologies/carte_reseau.py resultats/reseau.json > resultats/reseau.svg
python3 server/chronologies/test_reseau.py
```

Suite — [Passe ou départ du 9, quel objectif ?](34_VALEUR.md)
