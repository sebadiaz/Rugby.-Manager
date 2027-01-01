# 49 — Enrichir les observations avant de réestimer les modèles

Le nouvel extracteur ajoute 18 variables quantitatives aux 267 954 événements distincts des 242 matchs. Une même course peut renseigner plusieurs des 14 cibles du [chapitre 24](24_VARIABLES_LATENTES.md). Les effectifs de ces cibles restent identiques. Les modèles publiés et la simulation gardent leurs réglages.

## Dictionnaire des variables

| Nom | Mesure disponible au moment de l’observation | Couverture 2018–19 |
|---|---|---:|
| jours_depuis_match | Jours depuis la dernière apparition observée | 98,1 % |
| matchs_28j | Apparitions dans les 28 jours précédents | 100 % |
| minutes_28j | Minutes enregistrées pendant ces rencontres | 100 % |
| matchs_club | Apparitions antérieures dans le club actuel | 100 % |
| matchs_poste | Apparitions antérieures au poste déclaré, tous clubs | 100 % |
| courses_300s | Courses du joueur dans les cinq dernières minutes | 100 % |
| passes_300s | Passes du joueur sur cette période | 100 % |
| plaquages_300s | Plaquages du joueur, code 2 | 100 % |
| pieds_300s | Coups de pied du joueur, code 4 | 100 % |
| depuis_geste_s | Secondes depuis son dernier geste parmi ces quatre types | 92,8 % |
| acteurs_90s | Joueurs distincts ayant couru, passé ou botté pour ce camp en 90 s | 100 % |
| passes_equipe_90s | Passes identifiées de ce camp en 90 s | 100 % |
| courses_equipe_90s | Courses identifiées de ce camp en 90 s | 100 % |
| part_acteur_90s | Fraction des courses, passes et pieds du camp attribués au joueur en 90 s | 82,4 % |
| rucks_90s | Rucks gagnés de ce camp, résultat 401, en 90 s | 100 % |
| depuis_ruck_s | Secondes depuis le dernier ruck gagné du camp | 97,4 % |
| intervalle_rucks_s | Secondes entre les deux derniers rucks gagnés du camp | 94,8 % |
| largeur_rucks_m | Déplacement latéral absolu entre ces deux rucks, en mètres | 94,8 % |

## Limites de mesure

- Les apparitions nécessitent des minutes positives à une date strictement antérieure. Le calendrier du corpus est partiel. Un zéro signifie aucune apparition enregistrée dans la fenêtre. La charge réelle, les blessures et le repos restent inconnus. Les cumuls commencent au premier match du corpus.
- Dans le match, seuls les événements déjà lus et strictement antérieurs au chronomètre sont utilisés. La borne ancienne de chaque fenêtre est incluse. On repart de zéro à chaque période. Les temps utilisent le chronomètre du match, arrêts compris selon la source. Une fréquence élevée ne mesure pas directement la fatigue.
- Deux rucks peuvent appartenir à deux possessions différentes. Leur intervalle ne mesure pas la durée d’un déblayage. Les horodatages ambigus donnent une valeur absente pour l’intervalle et la largeur. Les coordonnées latérales doivent rester entre 0 et 68.
- Pour une sortie du 9, la référence temporelle est le ruck. L’identité du premier joueur est donnée par le premier geste suivant selon la convention historique. Les variables décrivent ce joueur conditionnellement à son intervention. Pour prédire qui va intervenir, il faudrait reconstruire les alternatives.
- Les fenêtres de 90 et 300 secondes et les 28 jours sont des choix exploratoires. Les premières variables à tester pour une erreur de course sont le nombre de plaquages récents, le délai depuis le dernier geste et les minutes des 28 derniers jours. Pour le jeu du 9, tester la diversité des acteurs et la largeur entre rucks. Évaluer les groupes avant de détailler les coefficients et p-values corrigées.

## Reproduction

[Code](../../server/chronologies/contexte_enrichi.py) · [Couverture et quantiles](../../server/chronologies/contextes_couverture.csv) · [Exemples](../../server/chronologies/contextes_exemples.csv) · [Tests](../../server/chronologies/test_contexte_enrichi.py)

```sh
cd server/chronologies
python3 -B contexte_enrichi.py dossier_XML resultats
python3 -B -m unittest discover
```

Le fichier généré `contextes.csv.gz` contient une ligne par couple match et action. Les listes de cibles admissibles et de résultats positifs sont réservées à l’évaluation. Les colonnes temps_80 et x_50 reprennent les normalisations du chapitre 24. Le dépôt inclut les contrôles et un échantillon de vingt lignes.

```python
from pathlib import Path
from contexte_enrichi import calendrier, preparateur
from latentes import lignes

xml = Path('dossier_XML')
for nom, observation in lignes(xml, preparateur(calendrier(xml))):
    saison, match, joueur, club, contexte, resultat = observation
```

Les valeurs absentes restent vides dans le fichier. L’interface pour la régression ajoute un indicateur suffixé `_absent` à la place du champ manquant. Les entraînements futurs devront estimer les paramètres de standardisation sur leur seul ensemble d’apprentissage.

[Suite — Expérience, gabarit et habitudes entre partenaires](50_PARTENAIRES.md)
