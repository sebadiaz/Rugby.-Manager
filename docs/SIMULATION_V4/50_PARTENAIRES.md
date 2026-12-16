# 50 — Expérience, gabarit et habitudes entre partenaires

Le modèle peut désormais consulter 17 variables supplémentaires avant le coup d’envoi. La [table des feuilles de match](../../server/chronologies/partenaires.csv.gz) contient 11 132 inscriptions sur 242 rencontres, banc compris. Les 267 954 événements du chapitre 49 trouvent chacun une seule ligne par match, PLID et club. Les inscriptions incluent des remplaçants sans temps de jeu. Le [bilan](../../server/chronologies/partenaires_bilan.csv) décrit les inscriptions, et non les actions.

## Exemple réel

Avant la rencontre 119196 du 13 avril 2019, le 9 de Sale, Faf de Klerk, comptait dans le corpus 32 apparitions et 2 296 minutes. Voici l’historique avec deux titulaires annoncés ce jour-là.

| Partenaire | Départs ensemble | Passes probables du 9 vers lui | Passes probables de lui vers le 9 |
|---|---:|---:|---:|
| Josh Strauss, 8 | 21 | 36 | 12 |
| Alan MacGinty, 10 | 14 | 187 | 3 |

Le nom d’Alan MacGinty reprend celui du flux. Les passes sont attribuées aux personnes, quels que soient leurs anciens postes. Le rôle du 10 dans la distribution explique potentiellement une grande partie de l’écart. Ces nombres ne suffisent pas à mesurer la confiance.

## Variables avant le match

| Noms | Définition |
|---|---|
| matchs_avant, minutes_avant | Apparitions avec minutes positives et minutes cumulées dans le corpus, tous clubs |
| titulaires_connus | Nombre des autres titulaires du jour avec lesquels le joueur a déjà débuté une rencontre |
| cotitularisations_moyennes | Moyenne des départs communs avec ces autres titulaires, partenaires inédits inclus |
| depart_avec_8, depart_avec_9, depart_avec_10 | Départs communs avec chacun des trois titulaires désignés par son maillot du jour |
| passes_vers_8, passes_vers_9, passes_vers_10 | Passes complètes probables vers chacun des trois joueurs |
| passes_du_8, passes_du_9, passes_du_10 | Passes complètes probables en sens inverse |
| age_annee | Âge atteint pendant l’année civile du match, à un an près à la date du match |
| selections_fev2017 | Nombre de sélections au 4 février 2017, figé |
| taille_cm, poids_kg | Gabarit publié à l’occasion de la tournée des Lions en juillet 2017 |

Les lignes sont calculées avant toute mise à jour des compteurs de la journée. Les titulaires du jour sont identifiés par les maillots 1 à 15. Une titularisation passée exige des minutes positives. Les partenaires sont indexés par PLID, y compris si le duo change de club. Le destinataire d’une passe complète est déduit de l’action immédiatement suivante dans la même phase, sous cinq secondes, selon le [chapitre 33](33_RESEAU.md). Ici, les deux périodes et les remplaçants sont inclus. Un joueur ne peut être son propre partenaire. La case reste alors vide. Un zéro indique aucune occurrence observée dans le corpus.

Ces mesures ignorent les compétitions absentes des XML et les saisons précédentes. Les minutes de carrière et le temps exact passé ensemble sur le terrain ne sont pas connus. Les trois titulaires restent ceux du coup d’envoi même en cas de remplacement. Pour modéliser les choix en cours de jeu, vérifier leur présence et leur disponibilité séparément.

## Sources et échantillons externes

- [Effectifs du Tournoi des Six Nations 2017](https://en.wikipedia.org/wiki/2017_Six_Nations_Championship_squads) pour l’année de naissance et les sélections au début du tournoi. Joindre sur nom complet et club normalisé, avec un PLID unique dans le catalogue. Le suffixe de désambiguïsation de Jack Clifford est supprimé. Parmi les 54 entrées retenues pour les clubs anglais, 48 satisfont ce contrôle. George Ford, Jonny May, Louis Picamoles, Michele Campagnaro, Greig Laidlaw et Owen Williams sont laissés de côté faute de correspondance stricte.
- [Feuille de tournée des Lions 2017 publiée par Rugby Republic](https://rugbyrp.wordpress.com/wp-content/uploads/2017/07/bil2017_3rd.pdf) pour les tailles et poids de 19 de ces 48 joueurs. Les deux sources divergent sur certains jours de naissance. Seule l’année est utilisée. Le gabarit reste celui de cette publication et peut différer des mesures du club.
- [Références par joueur](../../server/chronologies/references_2017.csv). Sélections et âge couvrent 27 518 événements (10,27 %), taille et poids 8 586 (3,20 %). L’échantillon sélectionne des internationaux. Réserver ces quatre champs à des études séparées. Exclure aussi leurs indicateurs d’absence du modèle principal pour éviter de lui révéler la sélection dans ces listes.

## Reproduction

[Extraction](../../server/chronologies/partenaires.py) · [Tests](../../server/chronologies/test_partenaires.py)

```sh
cd server/chronologies
python3 -B partenaires.py dossier_XML resultats
gzip -nc resultats/partenaires.csv > resultats/partenaires.csv.gz
python3 -B -m unittest discover
```

Pour explorer toutes les variables dans les observations du chapitre 49, le branchement est facultatif.

```python
from pathlib import Path
from contexte_enrichi import calendrier, preparateur
from latentes import lignes
from partenaires import ajouter, index_avant_match

xml = Path('dossier_XML')
preparer = ajouter(preparateur(calendrier(xml)), index_avant_match(xml))
observations = lignes(xml, preparer)
```

Les analyses précédentes et les décisions GOAP ne sont pas modifiées. Pour la prochaine comparaison, évaluer d’abord la valeur ajoutée des historiques de passes au-delà des départs communs, du poste et du volume d’activité.

[Suite — Sanctions, arbitrage et opposition](51_DISCIPLINE.md)
