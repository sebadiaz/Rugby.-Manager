# 47 — Qu’apportent les autres gestes à la prévision d’un joueur ?

**Pour prévoir une passe après contact, commencer par l’historique des passes après contact.** Sur 131 joueurs suivis en 2017–18 et 2018–19, prévoir séparément chaque indicateur réduit l’erreur quadratique moyenne de 10,25 % par rapport à la moyenne du groupe. Les huit autres gestes ajoutent peu d’information exploitable dans les modèles testés.

## 1. De l’action au profil

Le corpus comprend 242 matchs anglais. Un joueur peut changer de poste entre matchs. Pour une occasion i du geste g, la régression logistique estime une probabilité de référence p. Le vecteur X décrit le poste, le club, l’adversaire, le domicile, la période, le temps, la position longitudinale, la bande de terrain et la proximité de la touche. Le type du geste intervient pour certaines issues de course ou de plaquage. Chaque geste a son propre dénominateur, précisé au [chapitre 24](24_VARIABLES_LATENTES.md).

    p = 1 / (1 + exp(−Xβ))
    Score individuel Z = Σ(y − p) / √Σ[p(1 − p)]

Le résultat y vaut 1 si l’action étudiée apparaît, 0 sinon. À titre d’illustration, sur 100 courses avec p constant à 10 %, 16 passes après contact donnent Z = (16 − 10) / 3 = 2. Un score positif signifie que le geste a été observé plus souvent que prévu. Pour une erreur, une valeur positive est donc défavorable. Le score dépend du volume d’occasions.

Deux usages des mêmes observations coexistent.

- **Fiche de joueur.** Pour un joueur, un poste et une saison, le [chapitre 46](46_FICHES.md) ajoute au logit un décalage individuel gaussien. La moyenne estimée reste proche de la référence lorsque les observations sont rares. Pour les trois actions exclusives du 9 après ruck, le modèle utilise les comptages et une loi de Dirichlet. Par exemple, pour Faf de Klerk en 2018–19, (604 + 30 × 0,8821) / (710 + 30) donne 85,20 % de passes. La référence vient des autres 9. L’intervalle à 95 % est [82,55 % à 87,66 %].
- **Analyse multivariée.** Pour chaque PLID et saison, agréger les occasions des postes admissibles après correction du contexte. Le profil contient neuf scores Z. Les choix propres au 9 et les catégories de coups de pied excluraient beaucoup de joueurs. Les gestes ne sont pas indépendants puisque plusieurs décrivent la même course.

## 2. Quelles relations se retrouvent un an plus tard ?

![Corrélations entre les gestes d’une saison à la suivante](../../server/chronologies/multivariee.svg)

La diagonale compare le même geste entre les saisons. Les autres cases comparent deux gestes différents. Le plus fort lien croisé en valeur absolue relie le pick and go en première saison à la passe après contact en seconde (ρ = 0,231). Après comparaison au maximum des 72 liens croisés sur 5 000 permutations à poste fixé, p = 0,453. Aucun lien croisé ne franchit le seuil simultané de 5 %. Les corrélations ne mesurent pas la causalité.

Dans l’[analyse en composantes principales](45_PROFILS_CROISES.md), les trois premiers axes expliquent 45,0 % de la variance de première saison. Le troisième, surtout associé au gain de ligne, au soutien et à la passe après contact, est le plus stable des trois (ρ = 0,445). La variance décrite et la capacité à prévoir sont deux critères distincts.

## 3. Comparaison prédictive

Pour 131 joueurs avec au moins 20 occasions par geste et par saison, chaque ligne du tableau prédit les neuf scores de deuxième saison. Plus l’erreur est faible, meilleure est la prévision. Les gains sont relatifs à la référence indiquée.

| Modèle | Erreur moyenne standardisée | Référence | Réduction d’erreur et intervalle à 95 % |
|---|---:|---|---:|
| Moyenne des joueurs d’apprentissage | 1,0429 | — | — |
| Chaque geste prédit par son propre historique | 0,9360 | Moyenne | +10,25 % [6,62 à 13,72] |
| Trois composantes principales | 1,0227 | Geste seul | −9,26 % [−12,29 à −6,34] |
| Neuf gestes, faible pénalisation des autres (0,1) | 0,9792 | Geste seul | −4,61 % [−7,88 à −1,47] |
| Neuf gestes, pénalisation moyenne (1) | 0,9414 | Geste seul | −0,58 % [−2,18 à +1,02] |
| Neuf gestes, forte pénalisation (10) | 0,9344 | Geste seul | +0,18 % [−0,10 à +0,46] |

