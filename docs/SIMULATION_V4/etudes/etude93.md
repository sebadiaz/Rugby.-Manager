# Rugby Manager • 0.93 — Quand interrompre une passe ?

Le prototype distingue la détection de la traction, la décision d’abandonner la passe et le délai nécessaire pour remettre le ballon à l’abri. Il teste une seule alerte pendant les 80 ms de préparation. Une fois l’exécution lancée, le geste continue.

## Comparaison sur les mêmes situations

Dans ce scénario, le joueur détecte la traction avec 30 ms de retard. Le retour en protection dure 40 ms avec une résistance réduite à 40 % de la prise complète, contre 60 % pendant le geste. Chaque colonne de résultat est rapportée à tous les duels, y compris ceux sans créneau de passe.

| Décision | Gardé | Sorti dans le créneau | Arraché |
|---|---:|---:|---:|
| 0. Continuer | 51,42 % | 27,61 % | 20,97 % |
| 1. Annuler à chaque alerte admissible | 53,44 % | 25,75 % | 20,81 % |
| 2. Annuler si le retour paraît sauver le ballon | 52,04 % | 27,40 % | 20,56 % |
| 3. Même choix avec résistance surestimée de 20 points | 52,06 % | 27,17 % | 20,77 % |

Par rapport à la poursuite, l’annulation réflexe sauve 0,507 % des duels et cause 0,345 % de pertes nouvelles. Le solde est de 0,162 point. La règle sélective sauve 0,409 % des duels et abandonne des sorties qui étaient possibles dans 0,213 % des cas. En surestimant sa résistance, elle provoque 0,202 % de pertes supplémentaires par rapport à la poursuite, sans sauver davantage de ballons.

Une perte pendant le retour ne signifie pas que l’annulation l’a causée. Sur 1 000 duels, environ 34 pertes se produisent pendant le retour réflexe, mais seules 3 à 4 étaient évitables en poursuivant le geste. Cette comparaison utilise les deux résultats simulés pour chaque scène.

## Sensibilité au délai de retour

| Retour | Continuer | Réflexe | Sélectif | Sélectif surestimé |
|---|---:|---:|---:|---:|
| 20 ms | 20,97 % | 19,48 % | 19,68 % | 19,62 % |
| 40 ms | 20,97 % | 20,81 % | 20,56 % | 20,77 % |
| 80 ms | 20,97 % | 21,97 % | 20,97 % | 21,04 % |

Le tableau mesure les arrachages. À 80 ms, le profil sélectif renonce à annuler sur toute cette sous-grille. À 20 ms, la surestimation peut compenser une erreur de prévision de durée. Ces résultats ne permettent pas de classer les personnalités.

## Mécanisme

Le mode 2 de 0.92 fournit la référence. Le porteur vise le premier créneau avec 80 ms d’anticipation. Une alerte reçue avant le début de la préparation n’est pas retraitée. L’expérience isole l’interruption en cours de geste du report préalable étudié en 0.92. À la détection, la traction doit encore être active et le ballon encore maîtrisé.

La charge est la somme des excès de traction sur la résistance, en points de jeu multipliés par les millisecondes. La règle sélective prévoit une traction totale de 120 ms. Elle annule uniquement si elle anticipe un arrachage en continuant et une conservation en revenant en protection. L’annulation est définitive et la résistance normale revient après le délai testé. Le modèle suppose connus la force de traction, le seuil de perte et le début de la traction. Le profil 3 ne surestime que sa résistance pendant le retour, sans modifier la résistance physique.

Les 405 combinaisons avec traction de 0.92 sont équipondérées et réutilisent chacune les mêmes 19 035 situations à deux appuis. Trois latences (0, 30, 60 ms), trois délais de retour (20, 40, 80 ms), trois résistances (40, 60, 80 %) et quatre stratégies sont comparés. Les 58 320 lignes comprennent les témoins sans traction. Les fréquences dépendent des hypothèses et du choix de la grille. Une sortie ne garantit pas la réception. Le modèle ne simule ni chute du ballon ni sanction.

## Reproduction

Compiler avec `g++ -std=c++17 -Wall -Wextra -O3 test93.cpp -o test93`. Exécuter `./test93 > essais93.csv` puis `python3 bilan93.py` avec pandas. Les contrôles portent sur les bornes temporelles, les témoins et la concordance avec les sorties et arrachages de 0.92. Le regroupement par instant de sortie conserve le poids des 19 035 situations. Dans bilan93.csv, sauve, sacrifie et nouvelle_perte comparent chaque décision à la poursuite. Les pertes nouvelles sont incluses dans les sorties sacrifiées. Les colonnes de diagnostic ne doivent pas être additionnées.
