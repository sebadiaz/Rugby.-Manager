# Mesurer le répertoire au pied

Une catégorie observée peut produire une mesure quantitative. Le type du coup de pied est nominal, le nombre de types est un entier et la probabilité que deux coups diffèrent est une proportion. La créativité reste une hypothèse latente.

## Dictionnaire des mesures

Sur les 242 rencontres des chapitres précédents, 10 286 pieds de jeu répondent au filtre du chapitre 24. Pour la géométrie, on conserve 9 938 actions avec des coordonnées dans le terrain de 100 × 68 m, une arrivée différente du départ et distincte de (0,0). Ce filtre conservateur peut exclure des gestes réels.

| Variable quantitative | Calcul | Médiane | Moitié centrale |
|---|---|---:|---:|
| Profondeur signée | x final moins x initial | 28 m | 19 à 40 m |
| Décalage latéral | valeur absolue de la variation de y | 9 m | 4 à 17 m |
| Distance au sol entre les deux points | hypoténuse des deux déplacements | 32,1 m | 22,7 à 44,0 m |
| Marge à la touche | distance du point final à la ligne latérale la plus proche | 9 m | 3 à 15 m |

Les coordonnées sont arrondies au mètre. Ces mesures décrivent les points codés. Elles ne renseignent ni la trajectoire aérienne, ni le gain net après retour, ni l'erreur par rapport à une cible annoncée.

## Trois mesures du choix

On conserve ici les 10 286 gestes, y compris si l'arrivée manque. La régression logistique multinomiale apprend les sept types sur 2017–18 avec poste, club, période, écart au score et position de départ. Le modèle ignore l'identité et la destination. Pour chaque joueur et saison, on calcule les mesures suivantes.

- **Diversité brute** entre 0 et 1. Probabilité que deux coups distincts tirés au hasard soient de types différents.
- **Diversité corrigée** entre −1 et 1. Diversité brute moins celle attendue si, pour chaque paire de situations, les choix étaient indépendants selon le modèle. Pour deux vecteurs de probabilités p et q, cette diversité attendue vaut 1 − p·q.
- **Surprise corrigée** en bits. Moyenne de −log₂ de la probabilité du geste observé, après soustraction de l'entropie prévue dans chaque situation. Elle mesure l'écart aux attentes du modèle, sans juger la réussite du geste.

| Corrélation des rangs entre saisons | 42 joueurs, ≥ 20 gestes par saison | 27 joueurs, ≥ 40 |
|---|---:|---:|
| Diversité brute | 0,61 [0,35 à 0,80] | 0,72 |
| Diversité corrigée | 0,04 [−0,28 à 0,38] | 0,13 |
| Surprise corrigée | 0,20 [−0,12 à 0,51] | 0,16 |

Intervalles à 95 % sur 5 000 rééchantillonnages de joueurs, modèle fixe. La première saison sert aussi à l'ajustement. Le poste et le club peuvent absorber une partie du style personnel. L'étude exploratoire ne justifie pas de convertir la diversité en trait permanent de créativité.

## Vérification de la géométrie

Sur 5 473 gestes en apprentissage et 4 465 en test, une régression linéaire ridge ajoute le type de pied et son interaction avec la zone aux contrôles précédents. On compare la prévision de contexte à celle qui ajoute le résidu moyen individuel de la première saison, réduit vers zéro par 20 observations neutres. Pour les quatre mesures, l'erreur quadratique moyenne de test augmente. Les corrélations des écarts entre saisons chez 41 joueurs avec au moins 20 gestes géolocalisés par saison restent incertaines. En simulation, conserver ces distributions comme références descriptives.

[Profils en mètres](../../server/chronologies/mesures_pied.csv) · [Bilan géométrique](../../server/chronologies/mesures_pied.json) · [Diversité](../../server/chronologies/diversite.json)

```sh
export OPENBLAS_NUM_THREADS=1
python3 server/chronologies/mesures_pied.py dossier_XML resultats
python3 server/chronologies/diversite.py dossier_XML > resultats/diversite.json
python3 server/chronologies/test_mesures_pied.py
```

Suite — [Difficulté du duel et effets individuels](30_DUELS.md)
