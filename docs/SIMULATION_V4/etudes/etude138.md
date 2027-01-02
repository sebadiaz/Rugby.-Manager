# Rugby Manager • 1.38 • Où viser quand le receveur accélère ?

Le 9 avance, le receveur démarre en retrait et un défenseur monte. Le 9 peut viser le joueur au moment du lâcher, anticiper sa course ou garder une marge derrière la ligne du passeur. Sur 5 000 scènes de la graine 13809, la prise en compte de la vitesse apporte le gain principal. Ajouter une accélération exacte ne suffit pas à améliorer le résultat.

| Visée | Cibles devant le lâcher | Proximités défensives | Hors de portée | Accessibles |
|---|---:|---:|---:|---:|
| Position au lâcher | 10 | 235 | 4 282 | 473 (9,46 %) |
| Vitesse constante | 1 068 | 363 | 761 | 2 808 (56,16 %) |
| Vitesse et accélération | 1 193 | 354 | 701 | 2 752 (55,04 %) |
| Accélération et marge de 40 cm | 327 | 509 | 1 254 | 2 910 (58,20 %) |

La marge réduit les cibles trop avancées mais laisse davantage de ballons derrière le receveur. Les catégories sont exclusives et évaluées dans l’ordre du tableau. Une hausse des proximités comptées peut donc venir de la baisse des exclusions précédentes. La marge de 40 cm est une hypothèse exploratoire ajoutée après examen des premiers résultats. [L’étude 139](etude139.md) la contrôle sur une autre graine.

## Géométrie

Les joueurs courent sur des axes parallèles au terrain. Le 9 part à 1–4 m/s, le receveur à 2–5 m/s, avec 1–5 m de retard et 5, 10, 15 ou 20 m de largeur. Le défenseur se situe 3–12 m devant le 9 et à 20–80 % de la largeur. Il monte à 3–6 m/s. Le receveur accélère de 0 à 2 m/s², le défenseur de 0 à 1,5 m/s². Tirages uniformes indépendants, communs aux variantes. Après 200 ms, le 9 libère le ballon. Le receveur et le défenseur continuent leur course sans ajustement pendant le vol.

La durée de vol reprend la formule de [projection.js](../../../engine/ai/projection.js), distance divisée par 20 et bornée entre 0,12 et 1 s. La cible anticipée et le temps de vol sont recalculés ensemble sur seize itérations. La cible longitudinale est plafonnée au niveau du 9 au lâcher, ou 40 cm derrière lui. Une erreur normale indépendante de 35 cm d’écart-type sur chaque axe perturbe cette visée. Le vol effectif est recalculé après perturbation.

## Ce que signifie « accessible »

Le banc exclut un receveur déjà devant au lâcher, puis une cible finale devant le point de lâcher. Cette convention géométrique conservatrice ne tranche pas la légalité d’une passe en mouvement. On cherche ensuite une proximité à 1,5 m ou moins du défenseur pendant le vol. La distance minimale est calculée sur 32 segments de mouvement relatif. Enfin, la cible doit être à 1 m ou moins du receveur à l’arrivée.

Ce prototype Python prolonge [1.37](etude137.md) indépendamment du moteur. Il ne modélise ni hauteur, ni inertie longitudinale transmise par les mains, ni correction de course, ni réception réelle. Viser la position initiale est un témoin volontairement naïf. Les pourcentages ne mesurent pas les performances du moteur de match.

[Code](../../../server/etudes/tempo/mouvement.py) · [Données](../../../server/etudes/tempo/resultats_mouvement.csv)
