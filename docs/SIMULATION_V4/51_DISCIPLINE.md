# 51 — Sanctions, arbitrage et opposition

Le premier test sur les pénalités par équipe ne justifie pas un coefficient de sévérité propre à chaque arbitre. Les données permettent cependant de distinguer les sanctions déjà reçues, la discipline historique des joueurs et l’activité défensive adverse.

## Audit des 242 matchs

Les 4 939 lignes de type 7 comprennent **4 571 pénalités** (qualifier4 = 233) et **368 coups francs** (235). On compte 354 pénalités pour plaquage haut (ActionType = 228). Les 51 pénalités sans joueur identifié restent dans le total collectif. Les 204 jaunes et 15 rouges proviennent exclusivement du type 21 (246 et 247). Ajouter les mentions de carton du type 7 compterait deux fois certaines sanctions.

## 24 variables quantitatives supplémentaires

| Famille | Variables | Fenêtre |
|---|---|---|
| Arbitre | arbitre_matchs, arbitre_pen, arbitre_cartons | Nombre de rencontres antérieures et moyennes par rencontre, deux équipes réunies |
| Équipes | club_n5, adv_n5, club_marge5, adv_marge5, club_pen5, adv_pen5 | Nombre de rencontres disponibles, différence de points moyenne et pénalités concédées par match, cinq dernières rencontres au maximum |
| Joueur | joueur_pen_avant, joueur_jaunes_avant, joueur_rouges_avant, joueur_pen80 | Totaux antérieurs et pénalités par 80 minutes enregistrées |
| Pénalités du jour | joueur_pen_match, club_pen_match, adv_pen_match, club_pen_600s, adv_pen_600s | Cumuls depuis le coup d’envoi et compteurs collectifs sur dix minutes de la période |
| Cartons du jour | club_jaunes, adv_jaunes, club_rouges, adv_rouges | Cumuls depuis le coup d’envoi, sans déduire le nombre de joueurs encore exclus |
| Défense adverse | plaquages_adv_60s, plaqueurs_adv_60s | Nombre d’actions de type 2 attribuées et nombre de plaqueurs distincts adverses pendant la minute précédente de la période |

Les historiques sont actualisés après chaque journée civile, y compris entre saisons. Un club promu peut manquer d’historique. Un arbitre sans match antérieur a des moyennes inconnues. L’activité défensive récente dépend de la possession et ne donne ni la distance ni la vitesse de montée des défenseurs. Les événements doivent précéder l’observation dans le flux et au chronomètre. Les totaux du jour sont conservés à la pause, les fenêtres glissantes sont remises à zéro.

[Couverture des 267 954 événements](../../server/chronologies/discipline_bilan.csv) · [484 observations équipe-match](../../server/chronologies/discipline_equipes.csv)

## Première validation sur les pénalités

Régression de Poisson avec constante et lien logarithmique. Cible par équipe et par match, sans coups francs. On demande au moins trois matchs déjà observés pour chaque équipe et pour l’arbitre. Apprentissage sur 95 rencontres en 2017–18, validation chronologique sur 106 en 2018–19. Les coefficients sont figés, les historiques continuent de s’actualiser. Le modèle complet fournit les rapports de nombres attendus ci-dessous, à autres variables constantes.

| Variable, par unité supplémentaire | Rapport | IC à 95 % | p brute | p de Holm |
|---|---:|---:|---:|---:|
| Pénalités moyennes des matchs de l’arbitre | 1,028 | 0,999–1,057 | 0,0572 | 0,3433 |
| Forme relative, par 10 points de marge moyenne de plus que l’adversaire | 0,964 | 0,925–1,005 | 0,0829 | 0,4146 |
| Domicile contre extérieur | 0,920 | 0,826–1,024 | 0,1254 | 0,5015 |
| Cartons moyens des matchs de l’arbitre | 1,052 | 0,955–1,158 | 0,3034 | 0,9102 |
| Pénalités moyennes de l’équipe | 1,006 | 0,972–1,042 | 0,7292 | 1 |
| Pénalités moyennes de l’adversaire | 1,004 | 0,971–1,037 | 0,8139 | 1 |

La déviance moyenne de validation passe de 0,9057 pour le domicile seul à 0,9278 en ajoutant les trois variables des équipes, puis à 0,9227 avec les deux variables arbitrales. Plus bas est préférable. Le gain complet sur le domicile vaut −0,0170 [−0,0628 à +0,0277] par 10 000 tirages de matchs avec prédictions fixes.

Les erreurs-types regroupent les deux équipes par match avec correction de petit échantillon et approximation de Student à 94 degrés de liberté. Les intervalles sont individuels et la correction de Holm porte sur les six tests. Seuls douze arbitres sont observés. La dépendance entre rencontres d’un même arbitre ou club et les affectations non aléatoires limitent l’interprétation. Les variables de joueur ou de cours de match ne sont pas incluses dans cette prévision d’avant-match.

[Coefficients](../../server/chronologies/penalites_coefficients.csv) · [Validation](../../server/chronologies/penalites_validation.csv) · [Extraction](../../server/chronologies/discipline.py) · [Modèle](../../server/chronologies/penalites.py) · [Tests](../../server/chronologies/test_discipline.py)

## Reproduction

```sh
cd server/chronologies
python3 -B discipline.py dossier_XML resultats
python3 -B penalites.py resultats
python3 -B -m unittest discover
```

Le fichier généré discipline_actions.csv.gz se joint au chapitre 49 par match et action_id. Pour combiner les trois extensions dans le générateur, reprendre le préparateur du chapitre 50.

```python
import discipline
index = {fx:(pre,indiv) for _,fx,_,_,pre,indiv in discipline.historique(discipline.rencontres(xml))}
observations = lignes(xml, discipline.preparateur(index, preparer))
```

Les 59 variables candidates des chapitres 49 à 51 restent facultatives. Les résultats d’un match complet figurant en fin de ligne du fichier équipe-match servent exclusivement au contrôle et aux cibles.

Suite — [Dynamique spatiale entre rucks](52_DYNAMIQUE_SPATIALE.md).
