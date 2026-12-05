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
