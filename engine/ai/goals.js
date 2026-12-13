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
