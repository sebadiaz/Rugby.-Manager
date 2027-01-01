# Rugby Manager 0.61 — Trois défaites peuvent-elles en provoquer d’autres ?

## Verdict

Dans cette simulation, le choc initial modifie la coopération du 7. Le retour des résultats suivants vers la confiance amplifie très peu le choc. Le modèle ne justifie pas une pénalité automatique de moral après une série de défaites.

## Expérience centrale

Sur les mêmes 8 000 effectifs, imposer trois victoires ou trois défaites de J6 à J8. Comparer uniquement la suite. Les douze situations défensives par match, les compositions, tirages de décision et marges externes restent identiques. Le coût expérimental d'un franchissement est de cinq points de marge.

| Mesure | Après trois victoires | Après trois défaites |
|---|---:|---:|
| Confiance du 7 titulaire à J9 sur 100 | 79,03 | 49,50 |
| Annonces reçues suivies à J9 | 78,93 % | 49,49 % |
| Franchissements à 10 m à J9 | 6,77 % | 7,20 % |
| Victoires à J9 | 51,51 % | 50,86 % |
| Victoires moyennes de J9 à J26 | 9,2295 | 9,20925 |
| Au moins cinq défaites de suite entre J9 et J26 | 20,58 % | 20,81 % |

Sur les 18 rencontres restantes, la différence de −0,02025 victoire correspond à 162 victoires nettes de moins pour 8 000 saisons. Dans 247 paires, le total de victoires diffère. Les intervalles à 95 % du différentiel moyen sont [−0,0263 à −0,0152] et [−0,0251 à −0,0144] pour les deux graines. Ils mesurent seulement la variation des tirages.

## Le choc se renforce-t-il ?

Un troisième scénario conserve les trois défaites et calcule les matchs suivants normalement. Dès J9, le vestiaire reçoit pour la mise à jour de la confiance les résultats du scénario trois victoires. Les effets initiaux restent présents, les nouveaux écarts de résultats ne sont plus transmis aux joueurs.

| Coût arbitraire par franchissement | Écart après le choc avec retour | Écart après le choc avec rejeu |
|---|---:|---:|
| 2 | −0,01025 | −0,01038 |
| 5 | −0,02025 | −0,02000 |
| 7 | −0,03050 | −0,03038 |

Les écarts sont exprimés en victoires de J9 à J26 contre le départ avec trois victoires. À cinq points, le retour additionnel change le total final dans deux paires sur 8 000. Dans les deux cas, il coûte une victoire. Pour chaque graine, l'intervalle de cette amplification inclut zéro.

## Saison libre

Sans choc imposé, le scénario neutre remplace la contribution du résultat par −0,04, milieu entre les signaux victoire et défaite. Sur 26 journées à cinq points, les moyennes sont de 13,321 victoires sans retour et 13,322 avec retour. Le nombre final de victoires change dans 6,625 % des paires. Les séries d'au moins cinq défaites passent de 29,76 % à 30,16 %. Cette comparaison mesure tous les retours de la saison, contrairement au rejeu qui isole la propagation après J8.

## Construction et limites

Deux graines de 4 000 effectifs de 30 joueurs, trois coûts et cinq scénarios donnent 120 000 trajectoires appariées. La version 0.60 fournit la gestion de référence, avec 90 % de probabilité de titularisation par poste, huit remplacements et 1 200 minutes par équipe. Les attentes initiales excèdent le budget de minutes. La confiance envers le staff du 7 qui commence le match sert directement de probabilité de suivre l'annonce du 8. Ce lien imposé explique la forte variation de coopération. Il ignore la confiance spécifique entre partenaires et les changements de 7 en cours de match.

Le C++ dérivé de la version 0.57 génère 120 000 situations, chacune jouée avec décision locale et avec aide si alerte reçue. Le 8 signale une largeur perçue d'au moins 9,5 m, réception à 80 %. Le 9 ne reçoit pas de relais. Le nombre de franchissements passe de 9 388 à 7 833 si toutes les alertes reçues sont suivies. Python rééchantillonne ces paires avec remise. Une annonce suivie peut confirmer une aide déjà décidée.

La marge finale est une variable normale centrée d'écart type 12, augmentée du coût multiplié par 0,9 moins le nombre de franchissements, avec la soustraction dans la parenthèse. Une marge positive donne la victoire. Le centrage à 0,9 et les coûts sont hypothétiques. Il ne s'agit pas de scores de rugby reconstitués. Le reste de l'équipe ne modifie pas directement la marge. Le prototype autonome ne permet aucune estimation de l'effet réel du moral en championnat.

## Reproduction

Dans le dossier extrait, avec g++, Python 3 et NumPy, exécuter

```sh
g++ -std=c++17 -O3 -Wall -Wextra -Werror phases61.cpp -o sim
./sim > phases.txt
python3 saison61.py > controle61.txt
python3 bilan61.py
```

Le CSV compare boucle à neutre, puis defaites et rejeu à victoires. Les deux références se comparent à elles-mêmes. Les périodes se chevauchent. Le fichier de contrôle donne les différences entre defaites et rejeu, la demi-largeur des intervalles et les nombres de bilans dégradés ou améliorés. Les tests vérifient les minutes, les bornes de confiance et l'identité des résultats avant divergence des scénarios.

## Suite

Distinguer la confiance dans le staff de la fiabilité attribuée au 8. À tirages identiques, tester une consigne tactique du staff et une alerte spontanée du partenaire. Mesurer séparément combien d'alertes changent effectivement la décision et combien de changements évitent un franchissement.
