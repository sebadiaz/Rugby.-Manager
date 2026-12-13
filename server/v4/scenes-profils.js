'use strict';

const { jouer, PAS } = require('./trace-phase');
const { AgentContext } = require('../../engine/ai/agent-context');
const { voix } = require('../../engine/ai/personality');
const arr = (x) => +x.toFixed(3);
const event = (r, type) => r.evenements.find(e => e.type === type);
const id = (j) => j ? j.team + j.numero : null;

module.exports = ({ construire, formationTouche, jouerPorteur }) => {
  const cases = [];
  const ajouter = (id, titre, injecte, jouer, verifier, niveau = 'MOTEUR', dette = null, prerequis = null) =>
    cases.push({ id: 'PROFILS-' + id, niveau, titre, injecte, jouer, verifier, lot: 11, ...(dette ? {dette,prerequis}: {}) });
  function scene(a, g, joueurs, porteur = 9) {
    return construire({ id: 'PROFILS', phase: 'PORTE', porteur, ballon: joueurs['A' + porteur],
      joueurs, graineProfils: 3 }, a, g);
  }
  const obs = (m, id0) => m.events.filter(e => e.id > id0);
  const dernier = (m) => m.events.at(-1)?.id ?? 0;
  const résumé = (x) => ({ ...x, trace: undefined });
  function paire(gauche, droite) {
    return { issue: gauche.issue + ' / ' + droite.issue, gauche: résumé(gauche), droite: résumé(droite),
      trace: (gauche.trace || []).map(x => ({ ...x, variante: 'basse' })).concat((droite.trace || []).map(x => ({ ...x, variante: 'haute' }))) };
  }

  function mains(a, g, trait, v) {
    const { m, att, def } = scene(a, g, { A9: { dx: 0, y: 29 }, A12: { dx: -3, y: 47 } });
    const passeur = att(9), rec = att(12);
    passeur.passe = 60;
    Object.assign(rec.car, { receptionPasse: 60, concentration: 50, [trait]: v });
    const vs = trait === 'concentration' ? [0.9885, 0.1] : [0.99999, 0.70, 0.5, 0.5];
    m.rngPasseEnAvant = () => 0.99; // ni faute de libération, ni intercepteur à portée
    m.rng = () => vs.shift() ?? 0.5;
    const après = dernier(m);
    const accepté = m._tenterPasse(passeur, false, 12);
    return { issue: m.phase, accepté, a, def, porteur: id(m.porteur), destination: id(m.passeVisuelle?.cible),
      passes: m.stats[a].passes, enAvants: m.stats[a].knockOns, intro: m.melee?.equipeIntroduction, evenements: obs(m, après),
      recul: m.typeCoupDePiedJeu === 'BALLON_ECHAPPE' ? arr((rec.x - m.ballonVolX) * rec.sensAttaque) : null };
  }
  ajouter('CONCENTRATION-RECEPTION', 'Même passe et même tirage : le receveur distrait échappe la balle ; le concentré la réceptionne',
    'Passe au 12 imposée. Concentration 10/90 et tirage au voisinage du seuil ; caractéristiques techniques identiques.',
    (a, g) => paire(mains(a, g, 'concentration', 10), mains(a, g, 'concentration', 90)),
    ({ gauche:l, droite:r }) => [[l.accepté && event(l, 'PASSE_RATEE') && l.enAvants === 1 && l.intro === l.def && l.passes === 0,
      `faible concentration : ${l.issue}, en-avants ${l.enAvants}`],
    [r.accepté && r.passes === 1 && r.enAvants === 0 && r.destination === r.a + '12', `forte concentration : ${r.issue}, destination ${r.destination}`]]);
  ajouter('MAINS-DIRECTION-DU-LACHER', 'Même réception déjà manquée : le ballon lâché peut partir en avant ou rester jouable',
    'Échec de réception contrôlé, même tirage de direction. Seule la compétence de réception du 12 change (20/95).',
    (a, g) => paire(mains(a, g, 'receptionPasse', 20), mains(a, g, 'receptionPasse', 95)),
    ({ gauche:l, droite:r }) => [[l.enAvants === 1 && l.issue === 'MELEE' && l.intro === l.def && event(l, 'PASSE_RATEE'), 'lâcher avant sanctionné'],
      [r.enAvants === 0 && r.issue === 'COUP_DE_PIED_JEU' && r.recul > 0 && event(r, 'BALLON_ECHAPPE'),
        `lâcher arrière sans faute, recul ${r.recul} m`]]);
  ajouter('AGILITE-TEMOIN-RECEPTION', 'L’agilité seule ne se substitue ni à la concentration ni aux mains dans le moteur actuel',
    'Même réception manquée, même direction tirée, agilité 15/95 à compétence et concentration fixes.',
    (a, g) => paire(mains(a, g, 'agilite', 15), mains(a, g, 'agilite', 95)),
    ({ gauche:l, droite:r }) => [[l.accepté && r.accepté && !!(event(l, 'PASSE_RATEE') || event(l, 'BALLON_ECHAPPE'))
      && l.issue === r.issue && l.enAvants === r.enAvants && l.recul === r.recul,
      'témoin de l’absence de couplage direct, pas une interdiction de mieux le modéliser']]);

  function duel(a, g, champ, v) {
    const ctx = scene(a, g, { A9: { dx: 0, y: 35 }, D6: { dx: 1.4, y: 35 } });
    const { m, att, dfd, def } = ctx;
    Object.assign(att(9), { vitesse: 60, decision: 60 });
    Object.assign(att(9).car,{ agilite: 55, equilibre: 61, concentration: 50, [champ]: v });
    dfd(6).plaquage = 60;
    let n=0;
    m.rng = () => n++ === 0 ? 0.85 : 0.50;
    const après=dernier(m);
    m.tick(PAS);
    return { issue:m.phase, attaques:m.stats[def].tacklesAttempted, ratés:m.stats[def].missedTackles,
      réussis:m.stats[def].tacklesMade, evenements:obs(m,après) };
  }
  for(const [suffix,trait] of [['AGILITE','agilite'],['EQUILIBRE','equilibre']]){
    ajouter(suffix+'-DUEL', 'Même plaqueur et même vitesse : l’aptitude du porteur modifie l’issue du contact',
      'Deux profils de '+trait+' (15/95), même tirage à 0,85, même distance et même joueur qui défend.',
      (a,g)=>paire(duel(a,g,trait,15),duel(a,g,trait,95)),
      ({gauche:l,droite:r})=>[
        [l.attaques===1&&r.attaques===1,'un contact réellement tenté de chaque côté'],
        [l.réussis===1&&r.ratés===1&&event(r,'PLAQUAGE_MANQUE'),`profil faible : ${l.issue}, profil fort : ${r.issue}`],
      ]);
  }

  function caractère(a,g,v) {
    const joueurs={A12:{dx:0,y:35},A13:{dx:-3,y:42},D12:{dx:8,y:33},D13:{dx:8,y:37},D10:{dx:10,y:35}};
    const r=jouerPorteur(a,g,{id:'ALTRUISME',graineProfils:3,joueurs,duree:2,finGain:2,
      stats:({att})=>Object.assign(att(12).car,{egoisme:50,altruisme:v})});
    return {...r,choix:r.acteurs.A12.find(e=>e.type==='OPEN_PLAY_CHOSEN')};
  }
  ajouter('ALTRUISME-PORTEUR', 'Une même situation de décision peut basculer du portage à la passe selon le caractère',
    'Altruisme 10/90, égoïsme neutralisé, mêmes profils techniques et géométrie. Ni geste ni tirage forcés.',
    (a,g)=>paire(caractère(a,g,10),caractère(a,g,90)),
    ({gauche:l,droite:r})=>[
      [l.choix?.action==='RUN'&&l.arrive==='A13'&&l.executions[0]?.t>r.executions[0]?.t+0.4, `trait bas : d’abord ${l.choix?.action}, passe à ${l.executions[0]?.t} s contre ${r.executions[0]?.t} s`],
      [r.choix?.action==='PASS'&&r.choix.vers===13&&r.arrive==='A13'&&r.passes===1, `trait haut : ${r.choix?.action}, reçu par ${r.arrive}`],
    ],'GOAP');

  function botter(a,g,jeuPied,mode) {
    const dx = mode.startsWith('5022') ? -11 : -34;
    const joueurs={A9:{dx,y:5}};
    if (mode==='5022-couvert') joueurs.D15 = {dx:31.2,y:3};
    // Un dernier rideau explicitement éloigné ou proche du rebond attendu.
    for(let n=1;n<=15;n++) if(!joueurs['D'+n]) joueurs['D'+n]={dx:28,y:26+2*n};
    const ctx=scene(a,g,joueurs);
    const {m,att,s,def}=ctx,botteur=att(9);
    botteur.jeuPied=jeuPied;
    m.rng=()=>mode.startsWith('5022')?0.20:0.54;
    const départ=botteur.x;
    m._tenterCoupDePiedJeu(botteur,'TOUCHE');
    const chute=arr((m.cibleCoupDePiedX-départ)*s);
    const lat=arr((s>0?m.cibleCoupDePiedY:70-m.cibleCoupDePiedY));
    const r=jouer(ctx,10,()=>m.phase==='COUP_DE_PIED_JEU'?null:m.phase,
      ()=>({ bx:m.ballonVolX, by:m.ballonVolY, enVol:m.ballonEnVol }));
    return {...r,a,def,chute,lat,gain:arr((m.toucheLanceurX-départ)*s),possession:m.possession,
      compte:m.stats[a].cinquanteVingtDeux,porteur:id(m.porteur)};
  }
  ajouter('PIED-PORTEE-TOUCHE', 'Le niveau de jeu au pied change le gain réel d’un dégagement en touche depuis ses 22',
    'Même départ, même demande, même tirage ; jeu au pied 25/95.',
    (a,g)=>paire(botter(a,g,25,'direct'),botter(a,g,95,'direct')),
    ({gauche:l,droite:r})=>[[l.issue==='TOUCHE'&&r.issue==='TOUCHE'&&l.possession===l.def&&r.possession===r.def,'touche et lancer adverse dans les deux cas'],
      [r.gain-l.gain>4&&r.chute>l.chute,`gain faible ${l.gain} m, gain fort ${r.gain} m`]]);
  ajouter('PIED-5022-PORTEE', 'Même intention de trouver la touche : le botteur fort atteint une zone que l’autre ne peut viser',
    'Tentative au voisinage de la médiane, tirage contrôlé, même couverture ; seule la compétence au pied change.',
    (a,g)=>paire(botter(a,g,25,'5022'),botter(a,g,95,'5022')),
    ({gauche:l,droite:r})=>[[r.chute-l.chute>4&&r.chute>=39&&l.chute<39,`portées ${l.chute} / ${r.chute} m ; viser n’est pas gagner le lancer`],
      [!l.compte&&l.possession!==l.a && r.compte===1 && r.possession===r.a,'seul le coup long donne un 50:22 et conserve le lancer']]);

  ajouter('PIED-TOUCHE-MANQUEE', 'Même coup visant la touche : le ballon reste en jeu si le dernier rideau le récupère',
    'Même botteur, mêmes tirages et même vol ; l’arrière est déplacé près de la zone de chute dans le deuxième témoin.',
    (a,g)=>paire(botter(a,g,95,'5022'),botter(a,g,95,'5022-couvert')),
    ({gauche:l,droite:r})=>[[l.chute===r.chute&&l.lat===r.lat,'les deux coups visent exactement le même point'],
      [l.compte===1&&l.issue==='TOUCHE' && r.compte===0 && r.issue==='PORTE' && r.porteur===r.def+'15',
        `loin : ${l.issue}, 50:22 ${l.compte} ; couvert : ${r.issue}, porteur ${r.porteur}`]]);

  function lancer(a,g,qualité) {
    const ctx=construire({id:'PROF-LANCER',phase:'TOUCHE',ballon:{dx:0,y:0},
      porteur:2,joueurs:formationTouche(),graineProfils:3},a,g);
    const {m,att,def,s}=ctx;
    att(2).touche=qualité;
    const seq=[0.6,0.6,0.035]; // sélection du sauteur, vol adverse, droit/pas droit
    let enArbitrage=false;
    const rng=m.rng, tick=m._tickTouche;
    m.rng=()=>enArbitrage && m.timerPhase>=30 && !m.toucheLancer ? seq.shift()??0.6 : rng();
    m._tickTouche=function(...args){enArbitrage=true;try{return tick.apply(m,args);}finally{enArbitrage=false;}};
    m.timerPhase=29.9; // formations préparées : démarrer au rituel du lancer
    const r=jouer(ctx,24,()=>m.phase==='TOUCHE'?null:m.phase,
      ()=>({ lancement:!!m.toucheLancer,enVol:m.ballonEnVol }));
    return {...r,a,def,possession:m.possession,intro:m.melee?.equipeIntroduction,
      y:m.melee?.y, attendu:s>0?15:55};
  }
  ajouter('TALONNEUR-LANCER', 'Même alignement : la compétence du lanceur peut transformer le même tirage en lancer pas droit',
    'Lancer depuis une formation posée ; seul l’attribut touche du talonneur change (25/95), tirage de direction contrôlé.',
    (a,g)=>paire(lancer(a,g,25),lancer(a,g,95)),
    ({gauche:l,droite:r})=>[[l.issue==='MELEE'&&!!event(l,'TOUCHE_PAS_DROIT')&&l.intro===l.def&&l.y===l.attendu,`lanceur faible : ${l.issue}`],
      [r.issue==='PORTE'&&!!event(r,'TOUCHE_BALLON_GAGNE')&&r.possession===r.a,`lanceur précis : ${r.issue}`]]);

  function jaune(a,g) {
    const ctx=scene(a,g,{A9:{dx:47,y:35},D6:{dx:48,y:35}});
    const {m,dfd,def}=ctx;
    const après=dernier(m);
    m.rng=()=>0.1;
    m._traiterPenalite(a,{x:m.porteur.x,y:m.porteur.y});
    const j=dfd(6), sanction=obs(m,après);
    const auMoment={timer:j.sinBin, compte:m.stats[def].cartonsJaunes, dispo:m._disponiblePourPlaquer(j), effectif:m.defenseurs().length};
    return {issue:m.phase,a,def,auMoment,evenements:sanction};
  }
  ajouter('JAUNE-EFFECTIF', 'Carton jaune prononcé : le joueur n’est plus disponible et son équipe joue à quatorze',
    'Pénalité autorisée près de l’en-but, tirage du jaune contrôlé ; ce n’est PAS un plaquage dangereux.',
    jaune,(r)=>[[!!event(r,'CARTON_JAUNE')&&r.auMoment.compte===1&&r.auMoment.timer>0&&!r.auMoment.dispo
      &&r.auMoment.effectif===14,`compte ${r.auMoment.compte}, effectif ${r.auMoment.effectif}, disponible ${r.auMoment.dispo}`]]);
  function discipline(a,g,valeur) {
    const {m,def}=scene(a,g,{A9:{dx:0,y:35}});
    const A=a==='A'?m.equipeA:m.equipeB, D=def==='A'?m.equipeA:m.equipeB;
    for(const j of D) if(j.numero<=8) j.discipline=valeur;
    for(const j of A) if(j.numero<=8) j.discipline=60;
    m.rng=()=>0.052;
    const faute=m._tirerFauteRuck(A,D);
    return {issue:faute?.camp??'AUCUNE',faute,valeur};
  }
  ajouter('DISCIPLINE-RUCK','Même ruck et même tirage : un pack indiscipliné peut être pénalisé là où un pack prudent ne l’est pas',
    'Interrogation du vrai arbitre moteur du ruck ; seul le niveau moyen de discipline des avants défenseurs change (20/90).',
    (a,g)=>paire(discipline(a,g,20),discipline(a,g,90)),
    ({gauche:l,droite:r})=>[[l.issue==='DEFENSE' && r.issue==='AUCUNE',`discipline 20 : ${l.issue} ; discipline 90 : ${r.issue}`]]);

  function retour(a,g,mort) {
    // Partie située juste avant l'échéance d'un jaune déjà prononcé, PAS tirage d'un nouveau carton.
    const ctx=scene(a,g,{A9:{dx:0,y:35},D6:{dx:18,y:23}});
    const {m,dfd,def}=ctx;
    const j=dfd(6);j.sinBin=0.15;
    if(mort) m._nouvelleManche(a);
    const joueur=()=>dfd(6);
    const effectif=()=> (def==='A'?m.equipeA:m.equipeB).filter(x=>x.sinBin<=0).length;
    const avant={timer:joueur().sinBin,effectif:effectif(),disponible:m._disponiblePourPlaquer(joueur())};
    const r=jouer(ctx,0.3,()=>null,()=>({timer:joueur().sinBin,effectif:effectif(),disponible:m._disponiblePourPlaquer(joueur())}));
    return {...r,issue:m.phase,avant,après:{timer:joueur().sinBin,effectif:effectif(),disponible:m._disponiblePourPlaquer(joueur())}};
  }
  ajouter('JAUNE-PERSISTE-A-LA-REPRISE','Un coup d’envoi ne réintègre pas un joueur dont le jaune court encore',
    'Joueur en fin d’exclusion posé, puis vrai changement de manche sans avancer l’horloge.',
    (a,g)=>retour(a,g,true),(r)=>[[r.trace[0].phase==='COUP_ENVOI'&&r.avant.timer>0&&r.avant.effectif===14&&!r.avant.disponible,
      `délai conservé ${r.avant.timer}, effectif ${r.avant.effectif}`]]);
  ajouter('JAUNE-RETOUR-BALLON-VIVANT','Délai du jaune écoulé en jeu courant : le joueur ne doit pas revenir avant une occasion réglementaire',
    'Joueur déjà au jaune, 0,15 s restant. Le ballon est maintenu vivant par le vrai déroulé du moteur.',
    (a,g)=>retour(a,g,false),(r)=>[[r.après.effectif===14&&!r.après.disponible,
      `après le délai, ${r.après.effectif} joueurs disponibles (phase ${r.issue})`]],
    'MOTEUR','Dès que le compteur sinBin atteint zéro, le joueur redevient éligible sans attendre le prochain arrêt.',
    (r)=>[[r.avant.timer>0&&r.avant.effectif===14&&r.après.timer===0&&r.trace.every(t=>t.phase==='PORTE'),
      'preuve nécessaire : l’exclusion a expiré pendant que le ballon restait vivant']]);

  function appel(a,g,vol,conc) {
    const {m,att}=scene(a,g,{A9:{dx:-13,y:35},A10:{dx:0,y:35},D12:{dx:8,y:25}});
    const locuteur=att(9),dest=att(10);
    locuteur.car.communication=vol;dest.car.concentration=conc;
    m.tempsMatch=100;
    const comm=m._pilote.comm;
    const em=comm.emit({speakerId:id(locuteur),team:a,kind:'BALL',x:locuteur.x,y:locuteur.y,time:99.5,volume:voix(vol)});
    const b=new AgentContext({team:a,numero:10},{reactionDelay:0}).update(m.getAgentState(),comm);
    return {issue:b.heard.some(h=>h.kind==='BALL')?'ENTENDU':'NON ENTENDU',émis:em.accepted};
  }
  for(const trait of ['voix','écoute']) ajouter(trait==='voix'?'COMMUNICATION-VOIX':'CONCENTRATION-ECOUTE',
    trait==='voix'?'Même appel à 13 m : une voix moins audible peut ne pas atteindre le destinataire'
      :'Même voix et même distance : un receveur distrait peut ne pas entendre l’appel',
    'Appel fixé envoyé via le transport du jeu. Comparaison isolée, pas de stratégie déclenchée de force.',
    (a,g)=>paire(appel(a,g,trait==='voix'?10:90,trait==='voix'?90:10),appel(a,g,90,90)),
    ({gauche:l,droite:r})=>[[l.émis&&r.émis&&l.issue==='NON ENTENDU'&&r.issue==='ENTENDU',`trait faible : ${l.issue}, trait haut : ${r.issue}`]]);
  return cases;
};
