# Rugby Manager 0.74 — Passer après contact ou protéger le ballon ?

## Décision pour le moteur

Le porteur devrait comparer sa probabilité estimée de réussir une passe à la valeur de la conservation au contact. La confiance modifie sa décision de tenter le geste. Elle ne modifie pas directement la qualité de son exécution. Le rapport du recruteur doit séparer qualité technique, occasions visibles et seuil de décision.

## Même attaque, profils différents

Avec vision nette et sans avance du second défenseur, le tableau donne les fréquences pour 100 contacts, sauf la réussite par tentative. La continuité directe correspond à une passe réussie ou à une reprise offensive sans regroupement. La conservation attendue inclut aussi les rucks et mauls, avec 85 % de conservation hypothétique dans chacun de ces deux cas.

| Profil | Tentatives | Réussite par tentative | Continuité directe | Échecs de passe | Conservation attendue |
|---|---:|---:|---:|---:|---:|
| Protection | 0 | — | 5,94 | 0 | 79,12 |
| Prudent | 11,05 | 89,93 % | 14,62 | 1,11 | 79,45 |
| Neutre | 21,28 | 84,43 % | 21,63 | 3,31 | 78,79 |
| Confiant | 31,52 | 79,67 % | 27,89 | 6,41 | 77,14 |

Le profil prudent sélectionne des passes plus faciles. Son taux de réussite supérieur ne démontre pas une meilleure technique. Pour le neutre, avancer le second défenseur de 150 ms réduit les tentatives de 21,28 à 18,29 pour 100 contacts. Avec une vision partielle sans avance défensive, la fréquence tombe à 13,51 et la réussite par tentative à 75,40 %.

## À quel moment la décision s'inverse-t-elle ?

Variation de la conservation attendue face à la protection systématique en points de pourcentage. Le paramètre q désigne la probabilité supposée de conserver le ballon une fois un ruck ou maul formé. Les profils gardent le même comportement dans chaque colonne.

| Profil | q = 70 % | q = 85 % | q = 95 % | q à égalité |
|---|---:|---:|---:|---:|
| Prudent | +1,80 | +0,34 | −0,64 | 88,4 % |
| Neutre | +2,52 | −0,33 | −2,23 | 83,3 % |
| Confiant | +2,27 | −1,98 | −4,82 | 78,0 % |

Le seuil à égalité est calculé uniquement sur les situations où la passe est tentée. Il vaut la somme des probabilités de réussite des passes moins le nombre de reprises offensives directes qui auraient eu lieu en protégeant, divisée par le nombre de regroupements évités. Ces valeurs dépendent des choix du modèle.

Un agent qui prend son estimation de q comme seuil de passe tente 26,38 passes pour 100 contacts s'il estime q à 70 %, contre 11,05 à 85 % et 0,95 à 95 %. Si q vaut réellement 85 % dans le simulateur, les trois politiques obtiennent respectivement 78,09 %, 79,45 % et 79,17 % de conservation. Une croyance erronée sur les partenaires suffit à modifier le style apparent. Le modèle estime85 et le profil prudent sont identiques par construction.

## Protocole reproductible

Les 22 569 lignes de contact simulées de la version 0.72 sont issues de 7 382 scènes avec variantes de course. Deux graines de délais reprennent la configuration centrale de la version 0.73. Les variantes d'une scène partagent les mêmes tirages. Le calcul inclut une seule décision entre 180 et 360 ms après contact, avant la liaison et la mise au sol. Les bras sont disponibles dans 80 % des tirages ou 35 % si le deuxième défenseur est déjà arrivé. La vision nette associe une détection de 95 % et une erreur uniforme de ±50 ms sur l'arrivée du soutien. La vision partielle utilise 65 % et ±250 ms.

Si e est le temps restant avant l'arrivée du soutien, le modèle attribue à la passe une probabilité de réussite égale à 0,96 − 1,6 × |e − 0,25| − 0,17 × présence du second défenseur, bornée entre 0,02 et 0,98. Le porteur applique la formule au délai perçu. Le résultat utilise le délai simulé réel. Les seuils prudent, neutre et confiant sont 85 %, 75 % et 65 %. Les fréquences de réception utilisent les tirages de réussite, la conservation attendue utilise les probabilités pour réduire le bruit.

Le modèle assimile tout échec de passe à une perte et tout ballon reçu à une conservation immédiate. Il ne chiffre ni les mètres gagnés ensuite, ni les essais, ni le coût d'une perte près de l'en-but. Les trajectoires du soutien, la direction légale de la passe et les interceptions ne sont pas simulées géométriquement. Le test reste indépendant du moteur principal. Les coefficients sont exploratoires. [Travail sur les passes après contact à la Coupe du monde 2019](https://doi.org/10.1177/1747954120973660) pour le contexte, sans reprise de coefficients.

Exécuter `python3 passe74.py` avec NumPy et pandas depuis le dossier extrait. Le script régénère mesures74.csv par graine et bilan74.csv agrégé. Les colonnes delta indiquent les écarts en points face à la protection. La colonne seuil_q est une proportion entre 0 et 1. Les champs non applicables sont vides.
