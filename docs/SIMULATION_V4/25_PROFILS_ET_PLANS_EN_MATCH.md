# Tester les joueurs et les plans qui évoluent en match

Un test de ruck avec trente joueurs neutres ne couvre pas le même ruck
avec un 9 qui prend des risques, un soutien qui n'entend pas l'appel et
une consigne de sortie qui vient de changer. On teste **ce que le joueur
perçoit et choisit**, **le geste réellement tenté**, **l’issue physique et
l’arbitrage**, puis **la réponse à l’événement suivant**. On ne tire pas la
faute ou le carton à partir d'une étiquette de personnalité.

## Les 22 cas supplémentaires exécutables

Trois graines, les deux sens, pas de match entier. Les profils de référence
sont gardés constants quand on veut isoler un trait ; les tirages contrôlés
séparent des branches et ne constituent pas des pourcentages de match.

| Cas | Facteur qu’on change | Ce qui est constaté |
| --- | --- | --- |
| `PROFILS-CONCENTRATION-RECEPTION` | Concentration 10/90 | Même passe et même tirage : réception ou faute de main. |
| `PROFILS-MAINS-DIRECTION-DU-LACHER` | Mains 20/95, échec posé | Le moteur distingue le ballon perdu vers l’avant et celui qui reste en jeu. |
| `PROFILS-AGILITE-TEMOIN-RECEPTION` | Agilité 15/95 à mains et concentration fixes | Cette fixture ne départage pas les deux : pas de couplage direct mesuré sur la réception ici. À réviser si une future mécanique de réception en mouvement utilise effectivement les appuis. |
| `PROFILS-AGILITE-DUEL`, `PROFILS-EQUILIBRE-DUEL` | Un attribut par comparaison | Même vitesse et même plaqueur : contact réussi ou manqué. Ni réussite, ni faute déduite d'un seul trait. |
| `PROFILS-ALTRUISME-PORTEUR` | Altruisme 10/90, égoïsme fixe | Dans ce cas, les deux finissent par servir le 13, mais à **0,9 s** ou à **0,1 s** : le caractère change le moment du geste, pas une règle de poste. |
| `PROFILS-PIED-PORTEE-TOUCHE` | Jeu au pied 25/95 | Deux touches directes trouvées depuis les 22 ; le terrain gagné diffère. |
| `PROFILS-PIED-5022-PORTEE` | Jeu au pied 25/95 près de la médiane | Même demande ; le ballon court rend le lancer, le plus long réalise le 50:22 dans le témoin. |
| `PROFILS-PIED-TOUCHE-MANQUEE` | Seule la position de l’arrière adverse change | Même trajectoire : 50:22 sans couverture ; ballon repris par l’arrière quand il couvre. Ce n’est pas encore une frappe mal exécutée depuis les 22. |
| `PROFILS-TALONNEUR-LANCER` | Compétence en touche 25/95 | Même alignement et même tirage : lancer pas droit ou capture. |
| `PROFILS-DISCIPLINE-RUCK` | Discipline moyenne du pack 20/90 | L’arbitre du moteur siffle ou laisse jouer au même tirage. Cela ne démontre ni l'identité de l'auteur ni une sanction de plaquage. |
| `PROFILS-COMMUNICATION-VOIX`, `PROFILS-CONCENTRATION-ECOUTE` | Voix ou concentration, séparément | Même appel à 13 m : livré ou non. On ne prétend pas que l’appel change ensuite le choix du joueur. |
| `PROFILS-JAUNE-EFFECTIF`, `PROFILS-JAUNE-PERSISTE-A-LA-REPRISE` | Carton réel, puis témoin proche du retour | Exclusion effective et conservée au redémarrage si le délai court toujours. |
| `PROFILS-JAUNE-RETOUR-BALLON-VIVANT` | Délai écoulé pendant `PORTE` | **Rouge** : le joueur redevient éligible sans attendre l’occasion réglementaire de retour. |
| `ADAPTATION-ATTAQUE-GOAP` | Manager : conserver → occuper à 10:20 | **Rouge** : consigne stockée mais geste inchangé. Avec la même consigne chargée dans le pilote témoin, le porteur botte. |
| `ADAPTATION-LARGEUR-GOAP` | Manager : consigne aux ailiers plus large | **Rouge** : le réglage de l’équipe change mais l’ailier lit encore son ancien plan. |
| `ADAPTATION-MELEE-POUSSEE` | Sortir vite / dominer | Au lâcher, le différentiel et le déplacement du pack changent réellement. |
| `ADAPTATION-RUCK-TEMPO` | Profil de durée modifié juste avant le ruck | Le moteur utilise le nouveau profil sur le ruck suivant. Cela ne valide pas le choix des relais. |
| `ADAPTATION-TOUCHE-LANCEUR` | Changement du lanceur en match | Au prochain arrêt, le nouveau lanceur est choisi et le camp adverse ne change pas. |
| `ADAPTATION-BUT-DESIGNATION` | Changement du buteur en match | Le nouveau buteur prend la prochaine tentative ; réussite non testée ici. |

