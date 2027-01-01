'use strict';

const { jouer, PAS } = require('./trace-phase');
const id = (j) => j ? j.team + j.numero : null;
const arr = (x) => +x.toFixed(3);
const vu = (m) => m.events.at(-1)?.id ?? 0;
const obs = (m, n) => m.events.filter(e => e.id > n);
const lot = 11;

module.exports = ({ construire, formationMelee, formationTouche, instruments }) => {
  const cases = [];
  const ajouter = (id, titre, injecte, jouer, verifier, niveau='MOTEUR', dette=null, prerequis=null) =>
    cases.push({ id:'ADAPTATION-'+id, niveau, titre, injecte, jouer, verifier, lot, ...(dette ? {dette,prerequis}: {}) });
  const scene=(a,g,joueurs,porteur=10)=>construire({id:'ADAPTATION',phase:'PORTE',porteur,
    ballon:joueurs['A'+porteur],joueurs,graineProfils:3},a,g);
  const pause = (m) => {m.tempsMatch=620;}; // état d'un match en cours, pas de réinitialisation
  const sansTrace=(r)=>({...r,trace:undefined});
  const comparer = (l,r) => ({issue:l.issue+' / '+r.issue, origine:sansTrace(l), modifiée:sansTrace(r),
    trace:(l.trace||[]).map(t=>({...t,variante:'témoin'})).concat((r.trace||[]).map(t=>({...t,variante:'après consigne'})))});

  const prix=(p)=>({nos22:p,notreMoitie:p,leurMoitie:p,leurs22:p});
  function lecture(a,g,mode) {
    const J={A10:{dx:-35,y:35},A12:{dx:-39,y:43},D12:{dx:-31.2,y:32},D13:{dx:-31.2,y:38},D15:{dx:0,y:35}};
    const ctx=scene(a,g,J), {m,att,def}=ctx;
    // Installe un plan d'avant-match dans le pilote, une seule fois.
    m.cfgAttaque[a].prixPossession=prix(85);
    m.cfgAttaque[a].tauxJeuAuPied=1.5;
    m._pilote=m._fabriquePilote(m);
    pause(m);
    const pilote=m._pilote, porteur=m.porteur, agent=pilote.agents.find(e=>e.id===id(porteur));
    const repere=[porteur.x,porteur.y,m.possession,m.tempsMatch];
    const témoinsAvant=JSON.stringify(m.cfgAttaque[def]);
    const n=vu(m);
    const changé=mode!=='stable'&&m.appliquerTactiqueEnCours(a,{attaque:{prixPossession:prix(6)}});
    const continu=m._pilote===pilote && m.porteur===porteur && repere.every((v,i)=>[porteur.x,porteur.y,m.possession,m.tempsMatch][i]===v);
    // Témoin positif expérimental : joue ce que produirait la consigne si elle
    // atteignait l'agent. Le bras "public" n'utilise QUE l'API du manager.
    const prixPiloteAvant=agent.playbook.prixPossession?.nos22;
    if(mode==='temoin') agent.playbook={...agent.playbook,prixPossession:prix(6)};
    const i=instruments({...ctx,agent:(j)=>pilote.agents.find(e=>e.id===id(j))},Object.keys(J));
    const r=jouer(ctx,3,()=>m.phase==='COUP_DE_PIED_JEU'?'VOL':m.phase!=='PORTE'?m.phase:
      !m.passeVisuelle&&m.porteur===att(12)?'RECEPTION':null,()=>i.lire());
    return {...r,continu,changé,a,execution:i.executions[0],choix:i.acteurs().A10.find(e=>e.type==='OPEN_PLAY_CHOSEN'),
      prixPiloteAvant,prixMoteur:m.cfgAttaque[a].prixPossession.nos22,adversaireIdentique:témoinsAvant===JSON.stringify(m.cfgAttaque[def]),
      evManager:obs(m,n).some(e=>e.type==='TACTIQUE'&&e.team===a)};
  }
  ajouter('ATTAQUE-GOAP','En cours de match, passer de « conserver » à « occuper » doit pouvoir modifier le geste réellement choisi',
    'Même arrêt sur image à 10:20, mêmes joueurs. Appel de l’API du manager ; le témoin positif charge explicitement la nouvelle consigne dans l’agent.',
    (a,g)=>{const origine=lecture(a,g,'stable'), réelle=lecture(a,g,'publique'), relecture=lecture(a,g,'temoin');
      return {...comparer(origine,réelle),relecture:sansTrace(relecture)};},
    (r)=>[[r.modifiée.execution?.geste==='PIED'&&r.modifiée.choix?.action==='KICK'&&r.modifiée.issue==='VOL',
      `moteur prix ${r.modifiée.prixMoteur}, agent prix ${r.modifiée.prixPiloteAvant}, geste public ${r.modifiée.execution?.geste}, témoin ${r.relecture.execution?.geste}`]],
    'GOAP', 'L’API manager change la consigne dans le moteur, mais les agents GOAP gardent la copie de leur plan initial.',
    (r)=>[[r.modifiée.continu&&r.modifiée.changé&&r.modifiée.evManager&&r.modifiée.adversaireIdentique
      &&r.modifiée.prixMoteur===6&&r.origine.execution?.geste==='PASSE'&&r.relecture.execution?.geste==='PIED',
      'contraste réellement discriminant, continuité et consigne confirmées']]);

  function largeur(a,g) {
    const J={A10:{dx:0,y:35},A11:{dx:-8,y:5},A14:{dx:-8,y:63},D12:{dx:14,y:35},D15:{dx:25,y:35}};
    const ctx=scene(a,g,J),{m,agent,att,def}=ctx;
    pause(m);
    const autre=agent((def==='A'?m.equipeA:m.equipeB)[10]).playbook.attackWidth;
    const ancien=agent(att(14)).playbook.attackWidth;
    m.appliquerTactiqueEnCours(a,{attaque:{ailiers:'large'}});
    const r=jouer(ctx,1,()=>null,()=>({cible:agent(att(14)).placement?.target, placement:agent(att(14)).placement?.placementGoal}));
    return {...r,issue:'RELECTURE',ancien,largeur:agent(att(14)).playbook.attackWidth,choisi:m.cfgAttaque[a].ailiers,
      autreStable:autre===agent((def==='A'?m.equipeA:m.equipeB)[10]).playbook.attackWidth};
  }
  ajouter('LARGEUR-GOAP','Une consigne de largeur reçue en cours de jeu doit parvenir aux ailiers de cette équipe',
    'À 10:20, nouvelle largeur via l’API publique ; aucun joueur n’est redéployé par le test.',
    largeur,(r)=>[[r.largeur>r.ancien,`variant configuré ${r.choisi}, largeur lue ${r.ancien} puis ${r.largeur}`]],'GOAP',
    'La consigne de largeur est enregistrée, mais le plan lu par les ailiers n’est pas rafraîchi.',
    (r)=>[[r.choisi==='large'&&r.autreStable&&r.trace.some(t=>t.placement),'lecteur d’aile actif et changement ciblé uniquement sur son équipe']]);

  function conquête(a,g,choix) {
    const ctx=construire({id:'TACT-MELEE',phase:'MELEE',joueurs:formationMelee(),porteur:9,
      ballon:{dx:0,y:35},graineProfils:3},a,g);
    const {m,s}=ctx;
    pause(m);
    const marque=m.melee.x;
    const res=m.appliquerTactiqueEnCours(a,{melee:{poussee:choix}});
    m.rng=()=>0.5;
    m._meleeIntroduire();
    const diff=m.melee.diff;
    m._tickMelee(PAS);m._tickMelee(PAS);
    return {issue:m.phase,res,diff,gain:arr((m.melee.x-marque)*s),intro:m.melee.equipeIntroduction,a};
  }
  ajouter('MELEE-POUSSEE','Changer la consigne avant l’introduction modifie réellement la poussée au début de la mêlée',
    'Même mêlée à 10:20, même tirage et packs ; « sortir vite » contre « dominer » par l’API manager.',
    (a,g)=>comparer(conquête(a,g,'sortirVite'),conquête(a,g,'dominer')),
    ({origine:l,modifiée:r})=>[[l.res&&r.res&&l.intro===r.intro&&r.intro===r.a&&r.diff>l.diff&&r.gain>l.gain,
      `différentiel ${l.diff.toFixed(2)} → ${r.diff.toFixed(2)} ; avance ${l.gain} → ${r.gain} m`]]);
  function tempo(a,g,durée) {
    const ctx=scene(a,g,{A9:{dx:0,y:35},D7:{dx:1.2,y:35}},9),{m,att,dfd}=ctx;
    pause(m);
    const avant=m.cfgRuck[ctx.def].profil;
    const res=m.appliquerTactiqueEnCours(a,{ruck:{profil:[[1,durée,0]]}});
    m._plaquerSurPlace(att(9),dfd(7));
    return {issue:m.phase,res,durée:m.ruckDureeCible,autreStable:avant===m.cfgRuck[ctx.def].profil};
  }
  ajouter('RUCK-TEMPO','Le profil de recyclage choisi en cours de match est utilisé au regroupement suivant',
    'Profil moteur lent/rapide donné au manager avant un regroupement identique ; pas une décision individuelle de sortie.',
    (a,g)=>comparer(tempo(a,g,5),tempo(a,g,2)),
    ({origine:l,modifiée:r})=>[[l.res&&r.res&&l.issue==='RUCK'&&r.issue==='RUCK'&&l.autreStable&&r.autreStable
      &&l.durée===5&&r.durée===2,`cible de durée : ${l.durée} → ${r.durée}`]]);
  function touche(a,g,num) {
    const J=formationTouche();
    // Lancer de touche décidé après la consigne, pas modification du joueur qui tient déjà le ballon.
    const ctx=scene(a,g,J,2),{m,def,s}=ctx;
    pause(m);
    m.appliquerTactiqueEnCours(a,{toucheLanceur:num,touche:{sauteurs:[4]}});
    m._accorderTouche(def,{x:50,y:s>0?0:70},'PORTE');
    return {issue:m.phase,lanceur:id(m.porteur),a,sauteurs:m.cfgTouche[a].sauteurs,autre:m.toucheLanceurNumero[def]};
  }
  ajouter('TOUCHE-LANCEUR','Changer le lanceur en match est appliqué à la touche suivante, pas à l’équipe adverse',
    'Même marque de touche, lanceur n°2 ou n°7 désigné via API avant la reprise.',
    (a,g)=>comparer(touche(a,g,2),touche(a,g,7)),
    ({origine:l,modifiée:r})=>[[l.issue==='TOUCHE'&&r.issue==='TOUCHE'&&l.lanceur===r.a+'2'&&r.lanceur===r.a+'7'
      &&r.autre===l.autre&&r.sauteurs.length===1&&r.sauteurs[0]===4,`lanceur ${l.lanceur} → ${r.lanceur}`]]);
  function tir(a,g,num) {
    const ctx=scene(a,g,{A10:{dx:25,y:35}}),{m}=ctx;
    pause(m);
    m.appliquerTactiqueEnCours(a,{buteur:num});
    m._lancerTirPenalite(a,{x:m.porteur.x,y:m.porteur.y},25);
    return {issue:m.phase,buteur:id(m.porteur),a,autre:m.buteurNumero[ctx.def]};
  }
  ajouter('BUT-DESIGNATION','Buteur changé en jeu : la prochaine pénalité au but est prise par le nouveau joueur',
    'Même pénalité, seul le buteur désigné par l’API du manager est changé ; l’issue du tir n’est pas mesurée.',
    (a,g)=>comparer(tir(a,g,10),tir(a,g,12)),
    ({origine:l,modifiée:r})=>[[l.issue==='PENALITE_TIR'&&r.issue==='PENALITE_TIR'&&l.buteur===r.a+'10'&&r.buteur===r.a+'12'
      &&r.autre===l.autre,`tireur ${l.buteur} → ${r.buteur}`]]);
  return cases;
};