Le dernier modèle limite fortement l’influence des huit autres gestes. Son avantage reste compatible avec zéro. Le modèle comprimé en trois axes perd de l’information utile à la prévision de certaines actions.

### Quel historique individuel est utile ?

| Geste | Réduction d’erreur par rapport à la moyenne | Intervalle à 95 % |
|---|---:|---:|
| Pick and go | 25,02 % | 4,91 à 38,59 |
| Passe après contact | 22,78 % | 9,56 à 34,43 |
| Ligne d’avantage dépassée | 19,25 % | 5,27 à 31,76 |
| Course de soutien | 12,82 % | 0,30 à 24,09 |
| Couverture | 6,64 % | −2,23 à 13,72 |
| Assistance au plaquage | 3,84 % | −4,76 à 11,01 |
| Erreur en course | 0,71 % | −4,91 à 6,33 |
| Passe incomplète | 0,61 % | −5,56 à 6,33 |
| Plaquage dominant | 0,33 % | −3,89 à 4,28 |

Les intervalles par geste ne sont pas corrigés pour les comparaisons multiples. Une réduction de 25 % de l’erreur sur un score saisonnier ne correspond pas à une hausse de 25 points de probabilité de l’action suivante. Les gains plus faibles du [chapitre 25](25_FACTEURS_ET_BAYES.md) concernaient les événements individuels.

## 4. Protocole, robustesse et limites

- Cinq groupes de joueurs tirés aléatoirement, vingt répétitions. Pour chaque découpage, apprendre sur quatre groupes la relation entre les deux saisons et prédire le dernier à partir de ses données 2017–18. Recalculer moyennes, écarts-types et composantes principales sur les seuls groupes d’apprentissage. Chaque joueur et chaque indicateur pèsent autant. Les modèles logistiques de contexte du chapitre 25 sont fixés en amont sur toute la première saison.
- La régression multivariée estime neuf équations linéaires. Pour la cible j, minimiser la moyenne des erreurs au carré plus λ fois la somme des carrés des huit coefficients hors diagonale. Le coefficient du geste j reste libre. Le modèle à trois axes ajuste les neuf cibles sur les trois premières composantes apprises dans chaque découpage.
- Les intervalles percentiles proviennent de 10 000 rééchantillonnages appariés de joueurs sur les pertes moyennes, à prévisions fixées. Les joueurs d’un même club peuvent partager des influences. Les intervalles n’intègrent ni le réajustement complet ni la sélection des modèles.
- Avec 10 occasions minimum (210 joueurs), le gain du geste seul sur la moyenne est de 6,98 %. Avec 30 (84 joueurs), il atteint 10,67 %. À ce dernier seuil, la forte pénalisation apporte +0,43 % [0,04 à 0,82] en plus. Cette petite amélioration mérite une réplication, les cohortes changent avec le seuil.
- Le modèle apprend des données 2018–19 des autres joueurs. Il évalue le transfert à des joueurs écartés de cet ajustement. Une prévision prospective complète demande une troisième saison indépendante. Les données ne mesurent ni les choix refusés ni les consignes.

## 5. Conséquence pour Rugby Manager

Conserver des tendances continues par geste avec leur incertitude. Pour un porteur, estimer séparément la disponibilité d’un soutien, la propension à tenter une passe et la réussite technique. Les données actuelles ne permettent pas cette décomposition complète. Éviter de déduire une personnalité générale à partir du seul taux de passes après contact. Le moteur reste inchangé.

[Résultats détaillés](../../server/chronologies/multivariee.csv) · [Corrélations](../../server/chronologies/croises_liens.csv) · [Calcul](../../server/chronologies/multivariee.py) · [Tests](../../server/chronologies/test_multivariee.py)

```sh
cd server/chronologies
OPENBLAS_NUM_THREADS=1 python3 multivariee.py dossier_XML initiative_joueurs.csv resultats
python3 carte_multivariee.py croises_liens.csv > resultats/multivariee.svg
python3 -B -m unittest discover
```

[Suite — PLS2, Ridge et p-values](48_PLS.md)