```sh
node server/v4/banc-scenes.js --phase PROFILS --trace
node server/v4/banc-scenes.js --phase ADAPTATION --trace
node server/v4/banc-scenes.js ADAPTATION-ATTAQUE-GOAP PROFILS-PIED-TOUCHE-MANQUEE --graines 3 --trace
```

## Une bibliothèque de plans, pas une séquence imposée aux 30 agents

Chaque stratégie doit être définie par **ses conditions d'emploi**, **ce
que chaque joueur peut percevoir**, **les choix autorisés**, **l'appel
éventuel**, **les sorties de secours** et **la mesure à relever**. Une
option préparée ne dit ni où tous les joueurs doivent courir ni quel
joueur gagne le ballon. Les noms ci-dessous désignent des familles à
couvrir : ce n'est pas une liste de stratégies toutes déjà implémentées.

| Phase | Répertoire à couvrir | Témoin qui doit faire changer/abandonner le plan |
| --- | --- | --- |
| Coup d’envoi et renvoi | Haut contesté côté gauche/droit, long axial, long couloir, réception directe, renvoi sous pression | Couverture permutée, chasseur indisponible, réceptionneur avance ou laisse tomber. |
| Sortie de camp | Touche directe admissible, dégagement dans l’herbe, occupation derrière la ligne, passe au 10, deux portages pour se dégager, 50:22 | Mauvais placement de pied dans la fixture, pression qui coupe la frappe, arrière qui recueille le ballon avant la touche. |
| Ruck d'attaque | Ras du 9, avant lancé, passe au 10, petit côté, inversion ouvert/fermé, jeu au pied, conservation en attendant les soutiens | Garde se déplace, soutien ne répond pas, 8 révise, ballon non accessible ou perdu ; invalider les appels de la phase. |
| Combat au sol et défense proche | Gratter, contre-ruck, rester pilier intérieur, tenir le petit côté, se replier, chasser au deuxième rideau | Joueur au sol ou en jeu, soutien adverse rapide/lent, avance du paquet, coéquipier qui délaisse une zone. |
| Mêlée | Sortir vite, stabiliser, pousser, départ du 8, 8 passe court, 9 le long du petit côté, sortie vers le 10 | Pack dominé, ballon volé, 8 annule tard, mêlée tournée/reformée, demi indisponible, carton en première ligne. |
| Touche | Rapide, alignement réduit ou complet, devant/milieu/fond, ballon descendu au 9, maul, démarquage près/large | Même plan avec un autre talonneur, appuis désynchronisés, sauteur absent, adverse conteste uniquement au fond, échec du maul. |
| Maul | Poursuivre la poussée, fixer et libérer, changer de porteur au sein du maul, sortir avant le second arrêt | Pack moins puissant/fatigué, ballon perdu, arbitrage « use it », liaison illégale ; le mouvement ne justifie pas une infraction. |
| Attaque en mouvement | Fixer-donner, croisée, sautée, leurre, intercalé du 15, offload, retour intérieur, changement d’aile | Montée directe, défense glissée, joueur imprévu dans le couloir, manque de simultanéité, receveur perd ses appuis. |
| Jeu au pied offensif | Chandelle, pied à suivre, passe au pied, rasant côté fermé, occupation, drop | Geste non maîtrisé, personne derrière pour chasser, botteur sous pression, soutien pas prêt, réception sûre/contestée. |
| Défense en mouvement | Montée forte, glissée, protection au ras, contribution au plaquage, renfort et remplacement de l’arrière | Miroir gauche/droite, retard d’un défenseur, carton, turnover court ou long, leurre ignoré. |
| Pénalité et fin de période | Jeu rapide, points, coin, mêlée, conserver l’ultime action, sortir volontairement si on mène, revenir à l’avantage | Temps, score, position, précision du buteur, faute répétée, sirène en plein lancement et phases à jouer jusqu’au bout. |
| Discipline et infériorité | Continuer à quatorze, reconstituer la première ligne, défendre plus compact, changer de chasseur, retour autorisé ou remplacement selon règlement | Jaune encore en cours ou écoulé en jeu, second jaune, rouge distinct d'une blessure, éligibilité à un remplacement selon compétition. |

