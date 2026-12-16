# L’historique individuel aide-t-il à prévoir le geste suivant ?

La passe après contact est le meilleur candidat des deux gestes étudiés. Connaître l’historique du porteur réduit de 0,85 % la perte logarithmique moyenne par match sur la saison suivante. Le bénéfice est incertain si chaque joueur pèse autant. Pour les courses du 9 en sortie de ruck, la personnalisation n’apporte aucun gain mesurable.

## Quatre scènes à rejouer

Importer [gestes_directs.jsonl](../../server/chronologies/gestes_directs.jsonl) dans [Situations](../situations/index.html). Les paires illustrent la diversité des gestes. Elles sont choisies pour obtenir deux issues distinctes dans le même match et ne servent pas à estimer les taux.

- Bath contre Bristol, 31 août 2018. Deux courses du même type de Joe Cokanasiga. À 51 min 26 s, une passe après contact est enregistrée. À 43 min 56 s, la course est suivie d’un ruck puis d’une perte.
- Northampton contre Gloucester, 1er septembre 2018. Au ruck de 19 min 29 s, Alex Mitchell part au ras à 19 min 32 s (type 102). Au ruck précédent, à 19 min 17 s, il avait passé à 19 min 19 s. Son maillot est le 21 et son poste déclaré le 9.

Les temps sont ceux du relevé. La suite est triée par seconde car certaines lignes XML sont décalées. Les placements hors ballon sont reconstruits. Pour tester les agents, masquer la suite et l’issue avant de rejouer chaque scène.

## Mesure sur les joueurs retrouvés en 2018–19

| Geste | Occasions d’apprentissage | Joueurs communs | Événements / occasions de test |
|---|---:|---:|---:|
| Course immédiate du 9 | 19 321 | 31 | 350 / 13 901 (2,52 %) |
| Passe après contact | 33 597 | 367 | 1 749 / 22 874 (7,65 %) |

Le premier geste correspond à une course comme première action reconnue du poste 9 après ruck gagné, quelle que soit la largeur. Toutes les courses ne sont donc pas des départs au ras. Le second correspond au résultat 122 parmi les courses de tous les postes. On ignore le nombre réel d’occasions de transmettre et les tentatives manquées. Les deux échantillons peuvent se recouvrir.

| Passe après contact | Perte sans historique | Avec historique | Différence [IC 95 %] | p brute | p Holm |
|---|---:|---:|---:|---:|---:|
| Poids égal par match | 0,257552 | 0,255351 | −0,002201 [−0,003428 à −0,000973] | 0,000564 | 0,00226 |
| Poids égal par joueur | 0,245337 | 0,244534 | −0,000802 [−0,002334 à +0,000729] | 0,304 | 0,911 |

La première ligne évalue la prévision d’un match où les porteurs très sollicités contribuent davantage. La seconde donne autant de poids à un joueur rarement sollicité qu’à un titulaire très actif. Les intervalles se recouvrent. On ne peut pas attribuer l’écart à une cause précise. Le score de Brier par match passe de 0,069113 à 0,068803.

Pour le 9, l’écart type individuel est inférieur à 0,00001. Les deux prévisions sont assimilées et leur perte par match vaut 0,116756. La différence constante rend le test apparié indéfini. Les cellules correspondantes restent vides.

## Méthode

On reprend les observations du [chapitre 24](24_VARIABLES_LATENTES.md) sur 130 matchs d’apprentissage et 112 de test, sans exiger deux phases précédentes. Le modèle logistique mixte du [chapitre 55](55_PENTES_NEUF.md) intègre ici une seule constante gaussienne par PLID. Les effets fixes incluent club, adversaire, poste, période, temps, position, bande longitudinale et domicile. Le type de course est inclus uniquement pour prévoir la passe après contact. Il faut donc avoir choisi la course avant d’utiliser cette prévision. La pénalité Ridge correspond à C = 0,25.

Pour isoler l’apport de l’historique, on compare le même modèle intégré sur la distribution collective puis sur la distribution du joueur mise à jour avec ses seules observations de 2017–18. Aucun résultat de test ne met à jour son profil. L’écart type interjoueurs de la passe après contact vaut 0,413 sur l’échelle logit avec 31 et 51 points de quadrature.

Tests t appariés sur les moyennes des différences de perte par match ou par joueur. Holm couvre les quatre comparaisons, avec une valeur interne de 1 pour chaque test indéfini. Chaque analyse traite un seul niveau de dépendance. Joueurs et matchs se recoupent, les saisons ont déjà servi à sélectionner les gestes et le modèle ne mesure pas directement le soutien disponible. Résultats exploratoires.

Pour la simulation, tester une préférence modérée de transmission après contact, ramenée vers la moyenne pour les historiques courts. Vérifier la disponibilité d’un soutien et distinguer le choix du geste de son exécution. Le code 122 seul ne justifie aucune note d’audace.

## Reproduction

Depuis server/chronologies avec les XML SuperScout, exécuter la commande suivante.

```sh
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python -B gestes_directs.py /chemin/vers/Data /tmp/d56_resultats 31
```

[Résultats complets](../../server/chronologies/gestes_directs.csv) · [Calcul](../../server/chronologies/gestes_directs.py)

Suite — [Retour du défenseur après un plaquage manqué](57_RETOUR_DEFENSE.md).
