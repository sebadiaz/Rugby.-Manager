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