### Comment agrandir sans multiplier les cas identiques

1. **Comparaisons à un facteur** : même scène, deux niveaux du même trait,
   même hasard ; rejouer les deux côtés. Pour l’apprentissage des gestes,
   comparer à la fois demande et réussite, sans donner un rôle aux joueurs
   à partir de leur numéro seul.
2. **Interactions ciblées** : mains × concentration × pression ;
   jeu au pied × distance de ligne × couverture ; décision × fatigue ×
   discipline ; temps restant × score × qualité du ballon. Tirer quelques
   niveaux contrastés, puis ajouter les intersections qui révèlent un
   défaut. Tester que deux traits différents ne sont pas confondus.
3. **Changement à trois dates** : avant la décision, après l’appel mais
   avant le geste, puis une fois le ballon parti. Aucun changement ne doit
   réécrire un geste déjà exécuté. Une consigne manager n’efface ni mémoire,
   ni fatigue, ni possession, ni trajectoire en cours ; l’équipe adverse
   ne reçoit pas le nouveau plan. Le 10 choisit le plan, le 8 peut proposer
   une révision tardive, le 9 tranche avant la sortie. À la chandelle,
   ne pas confondre annonce et joueur replacé pour la chasse.
4. **De l’isolé au match** : après un correctif moteur, tests isolés,
   séquences de deux ou trois phases, puis **au moins dix matchs entiers**
   appariés conformément au dépôt. Mesurer par joueur et par contexte,
   et séparer profils/stimuli synthétiques des matchs de référence réels.
   Un vert ne certifie pas une fréquence réaliste d'en-avants ou de cartons.

## Trois priorités et les capacités manquantes

**1. Consignes périmées côté GOAP.** À 10:20, le moteur accepte et journalise
le nouveau plan (prix 6), mais le porteur lit 85 et passe dans les six
passages. Le témoin à perception corrigée botte. Tester la prochaine
révision réellement lue par les seuls agents concernés, sans reconstruire
le pilote. Puis jouer le même changement défensif sous pression réelle :
les tests actuels ne valident pas encore la relecture d'un plan défensif.

**2. Éligibilité après un carton.** Le jaune existe, mais l'expiration seule
rend le joueur éligible dans le moteur, même ballon vivant. Le retour après
autorisation n'est donc pas démontré. Ajouter attente du prochain moment
autorisé, persistance au changement de période, remplacement d'une
première ligne, second avertissement, rouge permanent et configuration de
remplacement quand le règlement applicable le permet. L'état du joueur
expulsé et le droit éventuel de remplacer son équipe doivent rester distincts.
Sources : [World Rugby, retour après jaune](https://passport.world.rugby/officiating/sideline-officials/law-and-application/sin-bins-yellow-card/)
et [loi 9, jeu déloyal](https://passport.world.rugby/fr/les-regles-du-jeu/regles-du-jeu-par-numero/9-jeu-deloyal/).

**3. Plaquage dangereux, rouge et frappe mal exécutée : non couverts de bout
en bout.** Le moteur distingue le plaquage réussi/manqué et des sanctions
sur regroupements, pas une chaîne complète incident dangereux → gravité →
carton rouge. Ne pas réutiliser le code « blessure » ni transformer une
agressivité élevée en carton automatique. Construire des états d'incident
synthétiques : aucun délit, sanction sans carton, jaune, rouge,
qualification différente selon règlement ; puis tester la reprise et
l'effet sur l'effectif. Le contexte arbitral doit rester séparé de la
probabilité qu'un joueur commette une erreur. Voir [World Rugby, cadre
d'arbitrage du contact à la tête, novembre 2026](https://passport.world.rugby/media/smiecbbo/2611en-head-contact-process-effective-1st-nov-2026.pdf).
Côté pied, le 50:22 défendu ne prouve pas une frappe directe ratée depuis
ses 22 : garder ce cas distinct pour la future modélisation de précision
sous fatigue et pression.
