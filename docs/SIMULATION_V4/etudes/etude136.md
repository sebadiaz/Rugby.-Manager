# Rugby Manager • 1.36 • Combien de temps le 9 peut-il attendre ?

Sur 2 682 passes ouvertes au départ, **333 se ferment après 200 ms** de montée défensive. À 500 ms, six couloirs se sont déjà rouverts après avoir été fermés. Une échéance unique ne suffit donc pas à décrire toutes les scènes.

## Mesure directe de l’évaluateur

Le [banc Node](../../../server/etudes/tempo/fenetre.js) appelle réellement [evaluerPasse et vitesseMs](../../../engine/ai/projection.js). Le 9 et le receveur restent fixes. La passe latérale mesure 5, 10, 15 ou 20 m. Un seul défenseur avance perpendiculairement à la passe à 4, 6 ou 8 m/s (notes 20, 60 et 100). Sa projection sur le segment est au quart, au milieu ou aux trois quarts. Son écart initial va de 2 à 12 m par pas de 0,125 m. Les 2 916 positions ont le même poids.

Le cinquième argument de l’évaluateur est vide afin d’isoler le filtre du couloir de la poursuite du receveur. Une passe ouverte signifie que cette évaluation renvoie une option. Ni le déclenchement du geste ni sa réussite ne sont simulés. Le délai regroupe réflexion et préparation avant lâcher, sans supposer de durée mesurée chez un joueur.

| Délai | Fermées au lâcher parmi les 2 682 initialement ouvertes | Part |
|---|---:|---:|
| 100 ms | 159 | 5,93 % |
| 200 ms | 333 | 12,42 % |
| 300 ms | 504 | 18,79 % |
| 400 ms | 678 | 25,28 % |
| 500 ms | 849 | 31,66 % |

À 200 ms, les pertes atteignent 72/894 à 4 m/s, 111/894 à 6 m/s et 150/894 à 8 m/s. Le délai acceptable dépend donc de la scène. Les fréquences dépendent du choix de la grille et ne prédisent pas des taux en compétition.

## Exemple à rejouer

Pour une passe de 10 m, le seuil du moteur vaut 1,2 + 0,12 × 10 = 2,4 m. Avec un écart initial de 3,75 m et une montée à 8 m/s, le défenseur entre dans le couloir après (3,75 − 2,4) / 8 = 0,16875 s. Le test accepte la passe à 100 ms et la refuse à 200 ms. Le dernier instant sûr doit précéder le seuil puisque le filtre inclut l’égalité.

À 500 ms, 855 options ont été fermées au moins une fois sur les six instants observés. Six sont de nouveau ouvertes car le défenseur a traversé la zone. La poursuite rectiligne est ici une hypothèse. Il faudrait vérifier si le défenseur ralentit ou change de direction dans le match.

[Étude 137 et reproduction](etude137.md) · [Données](../../../server/etudes/tempo/fenetre.csv)
