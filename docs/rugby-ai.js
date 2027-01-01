/* GÉNÉRÉ par server/build-ai-bundle.js depuis engine/ai/*.js — ne pas éditer. */
(function (global) {
  'use strict';
  var defs = {}, cache = {};
  function req(nom) {
    var cle = nom.replace(/^\.\//, '');
    if (cache[cle]) return cache[cle].exports;
    if (!defs[cle]) throw new Error('module IA introuvable : ' + nom);
    var m = cache[cle] = { exports: {} };
    defs[cle](m, m.exports, req);
    return m.exports;
  }
  defs["action-cost.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, coûts d'actions et faits issus des CROYANCES (RM4-G06).
 *
 * coût (strictement positif) = temps prédit + fatigue + risque de perte
 *                              + risque de faute + pénalité d'abandon d'engagement.
 * Unités : le temps en secondes ; fatigue, perte et faute sont des poids
 * sans dimension convertis en « secondes équivalentes » (COEF_*). TOUS CES
 * COEFFICIENTS SONT DES HYPOTHÈSES D'INGÉNIERIE à calibrer (RM4-G28/G36).
 *
 * factsFromBeliefs : faits symboliques d'UN agent, calculés sur ses croyances
 * seules (jamais l'état complet). Un fait non connaissable est ABSENT.
 * Zéro Date.now() / Math.random().
 */
'use strict';

const { ACTIONS } = require('./actions.js');
const { deriveSituation } = require('./goals.js');

const COEF_FATIGUE = 2.0;
const COEF_PERTE = 4.0;
const COEF_FAUTE = 6.0;
const COEF_ABANDON = 1.5;
const VITESSE_MIN = 3.0;     // m/s plancher
const CONFIANCE_MIN = 0.3;   // en dessous, une observation n'est plus fiable

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function distSegment(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

// Faits d'un agent à partir de SES croyances. `sit` = deriveSituation(beliefs).
function factsFromBeliefs(b, sit) {
  const s = sit || deriveSituation(b);
  const f = {};
  f.SELF_GROUNDED = !!s.grounded;
  f.SELF_AVAILABLE = !!s.available;
  f.SELF_ONSIDE = !!s.onside;
  f.TEAM_POSSESSION = !!s.maPoss;
  f.OPPONENT_POSSESSION = !!s.advPoss;
  f.HAS_BALL = !!s.aLeBallon;
  const balle = s.ball && s.ball.confidence >= CONFIANCE_MIN ? s.ball : null;
  if (balle) {
    f.BALL_IN_FLIGHT = balle.state === 'AIR';
    f.BALL_AT_RUCK = s.phase === 'RUCK' && balle.state === 'RUCK';
    if (s.pt) {
      const d = dist(b.self, s.pt);
      f.SELF_AT_RUCK = !s.grounded && d <= 3 && s.onside;
      // Au ruck : ma liaison telle que je la sens (le moteur l'a constatée) ; au maul : la proximité.
      f.SELF_BOUND = !s.grounded && (s.phase === 'RUCK' ? !!(b.self && b.self.lie) : s.phase === 'MAUL' && d <= 2);
      f.SELF_CONTESTING = !s.grounded && s.phase === 'RUCK' && !!(b.self && b.self.gratte);
    }
  }
  if (b.ruck && b.ruck.confidence >= CONFIANCE_MIN) {
    f.BALL_AVAILABLE = !!b.ruck.ballAvailable;
    f.BREAKDOWN_CONTEST_ACTIVE = b.ruck.defendersCommitted > 0 && !b.ruck.ballAvailable;
    f.RUCK_WON = !!(s.maPoss && b.ruck.ballAvailable);
  }
  // Couloir de passe vers le 10 : seulement si le 10 est connu et sa trace récente.
  const dix = Object.values(b.teammates).find((m) => m.numero === 10);
  if (dix && dix.confidence >= CONFIANCE_MIN && b.agent.numero !== 10) {
    const sens = s.sens;
    const enArriere = (dix.lastSeen.x - b.self.x) * sens <= 0.5;
    const adv = Object.values(b.opponents).filter((o) => o.confidence >= CONFIANCE_MIN);
    // Un adversaire collé au passeur (au contact) ne ferme pas le couloir : la balle part de l'autre côté.
    const libre = !adv.some((o) => dist(o.lastSeen, b.self) > 2.5 && distSegment(o.lastSeen, b.self, dix.lastSeen) < 1.2);
    const marque = adv.some((o) => dist(o.lastSeen, dix.lastSeen) < 3);
    f.PASS_LANE_10_OPEN = enArriere && libre;
    f.RECEIVER_OPEN = enArriere && libre && !marque;
  }
  // Autres options de passe (carrière du porteur) : un avant (pod) ou un trois-quarts « à l'extérieur », en retrait
  // ou à hauteur, couloir libre et receveur non marqué. Faits ABSENTS si je ne porte pas ou ne vois personne.
  if (s.aLeBallon) {
    const sens = s.sens;
    const adv2 = Object.values(b.opponents).filter((o) => o.confidence >= CONFIANCE_MIN);
    const ouvert = (m, dMax, ecartMin) => m.confidence >= CONFIANCE_MIN && (m.lastSeen.x - b.self.x) * sens <= 0.3
      && dist(m.lastSeen, b.self) <= dMax && Math.abs(m.lastSeen.y - b.self.y) >= ecartMin
      && !adv2.some((o) => dist(o.lastSeen, b.self) > 2.5 && distSegment(o.lastSeen, b.self, m.lastSeen) < 1.2)
      && !adv2.some((o) => dist(o.lastSeen, m.lastSeen) < 3);
    const mates = Object.values(b.teammates);
    f.PASS_LANE_POD_OPEN = mates.some((m) => m.numero <= 8 && ouvert(m, 12, 1.2));
    f.SAFE_SUPPORT_LANE = mates.some((m) => m.numero >= 11 && ouvert(m, 28, 6));
  }
  return f;
}

// Coût et durée d'une action pour un agent donné (profil + situation).
function estimateAction(action, sit, profile, beliefs, abandon = 0) {
  const v = Math.max(VITESSE_MIN, (profile.vitesseMs || 6.5) * (1 - (profile.perteVitesseFatigue || 0) * (profile.fatigue || 0)));
  const b = action.base;
  let metres = 0;
  if (b.meters === 'ruck' && sit.pt) metres = dist(beliefs.self, sit.pt);
  else if (b.meters === 'ballon' && sit.ball) metres = dist(beliefs.self, sit.ball.lastSeen);
  else if (b.meters === 'ligne' && sit.pt) metres = Math.max(0.5, Math.abs((beliefs.self.x - sit.pt.x) * sit.sens) + 0.5);
  else if (b.meters === 'gap') metres = 8;
  const temps = (b.fixed || 0) + metres / v;
  const fatigue = (b.fatigue || 0) * (1 + (profile.fatigue || 0));
  const cout = temps + COEF_FATIGUE * fatigue + COEF_PERTE * (b.loss || 0) + COEF_FAUTE * (b.fault || 0) + (b.extra || 0) + COEF_ABANDON * abandon;
  return { duration: +temps.toFixed(3), cost: +Math.max(0.05, cout).toFixed(3) };
}

// Actions prêtes pour planGoal : id, préconditions, effets, coût > 0 (+ durée pour l'exécuteur).
function buildPlannerActions(beliefs, profile, options = {}) {
  const sit = options.situation || deriveSituation(beliefs);
  return ACTIONS.map((a) => {
    // options.abandon : { NOM_ACTION: 0..1 } pénalité d'abandon d'un engagement en cours.
    const e = estimateAction(a, sit, profile || {}, beliefs, (options.abandon && options.abandon[a.name]) || 0);
    return { id: a.name, preconditions: a.preconditions, effects: a.effects, cost: e.cost, duration: e.duration, docId: a.id };
  });
}

// Faisabilité AVANT recherche : écarte les actions dont une précondition est
// CONTREDITE par un fait connu qu'aucune autre action du catalogue ne peut
// changer. Ici : les faits d'équipe/de phase (possession, ballon en vol...).
const FAITS_FIXES = new Set(['TEAM_POSSESSION', 'OPPONENT_POSSESSION', 'BALL_IN_FLIGHT', 'BALL_AT_RUCK', 'BALL_AVAILABLE', 'RUCK_WON']);
function feasibleActions(facts, actions) {
  return actions.filter((a) => Object.entries(a.preconditions).every(([k, v]) => !FAITS_FIXES.has(k) || !(k in facts) || facts[k] === v));
}

module.exports = { factsFromBeliefs, estimateAction, buildPlannerActions, feasibleActions, COEF_FATIGUE, COEF_PERTE, COEF_FAUTE, COEF_ABANDON };

  };
  defs["action-executor.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, exécuteur physique d'actions (RM4-G07).
 *
 * Transforme UNE action de planification en INTENTION de mouvement bornée
 * ({tx, ty, vmaxFactor}) pour UN joueur, et juge son déroulement sur le MONDE
 * RÉEL (état du moteur) : startGuard avant, successGuard et abortGuard à chaque
 * pas. Un effet prédit n'est jamais appliqué au plan parce qu'il était prévu :
 * seulement s'il a eu lieu (événement ACTION_SUCCEEDED). Sinon ACTION_FAILED ou
 * ACTION_ABORTED, avec la raison.
 *
 * Ce module n'écrit JAMAIS dans le moteur : il renvoie des intentions que
 * l'appelant transmet à MatchEngine.setAgentIntent(). Le moteur, seul juge des
 * lois, déplace le joueur par avancer() (accélération, vitesse maximale).
 * Actions avec acteur physique aujourd'hui : A01–A05, A13–A15 (déplacements).
 * Les actions de ballon (A06–A12 : passe, plaquage, nettoyage...) n'ont pas encore
 * d'acteur dans le moteur : elles échouent EXPLICITEMENT (NO_ACTUATOR), jamais
 * un succès simulé.
 * Zéro Date.now() / Math.random().
 */
'use strict';

const { faitsAutoritatifs, faitsPersonnels, pointRegroupement } = require('./world-model.js');
const { PAR_NOM } = require('./actions.js');
const { ligneHorsJeuRuck } = require('./goals.js');

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const joueur = (state, team, n) => (team === 'A' ? state.equipeA : state.equipeB).find((j) => j.numero === n) || null;

// Chaque acteur : startGuard(ctx) -> null | raison ; intent(ctx) -> {tx,ty,vmaxFactor}|null ;
// successGuard(ctx) -> bool ; abortGuard(ctx) -> null | raison ; maxSeconds.
// ctx = { state, me, facts (monde réel), pt (point de regroupement), sens, params }
const ACTEURS = {
  GET_ONSIDE: {
    maxSeconds: 8,
    startGuard: (c) => (c.facts.SELF_GROUNDED ? 'GROUNDED' : c.facts.SELF_ONSIDE ? 'ALREADY_ONSIDE' : null),
    intent: (c) => (c.pt ? { tx: c.pt.x - c.sens * 1.5, ty: c.me.y, vmaxFactor: 1 } : null),
    successGuard: (c) => c.facts.SELF_ONSIDE,
    abortGuard: (c) => (!c.pt ? 'NO_REGROUPEMENT' : null),
  },
  GET_UP: {
    maxSeconds: 6,
    startGuard: (c) => (c.facts.SELF_GROUNDED ? null : 'NOT_GROUNDED'),
    intent: () => null, // le moteur relève le joueur ; on ne le téléporte pas
    successGuard: (c) => !c.facts.SELF_GROUNDED,
    abortGuard: () => null,
  },
  MOVE_TO_RUCK: {
    maxSeconds: 10,
    startGuard: (c) => (!c.facts.SELF_AVAILABLE ? 'NOT_AVAILABLE' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : !c.facts.BALL_AT_RUCK ? 'NO_RUCK' : c.facts.SELF_AT_RUCK ? 'ALREADY_AT_RUCK' : null),
    intent: (c) => ({ tx: c.pt.x - c.sens * 1.2, ty: c.pt.y, vmaxFactor: 1 }),
    successGuard: (c) => c.facts.SELF_AT_RUCK,
    abortGuard: (c) => (c.state.phase !== 'RUCK' ? 'PHASE_CHANGED' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : null),
  },
  APPROACH_FROM_GATE: {
    maxSeconds: 12,
    startGuard: (c) => (!c.facts.SELF_AVAILABLE ? 'NOT_AVAILABLE' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : !c.facts.BALL_AT_RUCK ? 'NO_RUCK' : c.facts.SELF_AT_RUCK ? 'ALREADY_AT_RUCK' : null),
    // Par la porte : d'abord se placer dans l'axe du ruck, derrière, puis entrer par l'arrière.
    intent: (c) => {
      const derriere = c.pt.x - c.sens * 3.5;
      const dansAxe = Math.abs(c.me.y - c.pt.y) <= 1.5;
      return dansAxe ? { tx: c.pt.x - c.sens * 1.2, ty: c.pt.y, vmaxFactor: 1 } : { tx: derriere, ty: c.pt.y, vmaxFactor: 1 };
    },
    successGuard: (c) => c.facts.SELF_AT_RUCK,
    abortGuard: (c) => (c.state.phase !== 'RUCK' ? 'PHASE_CHANGED' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : null),
  },
  BIND_RUCK: {
    maxSeconds: 4,
    startGuard: (c) => (!c.facts.SELF_AT_RUCK ? 'NOT_AT_RUCK' : c.facts.SELF_BOUND ? 'ALREADY_BOUND' : null),
    // Il DEMANDE à se lier (lier) ; le moteur décide s'il est lié (côté, contact). Cible : au-dessus du ballon, de son côté.
    // En défense, on entre depuis derrière la ligne de son camp (loi 15.5) : derrière son partenaire lié le plus en arrière.
    intent: (c) => ({ tx: c.pt.x - c.sens * placeDeLiaison(c), ty: c.pt.y, vmaxFactor: 0.6, lier: true }),
    successGuard: (c) => c.facts.SELF_BOUND,
    abortGuard: (c) => (c.state.phase !== 'RUCK' && c.state.phase !== 'MAUL' ? 'PHASE_CHANGED' : null),
  },
  HOLD_WIDTH: {
    maxSeconds: 8,
    startGuard: (c) => (!c.facts.SELF_AVAILABLE ? 'NOT_AVAILABLE' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : !Number.isFinite(c.params.y) ? 'NO_TARGET' : null),
    intent: (c) => ({ tx: c.me.x, ty: c.params.y, vmaxFactor: 0.8 }),
    successGuard: (c) => Math.abs(c.me.y - c.params.y) <= 1.0,
    abortGuard: () => null,
  },
};
// Plaquage (A20) : le joueur va AU porteur ; c'est le moteur qui résout le contact (réussi ou manqué).
// Réussite = un plaquage réussi de plus à SON compteur ; un plaquage manqué de plus = ACTION_FAILED
// (TACKLE_MISSED) : l'intention n'est jamais prise pour le résultat (D03).
const mesStats = (c) => (c.state.statsJoueurs && c.state.statsJoueurs[c.me.team] && c.state.statsJoueurs[c.me.team][c.me.numero]) || { tacklesMade: 0, plaquagesManques: 0 };
const porteurAdverse = (c) => (c.state.ball && c.state.ball.carrierTeam && c.state.ball.carrierTeam !== c.me.team ? joueur(c.state, c.state.ball.carrierTeam, c.state.ball.carrierNumber) : null);
ACTEURS.TACKLE_CARRIER = {
  maxSeconds: 6,
  init: (c) => ({ faits: mesStats(c).tacklesMade || 0, manques: mesStats(c).plaquagesManques || 0 }),
  startGuard: (c) => (!c.facts.SELF_AVAILABLE ? 'NOT_AVAILABLE' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : !porteurAdverse(c) ? 'NO_CARRIER' : null),
  intent: (c) => { const p = porteurAdverse(c); const cible = c.params.cible && p && dist(c.me, p) > 4.5 ? c.params.cible : p;
    return p ? { tx: cible.x, ty: cible.y, vmaxFactor: 1, jeuCourant: !!c.params.cible } : null; },
  successGuard: (c) => (mesStats(c).tacklesMade || 0) > c.memo.faits,
  failGuard: (c) => ((mesStats(c).plaquagesManques || 0) > c.memo.manques ? 'TACKLE_MISSED' : null),
  abortGuard: (c) => (!porteurAdverse(c) ? 'NO_CARRIER' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : null),
};
// JACKAL_BALL (A67) : le défenseur se place au-dessus du ballon, de son côté, et DEMANDE à le gratter (contester) ; le moteur
// constate s'il a les mains dessus (debout, relevé, ruck pas encore formé). Ruck formé avant lui : l'action échoue, il replanifie.
ACTEURS.JACKAL_BALL = {
  maxSeconds: 2.5,
  startGuard: (c) => (!c.facts.SELF_AT_RUCK ? 'NOT_AT_RUCK' : c.facts.SELF_BOUND ? 'ALREADY_BOUND' : c.facts.SELF_CONTESTING ? 'ALREADY_CONTESTING' : null),
  intent: (c) => (c.pt ? { tx: c.pt.x - c.sens * 0.6, ty: c.pt.y, vmaxFactor: 0.7, contester: true } : null),
  successGuard: (c) => c.facts.SELF_CONTESTING,
  abortGuard: (c) => (c.state.phase !== 'RUCK' ? 'PHASE_CHANGED' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : null),
};
// SECURE_BALL (A07) : le 9 est au ruck, le ballon est jouable ; le MOTEUR le lui remet (sortie de ruck).
// Réussite = il est réellement porteur ; la fin du ruck sans lui = abandon.
ACTEURS.SECURE_BALL = {
  maxSeconds: 4,
  startGuard: (c) => (!c.facts.SELF_AT_RUCK ? 'NOT_AT_RUCK' : !c.facts.BALL_AVAILABLE ? 'BALL_NOT_AVAILABLE' : c.facts.HAS_BALL ? 'ALREADY_CARRIER' : null),
  intent: (c) => (c.pt ? { tx: c.pt.x - c.sens * 0.8, ty: c.pt.y, vmaxFactor: 0.5 } : null),
  successGuard: (c) => c.facts.HAS_BALL,
  abortGuard: (c) => (c.state.phase !== 'RUCK' && !c.facts.HAS_BALL ? 'PHASE_CHANGED' : null),
};
// PASS_TO_10 (A08) : le porteur DEMANDE la passe (intention `passe`) ; le moteur résout légalité,
// couloir, interception. Réussite = le 10 est RÉELLEMENT porteur ; mêlée (en-avant), interception ou
// autre receveur = ACTION_FAILED avec la raison. Une passe ratée ne donne jamais un ballon reçu.
const receveurDe = (c, n) => joueur(c.state, c.me.team, n);
const carrierIs = (c, team, n) => c.state.ball && c.state.ball.carrierTeam === team && c.state.ball.carrierNumber === n;
function actPasse(vers) {
  return {
    maxSeconds: 2.5,
    startGuard: (c) => {
      const r = receveurDe(c, vers);
      return !c.facts.HAS_BALL ? 'NOT_CARRIER' : !r || r.auSol > 0 ? 'NO_RECEIVER' : (r.x - c.me.x) * c.sens > 0.3 ? 'RECEIVER_AHEAD' : null;
    },
    intent: (c) => ({ tx: c.me.x, ty: c.me.y, vmaxFactor: 0.5, passe: vers }),
    successGuard: (c) => carrierIs(c, c.me.team, vers),
    failGuard: (c) => (c.state.phase === 'MELEE' ? 'FORWARD_PASS_OR_KNOCK_ON'
      : c.state.ball && c.state.ball.carrierTeam && c.state.ball.carrierTeam !== c.me.team ? 'INTERCEPTED'
        : c.state.ball && c.state.ball.carrierTeam === c.me.team && c.state.ball.carrierNumber !== c.me.numero ? 'WRONG_RECEIVER' : null),
    abortGuard: () => null,
  };
}
ACTEURS.PASS_TO_10 = actPasse(10);
// KICK_FOR_TERRITORY (A23) : le porteur DEMANDE le pied (intention `botte`), le moteur le frappe (portée, hors-jeu des
// chasseurs, touche, réception). Type choisi selon SA zone : touche depuis ses 22, occupation dans son camp,
// chandelle dans le camp adverse. Succès = coup de pied réellement parti (phase COUP_DE_PIED_JEU, ballon en l'air).
// Depuis ses 22 m : touche seulement si une ligne de touche est proche (<= 22 m, facile à trouver) ; au milieu du
// terrain on dégage en l'air. Dans son camp : occupation ; dans le camp adverse : chandelle.
const typePied = (c) => {
  const d = c.sens > 0 ? c.me.x : 100 - c.me.x;
  if (d < 22) return Math.min(c.me.y, 70 - c.me.y) <= 22 ? 'TOUCHE' : 'DEGAGEMENT';
  return d < 50 ? 'OCCUPATION' : 'CHANDELLE';
};
ACTEURS.KICK_FOR_TERRITORY = {
  maxSeconds: 2,
  startGuard: (c) => (!c.facts.HAS_BALL ? 'NOT_CARRIER' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : c.state.phase !== 'PORTE' ? 'NOT_OPEN_PLAY' : null),
  // Il tape EN COURANT : il garde son élan vers l'avant pendant que le moteur arme la frappe (il ne se fige plus sur place).
  intent: (c) => ({ tx: c.me.x + c.sens * 3, ty: c.me.y, vmaxFactor: 0.6, botte: typePied(c) }),
  successGuard: (c) => c.state.phase === 'COUP_DE_PIED_JEU' && !!(c.state.ball && c.state.ball.state === 'AIR'),
  failGuard: (c) => (c.state.phase === 'RUCK' || c.state.phase === 'MELEE' ? 'CARRIER_LOST_BALL' : null),
  abortGuard: () => null,
};
// PASS_TO_POD / PASS_TO_OUTSIDE : le receveur est choisi dans le MONDE RÉEL au départ (le meilleur candidat
// en retrait ou à hauteur, couloir libre, éloigné des adversaires) ; la suite est identique à PASS_TO_10.
function actPasseChoisie(familles, dMax, ecartMin) {
  const choisir = (c) => {
    const adv = (c.me.team === 'A' ? c.state.equipeB : c.state.equipeA).filter((j) => !(j.sinBin > 0));
    let meilleur = null, score = -Infinity;
    for (const r of (c.me.team === 'A' ? c.state.equipeA : c.state.equipeB)) {
      if (r.numero === c.me.numero || !familles(r.numero) || r.auSol > 0 || r.sinBin > 0) continue;
      const d = Math.hypot(r.x - c.me.x, r.y - c.me.y);
      if ((r.x - c.me.x) * c.sens > 0.3 || d > dMax || Math.abs(r.y - c.me.y) < ecartMin) continue;
      const proche = Math.min(...adv.map((o) => Math.hypot(o.x - r.x, o.y - r.y)));
      if (proche < 3) continue;
      const sc = proche - 0.3 * d;
      if (sc > score) { score = sc; meilleur = r.numero; }
    }
    return meilleur;
  };
  return {
    maxSeconds: 2.5,
    init: (c) => ({ vers: choisir(c) }),
    startGuard: (c) => (!c.facts.HAS_BALL ? 'NOT_CARRIER' : choisir(c) == null ? 'NO_RECEIVER' : null),
    // Il passe EN COURANT : il garde son élan vers l'avant pendant que la passe part (il ne se fige plus sur place).
    intent: (c) => ({ tx: c.me.x + c.sens * 2.5, ty: c.me.y, vmaxFactor: 0.6, passe: c.memo ? c.memo.vers : choisir(c) }),
    successGuard: (c) => c.memo && c.memo.vers != null && carrierIs(c, c.me.team, c.memo.vers),
    failGuard: (c) => (c.state.phase === 'MELEE' ? 'FORWARD_PASS_OR_KNOCK_ON'
      : c.state.ball && c.state.ball.carrierTeam && c.state.ball.carrierTeam !== c.me.team ? 'INTERCEPTED'
        : c.state.ball && c.state.ball.carrierTeam === c.me.team && c.state.ball.carrierNumber !== c.me.numero && c.state.ball.carrierNumber !== (c.memo && c.memo.vers) ? 'WRONG_RECEIVER' : null),
    abortGuard: () => null,
  };
}
ACTEURS.PASS_TO_POD = actPasseChoisie((n) => n <= 8, 12, 1.2);
ACTEURS.PASS_TO_OUTSIDE = actPasseChoisie((n) => n >= 11, 28, 6);
// « Imaginer le jeu du coéquipier » : le joueur voit où sont ses partenaires et suppose que celui qui est plus près
// d'un point l'occupera avant lui (à égalité, le numéro le plus bas). Il décale alors SA cible de 2,2 m
// (latéralement, puis en profondeur) au lieu de viser le même point : sans cela, tous les soutiens visaient
// exactement la même case et se retrouvaient en grappe. Décision individuelle, aucune allocation centrale.
function laisserLaPlace(c, cible) {
  const E = 2.2;
  const mates = [...c.state.equipeA, ...c.state.equipeB].filter((j) => j.team === c.me.team && j.numero !== c.me.numero && j.auSol === 0 && j.sinBin <= 0);
  const porteur = c.state.ball && c.state.ball.carrierTeam === c.me.team ? c.state.ball.carrierNumber : null;
  let t = { x: cible.x, y: cible.y };
  for (let tour = 0; tour < 4; tour++) {
    const dMoi = dist(c.me, t);
    let gene = null, dMin = Infinity;
    for (const m of mates) {
      if (m.numero === porteur) { if (dist(m, t) < E && dist(m, t) < dMin) { dMin = dist(m, t); gene = m; } continue; }
      const dm = dist(m, t);
      if (dm >= E) continue;
      if (dm < dMoi - 0.3 || (Math.abs(dm - dMoi) <= 0.3 && m.numero < c.me.numero)) if (dm < dMin) { dMin = dm; gene = m; }
    }
    if (!gene) break;
    const cote = Math.abs(t.y - gene.y) > 0.2 ? Math.sign(t.y - gene.y) : (c.me.y >= gene.y ? 1 : -1);
    // Une fois sur deux, on se met aussi en retrait : deux rideaux de soutien plutôt qu'un mur.
    t = { x: t.x - c.sens * (tour % 2 ? 1.5 : 0), y: Math.max(2, Math.min(68, gene.y + cote * E)) };
  }
  return t;
}

for (const [nom, dy] of [['RUN_SUPPORT_INSIDE', -1], ['RUN_SUPPORT_OUTSIDE', 1]]) {
  ACTEURS[nom] = {
    maxSeconds: 10,
    startGuard: (c) => (!c.facts.SELF_AVAILABLE ? 'NOT_AVAILABLE' : !c.facts.SELF_ONSIDE ? 'OFFSIDE' : !c.facts.TEAM_POSSESSION ? 'NO_POSSESSION' : c.facts.HAS_BALL ? 'IS_CARRIER' : null),
    // Soutien : 5 m derrière le ballon, décalé vers l'intérieur ou l'extérieur du jeu (signe selon le côté du terrain).
    intent: (c) => { const cote = c.ballon.y < 35 ? 1 : -1; const t = laisserLaPlace(c, { x: c.ballon.x - c.sens * 5, y: c.ballon.y + dy * cote * 5 }); return { tx: t.x, ty: t.y, vmaxFactor: 1 }; },
    successGuard: (c) => { const t = ACTEURS[nom].intent(c); return dist(c.me, { x: t.tx, y: t.ty }) <= 2 && c.facts.SELF_ONSIDE; },
    abortGuard: (c) => (!c.facts.TEAM_POSSESSION ? 'POSSESSION_LOST' : null),
  };
}

// Recul (m, derrière le ballon de mon côté) de ma place de liaison : 0,5 m, ou juste derrière la ligne de hors-jeu de mon
// camp quand je défends et qu'un partenaire est déjà lié plus en arrière (même règle que le moteur, _lierAuRuck).
function placeDeLiaison(c) {
  const st = c.state, team = c.me.team;
  if (!c.pt || st.phase !== 'RUCK' || st.possession === team) return 0.5;
  const eq = team === 'A' ? st.equipeA : st.equipeB;
  const lies = (eq || []).filter((j) => j !== c.me && j._lie && Math.hypot(j.x - c.pt.x, j.y - c.pt.y) <= 2.5).map((j) => j.x);
  const recul = (c.pt.x - ligneHorsJeuRuck(c.pt, c.sens, lies)) * c.sens;
  return Math.max(0.5, recul + 0.1);
}

function contexte(state, agent, params) {
  const me = joueur(state, agent.team, agent.numero);
  if (!me) throw new RangeError('agent introuvable : ' + agent.team + agent.numero);
  // L'exécution vérifie uniquement les faits physiques utilisés par ses
  // gardes. La géométrie des passes appartient à la perception du joueur.
  const facts = Object.assign(faitsAutoritatifs(state, agent.team), faitsPersonnels(state, agent));
  const ballon = state.ball && Number.isFinite(state.ball.x) ? state.ball : state.ballon;
  return { state, me, facts, pt: pointRegroupement(state), sens: me.sensAttaque, params: params || {}, ballon };
}

class ActionExecutor {
  constructor(agent, options = {}) {
    if (!agent || (agent.team !== 'A' && agent.team !== 'B') || !Number.isInteger(agent.numero)) throw new TypeError('agent invalide');
    this.agent = { team: agent.team, numero: agent.numero };
    this.id = agent.team + agent.numero;
    this.deadlineFactor = options.deadlineFactor ?? 1;
    this.acteurs = ACTEURS; // remplaçable par des doublures de test pour les actions de ballon
    this.current = null;
  }
  get busy() { return !!this.current; }

  _event(type, reason, t) {
    return Object.freeze({ type, agent: this.id, action: this.current ? this.current.name : null, reason: reason || null, t });
  }

  // Démarre une action : renvoie { started, events, intent }.
  start(actionName, state, params) {
    const t = state.tempsMatch;
    if (this.current) return { started: false, events: [Object.freeze({ type: 'ACTION_FAILED', agent: this.id, action: actionName, reason: 'BUSY', t })], intent: null };
    if (!PAR_NOM[actionName]) throw new RangeError('action inconnue : ' + actionName);
    const acteur = this.acteurs[actionName];
    if (!acteur) return { started: false, events: [Object.freeze({ type: 'ACTION_FAILED', agent: this.id, action: actionName, reason: 'NO_ACTUATOR', t })], intent: null };
    const c = contexte(state, this.agent, params);
    const refus = acteur.startGuard(c);
    if (refus) return { started: false, events: [Object.freeze({ type: 'ACTION_FAILED', agent: this.id, action: actionName, reason: 'START_GUARD:' + refus, t })], intent: null };
    this.current = { name: actionName, acteur, params: params || {}, t0: t, deadline: t + acteur.maxSeconds * this.deadlineFactor, memo: acteur.init ? acteur.init(c) : null };
    const ev = this._event('ACTION_STARTED', null, t);
    return { started: true, events: [ev], intent: acteur.intent(c) };
  }

  // Un pas : juge le monde réel. status = RUNNING | SUCCEEDED | FAILED | ABORTED | IDLE.
  step(state) {
    const t = state.tempsMatch;
    if (!this.current) return { status: 'IDLE', events: [], intent: null };
    const cur = this.current;
    const c = contexte(state, this.agent, cur.params);
    c.memo = cur.memo;
    const fin = (status, type, reason) => { const ev = this._event(type, reason, t); this.current = null; return { status, events: [ev], intent: null }; };
    if (cur.acteur.successGuard(c)) return fin('SUCCEEDED', 'ACTION_SUCCEEDED', null);
    const echec = cur.acteur.failGuard ? cur.acteur.failGuard(c) : null;
    if (echec) return fin('FAILED', 'ACTION_FAILED', echec);
    const abandon = cur.acteur.abortGuard(c);
    if (abandon) return fin('ABORTED', 'ACTION_ABORTED', abandon);
    if (t > cur.deadline + 1e-9) return fin('FAILED', 'ACTION_FAILED', 'TIMEOUT');
    return { status: 'RUNNING', events: [], intent: cur.acteur.intent(c) };
  }

  cancel(state, reason) {
    if (!this.current) return { status: 'IDLE', events: [], intent: null };
    const ev = this._event('ACTION_ABORTED', reason || 'CANCELLED', state.tempsMatch);
    this.current = null;
    return { status: 'ABORTED', events: [ev], intent: null };
  }
}

// Exécute un plan étape par étape. Les effets prédits ne sont enregistrés
// (`confirmedEffects`) que si l'étape a RÉELLEMENT réussi ; une étape échouée
// arrête le plan (`status: 'FAILED'`) et demande une replanification.
class PlanRunner {
  constructor(agent, steps, options = {}) {
    this.executor = new ActionExecutor(agent, options);
    this.steps = steps.slice();
    this.index = 0;
    this.confirmedEffects = {};
    this.events = [];
    this.status = 'PENDING';
  }
  // Renvoie l'intention du pas courant (ou null) ; à transmettre au moteur.
  step(state) {
    if (this.status === 'DONE' || this.status === 'FAILED' || this.status === 'ABORTED') return null;
    let intent = null;
    for (let garde = 0; garde < 4; garde++) {
      if (!this.executor.busy) {
        if (this.index >= this.steps.length) { this.status = 'DONE'; return null; }
        const r = this.executor.start(this.steps[this.index], state);
        this.events.push(...r.events);
        if (!r.started) { this.status = 'FAILED'; return null; }
        intent = r.intent; this.status = 'RUNNING';
      }
      const s = this.executor.step(state);
      this.events.push(...s.events);
      if (s.status === 'RUNNING') return s.intent || intent;
      if (s.status === 'SUCCEEDED') {
        Object.assign(this.confirmedEffects, PAR_NOM[this.steps[this.index]].effects);
        this.index++;
        continue; // enchaîne l'étape suivante dans le même pas
      }
      this.status = s.status === 'ABORTED' ? 'ABORTED' : 'FAILED';
      return null;
    }
    return intent;
  }
}

module.exports = { ActionExecutor, PlanRunner, ACTEURS };

  };
  defs["actions.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, catalogue d'actions de PLANIFICATION A01–A15 (RM4-G06).
 *
 * Source : docs/SIMULATION_V4/05_CATALOGUE_GOALS_ACTIONS.md §3 (le test
 * server/test-v4-actions.js vérifie identifiants et noms). Les effets sont des
 * effets PRÉDITS, jamais une écriture dans le moteur : l'exécuteur (RM4-G07)
 * valide chaque étape par un événement réel. Une action « illégale mais
 * rentable » n'existe pas : l'illégalité est exclue par les PRÉCONDITIONS.
 * Les faits utilisés sont ceux de l'ontologie canonique (facts.js).
 *
 * `base` : paramètres de coût (voir action-cost.js) — HYPOTHÈSES à calibrer.
 * Zéro Date.now() / Math.random().
 */
'use strict';

const { FACT_NAMES } = require('./facts.js');

// Le couloir de soutien appartient à un PORTEUR : quand je prends le ballon (A07) il
// n'est plus connu (SAFE_SUPPORT_LANE=false) et un soutien (A13/A14) n'est jamais
// planifié pour moi-même quand je porte déjà (HAS_BALL=false exigé).
// id doc, nom, préconditions, effets prédits, coût de base, loi/vérification physique.
const A = (id, name, preconditions, effects, base, law, verify) =>
  Object.freeze({ id, name, preconditions: Object.freeze(preconditions), effects: Object.freeze(effects), base: Object.freeze(base), law, verify });

const ACTIONS = Object.freeze([
  A('A01', 'GET_ONSIDE', { SELF_GROUNDED: false, SELF_ONSIDE: false }, { SELF_ONSIDE: true },
    { meters: 'ligne', fatigue: 0.1, loss: 0, fault: 0.05 }, 'loi 11/16 : retour derrière la ligne du ballon', 'coordonnées franchissent la ligne légale'),
  A('A02', 'GET_UP', { SELF_GROUNDED: true }, { SELF_GROUNDED: false, SELF_AVAILABLE: true },
    { fixed: 1.2, fatigue: 0.15, loss: 0, fault: 0.02 }, 'loi 14 : le joueur au sol se relève', 'auSol === 0'),
  A('A03', 'MOVE_TO_RUCK', { SELF_AVAILABLE: true, SELF_BOUND: false, SELF_ONSIDE: true, SELF_AT_RUCK: false, BALL_AT_RUCK: true }, { SELF_AT_RUCK: true },
    { meters: 'ruck', fatigue: 0.2, loss: 0, fault: 0.04 }, 'loi 15 : arrivée par la porte', 'distance <= tolérance, chemin légal'),
  A('A04', 'APPROACH_FROM_GATE', { SELF_AVAILABLE: true, SELF_ONSIDE: true, SELF_AT_RUCK: false, BALL_AT_RUCK: true, SELF_BOUND: false }, { SELF_AT_RUCK: true },
    { meters: 'ruck', fatigue: 0.25, loss: 0, fault: 0.01, extra: 0.6 }, 'loi 15 : entrée par la porte, jamais de côté', 'trajectoire respecte la porte d\'entrée'),
  A('A05', 'BIND_RUCK', { SELF_AT_RUCK: true, SELF_ONSIDE: true, SELF_GROUNDED: false, SELF_BOUND: false }, { SELF_BOUND: true },
    { fixed: 0.8, fatigue: 0.2, loss: 0, fault: 0.06 }, 'loi 15 : liaison à un coéquipier ou à un adversaire', 'événement de liaison valide'),
  A('A06', 'CLEAR_OUT_LEGALLY', { SELF_BOUND: true, BREAKDOWN_CONTEST_ACTIVE: true }, { BREAKDOWN_CONTEST_ACTIVE: false },
    { fixed: 1.5, fatigue: 0.35, loss: 0.15, fault: 0.1 }, 'loi 15 : nettoyage sans jeu dangereux', 'contest moteur résolu'),
  // Gratter (loi 14 : debout, venu de son côté, avant que le ruck ne soit formé). Effet PRÉDIT : mains sur le ballon ; le moteur
  // seul constate s'il y parvient, puis tranche la récupération selon les caractéristiques (jamais un turnover écrit par l'agent).
  A('A67', 'JACKAL_BALL', { SELF_AT_RUCK: true, SELF_ONSIDE: true, SELF_GROUNDED: false, SELF_BOUND: false, OPPONENT_POSSESSION: true }, { SELF_CONTESTING: true },
    { fixed: 0.6, fatigue: 0.2, loss: 0, fault: 0.08 }, 'lois 14 et 15 : jouer le ballon debout, de son côté, avant la formation du ruck', 'mains sur le ballon constatées par le moteur'),
  A('A07', 'SECURE_BALL', { SELF_AT_RUCK: true, BALL_AVAILABLE: true, TEAM_POSSESSION: true, SELF_GROUNDED: false, SELF_BOUND: false }, { HAS_BALL: true, POSSESSION_SECURED: true, SAFE_SUPPORT_LANE: false },
    { fixed: 0.8, fatigue: 0.1, loss: 0.1, fault: 0.03 }, 'loi 15 : ballon jouable seulement', 'carrierId exact'),
  A('A08', 'PASS_TO_10', { HAS_BALL: true, PASS_LANE_10_OPEN: true, RECEIVER_OPEN: true }, { DISTRIBUTED: true, HAS_BALL: false },
    { fixed: 0.7, fatigue: 0.05, loss: 0.06, fault: 0.03 }, 'loi 11 : passe en arrière ou latérale', 'trajectoire et réception du 10'),
  A('A09', 'PASS_TO_POD', { HAS_BALL: true, PASS_LANE_POD_OPEN: true }, { DISTRIBUTED: true, HAS_BALL: false },
    { fixed: 0.7, fatigue: 0.05, loss: 0.1, fault: 0.03, extra: 0.8 }, 'loi 11 : passe en arrière ou latérale', 'réception par un joueur du pod'),
  A('A10', 'PASS_TO_OUTSIDE', { HAS_BALL: true, SAFE_SUPPORT_LANE: true }, { DISTRIBUTED: true, HAS_BALL: false },
    { fixed: 0.9, fatigue: 0.05, loss: 0.12, fault: 0.03, extra: 0.5 }, 'loi 11 : passe en arrière ou latérale', 'réception légale à l\'extérieur'),
  A('A11', 'RUN_INTO_GAP', { HAS_BALL: true, GAP_NEARBY: true }, { GAP_NEARBY: false },
    { meters: 'gap', fatigue: 0.3, loss: 0.2, fault: 0.02 }, 'loi 9 : plaquage légal attendu', 'métrique de franchissement'),
  A('A12', 'FIX_DEFENDER', { HAS_BALL: true }, { GAP_NEARBY: true },
    { fixed: 1.0, fatigue: 0.2, loss: 0.15, fault: 0.0 }, null, 'direction et engagement du défenseur observés'),
  A('A13', 'RUN_SUPPORT_INSIDE', { SELF_AVAILABLE: true, SELF_ONSIDE: true, TEAM_POSSESSION: true, HAS_BALL: false }, { SAFE_SUPPORT_LANE: true },
    { meters: 'ballon', fatigue: 0.25, loss: 0, fault: 0.02 }, 'loi 10 : rester en jeu derrière le porteur', 'position au temps du contact'),
  A('A14', 'RUN_SUPPORT_OUTSIDE', { SELF_AVAILABLE: true, SELF_ONSIDE: true, TEAM_POSSESSION: true, HAS_BALL: false }, { SAFE_SUPPORT_LANE: true },
    { meters: 'ballon', fatigue: 0.3, loss: 0, fault: 0.02, extra: 0.4 }, 'loi 10 : rester en jeu derrière le porteur', 'position au temps de la passe'),
  A('A15', 'HOLD_WIDTH', { SELF_AVAILABLE: true, SELF_ONSIDE: true }, { SELF_WIDE: true },
    { fixed: 0.6, fatigue: 0.05, loss: 0, fault: 0.0 }, null, 'bande latérale tenue'),
  A('A23', 'KICK_FOR_TERRITORY', { HAS_BALL: true, SELF_ONSIDE: true, SELF_GROUNDED: false }, { BALL_IN_FLIGHT: true, HAS_BALL: false },
    { fixed: 0.9, fatigue: 0.1, loss: 0.35, fault: 0.02 }, 'loi 10/18 : pied légal, touche directe seulement des 22 m', 'coup de pied réel du moteur, ballon en vol'),
  // A16–A19 ne sont pas encore codées ; A20 est ajoutée avec son acteur physique (RM4-G11).
  A('A20', 'TACKLE_CARRIER', { SELF_AVAILABLE: true, SELF_ONSIDE: true, OPPONENT_POSSESSION: true }, { TRY_PREVENTED: true, BREAKDOWN_CONTEST_ACTIVE: true },
    { meters: 'ballon', fatigue: 0.35, loss: 0, fault: 0.08 }, 'loi 9/14 : plaquage légal, jamais hors-jeu', 'plaquage RÉUSSI compté par le moteur pour ce joueur'),
]);

const PAR_NOM = Object.freeze(Object.fromEntries(ACTIONS.map((a) => [a.name, a])));
const FAITS_VALIDES = new Set(FACT_NAMES);

module.exports = { ACTIONS, PAR_NOM, FAITS_VALIDES };

  };
  defs["agent-context.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, croyances locales d'UN agent (RM4-G04).
 *
 * AgentContext tient la mémoire d'un seul joueur : ce qu'il a vu, quand, et ce
 * qu'il a entendu de ses partenaires. Il ne lit l'état du match que par
 * observe() (vue partielle) et ne le modifie jamais. Deux agents ont donc des
 * croyances différentes dès que leurs positions diffèrent. Aucune mémoire
 * partagée entre agents, aucun coordinateur.
 *
 *  - délai de réaction : l'observation n'est rafraîchie que tous les
 *    `reactionDelay` secondes ; entre deux rafraîchissements, l'agent agit sur
 *    sa dernière observation (son âge grandit) ;
 *  - mémoire : une entité non vue garde sa dernière position, avec son âge et une
 *    confiance qui décroît ; au-delà de `memorySeconds` elle est oubliée ;
 *  - appels adressés : via LocalCommunication.hear() (auteur, âge, confiance).
 * Zéro Date.now() / Math.random().
 */
'use strict';

const { observe, normaliserParams } = require('./perception.js');
const { ecoute } = require('./personality.js');

// LECTURE DE LA TRAJECTOIRE d'un coup de pied : le joueur estime le point de chute avec une erreur qui dépend de SA lecture
// du jeu (car.lectureJeu, 0-100 ; absente : 60) : jusqu'à ~7 m au départ du pied, puis elle se resserre à mesure que le
// ballon redescend (25 % de l'erreur initiale à la chute). Même direction d'erreur pendant tout le coup de pied (fonction
// pure de l'agent et du point réel : pas de hasard du match consommé). Hypothèses d'ingénierie à calibrer.
const ERREUR_CHUTE_MAX = 7;
function lireChute(chute, id, car) {
  const lecture = car && typeof car.lectureJeu === 'number' ? car.lectureJeu : 60;
  const reste = typeof chute.reste === 'number' ? Math.max(0, Math.min(1, chute.reste)) : 1;
  const amp = ERREUR_CHUTE_MAX * Math.max(0, Math.min(1, 1 - lecture / 100)) * (0.25 + 0.75 * reste);
  let h = 0x811c9dc5;
  const cle = String(id) + '|' + Math.round(chute.x * 2) + '|' + Math.round(chute.y * 2);
  for (let i = 0; i < cle.length; i++) { h ^= cle.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  const u = (h >>> 0) / 4294967296, v = ((Math.imul(h, 0x2c1b3c6d) >>> 0) >>> 0) / 4294967296;
  const r = amp * u, a = 2 * Math.PI * v;
  return { x: +(chute.x + r * Math.cos(a)).toFixed(2), y: +(chute.y + r * Math.sin(a)).toFixed(2),
    resteS: typeof chute.resteS === 'number' ? chute.resteS : null };
}

const DEFAUTS_CONTEXTE = Object.freeze({ reactionDelay: 0.2, memorySeconds: 6 });

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o)) deepFreeze(v); }
  return o;
}
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const r3 = (v) => Math.round(v * 1000) / 1000;

class AgentContext {
  constructor(agent, params = {}) {
    if (!agent || (agent.team !== 'A' && agent.team !== 'B') || !Number.isInteger(agent.numero)) throw new TypeError('agent invalide');
    this.agent = { team: agent.team, numero: agent.numero };
    this.id = agent.team + agent.numero;
    this.params = Object.assign({}, DEFAUTS_CONTEXTE, normaliserParams(params));
    for (const k of ['reactionDelay', 'memorySeconds']) {
      const v = params[k] === undefined ? this.params[k] : params[k];
      if (!Number.isFinite(v) || v < 0) throw new RangeError('paramètre invalide : ' + k);
      this.params[k] = v;
    }
    this.lastObsT = null;
    this.mem = { ball: null, teammates: {}, opponents: {}, phase: null, possession: null, score: null, ruck: null };
    this.heard = [];
    // Gel de la photo des croyances : actif par défaut (tests, garde-fou contre toute écriture) ; le jeu peut le désactiver (gel: false)
    // car il coûte plus d'un cinquième du temps de calcul d'un match.
    this.gel = params.gel !== false;
  }

  // Met à jour les croyances à partir de l'état (lecture seule) puis renvoie
  // une photo gelée. `comm` (LocalCommunication) est facultatif.
  update(state, comm) {
    const t = state.tempsMatch;
    const equipe = this.agent.team === 'A' ? state.equipeA : state.equipeB;
    const moi = equipe.find(j => j.numero === this.agent.numero);
    if (!moi) throw new RangeError('agent introuvable : ' + this.id);
    // Délai de réaction : fixé par le test (`reactionDelay`) ou, en mode `lectureAuto`, lu dans la lecture du
    // jeu du joueur (60 → 0,20 s ; 85 → 0,15 s ; 40 → 0,24 s). Caractéristique individuelle, pas réglage d'équipe.
    if (this.params.lectureAuto && moi.car && typeof moi.car.lectureJeu === 'number') {
      this.params.reactionDelay = Math.max(0.1, Math.min(0.35, 0.32 - 0.002 * moi.car.lectureJeu));
    }
    const doitObserver = this.lastObsT === null || t - this.lastObsT >= this.params.reactionDelay - 1e-9;
    let obs = null;
    if (doitObserver) {
      // Regard : vers le dernier ballon connu (trace récente), sinon dans l'axe du corps.
      let gaze;
      if (this.mem.ball && t - this.mem.ball.seenAt <= 2) {
        gaze = Math.atan2(this.mem.ball.y - moi.y, this.mem.ball.x - moi.x);
      }
      // Un PORTEUR balaie le terrain avant de jouer (têtes levées) : champ de vision complet.
      const porteur = state.ball?.carrierTeam === this.agent.team && state.ball.carrierNumber === this.agent.numero;
      // Ballon perdu de vue depuis plus de 1,5 s (après au moins une observation) : le joueur tourne la tête et balaie le terrain pour le retrouver (il ne reste
      // plus planté à regarder devant lui, ballon « inconnu », pendant que le jeu se déroule ailleurs).
      const cherche = this.lastObsT !== null && (!this.mem.ball || t - this.mem.ball.seenAt > 1.5);
      const pv = Object.assign({}, this.params, gaze === undefined ? {} : { gaze }, porteur || cherche ? { fovDeg: 360 } : {});
      obs = observe(state, this.agent, pv);
      this.lastObsT = t;
      const m = this.mem;
      if (obs.vus.ball) m.ball = Object.assign({}, obs.vus.ball, { seenAt: t });
      // Une entité vue est rafraîchie ; une entité non vue garde sa dernière trace.
      for (const [id, e] of Object.entries(obs.vus.teammates)) m.teammates[id] = Object.assign({}, e, { seenAt: t });
      for (const [id, e] of Object.entries(obs.vus.opponents)) m.opponents[id] = Object.assign({}, e, { seenAt: t });
      if (obs.vus.ruck) m.ruck = Object.assign({}, obs.vus.ruck, { seenAt: t }); else if (obs.phase !== 'RUCK') m.ruck = null;
      m.phase = obs.phase; m.possession = obs.possession; m.score = obs.score ? { A: obs.score.A, B: obs.score.B } : null;
      m.dropInterdit = obs.dropInterdit || null; // loi 8.29, signal de l'arbitre
      if (Number.isFinite(obs.rayonPlaquage)) m.rayonPlaquage = obs.rayonPlaquage; // distance de plaquage du moteur
      if (Number.isFinite(obs.perteVitesseFatigue)) m.perteVitesseFatigue = obs.perteVitesseFatigue; // physique de la fatigue du moteur
      if (Number.isFinite(obs.dureeMatch)) m.dureeMatch = obs.dureeMatch; // la durée du match est connue de tous (tableau d'affichage)
    }
    // Proprioception : on connaît toujours sa propre position exacte.
    if (comm) {
      const entendus = comm.hear({ listenerId: this.id, team: this.agent.team, x: moi.x, y: moi.y, time: t,
        available: !(moi.auSol > 0) && !(moi.sinBin > 0),
        // Concentration (RM4-G47b) : un joueur distrait n'entend un appel que de plus près ; neutre ou absent : portée inchangée.
        hearing: ecoute(moi.car ? moi.car.concentration : null) });
      for (const h of entendus) this.heard.push(h);
    }
    const mem = this.params.memorySeconds;
    const vieux = (seenAt) => t - seenAt > mem + 1e-9;
    for (const k of ['teammates', 'opponents']) for (const id of Object.keys(this.mem[k])) if (vieux(this.mem[k][id].seenAt)) delete this.mem[k][id];
    if (this.mem.ball && vieux(this.mem.ball.seenAt)) this.mem.ball = null;
    if (this.mem.ruck && vieux(this.mem.ruck.seenAt)) this.mem.ruck = null;
    this.heard = this.heard.filter((h) => t - h.heardAt <= mem);

    const confiance = (e) => r3(clamp01(mem === 0 ? 1 : 1 - (t - e.seenAt) / mem));
    const fiche = (e) => ({ lastSeen: { x: e.x, y: e.y }, age: r3(t - e.seenAt), confidence: confiance(e) });
    const ballon = this.mem.ball
      ? Object.assign(fiche(this.mem.ball), { state: this.mem.ball.state, owner: this.mem.ball.owner,
        chute: this.mem.ball.chute ? lireChute(this.mem.ball.chute, this.id, moi.car) : null })
      : { lastSeen: null, age: null, confidence: 0, state: null, owner: null, chute: null };
    const mates = {}, adv = {};
    for (const id in this.mem.teammates) {
      const e = this.mem.teammates[id];
      mates[id] = { lastSeen: { x: e.x, y: e.y }, age: r3(t - e.seenAt), confidence: confiance(e),
        numero: e.numero, vx: e.vx, vy: e.vy, available: e.available, kickOffside: e.kickOffside, recovery: e.recovery, lie: !!e.lie, fatigue: typeof e.fatigue === 'number' ? e.fatigue : 0, qualites: e.qualites || null };
    }
    const b = this.mem.ball;
    for (const id in this.mem.opponents) {
      const e = this.mem.opponents[id];
      const dBalle = b ? Math.hypot(e.x - b.x, e.y - b.y) : 40;
      adv[id] = { lastSeen: { x: e.x, y: e.y }, age: r3(t - e.seenAt), confidence: confiance(e),
        numero: e.numero, vx: e.vx, vy: e.vy, available: e.available, kickOffside: e.kickOffside, recovery: e.recovery, qualites: e.qualites || null,
        lie: !!e.lie, fatigue: typeof e.fatigue === 'number' ? e.fatigue : 0, // lié au regroupement, essoufflé : cela se voit
        threat: r3(clamp01(1 - dBalle / 40)) };
    }
    const photo = {
      t, agent: this.agent, observedAt: this.lastObsT, refreshed: doitObserver,
      self: { x: moi.x, y: moi.y, orientation: moi.orientation || 0, grounded: moi.auSol > 0, available: !(moi.auSol > 0) && !(moi.sinBin > 0), lie: !!moi._lie, gratte: !!moi._gratte, releve: moi.solVisuel > 0 ? moi.solVisuel : 0, // releve : temps qu'il me faut pour me relever d'un plaquage
       
        sensAttaque: moi.sensAttaque, jeuPied: moi.jeuPied, adresse: moi.adresse, vitesse: moi.vitesse, passe: moi.passe, kickOffside: moi.horsJeuKick > 0,
        fatigue: typeof moi.fatigue === 'number' ? moi.fatigue : 0, // SA fatigue réelle (moteur de fatigue, doc 22) : il la ressent
        car: moi.car ? Object.assign({}, moi.car) : null, gestes: moi.gestes ? Object.assign({}, moi.gestes) : null },
      ball: ballon, teammates: mates, opponents: adv,
      ruck: this.mem.ruck ? { ballAvailable: this.mem.ruck.ballAvailable, defendersCommitted: this.mem.ruck.defendersCommitted,
        attackersCommitted: this.mem.ruck.attackersCommitted ?? 0,
        age: +(t - this.mem.ruck.seenAt).toFixed(3), confidence: +clamp01(mem === 0 ? 1 : 1 - (t - this.mem.ruck.seenAt) / mem).toFixed(3) } : null,
      phase: this.mem.phase, possession: this.mem.possession, score: this.mem.score, dureeMatch: this.mem.dureeMatch ?? null, rayonPlaquage: this.mem.rayonPlaquage ?? null, perteVitesseFatigue: this.mem.perteVitesseFatigue ?? null, dropInterdit: this.mem.dropInterdit || null,
      heard: this.heard.map((h) => ({ id: h.id, from: h.from, kind: h.kind, toId: h.toId, phaseId: h.phaseId, age: +(t - h.heardAt).toFixed(3), confidence: h.confidence, replyTo: h.replyTo })),
      omniscient: !!this.params.omniscient,
    };
    return this.gel ? deepFreeze(photo) : photo;
  }
}

module.exports = { AgentContext, DEFAUTS_CONTEXTE };

  };
  defs["agent-controller.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, contrôleur d'UN joueur : GoalBasedRugbyAgent (RM4-G08).
 *
 * Boucle PERCEIVE → UPDATE → SELECT_GOAL → PLAN → ACT → MONITOR, à l'échelle
 * d'un SEUL joueur. Aucun accès aux autres agents, aucun état partagé, aucun
 * coordinateur : le contrôleur ne connaît que ses croyances (AgentContext), son
 * profil et le plan de jeu en lecture seule.
 *
 *  - la décision (but + plan) est évaluée toutes les `decisionPeriod` secondes
 *    et sur événement urgent (changement de phase ou de possession, action
 *    terminée, appel entendu, précondition invalidée) ; l'exécution est suivie
 *    à chaque tick ;
 *  - replanification depuis les faits ACTUELS : un agent déjà au ruck ne
 *    recommence pas par MOVE_TO_RUCK ;
 *  - une action sans acteur ou échouée est écartée un moment (`banDuration`)
 *    pour ne pas boucler ; le but est alors tenu sans plan (HOLD) ;
 *  - tick() renvoie une INTENTION de mouvement ; c'est l'appelant qui la
 *    transmet au moteur (MatchEngine.setAgentIntent).
 * Zéro Date.now() / Math.random().
 */
'use strict';

const { AgentContext } = require('./agent-context.js');
const { GoalSelector } = require('./goal-selector.js');
const { ActionExecutor } = require('./action-executor.js');
const { planGoal, satisfies } = require('./goal-planner.js');
const { factsFromBeliefs, buildPlannerActions, feasibleActions } = require('./action-cost.js');
const { deriveSituation, profilePour } = require('./goals.js');
const { PAR_NOM } = require('./actions.js');
const { individualPlacement } = require('./individual-placement.js');
const { lirePorteur, lirePorteurParProjection, receveurPrefere } = require('./open-play.js');
const { LineoutMind } = require('./lineout-call.js');
const { choixPenalite } = require('./penalty-choice.js');
const { ScrumMind } = require('./scrum-call.js');
const {styleRuck, zoneRuck} = require('./style-ruck.js');
const { voix } = require('./personality.js');

// Condition de succès (faits désirés) de chaque but planifiable. Les autres
// buts (DEFEND, COVER_BACKFIELD...) n'ont pas encore d'actions A16+ : le but est
// tenu sans plan (HOLD).
const BUTS_PLANIFIABLES = Object.freeze({
  RECOVER_AND_REJOIN: { SELF_GROUNDED: false, SELF_AVAILABLE: true },
  BECOME_ONSIDE: { SELF_ONSIDE: true },
  CONTEST_BREAKDOWN: { SELF_CONTESTING: true }, // gratter : avoir les mains sur le ballon (constat moteur)
  SECURE_RUCK: { SELF_BOUND: true }, // sécuriser = se lier au-dessus du ballon ; le sortir est le but DISTRIBUTE_BALL
  COUNTER_RUCK: { SELF_BOUND: true }, // contre-ruck : se lier (BIND_RUCK) et pousser ; le moteur résout la poussée (loi 15.10)
  DISTRIBUTE_BALL: { DISTRIBUTED: true },
  SUPPORT_CARRIER: { SAFE_SUPPORT_LANE: true },
  // BE_PASS_OPTION relève du placement continu. Sans cible, ne pas lancer A15.
  PREVENT_TRY: { TRY_PREVENTED: true },
  GAIN_TERRITORY: { BALL_IN_FLIGHT: true },
});

// Appels que le joueur lance de lui-même selon son but (jamais un ordre).
const PAROLES_PAR_BUT = Object.freeze({ SUPPORT_CARRIER: 'SUPPORT', CONTEST_AERIAL_BALL: 'MINE', PREVENT_TRY: 'COVER' });

class GoalBasedRugbyAgent {
  constructor(agent, options = {}) {
    if (!agent || (agent.team !== 'A' && agent.team !== 'B') || !Number.isInteger(agent.numero)) throw new TypeError('agent invalide');
    this.agent = { team: agent.team, numero: agent.numero };
    this.id = agent.team + agent.numero;
    this.styleRuck = agent.numero === 9 ? styleRuck(options.profilsRuck?.[this.id],options.zonesRuck) : null;
    this.profile = profilePour(agent.numero, options.profile);
    // Sans délai imposé, chaque joueur réagit selon SA lecture du jeu (caractéristique individuelle).
    const auto = !(options.perception && options.perception.reactionDelay !== undefined);
    this.context = new AgentContext(agent, Object.assign({ reactionDelay: 0.2 }, options.perception));
    this.context.params.lectureAuto = auto;
    this.selector = new GoalSelector(agent, Object.assign({ profile: options.profile }, options.selector));
    this.executor = new ActionExecutor(agent, options.executor);
    if (options.acteurs) this.executor.acteurs = options.acteurs; // doublures de test (acteurs de ballon)
    this.playbook = Object.freeze(Object.assign({}, options.playbook));
    this.decisionPeriod = options.decisionPeriod ?? 0.4;
    this.banDuration = options.banDuration ?? 3;
    this.extraFacts = options.extraFacts || null; // (beliefs, facts) => faits perçus en plus (ex. couloir du pod)
    if (!(this.decisionPeriod > 0) || !(this.banDuration >= 0)) throw new RangeError('options invalides');
    this.goal = null;
    this.plan = null;            // { steps, index, cost, goal }
    this.lastDecisionT = null;
    this.lastKey = null;
    this.bans = new Map();       // nom d'action -> t de fin
    this.heardSeen = new Set();
    this.events = [];
    this.decisions = 0;
    this.spoke = new Set();
    this.replanRaison = null;
    this.pending = null;          // décision due non encore jouée : { since, urgent }
    this._forceDecision = false;
    this._intent = null; this._beliefs = null; this._sit = null;
    this.usePlacement = options.placement === true; // opt-in : le placement individuel conduit le joueur hors plan
    this.placement = null;
    this.openPlay = options.openPlay === true;
    this.projection = options.projection !== false; // G84 : le porteur choisit course, passe ou pied par projection (doc 21) ; FUNC-RM-032 : par défaut
    // Placement des défenseurs pendant le ruck décidé par l'agent (G54) ; false rétablit le créneau du moteur.
    this.ruckAgents = options.ruckAgents !== false;
    this.carrierDecision = null;
    this.wasCarrier = false;
    this.placementScope = options.placementScope || 'all'; // 'all' | 'defense' | 'attack' : quelles situations le placement conduit
    this.maxExpanded = options.maxExpanded ?? 128;
    this.lastExpansions = 0;
    this.touche = new LineoutMind(this.agent); // dialogue de touche : question du 9, avis du 10, appel entendu
    this.penalite = null; // { cle, choix } : MA décision de capitaine sur la pénalité en cours
    this.scrum = new ScrumMind(this.agent); // dialogue de mêlée : question du 9, avis du 10, annonce du 8
  }

  _push(type, t, extra) { const e = Object.freeze(Object.assign({ type, agent: this.id, t }, extra || {})); this.events.push(e); return e; }

  hear() { return this.context.heard; } // ce qui a été entendu ; informe la perception, n'impose aucun plan

  _faits(beliefs, sit) {
    const f = factsFromBeliefs(beliefs, sit);
    return this.extraFacts ? Object.assign({}, f, this.extraFacts(beliefs, f)) : f;
  }

  _planifier(beliefs, sit, raison) {
    const t = beliefs.t;
    const cible = BUTS_PLANIFIABLES[this.goal];
    if (!cible) { this.plan = null; return false; }
    const faits = this._faits(beliefs, sit);
    const base = Object.assign({}, faits);
    for (const k of Object.keys(cible)) if (!(k in base)) base[k] = false;
    if (satisfies(base, cible)) { this.plan = null; return false; }
    const actions = feasibleActions(base, buildPlannerActions(beliefs, this.profile, { situation: sit }))
      .filter((a) => !(this.bans.get(a.id) > t));
    const r = planGoal(base, cible, actions, { maxExpanded: this.maxExpanded });
    this.lastExpansions += r.expanded || 0;
    if (r.status !== 'OK') {
      this.plan = null;
      this._push('NO_PLAN', t, { goal: this.goal, status: r.status });
      // D08 : budget dépassé ou aucun plan -> position sûre (le moteur garde la conduite du joueur), jamais d'exception.
      if (r.status === 'BUDGET_EXCEEDED' || r.status === 'DEPTH_LIMIT') this._push('HOLD_SAFE_POSITION', t, { goal: this.goal, status: r.status });
      return false;
    }
    this.plan = { steps: r.steps, index: 0, cost: r.cost, goal: this.goal };
    this._push(raison === 'NEW' ? 'PLAN_CREATED' : 'PLAN_REPLANNED', t, { goal: this.goal, steps: r.steps.slice(), cost: +r.cost.toFixed(3), reason: raison });
    return true;
  }

  // Une étape est-elle encore possible dans les faits actuels ? (un fait connu et contredit l'invalide)
  // `enCours` : pour une action DÉJÀ démarrée, les faits qu'elle a pour effet de changer
  // (ex. SELF_AT_RUCK=faux avant MOVE_TO_RUCK) ne comptent plus : les atteindre, c'est réussir.
  _etapeValide(nom, faits, enCours) {
    const act = PAR_NOM[nom];
    return Object.entries(act.preconditions).every(([k, v]) => (enCours && k in act.effects) || !(k in faits) || faits[k] === v);
  }

  // Un pas complet de la boucle (usage d'un agent seul) ; un scheduler utilise plutôt
  // observe() puis, s'il accorde la décision, decide() puis act() (voir agent-scheduler.js).
  // opts.decide === false : la décision due est reportée (pending) au lieu d'être jouée.
  tick(state, comm, opts = {}) {
    const mark = this.events.length;
    this.observe(state, comm);
    if (this.pending && opts.decide !== false) this.decide(state);
    this.act(state);
    if (comm) this.maybeSpeak(comm, state, this._beliefs);
    return { intent: this._intent, goal: this.goal, plan: this.plan ? { steps: this.plan.steps.slice(), index: this.plan.index } : null,
      events: this.events.slice(mark), beliefs: this._beliefs, pending: this.pending };
  }

  // PERCEIVE + UPDATE + MONITOR (peu coûteux, à chaque tick). Marque une décision due (`pending`).
  observe(state, comm) {
    const t = state.tempsMatch;
    this._intent = null;
    const beliefs = this.context.update(state, comm);
    const sit = deriveSituation(beliefs);
    if (this.styleRuck) {
      // Uniquement si je récupère directement le ballon de mon propre ruck.
      const porteur = state.phase === 'PORTE' && state.ball?.carrierTeam === this.agent.team
        && state.ball.carrierNumber === this.agent.numero;
      if (!porteur) this.sortieRuck = null;
      else if (this.bandeRuck) this.sortieRuck = this.styleRuck[this.bandeRuck];
      this.bandeRuck = state.phase === 'RUCK' && state.possession === this.agent.team
        ? zoneRuck(state.ruck?.x,sit.sens) : null;
    }
    this._beliefs = beliefs; this._sit = sit;
    if (beliefs.self && typeof beliefs.self.fatigue === 'number') this.profile.fatigue = beliefs.self.fatigue; // doc 22 : sa fatigue réelle
    if (Number.isFinite(beliefs.perteVitesseFatigue)) this.profile.perteVitesseFatigue = beliefs.perteVitesseFatigue; // physique du moteur, pas une copie
    // Appels reçus nouveaux : événement « urgent » pour réévaluer (sans imposer de plan).
    let appelNouveau = false;
    for (const h of beliefs.heard) {
      const cle = h.from + ':' + h.kind + ':' + (t - h.age).toFixed(2);
      if (!this.heardSeen.has(cle)) { this.heardSeen.add(cle); appelNouveau = true; }
    }
    const reception = this.openPlay && sit.aLeBallon && !this.wasCarrier;
    this.wasCarrier = sit.aLeBallon;
    if (!sit.aLeBallon) this.carrierDecision = null;
    // Ce que je VOIS du ballon fait partie de l'événement : le ballon en l'air qui est attrapé, ou qui change de porteur,
    // me fait réévaluer mon but sur-le-champ (comme un changement de phase), au lieu d'attendre ma prochaine décision.
    const cle = beliefs.phase + '|' + beliefs.possession + '|' + (beliefs.ball ? (beliefs.ball.state || '') + (beliefs.ball.owner || '') : '');
    const urgent = (this.lastKey !== null && cle !== this.lastKey) || reception || appelNouveau || this._forceDecision;
    this.lastKey = cle;

    // MONITOR de l'action en cours (chaque tick, sur le monde réel)
    // Précondition invalidée PENDANT l'action (ex. le 10 est désormais couvert) : on l'abandonne et on replanifie.
    if (this.executor.busy && this.plan && this.executor.current && this.executor.current.name === this.plan.steps[this.plan.index]
      && !this._etapeValide(this.executor.current.name, this._faits(beliefs, sit), true)) {
      for (const e of this.executor.cancel(state, 'PRECONDITION_INVALID').events) this.events.push(e);
      this.plan = null;
      this.replanRaison = 'PRECONDITION_INVALID';
      this._forceDecision = true;
    }
    if (this.executor.busy) {
      const s = this.executor.step(state);
      for (const e of s.events) this.events.push(e);
      this._intent = s.intent;
      if (s.status === 'SUCCEEDED' && this.plan) {
        this.plan.index++;
        if (this.plan.index >= this.plan.steps.length) { this._push('PLAN_COMPLETED', t, { goal: this.goal }); this.plan = null; }
        this._forceDecision = true; // décision fraîche après une action terminée
      } else if (s.status === 'FAILED' || s.status === 'ABORTED') {
        // Un plaquage abandonné parce que le porteur a donné le ballon (plus de porteur, passe en vol) n'est pas un échec de
        // MON geste : je glisse sur le receveur dès qu'il l'a, sans m'interdire de plaquer. Un plaquage manqué garde son délai.
        const passeDonnee = s.status === 'ABORTED' && s.events[0].action === 'TACKLE_CARRIER' && s.events[0].reason === 'NO_CARRIER';
        if (!passeDonnee) this.bans.set(s.events[0].action, t + this.banDuration);
        this.plan = null;
        this._forceDecision = true;
      }
    }
    const due = this.lastDecisionT === null || this._forceDecision || urgent || t - this.lastDecisionT >= this.decisionPeriod - 1e-9;
    if (due) {
      const dejaUrgent = this.pending ? this.pending.urgent : false;
      this.pending = { since: this.pending ? this.pending.since : t,
        urgent: dejaUrgent || urgent || this._forceDecision || this.lastDecisionT === null,
        reception: sit.aLeBallon && (reception || this.pending?.reception === true) };
    }
    return this.pending;
  }

  // SELECT_GOAL + PLAN (coûteux : accordé par le scheduler ou par tick()).
  decide(state) {
    // D08 : une erreur de décision ne bloque jamais le tick, mais elle est JOURNALISÉE (DECISION_ERROR)
    // et comptée : les tests de match exigent zéro DECISION_ERROR.
    try { this._decide(state); } catch (err) {
      this.pending = null; this._forceDecision = false; this.plan = null; this.lastDecisionT = state.tempsMatch;
      this._push('DECISION_ERROR', state.tempsMatch, { message: String(err && err.message) });
      this.errors = (this.errors || 0) + 1;
    }
  }
  _decide(state) {
    const t = state.tempsMatch, beliefs = this._beliefs, sit = this._sit;
    this.decisions++;
    this.lastDecisionT = t;
    this.pending = null;
    this._forceDecision = false;
    this.lastExpansions = 0;
    const choix = this.selector.select(beliefs, this.playbook);
    for (const e of choix.events) this.events.push(e);
    const but = choix.goal;
    const butChange = but !== this.goal;
    this.goal = but;
    if (butChange) {
      // Un plaquage engagé n'est pas lâché parce que le but défensif change de nom (DEFEND <-> PREVENT_TRY...) :
      // seuls un but de sécurité personnelle ou la fin de la possession adverse l'interrompent.
      const plaquageEnCours = this.executor.busy && this.executor.current.name === 'TACKLE_CARRIER'
        && but !== 'BECOME_ONSIDE' && but !== 'RECOVER_AND_REJOIN' && this._sit.advPoss;
      // Une passe demandée au moteur n'est pas retirée parce que le but passe de DISTRIBUTE à RETAIN : tant que
      // je porte encore le ballon, la demande va à son terme (réussie, interceptée ou en-avant : le moteur tranche).
      const passeEnCours = this.executor.busy && /^PASS_TO/.test(this.executor.current.name) // le ballon est en l'air pendant la passe : plus « porteur », la demande va à son terme
        && but !== 'RECOVER_AND_REJOIN' && but !== 'BECOME_ONSIDE';
      if (this.executor.busy && !plaquageEnCours && !passeEnCours) { for (const e of this.executor.cancel(state, 'GOAL_CHANGED').events) this.events.push(e); this._intent = null; }
      this.plan = null;
    }
    if (this.openPlay) {
      this.carrierDecision = (this.projection ? lirePorteurParProjection : lirePorteur)(beliefs, sit, this.profile, this.playbook, this.sortieRuck);
      if (this.carrierDecision) this.sortieRuck = null;
      if (this.carrierDecision) this._push('OPEN_PLAY_CHOSEN', t, { goal: this.goal, ...this.carrierDecision });
    }
    if (this.usePlacement) {
      this.placement = individualPlacement(beliefs, this.goal, this.playbook, this.profile, this.openPlay);
      if (this.placement && !sit.aLeBallon) this._push('PLACEMENT_CHOSEN', t, { goal: this.goal, placement: this.placement.placementGoal, target: this.placement.target });
    }
    // Une offre de passe est un déplacement continu choisi par cet agent.
    // HOLD_WIDTH sans ordonnée échouait puis était banni pendant trois secondes.
    // RECEIVER_OPEN décrit le 10 vu par un passeur, pas ma propre disponibilité.
    const offre = this.goal === 'BE_PASS_OPTION' && this.placement && this.placementScope !== 'defense';
    if ((offre || this.carrierDecision || this.placement?.placementGoal === 'COVER_BREAK') && !this.executor.busy) this.plan = null;
    else if (!this.plan) { const r = this.replanRaison || 'NEW'; this.replanRaison = null; this._planifier(beliefs, sit, r); }
    else if (!this.executor.busy && !this._etapeValide(this.plan.steps[this.plan.index], this._faits(beliefs, sit))) {
      // Précondition invalidée AVANT de démarrer l'étape : replanification depuis les faits actuels.
      this._planifier(beliefs, sit, 'PRECONDITION_INVALID');
    }
  }

  // ACT : démarrer l'étape courante si rien n'est en cours ; renvoie l'intention courante.
  act(state) {
    const t = state.tempsMatch;
    if (!this.executor.busy && this.plan) {
      const nom = this.plan.steps[this.plan.index];
      const r = this.executor.start(nom, state);
      for (const e of r.events) this.events.push(e);
      if (r.started) this._intent = r.intent;
      else { this.bans.set(nom, t + this.banDuration); this.plan = null; this._forceDecision = true; }
    }
    // Le moteur valide le plaquage après la course de montée ou de couverture.
    const placement = this.placement?.placementGoal;
    const vaPlaquer = placement === 'PRESS_CARRIER' || placement === 'COVER_BREAK';
    if (this.usePlacement && !this.executor.busy && !this.plan && vaPlaquer
      && state.phase === 'PORTE' && !(this.bans.get('TACKLE_CARRIER') > t)) {
      const r = this.executor.start('TACKLE_CARRIER', state, this.openPlay ? { cible: this.placement.target } : undefined);
      for (const e of r.events) this.events.push(e);
      // Refus parce qu'il n'y a pas (encore) de porteur, ballon en vol : rien n'a été tenté, je ne m'interdis pas de plaquer ;
      // je plaquerai dès qu'il y aura un porteur. Les autres refus (hors-jeu, indisponible) gardent leur délai.
      if (r.started) this._intent = r.intent;
      else if (!r.events.some((e) => e.reason === 'START_GUARD:NO_CARRIER')) this.bans.set('TACKLE_CARRIER', t + 1);
    }
    // Une décision de ballon ne peut être émise que par le porteur actuel.
    const porteur = state.ball && state.ball.carrierTeam === this.agent.team && state.ball.carrierNumber === this.agent.numero;
    if (porteur && state.phase === 'PORTE' && this.carrierDecision && !this.executor.busy) {
      const { action, vers, kick, decalage, cibleY, cibleX, chistera } = this.carrierDecision;
      this._intent = { jeu: { action, vers, type: kick, decalage, cibleY, cibleX, chistera } };
      return this._intent;
    }
    // Sans décision de geste, le porteur publie quand même SON receveur préféré : si le moteur fait partir
    // une passe, c'est à ce joueur qu'il la donne (s'il est un receveur légal).
    if (porteur && state.phase === 'PORTE' && this.openPlay && this._beliefs && this._sit) {
      const vers = receveurPrefere(this._beliefs, this._sit, this.profile, this.playbook);
      if (vers) this._intent = Object.assign({}, this._intent, { receveur: vers });
    }
    if (this.openPlay && this.executor.current?.name === 'TACKLE_CARRIER' && vaPlaquer && this._intent) {
      this.executor.current.params.cible = this.placement.target;
    }
    const enDefense = state.possession !== this.agent.team;
    const dansPortee = this.placementScope === 'all' || (this.placementScope === 'defense') === enDefense;
    if (this.usePlacement && !this._intent && !this.executor.busy && !this.plan && this.placement && state.phase === 'PORTE' && !porteur && dansPortee) {
      this._intent = { tx: this.placement.target.x, ty: this.placement.target.y, vmaxFactor: this.placement.vmaxFactor, jeuCourant: this.openPlay };
    }
    // GRATTAGE TENU : j'ai choisi de contester et j'ai les mains sur le ballon (constat moteur) : je reste au-dessus et je
    // continue de le disputer jusqu'à ce que le moteur tranche ou qu'on me déblaye (je replanifie alors seul).
    if (!this._intent && !this.executor.busy && !this.plan && this.goal === 'CONTEST_BREAKDOWN' && state.phase === 'RUCK'
      && this._beliefs?.self?.gratte && this._sit?.pt) {
      this._intent = { tx: this._sit.pt.x - this._sit.sens * 0.6, ty: this._sit.pt.y, vmaxFactor: 0.5, contester: true };
    }
    // JOUER LE BALLON À LA SORTIE : j'ai choisi de distribuer ce ruck (DISTRIBUTE_BALL) ; je vais à la base du ballon, de mon
    // côté, et je le DEMANDE (ramasser). Le moteur me le remet si je suis libre et à portée ; sinon il va à un autre joueur.
    if (state.phase === 'RUCK' && !enDefense && this.goal === 'DISTRIBUTE_BALL' && this._sit?.pt && this._sit.onside) {
      if (!this._intent || !Number.isFinite(this._intent.tx)) {
        this._intent = Object.assign({}, this._intent, { tx: this._sit.pt.x - this._sit.sens * 0.8, ty: this._sit.pt.y, vmaxFactor: 1 });
      }
      this._intent = Object.assign({}, this._intent, { ramasser: true });
    }
    // Au ruck, ne pas écraser le replacement spécifique à la phase avec une
    // cible de plein jeu. L'offre de passe prend effet au retour en phase PORTE.
    // DÉFENSE AU RUCK (G54) : le défenseur se place lui-même (zones de garde, ligne, trou à boucher) au lieu du créneau que
    // lui attribuait le moteur. Ses cibles sont toutes derrière la ligne de hors-jeu (placement) ; hors-jeu, il n'a pas de
    // placement de défense mais le but BECOME_ONSIDE. Le moteur garde son placement pour qui n'a pas d'intention.
    if (this.usePlacement && this.ruckAgents && !this._intent && !this.executor.busy && !this.plan && this.placement
      && state.phase === 'RUCK' && enDefense && !porteur && this._sit && this._sit.onside) {
      this._intent = { tx: this.placement.target.x, ty: this.placement.target.y, vmaxFactor: this.placement.vmaxFactor, jeuCourant: false };
    }
    // Ballon au sol (coup de pied retombé, ballon échappé) : le joueur qui a CHOISI d'aller le disputer y court ; le moteur
    // ne désigne personne et décide seul qui le touche en premier.
    if (this.usePlacement && !porteur && state.phase === 'COUP_DE_PIED_JEU'
      && (this.placement?.placementGoal === 'RECOVER_LOOSE_BALL' || this.placement?.placementGoal === 'CONTEST_KICK')) {
      this._intent = { tx: this.placement.target.x, ty: this.placement.target.y, vmaxFactor: this.placement.vmaxFactor, jeuCourant: false };
    }
    // Touche : un avant qui a entendu « Touche, maul ! » demandera le maul s'il capte (le moteur tranche).
    if (state.phase === 'TOUCHE' && this.touche.demandeMaul()) this._intent = Object.assign({}, this._intent, { touche: 'MAUL' });
    // Mêlée : le 8 qui a ANNONCÉ son départ (« Neuf, j'y vais ! ») le demande au moteur, qui reste seul juge.
    if (state.phase === 'MELEE') { const dm = this.scrum.demandeMoteur(); if (dm) this._intent = Object.assign({}, this._intent, { melee: dm, meleeVers: this.scrum.receveurMoteur() }); }
    // Pénalité sifflée pour mon équipe et je porte le brassard : je choisis (après un temps de lecture).
    const pen = state.penalite;
    if (pen && pen.equipe === this.agent.team && pen.capitaine === this.agent.numero && this._beliefs) {
      const cle = pen.x.toFixed(1) + ':' + pen.y.toFixed(1);
      if (!this.penalite || this.penalite.cle !== cle) {
        const d = choixPenalite(this._beliefs, pen, this.playbook);
        this.penalite = { cle, choix: d.choix };
        this._push('PENALTY_CHOSEN', t, d);
      }
      this._intent = Object.assign({}, this._intent, { penalite: this.penalite.choix });
    } else if (!pen) this.penalite = null;
    return this._intent;
  }

  // Décide LOCALEMENT de parler selon son but ; renvoie le type d'appel émis ou null.
  maybeSpeak(comm, state, beliefs) {
    if (beliefs) {
      const me = (this.agent.team === 'A' ? state.equipeA : state.equipeB).find((j) => j.numero === this.agent.numero);
      const dispo = me && !(me.auSol > 0) && !(me.sinBin > 0) ? me : null;
      for (const e of this.scrum.etape(beliefs, state, comm, dispo, this.playbook)) {
        const { type, ...extra } = e;
        this._push(type, state.tempsMatch, extra);
      }
      for (const e of this.touche.etape(beliefs, state, comm, dispo, this.playbook)) {
        const { type, ...extra } = e;
        this._push(type, state.tempsMatch, extra);
        if (type === 'LINEOUT_CALLED' || type === 'LINEOUT_ADVICE' || type === 'LINEOUT_ASKED') this._push('SPOKE', state.tempsMatch, { kind: extra.appel || extra.avis || 'LINEOUT_ASK' });
      }
    }
    const kind = PAROLES_PAR_BUT[this.goal];
    if (!kind) return null;
    const cle = this.goal + ':' + Math.floor(state.tempsMatch / 3);
    if (this.spoke.has(cle)) return null;
    const me = (this.agent.team === 'A' ? state.equipeA : state.equipeB).find((j) => j.numero === this.agent.numero);
    if (!me || me.auSol > 0) return null;
    const r = comm.emit({ speakerId: this.id, team: this.agent.team, kind, x: me.x, y: me.y, time: state.tempsMatch, volume: voix(me.car ? me.car.communication : null) });
    if (r.accepted) { this.spoke.add(cle); this._push('SPOKE', state.tempsMatch, { kind }); return kind; }
    return null;
  }
}

module.exports = { GoalBasedRugbyAgent, BUTS_PLANIFIABLES, PAROLES_PAR_BUT };

  };
  defs["agent-scheduler.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, ordonnanceur des décisions d'agents (RM4-G09).
 *
 * Ce module ne choisit NI but, NI plan, NI position : il décide seulement
 * QUAND chaque agent a le droit de décider, pour borner le travail par tick.
 * Chaque agent reste seul maître de son but et de son plan (GoalBasedRugbyAgent) ;
 * il n'y a aucune affectation de rôle, aucun état d'équipe partagé.
 *
 *  - observation et suivi d'exécution : à CHAQUE tick pour chaque agent (bon marché) ;
 *  - décision (but + plan, coûteuse) : accordée dans la limite de `maxDecisionsPerTick`
 *    pour les décisions ordinaires, triées par ancienneté puis par la clé d'équité ci-dessous (aucune
 *    famine) ; les décisions URGENTES (phase, possession, appel entendu, action
 *    terminée) sont accordées sans attendre, jusqu'à `maxUrgentPerTick` ;
 *  - départs étalés : au premier tick, un agent décide à un offset tiré d'une permutation FIXE des numéros
 *    (rangEquite), IDENTIQUE pour A n et B n : l'équipe ne retarde personne, et l'ordre des postes (1 avant 15)
 *    non plus ;
 *  - équité du budget : à urgence et ancienneté égales, on départage par cette même permutation, puis on sert en
 *    premier l'équipe qui a PERDU le plus de départages jusque-là (décisions ordinaires reportées faute de budget ; à
 *    égalité, alternance par tick). Les décisions urgentes, qui suivent le déroulé du match (possession, appels), ne
 *    comptent pas : aucune équipe n'est toujours servie avant l'autre ;
 *  - budget ordinaire par défaut = nombre d'agents : il ne retarde plus aucune décision en match (+3 % de calcul
 *    mesuré, 56 000 décisions reportées par match avec l'ancien défaut de 6). Un test peut le resserrer ;
 *  - ordre stable A1..A15, B1..B15 pour l'exécution des actions et les appels vocaux ;
 *  - budget LOGIQUE (décisions, expansions de recherche) : jamais de Date.now() ni
 *    d'horloge pour décider ; le coût CPU se mesure hors simulation (tests).
 */
'use strict';

const { GoalBasedRugbyAgent } = require('./agent-controller.js');

const cleOrdre = (a) => (a.agent.team === 'A' ? 0 : 100) + a.agent.numero;
// Permutation fixe de 1..15 (7 est premier avec 16) : 7 -> 1, 14 -> 2, 5 -> 3, ... Ni hasard ni ordre des postes.
const rangEquite = (numero) => (numero * 7) % 16;

class AgentScheduler {
  constructor(agents, options = {}) {
    if (!Array.isArray(agents) || !agents.length) throw new TypeError('agents requis');
    this.agents = agents.slice().sort((a, b) => cleOrdre(a) - cleOrdre(b));
    if (new Set(this.agents.map((a) => a.id)).size !== this.agents.length) throw new RangeError('agent en double');
    this.maxDecisionsPerTick = options.maxDecisionsPerTick ?? this.agents.length;
    this.maxUrgentPerTick = options.maxUrgentPerTick ?? this.agents.length;
    this.period = options.period ?? this.agents[0].decisionPeriod;
    for (const k of ['maxDecisionsPerTick', 'maxUrgentPerTick']) if (!Number.isInteger(this[k]) || this[k] < 1) throw new RangeError('option invalide : ' + k);
    if (!(this.period > 0)) throw new RangeError('période invalide');
    this.departagesPerdus = { A: 0, B: 0 };
    this.stats = { ticks: 0, decisions: 0, urgent: 0, deferred: 0, maxDecisionsInTick: 0, expansions: 0, maxExpansionsInTick: 0, maxWait: 0 };
    this.t0 = null;
    this.offset = new Map(this.agents.map((a) => [a.id, ((rangEquite(a.agent.numero) - 1) / 15) * this.period]));
  }

  // Un tick d'ordonnancement. Renvoie { intents: [{team,numero,intent}], events }.
  tick(state, comm) {
    const t = state.tempsMatch;
    if (this.t0 === null) this.t0 = t;
    this.stats.ticks++;
    // 1) observation + suivi pour tous, dans l'ordre stable ; les décisions sont reportées.
    for (const a of this.agents) a.observe(state, comm);
    // 2) attribution des décisions : urgentes sans attendre, ordinaires dans le budget.
    const candidats = this.agents.filter((a) => {
      if (!a.pending) return false;
      // Étalement : une décision ORDINAIRE n'est pas accordée avant l'offset de l'agent.
      return a.pending.reception || (a.pending.urgent && a.lastDecisionT !== null) || t - this.t0 >= this.offset.get(a.id) - 1e-9;
    });
    const pp = this.departagesPerdus; // l'équipe qui a perdu le plus de départages passe en premier
    const premiere = pp.A > pp.B ? 'A' : pp.B > pp.A ? 'B' : (this.stats.ticks % 2 ? 'B' : 'A');
    const equite = (a) => rangEquite(a.agent.numero) * 2 + (a.agent.team === premiere ? 0 : 1);
    candidats.sort((x, y) => (y.pending.urgent - x.pending.urgent) || (x.pending.since - y.pending.since) || (equite(x) - equite(y)));
    let ordinaires = 0, urgentes = 0, expansions = 0;
    const accordes = [];
    for (const a of candidats) {
      const urgent = a.pending.reception || (a.pending.urgent && a.lastDecisionT !== null); // la 1re décision n'est pas « urgente »
      if (urgent) { if (urgentes >= this.maxUrgentPerTick) continue; urgentes++; }
      else { if (ordinaires >= this.maxDecisionsPerTick) { this.departagesPerdus[a.agent.team]++; continue; } ordinaires++; }
      this.stats.maxWait = Math.max(this.stats.maxWait, t - a.pending.since);
      a.decide(state);
      expansions += a.lastExpansions;
      accordes.push(a);
    }
    const reportees = this.agents.filter((a) => a.pending).length; // décisions encore en attente après ce tick
    // 3) actions et paroles dans l'ordre stable (les appels vocaux suivent cet ordre).
    const intents = [];
    for (const a of this.agents) {
      a.act(state);
      if (comm) a.maybeSpeak(comm, state, a._beliefs);
      intents.push({ team: a.agent.team, numero: a.agent.numero, intent: a._intent });
    }
    const s = this.stats;
    s.decisions += accordes.length; s.urgent += urgentes; s.deferred += reportees;
    s.maxDecisionsInTick = Math.max(s.maxDecisionsInTick, accordes.length);
    s.expansions += expansions; s.maxExpansionsInTick = Math.max(s.maxExpansionsInTick, expansions);
    return { intents, decided: accordes.map((a) => a.id), urgent: urgentes, deferred: reportees };
  }

  // Applique les intentions au moteur (une intention nulle libère le joueur : le moteur le conduit).
  appliquer(engine, resultat) {
    for (const r of resultat.intents) {
      if (r.intent) engine.setAgentIntent(r.team, r.numero, r.intent); else engine.clearAgentIntent(r.team, r.numero);
    }
  }
}

// Fabrique les 30 agents d'un match (A1..A15, B1..B15) avec les mêmes options.
function creerAgents(options = {}, equipes = ['A', 'B']) {
  const out = [];
  for (const team of equipes) {
    const profil = Object.assign({}, options, { playbook: Object.assign({}, options.playbooks?.[team], options.playbook) });
    for (let numero = 1; numero <= 15; numero++) out.push(new GoalBasedRugbyAgent({ team, numero }, profil));
  }
  return out;
}

module.exports = { AgentScheduler, creerAgents };

  };
  defs["aptitudes.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, APTITUDES : ce que les caractéristiques INDIVIDUELLES d'un joueur changent à ses préférences de buts.
 * Spécification : docs/SIMULATION_V4/17_TROISIEMES_LIGNES.md (et 15_CARACTERISTIQUES_INDIVIDUELLES.md, § 3.8).
 *
 * RIEN N'EST SCRIPTÉ (CLAUDE.md) : on ne lit que `beliefs.self.car` (les caractéristiques du joueur LUI-MÊME), jamais son
 * numéro. Un 7 conteste plus souvent au sol PARCE QUE son grattage est élevé ; un pilier qui gratte aussi bien en ferait
 * autant. Valeur de référence 60 = préférence de poste inchangée ; caractéristique absente = inchangée.
 * Les coefficients sont des hypothèses à calibrer (tendances), jamais des réglages de statistiques.
 */
'use strict';

const REFERENCE = 60;
const C_GRATTAGE = 0.6;      // envie de contester au sol : × (1 ± 0,6 × écart)
const C_ARRIVEE_RUCK = 0.4;  // engagement au ruck offensif
const C_SOUTIEN = 0.5;       // soutien du porteur
const C_DEBLAYAGE = 0.3;     // goût de nettoyer le regroupement : un bon déblayeur sait que sa place est là (doc 19)
const BORNES = [0.4, 1.6];

const nombre = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const facteur = (v, c) => {
  const n = nombre(v);
  if (n === null) return 1;
  const e = Math.max(-1, Math.min(1, (n - REFERENCE) / 40));
  return Math.max(BORNES[0], Math.min(BORNES[1], 1 + c * e));
};

// Profil de préférences déformé par les aptitudes du joueur. Renvoie le MÊME objet si rien ne change.
function appliquerAptitudes(profil, car) {
  if (!profil || !car) return profil;
  const fg = facteur(car.grattage, C_GRATTAGE), fs = facteur(car.courseSoutien, C_SOUTIEN);
  const fa = Math.max(BORNES[0], Math.min(BORNES[1], facteur(car.arriveeRuck, C_ARRIVEE_RUCK) * facteur(car.deblayage, C_DEBLAYAGE)));
  if (fg === 1 && fa === 1 && fs === 1) return profil;
  const out = Object.assign({}, profil);
  if (typeof profil.contest === 'number') out.contest = profil.contest * fg;
  if (typeof profil.ruck === 'number') out.ruck = profil.ruck * fa;
  out.soutien = (profil.soutien ?? 1) * fs;
  return out;
}

module.exports = { appliquerAptitudes, facteur, REFERENCE, C_GRATTAGE, C_ARRIVEE_RUCK, C_SOUTIEN, C_DEBLAYAGE };

  };
  defs["facts.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, ontologie canonique des faits (RM4-G03).
 *
 * Source de la liste : docs/SIMULATION_V4/05_CATALOGUE_GOALS_ACTIONS.md §1
 * (le test server/test-v4-facts.js vérifie qu'elle est identique). Ce module ne
 * porte AUCUN état de match : il décrit les faits, valide un ensemble de faits
 * et détecte ses contradictions. Zéro Date.now(), Math.random() ou état partagé.
 *
 * `authority` :
 *   - 'authoritative' : lu tel quel dans le moteur (phase, possession, ballon...) ;
 *   - 'self'          : état du joueur lui-même (position, au sol, lié...) ;
 *   - 'perceived'     : estimation GÉOMÉTRIQUE d'un agent à un instant (horodatée) ;
 *   - 'event'         : nécessite le journal d'événements (pas un instantané) ;
 *   - 'future'        : pas encore calculable (tâches RM4 suivantes) : JAMAIS
 *                       renvoyé comme faux, il est simplement absent.
 */
'use strict';

const FACT_SCHEMA_VERSION = '1.1.0';

// nom -> { scope, authority, implemented }
const FACTS = Object.freeze({
  SELF_ONSIDE: { scope: 'individuel', authority: 'self', implemented: true },
  SELF_AVAILABLE: { scope: 'individuel', authority: 'self', implemented: true },
  SELF_GROUNDED: { scope: 'individuel', authority: 'self', implemented: true },
  SELF_BOUND: { scope: 'individuel', authority: 'self', implemented: true },
  SELF_CONTESTING: { scope: 'individuel', authority: 'self', implemented: true }, // mains sur le ballon au sol (constat moteur)
  SELF_AT_RUCK: { scope: 'individuel', authority: 'self', implemented: true },
  SELF_AT_TARGET: { scope: 'individuel', authority: 'self', implemented: true }, // seulement si une cible est fournie
  HAS_BALL: { scope: 'individuel', authority: 'self', implemented: true },
  BALL_IN_FLIGHT: { scope: 'partagé', authority: 'authoritative', implemented: true },
  BALL_AT_RUCK: { scope: 'partagé', authority: 'authoritative', implemented: true },
  RUCK_WON: { scope: 'équipe', authority: 'future', implemented: false },
  BALL_AVAILABLE: { scope: 'partagé', authority: 'authoritative', implemented: true },
  PASS_LANE_10_OPEN: { scope: 'agent', authority: 'perceived', implemented: true },
  PASS_LANE_POD_OPEN: { scope: 'agent', authority: 'future', implemented: false },
  SAFE_SUPPORT_LANE: { scope: 'agent', authority: 'future', implemented: false },
  GAP_NEARBY: { scope: 'agent', authority: 'future', implemented: false },
  DEFENSIVE_GAP_CLOSED: { scope: 'équipe', authority: 'future', implemented: false },
  TEAM_POSSESSION: { scope: 'équipe', authority: 'authoritative', implemented: true },
  OPPONENT_POSSESSION: { scope: 'équipe', authority: 'authoritative', implemented: true },
  BREAKDOWN_CONTEST_ACTIVE: { scope: 'phase', authority: 'authoritative', implemented: true },
  LINEOUT_READY: { scope: 'phase', authority: 'future', implemented: false },
  SCRUM_SET: { scope: 'phase', authority: 'authoritative', implemented: true },
  SCRUM_BALL_IN: { scope: 'phase', authority: 'authoritative', implemented: true },
  MAUL_BIND_LEGAL: { scope: 'phase', authority: 'future', implemented: false },
  KICK_CHASE_ONSIDE: { scope: 'individuel', authority: 'self', implemented: true },
  // Tenir sa largeur ne modifie pas le marquage du 10 observé par le passeur.
  SELF_WIDE: { scope: 'résultat', authority: 'event', implemented: false },
  RECEIVER_OPEN: { scope: 'individuel', authority: 'perceived', implemented: true },
  DISTRIBUTED: { scope: 'résultat', authority: 'event', implemented: false },
  POSSESSION_SECURED: { scope: 'équipe', authority: 'future', implemented: false },
  TRY_PREVENTED: { scope: 'résultat', authority: 'event', implemented: false },
  TRY_SCORED: { scope: 'résultat', authority: 'authoritative', implemented: true },
});
const FACT_NAMES = Object.freeze(Object.keys(FACTS));

// Paires de faits qui ne peuvent PAS être vraies ensemble (ballon en vol et
// porté, au sol et lié, deux possessions...). [a, b, raison]
const CONFLICTS = Object.freeze([
  ['BALL_IN_FLIGHT', 'HAS_BALL', 'ballon en vol et porté'],
  ['BALL_IN_FLIGHT', 'BALL_AT_RUCK', 'ballon en vol et au ruck'],
  ['BALL_IN_FLIGHT', 'SCRUM_BALL_IN', 'ballon en vol et dans la mêlée'],
  ['SELF_GROUNDED', 'SELF_BOUND', 'joueur au sol et lié'],
  ['SELF_GROUNDED', 'SELF_CONTESTING', 'joueur au sol et mains sur le ballon'],
  ['SELF_BOUND', 'SELF_CONTESTING', 'lié au ruck et mains sur le ballon (loi 15)'],
  ['SELF_GROUNDED', 'SELF_AVAILABLE', 'joueur au sol et disponible'],
  ['SELF_GROUNDED', 'HAS_BALL', 'joueur au sol et porteur'],
  ['SELF_GROUNDED', 'SELF_AT_RUCK', 'joueur au sol et accès au ruck'],
  ['TEAM_POSSESSION', 'OPPONENT_POSSESSION', 'deux possessions'],
  ['HAS_BALL', 'OPPONENT_POSSESSION', 'porteur dans l\'équipe qui n\'a pas la possession'],
]);
// Implications : si `si` est vrai, `alors` doit l'être aussi (sinon conflit).
const IMPLICATIONS = Object.freeze([
  ['SCRUM_BALL_IN', 'SCRUM_SET'],
  ['HAS_BALL', 'TEAM_POSSESSION'],
]);

function estBool(v) { return v === true || v === false; }

// Valide un ensemble de faits à plat : noms canoniques, valeurs booléennes.
function validateFactSet(facts, label = 'facts') {
  if (facts === null || typeof facts !== 'object' || Array.isArray(facts)) throw new TypeError(label + ' doit être un objet');
  for (const [k, v] of Object.entries(facts)) {
    if (!Object.prototype.hasOwnProperty.call(FACTS, k)) throw new TypeError(`${label} : fait inconnu ${k}`);
    if (!estBool(v)) throw new TypeError(`${label} : ${k} doit être booléen`);
  }
  return true;
}

// Liste des contradictions d'un ensemble de faits (vide = cohérent).
function detectConflicts(facts) {
  const out = [];
  for (const [a, b, raison] of CONFLICTS) if (facts[a] === true && facts[b] === true) out.push({ faits: [a, b], raison });
  for (const [si, alors] of IMPLICATIONS) if (facts[si] === true && facts[alors] === false) out.push({ faits: [si, alors], raison: `${si} implique ${alors}` });
  return out;
}
function assertNoConflicts(facts) {
  const c = detectConflicts(facts);
  if (c.length) throw new Error('faits contradictoires : ' + c.map((x) => x.raison).join(' ; '));
  return true;
}

module.exports = { FACT_SCHEMA_VERSION, FACTS, FACT_NAMES, CONFLICTS, IMPLICATIONS, validateFactSet, detectConflicts, assertNoConflicts };

  };
  defs["goal-planner.js"] = function (module, exports, require) {
/*
 * Rugby Manager — GOAP symbolique V4 (socle déterministe).
 *
 * NE JOUE PAS le match : calcule un plan à coût minimal dans un espace
 * abstrait de faits. La physique et les lois sont validées séparément par
 * le moteur autoritatif au moment de l'exécution (future RM4-G07).
 * Zéro Date.now(), Math.random() ou état partagé.
 */
'use strict';

function isRecord(o) {
  return o !== null && typeof o === 'object' && !Array.isArray(o);
}
function isFactValue(v) {
  return v === null || typeof v === 'string' || typeof v === 'boolean'
    || (typeof v === 'number' && Number.isFinite(v));
}
function validateFacts(facts, label) {
  if (!isRecord(facts)) throw new TypeError(label + ' doit être un objet de faits');
  for (const [k, v] of Object.entries(facts)) {
    if (!k || !isFactValue(v)) throw new TypeError(label + ': fait invalide ' + k);
  }
}
function stableKey(facts) {
  validateFacts(facts, 'state');
  return JSON.stringify(Object.keys(facts).sort().map(k => [k, facts[k]]));
}
function satisfies(facts, required) {
  return Object.entries(required).every(([k, v]) => Object.prototype.hasOwnProperty.call(facts, k)
    && facts[k] === v);
}
function applyEffects(facts, effects) {
  return Object.assign({}, facts, effects);
}
function normalizeActions(actions) {
  if (!Array.isArray(actions)) throw new TypeError('actions doit être un tableau');
  const result = actions.map(a => {
    if (!a || typeof a.id !== 'string' || !a.id) throw new TypeError('action.id invalide');
    validateFacts(a.preconditions || {}, a.id + '.preconditions');
    validateFacts(a.effects || {}, a.id + '.effects');
    if (!Object.keys(a.effects || {}).length) throw new TypeError(a.id + ': aucun effet');
    if (!Number.isFinite(a.cost) || a.cost <= 0) throw new TypeError(a.id + ': coût strictement positif requis');
    return { id: a.id, preconditions: a.preconditions || {}, effects: a.effects, cost: a.cost };
  });
  if (new Set(result.map(a => a.id)).size !== result.length) throw new TypeError('identifiant action dupliqué');
  return result.sort((a, b) => a.id.localeCompare(b.id, 'en'));
}
/*
 * Dijkstra avant, à coût positif, dans un espace symbolique borné.
 *
 * Ce planner propose une SÉQUENCE d'actions et des effets ATTENDUS ; il
 * n'exécute aucune action ni ne modifie les faits sources.
 * Le simulateur doit vérifier physiquement chaque étape avant de valider
 * les effets ou de poursuivre le plan.
 */
function planGoal(initialFacts, desiredFacts, actions, options = {}) {
  validateFacts(initialFacts, 'initialFacts');
  validateFacts(desiredFacts, 'desiredFacts');
  const sortedActions = normalizeActions(actions);
  const maxExpanded = options.maxExpanded == null ? 128 : options.maxExpanded;
  const maxDepth = options.maxDepth == null ? 8 : options.maxDepth;
  if (!Number.isInteger(maxExpanded) || maxExpanded < 1 || !Number.isInteger(maxDepth) || maxDepth < 1) {
    throw new RangeError('budgets de recherche invalides');
  }
  const initial = { ...initialFacts };
  if (satisfies(initial, desiredFacts)) {
    return { status: 'ALREADY_SATISFIED', steps: [], cost: 0, expanded: 0, finalFacts: initial };
  }
  let insertion = 0;
  const frontier = [{ facts: initial, key: stableKey(initial), cost: 0, steps: [], depth: 0, order: insertion++ }];
  const bestCost = new Map([[frontier[0].key, 0]]);
  let expanded = 0;
  let depthLimited = false;
  while (frontier.length) {
    frontier.sort((a, b) => a.cost - b.cost || a.depth - b.depth || a.order - b.order);
    const node = frontier.shift();
    if (node.cost > bestCost.get(node.key) + 1e-9) continue;
    if (satisfies(node.facts, desiredFacts)) {
      return { status: 'OK', steps: node.steps, cost: node.cost, expanded, finalFacts: node.facts };
    }
    if (expanded >= maxExpanded) {
      return { status: 'BUDGET_EXCEEDED', steps: [], cost: null, expanded, finalFacts: null };
    }
    expanded++;
    if (node.depth >= maxDepth) {
      depthLimited = true;
      continue;
    }
    for (const action of sortedActions) {
      if (!satisfies(node.facts, action.preconditions)) continue;
      const nextFacts = applyEffects(node.facts, action.effects);
      const key = stableKey(nextFacts);
      const cost = node.cost + action.cost;
      if (cost + 1e-9 >= (bestCost.get(key) ?? Infinity)) continue;
      bestCost.set(key, cost);
      frontier.push({
        facts: nextFacts, key, cost, depth: node.depth + 1,
        steps: [...node.steps, action.id], order: insertion++,
      });
    }
  }
  return { status: depthLimited ? 'DEPTH_LIMIT' : 'NO_PLAN',
    steps: [], cost: null, expanded, finalFacts: null };
}
/*
 * Sélectionne le but de priorité maximale pour lequel existe un plan.
 * Il n'y a PAS de choix aléatoire ni de script du type "si 9, passe à 10".
 * La stabilisation des buts, engagements et replanifications appartient
 * à l'AgentController (future RM4-G07).
 */
function selectFeasibleGoal(initialFacts, goals, actions, options = {}) {
  validateFacts(initialFacts, 'initialFacts');
  if (!Array.isArray(goals)) throw new TypeError('goals doit être un tableau');
  const sorted = goals.map(g => {
    if (!g || !g.id || !Number.isFinite(g.priority)) throw new TypeError('goal invalide');
    validateFacts(g.desiredFacts, g.id + '.desiredFacts');
    return g;
  }).sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id, 'en'));
  let satisfied = 0;
  for (const goal of sorted) {
    // Un but déjà atteint ne doit pas monopoliser l'agent et bloquer
    // les autres objectifs encore actifs sous prétexte de priorité.
    if (satisfies(initialFacts, goal.desiredFacts)) {
      satisfied++;
      continue;
    }
    const result = planGoal(initialFacts, goal.desiredFacts, actions, options);
    if (result.status === 'OK') {
      return { goalId: goal.id, ...result };
    }
  }
  return { goalId: null,
    status: satisfied === sorted.length ? 'ALL_GOALS_SATISFIED' : 'NO_FEASIBLE_GOAL',
    steps: [], cost: null };
}

module.exports = { stableKey, satisfies, planGoal, selectFeasibleGoal };

  };
  defs["goal-selector.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, sélecteur de buts d'UN agent (RM4-G05).
 *
 * select(beliefs, profile, playbook) renvoie le but choisi, la liste des buts
 * applicables avec leur priorité et, si le but change, un événement
 * d'explication. Engagement anti-oscillation : un but gardé reste actif au
 * moins `minCommit` secondes, et un challenger doit le dépasser de `margin`
 * points ; seules exceptions : un but SAFETY vital (priorité >= vitalThreshold),
 * ou un but courant devenu inapplicable / satisfait.
 * Pure vis-à-vis des croyances (gelées) ; seul l'objet sélecteur garde
 * l'engagement courant. Zéro Date.now() / Math.random().
 */
'use strict';

const { GOALS, profilePour, deriveSituation } = require('./goals.js');
const { lireTraits, personnaliserProfil } = require('./personality.js');
const { appliquerAptitudes } = require('./aptitudes.js');

class GoalSelector {
  constructor(agent, options = {}) {
    if (!agent || (agent.team !== 'A' && agent.team !== 'B') || !Number.isInteger(agent.numero)) throw new TypeError('agent invalide');
    this.agent = { team: agent.team, numero: agent.numero };
    this.minCommit = options.minCommit ?? 1.0;
    this.margin = options.margin ?? 12;
    this.vitalThreshold = options.vitalThreshold ?? 80;
    for (const k of ['minCommit', 'margin', 'vitalThreshold']) if (!Number.isFinite(this[k]) || this[k] < 0) throw new RangeError('option invalide : ' + k);
    this.profile = profilePour(agent.numero, options.profile);
    this.current = null; // { id, since, priority }
  }

  select(beliefs, playbook = {}) {
    const t = beliefs.t;
    const s = deriveSituation(beliefs);
    // Les préférences de poste sont déformées par le COURAGE du joueur (lu dans SES caractéristiques ; neutre = profil inchangé).
    // … puis par ses APTITUDES (grattage, arrivée au ruck, course de soutien : caractéristiques individuelles, jamais le numéro).
    const car = beliefs.self && beliefs.self.car;
    // Moteur de fatigue (doc 22) : le joueur ressent SA fatigue réelle ; elle pèse sur ses buts coûteux (contester, plaquer).
    if (beliefs.self && typeof beliefs.self.fatigue === 'number') this.profile.fatigue = beliefs.self.fatigue;
    if (Number.isFinite(beliefs.perteVitesseFatigue)) this.profile.perteVitesseFatigue = beliefs.perteVitesseFatigue; // physique du moteur
    const profil = appliquerAptitudes(personnaliserProfil(this.profile, lireTraits(car)), car);
    const candidats = [];
    for (const g of GOALS) {
      if (!g.applicable(s, profil, playbook)) continue;
      const p = Math.max(0, +g.priority(s, profil, playbook).toFixed(3));
      candidats.push({ id: g.id, priority: p, interrupt: g.interrupt });
    }
    // Tri stable : priorité décroissante, puis ordre du catalogue.
    const ordre = new Map(GOALS.map((g, i) => [g.id, i]));
    candidats.sort((a, b) => b.priority - a.priority || ordre.get(a.id) - ordre.get(b.id));
    const meilleur = candidats[0];
    if (!meilleur) throw new Error('aucun but applicable : ' + this.agent.team + this.agent.numero);

    let choix = meilleur, raison = this.current ? 'KEPT_BEST' : 'FIRST_CHOICE';
    const actuel = this.current ? candidats.find((c) => c.id === this.current.id) : null;
    const goalActuel = this.current ? GOALS.find((g) => g.id === this.current.id) : null;
    if (this.current) {
      const vital = meilleur.interrupt === 'SAFETY' && meilleur.priority >= this.vitalThreshold;
      const fini = !actuel || (goalActuel && goalActuel.satisfied(s, this.profile));
      if (actuel && meilleur.id === actuel.id && !fini) { choix = actuel; raison = 'KEPT_BEST'; }
      // Un but vital de sécurité préempte tout engagement non vital (D05), même si
      // l'ancien but est devenu inapplicable à cause de ce danger.
      else if (vital && (!actuel || actuel.interrupt !== 'SAFETY' || meilleur.priority > actuel.priority)) raison = 'PREEMPTED_BY_SAFETY';
      else if (fini) raison = actuel ? 'GOAL_SATISFIED' : 'GOAL_NO_LONGER_APPLICABLE';
      else if (t - this.current.since < this.minCommit) { choix = actuel; raison = 'COMMITTED'; }
      else if (meilleur.priority < actuel.priority + this.margin) { choix = actuel; raison = 'HYSTERESIS'; }
      else raison = 'BETTER_GOAL';
    }
    const from = this.current ? this.current.id : null;
    const change = from !== choix.id;
    if (change) this.current = { id: choix.id, since: t, priority: choix.priority };
    else this.current.priority = choix.priority;
    const events = change ? [{ t, type: 'GOAL_CHANGED', agent: this.agent.team + this.agent.numero, from, to: choix.id, reason: raison, priority: choix.priority }] : [];
    return Object.freeze({ t, goal: choix.id, priority: choix.priority, reason: raison, switched: change, since: this.current.since,
      candidates: Object.freeze(candidats.map((c) => Object.freeze(Object.assign({}, c)))), events: Object.freeze(events),
      situation: Object.freeze(Object.assign({}, s)) });
  }
}

module.exports = { GoalSelector };

  };
  defs["goals.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, catalogue des buts INDIVIDUELS et situation locale (RM4-G05).
 *
 * Un but est une CONDITION à atteindre, évaluée à partir des CROYANCES d'un
 * agent (AgentContext), jamais de l'état complet du match. Les numéros de poste
 * ne sont que des PROFILS (poids de préférence), jamais des scripts exclusifs :
 * n'importe quel joueur peut choisir n'importe quel but applicable si les
 * circonstances le justifient. Aucun coordinateur, aucune affectation globale.
 *
 * Les poids et seuils ci-dessous sont des HYPOTHÈSES D'INGÉNIERIE à calibrer
 * (RM4-G28/G36), pas des mesures de rugby réel.
 * Zéro Date.now() / Math.random().
 */
'use strict';
const { CALLS } = require('./local-communication.js');
const { vitesseMs } = require('./projection.js');
const { facteur, C_GRATTAGE } = require('./aptitudes.js');
const { PAR_NOM: ACTIONS_PAR_NOM } = require('./actions.js');

const REGROUPEMENTS = new Set(['RUCK', 'MAUL', 'MELEE']);
const TOLERANCE_LIGNE = 0.3;
// Loi 15.17 : le ballon doit être utilisé dans les 5 s après l'appel « utilisez-le » (délai de la LOI, pas une valeur de jeu).
const DELAI_UTILISATION_RUCK_S = 5;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Profils : poids [0..1] d'un poste pour chaque famille de buts. Pas un rôle imposé.
const PROFILS_PAR_NUMERO = {
  1: { ruck: 0.9, contest: 0.5, defendTry: 0.5, cover: 0.05, aerial: 0.1, distribute: 0.05, option: 0.1, kick: 0.05, scrum: 1, lineout: 0.6 },
  2: { ruck: 0.9, contest: 0.5, defendTry: 0.5, cover: 0.05, aerial: 0.1, distribute: 0.1, option: 0.15, kick: 0.05, scrum: 1, lineout: 1 },
  3: { ruck: 0.9, contest: 0.5, defendTry: 0.5, cover: 0.05, aerial: 0.1, distribute: 0.05, option: 0.1, kick: 0.05, scrum: 1, lineout: 0.6 },
  4: { ruck: 0.85, contest: 0.6, defendTry: 0.55, cover: 0.05, aerial: 0.15, distribute: 0.05, option: 0.15, kick: 0.05, scrum: 1, lineout: 1 },
  5: { ruck: 0.85, contest: 0.6, defendTry: 0.55, cover: 0.05, aerial: 0.15, distribute: 0.05, option: 0.15, kick: 0.05, scrum: 1, lineout: 1 },
  6: { ruck: 0.85, contest: 0.8, defendTry: 0.6, cover: 0.1, aerial: 0.2, distribute: 0.05, option: 0.25, kick: 0.05, scrum: 1, lineout: 0.9 },
  7: { ruck: 0.8, contest: 1.0, defendTry: 0.6, cover: 0.1, aerial: 0.2, distribute: 0.05, option: 0.25, kick: 0.05, scrum: 1, lineout: 0.9 },
  8: { ruck: 0.85, contest: 0.8, defendTry: 0.6, cover: 0.1, aerial: 0.2, distribute: 0.2, option: 0.3, kick: 0.1, scrum: 1, lineout: 0.9 },
  9: { ruck: 0.2, contest: 0.2, defendTry: 0.7, cover: 0.35, aerial: 0.5, distribute: 1.0, option: 0.4, kick: 0.5, scrum: 1, lineout: 0.4 },
  10: { ruck: 0.1, contest: 0.1, defendTry: 0.75, cover: 0.4, aerial: 0.6, distribute: 0.5, option: 1.0, kick: 0.8, scrum: 0.5, lineout: 0.3 },
  11: { ruck: 0.05, contest: 0.05, defendTry: 0.85, cover: 0.8, aerial: 0.9, distribute: 0.1, option: 0.9, kick: 0.3, scrum: 0.2, lineout: 0.2 },
  12: { ruck: 0.1, contest: 0.1, defendTry: 0.8, cover: 0.3, aerial: 0.5, distribute: 0.3, option: 0.9, kick: 0.3, scrum: 0.3, lineout: 0.2 },
  13: { ruck: 0.1, contest: 0.1, defendTry: 0.85, cover: 0.3, aerial: 0.5, distribute: 0.2, option: 0.9, kick: 0.3, scrum: 0.3, lineout: 0.2 },
  14: { ruck: 0.05, contest: 0.05, defendTry: 0.85, cover: 0.8, aerial: 0.9, distribute: 0.1, option: 0.9, kick: 0.3, scrum: 0.2, lineout: 0.2 },
  15: { ruck: 0.05, contest: 0.05, defendTry: 1.0, cover: 1.0, aerial: 1.0, distribute: 0.1, option: 0.7, kick: 0.6, scrum: 0.1, lineout: 0.1 },
};
function profilePour(numero, extra) {
  const base = PROFILS_PAR_NUMERO[numero];
  if (!base) throw new RangeError('numéro de poste invalide : ' + numero);
  return Object.assign({ numero, fatigue: 0 }, base, extra || {});
}

// --- Situation locale, dérivée UNIQUEMENT des croyances ----------------------
function deriveSituation(b) {
  const self = b.self;
  const team = b.agent.team;
  const sens = self.sensAttaque || (team === 'A' ? 1 : -1);
  const phase = b.phase;
  const ball = b.ball && b.ball.lastSeen ? b.ball : null;
  const adv = team === 'A' ? 'B' : 'A';
  const maPoss = b.possession === team;
  const advPoss = b.possession === adv;
  const pt = ball && REGROUPEMENTS.has(phase) ? ball.lastSeen : null;
  // LIGNE DE HORS-JEU AU RUCK (loi 15.4), quand je DÉFENDS : elle passe par le point le plus en arrière de mes partenaires que
  // je vois LIÉS au ruck, et par le ballon si aucun ne l'est (aucun recul inventé). Un partenaire non lié ne la déplace pas.
  // Lié moi-même, je participe au ruck : je ne suis pas hors-jeu. Même règle que l'arbitre du moteur (_ligneHorsJeuRuck) ; ma
  // marge (TOLERANCE_LIGNE, 0,3 m) est plus prudente que la sienne (0,5 m). En ATTAQUE, la ligne reste au ballon, comme dans le
  // moteur : celui-ci laisse le ballon au point de plaquage, les attaquants liés derrière lui, alors qu'en vrai il est présenté
  // derrière leurs pieds ; reculer la ligne mettrait hors-jeu le joueur qui vient le jouer à la base (limite connue, BUG-RM-023).
  const ligneX = pt && phase === 'RUCK' && advPoss ? ligneHorsJeuRuck(pt, sens, Object.values(b.teammates)
    .filter((m) => m.lie && m.available !== false && !(m.age > 1) && dist(m.lastSeen, pt) <= 2.5).map((m) => m.lastSeen.x)) : (pt ? pt.x : null);
  const onside = self.kickOffside ? false : (pt ? ((phase === 'RUCK' && advPoss && self.lie) || (self.x - ligneX) * sens <= TOLERANCE_LIGNE) : true);
  const distBalle = ball ? dist(self, ball.lastSeen) : Infinity;
  const moiId = team + b.agent.numero;
  const aLeBallon = !!(ball && ball.owner === moiId);
  const ligneDeFondX = team === 'A' ? 0 : 100; // la ligne que JE défends
  // Danger d'essai : porteur adverse proche de MA ligne, peu de défenseurs entre lui et elle.
  let danger = 0;
  const porteurAdv = ball && ball.owner && ball.owner[0] === adv
    ? (b.opponents[ball.owner] ? b.opponents[ball.owner].lastSeen : ball.lastSeen) : null;
  if (porteurAdv) {
    const d = Math.abs(porteurAdv.x - ligneDeFondX);
    const entre = (p) => (p.x - ligneDeFondX) * sens >= 0 && (porteurAdv.x - p.x) * sens >= -0.5 // entre la ligne et le porteur
      && Math.abs(p.y - porteurAdv.y) <= 14;
    // Je ne compte pas dans les défenseurs qui me rassurent : c'est à moi d'agir.
    let defenseurs = 0;
    for (const m of Object.values(b.teammates)) if (entre(m.lastSeen)) defenseurs++;
    danger = clamp01(1 - d / 40) * (defenseurs >= 2 ? 0.3 : defenseurs === 1 ? 0.65 : 1);
  }
  // FOND DE TERRAIN : personne d'AUTRE ne couvre la profondeur derrière le ballon, et je suis le mieux placé pour le
  // faire (le plus près du point de fond, en pénalisant ceux qui sont engagés près du ballon : l'ailier éloigné du jeu
  // est libre, le centre en plein plaquage ne l'est pas). Aucun poste n'est désigné : chacun fait ce calcul pour soi,
  // avec ce qu'il voit, et le 15 qui revient à son poste libère naturellement le remplaçant.
  let fondVide = false, moiPlusPresDuFond = false;
  if (ball && (advPoss || (ball.state === 'AIR') || phase === 'COUP_DE_PIED_JEU')) {
    const bl = ball.lastSeen;
    const fondRef = { x: clamp(bl.x - sens * 20, 2, 98), y: 34 + (bl.y - 34) * 0.4 };
    const autres = Object.values(b.teammates).filter((m) => m.available !== false && !m.recovery);
    const couvre = (p) => dist(p, fondRef) <= 10 || ((bl.x - p.x) * sens >= 14 && Math.abs(p.y - fondRef.y) <= 22);
    fondVide = !autres.some((m) => couvre(m.lastSeen));
    if (fondVide) {
      const cout = (p) => dist(p, fondRef) + (dist(p, bl) < 12 ? 15 : 0);
      const moiCout = cout(self);
      moiPlusPresDuFond = autres.every((m) => { const c = cout(m.lastSeen); return c > moiCout + 0.5 || (Math.abs(c - moiCout) <= 0.5 && m.numero > b.agent.numero); });
    }
  }
  const partenairesPlusPres = Object.values(b.teammates).filter((m) => ball && dist(m.lastSeen, ball.lastSeen) < distBalle - 0.5).length;
  // Rang au ballon (comparaison STRICTE, sans tolérance) : sert au ballon au sol, où deux joueurs presque à égalité ne doivent
  // pas se croire tous deux « deuxièmes ». Calculé par chacun avec les partenaires qu'il voit.
  // Le regroupement tel que JE le vois (si je vois le ballon) : défenseurs et attaquants engagés, ballon jouable ou non.
  const ruckVu = b.ruck || null;
  const rangAuBallon = Object.values(b.teammates).filter((m) => ball && dist(m.lastSeen, ball.lastSeen) < distBalle).length;
  // Coup de pied en vol : mon estimation du point de chute, ma distance à ce point et mon rang (partenaires VUS strictement
  // plus près de MON estimation). Rien d'autre que ma lecture : chacun peut se tromper de point de chute.
  const chute = ball && ball.state === 'AIR' && ball.chute ? ball.chute : null;
  const distChute = chute ? dist(self, chute) : Infinity;
  // … plus les partenaires que j'ai ENTENDUS annoncer « J'ai ! » sur ce ballon (appel MINE, transport local) : ils ont
  // déclaré y aller. Je ne l'écarte que si je le VOIS plus loin que moi de mon estimation (je le vois mal placé) ; un
  // partenaire déjà compté parce que je le vois plus près n'est pas compté deux fois. C'est MON écoute et MA lecture,
  // aucune désignation : chacun décide encore seul, et deux joueurs qui s'annoncent en même temps peuvent y aller tous les deux.
  // Rang au TEMPS d'arrivée (BUG-RM-020) : ma vitesse de pointe (mes caractéristiques, ma fatigue) contre celle des
  // partenaires que je vois (leurs qualités visibles, la fatigue qu'on leur voit) ; à défaut de qualités connues, la distance.
  const vitesseDe = (v, f) => vitesseMs(v) * (1 - (b.perteVitesseFatigue || 0) * (f || 0));
  const maVitesse = typeof self.vitesse === 'number' ? vitesseDe(self.vitesse, self.fatigue) : null;
  // Sans vitesse connue (jamais en match), tout se compare en mètres (tempsDe aussi) et le temps de vol n'est pas lu.
  const tempsMoi = chute ? (maVitesse ? distChute / maVitesse : distChute) : Infinity;
  const tempsDe = (m) => {
    const d = dist(m.lastSeen, chute);
    const v = m.qualites && typeof m.qualites.vitesse === 'number' ? vitesseDe(m.qualites.vitesse, m.fatigue) : null;
    return maVitesse && v ? d / v : (maVitesse ? d / maVitesse : d);
  };
  // Devant moi au point de chute : si nous pouvons TOUS DEUX y être avant qu'il ne tombe, celui qui a les mains les plus sûres
  // (qualité « passe », celle que le moteur lit à la réception disputée) prend le ballon ; sinon, le premier arrivé. Quatre
  // joueurs déjà sous une chandelle ne la disputent donc pas tous : ils savent qui a les meilleures mains.
  const resteS = chute && typeof chute.resteS === 'number' && maVitesse ? chute.resteS : null;
  const mainsMoi = typeof self.passe === 'number' ? self.passe : null;
  const devantMoi = (m) => {
    const tm = tempsDe(m);
    const mains = m.qualites && typeof m.qualites.passe === 'number' ? m.qualites.passe : null;
    if (resteS !== null && tm <= resteS && tempsMoi <= resteS && mains !== null && mainsMoi !== null && mains !== mainsMoi) return mains > mainsMoi;
    return tm < tempsMoi;
  };
  const vusPlusPres = chute ? Object.entries(b.teammates).filter(([, m]) => devantMoi(m)) : [];
  // … plus les partenaires que j'ai ENTENDUS annoncer « J'ai ! » sur ce ballon (appel MINE, transport local) : ils ont
  // déclaré y aller. Je ne l'écarte que si je le VOIS moins bien placé que moi (devantMoi) ; un partenaire déjà compté n'est pas compté deux
  // fois. Un appel ne vaut que pendant sa durée de vie dans le transport (« J'ai ! » : 1,2 s), pas pendant toute la mémoire
  // du joueur : un « J'ai ! » du coup de pied précédent ne compte pas sur ce ballon-ci. C'est MON écoute et MA lecture,
  // aucune désignation : chacun décide encore seul, et deux joueurs qui s'annoncent en même temps peuvent y aller tous les deux.
  const appelants = chute ? new Set((b.heard || []).filter((h) => h.kind === 'MINE' && !(h.age > CALLS.MINE.ttlSeconds)).map((h) => h.from)) : new Set();
  let appelsDevant = 0;
  for (const id of appelants) {
    if (vusPlusPres.some(([vid]) => vid === id)) continue;
    const vu = b.teammates[id];
    if (vu && !devantMoi(vu)) continue;
    appelsDevant++;
  }
  // Puis-je être sous le ballon AVANT qu'il ne tombe ? (secondes de vol restantes, lues sur le ballon ; inconnues : oui.)
  const aTempsSousBallon = !!(chute && (typeof chute.resteS !== 'number' || !maVitesse || tempsMoi <= chute.resteS));
  const rangChute = chute ? vusPlusPres.length + appelsDevant : Infinity;
  // Un partenaire est déjà AU BALLON pour le jouer : debout, disponible, NON lié au regroupement (je le vois), à 4 m au plus
  // du ballon et plus près que moi. Quel que soit son numéro : c'est sa position et son état qui le font distributeur.
  // Un partenaire debout, libre, au ballon (4 m) le sert à ma place s'il passe mieux que moi (qualité que je lui connais),
  // ou, à qualité égale ou inconnue, s'il en est plus près. Aucun numéro lu.
  const maPasse = typeof self.passe === 'number' ? self.passe : null;
  const partenaireAuBallon = !!(ball && Object.values(b.teammates).some((m) => {
    if (m.available === false || m.lie) return false;
    const d = dist(m.lastSeen, ball.lastSeen);
    if (d > 4) return false;
    const saPasse = m.qualites && typeof m.qualites.passe === 'number' ? m.qualites.passe : null;
    if (maPasse !== null && saPasse !== null && saPasse !== maPasse) return saPasse > maPasse;
    return d < distBalle;
  }));
  const pression = Object.values(b.opponents).filter((o) => o.age <= 1 && dist(o.lastSeen, self) <= 5).length;
  const score = b.score ? (team === 'A' ? b.score.A - b.score.B : b.score.B - b.score.A) : 0;
  // LE RUCK TEL QUE JE LE VOIS (QA-RM-012, BUG-RM-022) : je sépare les joueurs ENGAGÉS (liés, ou debout au-dessus du ballon,
  // de leur côté) de ceux qui ARRIVENT (de leur côté, debout, qui courent vers le ballon), avec leur temps d'arrivée estimé
  // d'après leur vitesse et leur fatigue visibles. Un joueur au sol, masqué (non vu) ou du mauvais côté n'est ni l'un ni l'autre.
  // Mon propre temps compte celui de me relever si je viens de plaquer. Rayons et seuil de course : hypothèses d'ingénierie.
  let ruckLu = null;
  if (pt && phase === 'RUCK') {
    const vit = (m) => (m.qualites && typeof m.qualites.vitesse === 'number' ? vitesseDe(m.qualites.vitesse, m.fatigue) : maVitesse);
    // Gabarit VU de chacun (masse, qualité visible : doc 21) pour peser une poussée ; inconnu : null (rien de supposé).
    const masseDe = (m) => (m && m.qualites && typeof m.qualites.masse === 'number' ? m.qualites.masse : null);
    const lire = (groupe, sensG, moiDedans) => {
      let engages = 0, arrivent = 0, premierS = Infinity, forme = false;
      const corpsEng = [], corpsArr = [];
      for (const m of Object.values(groupe)) {
        if (m.available === false || m.recovery) continue;
        const p = m.lastSeen, d = dist(p, pt);
        if ((p.x - pt.x) * sensG > 0.3) continue; // du mauvais côté : il doit d'abord revenir
        // Engagé = lié ou au-dessus du ballon ; mais seul un corps LIÉ pousse (le 9 debout à la base ne pousse pas).
        if (m.lie || d <= 1.5) { engages++; if (m.lie) { corpsEng.push(masseDe(m)); forme = true; } continue; }
        const vers = d > 0 ? ((m.vx || 0) * (pt.x - p.x) + (m.vy || 0) * (pt.y - p.y)) / d : 0;
        if (vers < 1) continue; // il ne vient pas vers le ballon
        const v = vit(m);
        const ts = v ? d / v : d;
        arrivent++; corpsArr.push({ ts, masse: masseDe(m) }); if (ts < premierS) premierS = ts;
      }
      if (moiDedans && (self.lie || distBalle <= 1.5)) engages++;
      return { engages, arrivent, premierS, forme, corpsEng, corpsArr };
    };
    const advSens = -sens;
    const miens = lire(b.teammates, sens, true), leurs = lire(b.opponents, advSens, false);
    const monTempsS = (maVitesse ? Math.max(0, distBalle - 0.6) / maVitesse : distBalle) + (self.releve || 0);
    const att = maPoss ? miens : leurs, def = maPoss ? leurs : miens;
    // Les corps qui pousseront avec ou contre moi d'après ce que je vois, de chaque côté : liés, ou en route vers le ballon et
    // arrivés avant que MA liaison soit faite (mon temps d'arrivée + la durée du geste BIND_RUCK du catalogue d'actions) :
    // un soutien qui me suit de peu pousse aussi ; un partenaire qui revient de 25 m, non.
    const horizonS = monTempsS + ((ACTIONS_PAR_NOM.BIND_RUCK && ACTIONS_PAR_NOM.BIND_RUCK.base.fixed) || 0);
    const enPoussee = (g) => g.corpsEng.concat(g.corpsArr.filter((c) => c.ts <= horizonS).map((c) => c.masse));
    const moiAuRuck = self.lie || distBalle <= 1.5;
    // UN AUTRE PEUT-IL JOUER CE BALLON ? (dette RELAIS-8-SEUL) Un partenaire que je vois debout, disponible, NON lié, de notre
    // côté, déjà près du ballon (4 m, comme partenaireAuBallon) ou qui y court et l'atteindra dans le délai que la loi laisse
    // pour l'utiliser (loi 15.17 : 5 s après « utilisez-le »), d'après sa vitesse et sa fatigue visibles. Quel que soit son
    // numéro. Sinon, personne d'autre ne sortira le ballon : me lier ne le garde pas, il finirait injouable.
    const autreRelayeur = Object.values(b.teammates).some((m) => {
      if (m.available === false || m.recovery || m.lie || !m.lastSeen) return false;
      const p = m.lastSeen, d = dist(p, pt);
      if ((p.x - pt.x) * sens > 0.3) return false;
      if (d <= 4) return true;
      // Vitesse d'APPROCHE que je lui VOIS (réserve d'arbitrage : jamais sa vitesse de pointe supposée), bornée par sa vitesse
      // de pointe quand je connais ses qualités.
      const vers = ((m.vx || 0) * (pt.x - p.x) + (m.vy || 0) * (pt.y - p.y)) / d;
      if (vers < 1) return false;
      const pointe = m.qualites && typeof m.qualites.vitesse === 'number' ? vitesseDe(m.qualites.vitesse, m.fatigue) : null;
      return d / (pointe ? Math.min(vers, pointe) : vers) <= DELAI_UTILISATION_RUCK_S;
    });
    ruckLu = { autreRelayeur, attEngages: att.engages, attArrivent: att.arrivent, attPremierS: att.premierS, defEngages: def.engages,
      defArrivent: def.arrivent, forme: att.forme, monTempsS, defLie: def.forme,
      corpsAtt: enPoussee(att), corpsDef: enPoussee(def), maMasse: self.car && typeof self.car.masse === 'number' ? self.car.masse : null, moiAuRuck };
  }
  const finDeMatch = b.t > 4800 * 0.8;
  return { t: b.t, numero: b.agent.numero, team, sens, phase, ball, maPoss, advPoss, pt, onside, distBalle, aLeBallon, danger,
    partenairesPlusPres, rangAuBallon, ruckVu, ruckLu, gratte: !!self.gratte,
    fGrattage: facteur(self.car && self.car.grattage, C_GRATTAGE), chute, distChute, rangChute, aTempsSousBallon, partenaireAuBallon, pression, score, finDeMatch, fondVide, moiPlusPresDuFond, grounded: self.grounded, available: self.available,
    enVol: !!(ball && ball.state === 'AIR') || phase === 'COUP_DE_PIED_JEU' };
}

// Attaquants que je vois autour du ballon au-delà du premier, NON contrebalancés par mes partenaires déjà engagés : seul
// contre trois déblayeurs, je n'y vais pas ; à trois contre trois, la contestation reste jouable.
// Lu sur MA perception (ruckLu) : attaquants engagés ou qui arriveront avant moi, contre mes partenaires engagés.
function risqueContestation(s) {
  const r = s.ruckLu;
  if (!r) return 0;
  const avantMoi = Number.isFinite(r.attPremierS) && r.attPremierS < r.monTempsS ? r.attArrivent : 0;
  return Math.max(0, r.attEngages + avantMoi - 1 - Math.max(0, r.defEngages - (s.distBalle <= 1.5 ? 1 : 0)));
}
// BALLON EXPOSÉ à mes yeux : aucun attaquant engagé ni lié au-dessus, et j'y serai (relevé compris) avant le premier attaquant
// que je vois arriver. 0 = protégé, 1 = au moins une seconde d'avance (hypothèse d'ingénierie). Aucun attaquant en vue : exposé.
function ballonExpose(s) {
  const r = s.ruckLu;
  if (!r || !s.advPoss || r.attEngages > 0 || r.forme) return 0;
  return Number.isFinite(r.attPremierS) ? clamp01(r.attPremierS - r.monTempsS) : 1;
}
// LIGNE DE HORS-JEU AU RUCK (loi 15.4), pour un camp de sens d'attaque `sens` : le point le plus en arrière (vers son propre
// en-but) parmi le ballon et ses joueurs liés au ruck (`liesX`, abscisses). Aucun lié : la ligne du ballon, sans recul.
function ligneHorsJeuRuck(pt, sens, liesX) {
  let recul = 0;
  for (const x of liesX || []) if (Number.isFinite(x)) recul = Math.max(recul, (pt.x - x) * sens);
  return Math.max(0, Math.min(100, pt.x - sens * recul)); // sur ou derrière la ligne de but : la ligne de but (loi 15.4)
}
// INTÉRÊT DE POUSSER EN CONTRE-RUCK (loi 15.10 : on peut gagner le ballon en le rucking, pieds au-dessus, sans les mains),
// à MES yeux : les corps de mon camp qui seront liés avec moi contre ceux de l'attaque, pesés au gabarit que je leur vois.
// 0 = je serais repoussé ou à l'équilibre, 1 = personne en face. Un gabarit inconnu : on compte les corps (rien de supposé).
function avantageContreRuck(s) {
  const r = s.ruckLu;
  if (!r || !r.corpsAtt || !r.corpsAtt.length) return 0;
  const def = r.corpsDef.concat([r.maMasse]); // mes partenaires (je ne me vois pas parmi eux) et moi, engagé ou en route
  const tous = def.concat(r.corpsAtt);
  const somme = (l) => (tous.every((m) => m !== null) ? l.reduce((a, m) => a + m, 0) : l.length);
  const D = somme(def), A = somme(r.corpsAtt);
  return D + A > 0 ? clamp01((D - A) / (D + A)) : 0;
}
// LE GESTE QUE JE VOIS POSSIBLE AU SOL, contre un ballon adverse : GRATTER (mains, loi 14) tant que le ruck n'est pas formé
// ou si j'ai déjà légalement les mains dessus ; sinon POUSSER (se lier, contre-ruck, loi 15). Le moteur juge la légalité.
function gesteAuSol(s) {
  const r = s.ruckLu;
  if (s.gratte || !r || !r.forme) return 'GRATTER';
  return 'POUSSER';
}
// Ruck déjà tenu À MES YEUX : partenaires engagés (moi exclu si j'y suis) >= défenseurs engagés + 2.
// Partenaires engagés ou qui arriveront avant moi (moi exclu), contre défenseurs engagés ou en route : tous VUS par moi.
// Je suis le seul à pouvoir sortir ce ballon : notre ruck, je suis libre, de notre côté, à portée de le jouer (même portée
// que DISTRIBUTE_BALL), et aucun partenaire libre ne l'atteindra dans le délai de la loi (ruckLu.autreRelayeur). Seulement si
// le ballon est DÉJÀ protégé à mes yeux : mes partenaires engagés (moi exclu) sont au moins aussi nombreux que leurs joueurs
// engagés. Face à un gratteur que personne ne tient, me lier est ce qui garde le ballon (GRATTAGE-PROCHE).
function seulAPouvoirJouer(s) {
  const r = s.ruckLu;
  if (!(r && s.maPoss && s.available && s.onside && !r.autreRelayeur && s.distBalle <= 6 && !s.partenaireAuBallon)) return false;
  const miensSansMoi = r.attEngages - (r.moiAuRuck ? 1 : 0);
  return miensSansMoi >= r.defEngages;
}
function ruckDejaTenu(s) {
  const r = s.ruckLu;
  if (!r) return false;
  const moiEngage = s.distBalle <= 1.5 ? 1 : 0;
  const avantMoi = Number.isFinite(r.attPremierS) && r.attPremierS < r.monTempsS ? r.attArrivent : 0;
  return r.attEngages - moiEngage + avantMoi >= r.defEngages + r.defArrivent + 2;
}

// --- Catalogue ---------------------------------------------------------------
// interrupt : 'SAFETY' (préempte un engagement), 'OPPORTUNITY', 'COMMIT'.
const G = (id, interrupt, applicable, priority, satisfied) => Object.freeze({ id, scope: 'PLAYER', interrupt, applicable, priority, satisfied: satisfied || (() => false) });

const GOALS = Object.freeze([
  G('RECOVER_AND_REJOIN', 'SAFETY', (s) => s.grounded, () => 95, (s) => !s.grounded),
  G('BECOME_ONSIDE', 'SAFETY', (s) => !s.grounded && !s.onside && (REGROUPEMENTS.has(s.phase) || s.phase === 'COUP_DE_PIED_JEU'), () => 90, (s) => s.onside),
  G('PREVENT_TRY', 'SAFETY', (s, p) => s.available && s.onside && s.danger >= 0.35, (s, p) => 55 + 45 * s.danger * p.defendTry, (s) => s.danger < 0.2),
  // Ballon AU SOL (coup de pied retombé, ballon échappé) : j'y vais si, d'après ce que je vois, au plus un partenaire en est
  // plus près que moi (le plus proche y fonce, le deuxième suit) ; les autres ne se ruent pas dessus, quelle que soit la distance.
  // Coup de pied en VOL : même logique, sur MON estimation du point de chute (le plus proche y va, le deuxième suit ; le
  // goût du duel aérien — profil `aerial` — module l'envie). Ballon en l'air sans point de chute (passe) : comme avant.
  G('CONTEST_AERIAL_BALL', 'OPPORTUNITY', (s) => s.enVol && s.available && s.onside
      && !(s.ball && s.ball.state === 'LOOSE' && s.rangAuBallon >= 2)
      // Sous un ballon en vol : jusqu'à deux partenaires y vont (le premier et sa doublure) ; mais si je ne peux pas y être avant
      // la chute, je n'y vais que si personne, à ma connaissance, n'y arrive avant moi (sinon : soutien ou couverture).
      && !(s.chute && (s.rangChute >= 2 || (!s.aTempsSousBallon && s.rangChute >= 1))),
    (s, p) => (s.ball && s.ball.state === 'LOOSE'
      ? (s.rangAuBallon === 0 ? 92 : 74) + 10 * clamp01(1 - s.distBalle / 10) // ballon à mes pieds : rien de plus pressant
      : s.chute ? (s.rangChute === 0 ? 88 : 72) * (0.8 + 0.2 * Math.min(1, p.aerial ?? 1))
        : 70 * p.aerial * clamp01(1.2 - s.distBalle / 35))),
  // L'arrière (profil cover >= 0,9) garde sa profondeur même quand son équipe attaque (menace de pied).
  G('COVER_BACKFIELD', 'COMMIT', (s, p) => s.available && s.onside && s.danger < 0.35 && (s.advPoss || s.enVol || (s.maPoss && p.cover >= 0.9)),
    // Quand personne d'autre ne tient le fond et que je suis le mieux placé, je le couvre quel que soit mon poste.
    // `p.ingrat` : esprit d'équipe du joueur (tâche ingrate ; absent = 1, cf. personality.personnaliserProfil).
    // Ballon perçu AU SOL (coup de pied retombé, LOOSE) : personne ne le tient (la « possession » du moteur reste au botteur
    // pendant le coup de pied) et plus aucun ballon ne peut tomber derrière moi : la menace de pied est jouée, le fond ne
    // vaut plus que sa valeur de jeu ordinaire, le ballon libre se dispute (CONTEST_AERIAL_BALL).
    // Avant (banc, 12 décembre 2026) : l'arrière reculait vers sa ligne à 8 m d'un ballon arrêté devant lui.
    (s, p) => {
      const menace = !(s.ball && s.ball.state === 'LOOSE') && (s.advPoss || s.enVol);
      return ((menace ? 60 : 38) * p.cover + (s.fondVide && s.moiPlusPresDuFond && menace ? 34 : 0)) * (p.ingrat ?? 1);
    }),
  G('DEFEND', 'COMMIT', (s) => s.available && s.onside && s.advPoss && (!REGROUPEMENTS.has(s.phase) || s.phase === 'RUCK'), (s, p) => (s.phase === 'RUCK' ? 34 : 50) + 10 * clamp01(1 - s.distBalle / 40) - 25 * p.fatigue),
  // CONTESTER AU SOL (jackal avant la formation, contre-ruck en poussant ensuite : tous deux légaux, loi 15 ; c'est le moteur
  // qui tranche) : le risque grandit avec le nombre d'attaquants que JE vois autour du ballon sans partenaire pour les
  // contrebalancer, et je renonce quand il devient trop grand (pénalité ou déblayage presque sûrs). `p.contest` porte mon grattage.
  G('CONTEST_BREAKDOWN', 'OPPORTUNITY', (s) => s.phase === 'RUCK' && s.advPoss && s.available && s.onside && risqueContestation(s) < 3
      && gesteAuSol(s) === 'GRATTER', // ruck formé à mes yeux sans mes mains dessus : plus de grattage (loi 15), cf. COUNTER_RUCK
    // Ballon EXPOSÉ que je peux atteindre avant le soutien adverse (BUG-RM-022), ou mains déjà dessus : l'occasion se pèse
    // à MON grattage (fGrattage, mes caractéristiques), quel que soit mon poste. Poids 60 : hypothèse d'ingénierie.
    (s, p) => 62 * p.contest + 60 * (s.gratte ? 1 : ballonExpose(s)) * (s.fGrattage ?? 1)
      - 18 * Math.min(2, s.partenairesPlusPres) - 14 * risqueContestation(s) - 20 * p.fatigue),
  // CONTRE-RUCK (loi 15.10, BUG-RM-023) : un attaquant est au-dessus du ballon (à mes yeux) et je n'ai pas les mains dessus ;
  // je peux me lier et pousser pour faire passer le ballon de notre côté. L'intérêt se pèse à mon goût du regroupement
  // (p.ruck, déformé par mon déblayage) et à l'avantage de poussée que JE vois (gabarits des corps liés, ou qui arrivent
  // avant que ma liaison soit faite, de chaque côté). Sans avantage, DEFEND (garder le bord, rester dans la ligne) l'emporte. Aucun numéro, aucun
  // quota : chacun pèse seul. Poids 32 et 60 : hypothèses d'ingénierie. Le moteur juge la liaison et résout la poussée.
  G('COUNTER_RUCK', 'OPPORTUNITY', (s) => s.phase === 'RUCK' && s.advPoss && s.available && s.onside && !s.gratte
      && !!s.ruckLu && gesteAuSol(s) === 'POUSSER', // un attaquant lié au-dessus du ballon à mes yeux ; sinon, c'est le grattage
    (s, p) => 32 * p.ruck + 60 * avantageContreRuck(s) - 20 * p.fatigue),
  // SÉCURISER LE RUCK : seulement si mon arrivée est utile. Un ruck que JE vois déjà tenu (au moins deux partenaires de plus
  // que de défenseurs engagés) ne m'attire presque plus : je reste disponible pour la phase suivante.
  G('SECURE_RUCK', 'COMMIT', (s) => s.phase === 'RUCK' && s.maPoss && s.available && s.onside,
    // Même retenue quand JE suis le seul à pouvoir jouer le ballon (personne d'autre de libre ne l'atteindra à temps, à mes
    // yeux) et que je suis assez près pour le jouer : me lier ne le garde pas (dette RELAIS-8-SEUL).
    (s, p) => (66 * p.ruck - 18 * Math.min(2, s.partenairesPlusPres) - 20 * p.fatigue) * (ruckDejaTenu(s) || seulAPouvoirJouer(s) ? 0.15 : 1) * (p.ingrat ?? 1)),
  G('DISTRIBUTE_BALL', 'COMMIT', (s, profile) => (s.phase === 'RUCK' && s.maPoss && s.available && s.onside && s.distBalle <= 6 && !s.partenaireAuBallon) || (s.aLeBallon && s.phase === 'PORTE' && (s.pression > 0 || (profile.distribute ?? 0) >= 0.3)),
    // Personne n'est à la base du ruck : le plus proche prend la distribution (même un 10 ou un 8).
    (s, p) => 78 * p.distribute + (s.distBalle <= 3 && !s.partenaireAuBallon ? (p.distribute >= 0.3 ? 20 : 10) : 0)),
  G('RETAIN_POSSESSION', 'COMMIT', (s) => s.aLeBallon && s.phase === 'PORTE', (s) => 62 + 8 * Math.min(3, s.pression) + (s.finDeMatch && s.score > 0 ? 12 : 0)),
  // Le pied est une décision de CONTEXTE : zone dangereuse (dégager), pression sans option de passe, fin de match.
  // Zone = distance à MA ligne de but ; hypothèses d'ingénierie à calibrer.
  G('GAIN_TERRITORY', 'OPPORTUNITY', (s) => s.aLeBallon && s.phase === 'PORTE', (s, p) => {
    const dMaLigne = s.ball ? Math.abs(s.ball.lastSeen.x - (s.team === 'A' ? 0 : 100)) : 50;
    const zone = dMaLigne < 22 ? 25 : dMaLigne < 50 ? 14 : dMaLigne > 78 ? -35 : -4;
    // Fluctuation INDIVIDUELLE déterministe (±4) : un même joueur ne bote pas à chaque fois dans la même situation ;
    // elle adoucit le seuil de décision (sans Math.random : fonction du joueur et du temps de match).
    const bruit = ((s.numero * 37 + Math.floor(s.t * 2) * 101) % 17 - 8) * 0.5;
    return 31 + bruit + 22 * p.kick + zone + 9 * Math.min(3, s.pression) + (s.finDeMatch && s.score < 0 ? 10 : 0) - (s.finDeMatch && s.score > 0 ? 0 : 0);
  }),
  G('SUPPORT_CARRIER', 'COMMIT', (s) => s.maPoss && s.phase === 'PORTE' && !s.aLeBallon && s.available && s.distBalle <= 30, (s, p) => 44 * (0.4 + 0.6 * p.ruck) * clamp01(1.1 - s.distBalle / 30) * (p.ingrat ?? 1) * (p.soutien ?? 1)),
  G('BE_PASS_OPTION', 'COMMIT', (s) => s.maPoss && s.available && s.onside && (s.phase === 'PORTE' || s.phase === 'RUCK') && !s.aLeBallon, (s, p) => 46 * p.option),
  G('FORM_SCRUM_LEGALLY', 'COMMIT', (s) => s.phase === 'MELEE' && s.available, (s, p) => 80 * p.scrum),
  G('FORM_LINEOUT_LEGALLY', 'COMMIT', (s) => s.phase === 'TOUCHE' && s.available, (s, p) => 78 * p.lineout),
  // Toujours applicable : filet de sécurité (joueur en récupération, exclu temporaire...) — jamais « aucun but ».
  G('RETURN_TO_PLAYBOOK', 'COMMIT', () => true, () => 5),
]);
const GOAL_IDS = Object.freeze(GOALS.map((g) => g.id));

module.exports = { risqueContestation, ballonExpose, ruckDejaTenu, ligneHorsJeuRuck, avantageContreRuck, gesteAuSol, GOALS, GOAL_IDS, PROFILS_PAR_NUMERO, profilePour, deriveSituation, REGROUPEMENTS };

  };
  defs["goap-mode.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, mode GOAP du moteur (RM4-G11).
 *
 * Le moteur ne contient pas l'IA : en `aiMode: 'GOAP'` il appelle, avant chaque
 * tick physique, un PILOTE fourni par l'appelant. Ce fichier fabrique ce pilote :
 * 30 agents individuels (GoalBasedRugbyAgent) et leur ordonnanceur. Le pilote ne
 * fait que relayer : chaque agent décide seul, puis son intention de mouvement
 * est transmise au moteur (setAgentIntent). `aiMode: 'LEGACY'` reste le défaut.
 * Zéro Date.now() / Math.random().
 */
'use strict';

const { AgentScheduler, creerAgents } = require('./agent-scheduler.js');
const { LocalCommunication } = require('./local-communication.js');

// Ce que l'équipe sait de son buteur : portée de tir et gain d'un coup de pied en touche (mêmes formules que le moteur).
function porteesButeur(engine, team) {
  const eq = team === 'A' ? engine?.equipeA : engine?.equipeB;
  const b = eq && eq.find((j) => j.numero === engine?.buteurNumero?.[team]);
  const jp = b && typeof b.jeuPied === 'number' ? b.jeuPied : 60;
  return { porteeButeur: 40 + (jp - 60) * 0.25, gainTouche: 32 + (jp - 60) * 0.35 };
}

// Fabrique de pilote à passer dans config.agentDriver.
function creerPiloteGOAP(options = {}) {
  return function fabrique(engine) {
    const playbooks = {};
    for (const team of ['A', 'B']) {
      const attaque = engine?.cfgAttaque?.[team] || {};
      playbooks[team] = {
        attackStructure: attaque.structureAvants || '1331',
        attackWidth: attaque.ailiers === 'large' ? 1.4 : attaque.ailiers === 'repique' ? 0.7 : 1,
        sortieAvant: attaque.sortieAvant, passeCentres: attaque.passeCentres,
        tauxJeuAuPied: attaque.tauxJeuAuPied, piedOuvreur: attaque.piedOuvreur, prixPossession: attaque.prixPossession, valeurTroisPoints: attaque.valeurTroisPoints,
        // Consigne « maul en touche » du club (lecture seule) : le 9 la pèse dans SON choix d'appel.
        maulTouche: engine?.cfgTouche?.[team]?.tauxMaul?.proche,
        // Consigne de pénalité du club et portée connue du buteur désigné (lecture seule).
        choixPenalites: attaque.choixPenalites || null,
        ...porteesButeur(engine, team),
      };
    }
    // Chaque agent reçoit la graine du match dans son profil : elle ne sert qu'à son bruit de jugement personnel (aucune information de jeu).
    const optAgent = Object.assign({ placement: true, openPlay: true, playbooks }, options.agent);
    optAgent.profile = Object.assign({ graine: engine ? engine.graine : 0 }, optAgent.profile);
    const agents = creerAgents(optAgent);
    const scheduler = new AgentScheduler(agents, options.scheduler);
    const comm = options.voix === false ? null : new LocalCommunication();
    return {
      agents, scheduler, comm,
      avantTick(engine) {
        const r = scheduler.tick(engine.getAgentState(), comm);
        scheduler.appliquer(engine, r);
        if (comm) comm.prune(engine.tempsMatch);
      },
    };
  };
}

// Configuration de match en mode GOAP (ne modifie pas `config`).
function configGOAP(config, options) {
  // Distance de déclenchement de la tentative : elle inclut le dernier pas
  // et l'allonge, dans le jeu courant des agents. La résolution reste au moteur.
  return Object.assign({ rayonPlaquage: 3.7 }, config || {}, { aiMode: 'GOAP', agentDriver: creerPiloteGOAP(options) });
}

module.exports = { creerPiloteGOAP, configGOAP };

  };
  defs["individual-placement.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, placement INDIVIDUEL (RM4-G10).
 *
 * individualPlacement(beliefs, goalId, playbook, profile) : un joueur compare
 * ses propres candidats de placement à partir de ses croyances et du plan de jeu
 * en lecture seule, puis choisit le meilleur. Rien n'est calculé pour un autre
 * joueur ; la formation qui apparaît est la somme de décisions locales.
 *
 * Buts de placement évalués : HOLD_LINE, CLOSE_GAP, MARK_OPPONENT, PRESS_CARRIER
 * (seulement le défenseur observé le plus proche), COVER_BACKFIELD,
 * SUPPORT_CARRIER, BE_PASS_OPTION, PRESERVE_WIDTH, RETURN_TO_PLAYBOOK.
 * Un joueur hors-jeu n'est JAMAIS orienté vers un plaquage : la cible d'un
 * placement ne dépasse pas la ligne de hors-jeu qu'il connaît.
 * Pure, déterministe. Zéro Date.now() / Math.random().
 */
'use strict';
const { lireTraits, decalage, ecart } = require('./personality.js');

const P = require('./position-goals.js');
const { deriveSituation } = require('./goals.js');
const { rendezVous, vitesseDe, horizonDe, visibleJouable, espaceDevant, lireCouverture, projeter } = require('./open-play.js');
const { evaluerPasse, vitesseMs, DT: PAS_PROJECTION } = require('./projection.js');

const GAP_MIN = 11; // m : un intervalle observé plus large est « dangereux »

function voisinsDeLigne(b, ligneX, sens) {
  // Partenaires OBSERVÉS proches de la ligne défensive (±8 m de profondeur), triés par y.
  return Object.entries(b.teammates)
    .filter(([, m]) => m.confidence >= 0.3 && Math.abs(m.lastSeen.x - ligneX) <= 8)
    .map(([id, m]) => ({ id, x: m.lastSeen.x, y: m.lastSeen.y, numero: m.numero }))
    .sort((a, c) => a.y - c.y || a.id.localeCompare(c.id, 'en'));
}

// PRESS_CARRIER : le défenseur que je vois le PLUS PROCHE du porteur adverse tente de le plaquer, quel que soit son but du
// moment (tenir la ligne, empêcher l'essai, couvrir le fond) : la priorité en défense est le plaquage. Ne compte comme « plus
// près » qu'un coéquipier OBSERVÉ disponible. Le second le plus proche vient en soutien. Chacun décide pour lui seul.
function candidatPresse(b, s, jeuCourant) {
  if (!s.ball || !s.ball.owner || s.ball.owner[0] === s.team || !s.onside) return null;
  const me = b.self;
  const fiche = b.opponents[s.ball.owner];
  const porteur = fiche?.lastSeen || s.ball.lastSeen;
  const dMoi = P.dist(me, porteur);
  // Qui arrive le PREMIER sur le porteur : en TEMPS, avec la vitesse de chacun (la mienne, celle de chaque partenaire vu ; un
  // partenaire dont j'ignore la vitesse, je le crois de mon niveau). Porteur hors de vue : à la distance de sa dernière position.
  const vu = fiche && visibleJouable(fiche);
  const h = horizonDe(me);
  // Temps pour l'atteindre : au rendez-vous s'il est à portée de l'horizon ; sinon l'horizon puis la course restante.
  const rayon = b.rayonPlaquage || 0; // distance de plaquage du moteur
  const duree = (j, v, r) => (r.atteint ? r.t : h + Math.max(0, P.dist(j, r.point) - rayon - v * h) / v);
  const temps = (j, repli) => {
    const v = vitesseDe(j, repli);
    return vu ? duree(j, v, rendezVous(j, fiche, v, h, rayon)) : Math.max(0, P.dist(j, porteur) - rayon) / v;
  };
  const monRdv = vu ? rendezVous(me, fiche, vitesseDe(me, 0), h, rayon) : null;
  const tMoi = temps(me, 0);
  const plusPres = Object.values(b.teammates).filter((m) => m.available !== false && !m.recovery
    && (() => {
      const tm = temps(Object.assign({ qualites: m.qualites }, m.lastSeen), me.vitesse);
      // À temps égal (déjà à portée tous les deux), le plus près du porteur passe devant : chacun le lit de la même façon.
      return tm < tMoi - 0.05 || (Math.abs(tm - tMoi) <= 0.05 && P.dist(m.lastSeen, porteur) < dMoi - 0.3);
    })()).length;
  // Agressivité (RM4-G48) : un défenseur agressif s'engage de plus loin (12 m ± 3) et, quand un partenaire est plus proche que lui,
  // vient davantage en soutien du plaqueur (priorité 68 ± 8). Le plus proche du porteur plaque TOUJOURS (96), quelle que soit sa personnalité.
  const agr = lireTraits(me.car).agressivite;
  if (dMoi > 12 + 3 * ecart(agr) || plusPres > 1) return null;
  // Je vise le RENDEZ-VOUS que ma vitesse me permet sur sa course observée (jeu courant) ; sinon, sa position.
  const cible = jeuCourant && monRdv ? monRdv.point : { x: porteur.x, y: porteur.y };
  return { id: 'PRESS_CARRIER', priority: plusPres === 0 ? 96 : 68 + decalage(agr, 8), target: cible, vmax: 1, reason: plusPres === 0 ? 'je suis le plus proche du porteur : je plaque' : 'soutien au plaqueur' };
}

// MARK_OPPONENT : un attaquant menaçant (le porteur exclu : c'est le rôle du plaqueur) dans mon canal, sans partenaire
// visiblement plus proche de lui que moi.
function candidatMarquage(b, s, ref) {
  const me = b.self, sens = s.sens;
  const menaces = Object.entries(b.opponents).filter(([id, o]) => id !== s.ball?.owner && o.confidence >= 0.3 && o.threat > 0.15
    && Math.abs(o.lastSeen.y - ref.y) <= 10 && P.dist(o.lastSeen, me) <= 14)
    .sort((a, c) => c[1].threat - a[1].threat || a[0].localeCompare(c[0], 'en'));
  for (const [id, o] of menaces) {
    const dMoi = P.dist(o.lastSeen, me);
    if (Object.values(b.teammates).some((m) => P.dist(m.lastSeen, o.lastSeen) < dMoi - 1)) continue;
    return { id: 'MARK_OPPONENT', priority: 58 + 20 * o.threat, target: { x: o.lastSeen.x - sens * 1.5, y: o.lastSeen.y }, vmax: 1, reason: 'marque ' + id };
  }
  return null;
}

// DÉFENSE AUTOUR DU RUCK (RM4-G54, doc 17) : chaque défenseur lit LUI-MÊME les zones à tenir autour du regroupement
// — pilier côté fermé, pilier côté ouvert, deuxième garde côté ouvert, petit côté s'il reste de la place jusqu'à la
// touche — et la menace qu'il y voit (attaquants en face, porteur potentiel au pied du ruck). Il prend la zone la plus
// utile que personne ne tient : une zone qu'un partenaire VU occupe déjà ne m'attire
// pas (deux joueurs ne défendent pas le même espace) ; un partenaire plus près que moi la rend moins tentante. Aucun numéro ne désigne une zone ; toutes sont derrière la ligne
// de hors-jeu (loi 15.4-15.5). Les poids sont des hypothèses à calibrer.
const ZONE_OCCUPEE = 1.6;
function candidatsGardeRuck(b, s, ligneX, sens) {
  const me = b.self, pt = s.pt;
  if (!pt) return [];
  const ferme = pt.y <= P.LARGEUR / 2 ? -1 : 1;             // côté de la touche la plus proche
  const dTouche = ferme < 0 ? pt.y : P.LARGEUR - pt.y;
  // Les PILIERS se tiennent juste derrière le pied arrière du ruck (2,5 m derrière le ballon : un ruck à trois ou quatre
  // joueurs s'étend jusque-là, loi 15.4) : à la profondeur de la ligne (5 à 8 m), le 9 aurait toute la place pour partir
  // au ras. Jamais plus loin que la ligne de défense. La 2e garde et le petit côté restent sur la ligne de défense.
  const xPilier = sens > 0 ? Math.max(ligneX, pt.x - 2.5) : Math.min(ligneX, pt.x + 2.5);
  const zones = [
    { id: 'GUARD_PILLAR_BLIND', y: pt.y + ferme * 1.5, x: xPilier, base: 78, raison: 'pilier côté fermé' },
    { id: 'GUARD_PILLAR_OPEN', y: pt.y - ferme * 1.5, x: xPilier, base: 80, raison: 'pilier côté ouvert' },
    { id: 'GUARD_SECOND_OPEN', y: pt.y - ferme * 4.5, x: ligneX, base: 70, raison: 'deuxième garde côté ouvert' },
  ];
  if (dTouche > 6) zones.push({ id: 'GUARD_BLINDSIDE', y: pt.y + ferme * Math.min(9, dTouche * 0.55), x: ligneX, base: 58, raison: 'petit côté', petitCote: true });
  // Les attaquants LIÉS au ruck (à moins de 2,5 m du ballon) ne menacent pas une zone : ils sont engagés.
  const adv = Object.values(b.opponents).filter((o) => o.confidence >= 0.3 && P.dist(o.lastSeen, pt) <= 25 && P.dist(o.lastSeen, pt) > 2.5);
  const coequipiers = Object.values(b.teammates).filter((m) => m.lastSeen && m.available !== false && !m.kickOffside);
  const out = [];
  for (const z of zones) {
    const cible = { x: P.clamp(z.x, 0, 100), y: P.clamp(z.y, 1, P.LARGEUR - 1) };
    const dMoi = P.dist(me, cible);
    // Zone OCCUPÉE (un partenaire y est déjà) : je n'y vais pas. Chaque partenaire plus près que moi en diminue l'attrait
    // (il y va peut-être) sans l'exclure : sinon une zone reste vide parce que le plus proche fait autre chose.
    if (coequipiers.some((m) => P.dist(m.lastSeen, cible) <= ZONE_OCCUPEE && dMoi > ZONE_OCCUPEE)) continue;
    const plusPres = coequipiers.filter((m) => P.dist(m.lastSeen, cible) < dMoi - 0.3).length;
    // Menace que JE vois dans cette zone : attaquants entre elle et la touche (petit côté) ou à moins de 4 m d'elle.
    const menace = adv.filter((o) => z.petitCote
      ? (o.lastSeen.y - pt.y) * ferme > 2
      : Math.abs(o.lastSeen.y - cible.y) <= 4).length;
    const prio = z.base + Math.min(3, menace) * (z.petitCote ? 9 : 4) - 14 * Math.min(3, plusPres);
    out.push({ id: z.id, priority: prio, target: cible, vmax: 1, reason: z.raison + (menace ? ` (${menace} attaquant(s) vu(s))` : '') + ', personne ne la tient' });
  }
  return out;
}

function candidatsDefense(b, s, pb, jeuCourant) {
  const me = b.self, bal = s.ball && s.ball.lastSeen;
  const sens = s.sens, num = b.agent.numero;
  const out = [];
  if (!bal) return [{ id: 'RETURN_TO_PLAYBOOK', priority: 30, target: P.referenceDefense(num, sens, { x: me.x, y: me.y }, pb), vmax: 0.8, reason: 'ballon inconnu : retour au poste' }];
  // La profondeur de ligne du plan de jeu vaut pour une phase ARRÊTÉE (hors-jeu au ruck, au maul,
  // à la mêlée). En jeu courant, la ligne MONTE sur le porteur : la garder 5 m derrière le ballon
  // la faisait reculer à la vitesse du porteur — plus aucun contact (mesuré : −45 % de plaquages).
  const arretee = s.phase === 'RUCK' || s.phase === 'MAUL' || s.phase === 'MELEE' || s.phase === 'TOUCHE';
  const ligneX = arretee ? P.ligneDefensive(sens, bal, pb) : P.clamp(bal.x - sens * 3, 0, 100);
  const ref = { x: num === 15 ? P.referenceDefense(num, sens, bal, pb).x : ligneX, y: P.referenceDefense(num, sens, bal, pb).y };
  // HOLD_LINE : aligné sur les voisins observés, jamais en avance sur eux (on retient sa montée).
  // Au ruck la ligne couvre TOUTE la largeur : un trou n'importe où doit être comblé, par celui que je vois le mieux placé.
  const voisins = voisinsDeLigne(b, ligneX, sens).filter((v) => arretee || Math.abs(v.y - ref.y) <= 15);
  const xVoisins = voisins.length ? voisins.map((v) => v.x).sort((a, c) => a - c)[Math.floor(voisins.length / 2)] : ligneX;
  // On monte ENSEMBLE : jamais plus de 3 m devant ses voisins observés (1 m sur phase arrêtée). Avec 1 m en jeu
  // courant, une ligne en retard retenait tout le monde et le porteur gagnait 20 m sans opposition.
  // Agressivité : un défenseur agressif monte davantage devant ses voisins (3 m ± 1,5), un prudent reste en retrait ; aux phases arrêtées la loi borne (1 m).
  const avance = arretee ? 1 : 3 + decalage(lireTraits(me.car).agressivite, 1.5);
  const xTenu = sens > 0 ? Math.min(ligneX, xVoisins + avance) : Math.max(ligneX, xVoisins - avance);
  // Glissement : en jeu courant la ligne se resserre vers le ballon (60 % de l'écart latéral ; à 35 % il restait 5,7 défenseurs devant le porteur contre 7,8 en LEGACY).
  // Je glisse vers le ballon d'autant moins que je vois d'attaquants non marqués À MON EXTÉRIEUR (du côté opposé au
  // ballon) : s'ils sont là, c'est à moi de tenir cette largeur, sinon ils passent derrière moi dès que le jeu change
  // de côté. Aucun poste n'est désigné : l'ailier tient son bord parce qu'il VOIT du monde au-delà de lui, et
  // glisse librement quand il n'y voit personne.
  const coteExterieur = Math.sign(me.y - bal.y) || 1;
  const exposition = Object.values(b.opponents).filter((o) => o.confidence >= 0.3
    && (o.lastSeen.y - me.y) * coteExterieur > 1 && Math.abs(o.lastSeen.x - me.x) <= 15
    && !Object.values(b.teammates).some((m) => (m.lastSeen.y - o.lastSeen.y) * coteExterieur > 0
      && P.dist(m.lastSeen, o.lastSeen) < P.dist(me, o.lastSeen))).length;
  const glisse = (bal.y - ref.y) * 0.6 / (1 + 1.5 * exposition);
  const yTenu = arretee ? ref.y : ref.y + glisse;
  out.push({ id: 'HOLD_LINE', priority: 60, target: { x: xTenu, y: yTenu }, vmax: Math.abs(bal.y - ref.y) <= 15 ? 1 : 0.85, reason: 'ligne alignée sur ' + voisins.length + ' voisin(s) observé(s)' });
  if (s.phase === 'RUCK' && s.advPoss && s.onside) for (const c of candidatsGardeRuck(b, s, ligneX, sens)) out.push(c);
  // CLOSE_GAP : plus grand intervalle observé près de moi, si je suis le mieux placé parmi ceux que je vois.
  const bords = arretee ? [{ id: 'touche0', x: ligneX, y: 0, numero: 0 }, { id: 'touche70', x: ligneX, y: P.LARGEUR, numero: 0 }] : [];
  const ligne = voisins.concat(bords, [{ id: 'moi', x: me.x, y: me.y, numero: num }]).sort((a, c) => a.y - c.y);
  let meilleur = null;
  for (let i = 0; i + 1 < ligne.length; i++) {
    const g = ligne[i + 1].y - ligne[i].y;
    if (g > (arretee ? 12 : GAP_MIN)) {
      const centre = { x: ligneX, y: (ligne[i].y + ligne[i + 1].y) / 2 };
      const dMoi = P.dist(me, centre);
      const plusProche = Object.values(b.teammates).every((m) => P.dist(m.lastSeen, centre) >= dMoi - 0.01);
      // Quitter mon poste pour boucher un trou lointain a un COÛT qui croît avec la distance (pas d'interdiction) :
      // seul un gros trou dont je suis le plus proche l'emporte sur ma tâche de ligne.
      const cout = Math.max(0, Math.abs(centre.y - ref.y) - 8) * 0.8;
      if (plusProche && (!meilleur || g - cout / 2 > meilleur.g - meilleur.cout / 2)) meilleur = { g, centre, cout };
    }
  }
  if (meilleur) out.push({ id: 'CLOSE_GAP', priority: Math.min(88, (arretee ? 74 : 62) + (meilleur.g - GAP_MIN) * 2 - meilleur.cout), target: meilleur.centre, vmax: 1, reason: 'intervalle de ' + meilleur.g.toFixed(1) + ' m, je suis le plus proche' });
  const marque = candidatMarquage(b, s, ref);
  if (marque) out.push(marque);
  const presse = candidatPresse(b, s, jeuCourant);
  if (presse) out.push(presse);
  // Lecture des courses croisées adverses (READ_CROSS) : voir plus bas.
  const fiche = b.opponents[s.ball.owner];
  const porteur = s.ball.owner && s.ball.owner[0] !== s.team ? (fiche?.lastSeen || bal) : null;
  if (jeuCourant && porteur && s.onside) for (const c of lireAttaqueAdverse(b, s, me, porteur, fiche, sens)) out.push(c);
  out.push({ id: 'RETURN_TO_PLAYBOOK', priority: 30, target: ref, vmax: 0.8, reason: 'poste nominal en défense' });
  return out;
}

// Lecture INDIVIDUELLE d'une course croisée adverse (READ_CROSS) : je vois un attaquant courir à contre-sens
// de la dérive du porteur, juste derrière lui et vers moi ; je coupe sa course plutôt que de glisser. La
// lecture peut être fausse ou tardive. (Une lecture « je prends l'homme en plus à mon extérieur » a été
// essayée et retirée : sur 12 graines, la ligne se vidait et la défense encaissait 7,1 à 7,8 essais au lieu de 5,7.)
function lireAttaqueAdverse(b, s, me, porteur, fiche, sens) {
  const out = [];
  const vyP = fiche && visibleJouable(fiche) ? fiche.vy || 0 : 0;
  if (Math.abs(vyP) >= 2.5) {
    for (const [id, o] of Object.entries(b.opponents)) {
      if (id === s.ball.owner || !visibleJouable(o) || (o.vy || 0) * vyP > -6.25) continue; // |vy| ≥ 2,5 à contre-sens
      const derriere = (o.lastSeen.x - porteur.x) * sens >= -0.5 && P.dist(o.lastSeen, porteur) <= 8;
      const futur = { x: o.lastSeen.x + (o.vx || 0) * (o.age + 0.6), y: o.lastSeen.y + (o.vy || 0) * (o.age + 0.6) };
      if (!derriere || Math.abs(futur.y - me.y) > 6 || P.dist(me, futur) > 10) continue;
      out.push({ id: 'READ_CROSS', priority: 72, target: { x: P.clamp(futur.x - sens * 1.5, 0, 100), y: P.clamp(futur.y, 1, P.LARGEUR - 1) }, vmax: 1,
        reason: `croisée lue : ${id} repique derrière le porteur` });
      break;
    }
  }
  return out;
}

// CONTACT IMMINENT : je vois un partenaire porter le ballon et un adversaire qui l'atteindra dans mon horizon de lecture. Renvoie
// l'instant du contact, où je crois que sera le porteur et où seront les adversaires à ce moment, et ce que je peux atteindre
// d'ici là avec MA vitesse (jamais une distance fixée d'avance).
function lireContactImminent(b, s) {
  if (s.phase !== 'PORTE' || s.aLeBallon || !s.ball.owner || s.ball.owner[0] !== s.team) return null;
  const fiche = b.teammates[s.ball.owner];
  if (!fiche || !visibleJouable(fiche)) return null;
  const adv = Object.values(b.opponents).filter(visibleJouable);
  if (!adv.length) return null;
  const me = b.self, h = horizonDe(me), rayon = b.rayonPlaquage || 0;
  let tContact = Infinity;
  for (const d of adv) {
    const pos = Object.assign({ qualites: d.qualites }, projeter(d, d.age)); // où je le crois maintenant
    const r = rendezVous(pos, fiche, vitesseDe(pos, me.vitesse), h, rayon);
    if (r.atteint && r.t < tContact) tContact = r.t;
  }
  if (!Number.isFinite(tContact)) return null;
  const portee = vitesseDe(me, 0) * tContact;
  const pq = fiche.qualites || null;
  return { tContact, porteur: projeter(fiche, fiche.age + tContact), qualitesPorteur: pq,
    adv: adv.map((d) => { const p = projeter(d, d.age + tContact); return { x: p.x, y: p.y, vitesse: d.qualites && d.qualites.vitesse, plaquage: d.qualites && d.qualites.plaquage, car: d.qualites || null }; }),
    atteignable: (q) => P.dist(me, q) <= portee };
}

// OFFRE DE PASSE : contact imminent. Au lieu de rejoindre ma place de poste, je me demande où le PORTEUR me servirait le mieux :
// je note chaque point que j'atteins avant le contact avec SA propre lecture d'une passe (projection.js, evaluerPasse : ce que
// ferait le receveur avec SES caractéristiques, défenseurs à ses trousses, couloir d'interception du moteur, terrain rendu) et je
// prends le meilleur, à une marge d'indifférence près (le plus proche de moi parmi les presque-meilleurs). Ma place de poste compte comme un point parmi les autres. Mes caractéristiques bornent
// ce que j'atteins ; le porteur reste seul juge de me servir ou non.
function lireOffrePasse(b, s, ref, contact) {
  if (!contact) return null;
  const me = b.self, sens = s.sens, por = contact.porteur;
  const porteur = { x: por.x, y: por.y, vitesse: contact.qualitesPorteur && contact.qualitesPorteur.vitesse, car: contact.qualitesPorteur };
  const valeur = (q) => {
    const recul = (por.x - q.x) * sens;
    if (recul < 0.45 || P.dist(por, q) < 3) return -Infinity;
    const r = evaluerPasse(porteur, sens, { x: q.x, y: q.y, id: 'moi', vitesse: me.vitesse, car: me.car }, contact.adv);
    return r ? r.valeur : -Infinity;
  };
  const points = [];
  for (let dy = -21; dy <= 21; dy += 3) for (const recul of [1, 2.5, 4, 6]) {
    points.push({ x: P.clamp(por.x - sens * recul, 0, 100), y: P.clamp(por.y + dy, 2, P.LARGEUR - 2) });
  }
  // Indifférence : deux points dont la valeur diffère de moins que ce que la projection sait distinguer (un pas de sa course, à MA
  // vitesse) sont équivalents. Je cherche le MAXIMUM de tous les points atteignables (sans dépendre de l'ordre d'examen), puis je
  // garde, parmi ceux qui sont à moins d'une marge de ce maximum, le plus proche de moi (ma place de poste comptant comme un point).
  const marge = vitesseMs(me.vitesse ?? 0) * PAS_PROJECTION;
  const evalues = (contact.atteignable(ref) ? [ref] : []).concat(points.filter((q) => contact.atteignable(q)))
    .map((q) => ({ point: q, v: valeur(q), d: P.dist(me, q) })).filter((c) => Number.isFinite(c.v));
  if (!evalues.length) return null;
  const maxi = Math.max(...evalues.map((c) => c.v));
  const meilleur = evalues.filter((c) => c.v >= maxi - marge).sort((c1, c2) => c1.d - c2.d)[0];
  return meilleur;
}

function candidatsAttaque(b, s, pb, profile, jeuCourant) {
  const me = b.self, bal = s.ball && s.ball.lastSeen, sens = s.sens, num = b.agent.numero;
  if (!bal) return [{ id: 'RETURN_TO_PLAYBOOK', priority: 30, target: { x: me.x, y: me.y }, vmax: 0.6, reason: 'ballon inconnu' }];
  const ref = P.referenceAttaque(num, sens, bal, pb);
  const out = [];
  out.push({ id: 'RETURN_TO_PLAYBOOK', priority: 30, target: ref, vmax: 0.85, reason: 'poste nominal en attaque' });
  // BE_PASS_OPTION : profondeur et angle recevables derrière le porteur.
  const contact = jeuCourant ? lireContactImminent(b, s) : null;
  const offre = lireOffrePasse(b, s, ref, contact);
  out.push({ id: 'BE_PASS_OPTION', priority: 46 * (profile.option ?? 0.5) + 20, target: offre ? offre.point : ref, vmax: 1,
    reason: offre ? 'je m\'offre là où le porteur me sert le mieux avant le contact' : 'option de passe à ma profondeur de poste' });
  // PRESERVE_WIDTH : un canal très large reste tenu même si le ballon est loin.
  // Une aile FERMÉE trop étroite (≤ 15 m entre le ballon et la touche) ne se joue pas : la tenir vaut peu.
  const fermeeEtroite = Math.sign(ref.y - bal.y) !== (bal.y < P.LARGEUR / 2 ? 1 : -1) && Math.min(bal.y, P.LARGEUR - bal.y) <= 15;
  if (Math.abs(ref.y - P.LARGEUR / 2) >= 22) out.push({ id: 'PRESERVE_WIDTH', priority: fermeeEtroite ? 40 : 64, target: { x: ref.x, y: ref.y }, vmax: 0.9, reason: 'canal large tenu (' + ref.y.toFixed(0) + ' m)' });
  // SUPPORT_CARRIER : 5 m derrière le ballon, du côté où je vois le moins de partenaires.
  const mates = Object.values(b.teammates).filter((m) => P.dist(m.lastSeen, bal) <= 12);
  const gauche = mates.filter((m) => m.lastSeen.y < bal.y).length, droite = mates.length - gauche;
  const cote = gauche > droite ? 1 : gauche < droite ? -1 : (bal.y < P.LARGEUR / 2 ? 1 : -1);
  const proche = P.dist(me, bal);
  if (proche <= 25) out.push({ id: 'SUPPORT_CARRIER', priority: 44 * (0.4 + 0.6 * (profile.ruck ?? 0.5)) * Math.max(0.1, 1.1 - proche / 25) + 10,
    target: { x: P.clamp(bal.x - sens * 5, 0, 100), y: P.clamp(bal.y + cote * 5, 1, P.LARGEUR - 1) }, vmax: 1, reason: 'soutien côté le moins occupé (' + (cote > 0 ? '+y' : '-y') + ')' });
  if (jeuCourant && !s.aLeBallon && s.phase === 'PORTE' && s.ball.owner && s.ball.age <= 0.45 && proche <= 16
    && ((num >= 4 && num <= 8) || num === 10 || num === 12 || num === 13)) {
    const adversaires = Object.values(b.opponents).filter(visibleJouable);
    const coequipiers = Object.values(b.teammates).filter(visibleJouable);
    const coteNominal = Math.sign(ref.y - bal.y) || (bal.y < 35 ? 1 : -1);
    const decalage = P.clamp(Math.abs(ref.y - bal.y), 3.5, num <= 8 ? 9 : 17);
    for (const dy of adversaires.length ? [-3.5, 0, 3.5] : []) {
      // Contact imminent : je vise à hauteur de là où le porteur SERA, et seulement un intervalle que j'atteins avant lui.
      const base = contact ? contact.porteur : bal;
      const cible = { x: P.clamp(base.x - sens * (num <= 8 ? 1.8 : 2.8), 0, 100),
        y: P.clamp(base.y + coteNominal * decalage + dy, 3, P.LARGEUR - 3) };
      if (Math.abs(cible.y - base.y) < 3 || (contact && !contact.atteignable(cible))) continue;
      const air = espaceDevant(cible, sens, adversaires, 13, 0.55);
      const voisin = coequipiers.some(m => P.dist(m.lastSeen, cible) < 3);
      if (air < 4 || voisin) continue;
      const soutien = { id: 'ATTACK_GAP', priority: 47 + air * 1.4 - Math.abs(dy),
        target: cible, vmax: 1, reason: 'course à hauteur dans un intervalle observé' };
      out.push(soutien);
    }
  }
  const croisee = jeuCourant ? lireCroisee(b, s) : null;
  if (croisee) out.push(croisee);
  return out;
}

// Course croisée : je suis à l'extérieur d'un porteur qui dérive latéralement, et je VOIS les défenseurs
// glisser avec lui. Je repique à contre-sens, derrière lui, pour une passe croisée possible. Le porteur reste
// seul juge de me la donner (open-play.js) ; aucun défenseur n'est « fixé » par script.
function lireCroisee(b, s) {
  const num = b.agent.numero;
  if (s.phase !== 'PORTE' || s.aLeBallon || !s.ball.owner || s.ball.owner[0] !== s.team || s.ball.age > 0.45) return null;
  if (![10, 12, 13, 15, 11, 14].includes(num)) return null;
  const fiche = b.teammates[s.ball.owner];
  if (!fiche || !visibleJouable(fiche)) return null;
  const sens = s.sens, me = b.self, p = fiche.lastSeen;
  const vy = fiche.vy || 0;
  if (Math.abs(vy) < 2.5) return null;                              // le porteur ne dérive pas
  const derive = Math.sign(vy);
  const dy = (me.y - p.y) * derive, recul = (p.x - me.x) * sens;
  if (dy < 3 || dy > 12 || recul < -0.5 || recul > 8) return null;  // je suis à l'extérieur, à hauteur ou en retrait
  const def = Object.values(b.opponents).filter((o) => visibleJouable(o) && Math.abs(o.lastSeen.y - p.y) <= 15 && (o.lastSeen.x - p.x) * sens >= -2 && (o.lastSeen.x - p.x) * sens <= 12);
  if (def.length < 2) return null;
  const glissent = def.filter((o) => (o.vy || 0) * derive >= 1.5).length;
  if (glissent * 2 < def.length) return null;                       // la défense ne glisse pas avec lui
  const cible = { x: P.clamp(p.x - sens * 2.5, 0, 100), y: P.clamp(p.y - derive * 3.5, 2, P.LARGEUR - 2) };
  return { id: 'CROSS_RUN', priority: 66 + Math.min(4, glissent), target: cible, vmax: 1,
    reason: `croisée : ${glissent}/${def.length} défenseurs glissent avec le porteur` };
}

// Renforts d'attaque décidés par le joueur lui-même, d'après ce QU'IL voit côté ouvert :
//  - JOIN_LINE : l'arrière s'intercale entre le 13 et l'aile quand il compte autant ou plus d'attaquants
//    (lui compris) que de défenseurs côté ouvert, que la largeur le permet et que son camp n'est pas menacé ;
//  - SWITCH_WING : l'ailier du côté fermé (trop étroit pour être joué) quitte son aile et vient en renfort
//    côté ouvert. Aucun n'est désigné : chacun compare ce renfort à ses autres placements.
function profondeurIntercale(b, s, treize, bal, sens) {
  const x13 = (treize ? treize.lastSeen.x : bal.x - sens * 12) - sens * 2.5;
  const porteur = s.ball.owner && s.ball.owner[0] === s.team ? b.teammates[s.ball.owner] : null;
  if (!porteur || s.phase !== 'PORTE') return x13;
  const xPorteur = porteur.lastSeen.x - sens * 4;
  return sens > 0 ? Math.min(x13, xPorteur) : Math.max(x13, xPorteur); // la plus profonde des deux
}

function candidatsRenfort(b, s) {
  const num = b.agent.numero, bal = s.ball && s.ball.lastSeen;
  if (!bal || !s.maPoss || s.aLeBallon || (s.phase !== 'PORTE' && s.phase !== 'RUCK')) return [];
  if (num !== 15 && num !== 11 && num !== 14) return [];
  const sens = s.sens;
  const ouvert = bal.y < P.LARGEUR / 2 ? 1 : -1; // le côté ouvert est vers le centre du terrain
  const largeurOuverte = ouvert > 0 ? P.LARGEUR - bal.y : bal.y;
  const largeurFermee = P.LARGEUR - largeurOuverte;
  const coteOuvert = (p) => (p.y - bal.y) * ouvert > 4;
  const att = Object.values(b.teammates).filter((m) => m.age <= 1.5 && coteOuvert(m.lastSeen)
    && (bal.x - m.lastSeen.x) * sens >= -1 && (bal.x - m.lastSeen.x) * sens <= 18).length;
  const def = Object.values(b.opponents).filter((o) => o.age <= 1.5 && coteOuvert(o.lastSeen)
    && (o.lastSeen.x - bal.x) * sens >= -3 && (o.lastSeen.x - bal.x) * sens <= 20).length;
  const dMaLigne = Math.abs(bal.x - (s.team === 'A' ? 0 : 100));
  const me = b.self;
  const out = [];
  // Engagement : un arrière déjà monté dans la ligne (≤ 16 m derrière le ballon) y reste tant que la
  // défense n'est pas nettement plus nombreuse ; sans cela il hésitait à chaque décision sans jamais arriver.
  const dejaDansLaLigne = num === 15 && (bal.x - me.x) * sens <= 16 && (me.y - bal.y) * ouvert > 4;
  if (num === 15 && dMaLigne >= (dejaDansLaLigne ? 30 : 40) && largeurOuverte >= 25) {
    const surnombre = att + 1 - def;
    if (surnombre >= (dejaDansLaLigne ? -1 : 0)) {
      const treize = Object.values(b.teammates).find((m) => m.numero === 13 && m.age <= 1.5);
      const y13 = treize ? treize.lastSeen.y : bal.y + ouvert * 22;
      out.push({ id: 'JOIN_LINE', priority: Math.min(72, 63 + 3 * surnombre) + (dejaDansLaLigne ? 6 : 0),
        // Profondeur prise sur le 13 vu (2,5 m en retrait) : sinon l'arrière arrivait à hauteur des passeurs
        // et n'était jamais une option de passe légale (mesuré : 13,5 ballons reçus contre 20,7 avant).
        // Lancé : au moins 4 m de recul sur le porteur vu (mesuré : il arrivait à 0-2 m, à plat, sans élan).
        target: { x: P.clamp(profondeurIntercale(b, s, treize, bal, sens), 0, 100), y: P.clamp(y13 + ouvert * 5, 3, P.LARGEUR - 3) }, vmax: 1,
        reason: `intercalé : ${att + 1} attaquants contre ${def} défenseurs vus côté ouvert` });
    }
  }
  const fermeIci = (num === 11 && ouvert > 0) || (num === 14 && ouvert < 0);
  // Engagement de l'ailier : déjà passé côté ouvert, il ne repart pas sur son aile au moindre écart.
  const dejaPasse = fermeIci && (me.y - bal.y) * ouvert > 2;
  if (fermeIci && largeurFermee <= (dejaPasse ? 22 : 15) && largeurOuverte >= (dejaPasse ? 30 : 40)) {
    out.push({ id: 'SWITCH_WING', priority: 68 + (def <= att ? 2 : 0) + (dejaPasse ? 6 : 0),
      // Il entre comme coureur au milieu, derrière le 10, puis relit le jeu à chaque décision.
      target: (() => {
        const dix = Object.values(b.teammates).find((m) => m.numero === 10 && m.age <= 1.5);
        return dix ? { x: P.clamp(dix.lastSeen.x - sens * 3, 0, 100), y: P.clamp(dix.lastSeen.y + ouvert * 5, 3, P.LARGEUR - 3) }
          : { x: P.clamp(bal.x - sens * 13, 0, 100), y: P.clamp(bal.y + ouvert * 13, 3, P.LARGEUR - 3) };
      })(), vmax: 1,
      reason: `aile fermée de ${largeurFermee.toFixed(0)} m : renfort côté ouvert` });
  }
  return out;
}

// « Imaginer le jeu du coéquipier » (aucune IA collective, aucune parole imposée) : l'agent suppose que chaque
// coéquipier qu'il VOIT viendra occuper l'endroit où il est déjà ou vers lequel il court, et que celui qui est
// plus près d'un point l'atteindra avant lui. S'il convoite le même point, il lui laisse la place et se décale
// latéralement (≥ 2,2 m), du côté où il a déjà le plus de champ. Sa décision reste la sienne.
const ESPACE_COEQUIPIER = 2.2;
function imaginerLeJeuDesCoequipiers(b, cible) {
  const moi = b.self;
  let t = { x: cible.x, y: cible.y };
  for (let tour = 0; tour < 3; tour++) {
    let gene = null, dMin = Infinity;
    for (const m of Object.values(b.teammates)) {
      if (!m.lastSeen || m.numero === moi.numero) continue;
      const dm = P.dist(m.lastSeen, t);
      if (dm >= ESPACE_COEQUIPIER) continue;
      const dMoi = P.dist(moi, t);
      // Il y sera avant moi (ou à égalité : le numéro le plus bas garde la place, convention locale connue de tous).
      if (dm < dMoi - 0.3 || (Math.abs(dm - dMoi) <= 0.3 && m.numero < moi.numero)) { if (dm < dMin) { dMin = dm; gene = m; } }
    }
    if (!gene) break;
    const cote = Math.abs(t.y - gene.lastSeen.y) > 0.2 ? Math.sign(t.y - gene.lastSeen.y) : (moi.y >= gene.lastSeen.y ? 1 : -1);
    const ny = gene.lastSeen.y + cote * ESPACE_COEQUIPIER;
    t = { x: t.x, y: P.clamp(ny, 2, P.LARGEUR - 2) };
    if (Math.abs(t.y - ny) > 0.01) t.y = P.clamp(gene.lastSeen.y - cote * ESPACE_COEQUIPIER, 2, P.LARGEUR - 2); // bord de touche : de l'autre côté
  }
  return t;
}

// Choisit son placement. `goalId` = but retenu par le sélecteur (il restreint les familles).
function individualPlacement(beliefs, goalId, playbook, profile = {}, jeuCourant = false) {
  const pb = P.lirePlaybook(playbook);
  const s = deriveSituation(beliefs);
  const couverture = jeuCourant && lireCouverture(beliefs, s);
  let cands;
  const pressePlaq = s.advPoss ? candidatPresse(beliefs, s, jeuCourant) : null;
  if (goalId === 'COVER_BACKFIELD' || goalId === 'PREVENT_TRY') {
    const bal = s.ball && s.ball.lastSeen;
    cands = [{ id: goalId === 'PREVENT_TRY' ? 'PREVENT_TRY' : 'COVER_BACKFIELD', priority: goalId === 'PREVENT_TRY' ? 56 : 60,
      target: bal ? (goalId === 'PREVENT_TRY' ? { x: P.clamp(bal.x - s.sens * 6, 0, 100), y: bal.y } : P.referenceFond(s.sens, bal, pb)) : { x: beliefs.self.x, y: beliefs.self.y },
      vmax: goalId === 'PREVENT_TRY' ? 1 : 0.75, reason: goalId === 'PREVENT_TRY' ? 'intercepte entre le porteur et la ligne' : 'profondeur conservée' }];
    // En attaque, l'arrière met en balance sa profondeur et un renfort dans la ligne.
    if (goalId === 'COVER_BACKFIELD' && jeuCourant) cands = cands.concat(candidatsRenfort(beliefs, s));
    // Le plus proche du porteur le plaque ; les autres, au lieu de converger tous vers le même point devant le porteur,
    // marquent un attaquant menaçant qu'aucun partenaire ne tient.
    if (s.advPoss) {
      if (pressePlaq) cands.push(pressePlaq);
      const m = candidatMarquage(beliefs, s, P.referenceDefense(s.numero, s.sens, bal || { x: beliefs.self.x, y: beliefs.self.y }, pb));
      if (m && goalId === 'PREVENT_TRY') { m.priority += 6; cands.push(m); }
    }
  } else if (goalId === 'CONTEST_AERIAL_BALL') {
    // BALLON AU SOL (coup de pied retombé, ballon échappé) : le joueur qui a choisi de le disputer court DESSUS, là où il
    // l'a vu. Coup de pied en l'air : il court vers SON estimation du point de chute (lecture de trajectoire).
    const bal = s.ball && s.ball.lastSeen;
    if (s.chute) cands = [{ id: 'CONTEST_KICK', priority: 80, target: { x: s.chute.x, y: s.chute.y }, vmax: 1, reason: 'je lis la trajectoire : je vais sous le ballon' }];
    else if (bal && s.ball.state === 'LOOSE') cands = [{ id: 'RECOVER_LOOSE_BALL', priority: 80, target: { x: bal.x, y: bal.y }, vmax: 1, reason: 'ballon au sol : je vais le ramasser' }];
    else return null;
  } else if (goalId === 'DEFEND') cands = candidatsDefense(beliefs, s, pb, jeuCourant);
  else if (goalId === 'SUPPORT_CARRIER' || goalId === 'BE_PASS_OPTION' || goalId === 'RETURN_TO_PLAYBOOK' || goalId === 'GAIN_TERRITORY' || goalId === 'RETAIN_POSSESSION') {
    cands = s.maPoss || s.aLeBallon ? candidatsAttaque(beliefs, s, pb, profile, jeuCourant) : candidatsDefense(beliefs, s, pb, jeuCourant);
    if (goalId === 'SUPPORT_CARRIER') cands = cands.filter((c) => c.id === 'SUPPORT_CARRIER' || c.id === 'ATTACK_GAP' || c.id === 'CROSS_RUN' || c.id === 'RETURN_TO_PLAYBOOK');
    if (goalId === 'BE_PASS_OPTION') cands = cands.filter((c) => c.id !== 'SUPPORT_CARRIER');
    if (jeuCourant && (goalId === 'BE_PASS_OPTION' || goalId === 'RETURN_TO_PLAYBOOK')) cands = cands.concat(candidatsRenfort(beliefs, s));
    if (goalId === 'RETURN_TO_PLAYBOOK') cands = cands.filter((c) => c.id === 'RETURN_TO_PLAYBOOK');
  } else cands = null; // les autres buts (plan GOAP, mêlée, touche) conduisent le joueur autrement
  // DERNIER RIDEAU : couper la percée est UN candidat de plus, comparé aux autres placements du joueur (doc 21), jamais un ordre
  // qui les remplace. Hors des buts de placement, c'est le seul qu'il envisage.
  if (couverture) cands = (cands || []).concat([{ id: 'COVER_BREAK', priority: 85, target: couverture, vmax: 1, reason: 'dernier rideau : coupe la course vers l’en-but' }]);
  if (!cands) return null;
  // Coût de déplacement : temps estimé + pénalité hors-jeu (un candidat hors-jeu est INVALIDE).
  const sens = s.sens;
  const evalues = cands.map((c) => {
    const d = P.dist(beliefs.self, c.target);
    const v = Math.max(3, (profile.vitesseMs || 6.5) * (1 - (profile.perteVitesseFatigue || 0) * (profile.fatigue || 0)));
    const t = d / v;
    const pt = s.pt;
    const horsJeu = pt && c.id !== 'PRESS_CARRIER' ? (c.target.x - pt.x) * sens > 0.3 && (s.phase === 'RUCK' || s.phase === 'MAUL') : false;
    return Object.assign({}, c, { travel: +t.toFixed(2), valide: !horsJeu, score: c.priority - 2.5 * t });
  });
  const valides = evalues.filter((c) => c.valide);
  valides.sort((a, c) => c.score - a.score || a.id.localeCompare(c.id, 'en'));
  const choix = valides[0] || evalues.sort((a, c) => c.score - a.score)[0];
  // Aller AU BALLON (plaquer, disputer un coup de pied, ramasser un ballon au sol) vise un point précis : on n'en est pas
  // écarté parce qu'un partenaire est proche (l'espacement ne vaut que pour les places de ligne et de soutien).
  const surLeBallon = choix.id === 'PRESS_CARRIER' || choix.id === 'CONTEST_KICK' || choix.id === 'RECOVER_LOOSE_BALL';
  const cible = surLeBallon ? choix.target : imaginerLeJeuDesCoequipiers(beliefs, choix.target);
  return Object.freeze({ placementGoal: choix.id, target: Object.freeze({ x: +P.clamp(cible.x, 0, 100).toFixed(3), y: +P.clamp(cible.y, 0, P.LARGEUR).toFixed(3) }),
    vmaxFactor: choix.vmax, reason: choix.reason, candidates: Object.freeze(evalues.map((c) => Object.freeze({ id: c.id, score: +c.score.toFixed(2), valide: c.valide }))) });
}

module.exports = { candidatsGardeRuck, individualPlacement, candidatPresse, candidatsDefense, candidatsRenfort, lireCroisee, lireAttaqueAdverse, GAP_MIN };

  };
  defs["lineout-call.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, appel de touche INDIVIDUEL (RM4-G20 / G32, première tranche).
 *
 * Le n°9 de l'équipe qui lance prend l'initiative : il demande l'avis du 10
 * (LINEOUT_ASK), le 10 répond selon ce QU'IL voit (LINEOUT_WIDE / MIDDLE /
 * FRONT), puis le 9 tranche lui-même et annonce son option (LINEOUT_MAUL ou
 * ballon sorti). Les avants qui ENTENDENT l'appel décident chacun de le suivre :
 * s'ils captent le lancer, ils demandent le maul au moteur. Le moteur reste seul
 * juge : le maul n'existe que si le sauteur capte réellement et que des soutiens
 * sont réellement liés autour de lui (loi 16). Aucun message ne déplace un
 * joueur ni ne crée un ballon ; un avant hors de portée de voix n'apprend rien.
 *
 * Fonctions pures (aucun état partagé, aucun Date.now()/Math.random()).
 * Les poids sont des hypothèses d'ingénierie, à calibrer (G36/G41).
 */
'use strict';
const { voix } = require('./personality.js');

const LARGEUR = 70;
const OPTIONS_SORTIE = Object.freeze(['LINEOUT_FRONT', 'LINEOUT_MIDDLE', 'LINEOUT_BACK', 'LINEOUT_WIDE']);
const APPELS_DU_NEUF = Object.freeze(['LINEOUT_MAUL', ...OPTIONS_SORTIE]);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Distance (m) du ballon perçu à la ligne d'essai adverse, du point de vue de l'équipe `team`.
function distanceEssai(b) {
  const p = b.ball && b.ball.lastSeen;
  if (!p) return null;
  const sens = b.self.sensAttaque || (b.agent.team === 'A' ? 1 : -1);
  return sens > 0 ? 100 - p.x : p.x;
}

// Avis du 10 : il compte les joueurs QU'IL voit au large (plus de 16 m de la
// touche du lancer, à moins de 25 m de la marque en longueur). Surnombre perçu
// -> au large ; près de sa propre ligne -> devant (lancer le plus sûr) ; sinon milieu.
function avisDuDix(b) {
  const p = b.ball && b.ball.lastSeen;
  if (!p) return 'LINEOUT_MIDDLE';
  const versCentre = p.y <= LARGEUR / 2 ? 1 : -1;
  const auLarge = (q) => (q.y - p.y) * versCentre > 16 && Math.abs(q.x - p.x) <= 25;
  let att = 1; // lui-même
  for (const m of Object.values(b.teammates)) if (m.age <= 2 && auLarge(m.lastSeen)) att++;
  let def = 0;
  for (const o of Object.values(b.opponents)) if (o.age <= 2 && auLarge(o.lastSeen)) def++;
  const de = distanceEssai(b);
  if (de != null && de >= 78) return 'LINEOUT_FRONT';
  return att - def >= 1 ? 'LINEOUT_WIDE' : 'LINEOUT_MIDDLE';
}

// Décision du 9 après avoir (ou non) reçu l'avis du 10. Renvoie l'appel et les
// utilités comparées (pour l'explicabilité). `t` sert à une fluctuation
// individuelle déterministe : un même 9 ne joue pas toujours la même touche.
function choixDuNeuf(b, avis, playbook, t) {
  const de = distanceEssai(b);
  const d = de == null ? 50 : de;
  // Attrait du maul selon la distance à l'en-but adverse (près de la ligne, le
  // maul porté est l'arme principale ; loin, il sert surtout à fixer).
  const zone = d <= 10 ? 1 : d <= 22 ? 0.78 : d <= 50 ? 0.4 : d <= 65 ? 0.15 : 0;
  // Consigne de club « maul en touche » (lecture seule) : 0,45 = référence.
  const pref = clamp((playbook && playbook.maulTouche != null ? playbook.maulTouche : 0.45) / 0.45, 0.2, 2);
  const score = b.score ? (b.agent.team === 'A' ? b.score.A - b.score.B : b.score.B - b.score.A) : 0;
  const finDeMatch = b.t > 4800 * 0.8;
  const maul = 10 * zone * pref + (finDeMatch && score < 0 && d <= 22 ? 2 : 0);
  const bruit = (((b.agent.numero * 37 + Math.floor(t * 2) * 101) % 17) - 8) * 0.25; // ±2
  const sortie = 5 + bruit + (avis === 'LINEOUT_WIDE' ? 2.5 : 0);
  if (maul > sortie) return { appel: 'LINEOUT_MAUL', maul, sortie };
  return { appel: avis && OPTIONS_SORTIE.includes(avis) ? avis : 'LINEOUT_MIDDLE', maul, sortie };
}

/*
 * Mémoire de touche d'UN agent. `etape(b, state, comm, me)` est appelée à chaque
 * tick de parole ; elle renvoie la liste des événements de l'agent (explicabilité).
 * `demandeMaul()` dit si CET agent, ayant entendu l'appel, demandera le maul s'il capte.
 */
class LineoutMind {
  constructor(agent) {
    this.agent = agent; // { team, numero }
    this.id = agent.team + agent.numero;
    this.reset(null);
  }

  reset(debut) {
    this.debut = debut;          // t d'entrée en phase TOUCHE (null hors touche)
    this.question = null;        // id de LINEOUT_ASK émis (9)
    this.questionT = null;
    this.avis = null;            // avis du 10 entendu par le 9
    this.appel = null;           // option annoncée par le 9 (9) ou entendue (autres)
    this.repondu = new Set();    // questions auxquelles ce 10 a répondu
    this.vus = new Set();        // appels déjà traités
  }

  demandeMaul() { return this.debut !== null && this.agent.numero <= 8 && this.appel === 'LINEOUT_MAUL'; }

  etape(b, state, comm, me, playbook) {
    const out = [];
    const t = state.tempsMatch;
    if (b.phase !== 'TOUCHE') { if (this.debut !== null) this.reset(null); return out; }
    if (this.debut === null) this.reset(t);
    const lance = b.possession === this.agent.team;
    if (!lance) return out; // la défense de touche n'a pas encore de dialogue (G20 suite)

    // Ce que j'entends des partenaires (traité une seule fois).
    for (const h of b.heard) {
      const cle = h.id || (h.from + ':' + h.kind + ':' + h.age);
      if (this.vus.has(cle)) continue;
      this.vus.add(cle);
      const du9 = h.from === this.agent.team + '9';
      if (this.agent.numero === 10 && h.kind === 'LINEOUT_ASK' && du9 && h.toId === this.id && !this.repondu.has(h.id) && comm && me) {
        const avis = avisDuDix(b);
        const r = comm.emitReponse({ speakerId: this.id, team: this.agent.team, kind: avis, x: me.x, y: me.y, time: t, volume: voix(me.car ? me.car.communication : null), toId: h.from, replyTo: h.id });
        if (r.accepted) { this.repondu.add(h.id); out.push({ type: 'LINEOUT_ADVICE', avis, to: h.from }); }
      } else if (this.agent.numero === 9 && h.from === this.agent.team + '10' && h.replyTo && h.replyTo === this.question) {
        this.avis = h.kind;
        out.push({ type: 'LINEOUT_ADVICE_HEARD', avis: h.kind });
      } else if (du9 && APPELS_DU_NEUF.includes(h.kind) && this.agent.numero !== 9 && h.confidence >= 0.25) {
        this.appel = h.kind;
        out.push({ type: 'LINEOUT_CALL_HEARD', appel: h.kind, confidence: h.confidence });
      }
    }

    // Initiative du 9 : question au 10 dès qu'il est près de l'alignement, puis décision.
    if (this.agent.numero === 9 && comm && me && !this.appel) {
      const p = b.ball && b.ball.lastSeen;
      const pret = p && b.ball.state !== 'AIR' && Math.hypot(me.x - p.x, me.y - p.y) <= 18;
      if (pret && this.question === null) {
        const r = comm.emit({ speakerId: this.id, team: this.agent.team, kind: 'LINEOUT_ASK', x: me.x, y: me.y, time: t, volume: voix(me.car ? me.car.communication : null), toId: this.agent.team + '10' });
        if (r.accepted) { this.question = r.id; this.questionT = t; out.push({ type: 'LINEOUT_ASKED', to: this.agent.team + '10' }); }
      } else if (this.question !== null && (this.avis || t - this.questionT >= 3)) {
        // Le 9 tranche, avec ou sans avis (un 10 trop loin ne répond pas).
        const c = choixDuNeuf(b, this.avis, playbook, t);
        const r = comm.emit({ speakerId: this.id, team: this.agent.team, kind: c.appel, x: me.x, y: me.y, time: t, volume: voix(me.car ? me.car.communication : null) });
        if (r.accepted) {
          this.appel = c.appel;
          out.push({ type: 'LINEOUT_CALLED', appel: c.appel, avis: this.avis, maul: +c.maul.toFixed(2), sortie: +c.sortie.toFixed(2) });
        }
      }
    }
    return out;
  }
}

module.exports = { LineoutMind, avisDuDix, choixDuNeuf, distanceEssai, APPELS_DU_NEUF };

  };
  defs["local-communication.js"] = function (module, exports, require) {
/*
 * Rugby Manager V4 — communication vocale locale (prototype autonome).
 *
 * TRANSPORT DE SIGNAUX SEULEMENT : aucune selection de but, aucun ordre de
 * placement, aucune connaissance globale ni mutation du moteur physique.
 * Chaque joueur decide lui-meme s'il parle puis interprete ce qu'il entend.
 * Le moteur pourra raccorder ce transport lors de RM4-G04/G08.
 *
 * Toutes les durees sont exprimees en secondes de TEMPS SIMULE.
 * Determinisme strict : pas de Math.random(), de timer ni de Date.now().
 */
'use strict';

const CALLS = Object.freeze({
  MINE: Object.freeze({ label: "J'ai !", radiusM: 14, ttlSeconds: 1.2 }),
  BALL: Object.freeze({ label: 'Ballon !', radiusM: 17, ttlSeconds: 1.4 }),
  INSIDE: Object.freeze({ label: 'Intérieur !', radiusM: 18, ttlSeconds: 1.5 }),
  OUTSIDE: Object.freeze({ label: 'Extérieur !', radiusM: 18, ttlSeconds: 1.5 }),
  SUPPORT: Object.freeze({ label: 'Soutien !', radiusM: 16, ttlSeconds: 1.4 }),
  HOLD: Object.freeze({ label: 'Tiens !', radiusM: 16, ttlSeconds: 1.2 }),
  UP: Object.freeze({ label: 'Monte !', radiusM: 19, ttlSeconds: 1.3 }),
  SLIDE: Object.freeze({ label: 'Glisse !', radiusM: 19, ttlSeconds: 1.3 }),
  COVER: Object.freeze({ label: 'Je couvre !', radiusM: 18, ttlSeconds: 1.5 }),
  KICK: Object.freeze({ label: 'Pied !', radiusM: 22, ttlSeconds: 1.5 }),
  LEAVE: Object.freeze({ label: 'Laisse !', radiusM: 15, ttlSeconds: 1.0 }),
  // Dialogues courts 9 ↔ 10 puis demandes du 9 aux partenaires.
  LINEOUT_ASK: Object.freeze({ label: 'Touche, on joue quoi ?', radiusM: 24, ttlSeconds: 2.5 }),
  LINEOUT_FRONT: Object.freeze({ label: 'Touche devant !', radiusM: 22, ttlSeconds: 2.2 }),
  LINEOUT_MIDDLE: Object.freeze({ label: 'Touche milieu !', radiusM: 22, ttlSeconds: 2.2 }),
  LINEOUT_BACK: Object.freeze({ label: 'Touche fond !', radiusM: 22, ttlSeconds: 2.2 }),
  LINEOUT_MAUL: Object.freeze({ label: 'Touche, maul !', radiusM: 22, ttlSeconds: 2.2 }),
  LINEOUT_WIDE: Object.freeze({ label: 'Touche au large !', radiusM: 22, ttlSeconds: 2.2 }),
  SCRUM_8_ASK: Object.freeze({ label: 'Huit, tu peux partir ?', radiusM: 18, ttlSeconds: 2.4 }),
  SCRUM_8_READY: Object.freeze({ label: 'Je peux partir !', radiusM: 18, ttlSeconds: 2.1 }),
  SCRUM_8_BLOCKED: Object.freeze({ label: 'Non, je garde !', radiusM: 18, ttlSeconds: 2.1 }),
  SCRUM_8_BREAK: Object.freeze({ label: 'Départ du huit !', radiusM: 19, ttlSeconds: 2.2 }),
  // "Prêt" = possibilité. "J'y vais" = prise imminente : le 9 peut réagir.
  SCRUM_8_GOING: Object.freeze({ label: "Neuf, j'y vais !", radiusM: 12, ttlSeconds: 0.9 }),
  SCRUM_8_ABORT: Object.freeze({ label: 'Neuf, je laisse !', radiusM: 12, ttlSeconds: 0.9 }),
  SCRUM_9_ACK: Object.freeze({ label: "Reçu, j'te suis !", radiusM: 12, ttlSeconds: 0.9 }),
  SCRUM_OPTIONS_ASK: Object.freeze({ label: 'On joue au près, au large ou on avance ?', radiusM: 25, ttlSeconds: 2.5 }),
  SCRUM_NEAR: Object.freeze({ label: 'Au près !', radiusM: 24, ttlSeconds: 2.2 }),
  SCRUM_WIDE: Object.freeze({ label: 'Au large !', radiusM: 25, ttlSeconds: 2.2 }),
  SCRUM_ADVANCE: Object.freeze({ label: 'On avance !', radiusM: 22, ttlSeconds: 2.2 }),
  SCRUM_ASK: Object.freeze({ label: 'Mêlée, comment ça tient ?', radiusM: 20, ttlSeconds: 2.5 }),
  SCRUM_STEADY: Object.freeze({ label: 'Stables !', radiusM: 19, ttlSeconds: 1.8 }),
  SCRUM_DRIVE: Object.freeze({ label: 'Poussée forte !', radiusM: 19, ttlSeconds: 1.8 }),
  SCRUM_PRESSURE: Object.freeze({ label: 'Ça tourne !', radiusM: 19, ttlSeconds: 1.7 }),
  SCRUM_UNSTABLE: Object.freeze({ label: 'Ça lâche !', radiusM: 19, ttlSeconds: 1.7 }),
  KICK_HIGH: Object.freeze({ label: 'Chandelle !', radiusM: 28, ttlSeconds: 2.3 }),
  KICK_CHASE: Object.freeze({ label: 'Chasse !', radiusM: 28, ttlSeconds: 1.9 }),
});

function validNumber(x, name) {
  if (typeof x !== 'number' || !Number.isFinite(x)) {
    throw new TypeError(name + ' doit être fini');
  }
}
function checkActor(id, team, x, y, time) {
  if (team !== 'A' && team !== 'B') throw new TypeError('équipe invalide');
  if (typeof id !== 'string' || !new RegExp('^' + team + '(?:[1-9]|1[0-5])$').test(id)) {
    throw new TypeError('identifiant joueur invalide');
  }
  validNumber(x, 'x');
  validNumber(y, 'y');
  validNumber(time, 'time');
  if (time < 0) throw new RangeError('temps négatif');
}
function distance(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

/*
 * Une petite file d'événements acoustiques est nécessaire pour simuler le
 * délai et la portée. Ce n'est PAS une IA d'équipe : elle ne contient aucune
 * attribution, position-cible, goal, plan, ordre de mouvement ou décision.
 */
class LocalCommunication {
  constructor(options = {}) {
    this.baseLatencySeconds = options.baseLatencySeconds ?? 0.12;
    this.soundSpeedMps = options.soundSpeedMps ?? 343;
    this.cooldownSeconds = options.cooldownSeconds ?? 0.7;
    this.maxPending = options.maxPending ?? 256;
    this.enabled = options.enabled !== false;
    for (const k of ['baseLatencySeconds', 'soundSpeedMps', 'cooldownSeconds', 'maxPending']) {
      validNumber(this[k], k);
    }
    if (this.baseLatencySeconds < 0 || this.soundSpeedMps <= 0 ||
        this.cooldownSeconds < 0 || !Number.isInteger(this.maxPending) || this.maxPending < 1) {
      throw new RangeError('paramètres de communication invalides');
    }
    this.messages = [];
    this.lastBySpeaker = new Map();
    this.sequence = 0;
  }

  // RÉPONSE d'un agent à une question : si la question n'est plus audible (expirée entre-temps, jamais entendue), le joueur
  // ne dit rien — il ne fait pas planter le match. `emit` reste strict (pas de télépathie) pour tout autre usage.
  emitReponse(msg) {
    try { return this.emit(msg); } catch (e) {
      if (e instanceof TypeError && /réponse sans demande/.test(e.message)) return { accepted: false, reason: 'QUESTION_PERIMEE' };
      throw e;
    }
  }

  emit({ speakerId, team, kind, x, y, time, available = true,
         toId = null, replyTo = null, phaseId = null, volume = 1 }) {
    validNumber(volume, 'volume');
    if (volume <= 0 || volume > 1) throw new RangeError('volume hors ]0,1]');
    checkActor(speakerId, team, x, y, time);
    if (!Object.prototype.hasOwnProperty.call(CALLS, kind)) {
      throw new TypeError('appel inconnu : ' + kind);
    }
    if (toId !== null) {
      if (typeof toId !== 'string' ||
          !new RegExp('^' + team + '(?:[1-9]|1[0-5])' + '$').test(toId) ||
          toId === speakerId) {
        throw new TypeError('destinataire invalide');
      }
    }
    if (replyTo !== null &&
        (typeof replyTo !== 'string' || !/^CALL-[1-9][0-9]*$/.test(replyTo))) {
      throw new TypeError('réponse à un appel invalide');
    }
    if (phaseId !== null && (typeof phaseId !== 'string' ||
        !/^[A-Za-z0-9][A-Za-z0-9:_-]{0,63}$/.test(phaseId))) {
      throw new TypeError('phaseId invalide');
    }
    if ((kind === 'SCRUM_8_GOING' || kind === 'SCRUM_8_ABORT') &&
        speakerId !== team + '8') {
      throw new TypeError('seul le numéro 8 peut annoncer son départ/abandon');
    }
    // Le rôle de demi se lit dans la situation (le joueur libre au pied de la mêlée), pas dans un numéro : le 8 prévient
    // NOMMÉMENT celui qui l'a appelé (jamais tout le monde, jamais lui-même) et celui-ci lui accuse réception.
    if ((kind === 'SCRUM_8_GOING' || kind === 'SCRUM_8_ABORT') &&
        (typeof toId !== 'string' || toId === speakerId)) {
      throw new TypeError('le 8 doit prévenir directement le partenaire qui l\'a appelé');
    }
    if (kind === 'SCRUM_9_ACK' && toId !== team + '8') {
      throw new TypeError('l\'accusé doit répondre directement au 8');
    }
    // Un accusé ne se dit qu'à une annonce qu'on a ENTENDUE, adressée à soi, dans la même mêlée (pas de télépathie, pas d'imposteur).
    if (kind === 'SCRUM_9_ACK' && replyTo === null && !this.messages.some((g) => g.kind === 'SCRUM_8_GOING' && g.team === team && g.toId === speakerId &&
        g.phaseId === phaseId && g.receivedBy.has(speakerId))) {
      throw new TypeError('l\'accusé répond à une annonce du 8 entendue');
    }
    if (!this.enabled || !available) return { accepted: false, reason: 'UNAVAILABLE' };
    // Une réponse n'est possible que si le joueur a EFFECTIVEMENT entendu
    // la question et peut encore en discuter ; pas de télépathie.
    if (replyTo !== null) {
      const original = this.messages.find(msg => msg.id === replyTo);
      if (!original || original.team !== team ||
          original.speakerId !== toId ||
          (original.toId !== null && original.toId !== speakerId) ||
          (phaseId !== null && original.phaseId !== phaseId) ||
          !original.receivedBy.has(speakerId) ||
          time < original.emittedAt || time > original.expiresAt) {
        throw new TypeError('réponse sans demande réellement entendue');
      }
    }
    const previous = this.lastBySpeaker.get(speakerId);
    if (previous != null && time < previous) throw new RangeError('temps non monotone pour ' + speakerId);
    // Un "je pars" ne doit pas être bloqué par le "je suis prêt" dit
    // quelques instants avant : c'est le message le plus important pour le 9.
    // On conserve toutefois une émission maximum de chaque alerte par phase.
    const critical = kind === 'SCRUM_8_GOING' || kind === 'SCRUM_8_ABORT' ||
      kind === 'SCRUM_9_ACK';
    if (critical && phaseId === null) {
      throw new TypeError('phaseId obligatoire pour une alerte de mêlée');
    }
    if (previous != null && time - previous < this.cooldownSeconds && !critical) {
      return { accepted: false, reason: 'COOLDOWN' };
    }
    this.prune(time);
    if (critical && this.messages.some(m => m.speakerId === speakerId &&
        m.kind === kind && m.phaseId === phaseId)) {
      return { accepted: false, reason: 'DUPLICATE_PHASE_CALL' };
    }
    if (this.messages.length >= this.maxPending) {
      return { accepted: false, reason: 'QUEUE_FULL' };
    }
    const id = 'CALL-' + (++this.sequence);
    const spec = CALLS[kind];
    this.messages.push({
      id, speakerId, team, kind, x, y, toId, replyTo, phaseId, emittedAt: time, volume, // volume : voix du locuteur (portée = rayon × volume)
      expiresAt: time + spec.ttlSeconds, receivedBy: new Set(),
    });
    this.lastBySpeaker.set(speakerId, time);
    return { accepted: true, id };
  }

  hear({ listenerId, team, x, y, time, available = true, hearing = 1,
         phaseId = null }) {
    checkActor(listenerId, team, x, y, time);
    validNumber(hearing, 'hearing');
    if (hearing < 0 || hearing > 1) throw new RangeError('hearing hors [0,1]');
    if (phaseId !== null && (typeof phaseId !== 'string' ||
        !/^[A-Za-z0-9][A-Za-z0-9:_-]{0,63}$/.test(phaseId))) {
      throw new TypeError('phaseId invalide');
    }
    if (!this.enabled || !available || hearing === 0) return [];
    const result = [];
    for (const msg of this.messages) {
      if (msg.team !== team || msg.speakerId === listenerId ||
          (msg.toId !== null && msg.toId !== listenerId) ||
          (phaseId !== null && phaseId !== msg.phaseId) ||
          msg.receivedBy.has(listenerId)) continue;
      const spec = CALLS[msg.kind];
      const meters = distance(x, y, msg.x, msg.y);
      if (meters > spec.radiusM * msg.volume * hearing) continue;
      const arrival = msg.emittedAt + this.baseLatencySeconds +
        meters / this.soundSpeedMps;
      if (time + 1e-9 < arrival || time > msg.expiresAt + 1e-9) continue;
      msg.receivedBy.add(listenerId);
      result.push(Object.freeze({
        id: msg.id, from: msg.speakerId, kind: msg.kind, label: spec.label,
        toId: msg.toId, replyTo: msg.replyTo, phaseId: msg.phaseId,
        spokenAt: msg.emittedAt, heardAt: time,
        // Confiance de compréhension uniquement, ni ordre ni fait certain.
        confidence: Math.max(0.1, Math.min(1, hearing * (1 - 0.55 * meters / (spec.radiusM * msg.volume)))),
      }));
    }
    return result;
  }

  prune(time) {
    validNumber(time, 'time');
    const before = this.messages.length;
    this.messages = this.messages.filter(m => m.expiresAt + 1e-9 >= time);
    return before - this.messages.length;
  }

  pendingCount() {
    return this.messages.length;
  }
}
module.exports = { CALLS, LocalCommunication };

  };
  defs["open-play.js"] = function (module, exports, require) {
// Lecture locale du jeu courant. Les vitesses et espaces sont estimés à partir
// des joueurs récemment vus. Un couloir hors du champ de vision reste inconnu.
'use strict';
const { lireTraits, decalage, amplitudeBruit, bruit } = require('./personality.js');
// Personnalité (RM4-G46, docs/SIMULATION_V4/16_PERSONNALITE_DES_AGENTS.md) : décalages de score BORNÉS (±2,5 à ±3 points) sur des choix
// que le porteur fait déjà, lus dans SES propres caractéristiques (trait absent = 50 = aucun effet). Aucun choix n'est ajouté ni
// interdit ; un geste non maîtrisé (me.gestes) reste hors de ses options quelle que soit sa personnalité.
const K_ALTRUISME = 2.5, K_EGOISME = 2.5, K_RISQUE = 3;

const { clamp, dist, LARGEUR, PLAYBOOK_DEFAUT } = require('./position-goals.js');
const { horizon: horizonLecture, vitesseMs } = require('./projection.js');

function espaceDegagement(me, sens, adversaires) {
  // Le botteur observe la couverture dans la zone où son dégagement peut
  // tomber. Les deux cibles restent à portée latérale depuis son poste.
  const profondeur = clamp(me.x + sens * 41, 0, 100);
  const couloirs = [-18, 18].map(decalage => {
    const y = clamp(me.y + decalage, 9, LARGEUR - 9);
    const cible = { x: profondeur, y };
    const distance = adversaires.reduce((proche, d) => Math.min(proche, dist(cible, projeter(d, d.age + 0.5))), Infinity);
    return { y, distance };
  });
  return couloirs.sort((a, b) => b.distance - a.distance || Math.abs(a.y - me.y) - Math.abs(b.y - me.y))[0];
}

function visibleJouable(fiche) {
  return fiche.age <= 0.55 && fiche.available !== false && !fiche.kickOffside;
}

function projeter(fiche, delai) {
  const point = fiche.lastSeen;
  return {
    x: clamp(point.x + (fiche.vx || 0) * delai, 0, 100),
    y: clamp(point.y + (fiche.vy || 0) * delai, 0, LARGEUR),
  };
}

// RENDEZ-VOUS (doc 21) : le premier point de la course OBSERVÉE du porteur que le joueur atteint avec SA vitesse (physique du
// moteur, vitesseMs), dans la limite de ce qu'il lit du jeu (horizon de SA lecture du jeu, comme le porteur). Hors de portée, il
// court vers là où le porteur sera au bout de cet horizon. Aucune distance ni aucun délai fixés d'avance : ce sont les
// caractéristiques des deux joueurs (vitesses, lecture) qui placent le point.
// `rayon` : la distance à laquelle le MOTEUR résout un plaquage (b.rayonPlaquage, physique connue de tous).
function rendezVous(joueur, fiche, vitesse, horizonS, rayon = 0) {
  for (let t = 0; t <= horizonS + 1e-9; t += 0.1) {
    const c = projeter(fiche, fiche.age + t);
    if (dist(joueur, c) <= rayon + vitesse * t) return { point: c, t, atteint: true };
  }
  return { point: projeter(fiche, fiche.age + horizonS), t: Infinity, atteint: false };
}
// Vitesse (m/s) et horizon de lecture d'un joueur, lus dans SES caractéristiques ; un partenaire dont je ne connais pas la vitesse,
// je le crois de mon niveau (aucune valeur moyenne supposée).
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const vitesseDe = (j, repli) => vitesseMs(num(j.vitesse) ?? num(j.qualites && j.qualites.vitesse) ?? num(repli) ?? 0);
const horizonDe = (me) => horizonLecture({ car: me.car, lectureJeu: me.lectureJeu });

// Le plaqueur vise le rendez-vous sur la course adverse (avec SA vitesse et SA lecture).
function intercepter(me, porteur, vitesse, horizonS = horizonDe(me), rayon = 0) {
  return rendezVous(me, porteur, vitesse, horizonS, rayon).point;
}

// DERNIER RIDEAU : je suis entre le porteur et mon en-but, aucun partenaire que je vois ne l'est, et le porteur court vers ma
// ligne. Je coupe sa course au rendez-vous que MA vitesse me permet d'atteindre avant qu'il n'arrive à la ligne. Quiconque se
// trouve dans cette situation la lit ainsi (aucun numéro, aucune zone du terrain fixée d'avance).
function lireCouverture(b, s) {
  if (s.phase !== 'PORTE' || !s.advPoss || !s.available || !s.onside) return null;
  const porteur = b.opponents[s.ball?.owner];
  if (!porteur || !visibleJouable(porteur)) return null;
  const balle = porteur.lastSeen, me = b.self, sens = s.sens;
  const ligne = sens > 0 ? 0 : 100;
  if ((balle.x - me.x) * sens <= 0) return null;               // je ne suis pas entre lui et ma ligne
  const vx = porteur.vx || 0;
  if (-vx * sens <= 0) return null;                            // il ne court pas vers ma ligne
  const avantLigne = Math.max(0, (balle.x - ligne) / -vx - porteur.age);
  const h = Math.min(horizonDe(me), avantLigne);
  const rayon = b.rayonPlaquage || 0;
  const r = rendezVous(me, porteur, vitesseDe(me, 0), h, rayon);
  // Un partenaire entre lui et la ligne qui l'atteint AVANT moi (SA vitesse ; inconnue : de mon niveau) ferme la percée : je garde
  // ma profondeur. Un partenaire battu (en récupération) ne compte pas.
  const autre = Object.values(b.teammates).some((j) => {
    if (!visibleJouable(j) || j.recovery || (balle.x - j.lastSeen.x) * sens <= 0) return false;
    const rj = rendezVous(j.lastSeen, porteur, vitesseDe(j, me.vitesse), h, rayon);
    // Strictement avant moi ; à égalité, celui qui en est le plus près y va (chacun le lit de la même façon, personne ne s'efface).
    return rj.atteint && (rj.t < r.t - 1e-9 || (Math.abs(rj.t - r.t) < 1e-9 && dist(j.lastSeen, balle) < dist(me, balle)));
  });
  if (autre) return null;
  return r.point;
}

function espaceDevant(point, sens, adv, profondeur, horizon) {
  let libre = profondeur;
  for (const d of adv) {
    const p = projeter(d, horizon + d.age);
    const avant = (p.x - point.x) * sens;
    const lateral = Math.abs(p.y - point.y);
    if (avant >= -1.5 && lateral < 6) libre = Math.min(libre, Math.max(0, avant) + 1.1 * lateral);
  }
  return libre;
}

function risqueCouloir(de, vers, adv) {
  const dx = vers.x - de.x, dy = vers.y - de.y;
  const d2 = dx * dx + dy * dy;
  return adv.some((d) => {
    const p = projeter(d, 0.18 + d.age);
    const u = ((p.x - de.x) * dx + (p.y - de.y) * dy) / d2;
    return u > 0.12 && u < 0.94 && Math.hypot(p.x - de.x - u * dx, p.y - de.y - u * dy) < 2;
  });
}

// Petit coup de pied à suivre : la ligne adverse MONTE vite et à plat devant moi, l'herbe derrière elle est
// vide ; je botte court par-dessus et je vais chercher le ballon (le botteur est en jeu). Le moteur résout le
// vol, l'erreur de frappe et la réception disputée.
function lirePetitPied(b, me, sens, adv, distanceBut, course) {
  const sait = me.gestes ? me.gestes.petitPied >= 1 : b.agent.numero >= 9 && (me.jeuPied ?? 0) >= 60;
  if (!sait || distanceBut < 12 || distanceBut > 50 || course >= 6) return null;
  const ligne = adv.filter((d) => { const av = (d.lastSeen.x - me.x) * sens; return av >= 2 && av <= 9 && Math.abs(d.lastSeen.y - me.y) <= 10; });
  const montent = ligne.filter((d) => (d.vx || 0) * sens <= -2).length;
  if (ligne.length < 2 || montent * 2 < ligne.length) return null;
  // Viser l'herbe 7 m derrière le monteur le plus avancé (à 12 m fixes, la ligne était déjà sur le point de chute).
  const profond = ligne.reduce((p, d) => Math.max(p, (d.lastSeen.x - me.x) * sens), 0);
  const portee = Math.min(profond + 7, distanceBut - 1);
  if (portee < profond + 4) return null;
  const cible = { x: clamp(me.x + sens * portee, 1, 99), y: clamp(me.y, 4, LARGEUR - 4) };
  // Le ballon retombe en 1-1,6 s (vol d'un petit coup de pied) : on y arrive au plus tôt à ce moment.
  const vol = clamp(dist(me, cible) / 8, 1.0, 1.6);
  const tMoi = Math.max(vol, dist(me, cible) / 8);
  // Un monteur lancé vers moi (≥ 2 m/s) doit freiner puis repartir dans l'autre sens (~1,2 s) ; le fond court droit.
  const tDef = adv.reduce((t, d) => {
    const enLigne = ligne.includes(d);
    return Math.min(t, Math.max(vol, dist(projeter(d, d.age + 0.3), cible) / 8 + (enLigne ? 1.2 : 0)));
  }, Infinity);
  // C'est un pari : une arrivée à quasi-égalité suffit (le moteur tranche la réception disputée).
  if (tDef < tMoi - 0.1) return null;
  return { action: 'KICK_CHIP', cibleX: cible.x, cibleY: cible.y, score: 8 + 2 * Math.min(3, tDef - tMoi + 0.1) + (distanceBut <= 25 ? 2 : 0) };
}

// DROP-GOAL (lois 8.1e et 8.28) : le porteur se voit à portée et dans un angle jouable, avec le temps de lâcher le ballon
// (aucun défenseur sur lui) ; il estime SA chance selon sa précision et sa portée au pied. L'envie dépend du
// match tel qu'il le lit au tableau : trois points qui égalisent ou font passer devant dans le dernier quart d'un
// match serré valent beaucoup ; ailleurs, l'essai reste le but et le drop ne sort que d'une attaque bloquée.
// Un joueur qui ne maîtrise pas le geste ne l'envisage jamais. Le moteur tranche la réussite (_executerDrop).
function lireDrop(b, me, sens, distanceBut, pression) {
  if (!me.gestes || !(me.gestes.drop >= 1) || !me.car) return null;
  const lateral = Math.abs(me.y - LARGEUR / 2);
  const portee = 22 + 0.25 * (me.car.distancePied ?? 50); // 47 m pour un pied de 100, 37 m pour 60
  if (distanceBut < 8 || distanceBut > portee || pression < 3) return null;
  const angle = Math.atan2(lateral, Math.max(distanceBut, 1)) * 180 / Math.PI;
  if (angle > 40) return null;
  // Chance PERÇUE (une estimation du joueur, pas le résultat) : distance, angle, précision et temps devant le défenseur.
  const chance = clamp((1 - Math.hypot(distanceBut, lateral) / 60 - angle / 120) * (0.55 + (me.car.precisionPied - 60) / 80)
    * clamp((pression - 2) / 4, 0.5, 1), 0, 0.95);
  const ecart = b.score ? (b.agent.team === 'A' ? b.score.A - b.score.B : b.score.B - b.score.A) : 0;
  const duree = Number.isFinite(b.dureeMatch) && b.dureeMatch > 0 ? b.dureeMatch : 4800;
  const finDeMatch = b.t >= duree * 0.8;
  // Trois points qui changent le résultat : derrière de 1 à 3, à égalité, ou devant de 1 à 2 (passer à plus d'un essai transformé = 3+ points d'avance).
  const decisif = finDeMatch && ecart >= -3 && ecart <= 2;
  const score = 10 * chance * (decisif ? 1.6 : 0.6) + (decisif ? 6 : 0) + (me.gestes.drop - 1);
  return { action: 'KICK', kick: 'DROP', score, chance };
}

function lirePassePied(b, s, me, sens, adv, distanceBut, course) {
  const n = b.agent.numero;
  // Savoir-faire du joueur (gestes maîtrisés) ; repli sur l'ancien seuil si les caractéristiques sont absentes.
  const sait = me.gestes ? me.gestes.passeAuPied >= 1 : (n === 10 || n === 12 || n === 15) && (me.jeuPied ?? 0) >= 65;
  if (!sait || distanceBut > 45 || distanceBut < 8 || course >= 8) return null;
  let meilleur = null;
  for (const m of Object.values(b.teammates)) {
    if (!visibleJouable(m)) continue;
    const p = projeter(m, m.age + 0.3);
    const bord = Math.min(p.y, LARGEUR - p.y);
    if (Math.abs(p.y - me.y) < 18 || bord > 16 || (me.x - p.x) * sens < 0.5) continue; // excentré, près de la touche, en retrait
    const avance = Math.min(12, distanceBut - 3);
    if (avance < 5) continue;
    const cible = { x: clamp(me.x + sens * avance, 1, 99), y: clamp(p.y + Math.sign(p.y - LARGEUR / 2) * 2, 3, LARGEUR - 3) };
    const vol = clamp(dist(me, cible) / 16, 1.3, 2.4);
    const tMoi = dist(p, cible) / 8.5;                       // l'ailier lancé
    const tDef = adv.reduce((t, d) => Math.min(t, dist(projeter(d, d.age + 0.3), cible) / 8), Infinity);
    const arrivee = Math.max(tMoi, vol);
    if (tDef < arrivee + 0.4) continue;                      // un défenseur y sera avant ou en même temps
    const score = 9 + 2.2 * Math.min(4, tDef - arrivee) + (distanceBut <= 22 ? 3 : 0) + ((me.jeuPied ?? 65) - 65) * 0.08;
    if (!meilleur || score > meilleur.score) meilleur = { action: 'KICK_PASS', vers: m.numero, cibleX: cible.x, cibleY: cible.y, score };
  }
  return meilleur;
}

// Chistera : le plaqueur est sur moi ; un soutien tout proche, légèrement en retrait, à l'opposé du plaqueur,
// reçoit dans un espace libre. Le moteur décide de la réussite (en-avant possible selon mes mains).
function lireChistera(b, me, sens, adv, pression) {
  if (pression >= 4) return null; // dans la zone de contact (plaquage déclenché vers 3,7 m)
  if (me.gestes && !(me.gestes.chistera >= 1)) return null; // tout le monde ne sait pas faire une chistera
  const plaqueur = adv.reduce((p, d) => (!p || dist(me, d.lastSeen) < dist(me, p.lastSeen) ? d : p), null);
  if (!plaqueur) return null;
  // Côté du plaqueur PERÇU. Plaqueur pile en face (même y) : aucun côté n'est le sien, les deux restent ouverts. Avant, le
  // « || 1 » attribuait ce cas au côté +y du terrain : la même scène en miroir donnait une chistera dans un sens seulement.
  const cotePlaqueur = Math.sign(plaqueur.lastSeen.y - me.y);
  let meilleur = null;
  for (const m of Object.values(b.teammates)) {
    if (!visibleJouable(m)) continue;
    const p = projeter(m, m.age + 0.15);
    const recul = (me.x - p.x) * sens, d = dist(me, p);
    if (recul < 0.45 || recul > 4 || d < 2 || d > 6 || (cotePlaqueur !== 0 && Math.sign(p.y - me.y) === cotePlaqueur)) continue;
    const libre = adv.reduce((t, o) => Math.min(t, dist(projeter(o, o.age + 0.3), p)), Infinity);
    // Marge d'espace exigée autour du receveur : 3 m, abaissée jusqu'à 1,8 m par un joueur qui aime le risque (relevée jusqu'à 4,2 m par un
    // prudent). Le moteur résout la passe et son interception selon les compétences, pas selon la personnalité.
    if (libre < 3 - decalage(lireTraits(me.car).priseDeRisque, 1.2)) continue;
    const score = 10 + Math.min(6, libre) + Math.max(0, (m.vx || 0) * sens) * 0.4;
    if (!meilleur || score > meilleur.score) meilleur = { action: 'PASS', vers: m.numero, chistera: true, score };
  }
  return meilleur;
}

// Surnombre PERÇU d'un côté (cote = +1 / -1 en y) : partenaires vus en retrait, à moins de 15 m,
// contre défenseurs vus en face (de 2 m derrière à 15 m devant). Positif = un homme de plus.
function surnombreCote(me, sens, cote, mates, adv) {
  const att = mates.filter((m) => (m.lastSeen.y - me.y) * cote > 2 && (me.x - m.lastSeen.x) * sens >= 0 && (me.x - m.lastSeen.x) * sens <= 15).length;
  const def = adv.filter((d) => (d.lastSeen.y - me.y) * cote > 1 && (d.lastSeen.x - me.x) * sens >= -2 && (d.lastSeen.x - me.x) * sens <= 15).length;
  return att - def;
}

// Portée de passe selon la maîtrise de la passe longue : tout le monde ne passe pas à 20 m.
function porteePasse(me) {
  const n = me.gestes ? me.gestes.passeLongue : 2;
  return [12, 16, 21, 24][Math.max(0, Math.min(3, n))];
}

// Options de passe du porteur, notées selon SA lecture (espace, réception lancée, surnombre vu, risque).
function optionsDePasse(b, me, sens, adv, course, pression, profile, playbook) {
  const options = [];
  const mates = Object.values(b.teammates).filter(visibleJouable);
  const surnombre = { [1]: surnombreCote(me, sens, 1, mates, adv), [-1]: surnombreCote(me, sens, -1, mates, adv) };
  for (const m of Object.values(b.teammates)) {
    if (!visibleJouable(m)) continue;
    const p = m.lastSeen;
    const recul = (me.x - p.x) * sens;
    const cote = Math.sign(p.y - me.y) || 1;
    const longueur = dist(me, p);
    if (recul < 0.45 || recul > 11 || longueur < 3 || longueur > porteePasse(me) || Math.abs(p.y - me.y) < 2) continue;
    const enCourse = Math.max(0, (m.vx || 0) * sens);
    const reception = projeter(m, longueur / 20 + m.age);
    const air = espaceDevant(reception, sens, adv, 17, longueur / 20);
    const proche = adv.reduce((min, d) => Math.min(min, dist(reception, projeter(d, longueur / 20 + d.age))), Infinity);
    const bord = Math.min(reception.y, LARGEUR - reception.y);
    const risque = risqueCouloir(me, reception, adv);
    // Le gain attendu rétribue une réception lancée et un défenseur fixé.
    // Le plein large a un coût si l'ailier manque de place ou si la passe est longue.
    const score = 0.76 * air + 0.36 * Math.min(12, proche) + 0.55 * enCourse
      - 0.32 * recul - 0.16 * longueur - Math.max(0, 5 - bord) - (risque ? 12 : 0)
      + (course < 8 && pression < 9 ? 3 : 0)
      + (m.numero === 10 ? 1.4 * profile.distribute : 0)
      + (m.numero <= 8 && b.agent.numero === 9 ? ((playbook.sortieAvant ?? 0.34) - 0.34) * 8 : 0)
      + (b.agent.numero === 12 || b.agent.numero === 13 ? clamp((playbook.passeCentres ?? 1) - 1, -1, 1) * 2 : 0)
      + clamp((playbook.attackWidth || 1) - 1, -0.5, 0.5) * Math.abs(p.y - me.y) * 0.25
      + 2.5 * clamp(surnombre[cote], 0, 3);  // servir le côté où l'on voit un homme de plus
    options.push({ action: 'PASS', vers: m.numero, score, surnombre: surnombre[cote] });
  }
  return options;
}

function lirePorteur(b, s, profile, playbook) {
  if (s.phase !== 'PORTE' || !s.aLeBallon || !s.available || !s.onside || s.ball.age > 0.35) return null;
  const me = b.self, sens = s.sens;
  const adv = Object.values(b.opponents).filter(visibleJouable);
  if (adv.length < 2) return null;
  const pression = adv.reduce((min, d) => Math.min(min, dist(me, d.lastSeen)), Infinity);
  const distanceBut = sens > 0 ? 100 - me.x : me.x;
  const territoire = 100 - distanceBut;
  const course = espaceDevant(me, sens, adv, 17, 0.35);
  const traits = lireTraits(me.car);
  // L'attrait perçu de GARDER le ballon : l'égoïsme le relève, l'altruisme le baisse. Il entre dans le score de la course et dans
  // toutes les marges que les alternatives (passe, pied, chistera) doivent franchir : un altruiste se contente d'une marge plus
  // faible pour servir un partenaire, un égoïste en exige une plus forte avant de se délester.
  const gardeLeBallon = decalage(traits.egoisme, K_EGOISME) - decalage(traits.altruisme, K_ALTRUISME);
  const courseEff = course + gardeLeBallon;
  const chistera = lireChistera(b, me, sens, adv, pression);
  // Le goût du risque abaisse (ou relève) la marge exigée pour tenter la chistera : seul un joueur qui MAÎTRISE le geste y arrive (lireChistera).
  if (chistera && chistera.score >= courseEff + 6 - decalage(traits.priseDeRisque, K_RISQUE)) return { ...chistera, options: [chistera], pression, course, age: s.ball.age };
  const options = [{ action: 'RUN', score: course + (distanceBut < 7 ? 5 : 0) + gardeLeBallon }];
  if (course >= 8 && distanceBut <= 35) for (const decalage of [-3, 3]) {
    const y = me.y + decalage;
    if (y < 3 || y > LARGEUR - 3) continue;
    const air = espaceDevant({ x: me.x, y }, sens, adv, 17, 0.35);
    const score = air + (distanceBut < 7 ? 5 : 0) - 1 + gardeLeBallon;
    if (air >= course + 3 && score > options[0].score) options[0] = { action: 'RUN', decalage, score };
  }
  for (const o of optionsDePasse(b, me, sens, adv, course, pression, profile, playbook)) options.push(o);
  // Sortie de camp quand la ligne monte et que les soutiens disponibles sont
  // couverts. La cible est une demande : le moteur applique ses lois et son vol.
  const consignePied = (playbook.tauxJeuAuPied ?? 1.5) * (b.agent.numero === 10 ? (playbook.piedOuvreur ?? 1) : 1);
  if (consignePied > 0 && territoire < 30 && pression >= 3.2 && pression <= 10 && (me.jeuPied ?? 0) >= 55 && distanceBut > 68) {
    const fond = adv.filter(d => (d.lastSeen.x - me.x) * sens >= 15);
    const couloir = espaceDegagement(me, sens, fond);
    // Les deux sorties ont un coût : trouver la touche rend le lancer et
    // botter dans un fond couvert expose à une relance immédiate.
    const touche = territoire <= 22 && couloir.distance < 12 && pression <= 6;
    const score = (territoire <= 22 ? 9.5 : 6) + (couloir.distance >= 12 ? 2 : 0)
      + (me.jeuPied - 55) * 0.09 + clamp(consignePied - 1.5, -1.5, 1.5) * 2;
    options.push({ action: 'KICK', kick: touche ? 'TOUCHE' : 'DEGAGEMENT', cibleY: touche ? null : couloir.y, score });
  }
  // Passe au pied (cross-kick) : un bon botteur dans le camp adverse voit un partenaire excentré, en retrait
  // (donc en jeu), qui arrivera au point de chute avant tout défenseur qu'il voit. Le moteur fait voler le
  // ballon avec son erreur propre et résout la réception disputée.
  const passePied = lirePassePied(b, s, me, sens, adv, distanceBut, course);
  const audace = decalage(traits.priseDeRisque, K_RISQUE); // gestes osés : passe au pied, petit coup de pied
  if (passePied) options.push({ ...passePied, score: passePied.score + audace });
  const petitPied = lirePetitPied(b, me, sens, adv, distanceBut, course);
  if (petitPied) options.push({ ...petitPied, score: petitPied.score + audace });
  const drop = lireDrop(b, me, sens, distanceBut, pression);
  if (drop) options.push(drop);
  // Sang-froid (RM4-G47) : sous la valeur neutre, le jugement se brouille quand l'adversaire est proche. Le bruit est déterministe
  // (graine du match, identifiant du joueur, instant, option), nul à 50 ou plus et réduit quand le joueur est loin de tout défenseur.
  const amplitude = amplitudeBruit(traits.sangFroid, clamp((pression - 2.5) / 6, 0, 1));
  if (amplitude > 0) {
    const id = b.agent.team + b.agent.numero;
    for (const o of options) o.score += bruit(profile && profile.graine != null ? profile.graine : 0, id + ':' + o.action + (o.vers || '') + (o.kick || ''), b.t, amplitude);
  }
  options.sort((a, c) => c.score - a.score || (a.vers || 0) - (c.vers || 0));
  const choix = options[0];
  // Fixer avant de servir : passer dès 9 m (essayé) laissait glisser la défense, −1,7 essai par match.
  if (choix.action === 'PASS' && (pression < 2.5 || pression > 7 || courseEff >= 7 || choix.score < courseEff + 6 || choix.score < 9)) return null;
  if (choix.action === 'KICK' && (choix.score < courseEff + 3 || choix.score < (options[1]?.score ?? 0) + 2)) return null;
  if (choix.action === 'KICK_CHIP') return { action: 'KICK', kick: 'CHIP', cibleX: choix.cibleX, cibleY: choix.cibleY,
    options, pression, course, age: s.ball.age, score: choix.score };
  if (choix.action === 'KICK_PASS') return { action: 'KICK', kick: 'PASSE_PIED', cibleX: choix.cibleX, cibleY: choix.cibleY, vers: choix.vers,
    options, pression, course, age: s.ball.age, score: choix.score };
  // Laisser le jeu de phase et ses consignes décider dans les lectures serrées.
  if (choix.action === 'RUN' && (choix.decalage == null || pression < 6 || distanceBut > 25)) return null;
  return { ...choix, options, pression, course, age: s.ball.age };
}

// Receveur préféré : même lecture que lirePorteur, sans les seuils de décision. Quand le moteur fait partir
// une passe (cadence calibrée), il sert ce joueur s'il est un receveur légal ; sinon il reprend son choix.
function receveurPrefere(b, s, profile, playbook) {
  if (s.phase !== 'PORTE' || !s.aLeBallon || !s.available || s.ball.age > 0.35) return null;
  const me = b.self, sens = s.sens;
  const adv = Object.values(b.opponents).filter(visibleJouable);
  const pression = adv.reduce((min, d) => Math.min(min, dist(me, d.lastSeen)), Infinity);
  const course = espaceDevant(me, sens, adv, 17, 0.35);
  const opts = optionsDePasse(b, me, sens, adv, course, pression, profile, playbook);
  opts.sort((a, c) => c.score - a.score || a.vers - c.vers);
  return opts.length ? opts[0].vers : null;
}

// PROJECTION (G84, doc 21) : le porteur choisit entre ses courses et ses passes en PROJETANT ce qu'il perçoit (projection.js),
// sans lecture à seuils. Les gestes au pied (et la chistera) restent lus par lirePorteur tant qu'ils n'ont pas été repris
// par la projection : leurs scores ne sont pas sur la même échelle (mètres attendus). Activé par l'option d'agent
// `projection: true` ; désactivé par défaut (le match ne change pas sans elle).
const { evaluerOptionsPorteur } = require('./projection.js');
function lirePorteurParProjection(b, s, profile, playbook, sortie) {
  if (s.phase !== 'PORTE' || !s.aLeBallon || !s.available || !s.onside || s.ball.age > 0.35) return null;
  const ancienne = lirePorteur(b, s, profile, playbook);
  if (ancienne && ancienne.chistera) return ancienne; // la chistera reste lue par l'ancienne lecture tant qu'elle n'est pas projetée
  const me = b.self, sens = s.sens;
  const adv = Object.values(b.opponents).filter(visibleJouable);
  const partenaires = Object.entries(b.teammates)
    .filter(([, m]) => m.age <= 0.55 && m.available !== false && !m.kickOffside && Number.isInteger(m.numero))
    .map(([id, m]) => ({ id, numero: m.numero, x: m.lastSeen.x, y: m.lastSeen.y, vitesse: m.qualites && m.qualites.vitesse, car: m.qualites || null }));
  // Les qualités des joueurs vus (perception) : aucune valeur supposée.
  // Prix d'une possession rendue : CONSIGNE du plan de jeu de mon équipe (combien de terrain l'entraîneur accepte d'échanger
  // contre le ballon), par zone.
  // La consigne se lit selon la ZONE où je suis ; une équipe qui demande plus de jeu au pied (tauxJeuAuPied, 1,5 = neutre)
  // abaisse d'autant ce prix.
  const consigne = Object.assign({}, PLAYBOOK_DEFAUT.prixPossession, typeof playbook.prixPossession === 'object' ? playbook.prixPossession : null);
  const distBut = sens > 0 ? 100 - me.x : me.x;
  const zone = distBut > 78 ? 'nos22' : distBut > 50 ? 'notreMoitie' : distBut > 22 ? 'leurMoitie' : 'leurs22';
  const prixPossession = consigne[zone] * 1.5 / clamp(playbook.tauxJeuAuPied ?? 1.5, 0.3, 4);
  // Ce que valent trois points : CONSIGNE du plan de jeu selon le tableau d'affichage et le temps (lus par le joueur).
  const pts = Object.assign({}, PLAYBOOK_DEFAUT.valeurTroisPoints, typeof playbook.valeurTroisPoints === 'object' ? playbook.valeurTroisPoints : null);
  const ecart = b.score ? (b.agent.team === 'A' ? b.score.A - b.score.B : b.score.B - b.score.A) : 0;
  const duree = Number.isFinite(b.dureeMatch) && b.dureeMatch > 0 ? b.dureeMatch : null;
  const fin = duree != null && b.t >= duree * 0.75;
  const valeurTroisPoints = fin && ecart >= -3 && ecart <= 2 ? pts.finDeMatchSerre
    : ecart >= 10 ? pts.largementDevant : ecart <= -8 ? pts.largementDerriere : pts.base;
  const options = evaluerOptionsPorteur({ moi: { x: me.x, y: me.y, vitesse: me.vitesse, car: me.car, jeuPied: me.jeuPied, adresse: me.adresse, gestes: me.gestes }, sens,
    dropInterdit: b.dropInterdit === b.agent.team,
    defenseurs: adv.map((d) => ({ x: d.lastSeen.x, y: d.lastSeen.y, vitesse: d.qualites && d.qualites.vitesse, plaquage: d.qualites && d.qualites.plaquage, car: d.qualites || null })),
    adversairesConnus: Object.values(b.opponents).filter((d) => d.confidence > 0 && d.available !== false)
      .map((d) => ({ x: d.lastSeen.x, y: d.lastSeen.y, vitesse: d.qualites && d.qualites.vitesse, plaquage: d.qualites && d.qualites.plaquage, car: d.qualites || null })),
    partenaires }, prixPossession, valeurTroisPoints);
  // Personnalité : l'attrait de GARDER le ballon (égoïsme / altruisme, G46) déforme la valeur des courses, comme ailleurs.
  const traits = lireTraits(me.car);
  const garde = decalage(traits.egoisme, K_EGOISME) - decalage(traits.altruisme, K_ALTRUISME);
  for (const o of options) if (o.action === 'RUN') o.valeur += garde;
  // Ne modifier que les options déjà projetées. Le drop reste lié au score.
  if (sortie) for (const o of options) {
    if (o.kick === 'DROP') continue;
    o.bonusRuck = sortie.bonus[o.action] ?? 0;
    o.valeur += o.bonusRuck;
  }
  options.sort((p, q) => q.valeur - p.valeur);
  const choix = options[0];
  if (!choix) return null;
  if (choix.action === 'PASS') {
    const rec = partenaires.find((p) => p.id === choix.vers);
    return rec ? { action: 'PASS', vers: rec.numero, options, age: s.ball.age, score: choix.valeur, projection: true, ...(sortie ? {sortie} : {}) } : null;
  }
  if (choix.action === 'KICK') {
    return { action: 'KICK', kick: choix.kick, cibleX: choix.cibleX, cibleY: choix.cibleY, options, age: s.ball.age, score: choix.valeur, projection: true, ...(sortie ? {sortie} : {}) };
  }
  // Direction de course -> demande latérale au moteur (le moteur avance à 6 m/s de composante avant ; bornée à ±3).
  const decal = clamp(6 * Math.tan((choix.angle * Math.PI) / 180), -3, 3);
  return { action: 'RUN', decalage: decal, options, age: s.ball.age, score: choix.valeur, projection: true, ...(sortie ? {sortie} : {}) };
}

module.exports = { projeter, lirePorteurParProjection, lirePorteur, lirePetitPied, lireDrop, receveurPrefere, optionsDePasse, surnombreCote, lirePassePied, lireChistera, intercepter, rendezVous, vitesseDe, horizonDe, visibleJouable, espaceDevant, lireCouverture };

  };
  defs["penalty-choice.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, choix de pénalité par le CAPITAINE (décision individuelle).
 *
 * L'arbitre a sifflé (signal public : marque, bénéficiaire, capitaine). Le
 * capitaine compare lui-même trois options avec ce qu'il sait : distance et
 * angle des poteaux, portée de son buteur, gain d'un coup de pied en touche,
 * score, minute de jeu, consigne du club (lecture seule), défense perçue
 * autour de la marque. Il DEMANDE son option ; le moteur l'exécute selon ses
 * lois (portée, touche, recul des fautifs). Fonctions pures, aucun hasard ; la personnalité du capitaine décale son choix.
 * Les poids sont des hypothèses d'ingénierie à calibrer (G36/G41).
 */
'use strict';

const { lireTraits, decalage } = require('./personality.js');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const K_RISQUE_TOUCHE = 0.3; // hypothèse de réglage : même amplitude que l'ancienne fluctuation (±0,3)

// `pen` = { x, y } (marque) ; renvoie { choix, utilites, raison }.
function choixPenalite(b, pen, playbook = {}) {
  const team = b.agent.team;
  const sens = b.self.sensAttaque || (team === 'A' ? 1 : -1);
  const dl = sens > 0 ? 100 - pen.x : pen.x;                      // distance à la ligne adverse
  const dTir = Math.hypot(dl, Math.abs(pen.y - 35) * 0.6);       // l'angle pèse moins que la distance
  const portee = playbook.porteeButeur ?? 45;
  const tirPossible = dl >= 5 && dl <= 45;
  const pTir = !tirPossible || dTir > portee + 3 ? 0 : dTir <= 25 ? 0.9 : clamp(0.9 - 0.35 * (dTir - 25) / Math.max(5, portee - 25), 0.05, 0.9);

  // Coup de pied en touche : point de lancer estimé avec la portée connue du buteur.
  const gain = playbook.gainTouche ?? 32;
  const lancer = Math.max(5, dl - gain);
  const prefMaul = clamp((playbook.maulTouche ?? 0.45) / 0.45, 0.6, 1.5);
  // Valeur espérée d'une touche : à 5 m, ~35 % d'essai (≈ 2,2 points) moins le risque de perdre le lancer ; décroît avec la distance.
  const toucheValeur = lancer <= 7 ? 1.9 * prefMaul : lancer <= 15 ? 1.4 * prefMaul : lancer <= 22 ? 1.0 * prefMaul
    : 0.5 + 0.025 * Math.min(gain, dl - 5);

  // Jeu rapide : on joue tout de suite quand la défense N'EST PAS EN PLACE — peu de défenseurs déjà repliés à leur
  // distance (7 à 22 m devant la marque) et répartis sur la largeur (à 25 m de part et d'autre) : les autres sont encore
  // collés au regroupement, au sol ou en train de reculer, et on les prend de vitesse. Le joueur le plus proche de la
  // marque (souvent le 9) tape (moteur). N'importe où sur le terrain, c'est même surtout une arme du milieu de terrain ;
  // dans sa propre moitié, jouer vite expose à une contre-attaque près de sa ligne : malus croissant (jusqu'à -1,2 dans
  // ses 22 m). Avant, l'option exigeait d'être à moins de 45 m de l'en-but, où les poteaux l'emportaient presque
  // toujours : aucune pénalité n'était jouée vite (0 en 240 min de jeu GOAP).
  const enPlace = Object.values(b.opponents).filter((o) => {
    if (o.age > 1.5) return false;
    const devantM = (o.lastSeen.x - pen.x) * sens;
    return devantM >= 7 && devantM <= 22 && Math.abs(o.lastSeen.y - pen.y) <= 25;
  }).length;
  const chezSoi = Math.max(0, Math.min(1, (dl - 50) / 30));
  // Bonus seulement si presque PERSONNE n'est replacé (0 ou 1), et seulement dans la moitié adverse : au coup de sifflet,
  // la défense est presque toujours encore autour du regroupement, et un bonus plus large faisait jouer vite plus d'une
  // pénalité sur deux (54 %) — invraisemblable ; ordre de grandeur supposé en pratique : de l'ordre d'une sur dix (hypothèse non sourcée,
  // à vérifier sur les matchs des docs 11-14).
  let rapide = 0.6 + (enPlace <= 1 && dl <= 50 ? 1.2 : 0) - 1.2 * chezSoi;

  const ecart = b.score ? (team === 'A' ? b.score.A - b.score.B : b.score.B - b.score.A) : 0;
  const fin = b.t > 4800 * 0.75;
  let poteaux = 3 * pTir, touche = toucheValeur;
  if (fin && ecart < -3) { poteaux *= 0.35; touche += 0.5; }      // 3 points ne suffisent pas
  if (fin && ecart >= 0) poteaux *= 1.4;                          // on prend les points qui sont là
  // Deux capitaines ne lisent pas pareil : c'est SA prise de risque (personnalité, beliefs.self.car) qui pousse vers la
  // touche (viser l'essai) ou vers les points, au plus ±0,3 ; neutre (50) : aucun effet. Avant (jusqu'au 12 décembre 2026),
  // un pseudo-bruit tiré du NUMÉRO du capitaine et des coordonnées ABSOLUES de la marque : la même pénalité jouée en miroir
  // donnait jeu rapide dans un sens, touche dans l'autre (banc, PENALITE-MIROIR), et un numéro faisait la décision.
  // La touche (viser l'essai) et le jeu rapide sont les deux paris, les poteaux sont le choix sûr : le trait les pousse ENSEMBLE.
  const audace = decalage(lireTraits(b.self.car).priseDeRisque, K_RISQUE_TOUCHE);
  touche += audace;
  rapide += audace;

  const utilites = { POTEAUX: +poteaux.toFixed(3), TOUCHE: +touche.toFixed(3), RAPIDE: +rapide.toFixed(3) };
  const consigne = playbook.choixPenalites;
  if (consigne === 'touche' && tirPossible) return { choix: 'TOUCHE', utilites, raison: 'CONSIGNE_CLUB' };
  if (consigne === 'points' && tirPossible && pTir > 0) return { choix: 'POTEAUX', utilites, raison: 'CONSIGNE_CLUB' };
  const ordre = ['POTEAUX', 'TOUCHE', 'RAPIDE'].filter((k) => k !== 'POTEAUX' || pTir > 0);
  const choix = ordre.reduce((m, k) => (utilites[k] > utilites[m] ? k : m), ordre[0]);
  return { choix, utilites, raison: 'UTILITE' };
}

module.exports = { choixPenalite };

  };
  defs["perception.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, capteurs d'un agent (RM4-G04).
 *
 * observe(state, agent, params) : ce que CE joueur voit à cet instant, calculé
 * depuis getState() sans le modifier. Fonction PURE : même état + même agent
 * + mêmes paramètres => même observation. Zéro Date.now() / Math.random().
 *
 * Information PARTIELLE : un joueur ne voit que dans son champ de vision (cône
 * autour de son orientation) et à portée, plus un petit rayon de conscience
 * périphérique ; un paquet de joueurs entre lui et le ballon le lui cache.
 * `params.omniscient = true` (débogage, désactivé par défaut) voit tout.
 */
'use strict';

const DEFAUTS = Object.freeze({
  visionRange: 45,        // m : portée de la vue
  ballRange: 100,         // m : le BALLON, que tout le monde suit, se voit de tout le terrain (dans le champ, s'il n'est pas caché)
  fovDeg: 200,            // champ de vision horizontal
  peripheralRadius: 6,    // m : on sent les joueurs tout proches, même dans le dos
  occlusionBodies: 3,     // nombre de joueurs alignés qui cachent le ballon
  occlusionWidth: 1.0,    // m : écart max à la ligne de vue pour « cacher »
  omniscient: false,
});

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function id(j) { return j.team + j.numero; }

function normaliserParams(params) {
  const p = Object.assign({}, DEFAUTS, params || {});
  for (const k of ['visionRange', 'ballRange', 'fovDeg', 'peripheralRadius', 'occlusionBodies', 'occlusionWidth']) {
    if (!Number.isFinite(p[k]) || p[k] < 0) throw new RangeError('paramètre de perception invalide : ' + k);
  }
  if (p.fovDeg > 360) throw new RangeError('fovDeg > 360');
  return p;
}

function distSegment(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return { d: Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy)), t };
}

// Cible dans le cône de vue de `moi` (ou dans son rayon périphérique) ?
function dansLeChamp(moi, cible, p) {
  const d = dist(moi, cible);
  if (d > p.visionRange) return false;
  if (d <= p.peripheralRadius) return true;
  if (p.fovDeg >= 360) return true;
  const cap = Math.atan2(cible.y - moi.y, cible.x - moi.x);
  // Le REGARD (p.gaze, direction en radians) prime sur l'orientation du corps : un joueur tourne la tête
  // vers le ballon qu'il suit, même s'il court dans une autre direction.
  let ecart = Math.abs(cap - (Number.isFinite(p.gaze) ? p.gaze : (moi.orientation || 0)));
  ecart = Math.min(ecart, 2 * Math.PI - ecart);
  return ecart <= (p.fovDeg * Math.PI / 360);
}

// Ballon caché : au moins `occlusionBodies` autres joueurs sur la ligne de vue.
function ballonCache(moi, ballon, joueurs, p) {
  if (dist(moi, ballon) <= p.peripheralRadius) return false;
  let n = 0;
  for (const j of joueurs) {
    if (j === moi) continue;
    const s = distSegment(j, moi, ballon);
    if (s.d <= p.occlusionWidth && s.t > 0.05 && s.t < 0.98) n++;
  }
  return n >= p.occlusionBodies;
}

function observe(state, agent, params) {
  if (!state || !state.equipeA || !state.equipeB) throw new TypeError('état de match invalide');
  const p = normaliserParams(params);
  const tous = [...state.equipeA, ...state.equipeB];
  const moi = tous.find((j) => j.team === agent.team && j.numero === agent.numero);
  if (!moi) throw new RangeError(`agent introuvable : ${agent.team}${agent.numero}`);
  const t = state.tempsMatch;
  const vus = { teammates: {}, opponents: {}, ball: null };
  for (const j of tous) {
    if (j === moi) continue;
    if (!p.omniscient && !dansLeChamp(moi, j, p)) continue;
    const vitesse = j.vitesseCourante || 0;
    const entree = {
      x: j.x, y: j.y, numero: j.numero,
      vx: vitesse * Math.cos(j.orientation || 0), vy: vitesse * Math.sin(j.orientation || 0),
      available: !(j.auSol > 0) && !(j.sinBin > 0), kickOffside: j.horsJeuKick > 0,
      recovery: j.ruckRecovery > 0 || j.missCooldown > 0 || j.fixeCooldown > 0,
      lie: !!j._lie, // lié dans une mêlée ou un maul : on le voit (au ruck, le moteur ne distingue pas encore les corps engagés)
      // Ce que l'on sait d'un joueur qu'on VOIT : sa vitesse, son plaquage, ses appuis, son équilibre, son gabarit (les joueurs
      // se connaissent ; la projection du porteur les lit au lieu de supposer des valeurs, doc 21).
      qualites: { vitesse: j.vitesse, plaquage: j.plaquage, agilite: j.car && j.car.agilite, equilibre: j.car && j.car.equilibre,
        masse: j.car && j.car.masse, lectureJeu: j.car && j.car.lectureJeu, passe: j.passe },
      // Un joueur qu'on voit souffler : sa fatigue se lit sur lui (doc 22 §3).
      fatigue: typeof j.fatigue === 'number' ? j.fatigue : 0,
    };
    (j.team === moi.team ? vus.teammates : vus.opponents)[id(j)] = entree;
  }
  const b = state.ball || state.ballon;
  if (b && Number.isFinite(b.x)) {
    // Un ballon EN L'AIR (coup de pied) passe au-dessus des têtes : les corps ne le cachent pas.
    const enLAir = !!(state.ball && state.ball.state === 'AIR');
    const visible = p.omniscient || (dansLeChamp(moi, b, Object.assign({}, p, { visionRange: Math.max(p.visionRange, p.ballRange) })) && (enLAir || !ballonCache(moi, b, tous, p)));
    if (visible) {
      vus.ball = {
        x: b.x, y: b.y, state: state.ball ? state.ball.state : null,
        owner: state.ball && state.ball.carrierTeam ? state.ball.carrierTeam + state.ball.carrierNumber : null,
        // Point de chute d'un coup de pied : ce que la trajectoire montre à qui VOIT le ballon (lu avec erreur ensuite).
        chute: state.ball && state.ball.chute ? { x: state.ball.chute.x, y: state.ball.chute.y, reste: state.ball.chute.reste ?? 1, resteS: state.ball.chute.resteS ?? null } : null,
      };
    }
  }
  // Le statut du ruck (ballon jouable ? défenseurs engagés ?) ne se lit que si l'on voit le ballon.
  vus.ruck = null;
  if (vus.ball && state.phase === 'RUCK' && state.ruck) {
    vus.ruck = { ballAvailable: !!state.ruck.ballAvailable, defendersCommitted: state.ruck.defendersCommitted || 0,
      attackersCommitted: state.ruck.attackersCommitted || 0 };
  }
  return {
    t, agent: { team: moi.team, numero: moi.numero },
    self: { x: moi.x, y: moi.y, orientation: moi.orientation || 0, vitesse: moi.vitesseCourante || 0,
      auSol: moi.auSol > 0, sinBin: moi.sinBin > 0, sensAttaque: moi.sensAttaque,
      fatigue: typeof moi.fatigue === 'number' ? moi.fatigue : 0 }, // sa fatigue réelle (doc 22)
    phase: state.phase, possession: state.possession, score: state.score, dureeMatch: state.dureeMatch, rayonPlaquage: state.rayonPlaquage, perteVitesseFatigue: state.perteVitesseFatigue, dropInterdit: state.dropInterdit || null,
    vus,
  };
}

module.exports = { observe, normaliserParams, DEFAUTS, dansLeChamp, ballonCache };

  };
  defs["personality.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, personnalité des agents : fonctions PURES de lecture et de décalage (RM4-G45).
 * Spécification : docs/SIMULATION_V4/16_PERSONNALITE_DES_AGENTS.md.
 *
 * RIEN N'EST SCRIPTÉ (règle permanente de CLAUDE.md) : une personnalité règle la FAÇON de décider (décalages bornés sur des
 * choix qui existent déjà). Ce module ne choisit aucun but, n'attribue aucun rôle, ne connaît ni numéro de poste ni étiquette
 * (« audacieux », « meneur »…), et ne lit que les caractéristiques de l'agent LUI-MÊME (beliefs.self.car).
 *
 * Valeur neutre = 50 = AUCUN effet (décalage 0, multiplicateur 1, bruit 0) : un joueur sans trait explicite se comporte
 * exactement comme avant. Les constantes de réglage (k, c, amplitudes) sont des hypothèses à calibrer par tendances.
 * Zéro Date.now() / Math.random() : le bruit est une fonction pure de (graine, agent, instant).
 */
'use strict';

// Même liste que TRAITS_PERSONNALITE dans engine/rugby-engine.js (comparée par server/test-v4-personnalite.js).
const TRAITS = Object.freeze(['priseDeRisque', 'altruisme', 'egoisme', 'agressivite', 'courage', 'sangFroid', 'concentration',
  'confianceSoi', 'resilience', 'regularite', 'espritEquipe', 'leadership', 'communication', 'constance']);
const NEUTRE = 50;
const K_MAX = 3;        // décalage de score maximal d'un trait (points de l'échelle des options)
const C_MAX = 0.35;     // variation relative maximale d'un poids de préférence
const POIDS_MIN = 0.05, POIDS_MAX = 1;
const AMPLITUDE_BRUIT_MAX = 2.5; // points de score, pour un trait au plus bas

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const nombre = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// Lit les traits dans les caractéristiques de l'agent (`beliefs.self.car`) : toute valeur absente ou invalide vaut 50.
function lireTraits(car) {
  const out = {};
  for (const t of TRAITS) {
    const v = car ? nombre(car[t]) : null;
    out[t] = v === null ? NEUTRE : clamp(v, 0, 100);
  }
  return Object.freeze(out);
}

// Écart normalisé à la valeur neutre, dans [-1, 1].
const ecart = (valeur) => {
  const v = nombre(valeur);
  return v === null ? 0 : clamp((v - NEUTRE) / NEUTRE, -1, 1);
};

// Décalage de score : k × écart. 0 si le trait est neutre.
function decalage(valeur, k) {
  const kk = nombre(k);
  return kk === null ? 0 : clamp(kk, -K_MAX, K_MAX) * ecart(valeur);
}

// Multiplicateur de préférence : 1 + c × écart. 1 si le trait est neutre.
function multiplicateur(valeur, c) {
  const cc = nombre(c);
  return 1 + (cc === null ? 0 : clamp(cc, -C_MAX, C_MAX)) * ecart(valeur);
}

// Poids de préférence déformé par la personnalité, borné ; inchangé si le trait est neutre.
function ponderer(poids, valeur, c) {
  const p = nombre(poids);
  if (p === null) return 0;
  const m = multiplicateur(valeur, c);
  return m === 1 ? p : clamp(p * m, POIDS_MIN, POIDS_MAX);
}

// Amplitude du bruit de jugement : nulle pour un trait neutre ou élevé (le joueur est posé), croissante quand le trait est
// BAS (le joueur hésite sous pression). Un seul sens volontairement : un trait neutre ne change rien au comportement actuel.
function amplitudeBruit(valeur, calme = 1) {
  const manque = Math.max(0, -ecart(valeur));
  const c = nombre(calme) === null ? 1 : clamp(calme, 0, 1);
  return AMPLITUDE_BRUIT_MAX * manque * (1 - 0.5 * c);
}

// Bruit déterministe dans [-amplitude, +amplitude] : fonction pure de (graine, agent, instant quantifié à 0,2 s).
function bruit(graine, agentId, t, amplitude) {
  const a = nombre(amplitude);
  if (a === null || a <= 0) return 0;
  let h = 0x811c9dc5;
  const s = String(graine) + '|' + String(agentId) + '|' + Math.round((nombre(t) ?? 0) * 5);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0; h ^= h >>> 15;
  const u = (h >>> 0) / 4294967296;
  return (u - 0.5) * 2 * a;
}

// Profil de préférences d'un joueur déformé par son COURAGE (RM4-G48) : s'engager au regroupement (ruck, contestation) et au
// plaquage d'un essai se pèse davantage chez un joueur courageux, moins chez un timoré. Ne touche que ces trois familles de buts
// (jamais un poste, jamais une action interdite) ; un courage neutre ou absent renvoie le MÊME profil (objet inchangé).
const FAMILLES_COURAGE = Object.freeze(['ruck', 'contest', 'defendTry']);
const C_COURAGE = 0.3;
// ESPRIT D'ÉQUIPE (RM4-G49) : goût des tâches INGRATES — soutenir le porteur, déblayer au ruck, tenir le fond. Il donne au profil un
// multiplicateur `ingrat` (1 ± 0,3) que les buts correspondants appliquent à leur priorité ; neutre ou absent : pas de clé, priorité inchangée.
const C_ESPRIT_EQUIPE = 0.3;
function personnaliserProfil(profil, traits) {
  if (!profil || !traits) return profil;
  const courage = traits.courage !== NEUTRE && traits.courage != null;
  const esprit = traits.espritEquipe !== NEUTRE && traits.espritEquipe != null;
  if (!courage && !esprit) return profil;
  const out = Object.assign({}, profil);
  if (courage) for (const f of FAMILLES_COURAGE) if (typeof profil[f] === 'number') out[f] = ponderer(profil[f], traits.courage, C_COURAGE);
  if (esprit) out.ingrat = multiplicateur(traits.espritEquipe, C_ESPRIT_EQUIPE);
  return out;
}

// CONCENTRATION (RM4-G47b) : portée d'écoute relative d'un joueur distrait. Un appel de partenaire n'est entendu que dans
// `rayon × écoute` ; à 50 ou plus l'écoute vaut 1 (comportement inchangé), elle descend jusqu'à 1 − C_ECOUTE pour un trait à 0.
// Un seul sens : une grande concentration n'agrandit pas la portée de la voix d'un autre.
const C_ECOUTE = 0.4;
function ecoute(valeur) {
  return 1 - C_ECOUTE * Math.max(0, -ecart(valeur));
}

// COMMUNICATION : la VOIX d'un joueur (pendant de l'écoute, qui vient de la concentration). Un joueur peu bavard parle moins fort
// (sa portée de voix est `rayon × voix`) et, pour le demi à la mêlée, plus lentement (l'intervalle entre ses paroles est divisé par `voix` ; la touche et le jeu courant n'ont que la portée) : ses partenaires
// l'entendent moins loin et plus tard, et tout ce qui s'organise autour de lui s'en ressent. À 50 ou plus la voix vaut 1
// (comportement inchangé), elle descend jusqu'à 1 − C_VOIX pour un trait à 0. HYPOTHÈSE d'ingénierie à calibrer.
const C_VOIX = 0.5;
function voix(valeur) {
  return 1 - C_VOIX * Math.max(0, -ecart(valeur));
}

module.exports = { voix, C_VOIX, ecoute, C_ECOUTE, personnaliserProfil, FAMILLES_COURAGE, C_COURAGE, C_ESPRIT_EQUIPE, TRAITS, NEUTRE, K_MAX, C_MAX, POIDS_MIN, POIDS_MAX, AMPLITUDE_BRUIT_MAX, lireTraits, ecart, decalage, multiplicateur, ponderer, amplitudeBruit, bruit };

  };
  defs["position-goals.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, références de placement et buts de placement (RM4-G10).
 *
 * Tout ce fichier est LECTURE SEULE et par JOUEUR : à partir d'un plan de jeu
 * commun (passif) et des CROYANCES d'UN agent, il fabrique les emplacements
 * candidats de ce joueur. Jamais de fonction qui calcule les cibles de plusieurs
 * joueurs à la fois : pas de TeamCoordinator, pas de réservation, pas d'enchère.
 * Les distances, profondeurs et priorités sont des HYPOTHÈSES d'ingénierie à
 * calibrer (RM4-G28/G36). Terrain : x 0..100, y 0..70 ; A attaque vers x croissant.
 * Zéro Date.now() / Math.random().
 */
'use strict';

const LARGEUR = 70;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const PLAYBOOK_DEFAUT = Object.freeze({
  attackStructure: '1331', attackWidth: 1, defenseStyle: 'PRESS', defensiveLineDepth: 5, backfieldCoverage: 'ONE',
  // CONSIGNE DE L'ENTRAÎNEUR (doc 21, G85, choix du propriétaire du 29 novembre 2026) : combien de mètres de terrain l'équipe
  // accepte d'échanger contre le ballon, selon l'endroit où le porteur se trouve. « Dans nos 22 on dégage, dans leurs 22 on
  // garde. » Chaque club a la sienne (cfgAttaque.prixPossession). Valeurs du plan par défaut : hypothèses à calibrer.
  prixPossession: Object.freeze({ nos22: 15, notreMoitie: 30, leurMoitie: 45, leurs22: 60 }),
  // CONSIGNE DE L'ENTRAÎNEUR (doc 21 § 9, choix du propriétaire) : ce que valent TROIS POINTS, en mètres de terrain, selon le
  // score et le temps. « En fin de match serré, on prend les points ; avec vingt points d'avance, on joue. » Hypothèses à calibrer.
  valeurTroisPoints: Object.freeze({ base: 40, finDeMatchSerre: 120, largementDevant: 15, largementDerriere: 15 }),
});
const lirePlaybook = (p) => Object.assign({}, PLAYBOOK_DEFAUT, p || {});

// Canaux défensifs nominaux (de gauche à droite) : un canal par défenseur de ligne.
const ORDRE_CANAUX = Object.freeze([11, 6, 12, 4, 1, 2, 3, 5, 7, 10, 9, 8, 13, 14]);
function canalDefensif(numero) {
  const i = ORDRE_CANAUX.indexOf(numero);
  return i < 0 ? 35 : 5 + i * (60 / (ORDRE_CANAUX.length - 1));
}

// Créneaux d'avants (décalage latéral à la balle) selon la structure d'attaque connue de tous.
const CRENEAUX_AVANTS = Object.freeze({
  '1331': { 1: -9, 2: -6, 3: -3, 4: 3, 5: 6, 6: 9, 7: -14, 8: 14 },
  '242': { 1: -10, 2: -7, 3: 7, 4: -4, 5: 4, 6: 10, 7: -16, 8: 16 },
});

// Point de référence en ATTAQUE du poste `numero` (son emplacement nominal, pas un ordre).
function referenceAttaque(numero, sens, balle, playbook) {
  const pb = lirePlaybook(playbook);
  const cote = balle.y < LARGEUR / 2 ? 1 : -1; // côté ouvert : vers le centre du terrain
  const x = (profondeur) => clamp(balle.x - sens * profondeur, 0, 100);
  if (numero <= 8) {
    const dy = (CRENEAUX_AVANTS[pb.attackStructure] || CRENEAUX_AVANTS['1331'])[numero];
    return { x: x(4), y: clamp(balle.y + dy, 2, LARGEUR - 2) };
  }
  switch (numero) {
    case 9: return { x: x(1), y: clamp(balle.y + cote * 1.5, 1, LARGEUR - 1) };
    case 10: return { x: x(10), y: clamp(balle.y + cote * 8, 2, LARGEUR - 2) };
    case 12: return { x: x(12), y: clamp(balle.y + cote * 16, 2, LARGEUR - 2) };
    case 13: return { x: x(14), y: clamp(balle.y + cote * 25, 2, LARGEUR - 2) };
    case 11: return { x: x(15), y: clamp(6 + (pb.attackWidth - 1) * 3, 2, 20) };
    case 14: return { x: x(15), y: clamp(LARGEUR - 6 - (pb.attackWidth - 1) * 3, LARGEUR - 20, LARGEUR - 2) };
    default: return { x: x(28), y: clamp(LARGEUR / 2 + (balle.y - LARGEUR / 2) * 0.4, 5, LARGEUR - 5) }; // 15
  }
}

// Ligne défensive : en retrait de la balle vers MA ligne de but, profondeur selon le plan de jeu.
function ligneDefensive(sens, balle, playbook) {
  const pb = lirePlaybook(playbook);
  const style = { PRESS: 1, DRIFT: 1.3, CONSERVATIVE: 1.6 }[pb.defenseStyle] || 1;
  return clamp(balle.x - sens * pb.defensiveLineDepth * style, 0, 100);
}
// Référence en DÉFENSE : sur la ligne, dans son canal nominal (le 15 couvre le fond).
function referenceDefense(numero, sens, balle, playbook) {
  if (numero === 15) return referenceFond(sens, balle, playbook);
  return { x: ligneDefensive(sens, balle, playbook), y: canalDefensif(numero) };
}
// Couverture du fond : 22 m derrière la ligne, latéralement à 40 % vers la balle.
function referenceFond(sens, balle, playbook) {
  const l = ligneDefensive(sens, balle, playbook);
  return { x: clamp(l - sens * 22, 2, 98), y: clamp(LARGEUR / 2 + (balle.y - LARGEUR / 2) * 0.4, 5, LARGEUR - 5) };
}

module.exports = { lirePlaybook, PLAYBOOK_DEFAUT, canalDefensif, referenceAttaque, referenceDefense, referenceFond, ligneDefensive, ORDRE_CANAUX, CRENEAUX_AVANTS, dist, clamp, LARGEUR };

  };
  defs["projection.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, PROJECTION (docs/SIMULATION_V4/21_EVALUATION_DES_OPTIONS.md).
 *
 * Le porteur évalue ses options en PROJETANT ce qu'il perçoit. Rien n'est inventé ici : ce sont les CARACTÉRISTIQUES des
 * joueurs qui font la différence.
 *  - Ma vitesse, celle de chaque défenseur VU, leur plaquage, mes appuis et mon équilibre : ceux des joueurs (perception).
 *  - Le duel au contact : la formule du MOTEUR (echappeAuContact, probabilité de plaquage), lue avec ces caractéristiques.
 *  - La vitesse de course et le vol d'une passe : la physique du MOTEUR.
 *  - Ce qui suit un plaquage cassé n'est pas un forfait : la course continue d'être projetée, sans le défenseur battu.
 *  - Jusqu'où je lis le jeu (horizon) : ma lecture du jeu.
 * Une course qui sort en touche ou une passe que je vois interceptable ne sont pas des options : je ne les envisage pas.
 * Aucune condition de situation, aucun numéro lu. Module pur : aucun état, aucun hasard.
 */
'use strict';

const LARGEUR = 70;
const DT = 0.1;                              // pas de la projection (s)
const RAYON_CONTACT = 1.5;                   // distance de plaquage du moteur (m)
const DIRECTIONS = [-60, -50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60]; // toutes les directions de course examinées

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const nombre = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const vitesseMs = (v) => 3 + (clamp(v, 0, 100) / 100) * 5;   // physique du moteur (vitesseMs, hors fatigue)
const dureeVolPasse = (d) => clamp(d / 20, 0.12, 1.0);         // physique du moteur (_lancerPasseVisuelle)

// Formule du moteur (rugby-engine.js, echappeAuContact).
function avantageAuContact(car) {
  if (!car) return 0;
  const ag = nombre(car.agilite) != null ? (car.agilite - 55) * 0.35 : 0;
  const eq = nombre(car.equilibre) != null ? (car.equilibre - 61) * 0.25 : 0;
  return clamp(ag + eq, -15, 15);
}
// Formule du moteur (probabilité de plaquage, hors fatigue et plongeon) avec LES caractéristiques des deux joueurs.
function chanceCasser(porteur, defenseur) {
  const plaquage = nombre(defenseur.plaquage) ?? nombre(porteur.vitesse) ?? 0; // plaqueur jamais vu de près : je le crois de mon niveau
  return 1 - clamp(0.855 + (plaquage - (porteur.vitesse ?? 0) - avantageAuContact(porteur.car)) / 250, 0.80, 0.95);
}
// Jusqu'où je lis le jeu : MA lecture du jeu, de 1 s (ne lit rien) à 3 s (meilleur lecteur). La conversion lecture -> durée
// est une hypothèse à calibrer ; sans lecture du jeu connue, je ne lis que l'immédiat (1 s), aucune valeur moyenne supposée.
function horizon(porteur) {
  const l = porteur.car && nombre(porteur.car.lectureJeu) != null ? porteur.car.lectureJeu : nombre(porteur.lectureJeu) ?? 0;
  return 1 + 2 * clamp(l, 0, 100) / 100;
}
// Règle d'interception du MOTEUR (rugby-engine.js, SEUIL_COULOIR_INTERCEPTION / GAIN_COULOIR_PAR_METRE /
// LONGUEUR_ININTERCEPTABLE) : un défenseur dans le couloir de la passe peut la prendre ; sous 3 m, aucune passe ne l'est.
const PORTEE_PASSE = 25;
const couloirInterception = (longueur) => (longueur <= 3 ? -1 : 1.2 + 0.12 * longueur);

// Projection d'une course dans la direction `angle` : les défenseurs vus me poursuivent à LEUR vitesse. Au contact, j'ai
// MA chance de casser SON plaquage ; si je le casse, la course continue sans lui. Renvoie le terrain attendu (m).
function projeterCourse(porteur, sens, defenseurs, angle, tFin = horizon(porteur), t0 = 0, depart = null) {
  const a = (angle * Math.PI) / 180;
  const v = vitesseMs(porteur.vitesse ?? 0);
  const dir = { x: sens * Math.cos(a), y: Math.sin(a) };
  const moi = depart ? { x: depart.x, y: depart.y } : { x: porteur.x, y: porteur.y };
  const x0 = porteur.x;
  const defs = defenseurs.map((d) => ({ ref: d, x: d.x, y: d.y, v: vitesseMs(nombre(d.vitesse) ?? porteur.vitesse ?? 0) }));
  for (let t = t0 + DT; t <= tFin + 1e-9; t += DT) {
    moi.x += dir.x * v * DT;
    moi.y += dir.y * v * DT;
    if (moi.y <= 0 || moi.y >= LARGEUR) return null; // en touche : je rends le ballon, ce n'est pas une option
    for (const d of defs) {
      const dx = moi.x - d.x, dy = moi.y - d.y, n = Math.hypot(dx, dy);
      if (n <= RAYON_CONTACT) {
        const gain = (moi.x - x0) * sens;
        const p = chanceCasser(porteur, d.ref);
        const suite = projeterCourse(porteur, sens, defs.filter((o) => o !== d).map((o) => Object.assign({}, o.ref, { x: o.x, y: o.y })), angle, tFin, t, moi);
        const apres = suite ? suite.attendu : gain;
        return { angle, contact: true, t, gain, attendu: (1 - p) * gain + p * apres };
      }
      const pas = Math.min(n, d.v * DT);
      d.x += (dx / n) * pas; d.y += (dy / n) * pas;
    }
  }
  const gain = (moi.x - x0) * sens;
  return { angle, contact: false, t: tFin, gain, attendu: gain };
}

function evaluerCourses(porteur, sens, defenseurs) {
  const out = [];
  for (const angle of DIRECTIONS) {
    const p = projeterCourse(porteur, sens, defenseurs, angle);
    if (p) out.push(Object.assign(p, { action: 'RUN', valeur: p.attendu }));
  }
  return out;
}

// Passe : vol du ballon selon la physique du moteur. Si un défenseur vu est dans le couloir où le MOTEUR permet une
// interception, je ne l'envisage pas. Sinon, la passe vaut ce que le RECEVEUR fera, avec SES caractéristiques, moins le terrain rendu.
function evaluerPasse(porteur, sens, receveur, defenseurs, poursuivants = defenseurs) {
  const vx = receveur.x - porteur.x, vy = receveur.y - porteur.y;
  const dist = Math.hypot(vx, vy);
  if (dist > PORTEE_PASSE) return null; // règle du moteur (_receveurAgentValide) : au-delà de 25 m, pas de passe à la main
  const vol = dureeVolPasse(dist);
  const d2 = vx * vx + vy * vy || 1;
  const couloir = couloirInterception(dist);
  const coupable = defenseurs.some((d) => {
    const u = ((d.x - porteur.x) * vx + (d.y - porteur.y) * vy) / d2;
    if (u <= 0 || u >= 1) return false;
    return Math.hypot(d.x - (porteur.x + u * vx), d.y - (porteur.y + u * vy)) <= couloir;
  });
  if (coupable) return null;
  const defs = poursuivants.map((d) => {
    const dx = receveur.x - d.x, dy = receveur.y - d.y, n = Math.hypot(dx, dy) || 1;
    const pas = Math.max(0, Math.min(n - RAYON_CONTACT, vitesseMs(nombre(d.vitesse) ?? porteur.vitesse ?? 0) * vol));
    return Object.assign({}, d, { x: d.x + (dx / n) * pas, y: d.y + (dy / n) * pas });
  });
  // Le receveur est vu avec ses qualités ; s'il m'est inconnu, je le crois de mon niveau (pas d'une valeur inventée).
  const rec = { x: receveur.x, y: receveur.y, vitesse: nombre(receveur.vitesse) ?? porteur.vitesse, car: receveur.car || porteur.car };
  const courses = evaluerCourses(rec, sens, defs).sort((a, b) => b.valeur - a.valeur);
  if (!courses.length) return null;
  return { action: 'PASS', vers: receveur.id, valeur: courses[0].valeur + (receveur.x - porteur.x) * sens, course: courses[0] };
}

// COUPS DE PIED (G85, doc 21). Physique du MOTEUR (rugby-engine.js, _tenterCoupDePiedJeu et dureeVolCoupDePied) : portée
// moyenne selon le jeu au pied du botteur, vol selon le type et la longueur. Qui récupère : celui qui arrive le PREMIER au
// point de chute, avec la vitesse de chaque joueur vu ; seuls mes partenaires EN JEU (derrière moi au départ du ballon,
// loi 10) peuvent le disputer. Ballon rendu : je perds le PRIX DE LA POSSESSION fixé par le plan de jeu de mon équipe
// (consigne de l'entraîneur) et l'adversaire relance avec SES qualités (projetée comme toute course).
const LONGUEUR = 100;
const skillPied = (jeuPied) => clamp(((nombre(jeuPied) ?? 0) - 60) * 0.14, -7, 7);
function dureeVolPied(type, d) {
  if (type === 'CHIP') return clamp(d / 8, 1.0, 1.6);
  if (type === 'PASSE_PIED') return clamp(d / 16, 1.3, 2.4);
  return clamp(d / 14, 1.8, 3.8); // DEGAGEMENT, TOUCHE
}
function arrivee(joueur, point) {
  return Math.max(0, Math.hypot(joueur.x - point.x, joueur.y - point.y) - RAYON_CONTACT) / vitesseMs(nombre(joueur.vitesse) ?? 0);
}
function evaluerPied(croyances, type, chute, vol, prixPossession) {
  const { moi, sens, partenaires = [] } = croyances;
  // Pour le jeu au pied, je tiens compte de TOUS les adversaires que je connais (vus récemment : l'arrière que j'ai vu
  // reculer existe encore même si je ne le vois plus), pas seulement de ceux que j'ai sous les yeux.
  const defenseurs = croyances.adversairesConnus || croyances.defenseurs;
  const enJeu = [moi].concat(partenaires.filter((p) => (p.x - moi.x) * sens <= 0));
  const nous = Math.min(...enJeu.map((j) => arrivee(j, chute)));
  const eux = defenseurs.length ? Math.min(...defenseurs.map((d) => arrivee(d, chute))) : Infinity;
  const gain = (chute.x - moi.x) * sens;
  // Je ne récupère mon coup de pied que si l'un des miens est SOUS le ballon quand il retombe (vol du moteur), avant eux.
  if (type !== 'TOUCHE' && nous <= vol && nous < eux) return { action: 'KICK', kick: type, cibleX: chute.x, cibleY: chute.y, valeur: gain, recupere: true };
  // Ballon rendu. En touche : lancer adverse, pas de relance. Dans le jeu : le premier adversaire arrivé relance, face à
  // mes joueurs qui ont couru vers le point de chute pendant le vol.
  let contre = 0;
  if (type !== 'TOUCHE' && defenseurs.length) {
    const receveur = defenseurs.reduce((a, d) => (arrivee(d, chute) < arrivee(a, chute) ? d : a));
    const chasseurs = enJeu.concat(partenaires.filter((p) => !enJeu.includes(p))).map((j) => {
      const dx = chute.x - j.x, dy = chute.y - j.y, n = Math.hypot(dx, dy) || 1, pas = Math.min(n - RAYON_CONTACT, vitesseMs(nombre(j.vitesse) ?? 0) * vol);
      return { x: j.x + (dx / n) * Math.max(0, pas), y: j.y + (dy / n) * Math.max(0, pas), vitesse: j.vitesse, plaquage: j.car && j.car.plaquage };
    });
    const rel = evaluerCourses({ x: chute.x, y: chute.y, vitesse: receveur.vitesse, car: receveur.car || null }, -sens, chasseurs)
      .sort((a, b) => b.valeur - a.valeur)[0];
    contre = rel ? Math.max(0, rel.valeur) : 0;
  }
  return { action: 'KICK', kick: type, cibleX: chute.x, cibleY: chute.y, valeur: gain - prixPossession - contre, recupere: false };
}
// CHANDELLE (geste `chandelle`) : ballon haut, CONTESTABLE. Portée, vol et arbitrage sont ceux du MOTEUR (_tenterCoupDePiedJeu :
// portée 10 à 20 m + 0,4 × mon jeu au pied, vol 3,2 + d/20 s borné à [3,6 ; 4,6] ; réception disputée : si l'un des miens en jeu
// et l'un des leurs sont tous deux sous le ballon, le chasseur l'emporte avec clamp(0,4 − (dChasseur − dReceveur)/20 ; 0,15 ;
// 0,55), et la réception disputée finit en avant avec 12 % × les mains de celui qui capte). Aucune valeur supposée.
function evaluerChandelle(croyances, sk, prixPossession) {
  const { moi, sens, partenaires = [] } = croyances;
  const d = 15 + sk * 0.4;
  const chute = { x: clamp(moi.x + sens * d, 1, LONGUEUR - 1), y: clamp(moi.y, 3, LARGEUR - 3) };
  const vol = clamp(3.2 + d / 20, 3.6, 4.6);
  const base = evaluerPied(croyances, 'CHANDELLE', chute, vol, prixPossession);
  if (base.recupere) return base;
  const defenseurs = croyances.adversairesConnus || croyances.defenseurs;
  const enJeu = [moi].concat(partenaires.filter((p) => (p.x - moi.x) * sens <= 0));
  const restant = (j) => Math.max(0, Math.hypot(j.x - chute.x, j.y - chute.y) - RAYON_CONTACT - vitesseMs(nombre(j.vitesse) ?? 0) * vol);
  const chasseur = enJeu.reduce((a, j) => (restant(j) < restant(a) ? j : a));
  const receveur = defenseurs.length ? defenseurs.reduce((a, j) => (restant(j) < restant(a) ? j : a)) : null;
  if (!receveur || restant(chasseur) > 0 || restant(receveur) > 0) return base; // pas de duel sous le ballon : le rendu simple
  const pDuel = clamp(0.4 - (restant(chasseur) - restant(receveur)) / 20, 0.15, 0.55);
  const passe = nombre(chasseur.car && chasseur.car.passe) ?? nombre(chasseur.passe);
  const mains = passe === null ? 1 : clamp(1 + (60 - passe) / 90, 0.5, 1.6);
  const pGagne = pDuel * (1 - 0.12 * mains);
  return Object.assign({}, base, { valeur: pGagne * (chute.x - moi.x) * sens + (1 - pGagne) * base.valeur, dispute: true, pGagne });
}
// Les coups de pied que JE sais faire, depuis là où je suis. Aucun si un défenseur est sur moi (règle du moteur : il faut
// 2,2 m pour frapper). Petit coup de pied et passe au pied : seulement si je maîtrise le geste.
function evaluerCoupsDePied(croyances, prixPossession) {
  const { moi, sens, defenseurs } = croyances;
  if (!Number.isFinite(prixPossession) || defenseurs.some((d) => Math.hypot(d.x - moi.x, d.y - moi.y) < 2.2)) return [];
  const sk = skillPied(moi.jeuPied), out = [];
  const pointA = (dist, y) => ({ x: clamp(moi.x + sens * dist, 1, LONGUEUR - 1), y: clamp(y, 1, LARGEUR - 1) });
  // Long dégagement dans un couloir du terrain, et touche (portées moyennes du moteur).
  for (const y of [9, 22, 35, 48, 61]) { const d = 45 + sk, c = pointA(d, y); out.push(evaluerPied(croyances, 'DEGAGEMENT', c, dureeVolPied('DEGAGEMENT', d), prixPossession)); }
  {
    // Touche : comme le moteur (loi 18, rugby-engine.js _tenterCoupDePiedJeu). Hors de mes 22 m, le direct en touche ne gagne
    // rien : le moteur vise la touche EN REBOND ; depuis ma moitié, il vise la sortie AVANT les 22 adverses.
    let d = 35 + 0.7 * sk;
    const versLigne = sens > 0 ? LONGUEUR - moi.x : moi.x;
    const jusqua22 = versLigne - 22;
    if (versLigne > 50 && versLigne < 78 && jusqua22 > 0) d = Math.min(d, Math.max(5, jusqua22 - 4)); // ma moitié, hors de mes 22
    const c = pointA(d, moi.y <= LARGEUR / 2 ? 0 : LARGEUR);
    out.push(evaluerPied(croyances, 'TOUCHE', c, dureeVolPied('TOUCHE', d), prixPossession));
  }
  const g = moi.gestes || {};
  if (g.chandelle >= 1) out.push(evaluerChandelle(croyances, sk, prixPossession));
  if (g.petitPied >= 1) for (const d of [8, 12]) { const c = pointA(d, moi.y); out.push(evaluerPied(croyances, 'CHIP', c, dureeVolPied('CHIP', d), prixPossession)); }
  if (g.passeAuPied >= 1) for (const d of [15, 25, 35]) for (const y of [6, 18, 30, 42, 54, 64]) {
    const c = pointA(d, y), L = Math.hypot(c.x - moi.x, c.y - moi.y);
    out.push(evaluerPied(croyances, 'PASSE_PIED', c, dureeVolPied('PASSE_PIED', L), prixPossession));
  }
  return out;
}

// DROP (doc 21 § 9). Chance de réussite : formule du MOTEUR (rugby-engine.js, probaReussiteDrop : la cote du tir posé
// réduite par l'écart drop / pénalité observé, botté en pleine action) avec MON adresse, ma distance et mon angle. Valeur : trois points au prix que la CONSIGNE du plan de jeu leur donne
// (selon le score et le temps, choix du propriétaire), contre la possession rendue si je le rate (renvoi adverse).
// Seulement si je maîtrise le geste, si personne n'est sur moi (2,2 m, règle du moteur) et si la loi 8.29 me le permet.
function probaReussiteTir(distanceM, lateralM, adresse) {
  const dist = Math.hypot(distanceM, lateralM);
  const angle = Math.abs(Math.atan2(lateralM, Math.max(distanceM, 0.01))) * 180 / Math.PI;
  const skill = nombre(adresse) != null ? clamp((adresse - 70) * 0.004, -0.22, 0.1) : 0;
  return clamp(1.05 - dist / 150 - angle / 160 + skill, 0.12, 0.97);
}
// Drop : la cote du tir posé multipliée par l'écart sourcé drop / pénalité (rapports World Rugby du Tournoi des Six Nations) ;
// EXACTEMENT la formule du moteur (rugby-engine.js, probaReussiteDrop, BUG-RM-024).
const RAPPORT_COTE_DROP = (0.31 / 0.69) / (0.74 / 0.26);
function probaReussiteDrop(distanceM, lateralM, adresse) {
  const p = probaReussiteTir(distanceM, lateralM, adresse);
  const cote = (p / (1 - p)) * RAPPORT_COTE_DROP;
  return cote / (1 + cote);
}
function evaluerDrop(croyances, valeurTroisPoints, prixPossession) {
  const { moi, sens, defenseurs } = croyances;
  if (!moi.gestes || !(moi.gestes.drop >= 1) || croyances.dropInterdit) return null;
  if (!Number.isFinite(valeurTroisPoints) || !Number.isFinite(prixPossession)) return null;
  if (defenseurs.some((d) => Math.hypot(d.x - moi.x, d.y - moi.y) < 2.2)) return null;
  const distBut = sens > 0 ? LONGUEUR - moi.x : moi.x;
  const p = probaReussiteDrop(distBut, Math.abs(moi.y - LARGEUR / 2), moi.adresse);
  return { action: 'KICK', kick: 'DROP', chance: p, valeur: p * valeurTroisPoints - (1 - p) * prixPossession };
}

// `croyances` : { moi: {x, y, vitesse, car}, sens, defenseurs: [{x, y, vitesse, plaquage}], partenaires: [{id, x, y, vitesse, car}] }
// — ce que le joueur PERÇOIT. Options triées par valeur attendue (mètres).
function evaluerOptionsPorteur(croyances, prixPossession, valeurTroisPoints) {
  const { moi, sens, defenseurs, partenaires = [] } = croyances;
  // Qui peut me rattraper ou rattraper mon receveur : TOUS les adversaires que je connais (l'arrière que j'ai vu couvrir
  // existe encore quand je ne le vois plus), à la dernière place où je les ai vus. L'interception, elle, ne se lit que sur
  // ceux que je VOIS dans le couloir de la passe, à l'instant de la donner.
  const poursuivants = croyances.adversairesConnus && croyances.adversairesConnus.length ? croyances.adversairesConnus : defenseurs;
  const options = evaluerCourses(moi, sens, poursuivants);
  for (const o of evaluerCoupsDePied(croyances, prixPossession)) options.push(o);
  const drop = evaluerDrop(croyances, valeurTroisPoints, prixPossession);
  if (drop) options.push(drop);
  for (const p of partenaires) {
    if ((p.x - moi.x) * sens > 0) continue; // loi 11 : jamais vers l'avant
    const o = evaluerPasse(moi, sens, p, defenseurs, poursuivants);
    if (o) options.push(o);
  }
  return options.sort((a, b) => b.valeur - a.valeur);
}

module.exports = { DT, vitesseMs, evaluerOptionsPorteur, evaluerCoupsDePied, evaluerDrop, probaReussiteTir, probaReussiteDrop, evaluerCourses, evaluerPasse, projeterCourse, chanceCasser, avantageAuContact, horizon, DIRECTIONS };

  };
  defs["scrum-call.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, dialogue de MÊLÉE individuel (RM4-G19 / G37, première tranche).
 *
 * Le n°9 de l'équipe qui a (ou va avoir) le ballon interroge le 10 sur ce qu'il voit de la défense
 * (SCRUM_OPTIONS_ASK), demande au 8 s'il peut partir (SCRUM_8_ASK), puis TRANCHE LUI-MÊME
 * (SCRUM_8_BREAK ou SCRUM_NEAR / WIDE / ADVANCE). Le 8 qui entend « Départ du huit ! » relit sa situation
 * quand le ballon est à ses pieds : s'il part, il l'ANNONCE au 9 (SCRUM_8_GOING, « Neuf, j'y vais ! »)
 * AVANT de ramasser ; sinon il prévient qu'il laisse (SCRUM_8_ABORT). Le 9 qui entend le départ accuse
 * réception (SCRUM_9_ACK) et se retire : un seul porteur. Le moteur reste seul juge : il n'exécute le
 * départ du 8 que si le 8 l'a demandé après l'avoir annoncé, et seulement quand le ballon est contrôlé à sa
 * base. Aucun message ne déplace un joueur ni ne crée un ballon. Fonctions et classe sans aucun hasard.
 * Les seuils sont des hypothèses d'ingénierie à calibrer (G36/G41).
 */
'use strict';

const { voix } = require('./personality.js');
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Voix du joueur, lue dans ses caractéristiques (communication) : portée et rythme de ses paroles.
const voixDe = (me) => voix(me && me.car ? me.car.communication : null);

// Les rôles du dialogue se LISENT dans la situation, pas dans le numéro du maillot :
//  - le « demi » est le joueur libre (hors du bloc) le plus proche de la base de la mêlée, tel que je le vois et que je me vois ;
//  - le « relais » est le joueur libre le plus proche du demi (celui qu'il interroge sur la défense) ;
//  - le 8 reste le joueur de queue de paquet (le moteur ne sait servir le ballon de la base que par lui).
// Un 9 exclu ne laisse donc pas la mêlée muette : celui qui se tient au pied de la mêlée parle comme un demi.
function librePres(b, base) {
  return Object.values(b.teammates).filter((m) => m.age <= 1.5 && !m.lie && m.available !== false && !m.kickOffside && m.lastSeen)
    .map((m) => ({ m, d: dist(m.lastSeen, base) }));
}
// Hypothèse d'ingénierie : on ne se prend pour le demi que si l'on se tient réellement au pied de la mêlée (le demi sert au tunnel,
// à ~2,3 m de côté dans le moteur) ; un joueur libre loin de là, qui ne voit pas le demi, ne se met pas à poser les questions.
const PORTEE_BASE_DEMI = 6;
function estDemi(b, melee, me) {
  if (!me || (b.self && b.self.lie)) return false;
  const base = { x: melee.x, y: melee.y };
  const moi = dist(me, base);
  if (moi > PORTEE_BASE_DEMI) return false;
  return !librePres(b, base).some((o) => o.d < moi);
}
// Le relais que le demi interroge : le partenaire libre le plus proche de lui (id de l'équipe + numéro, tel qu'il le voit).
function relaisDuDemi(b, me) {
  let meilleur = null;
  for (const m of Object.values(b.teammates)) {
    if (m.age > 1.5 || m.lie || m.available === false || m.kickOffside || !m.lastSeen || !Number.isInteger(m.numero)) continue;
    const d = dist(m.lastSeen, me);
    if (!meilleur || d < meilleur.d) meilleur = { numero: m.numero, d };
  }
  return meilleur ? meilleur.numero : null;
}

// Ce que le 10 voit de la défense autour de la mêlée : avis NEAR / WIDE / ADVANCE.
function avisDuDix(b, melee) {
  const adv = Object.values(b.opponents).filter((o) => o.age <= 2);
  const mates = Object.values(b.teammates).filter((m) => m.age <= 2);
  const proche = adv.filter((o) => dist(o.lastSeen, melee) <= 8).length;
  const large = (p) => Math.abs(p.y - melee.y) >= 12 && Math.abs(p.y - melee.y) <= 32 && Math.abs(p.x - melee.x) <= 14;
  const defLarge = adv.filter((o) => large(o.lastSeen)).length;
  const attLarge = mates.filter((m) => !m.lie && large(m.lastSeen)).length + 1; // lui compris
  if (attLarge > defLarge) return 'SCRUM_WIDE';
  return proche <= 2 ? 'SCRUM_NEAR' : 'SCRUM_ADVANCE';
}

// Le 8 peut-il partir ? Sa lecture : qualité du ballon gagné (dominant, propre, sous pression), sa propre
// puissance, les adversaires détachés qu'il voit près de la base (flankers et demi), et une fluctuation
// individuelle déterministe (±12 : deux 8 ne lisent pas pareil, un même 8 pas toujours pareil).
function huitPeutPartir(b, melee, me) {
  if (!me || me.auSol > 0) return { ok: false, raison: 'AU_SOL' };
  if (melee.qualite === 'VOLE') return { ok: false, raison: 'BALLON_PERDU' };
  if (melee.qualite === 'PRESSION') return { ok: false, raison: 'SOUS_PRESSION' };
  const base = { x: melee.x, y: melee.y };
  const colles = Object.values(b.opponents).filter((o) => o.age <= 1.5 && [6, 7, 8, 9].includes(o.numero) && dist(o.lastSeen, base) <= 4.5).length;
  const bruit = (((me.numero * 37 + (melee.id || 0) * 101) % 25) - 12);
  const score = (melee.qualite === 'DOMINANT' ? 25 : 0) + 0.4 * ((me.puissance ?? 60) - 60) - 3 * colles + bruit;
  return score >= 0 ? { ok: true, colles, score: +score.toFixed(1) } : { ok: false, raison: 'PEU_SUR:' + colles, score: +score.toFixed(1) };
}

// Portée de la passe du 8 à la base : celle que le MOTEUR accepte (_meleeSortieBallon), physique connue de tous.
const PORTEE_PASSE_BASE = 20;
// À qui le 8 passerait-il ? Il regarde CHAQUE partenaire qu'il voit : libre (hors du paquet : un joueur lié ne reçoit pas), à
// hauteur ou derrière lui (loi 11, jamais vers l'avant), à portée du moteur, et qu'aucun adversaire ne marque de trop près. Il
// retient celui que SA lecture juge le mieux servi : un compromis réduit à deux termes seulement (espace autour du receveur
// 0,36 par mètre jusqu'à 12 m, longueur de la passe −0,16 par mètre), sur des positions brutes, SANS la projection d'open-play.js :
// HYPOTHÈSES d'ingénierie à calibrer (cf. bugs.md). Ni le 10 ni aucun numéro n'est désigné.
// Renvoie le numéro du receveur, ou null s'il n'en voit aucun.
function huitReceveur(b, melee, me) {
  const sens = me.sensAttaque || 1;
  const adv = Object.values(b.opponents).filter((o) => o.age <= 1.5);
  let meilleur = null;
  for (const m of Object.values(b.teammates)) {
    if (m.age > 1.5 || m.lie || m.available === false || m.kickOffside || !Number.isInteger(m.numero)) continue;
    const p = m.lastSeen, longueur = dist(me, p);
    if ((me.x - p.x) * sens < 0 || longueur > PORTEE_PASSE_BASE) continue;
    const libre = adv.reduce((mn, o) => Math.min(mn, dist(o.lastSeen, p)), Infinity);
    if (libre <= 3) continue; // un adversaire sur lui : je ne le sers pas
    const valeur = 0.36 * Math.min(12, libre) - 0.16 * longueur;
    if (!meilleur || valeur > meilleur.valeur + 1e-9 || (Math.abs(valeur - meilleur.valeur) <= 1e-9 && longueur < meilleur.longueur)) meilleur = { numero: m.numero, valeur, longueur };
  }
  return meilleur ? meilleur.numero : null;
}

// Pick-and-go ou pick-and-pass. Près de la ligne adverse (≤ 15 m) on PORTE ; ailleurs il passe s'il voit un receveur démarqué
// (huitReceveur) et s'il passe assez bien (sa qualité de passe après contact) ; un 8 qui passe mal, ou qui ne voit personne, porte.
function huitChoix(b, melee, me) {
  const sens = me.sensAttaque || 1;
  const versLigne = sens > 0 ? 100 - me.x : me.x;
  if (versLigne <= 15) return 'GO';
  if (huitReceveur(b, melee, me) == null) return 'GO';
  const qualitePasse = me.car && typeof me.car.passeApresContact === 'number' ? me.car.passeApresContact : (me.passe ?? 50);
  const bruit = (((me.numero * 53 + (melee.id || 0) * 97) % 11) - 5);
  return (qualitePasse - 50) * 0.3 + bruit >= 0 ? 'PASSE' : 'GO';
}

class ScrumMind {
  constructor(agent) {
    this.agent = agent;
    this.id = agent.team + agent.numero;
    this.reset(null);
  }

  reset(phaseId) {
    this.phaseId = phaseId;
    this.vus = new Set();
    this.askDix = null; this.askHuit = null; this.dernierEmis = -Infinity;
    this.avis = null; this.reponseHuit = null;
    this.decision = null;       // demi : décision finale annoncée
    this.demi = false;          // je me tiens au pied de la mêlée : je parle comme un demi (lu dans la situation, verrouillé pour la phase)
    this.appeleur = null;       // 8 : celui qui m'a demandé de partir (je lui réponds et lui annonce)
    this.demandeDuNeuf = false; // 8 : le 9 a demandé le départ
    this.annonce = null;        // 8 : 'GO' | 'PASSE' (annoncé), 'ABORT'
    this.receveur = null;       // 8 : le partenaire qu'il a choisi pour la passe (numéro), lu dans ce qu'il voit
    this.cede = false;          // 9 : le 8 part, je me retire
  }

  // Intention transmise au moteur : seul le 8 qui a ANNONCÉ son départ peut le demander.
  demandeMoteur() { return this.agent.numero === 8 && (this.annonce === 'GO' || this.annonce === 'PASSE') ? this.annonce : null; }
  // Receveur choisi par le 8 pour SA passe ; le moteur vérifie la légalité à l'instant de la passe.
  receveurMoteur() { return this.demandeMoteur() === 'PASSE' ? this.receveur : null; }

  _emet(comm, me, t, kind, extra) {
    const msg = Object.assign({ speakerId: this.id, team: this.agent.team, kind, x: me.x, y: me.y, time: t, phaseId: this.phaseId, volume: voixDe(me) }, extra);
    const r = extra && extra.replyTo ? comm.emitReponse(msg) : comm.emit(msg);
    if (r.accepted) this.dernierEmis = t;
    return r;
  }

  etape(b, state, comm, me, playbook) {
    const out = [];
    const t = state.tempsMatch;
    const m = state.melee;
    if (b.phase !== 'MELEE' || !m || m.simulee || m.id == null) { if (this.phaseId !== null) this.reset(null); return out; }
    const phaseId = 'M' + m.id;
    if (this.phaseId !== phaseId) this.reset(phaseId);
    const equipe = this.agent.team;
    // Mon équipe a le ballon : elle l'introduit (et le gagne en général) ou l'a effectivement gagné.
    const monBallon = m.vainqueur ? m.vainqueur === equipe
      : (m.equipeIntroduction === equipe && (m.etat === 'MELEE_INTRODUCTION' || m.etat === 'MELEE_CONTESTATION'));
    if (!monBallon || !comm || !me || me.auSol > 0) return out;
    const sortie = m.etat === 'MELEE_SORTIE';
    const num = this.agent.numero;
    const monId = this.id;
    if (!this.demi && !sortie && num !== 8 && estDemi(b, m, me)) this.demi = true; // le rôle se prend avant la sortie du ballon
    const demi = this.demi;
    const delEquipe = (h) => typeof h.from === 'string' && h.from[0] === equipe;

    for (const h of b.heard) {
      const cle = h.id || (h.from + ':' + h.kind + ':' + h.age);
      if (this.vus.has(cle)) continue;
      if (h.phaseId && h.phaseId !== this.phaseId) continue;
      this.vus.add(cle);
      const du = (n) => h.from === equipe + n;
      if (!demi && num !== 8 && h.kind === 'SCRUM_OPTIONS_ASK' && delEquipe(h) && h.toId === monId) {
        const avis = avisDuDix(b, m);
        const r = this._emet(comm, me, t, avis, { toId: h.from, replyTo: h.id });
        if (r.accepted) out.push({ type: 'SCRUM_ADVICE', avis, to: h.from });
      } else if (num === 8 && h.kind === 'SCRUM_8_ASK' && delEquipe(h) && h.toId === monId) {
        this.appeleur = h.from;
        const v = huitPeutPartir(b, m, me);
        const r = this._emet(comm, me, t, v.ok ? 'SCRUM_8_READY' : 'SCRUM_8_BLOCKED', { toId: h.from, replyTo: h.id });
        if (r.accepted) out.push({ type: v.ok ? 'SCRUM_8_READY_SAID' : 'SCRUM_8_BLOCKED_SAID', raison: v.raison || null, to: h.from });
      } else if (demi && delEquipe(h) && h.replyTo && h.replyTo === this.askDix) {
        this.avis = h.kind; out.push({ type: 'SCRUM_ADVICE_HEARD', avis: h.kind });
      } else if (demi && du(8) && h.replyTo && h.replyTo === this.askHuit) {
        this.reponseHuit = h.kind; out.push({ type: 'SCRUM_8_ANSWER_HEARD', reponse: h.kind });
      } else if (num === 8 && h.kind === 'SCRUM_8_BREAK' && delEquipe(h) && h.from === this.appeleur) { // seul celui qui m'a interrogé me lance
        this.demandeDuNeuf = true; out.push({ type: 'SCRUM_BREAK_HEARD' });
      } else if (demi && h.kind === 'SCRUM_8_GOING' && du(8)) {
        this.cede = true;
        // L'annonce a pu expirer entre l'écoute et l'accusé (TTL court) : l'accusé refusé par le transport n'est pas une erreur d'agent.
        let r; try { r = this._emet(comm, me, t, 'SCRUM_9_ACK', { toId: h.from }); } catch (e) { if (!(e instanceof TypeError)) throw e; r = { accepted: false }; }
        out.push({ type: 'SCRUM_9_REPLANS', accuse: r.accepted, vers: 'SOUTIEN' });
      }
    }

    if (demi) {
      const pasPlus = t - this.dernierEmis >= 0.75 / voixDe(me); // un joueur peu bavard enchaîne plus lentement
      const relais = relaisDuDemi(b, me);
      if (this.askDix === null && pasPlus && relais != null) {
        const r = this._emet(comm, me, t, 'SCRUM_OPTIONS_ASK', { toId: equipe + relais });
        if (r.accepted) { this.askDix = r.id; this.tAsk = t; out.push({ type: 'SCRUM_ASKED', to: equipe + relais }); }
      } else if (this.askHuit === null && this.askDix !== null && pasPlus) {
        const r = this._emet(comm, me, t, 'SCRUM_8_ASK', { toId: equipe + '8' });
        if (r.accepted) { this.askHuit = r.id; out.push({ type: 'SCRUM_ASKED', to: equipe + '8' }); }
      } else if (this.decision === null && this.askHuit !== null && pasPlus && (this.reponseHuit || t - this.tAsk >= 2.4)) {
        // Le 9 tranche : départ du 8 s'il peut, que le 10 ne voit pas un large ouvert ; sinon il joue lui-même.
        const huitPret = this.reponseHuit === 'SCRUM_8_READY';
        const kind = huitPret && this.avis !== 'SCRUM_WIDE' ? 'SCRUM_8_BREAK' : (this.avis || 'SCRUM_NEAR');
        const r = this._emet(comm, me, t, kind, {});
        if (r.accepted) { this.decision = kind; out.push({ type: 'SCRUM_CALLED', appel: kind, avis: this.avis, huit: this.reponseHuit }); }
      }
    }

    if (num === 8 && this.demandeDuNeuf && this.annonce === null && sortie) {
      // Le ballon est à mes pieds : je relis ma situation, puis je l'annonce AVANT de le ramasser.
      const v = huitPeutPartir(b, m, me);
      if (v.ok) {
        const choix = huitChoix(b, m, me);
        const vers = choix === 'PASSE' ? huitReceveur(b, m, me) : null;
        const r = this._emet(comm, me, t, 'SCRUM_8_GOING', { toId: this.appeleur || undefined });
        if (r.accepted) { this.annonce = choix; this.receveur = vers; out.push({ type: 'SCRUM_8_GOING_SAID', choix, vers }); }
      } else {
        const r = this._emet(comm, me, t, 'SCRUM_8_ABORT', { toId: this.appeleur || undefined });
        this.annonce = 'ABORT';
        out.push({ type: 'SCRUM_8_ABORT_SAID', raison: v.raison, accuse: r.accepted });
      }
    }
    return out;
  }
}

module.exports = { ScrumMind, estDemi, relaisDuDemi, avisDuDix, huitPeutPartir, huitChoix, huitReceveur };

  };
  defs["style-ruck.js"] = function (module, exports, require) {
'use strict';
// Comparer le premier geste après ruck à celui des autres demis de mêlée.
// Le poids de 100 observations de référence et le plafond de 2 m sont expérimentaux.
function styleRuck(cle, zones) {
  if (!/^\d+-9$/.test(cle) || !zones) return null;
  const bandes = {};
  const gestes = {PASS:'rp', RUN:'rc', KICK:'rk'};
  for (const zone of ['0-22','23-50','51-77','78-100']) {
    const table = zones[zone];
    const fiche = table?.[cle];
    if (!fiche) continue;
    const autres = {rp:0,rc:0,rk:0};
    for (const [k,v] of Object.entries(table)) {
      if (k === cle || !k.endsWith('-9')) continue;
      for (const g of Object.values(gestes)) autres[g] += v[g] ?? 0;
    }
    const total = f => (f.rp ?? 0)+(f.rc ?? 0)+(f.rk ?? 0);
    const n = total(fiche), ref = total(autres);
    if (!n || !ref) continue;
    // Une occurrence rare ne doit pas suffire à saturer le bonus.
    const limite = 2 * Math.min(1,n/100);
    const bonus = {};
    for (const [action,g] of Object.entries(gestes)) {
      const p = autres[g]/ref;
      const taux = ((fiche[g] ?? 0)+100*p)/(n+100);
      bonus[action] = p ? Math.max(-limite,Math.min(limite,3*Math.log(taux/p))) : 0;
    }
    bandes[zone] = {cle,zone,n,bonus};
  }
  return Object.keys(bandes).length ? bandes : null;
}

function zoneRuck(x,sens) {
  const d = sens === 1 ? x : 100-x;
  if (!Number.isFinite(d) || d < 0 || d > 100) return null;
  return d <= 22 ? '0-22' : d <= 50 ? '23-50' : d < 78 ? '51-77' : '78-100';
}
module.exports = {styleRuck,zoneRuck};

  };
  defs["world-model.js"] = function (module, exports, require) {
/*
 * Rugby Manager — V4, extraction PURE des faits depuis getState() (RM4-G03).
 *
 * Aucune possession n'est recalculée ici : `TEAM_POSSESSION` /
 * `OPPONENT_POSSESSION` ne font que relire `state.possession`. Rien n'est
 * stocké, rien n'est modifié : même état + même agent => même résultat, le
 * résultat est gelé (instantané immuable). Zéro Date.now() ou Math.random().
 *
 * extractFacts(state, agent, options) renvoie
 *   { schemaVersion, t, agent, authoritative, self, perceived, facts, absent }
 * - authoritative : faits lus dans le moteur (phase, ballon, mêlée, ruck...) ;
 * - self          : faits sur le joueur `agent` ({team, numero}) ;
 * - perceived     : { NOM: { value, t } } estimations géométriques horodatées ;
 * - facts         : fusion à plat des trois (booléens) — l'entrée du planificateur ;
 * - absent        : faits du catalogue NON calculables ici (jamais renvoyés comme faux).
 */
'use strict';

const { FACT_SCHEMA_VERSION, FACTS, FACT_NAMES, assertNoConflicts } = require('./facts.js');

const TOLERANCE_LIGNE = 0.3;   // m : marge sur la ligne du ballon
const RAYON_RUCK = 3.0;        // m : « au ruck » = dans ce rayon du point de regroupement
const RAYON_LIE = 2.0;         // m : « lié » = au contact du regroupement
const COULOIR_PASSE = 1.5;     // m : un adversaire plus près que ça de la trajectoire la ferme
const MARQUAGE = 3.0;          // m : receveur « marqué » si un adversaire est plus près
const TOLERANCE_CIBLE = 1.0;   // m : SELF_AT_TARGET

const ETATS_MELEE_BALLON_ENTRE = new Set(['MELEE_INTRODUCTION', 'MELEE_CONTESTATION', 'MELEE_SORTIE']);
const ETATS_MELEE_EN_PLACE = new Set(['MELEE_SET', 'MELEE_INTRODUCTION', 'MELEE_CONTESTATION', 'MELEE_SORTIE']);

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o)) deepFreeze(v); }
  return o;
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function joueur(state, team, numero) {
  const eq = team === 'A' ? state.equipeA : state.equipeB;
  return (eq || []).find((j) => j.numero === numero) || null;
}

// Point du regroupement courant (ruck, maul ou mêlée) ou null.
function pointRegroupement(state) {
  if (state.phase === 'RUCK' && state.ruck) return { x: state.ruck.x, y: state.ruck.y };
  if (state.phase === 'MAUL' && state.maul) return { x: state.maul.x, y: state.maul.y };
  if (state.phase === 'MELEE' && state.melee) return { x: state.melee.x, y: state.melee.y };
  return null;
}

// Faits lus dans le moteur, communs à tous les agents.
function faitsAutoritatifs(state, team) {
  const ball = state.ball || {};
  const f = {};
  // `ball.state` fait foi. Le drapeau de rendu `ballon.enVol` reste vrai pendant
  // l'introduction en mêlée (ballon à 3 cm du sol dans le tunnel) : constat RM4-G03.
  f.BALL_IN_FLIGHT = ball.state === 'AIR';
  f.BALL_AT_RUCK = state.phase === 'RUCK' && ball.state === 'RUCK';
  f.BALL_AVAILABLE = !!(state.phase === 'RUCK' && state.ruck && state.ruck.ballAvailable)
    || (state.phase === 'MAUL' && !!state.maul && state.maul.etat === 'MAUL_USE_IT');
  f.TEAM_POSSESSION = state.possession === team;
  f.OPPONENT_POSSESSION = state.possession !== team && (state.possession === 'A' || state.possession === 'B');
  f.BREAKDOWN_CONTEST_ACTIVE = state.phase === 'RUCK' && !!state.ruck && state.ruck.defendersCommitted > 0 && !state.ruck.ballAvailable;
  const mel = state.phase === 'MELEE' ? state.melee : null;
  f.SCRUM_SET = !!(mel && ETATS_MELEE_EN_PLACE.has(mel.etat));
  f.SCRUM_BALL_IN = !!(mel && ETATS_MELEE_BALLON_ENTRE.has(mel.etat) && mel.balle && mel.balle.etat !== 'MAINS_9');
  f.TRY_SCORED = state.phase === 'ESSAI';
  return f;
}

// Hors-jeu (loi 10/11/16/19, version simplifiée DOCUMENTÉE) : au ruck, au maul
// et en mêlée, on est en jeu derrière la ligne du ballon (selon son sens
// d'attaque) ; après un coup de pied, tant que `horsJeuKick` court on ne l'est pas ;
// ailleurs (jeu ouvert) la notion ne s'applique pas.
function enJeu(state, j, pt) {
  if (j.horsJeuKick > 0) return false;
  if (pt) return (j.x - pt.x) * j.sensAttaque <= TOLERANCE_LIGNE;
  return true;
}

function faitsPersonnels(state, agent, options) {
  const j = joueur(state, agent.team, agent.numero);
  if (!j) throw new RangeError(`agent introuvable : ${agent.team}${agent.numero}`);
  const pt = pointRegroupement(state);
  const f = {};
  f.SELF_GROUNDED = j.auSol > 0;
  f.SELF_AVAILABLE = !(j.auSol > 0) && !(j.sinBin > 0) && !(j.ruckRecovery > 0);
  f.SELF_ONSIDE = enJeu(state, j, pt);
  const proche = pt ? dist(j, pt) : Infinity;
  // Au ruck, « lié » est l'état que le MOTEUR a constaté (_lieRuck, liaison réelle) ; au maul, la proximité.
  f.SELF_BOUND = !f.SELF_GROUNDED && !!pt && (
    (state.phase === 'RUCK' && !!j._lie)
    || (state.phase === 'MAUL' && proche <= RAYON_LIE)
    || (state.phase === 'MELEE' && j.numero <= 8 && proche <= 12));
  // Mains sur le ballon au sol : l'état que le MOTEUR a constaté (_gratte, grattage légal), jamais une distance.
  f.SELF_CONTESTING = !f.SELF_GROUNDED && state.phase === 'RUCK' && !!j._gratte;
  f.SELF_AT_RUCK = !f.SELF_GROUNDED && !!pt && (state.phase === 'RUCK' || state.phase === 'MAUL')
    && proche <= RAYON_RUCK && enJeu(state, j, pt);
  // Un joueur au sol n'a plus le ballon EN JEU, même si le moteur le désigne encore porteur le temps du plaquage
  // (constat RM4-G17 : sinon « au sol et porteur », exception en plein tick GOAP).
  f.HAS_BALL = !f.SELF_GROUNDED && !!state.ball && state.ball.carrierTeam === j.team && state.ball.carrierNumber === j.numero;
  f.KICK_CHASE_ONSIDE = state.phase === 'COUP_DE_PIED_JEU' && !(j.horsJeuKick > 0) && state.possession === j.team;
  if (options && options.target) f.SELF_AT_TARGET = dist(j, options.target) <= TOLERANCE_CIBLE;
  return f;
}

// Distance d'un point à un segment, et appartenance au segment.
function distSegment(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

// Estimations géométriques de l'agent (couloir de passe vers le n°10 de son équipe).
function faitsPercus(state, agent) {
  const me = joueur(state, agent.team, agent.numero);
  const dix = joueur(state, agent.team, 10);
  const t = state.tempsMatch;
  const out = {};
  if (!me || !dix || me.numero === 10) return out;
  const adversaires = (agent.team === 'A' ? state.equipeB : state.equipeA).filter((j) => !(j.sinBin > 0));
  // Passe légale : jamais vers l'avant (le receveur n'est pas plus avancé que le passeur).
  const enArriere = (dix.x - me.x) * me.sensAttaque <= 0.5;
  const couloirLibre = !adversaires.some((j) => distSegment(j, me, dix) < COULOIR_PASSE);
  out.PASS_LANE_10_OPEN = { value: enArriere && couloirLibre, t };
  const marque = adversaires.some((j) => dist(j, dix) < MARQUAGE);
  out.RECEIVER_OPEN = { value: enArriere && couloirLibre && !marque, t };
  return out;
}

function extractFacts(state, agent, options = {}) {
  if (!state || !state.equipeA || !state.equipeB) throw new TypeError('état de match invalide');
  if (!agent || (agent.team !== 'A' && agent.team !== 'B') || !Number.isInteger(agent.numero)) throw new TypeError('agent invalide');
  const authoritative = faitsAutoritatifs(state, agent.team);
  const self = faitsPersonnels(state, agent, options);
  const perceived = faitsPercus(state, agent);
  const facts = Object.assign({}, authoritative, self);
  for (const [k, v] of Object.entries(perceived)) facts[k] = v.value;
  assertNoConflicts(facts);
  const absent = FACT_NAMES.filter((n) => !(n in facts));
  return deepFreeze({
    schemaVersion: FACT_SCHEMA_VERSION,
    t: state.tempsMatch,
    agent: { team: agent.team, numero: agent.numero },
    authoritative, self, perceived, facts, absent,
  });
}

module.exports = { extractFacts, faitsAutoritatifs, faitsPersonnels, pointRegroupement, FACTS };

  };
  var mode = req('goap-mode.js');
  global.RugbyAI = { configGOAP: mode.configGOAP, creerPiloteGOAP: mode.creerPiloteGOAP };
})(typeof window !== 'undefined' ? window : globalThis);
