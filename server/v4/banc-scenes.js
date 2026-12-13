// BANC DE SCÈNES GOAP (mission « tester une décision sans rejouer un match », docs/replays/labo-situations/).
//
// Ce n'est PAS un simulateur : chaque scène pose 30 joueurs, entre dans la phase par la porte légale du moteur
// (server/v4/scenario-harness.js, mode strict, configGOAP()), puis laisse tourner le VRAI pilote GOAP et le VRAI moteur,
// à graine et pas fixés (0,1 s). Aucun match n'est joué avant la scène ; aucune croyance, aucun but, aucun plan n'est
// réinitialisé après le départ.
//
// TROIS NIVEAUX DE PREUVE, jamais mélangés (champ `niveau` de chaque cas) :
//   MOTEUR   — une fonction du moteur est appelée ou une intention est injectée ; on dit ce qui a été injecté.
//              Ce n'est pas un choix d'agent.
//   GOAP     — pilote et moteur réels ; on instrumente SANS modifier le comportement (enveloppes en lecture) : ce que
//              l'agent a perçu au moment de décider, ses buts candidats et leurs priorités, le but retenu, l'action,
//              l'intention, l'acceptation ou le refus par le moteur et l'effet.
//   SEQUENCE — plusieurs actions/phases enchaînées par le moteur, autres agents actifs.
//
// MIROIR : chaque scène se joue dans les deux sens (A attaque, puis B attaque). La scène B est la rotation de 180°
// de la scène A (x -> 100 - x, y -> 70 - y) et chaque joueur y reçoit les MÊMES caractéristiques que son homologue de
// la scène A (copiées depuis un moteur de référence, de même graine sauf fixture explicitement figée) : seul le sens change.
//
// DETTES : un cas marqué `dette` décrit un comportement CONNU COMME MAUVAIS. Il doit être rouge ; s'il devient vert, le
// banc échoue pour qu'on retire le drapeau (la dette a été levée, il faut le dire). On ne verrouille jamais une valeur
// erronée en la déclarant « attendue ».
//
// Usage :
//   node server/v4/banc-scenes.js                 tous les cas
//   node server/v4/banc-scenes.js GRATTAGE-LOIN   un cas (identifiant exact)
//   node server/v4/banc-scenes.js --liste         liste des cas
//   options : --phase MAUL   --graines 3,5,7   --sortie <dossier des traces JSONL>   --trace (écrit aussi les traces des cas verts)
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { MatchEngine } = require('../../engine/rugby-engine.js');
const { createScenarioEngine } = require('./scenario-harness.js');
const { configGOAP } = require('../../engine/ai/goap-mode.js');

const PAS = 0.1;
const GRAINES = [3, 5, 7];
const id = (j) => (j ? j.team + j.numero : '');
const r3 = (x) => (Number.isFinite(x) ? +x.toFixed(3) : null);

// Caractéristiques d'un joueur (tout ce qui n'est pas son état sur le terrain).
const ATTRIBUTS = ['label', 'vitesse', 'plaquage', 'tendance', 'adresse', 'melee', 'touche', 'puissance', 'endurance', 'passe',
  'jeuPied', 'decision', 'discipline', 'horsPoste'];

// ---------------------------------------------------------------------------------------------------------------------
// Construction d'une scène. `spec.joueurs` : { A6: { dx, y }, D7: { dx, y } } en coordonnées de l'ÉQUIPE QUI ATTAQUE
// (A = attaquants, D = défenseurs ; dx > 0 = vers l'en-but adverse, y en mètres depuis la touche « gauche » de
// l'attaque). Les joueurs non listés sont posés loin du point (24 m de part et d'autre, étagés en largeur) : leur
// position est écrite dans la trace. `spec.ballon` : { dx, y } ; `spec.phase` : RUCK ou PORTE.
function construire(spec, attaque, graine) {
  const def = attaque === 'A' ? 'B' : 'A', s = attaque === 'A' ? 1 : -1;
  const X = (dx) => 50 + s * dx, Y = (y) => (attaque === 'A' ? y : 70 - y);
  const joueurs = [];
  for (const [role, eq] of [['A', attaque], ['D', def]]) {
    for (let n = 1; n <= 15; n++) {
      const p = spec.joueurs[role + n] || { dx: role === 'A' ? -24 : 24, y: 5 + 3 * (n - 1), loin: true };
      joueurs.push({ id: eq + n, team: eq, number: n, x: X(p.dx), y: Y(p.y) });
    }
  }
  const b = spec.ballon || { dx: 0, y: 35 };
  const m = createScenarioEngine({ id: spec.id, seed: graine, phase: spec.phase,
    setup: { possession: attaque, players: joueurs, ball: { x: X(b.dx), y: Y(b.y), carrier: attaque + (spec.porteur || 8) } } },
  { strict: true, config: configGOAP(), typeCoupDePied: spec.typeCoupDePied });
  if (m.aiMode !== 'GOAP') throw new Error('le banc exige le mode GOAP');
  // Même profil dans les deux sens. graineProfils sépare, si demandé, le jeu de profils fixe du hasard du match.
  const ref = new MatchEngine(spec.graineProfils ?? graine, 4800, { blessures: false, personnalites: 'NEUTRE' });
  for (let n = 1; n <= 15; n++) {
    for (const [roleRef, eq] of [[ref.equipeA, attaque], [ref.equipeB, def]]) {
      const src = roleRef.find((j) => j.numero === n), dst = (eq === 'A' ? m.equipeA : m.equipeB).find((j) => j.numero === n);
      for (const k of ATTRIBUTS) dst[k] = src[k];
      dst.car = JSON.parse(JSON.stringify(src.car));
      dst.gestes = JSON.parse(JSON.stringify(src.gestes));
    }
  }
  m._pilote = m._fabriquePilote(m);
  const att = (n) => (attaque === 'A' ? m.equipeA : m.equipeB).find((j) => j.numero === n);
  const dfd = (n) => (def === 'A' ? m.equipeA : m.equipeB).find((j) => j.numero === n);
  const agent = (j) => m._pilote.agents.find((g) => g.agent.team === j.team && g.agent.numero === j.numero);
  return { m, attaque, def, s, att, dfd, agent };
}

// Instrumentation EN LECTURE de la décision d'un agent : chaque appel au sélecteur est enregistré (perception résumée,
// candidats, but retenu) ; le résultat rendu à l'agent est celui du sélecteur, inchangé.
function espionnerDecisions(ag, journal, m) {
  const sel = ag.selector, base = sel.select.bind(sel);
  sel.select = (beliefs, playbook) => {
    const r = base(beliefs, playbook);
    const s = r.situation || {};
    journal.push({ t: r3(m.tempsMatch), joueur: ag.id, but: r.goal, raison: r.reason,
      candidats: r.candidates.slice(0, 4).map((c) => c.id + ':' + c.priority),
      percu: { disponible: s.available, onside: s.onside, ruckLu: !!s.ruckLu, gratte: !!s.gratte, distBalle: r3(s.distBalle) } });
    return r;
  };
}

// Instrumentation EN LECTURE d'une méthode du moteur (acceptation/refus).
function espionnerMethode(m, nom, fn) {
  const base = m[nom];
  if (typeof base !== 'function') throw new Error('méthode moteur absente : ' + nom);
  m[nom] = function (...args) { const r = base.apply(this, args); fn(r, ...args); return r; };
}

// Déroule jusqu'au premier événement pertinent (`fin(ctx)` renvoie un libellé) ou jusqu'à l'échéance : dans ce cas le
// résultat est « ÉVÉNEMENT ABSENT », jamais « réussi ».
function derouler(ctx, { echeance, fin, releve }) {
  const { m } = ctx, t0 = m.tempsMatch, trace = [];
  let vu = m.events.length ? m.events[m.events.length - 1].id : 0;
  const lireEvts = () => { const ev = m.events.filter((e) => e.id > vu); if (ev.length) vu = ev[ev.length - 1].id; return ev; };
  trace.push(Object.assign({ t: r3(m.tempsMatch), phase: m.phase, evenements: '' }, releve(ctx)));
  let issue = null;
  while (m.tempsMatch - t0 < echeance - 1e-9) {
    m.tick(PAS);
    const ev = lireEvts();
    trace.push(Object.assign({ t: r3(m.tempsMatch), phase: m.phase, possession: m.possession, evenements: ev.map((e) => e.type).join('|') }, releve(ctx)));
    issue = fin(ctx, ev);
    if (issue) break;
  }
  return { issue: issue || 'ÉVÉNEMENT ABSENT', duree: r3(m.tempsMatch - t0), trace };
}

// ---------------------------------------------------------------------------------------------------------------------
// LOT 1 — PLAQUEUR ET SOUTIEN. Même point, même plaqueur (n°7 défenseur, relevé 0,6 s après le contact, grattage 85),
// même porteur plaqué (n°8 attaquant). Une seule variable : la distance du soutien attaquant n°6.
const GRATTAGE_85 = 85, RELEVAGE = 0.6;
function sceneGrattage(dxSoutien) {
  return { id: 'GRATTAGE', phase: 'RUCK', porteur: 8, ballon: { dx: 0, y: 35 },
    joueurs: { A8: { dx: 0, y: 35 }, A6: { dx: dxSoutien, y: 35.35 }, D7: { dx: 0.7, y: 35 } } };
}
function jouerGrattage(dxSoutien, attaque, graine) {
  const ctx = construire(sceneGrattage(dxSoutien), attaque, graine);
  const { m, att, dfd, agent } = ctx;
  const p = dfd(7), soutien = att(6), pt = m.ruckPoint;
  p.car.grattage = GRATTAGE_85; // profil pertinent, posé AVANT le départ, identique dans les deux sens
  p.solVisuel = RELEVAGE;       // état initial explicite : le plaqueur n'est pas encore relevé (loi 14.5)
  const decisions = [];
  espionnerDecisions(agent(p), decisions, m);
  espionnerDecisions(agent(soutien), decisions, m);
  const o = { demandeMains: null, refusAuSol: 0, refusRuckForme: 0, mains: null, mainsAuSol: false, liaisonSoutien: null,
    formeLoi: null, mainsALaFin: false };
  espionnerMethode(m, '_contesterAuRuck', (r, j) => {
    if (j !== p) return;
    if (o.demandeMains === null) o.demandeMains = r3(m.tempsMatch);
    if (r && o.mains === null) { o.mains = r3(m.tempsMatch); o.mainsAuSol = p.solVisuel > 0; }
    if (!r && p.solVisuel > 0) o.refusAuSol++;
    else if (!r && (attaque === 'A' ? m.equipeA : m.equipeB).some((k) => m._estLieAuRuck(k))) o.refusRuckForme++;
  });
  const releve = () => ({ plaqueur: id(p), p_x: r3(p.x), p_y: r3(p.y), relevage: r3(p.solVisuel), but: agent(p).goal || '',
    action: agent(p).executor.current?.name || '', demande_mains: !!m._intentionsAgents?.get(id(p))?.contester,
    mains: m._estContestataire(p), lie: m._estLieAuRuck(p), soutien: id(soutien), s_x: r3(soutien.x), s_y: r3(soutien.y),
    but_soutien: agent(soutien).goal || '', soutien_lie: m._estLieAuRuck(soutien), ruck_forme_loi: m._ruckFormeLoi() });
  const r = derouler(ctx, {
    // Échéance 8 s : la loi 15.17 laisse 5 s après « use it » ; 8 s couvre la formation, la résolution et ce délai.
    echeance: 8,
    releve,
    fin: (c, ev) => {
      if (o.liaisonSoutien === null && m._estLieAuRuck(soutien)) o.liaisonSoutien = r3(m.tempsMatch);
      if (o.formeLoi === null && m.phase === 'RUCK' && m._ruckFormeLoi()) o.formeLoi = r3(m.tempsMatch);
      if (m.phase === 'RUCK' && m.ruckPoint === pt) { o.mainsALaFin = m._estContestataire(p); return null; }
      return ev.map((e) => e.type).filter((x) => x !== 'MELEE').join('|') || m.phase;
    },
  });
  return Object.assign(r, o, { decisions, attaque, graine, possessionApres: m.possession, equipeDef: ctx.def });
}

// Premier instant où un agent DÉCIDE (le sélecteur l'appelle), pour comparer les deux sens.
const premiereDecision = (res, numeroRole, role) => {
  const eq = role === 'A' ? res.attaque : res.equipeDef;
  const d = res.decisions.find((x) => x.joueur === eq + numeroRole);
  return d ? d.t : null;
};

// ---------------------------------------------------------------------------------------------------------------------
// LOT 1 — CONTRE-RUCK OU GARDE. Même point, mêmes corps au début : l'attaquant A6 (90 kg) lié au-dessus du ballon, le 9 à la
// base, le défenseur D4 (110 kg, le plaqueur) lié, le sujet D5 (112 kg) debout de son côté à 1,6 m. Une seule variable : le
// soutien attaquant A4 (118 kg, 4 m derrière le ballon) est AU SOL (il ne peut pas arriver avant D5) ou COURT vers le
// ballon (7 m/s). Injecté pour isoler la poussée : durée du ruck fixée à 3 s, fautes de ruck coupées (dit dans la trace).
function jouerContreRuck(soutienCourt, attaque, graine, tirageControle) {
  const ctx = construire({ id: 'CONTRE-RUCK', phase: 'RUCK', porteur: 8, ballon: { dx: 0, y: 35 },
    joueurs: { A8: { dx: 0, y: 35 }, A6: { dx: -0.5, y: 35 }, A9: { dx: -1.6, y: 36.5 }, A4: { dx: -4.0, y: 35.3 },
      D4: { dx: 0.5, y: 34.5 }, D5: { dx: 1.6, y: 35.6 } } }, attaque, graine);
  const { m, att, dfd, agent } = ctx;
  const X = att(6), Y = att(4), P = dfd(4), S = dfd(5), pt = m.ruckPoint;
  X.car.masse = 90; Y.car.masse = 118; P.car.masse = 110; S.car.masse = 112;
  P.solVisuel = 0; // le plaqueur est relevé et se lie (mise en place, comme X)
  const lies = [m._lierAuRuck(X), m._lierAuRuck(P)];
  X._lie = true; P._lie = true;
  if (soutienCourt) { Y.vitesseCourante = 7; Y.orientation = Math.atan2(pt.y - Y.y, pt.x - Y.x); } else Y.auSol = 8;
  m.ruckDureeCible = 3; m._tirerFauteRuck = () => null;
  const idS = id(S);
  const tirage = { controle: !!tirageControle, valeur: null, pSans: null };
  if (tirageControle) {
    // TEST MOTEUR À TIRAGE CONTRÔLÉ : le tirage est placé à mi-chemin entre la probabilité de contre-ruck SANS la force de S
    // et AVEC : le ballon ne change de camp que si la poussée de S compte réellement (contrefactuel sur les forces du moteur).
    m._tirageContreRuck = () => {
      const b = m._bilanRuck, fS = (b.forcesContre.find((c) => c.id === idS) || { f: 0 }).f;
      tirage.pSans = Math.max(0, (b.fD - fS - b.fA) / (b.fD - fS + b.fA));
      tirage.valeur = fS ? (tirage.pSans + b.pContre) / 2 : 0.5;
      return tirage.valeur;
    };
  }
  const decisions = [];
  espionnerDecisions(agent(S), decisions, m);
  const o = { intentionLier: null, liaison: null, butALaLiaison: null, actions: new Set() };
  const releve = () => ({ sujet: idS, s_x: r3(S.x), s_y: r3(S.y), but: agent(S).goal || '', action: agent(S).executor.current?.name || '',
    intention_lier: !!m._intentionsAgents?.get(idS)?.lier, lie: m._estLieAuRuck(S), soutien: id(Y), y_x: r3(Y.x), y_y: r3(Y.y),
    y_au_sol: r3(Y.auSol), ruck_forme_loi: m._ruckFormeLoi() });
  const r = derouler(ctx, {
    echeance: 6, // ruck fixé à 3 s ; 6 s laissent la sortie et le premier événement qui suit
    releve,
    fin: (c, ev) => {
      const ag = agent(S);
      if (ag.executor.current) o.actions.add(ag.executor.current.name);
      if (o.intentionLier === null && m._intentionsAgents?.get(idS)?.lier) o.intentionLier = r3(m.tempsMatch);
      if (o.liaison === null && m._estLieAuRuck(S)) { o.liaison = r3(m.tempsMatch); o.butALaLiaison = ag.goal; }
      if (m.phase === 'RUCK' && m.ruckPoint === pt) return null;
      return (m._bilanRuck && m._bilanRuck.issue) || m.phase;
    },
  });
  const b = m._bilanRuck && m._bilanRuck.pt.x === pt.x && m._bilanRuck.pt.y === pt.y ? m._bilanRuck : null;
  return Object.assign(r, o, { actions: [...o.actions], decisions, attaque, graine, equipeDef: ctx.def, misesEnPlace: lies, tirage,
    bilan: b && { issue: b.issue, liesDef: b.liesDef, pContre: r3(b.pContre), fD: r3(b.fD), fA: r3(b.fA), tirage: r3(b.tirageContre),
      contributionS: (b.forcesContre || []).find((c) => c.id === idS) || null },
    butChoisi: (decisions.find((d) => d.percu.ruckLu) || {}).but || null });
}

// ---------------------------------------------------------------------------------------------------------------------
// LOT 1 — SORTIE DU RUCK, A : indisponibilité après la sortie. Ruck réel joué jusqu'à sa sortie (durée fixée à 2 s, fautes
// coupées : injecté). Le garde D12 est à la même distance du ballon (1,4 m, de son côté) dans les deux variantes ; seule change
// son ENGAGEMENT : lié au ruck (mise en place par _lierAuRuck) ou jamais lié. Son intention est REMPLACÉE à chaque tick par
// « rester à sa place » (injecté : il ne décide ni de se lier ni de bouger ; ce n'est pas un test de choix GOAP). On relève
// sa disponibilité au tick de sortie.
function jouerSortieGarde(lie, attaque, graine) {
  const ctx = construire({ id: 'SORTIE-GARDE', phase: 'RUCK', porteur: 8, ballon: { dx: 0, y: 35 },
    joueurs: { A8: { dx: 0, y: 35 }, A6: { dx: -0.5, y: 35 }, A9: { dx: -1.2, y: 35.8 }, D7: { dx: 0.7, y: 34.2 }, D12: { dx: 1.4, y: 35 } } },
  attaque, graine);
  const { m, att, dfd } = ctx;
  const G = dfd(12), pt = m.ruckPoint;
  dfd(7).solVisuel = 0;
  const miseEnPlace = [m._lierAuRuck(att(6))];
  if (lie) miseEnPlace.push(m._lierAuRuck(G));
  m.ruckDureeCible = 2; m._tirerFauteRuck = () => null;
  const avantTick = m._pilote.avantTick.bind(m._pilote);
  const place = { x: G.x, y: G.y };
  m._pilote.avantTick = (e) => { avantTick(e); e.setAgentIntent(G.team, G.numero, { tx: place.x, ty: place.y, vmaxFactor: 0.05 }); };
  const o = { distanceSortie: null, recuperation: null, disponible: null, lieALaSortie: null };
  const r = derouler(ctx, {
    echeance: 5,
    releve: () => ({ garde: id(G), g_x: r3(G.x), g_y: r3(G.y), lie: m._estLieAuRuck(G), recuperation: r3(G.ruckRecovery),
      disponible: m._disponiblePourPlaquer(G) }),
    fin: () => {
      if (m.phase === 'RUCK' && m.ruckPoint === pt) { o.lieALaSortie = m._estLieAuRuck(G); o.distanceSortie = r3(Math.hypot(G.x - pt.x, G.y - pt.y)); return null; }
      o.recuperation = r3(G.ruckRecovery); o.disponible = m._disponiblePourPlaquer(G);
      return (m._bilanRuck && m._bilanRuck.issue) || m.phase;
    },
  });
  return Object.assign(r, o, { miseEnPlace, attaque, graine });
}

// LOT 1 — SORTIE DU RUCK, B : portée du plaquage. Un tick moteur, intention RUN injectée au porteur (test physique, pas
// décision GOAP). Même distance (2,0 m, sous le seuil de 2,6 m du moteur) dans les deux variantes ; seule change la vitesse du
// défenseur : il RECULE derrière un porteur qui s'éloigne (porteur 6 m/s, défenseur 3 m/s dans le même sens : l'écart grandit)
// ou il FERME le duel (défenseur 6 m/s face au porteur).
function jouerPortee(ferme, attaque, graine) {
  const ctx = construire({ id: 'PORTEE', phase: 'PORTE', porteur: 8, ballon: { dx: 0, y: 35 },
    joueurs: { A8: { dx: 0, y: 35 }, D7: { dx: -2.0, y: 35 } } }, attaque, graine);
  const { m, att, dfd, s } = ctx;
  const p = att(8), d = dfd(7);
  const versAvant = s === 1 ? 0 : Math.PI;
  Object.assign(p, { vitesseCourante: 6, orientation: versAvant });
  // Défenseur DERRIÈRE le porteur (dx -2) : il court dans le même sens (écart qui grandit) ou vers lui (duel qui se ferme).
  // Les deux courent dans le même sens ; « ferme » : le porteur ralentit (2 m/s) et le défenseur (6 m/s) le rattrape.
  Object.assign(d, { vitesseCourante: ferme ? 6 : 3, orientation: versAvant });
  if (ferme) p.vitesseCourante = 2;
  m._pilote = { avantTick() {} };
  m.setAgentIntent(p.team, p.numero, { jeu: { action: 'RUN' } });
  let contact = null, distance = null;
  espionnerMethode(m, '_contactPlaquageGOAP', (r, porteur, def, dist) => { if (def === d) { contact = r; distance = r3(dist); } });
  const vitesses = { porteur: p.vitesseCourante, defenseur: d.vitesseCourante }; // posées au départ (le plaquage les annule)
  m.tick(PAS);
  return { contact, distance, vitesses, phase: m.phase, attaque, graine, issue: m.phase, duree: PAS, trace: [] };
}

// LOT 1 — SORTIE DU RUCK, C : fenêtre du relayeur. Ruck réel (plaqué au sol sur le ballon, A6 lié, plaqueur D7 relevé, deux gardes
// D1/D3 de leur côté), durée fixée à 1,5 s et fautes coupées (injecté). Le relayeur R (le 9, le 10 ou le 8) est posé à la base
// (1,2 m derrière, 1,2 m sur le côté ouvert) ; il CHOISIT lui-même de jouer le ballon ou non. Trois entourages :
//   COURT  — un soutien court (A4 à 2,5 m, 3,5 m de côté), le 10 à 7 m ; trois défenseurs à 3 m de la ligne du ballon.
//   LARGE  — couloir extérieur libre : 10/12/13/11 étagés au large, un seul défenseur près du ruck.
//   FERME  — aucune option propre : aucun partenaire près, sept défenseurs alignés à 2 m de part et d'autre.
// Relevé : qui reçoit le ballon, sa première DEMANDE (intention `jeu`) et sa première action ACCEPTÉE par le moteur
// (choisirActionPorteur), et s'il est plaqué avant d'avoir agi (mesure de BUG-RM-023).
const ENTOURAGES = {
  COURT: { A4: { dx: -2.5, y: 38.5 }, A10: { dx: -6, y: 42 }, D12: { dx: 3, y: 40 }, D10: { dx: 3, y: 43 }, D13: { dx: 3, y: 46 } },
  LARGE: { A10: { dx: -5, y: 42 }, A12: { dx: -6, y: 48 }, A13: { dx: -7, y: 54 }, A11: { dx: -8, y: 62 }, D10: { dx: 3, y: 38.5 } },
  FERME: { D10: { dx: 2, y: 38.5 }, D12: { dx: 2, y: 41 }, D13: { dx: 2, y: 43.5 }, D2: { dx: 2, y: 31.5 }, D6: { dx: 2, y: 29 } },
};
// Scènes déplacées vers l'en-but (opts.avance) : les joueurs non posés restent en colonne à 24 m du ruck D'ORIGINE, donc
// SUR la scène avancée (piège constaté le 12 décembre 2026 : l'ailier 11 tombait sur le 10 à 28 et 30 m). On pose donc
// toute la défense : ligne en place, 9 derrière le ruck, ailiers, arrière en fond. Points de départ seulement.
const DEFENSE_22 = { D4: { dx: 2, y: 26 }, D5: { dx: 2, y: 23 }, D8: { dx: 2, y: 46 }, D9: { dx: 5, y: 35 },
  D11: { dx: 4, y: 58 }, D14: { dx: 4, y: 12 }, D15: { dx: 12, y: 35 } };
const APPUI_10 = { A12: { dx: -5, y: 43 }, A13: { dx: -7, y: 49 }, A15: { dx: -9, y: 40 } };
const ACTIONS_AGENT = ['PASS_AGENT', 'CHISTERA_AGENT', 'KICK_AGENT', 'RUN_AGENT'];
function jouerRelais(entourage, numeroRelayeur, attaque, graine, opts = {}) {
  const plaque = numeroRelayeur === 8 ? 7 : 8;
  const joueurs = Object.assign({ ['A' + plaque]: { dx: 0, y: 35 }, A6: { dx: -0.5, y: 35 }, D7: { dx: 0.7, y: 35 },
    D1: { dx: 1.4, y: 36.6 }, D3: { dx: 1.4, y: 33.4 } }, ENTOURAGES[entourage], opts.extra || {});
  joueurs['A' + numeroRelayeur] = { dx: -1.2, y: 36.2 };
  // opts.avance : la scène entière avancée de N m vers l'en-but adverse (les joueurs posés ; les « loin » restent à leur place).
  const av = opts.avance || 0;
  for (const k of Object.keys(joueurs)) joueurs[k] = Object.assign({}, joueurs[k], { dx: joueurs[k].dx + av });
  const ctx = construire({ id: 'RELAIS-' + entourage, phase: 'RUCK', porteur: plaque, ballon: { dx: av, y: 35 }, joueurs }, attaque, graine);
  const { m, att, dfd, agent } = ctx;
  const lireNegociation = opts.observer?.(ctx);
  // opts.contexte : temps de match et score posés AVANT le départ (état du tableau d'affichage, dit dans la trace).
  // Seconde période : la mi-temps est jouée (sinon le moteur sonne la fin de la 1re période dès 40 min, loi 5.7).
  if (opts.contexte) { m.tempsMatch = opts.contexte.t; m.miTempsJouee = opts.contexte.t >= m.dureeMiTemps; m.score = { A: 0, B: 0 }; m.score[attaque] = opts.contexte.ecart > 0 ? opts.contexte.ecart : 0; m.score[ctx.def] = opts.contexte.ecart < 0 ? -opts.contexte.ecart : 0; }
  const R = att(numeroRelayeur), pt = m.ruckPoint;
  dfd(7).solVisuel = 0;
  const miseEnPlace = [m._lierAuRuck(att(6))];
  m.ruckDureeCible = 1.5; m._tirerFauteRuck = () => null;
  if (opts.avantDepart) opts.avantDepart(R, m); // état individuel posé (ex. geste non maîtrisé), dit dans le titre du cas
  if (opts.auSol) R.auSol = 10; // contrôle négatif : relayeur au sol pendant tout le ruck (état posé, dit dans la trace)
  const decisions = [];
  espionnerDecisions(agent(R), decisions, m);
  const o = { relayeur: null, sortie: null, demande: null, acceptee: null, plaqueAvantAction: false, demandes: [] };
  espionnerMethode(m, 'choisirActionPorteur', (res, p) => {
    if (p === R && o.sortie !== null && o.acceptee === null && ACTIONS_AGENT.includes(res)) o.acceptee = { t: r3(m.tempsMatch), action: res };
  });
  const lireDemande = () => {
    const jeu = m._intentionsAgents?.get(id(R))?.jeu;
    return jeu ? jeu.action + (jeu.vers ? '>' + jeu.vers : jeu.type ? ':' + jeu.type : '') : null;
  };
  const r = derouler(ctx, {
    echeance: 7, // ruck 1,5 s (+1,2 s d'attente au plus) ; 4 s après la sortie pour la première action
    releve: () => ({ relayeur: id(R), r_x: r3(R.x), r_y: r3(R.y), au_sol: r3(R.auSol), but: agent(R).goal || '',
      demande: lireDemande() || '', ramasser: !!m._intentionsAgents?.get(id(R))?.ramasser, lie: m._estLieAuRuck(R),
      porteur: id(m.porteur) }),
    fin: (c, ev) => {
      const types = ev.map((e) => e.type);
      if (types.includes('MELEE_RUCK_INJOUABLE')) return 'MELEE_RUCK_INJOUABLE';
      if (o.sortie === null) {
        if (m.phase === 'RUCK' && m.ruckPoint === pt) return null;
        o.sortie = r3(m.tempsMatch); o.relayeur = id(m.porteur);
        if (m.porteur !== R) return 'SORTIE PAR ' + (o.relayeur || 'PERSONNE');
      }
      const d = lireDemande();
      if (d && o.demandes[o.demandes.length - 1] !== d) {
        o.demandes.push(d);
        if (!o.demande) {
          // Comment la première demande a été choisie : par la comparaison des options (projection) ou par une lecture hors comparaison.
          const cd = agent(R).carrierDecision || {};
          o.demande = { t: r3(m.tempsMatch), action: d, projection: !!cd.projection, chistera: !!cd.chistera,
            options: (cd.options || []).slice(0, 4).map((x) => x.action + (x.kick ? ':' + x.kick : x.vers ? '>' + x.vers : '') + '=' + r3(+x.valeur)) };
        }
      }
      if (m.phase === 'RUCK' && m.ruckPoint !== pt) {
        if (m.porteur === R && !o.acceptee) { o.plaqueAvantAction = true; return 'RELAYEUR PLAQUÉ AVANT D\'AGIR'; }
        return 'RUCK SUIVANT';
      }
      if (m.porteur !== R || m.phase !== 'PORTE') return types.filter((x) => x !== 'MELEE').join('|') || (m.porteur ? 'BALLON À ' + id(m.porteur) : m.phase);
      if (m.tempsMatch - o.sortie >= 4 - 1e-9) return o.acceptee ? 'COURSE EN COURS (4 s)' : 'ÉVÉNEMENT ABSENT';
      return null;
    },
  });
  if (r.issue === 'ÉVÉNEMENT ABSENT' && o.sortie === null) r.issue = 'ÉVÉNEMENT ABSENT (pas de sortie)';
  return Object.assign(r, o, { decisions, miseEnPlace, attaque, graine, auSol: !!opts.auSol,
    butsRelayeur: [...new Set(decisions.map((x) => x.but))], ...(lireNegociation ? { negociation: lireNegociation() } : {}) });
}
// Le relayeur posé à la base a reçu le ballon et a AGI (demande acceptée par le moteur) avant d'être plaqué.
const verifierRelais = (r, attendu) => [
  [r.relayeur === r.attaque + attendu, `le ballon sort par ${r.relayeur || 'personne'} (attendu ${r.attaque}${attendu}, volontaire à la base)`],
  [r.acceptee !== null, `aucune action acceptée par le moteur (demandes : ${r.demandes.join(', ') || 'aucune'})`],
  [!r.plaqueAvantAction, `relayeur plaqué avant sa première action (sortie ${r.sortie} s)`],
  [!r.demande || r.acceptee === null || r.demande.action.split(/[>:]/)[0] + '_AGENT' === r.acceptee.action
    || (r.demande.action.startsWith('PASS') && r.acceptee.action === 'CHISTERA_AGENT'),
  `demande ${r.demande && r.demande.action} mais action acceptée ${r.acceptee && r.acceptee.action}`],
];

// ---------------------------------------------------------------------------------------------------------------------
// LOT 2 — PHASES ARRÊTÉES (mêlée, touche). Le RITUEL du moteur (formation, crouch-bind-set ; alignements) n'est pas
// chronométré : il dure ce qu'il dure (45 à 70 s pour une mêlée au moteur ; la loi 19.4 demande 30 s, écart antérieur à ce banc), et son absence est dite « ÉVÉNEMENT ABSENT
// (rituel) ». Le PETIT MOMENT commence à l'introduction (mêlée) ou au lancer (touche) et s'arrête à la première action
// du premier porteur en jeu courant, au premier plaquage ou à la première faute. Placements : POINTS DE DÉPART seulement.
function formationMelee() {
  const J = {};
  for (const [r, s] of [['A', -1], ['D', 1]]) {
    Object.assign(J, { [r + 1]: { dx: s, y: 34 }, [r + 2]: { dx: s, y: 35 }, [r + 3]: { dx: s, y: 36 }, [r + 4]: { dx: 2 * s, y: 34.5 },
      [r + 5]: { dx: 2 * s, y: 35.5 }, [r + 6]: { dx: 2 * s, y: 33 }, [r + 7]: { dx: 2 * s, y: 37 }, [r + 8]: { dx: 3 * s, y: 35 },
      [r + 9]: { dx: s, y: 32 }, [r + 10]: { dx: 7 * s, y: 38 }, [r + 12]: { dx: 8 * s, y: 44 }, [r + 13]: { dx: 9 * s, y: 50 },
      [r + 11]: { dx: 10 * s, y: 58 }, [r + 14]: { dx: 10 * s, y: 15 }, [r + 15]: { dx: 20 * s, y: 35 } });
  }
  return J;
}
function formationTouche() {
  const J = {};
  for (const [r, s] of [['A', -1], ['D', 1]]) {
    J[r + 2] = { dx: s, y: r === 'A' ? 1 : 6 };
    [1, 3, 4, 5, 6, 7, 8].forEach((n, i) => { J[r + n] = { dx: s, y: 6 + 1.5 * i }; });
    Object.assign(J, { [r + 9]: { dx: 3 * s, y: 18 }, [r + 10]: { dx: 10 * s, y: 22 }, [r + 12]: { dx: 11 * s, y: 30 },
      [r + 13]: { dx: 12 * s, y: 38 }, [r + 11]: { dx: 13 * s, y: 48 }, [r + 14]: { dx: 13 * s, y: 56 }, [r + 15]: { dx: 22 * s, y: 35 } });
  }
  return J;
}
// type 'MELEE' | 'TOUCHE'. opts : { avance, contexte {t, ecart}, avantDepart(ctx) }.
function jouerFixe(type, attaque, graine, opts = {}) {
  const av = opts.avance || 0;
  const J = type === 'MELEE' ? formationMelee() : formationTouche();
  // Près de l'en-but adverse, un défenseur posé au-delà reste dans son en-but (x ≤ 99) : point de départ seulement.
  for (const k of Object.keys(J)) J[k] = Object.assign({}, J[k], { dx: Math.min(49, J[k].dx + av) });
  const ctx = construire({ id: type, phase: type, porteur: type === 'MELEE' ? 9 : 2, ballon: { dx: av, y: type === 'MELEE' ? 35 : 0 }, joueurs: J },
    attaque, graine);
  const { m, att, agent } = ctx;
  if (opts.contexte) { m.tempsMatch = opts.contexte.t; m.miTempsJouee = opts.contexte.t >= m.dureeMiTemps; m.score = { A: 0, B: 0 };
    m.score[attaque] = Math.max(0, opts.contexte.ecart); m.score[ctx.def] = Math.max(0, -opts.contexte.ecart); }
  const lireNegociation = opts.observer?.(ctx);
  if (opts.avantDepart) opts.avantDepart(ctx);
  // Ce que les joueurs DISENT (dialogues de mêlée et de touche), lu en sortie de leur esprit, sans rien changer.
  const dits = [];
  for (let n = 1; n <= 15; n++) {
    const ag = agent(att(n));
    for (const nom of ['scrum', 'touche']) {
      const esprit = ag && ag[nom];
      if (!esprit) continue;
      const base = esprit.etape.bind(esprit);
      esprit.etape = (...a) => { const out = base(...a); for (const e of out) dits.push(Object.assign({ t: r3(m.tempsMatch), qui: n }, e)); return out; };
    }
  }
  const o = { entree: null, sortie: null, porteurs: [], premiereAction: null, dits, evenements: [], demandeHuit: null };
  espionnerMethode(m, 'choisirActionPorteur', (res, p) => {
    if (o.sortie && !o.premiereAction && p === m.porteur && ACTIONS_AGENT.includes(res)) o.premiereAction = { t: r3(m.tempsMatch), qui: id(p), action: res };
  });
  // Rituel non chronométré (plafond 120 s, au-delà : rituel absent).
  let vu = m.events.length ? m.events[m.events.length - 1].id : 0;
  const lire = () => { const ev = m.events.filter((e) => e.id > vu); if (ev.length) vu = ev[ev.length - 1].id; return ev; };
  const debut = m.tempsMatch;
  const entree = () => (type === 'MELEE' ? m.melee && m.melee.etat === 'MELEE_INTRODUCTION' : m.events.some((e) => e.id > 0 && e.type === 'TOUCHE_LANCER'));
  while (!entree() && m.tempsMatch - debut < 120 && (m.phase === type)) { m.tick(PAS); for (const e of lire()) o.evenements.push(r3(m.tempsMatch) + ' ' + e.type); }
  if (!entree()) return Object.assign({ issue: 'ÉVÉNEMENT ABSENT (rituel : ' + m.phase + ')', trace: [], attaque, graine }, o);
  o.entree = r3(m.tempsMatch);
  const r = derouler(ctx, {
    echeance: 10,
    releve: () => {
      const ia = m._intentionsAgents?.get(attaque + '8');
      // ce que le 8 DEMANDE au moteur (départ, ou passe avec le receveur qu'il a choisi), tel quel
      if (ia && ia.melee && o.demandeHuit == null) o.demandeHuit = ia.melee === 'PASSE' ? { action: 'PASSE', vers: ia.meleeVers } : ia.melee;
      return { porteur: id(m.porteur), etat: m.melee ? m.melee.etat : '' };
    },
    fin: (c, ev) => {
      for (const e of ev) o.evenements.push(r3(m.tempsMatch) + ' ' + e.type);
      const p = id(m.porteur);
      if (m.phase === 'PORTE' && p && o.porteurs[o.porteurs.length - 1] !== p) o.porteurs.push(p);
      if (!o.sortie && m.phase !== type) o.sortie = { t: r3(m.tempsMatch), porteur: p, phase: m.phase, par: ev.map((e) => e.type).join('|') };
      const types = ev.map((e) => e.type);
      const faute = types.find((x) => /PENALITE|COUP_FRANC|EN_AVANT|MELEE_RUCK_INJOUABLE|REFORMER|TOURNEE/.test(x));
      if (faute) return 'FAUTE ' + faute;
      if (o.sortie && types.some((x) => /PLAQUAGE|^RUCK|MAUL/.test(x))) return 'CONTACT ' + types.join('|');
      if (o.premiereAction) return 'ACTION ' + o.premiereAction.qui + ' ' + o.premiereAction.action;
      return null;
    },
  });
  return Object.assign(r, o, { attaque, graine, ...(lireNegociation ? { negociation: lireNegociation() } : {}) });
}
const dit = (r, type, qui) => r.dits.find((d) => d.type === type && (qui == null || d.qui === qui));

// ---------------------------------------------------------------------------------------------------------------------
// LOT 4 — AUTRES MOMENTS. 2 contre 1 : le 12 porte, le 13 en soutien à l'extérieur (1,5 m derrière, `ecart` m de côté), un
// seul défenseur (13) à 10 m devant, légèrement à l'extérieur du porteur. Le moment s'arrête au contact, à la passe reçue
// ou au bout de 5 s.
function jouerDeuxContreUn(attaque, graine, ecart = 7) {
  const ctx = construire({ id: '2C1', phase: 'PORTE', porteur: 12, ballon: { dx: 0, y: 30 },
    joueurs: { A12: { dx: 0, y: 30 }, A13: { dx: -1.5, y: 30 + ecart }, D13: { dx: 10, y: 33 } } }, attaque, graine);
  const { m, att, dfd } = ctx, P = att(12), S = att(13), D = dfd(13), s = ctx.s;
  const o = { soutien: [], passe: null, contact: null };
  const r = derouler(ctx, {
    echeance: 5,
    releve: () => ({ porteur: id(m.porteur) }),
    fin: (c, ev) => {
      // Soutien vu depuis le porteur : derrière (m, > 0 = en retrait) et écart latéral (m).
      if (m.porteur === P) o.soutien.push({ t: r3(m.tempsMatch), retrait: r3((P.x - S.x) * s), ecart: r3(Math.abs(S.y - P.y)), dDef: r3(Math.hypot(D.x - P.x, D.y - P.y)) });
      const types = ev.map((e) => e.type);
      if (!o.passe && m.porteur === S) o.passe = r3(m.tempsMatch);
      if (types.some((x) => /PLAQUAGE|^RUCK|ESSAI|EN_AVANT/.test(x)) || m.phase === 'RUCK') { o.contact = id(m.porteur); return 'CONTACT ' + id(m.porteur) + ' ' + types.join('|'); }
      if (o.passe) return 'PASSE REÇUE PAR ' + id(S);
      return null;
    },
  });
  return Object.assign(r, o, { attaque, graine });
}
// Pénalité sifflée (porte légale _traiterPenalite) à `d` m de la ligne adverse, à `y` m de la touche ; le capitaine choisit.
function jouerPenalite(d, y, contexte, attaque, graine) {
  const dx = Math.min(49, 50 - d);
  const ctx = construire({ id: 'PEN', phase: 'PORTE', porteur: 9, ballon: { dx, y }, joueurs: { A9: { dx, y } } }, attaque, graine);
  const { m } = ctx;
  m.tempsMatch = contexte.t; m.miTempsJouee = contexte.t >= m.dureeMiTemps; m.score = { A: 0, B: 0 };
  m.score[attaque] = Math.max(0, contexte.ecart); m.score[ctx.def] = Math.max(0, -contexte.ecart);
  let vu = m.events[m.events.length - 1].id, choix = null;
  m._traiterPenalite(attaque, { x: m.porteur.x, y: m.porteur.y });
  for (let i = 0; i < 150 && !choix; i++) {
    m.tick(PAS);
    const e = m.events.find((x) => x.id > vu && x.type === 'PENALITE_CHOIX_CAPITAINE');
    vu = m.events[m.events.length - 1].id;
    if (e) choix = String(e.message).replace(/^.*choisit\s*:\s*/, '');
  }
  return { issue: choix || 'ÉVÉNEMENT ABSENT', choix, attaque, graine, trace: [] };
}

// ---------------------------------------------------------------------------------------------------------------------
// LOT 3 — RÉCEPTION D'UN COUP DE PIED. Le botteur (10) tape depuis le point (porte légale _tenterCoupDePiedJeu) : le moteur
// calcule seul la portée et le vol. Défense : ligne à 10 m, ailiers à 22 m, arrière à 30 m. Le moment s'arrête quand un
// joueur a le ballon et agit, au contact, à la touche, ou au bout de 9 s.
const FORMATION_PIED = { A10: { dx: 0, y: 35 }, A9: { dx: -1, y: 30 }, A12: { dx: -2, y: 42 }, A13: { dx: -3, y: 48 }, A11: { dx: -4, y: 58 },
  A14: { dx: -4, y: 12 }, A15: { dx: -12, y: 35 }, A6: { dx: -1, y: 24 }, A7: { dx: -1, y: 38 }, A8: { dx: -1, y: 27 }, A4: { dx: -2, y: 20 },
  A5: { dx: -2, y: 45 }, A1: { dx: -3, y: 32 }, A2: { dx: -3, y: 36 }, A3: { dx: -3, y: 40 },
  D10: { dx: 10, y: 38 }, D12: { dx: 10, y: 44 }, D13: { dx: 10, y: 50 }, D9: { dx: 11, y: 32 }, D6: { dx: 10, y: 27 }, D7: { dx: 10, y: 22 },
  D8: { dx: 11, y: 35 }, D4: { dx: 10, y: 17 }, D5: { dx: 10, y: 54 }, D1: { dx: 12, y: 30 }, D2: { dx: 12, y: 36 }, D3: { dx: 12, y: 40 },
  D11: { dx: 22, y: 60 }, D14: { dx: 22, y: 10 }, D15: { dx: 30, y: 35 } };
function jouerPied(type, attaque, graine, opts = {}) {
  const ctx = construire({ id: 'PIED-' + type, phase: 'COUP_DE_PIED_JEU', porteur: 10, ballon: { dx: 0, y: 35 },
    joueurs: Object.assign({}, FORMATION_PIED, opts.extra || {}), typeCoupDePied: type }, attaque, graine);
  const { m, dfd, agent } = ctx;
  const defs = []; for (let n = 1; n <= 15; n++) defs.push(dfd(n));
  const o = { chute: { x: r3(m.cibleCoupDePiedX), y: r3(m.cibleCoupDePiedY) }, immobile: null, premier: null, premiereAction: null,
    contesteurs: 0, evenements: [], approche: null }; // immobile : premier contact au sol
  espionnerMethode(m, 'choisirActionPorteur', (res, p) => {
    if (o.premier && !o.premiereAction && p === m.porteur && ACTIONS_AGENT.includes(res)) o.premiereAction = { t: r3(m.tempsMatch), qui: id(p), action: res };
  });
  let prec = null;
  const r = derouler(ctx, {
    echeance: 9,
    releve: () => ({ porteur: id(m.porteur), bx: r3(m.ballonVolX), by: r3(m.ballonVolY), etat: m._etatBallon() }),
    fin: (c, ev) => {
      for (const e of ev) o.evenements.push(r3(m.tempsMatch) + ' ' + e.type);
      // Joueurs de l'équipe qui reçoit engagés vers le ballon (but de duel aérien / ballon libre) : au plus deux attendus.
      o.contesteurs = Math.max(o.contesteurs, defs.filter((j) => agent(j).goal === 'CONTEST_AERIAL_BALL').length);
      // Ballon immobile au sol, personne ne le tient : qui en est le plus proche dans l'équipe qui reçoit, et s'en rapproche-t-il ?
      const b = { x: m.ballonVolX, y: m.ballonVolY };
      // Premier contact du ballon avec le sol (hauteur qui retombe sous 5 cm après avoir été au-dessus) : le ballon est
      // désormais à jouer au sol, là où il est.
      const h = m.ballonVolHauteur || 0;
      const auSol = m.phase === 'COUP_DE_PIED_JEU' && prec && prec.h > 0.05 && h <= 0.05;
      if (auSol && !o.immobile) {
        const proche = defs.filter((j) => j.auSol <= 0).sort((a, z) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(z.x - b.x, z.y - b.y))[0];
        o.immobile = { t: r3(m.tempsMatch), x: r3(b.x), y: r3(b.y), plusProche: id(proche), d0: r3(Math.hypot(proche.x - b.x, proche.y - b.y)), j: proche };
      }
      if (o.immobile && !o.approche && m.tempsMatch - o.immobile.t >= 1 - 1e-9) {
        const j = o.immobile.j; o.approche = { d1: r3(Math.hypot(j.x - o.immobile.x, j.y - o.immobile.y)), but: agent(j).goal };
      }
      prec = { x: b.x, y: b.y, h: m.ballonVolHauteur || 0 };
      if (!o.premier && m.phase === 'PORTE' && m.porteur) o.premier = { t: r3(m.tempsMatch), qui: id(m.porteur) };
      const types = ev.map((e) => e.type);
      if (types.some((x) => /^TOUCHE$|EN_AVANT|MARQUE|ESSAI|EN_BUT|RENVOI/.test(x))) return types.join('|');
      if (o.premier && types.some((x) => /PLAQUAGE|^RUCK/.test(x))) return 'CONTACT ' + types.join('|');
      if (o.premiereAction) return 'ACTION ' + o.premiereAction.qui + ' ' + o.premiereAction.action;
      return null;
    },
  });
  if (o.immobile) delete o.immobile.j;
  return Object.assign(r, o, { attaque, graine });
}

const CAS = [
  { id: 'RELEVE-14-5', niveau: 'MOTEUR', lot: 1,
    titre: 'Règle moteur : pas de mains sur le ballon tant que le plaqueur est au sol ; mains acquises avant la formation conservées',
    injecte: 'appels directs à _contesterAuRuck / _lierAuRuck, solVisuel posé à la main',
    jouer(attaque, graine) {
      const ctx = construire(sceneGrattage(-12), attaque, graine), { m, att, dfd } = ctx;
      const p = dfd(7), soutien = att(6);
      p.solVisuel = RELEVAGE;
      const auSol = m._contesterAuRuck(p);
      p.solVisuel = 0;
      const releve = m._contesterAuRuck(p);
      soutien.x = m.ruckPoint.x - ctx.s * 0.5; soutien.y = m.ruckPoint.y;
      const lie = m._lierAuRuck(soutien);
      return { auSol, releve, lie, garde: m._estContestataire(p), formeLoi: m._ruckFormeLoi() };
    },
    verifier: (r) => [
      [r.auSol === false, 'mains refusées au sol'], [r.releve === true, 'mains acceptées une fois relevé'],
      [r.lie === true, 'le soutien se lie ensuite'], [r.garde === true, 'mains acquises avant la formation conservées (loi 15)'],
      [r.formeLoi === true, 'ruck formé au sens de la loi 15.2'],
    ] },
  { id: 'GRATTAGE-LOIN', niveau: 'GOAP', lot: 1,
    titre: 'Soutien à 12 m : le plaqueur, relevé, choisit de gratter et obtient les mains (jamais au sol)',
    jouer: (attaque, graine) => jouerGrattage(-12, attaque, graine),
    verifier: (r) => [
      [r.mainsAuSol === false, 'aucune main posée avant le relevage'],
      [r.decisions.some((d) => d.joueur === r.equipeDef + 7 && d.but === 'CONTEST_BREAKDOWN'), 'le plaqueur choisit CONTEST_BREAKDOWN'],
      [r.mains !== null && r.mains >= RELEVAGE - 1e-9, `mains obtenues après le relevage (t=${r.mains})`],
    ] },
  { id: 'GRATTAGE-PROCHE', niveau: 'GOAP', lot: 1,
    titre: 'Soutien à 0,8 m : il choisit de se lier avant le relevage du plaqueur, qui n\'obtient jamais les mains',
    jouer: (attaque, graine) => jouerGrattage(-0.8, attaque, graine),
    verifier: (r) => [
      [r.decisions.some((d) => d.joueur === r.attaque + 6 && d.but === 'SECURE_RUCK'), 'le soutien choisit SECURE_RUCK'],
      [r.liaisonSoutien !== null && r.liaisonSoutien < RELEVAGE, `soutien lié avant le relevage (t=${r.liaisonSoutien})`],
      [r.mains === null, 'le plaqueur n\'a jamais les mains'],
      [r.mainsAuSol === false, 'aucune main posée au sol'],
    ] },
  // Rouge avant la correction de l'ordonnanceur (11 décembre 2026) : départs étalés et budget servis dans l'ordre A1..A15,
  // B1..B15 ; le soutien décidait à 0,1 s quand A attaquait et à 0,4 s quand B attaquait (liaison 0,2 s contre 0,5 s).
  { id: 'MIROIR-DECISION', niveau: 'GOAP', lot: 1,
    titre: 'Mêmes scène et caractéristiques dans les deux sens : mêmes instants de décision, même liaison, même issue',
    jouer: (attaque, graine) => jouerGrattage(-0.8, attaque, graine),
    paire: true,
    verifier: (rA, rB) => [
      [premiereDecision(rA, 6, 'A') === premiereDecision(rB, 6, 'A'), `soutien : 1re décision ${premiereDecision(rA, 6, 'A')} s (A attaque) contre ${premiereDecision(rB, 6, 'A')} s (B attaque)`],
      [premiereDecision(rA, 7, 'D') === premiereDecision(rB, 7, 'D'), `plaqueur : 1re décision ${premiereDecision(rA, 7, 'D')} s contre ${premiereDecision(rB, 7, 'D')} s`],
      [rA.liaisonSoutien === rB.liaisonSoutien, `liaison du soutien ${rA.liaisonSoutien} s contre ${rB.liaisonSoutien} s`],
      [rA.issue === rB.issue && rA.duree === rB.duree, `issue ${rA.issue} en ${rA.duree} s contre ${rB.issue} en ${rB.duree} s`],
    ] },
  { id: 'CONTRE-RUCK-POUSSE', niveau: 'GOAP', lot: 1,
    titre: 'Soutien adverse au sol : D5 choisit de se lier, le moteur accepte, sa force entre dans la poussée (tirage normal)',
    jouer: (attaque, graine) => jouerContreRuck(false, attaque, graine, false),
    verifier: (r) => [
      [r.misesEnPlace.every(Boolean), 'mise en place : liaisons de A6 et D4 acceptées'],
      [r.butChoisi === 'COUNTER_RUCK', `but choisi après lecture du ruck : ${r.butChoisi}`],
      [r.actions.includes('BIND_RUCK') && r.intentionLier !== null, 'action BIND_RUCK et intention « lier » transmise'],
      [r.liaison !== null && r.butALaLiaison === 'COUNTER_RUCK', `liaison acceptée par le moteur (t=${r.liaison})`],
      [!!r.bilan && r.bilan.liesDef.includes(r.equipeDef + 5), 'lié au moment de la résolution (bilan moteur de CE ruck)'],
      [!!(r.bilan && r.bilan.contributionS && r.bilan.contributionS.f > 0), 'sa force entre dans la poussée'],
    ] },
  { id: 'CONTRE-RUCK-POUSSE-TIRAGE', niveau: 'MOTEUR', lot: 1, injecte: 'tirage de contre-ruck fixé à mi-chemin entre p(sans S) et p(avec S)',
    titre: 'Test moteur à tirage contrôlé : au même tirage, le ballon change de camp grâce à la poussée de D5, et pas sans elle',
    jouer: (attaque, graine) => jouerContreRuck(false, attaque, graine, true),
    verifier: (r) => [
      [!!r.bilan && r.tirage.pSans !== null, 'le tirage de contre-ruck a eu lieu'],
      [!!r.bilan && r.tirage.pSans < r.bilan.pContre, `sa poussée augmente la probabilité (${r.tirage.pSans} -> ${r.bilan && r.bilan.pContre})`],
      [!!r.bilan && r.bilan.issue === 'CONTRE_RUCK', `effet : ballon gagné en poussant (issue ${r.bilan && r.bilan.issue})`],
      [r.possessionApres !== r.attaque, 'changement de possession'],
    ] },
  { id: 'CONTRE-RUCK-GARDE', niveau: 'GOAP', lot: 1,
    titre: 'Soutien adverse qui arrive : D5 ne se lie pas, ne pèse pas dans la poussée, pas de contre-ruck',
    jouer: (attaque, graine) => jouerContreRuck(true, attaque, graine, false),
    verifier: (r) => [
      [r.butChoisi !== 'COUNTER_RUCK', `but choisi après lecture du ruck : ${r.butChoisi}`],
      [r.liaison === null && r.intentionLier === null, 'aucune intention de liaison, aucune liaison'],
      [!(r.bilan && r.bilan.contributionS), 'aucune contribution à la poussée'],
      [!(r.bilan && r.bilan.issue === 'CONTRE_RUCK'), 'pas de contre-ruck'],
    ] },
  { id: 'SORTIE-GARDE-LIE', niveau: 'MOTEUR', lot: 1, injecte: 'durée de ruck 2 s, fautes coupées, intention du garde effacée',
    titre: 'Sortie du ruck : le garde LIÉ à 1,4 m doit se dégager avant de pouvoir plaquer',
    jouer: (attaque, graine) => jouerSortieGarde(true, attaque, graine),
    verifier: (r) => [
      [r.miseEnPlace.every(Boolean), 'mise en place acceptée'], [r.lieALaSortie === true, 'lié jusqu\'à la sortie'],
      [r.disponible === false && r.recuperation > 0, `indisponible à la sortie (récupération ${r.recuperation} s)`],
    ] },
  { id: 'SORTIE-GARDE-NON-LIE', niveau: 'MOTEUR', lot: 1, injecte: 'durée de ruck 2 s, fautes coupées, intention du garde effacée',
    dette: 'BUG-RM-023 : indisponibilité forfaitaire de 4 s pour tout joueur à moins de 6 m, engagé ou non (_imposerRecuperationRuck)',
    titre: 'Sortie du ruck : le garde JAMAIS lié, à la même distance, reste disponible pour plaquer',
    jouer: (attaque, graine) => jouerSortieGarde(false, attaque, graine),
    verifier: (r) => [
      [r.lieALaSortie === false, 'jamais lié'],
      [r.disponible === true, `disponible à la sortie (récupération ${r.recuperation} s à ${r.distanceSortie} m)`],
    ] },
  { id: 'PORTEE-DUEL-FERME', niveau: 'MOTEUR', lot: 1, injecte: 'vitesses et orientations posées, intention RUN du porteur',
    titre: 'Portée : à 2 m, un défenseur qui ferme le duel atteint le contact',
    jouer: (attaque, graine) => jouerPortee(true, attaque, graine),
    verifier: (r) => [[r.contact === true, `contact à ${r.distance} m (vitesses ${JSON.stringify(r.vitesses)})`]] },
  { id: 'PORTEE-ECART-GRANDIT', niveau: 'MOTEUR', lot: 1, injecte: 'vitesses et orientations posées, intention RUN du porteur',
    dette: 'BUG-RM-023 : contact instantané sous 2,6 m même quand l\'écart grandit (_contactPlaquageGOAP)',
    titre: 'Portée : à la même distance, un défenseur distancé par un porteur plus rapide ne plaque pas',
    jouer: (attaque, graine) => jouerPortee(false, attaque, graine),
    verifier: (r) => [[r.contact === false, `contact ${r.contact} à ${r.distance} m alors que l'écart grandit (${JSON.stringify(r.vitesses)})`]] },
  { id: 'GRATTEUR-TIENT-LE-BALLON', niveau: 'GOAP', lot: 1, dette: 'issue de ruck : ballon « injouable » alors qu\'un gratteur debout le tient (lois 14.7, 14.11)',
    titre: 'Soutien à 12 m : si le gratteur tient encore le ballon à la résolution, le ballon n\'est pas déclaré injouable',
    jouer: (attaque, graine) => jouerGrattage(-12, attaque, graine),
    verifier: (r) => [
      [!(r.mainsALaFin && /MELEE_RUCK_INJOUABLE/.test(r.issue)), `issue « ${r.issue} » avec les mains du gratteur sur le ballon jusqu'à la fin`],
    ] },
  ...['COURT', 'LARGE', 'FERME'].flatMap((e) => [9, 10].map((n) => ({
    id: `RELAIS-${n}-${e}`, niveau: 'GOAP', lot: 1, injecte: 'durée de ruck 1,5 s, fautes coupées',
    titre: `Sortie du ruck, entourage ${e} : le ${n} posé à la base reçoit le ballon et agit avant d'être plaqué`,
    jouer: (attaque, graine) => jouerRelais(e, n, attaque, graine),
    verifier: (r) => verifierRelais(r, n),
  }))),
  { id: 'RELAIS-AU-SOL', niveau: 'MOTEUR', lot: 1, injecte: 'durée de ruck 1,5 s, fautes coupées, relayeur posé au sol (auSol 10 s)',
    titre: 'Contrôle négatif : le 9 au sol à la base ne reçoit pas le ballon (le relevé « relayeur » n\'est pas vert par construction)',
    jouer: (attaque, graine) => jouerRelais('COURT', 9, attaque, graine, { auSol: true }),
    verifier: (r) => [[r.relayeur !== r.attaque + '9', `le ballon sort par ${r.relayeur} alors qu'il est au sol`]] },
  { id: 'RELAIS-8-SEUL', niveau: 'GOAP', lot: 1, injecte: 'durée de ruck 1,5 s, fautes coupées',
    // Dette levée le 11 décembre 2026 : SECURE_RUCK perd son intérêt quand je suis le seul à pouvoir jouer le ballon (goals.js).
    titre: 'Le 8 posé à la base, aucun autre partenaire près : il joue le ballon (pas de mêlée pour ballon injouable)',
    jouer: (attaque, graine) => jouerRelais('FERME', 8, attaque, graine),
    verifier: (r) => [[r.issue !== 'MELEE_RUCK_INJOUABLE', `ballon injouable ; buts du 8 : ${r.butsRelayeur.join(' > ')}`]].concat(verifierRelais(r, 8)) },
  { id: 'RELAIS-8-9-ARRIVE', niveau: 'GOAP', lot: 1, injecte: 'durée de ruck 1,5 s, fautes coupées',
    titre: 'Contrôle de RELAIS-8-SEUL : même scène, un 9 arrive de 8 m ; le 8 garde tout son intérêt pour se lier (la retenue ne vaut que s\'il est seul)',
    jouer(attaque, graine) {
      const prioMax = (res) => Math.max(0, ...res.decisions.flatMap((d) => d.candidats.filter((c) => c.startsWith('SECURE_RUCK:')).map((c) => +c.split(':')[1])));
      const seul = jouerRelais('FERME', 8, attaque, graine);
      const r = jouerRelais('FERME', 8, attaque, graine, { extra: { A9: { dx: -8, y: 35 } } });
      return Object.assign(r, { secureSeul: r3(prioMax(seul)), secureControle: r3(prioMax(r)) });
    },
    verifier: (r) => [[r.secureControle > r.secureSeul, `intérêt max pour SECURE_RUCK du 8 : ${r.secureControle} avec un 9 qui arrive, ${r.secureSeul} seul`]] },
  { id: 'RELAIS-8-9-LOIN', niveau: 'GOAP', lot: 1, injecte: 'durée de ruck 1,5 s, fautes coupées',
    titre: 'Contrôle (réserve d\'arbitrage) : le 9 part de 9 à 35 m ; quel que soit son temps d\'arrivée, le ballon n\'est jamais déclaré injouable',
    jouer(attaque, graine) {
      const issues = [9, 11, 13, 15, 20, 25, 30, 35].map((d) => ({ d, r: jouerRelais('FERME', 8, attaque, graine, { extra: { A9: { dx: -d, y: 35 } } }) }));
      const pire = issues.find((x) => x.r.issue === 'MELEE_RUCK_INJOUABLE') || issues[issues.length - 1];
      return Object.assign(pire.r, { balayage: issues.map((x) => x.d + ' m : ' + x.r.issue) });
    },
    verifier: (r) => [[!r.balayage.some((x) => /MELEE_RUCK_INJOUABLE/.test(x)), `ballon injouable : ${r.balayage.filter((x) => /INJOUABLE/.test(x)).join(', ')}`]] },
  // BUG-RM-024 (réserve d'arbitrage) : après le passage à la cote réelle du drop, le drop a disparu des 10 matchs GOAP.
  // Même scène pour les quatre cas : ruck à ~30 m de la ligne (10 sorti vers x ≈ 70, près des 22), relayeur 10, FERME.
  // Seuls changent le tableau d'affichage (posé avant le départ) ou la maîtrise du geste. Aucun quota, aucun drop forcé :
  // on lit la demande du 10 et ce que le moteur en fait.
  { id: 'DROP-FIN-SERREE', niveau: 'GOAP', lot: 1, injecte: 'ruck 1,5 s, fautes coupées ; 75:00, mené de 1 point (2e période)',
    titre: 'Près des 22 m, mené d\'un point en fin de match : le 10 qui maîtrise le drop le demande et le tente',
    jouer: (attaque, graine) => jouerRelais('FERME', 10, attaque, graine, { avance: 20, extra: DEFENSE_22, contexte: { t: 4500, ecart: -1 } }),
    verifier: (r) => verifierRelais(r, 10).concat([
      [!!r.demande && r.demande.action === 'KICK:DROP', `première demande du 10 : ${r.demande && r.demande.action}`],
      [/DROP_GOAL_(REUSSI|RATE)/.test(r.issue), `issue : ${r.issue} (drop attendu, réussi ou raté selon le moteur)`]]) },
  { id: 'DROP-CONTROLE-ORDINAIRE', niveau: 'GOAP', lot: 1, injecte: 'même scène ; 20:00, 0-0',
    titre: 'Contrôle : même scène à 20:00 et 0-0, les trois points valent moins que la possession : pas de drop',
    jouer: (attaque, graine) => jouerRelais('FERME', 10, attaque, graine, { avance: 20, extra: DEFENSE_22, contexte: { t: 1200, ecart: 0 } }),
    verifier: (r) => [[!r.demandes.includes('KICK:DROP'), `demandes du 10 : ${r.demandes.join(', ')}`]] },
  { id: 'DROP-CONTROLE-MENE-DE-10', niveau: 'GOAP', lot: 1, injecte: 'même scène ; 75:00, mené de 10 points',
    titre: 'Contrôle : mené de 10 à 75:00, trois points ne suffisent pas : pas de drop',
    jouer: (attaque, graine) => jouerRelais('FERME', 10, attaque, graine, { avance: 20, extra: DEFENSE_22, contexte: { t: 4500, ecart: -10 } }),
    verifier: (r) => [[!r.demandes.includes('KICK:DROP'), `demandes du 10 : ${r.demandes.join(', ')}`]] },
  { id: 'DROP-CONTROLE-SANS-GESTE', niveau: 'GOAP', lot: 1, injecte: 'même scène que DROP-FIN-SERREE ; gestes.drop = 0 pour le 10',
    titre: 'Contrôle : même fin serrée, mais le 10 ne maîtrise pas le drop : l\'option n\'existe pas pour lui',
    jouer: (attaque, graine) => jouerRelais('FERME', 10, attaque, graine, { avance: 20, extra: DEFENSE_22, contexte: { t: 4500, ecart: -1 },
      avantDepart: (R) => { R.gestes = Object.assign({}, R.gestes, { drop: 0 }); } }),
    verifier: (r) => [[!r.demandes.includes('KICK:DROP'), `demandes du 10 : ${r.demandes.join(', ')}`],
      [!/DROP_GOAL/.test(r.issue), `issue : ${r.issue}`]] },
  // Le 12 décembre 2026 : le plaqueur pile en face du 10 (même y) était attribué au côté +y du terrain (« || 1 » dans
  // lireChistera). Même scène en miroir : chistera vers le 12 dans un sens, drop dans l'autre. Corrigé (open-play.js).
  { id: 'MIROIR-CHISTERA', niveau: 'GOAP', lot: 1, injecte: 'scène de DROP-FIN-SERREE + 12, 13 et 15 en appui ; les deux sens joués',
    titre: 'Plaqueur pile en face : la même scène jouée dans les deux sens donne la même première demande du 10',
    jouer(attaque, graine) {
      const jouer = (a) => jouerRelais('FERME', 10, a, graine, { avance: 20, extra: Object.assign({}, DEFENSE_22, APPUI_10), contexte: { t: 4500, ecart: -1 } });
      const r = jouer(attaque), miroir = jouer(attaque === 'A' ? 'B' : 'A');
      return Object.assign(r, { demandeMiroir: miroir.demande && miroir.demande.action });
    },
    verifier: (r) => [[!!r.demande && r.demande.action === r.demandeMiroir, `demande ${r.demande && r.demande.action} dans ce sens, ${r.demandeMiroir} dans l'autre`]] },
  { id: 'DROP-AVEC-SOUTIEN', niveau: 'GOAP', lot: 1, injecte: 'scène de MIROIR-CHISTERA',
    dette: 'la « chistera » lue hors projection (open-play.js lirePorteurParProjection) court-circuite la comparaison : passe au 12 à 2,3 m du défenseur, sans contact, sans que le drop ni les autres options soient même évalués',
    titre: 'Fin serrée près des 22 avec trois partenaires : le 10 choisit en COMPARANT ses options (drop, passes, courses), sans lecture qui court-circuite',
    jouer: (attaque, graine) => jouerRelais('FERME', 10, attaque, graine, { avance: 20, extra: Object.assign({}, DEFENSE_22, APPUI_10), contexte: { t: 4500, ecart: -1 } }),
    verifier: (r) => [[!!r.demande && r.demande.projection, `première demande ${r.demande && r.demande.action} choisie ${r.demande && r.demande.chistera ? 'par la lecture chistera, hors comparaison' : 'hors projection'}`]] },
  // ===== LOT 2 — PHASES ARRÊTÉES =====
  { id: 'MELEE-SORTIE-ANNONCE', niveau: 'GOAP', lot: 2, injecte: 'paquets et lignes arrières posés près de la marque ; rituel non chronométré',
    titre: 'Sortie de mêlée : un seul porteur ; si le 8 ramasse, il l\'a ANNONCÉ au 9 avant, et le 9 a cédé',
    jouer: (attaque, graine) => jouerFixe('MELEE', attaque, graine),
    verifier(r) {
      const parHuit = r.sortie && /MELEE_PICK_AND_GO|MELEE_PASSE_HUIT/.test(r.sortie.par);
      const annonce = dit(r, 'SCRUM_8_GOING_SAID', 8), cede = dit(r, 'SCRUM_9_REPLANS', 9);
      return [
        [!!r.sortie && !/^FAUTE|ABSENT/.test(r.issue), `issue : ${r.issue}`],
        [!!r.sortie && !!r.sortie.porteur, `ballon sorti par ${r.sortie && r.sortie.porteur} (${r.sortie && r.sortie.par})`],
        [!parHuit || (annonce && annonce.t <= r.sortie.t), `le 8 ramasse à ${r.sortie && r.sortie.t} s ; annonce : ${annonce ? annonce.t + ' s' : 'aucune'}`],
        [!parHuit || (cede && cede.t <= r.sortie.t), `le 9 n'a pas cédé avant la sortie du 8`],
        [!!r.premiereAction, `aucune action du premier porteur en jeu courant (issue ${r.issue})`],
      ];
    } },
  { id: 'MELEE-MIROIR', niveau: 'GOAP', lot: 2, injecte: 'scène de MELEE-SORTIE-ANNONCE jouée dans les deux sens',
    // Dette levée le 12 décembre 2026 : mêlée pile au milieu, le côté ouvert était départagé en ABSOLU par le moteur
    // (rugby-engine.js, openSign / cote d'introduction) ; la ligne arrière partait vers la même touche dans les deux sens.
    // Départage relatif au sens d'attaque en GOAP (_coteOuvert). Rouge avant (le 10 servait l'aile 11 dans un sens, l'aile 14 dans l'autre), vert après.
    titre: 'Même mêlée dans les deux sens : mêmes porteurs successifs (8, 10, puis le même receveur)',
    jouer(attaque, graine) {
      const r = jouerFixe('MELEE', attaque, graine), miroir = jouerFixe('MELEE', attaque === 'A' ? 'B' : 'A', graine);
      return Object.assign(r, { porteursMiroir: miroir.porteurs });
    },
    verifier: (r) => [[r.porteurs.map((x) => x.slice(1)).join('>') === r.porteursMiroir.map((x) => x.slice(1)).join('>'),
      `porteurs ${r.porteurs.join('>')} dans ce sens, ${r.porteursMiroir.join('>')} dans l'autre`]] },
  { id: 'MELEE-CIBLE-DU-HUIT', niveau: 'GOAP', lot: 2, injecte: 'scène de MELEE-SORTIE-ANNONCE',
    // Dette levée le 13 déc. 2026 : le 8 choisit lui-même son receveur (scrum-call.js huitReceveur : partenaires libres, hors du paquet, à hauteur ou derrière lui, à portée, non marqués) et le demande (`meleeVers`) ; le moteur ne vérifie que la légalité.
    titre: 'Quand le 8 passe à la base de la mêlée, c\'est LUI qui choisit son receveur (sa demande porte une cible)',
    jouer: (attaque, graine) => jouerFixe('MELEE', attaque, graine),
    verifier: (r) => [[!(r.demandeHuit && r.demandeHuit.action === 'PASSE') || r.demandeHuit.vers != null,
      `demande du 8 au moteur : ${JSON.stringify(r.demandeHuit)} (ballon donné à ${r.porteurs[0] || 'personne'})`]] },
  { id: 'MELEE-NEUF-EXCLU', niveau: 'GOAP', lot: 2, injecte: 'scène de MELEE-SORTIE-ANNONCE ; le n°9 exclu (sinBin, posé hors du terrain de jeu)',
    // Dette levée le 13 déc. 2026 : le rôle de demi se lit dans la situation (joueur libre le plus près de la base, scrum-call.js estDemi) et, en GOAP, le moteur n'ordonne plus les remplaçants par numéros : l'arrière libre le plus près de la marque prend la base.
    titre: 'Le 9 exclu : le joueur qui prend la base parle à ses partenaires comme un demi de mêlée (le rôle suit la situation, pas le numéro)',
    jouer: (attaque, graine) => jouerFixe('MELEE', attaque, graine, { avantDepart: (c) => { const n = c.att(9); n.sinBin = 600; n.x = c.attaque === 'A' ? 2 : 98; n.y = 2; } }),
    verifier: (r) => [[r.dits.some((d) => /SCRUM_(ASKED|CALLED)/.test(d.type)), `paroles des attaquants : ${r.dits.map((d) => d.qui + ':' + d.type).join(' ') || 'aucune'} ; ballon sorti par ${r.sortie && r.sortie.porteur}`]] },
  { id: 'MELEE-NEUF-ADVERSE-EXCLU', niveau: 'MOTEUR', lot: 2, injecte: 'scène de MELEE-SORTIE-ANNONCE ; le n°9 DÉFENSEUR exclu (sinBin, posé hors du terrain de jeu)',
    // Loi 19 : le demi défenseur peut se tenir près de la mêlée (sa propre ligne) ; son remplaçant aussi. Rouge avant le 13 déc. 2026 :
    // le remplaçant était sifflé hors-jeu (la ligne des 6,5 m ne vaut que pour les autres arrières).
    titre: 'Le 9 défenseur exclu : son remplaçant au pied de la mêlée n\'est pas sifflé hors-jeu',
    jouer: (attaque, graine) => jouerFixe('MELEE', attaque, graine, { avantDepart: (c) => { const n = c.dfd(9); n.sinBin = 600; n.x = c.def === 'A' ? 2 : 98; n.y = 2; } }),
    verifier: (r) => [[!/^FAUTE/.test(r.issue || ''), `issue : ${r.issue} (ballon sorti par ${r.sortie && r.sortie.porteur})`]] },
  { id: 'TOUCHE-SORTIE', niveau: 'GOAP', lot: 2, injecte: 'alignements et lignes arrières posés ; rituel non chronométré',
    titre: 'Touche : le 9 appelle après l\'avis du 10, les avants entendent l\'appel avant le lancer ; ballon gagné, le premier porteur agit (ou ballon perdu au saut, résultat moteur)',
    jouer: (attaque, graine) => jouerFixe('TOUCHE', attaque, graine),
    verifier(r) {
      const appel = dit(r, 'LINEOUT_CALLED', 9), avis = dit(r, 'LINEOUT_ADVICE_HEARD', 9);
      const entendus = r.dits.filter((d) => d.type === 'LINEOUT_CALL_HEARD' && d.qui <= 8 && d.t <= r.entree).length;
      const perdu = r.sortie && /TURNOVER|PERDU|VOL/.test(r.sortie.par);
      return [
        [!!appel && (!avis || avis.t <= appel.t), `appel du 9 : ${appel ? appel.appel + ' à ' + appel.t + ' s' : 'aucun'}`],
        [entendus >= 5, `${entendus} avants ont entendu l'appel avant le lancer`],
        [!!r.sortie && !/^FAUTE|ABSENT/.test(r.issue), `issue : ${r.issue}`],
        [perdu || !!r.premiereAction, `ballon gagné mais aucune action du premier porteur (${r.issue})`],
      ];
    } },
  { id: 'TOUCHE-MIROIR', niveau: 'GOAP', lot: 2, injecte: 'scène de TOUCHE-SORTIE jouée dans les deux sens',
    titre: 'Même touche dans les deux sens : même issue, mêmes porteurs',
    jouer(attaque, graine) {
      const r = jouerFixe('TOUCHE', attaque, graine), miroir = jouerFixe('TOUCHE', attaque === 'A' ? 'B' : 'A', graine);
      const sansEquipe = (x) => x.replace(/\b[AB](\d+)\b/g, (t, n) => (t[0] === attaque ? 'N' : 'M') + n);
      const sansEquipeM = (x) => x.replace(/\b[AB](\d+)\b/g, (t, n) => (t[0] === miroir.attaque ? 'N' : 'M') + n);
      return Object.assign(r, { cle: sansEquipe(r.issue + ' ' + r.porteurs.join('>')), cleMiroir: sansEquipeM(miroir.issue + ' ' + miroir.porteurs.join('>')) });
    },
    verifier: (r) => [[r.cle === r.cleMiroir, `${r.cle} dans ce sens, ${r.cleMiroir} dans l'autre`]] },
  { id: 'TOUCHE-MAUL-PRES-LIGNE', niveau: 'GOAP', lot: 2, injecte: 'scène de TOUCHE-SORTIE avancée de 40 m (touche à 10 m de la ligne adverse)',
    titre: 'Touche à 10 m de la ligne : le 9 choisit d\'appeler le maul ; ballon capté, le maul naît de la demande du sauteur (ou ballon perdu au saut)',
    jouer: (attaque, graine) => jouerFixe('TOUCHE', attaque, graine, { avance: 40 }),
    verifier(r) {
      const appel = dit(r, 'LINEOUT_CALLED', 9);
      const gagne = r.evenements.some((e) => /TOUCHE_BALLON_GAGNE/.test(e));
      return [[!!appel && appel.appel === 'LINEOUT_MAUL', `appel du 9 : ${appel && appel.appel}`],
        [!gagne || r.evenements.some((e) => / MAUL$/.test(e)), `ballon gagné sans maul : ${r.evenements.slice(-4).join(', ')}`]];
    } },
  { id: 'COMBINAISON-GOAP', niveau: 'MOTEUR', lot: 2, injecte: 'appel direct à _lancerCombinaison, tirage forcé (rng = 0) ; contrôle LEGACY au même tirage',
    titre: 'GOAP : aucune combinaison tirée au sort n\'est imposée aux joueurs après mêlée, touche ou maul (LEGACY, lui, en arme une)',
    jouer(attaque, graine) {
      const essai = (mode) => {
        const m = mode === 'GOAP' ? construire({ id: 'COMBO', phase: 'PORTE', porteur: 9, ballon: { dx: 0, y: 35 }, joueurs: { A9: { dx: 0, y: 35 } } }, attaque, graine).m
          : new MatchEngine(graine, 4800, { blessures: false, personnalites: 'NEUTRE' });
        const eq = (attaque === 'A' ? m.equipeA : m.equipeB);
        m.possession = attaque; m.porteur = eq.find((j) => j.numero === 9); m.phase = 'PORTE';
        const armes = [];
        for (const type of ['melee', 'touche', 'maul']) { m.combinaison = null; m.rng = () => 0; m._lancerCombinaison(type); if (m.combinaison) armes.push(type); }
        return armes;
      };
      return { goap: essai('GOAP'), legacy: essai('LEGACY') };
    },
    verifier: (r) => [[r.goap.length === 0, `GOAP : combinaison armée sur ${r.goap.join(', ')}`],
      [r.legacy.length > 0, 'contrôle LEGACY : aucune combinaison armée au tirage forcé (le test ne prouverait rien)']] },
  // ===== LOT 3 — RÉCEPTION D'UN COUP DE PIED =====
  { id: 'RECEPTION-BALLON-ARRETE', niveau: 'GOAP', lot: 3, injecte: 'coup de pied d\'occupation du 10 (vol calculé par le moteur), défense posée',
    titre: 'Coup de pied retombé au sol : le receveur le plus proche à l\'instant de la chute va au ballon (il ne s\'en éloigne pas pour « couvrir le fond » derrière lui)',
    jouer: (attaque, graine) => jouerPied('OCCUPATION', attaque, graine),
    verifier: (r) => [
      [!!r.immobile, `le ballon n'a jamais touché le sol (issue ${r.issue})`],
      [!r.immobile || !r.approche || r.approche.d1 < r.immobile.d0, r.immobile && r.approche
        ? `${r.immobile.plusProche} à ${r.immobile.d0} m du ballon à sa chute (${r.immobile.t} s), ${r.approche.d1} m une seconde plus tard (but : ${r.approche.but}) ; ballon ramassé par ${r.premier && r.premier.qui}`
        : 'pas de mesure à 1 s'],
    ] },
  { id: 'RECEPTION-CHANDELLE', niveau: 'GOAP', lot: 3, injecte: 'chandelle du 10 (vol calculé par le moteur), défense posée',
    titre: 'Chandelle : sous le ballon, au plus deux receveurs y vont (le premier et sa doublure), au moins un le dispute',
    jouer: (attaque, graine) => jouerPied('CHANDELLE', attaque, graine),
    verifier: (r) => [[r.contesteurs >= 1 && r.contesteurs <= 2, `${r.contesteurs} receveur(s) sous le ballon en même temps (issue ${r.issue})`]] },
  { id: 'RECEPTION-MIROIR', niveau: 'GOAP', lot: 3, injecte: 'coups de pied d\'occupation et chandelle joués dans les deux sens',
    // Dette levée le 12 décembre 2026 : l'écart tiré au sort du coup de pied s'appliquait en y ABSOLU (rugby-engine.js,
    // ciblage du coup de pied) ; la même chandelle partait à droite du botteur dans un sens, à sa gauche dans l'autre.
    // Repère du botteur en GOAP. Rouge avant (graine 5 : le 10 au ballon dans un sens, le 9 dans l'autre), vert après.
    titre: 'Même coup de pied dans les deux sens : même premier joueur au ballon, même issue',
    jouer(attaque, graine) {
      const cle = (r) => (r.premier ? (r.premier.qui[0] === r.attaque ? 'ATT' : 'DEF') + r.premier.qui.slice(1) : '-') + ' ' + r.issue.replace(/\b[AB](\d+)\b/g, '#$1');
      const res = ['OCCUPATION', 'CHANDELLE'].map((t) => [t, cle(jouerPied(t, attaque, graine)), cle(jouerPied(t, attaque === 'A' ? 'B' : 'A', graine))]);
      return { issue: res.map((x) => x.join(':')).join(' ; '), res };
    },
    verifier: (r) => r.res.map(([t, a, b]) => [a === b, `${t} : ${a} dans ce sens, ${b} dans l'autre`]) },
  // ===== LOT 4 — AUTRES MOMENTS =====
  { id: 'DEUX-CONTRE-UN-SOUTIEN', niveau: 'GOAP', lot: 4, injecte: '12 porteur, 13 en soutien à 7 m à l\'extérieur, un seul défenseur à 10 m',
    // 13 déc. 2026 : le soutien ne vise plus sa place de poste. Contact imminent, il note chaque point qu'il atteint avec la lecture
    // de passe du PORTEUR (projection.js, evaluerPasse) et prend le meilleur ; la course à hauteur (ATTACK_GAP) vise là où le porteur
    // SERA. Reste rouge parce que la CAUSE est dans la projection du porteur : la passe y vaut toujours moins que sa course (8,9 contre
    // 11,4 au départ, 5 contre 7,6 au contact) — après la passe, le défenseur unique poursuit le receveur ; après la course, il
    // poursuit le porteur : aucun engagement du défenseur n'est modélisé, le 2 contre 1 n'est donc jamais vu comme un surnombre.
    dette: 'le porteur ne passe jamais : sa projection valorise toujours sa course (11,4) au-dessus de la passe (8,9), le défenseur unique n\'étant pas modélisé comme engagé sur l\'un ou sur l\'autre',
    titre: '2 contre 1 : jusqu\'au contact, le soutien reste à portée de passe (moins de 9 m de côté) et en retrait recevable (0 à 4 m derrière)',
    jouer: (attaque, graine) => jouerDeuxContreUn(attaque, graine),
    verifier(r) {
      const dernier = r.soutien[r.soutien.length - 1] || {};
      return [[r.soutien.every((x) => x.ecart <= 9 && x.retrait >= 0 && x.retrait <= 4),
        `soutien au dernier instant : ${dernier.retrait} m derrière, ${dernier.ecart} m de côté (défenseur à ${dernier.dDef} m) ; issue ${r.issue}`]];
    } },
  { id: 'PENALITE-SELON-LE-SCORE', niveau: 'GOAP', lot: 4, injecte: 'pénalité sifflée à 22 m face aux poteaux ; tableau posé avant le sifflet',
    titre: 'Pénalité à 22 m face aux poteaux : à égalité le capitaine prend les points ; mené de 6 en fin de match, il joue la touche',
    jouer(attaque, graine) {
      const egal = jouerPenalite(22, 35, { t: 1200, ecart: 0 }, attaque, graine), mene = jouerPenalite(22, 35, { t: 4500, ecart: -6 }, attaque, graine);
      return { issue: egal.choix + ' / ' + mene.choix, egal: egal.choix, mene: mene.choix };
    },
    verifier: (r) => [[r.egal === 'les poteaux', `à égalité (20:00) : ${r.egal}`], [r.mene && r.mene !== 'les poteaux', `mené de 6 (75:00) : ${r.mene}`]] },
  { id: 'PENALITE-MIROIR', niveau: 'GOAP', lot: 4, injecte: 'pénalité à 45 m, à 20 m de la touche, 20:00, 0-0, jouée dans les deux sens',
    // Dette du « bruit » levée le 12 décembre 2026 : penalty-choice.js tirait un pseudo-bruit du NUMÉRO du capitaine et des
    // coordonnées ABSOLUES de la marque (jeu rapide dans un sens, touche dans l'autre). Remplacé par la prise de risque du
    // capitaine (personnalité), sans numéro ni repère absolu. Restent les valeurs forfaitaires (touche = 35 % d'essai à 5 m,
    // réussite du tir sans l'adresse du buteur, fin de match à 4800 × 0,75), consignées dans bugs.md (BUG-RM-027).
    titre: 'Même pénalité dans les deux sens : même choix du capitaine',
    jouer(attaque, graine) {
      const a = jouerPenalite(45, 20, { t: 1200, ecart: 0 }, attaque, graine), b = jouerPenalite(45, 20, { t: 1200, ecart: 0 }, attaque === 'A' ? 'B' : 'A', graine);
      return { issue: a.choix + ' / ' + b.choix, a: a.choix, b: b.choix };
    },
    verifier: (r) => [[r.a === r.b, `${r.a} dans ce sens, ${r.b} dans l'autre`]] },
];

CAS.push(...require('./scenes-phases.js')({ construire, espionnerMethode }));
CAS.push(...require('./scenes-jeu-courant.js')({ construire }));
CAS.push(...require('./scenes-territoire.js')({ construire }));
CAS.push(...require('./scenes-reprises.js')({ construire }));
const tactiques = require('./scenes-tactiques.js')({ construire });
require('./scenes-mouvements.js')(tactiques);
require('./scenes-up-under.js')(tactiques);
CAS.push(...tactiques.cas);
CAS.push(...require('./scenes-conquete.js')({ construire, formationMelee, formationTouche }));

CAS.push(...require('./scenes-negociation.js')({ jouerFixe, jouerRelais, jouerPorteur: tactiques.jouerPorteur }));
CAS.push(...require('./scenes-profils.js')({ construire, formationTouche, jouerPorteur: tactiques.jouerPorteur }));
CAS.push(...require('./scenes-adaptation.js')({ construire, formationMelee, formationTouche, instruments: tactiques.instruments }));

// ---------------------------------------------------------------------------------------------------------------------
function executer(cas, graines, opts) {
  const lignes = [], traces = [];
  let ok = true, valide = true;
  for (const graine of graines) {
    const parSens = {};
    for (const attaque of ['A', 'B']) {
      const r = cas.jouer(attaque, graine);
      parSens[attaque] = r;
      if (cas.paire) continue;
      const controles = cas.prerequis ? cas.prerequis(r) : [];
      const absents = controles.filter(([v]) => !v).map(([, msg]) => 'PRÉCONDITION : ' + msg);
      if (absents.length) valide = false;
      const echecs = absents.concat(cas.verifier(r).filter(([v]) => !v).map(([, msg]) => msg));
      lignes.push({ cas: cas.id, graine, attaque, ok: !echecs.length, echecs, issue: r.issue, duree: r.duree });
      if (echecs.length || opts.trace) traces.push({ cas: cas.id, graine, attaque, echecs, resultat: Object.assign({}, r, { trace: undefined }), trace: r.trace });
      if (echecs.length) ok = false;
    }
    if (cas.paire) {
      const echecs = cas.verifier(parSens.A, parSens.B).filter(([v]) => !v).map(([, msg]) => msg);
      lignes.push({ cas: cas.id, graine, attaque: 'A/B', ok: !echecs.length, echecs });
      if (echecs.length || opts.trace) for (const a of ['A', 'B']) traces.push({ cas: cas.id, graine, attaque: a, echecs, resultat: Object.assign({}, parSens[a], { trace: undefined }), trace: parSens[a].trace });
      if (echecs.length) ok = false;
    }
  }
  return { ok, valide, lignes, traces };
}

function ecrireTraces(dossier, cas, traces) {
  if (!traces.length) return null;
  fs.mkdirSync(dossier, { recursive: true });
  const horo = new Date().toISOString().replace(/[:.]/g, '-');
  const f = path.join(dossier, `${cas.id}-${horo}.jsonl`);
  const out = [];
  for (const t of traces) {
    out.push(JSON.stringify({ type: 'cas', cas: t.cas, niveau: cas.niveau, injecte: cas.injecte, graine: t.graine, attaque: t.attaque, echecs: t.echecs, resultat: t.resultat }));
    for (const l of t.trace || []) out.push(JSON.stringify(Object.assign({ type: 'tick', cas: t.cas, graine: t.graine, attaque: t.attaque }, l)));
  }
  fs.writeFileSync(f, out.join('\n') + '\n');
  return f;
}

// Joue des cas et rend { vert, lignes } ; un cas `dette` est conforme quand il est ROUGE.
function lancer(ids, opts = {}) {
  const graines = opts.graines || GRAINES;
  const choisis = ids && ids.length ? ids.map((i) => { const c = CAS.find((x) => x.id === i); if (!c) throw new Error('cas inconnu : ' + i); return c; }) : CAS;
  const sortie = opts.sortie || path.join(os.tmpdir(), 'rugby-banc-scenes');
  const bilan = [];
  for (const cas of choisis) {
    const t0 = process.hrtime.bigint();
    const r = executer(cas, graines, opts);
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    const fichier = ecrireTraces(sortie, cas, r.traces);
    const conforme = r.valide && (cas.dette ? !r.ok : r.ok);
    bilan.push({ cas, r, ms, fichier, conforme });
  }
  return bilan;
}

module.exports = { CAS, construire, derouler, espionnerDecisions, espionnerMethode, lancer, jouerGrattage, jouerRelais, jouerFixe, GRAINES };

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--liste')) { for (const c of CAS) console.log(`${c.id.padEnd(26)} ${c.niveau.padEnd(8)} lot ${c.lot}${c.dette ? ' [DETTE]' : ''}  ${c.titre}`); process.exit(0); }
  let ids = [], opts = { trace: false }, phase;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--trace') opts.trace = true;
    else if (['--phase', '--sortie', '--graines'].includes(arg)) {
      const v = args[++i];
      if (!v || v.startsWith('--')) throw new Error('valeur manquante pour ' + arg);
      if (arg === '--sortie') opts.sortie = v;
      else if (arg === '--phase') phase = v.toUpperCase();
      else {
        opts.graines = v.split(',').map(Number);
        if (!opts.graines.every((n) => Number.isSafeInteger(n) && n > 0)) throw new Error('graines invalides : ' + v);
      }
    } else if (arg.startsWith('-')) throw new Error('option inconnue : ' + arg);
    else ids.push(arg);
  }
  if (phase) {
    if (ids.length) throw new Error('choisir des identifiants OU --phase');
    ids = CAS.filter((c) => c.id.startsWith(phase + '-')).map((c) => c.id);
    if (!ids.length) throw new Error('phase inconnue : ' + phase);
  }
  const bilan = lancer(ids, opts);
  let toutConforme = true;
  for (const { cas, r, ms, fichier, conforme } of bilan) {
    const etat = !r.valide ? 'PRÉCONDITION ABSENTE' : cas.dette ? (conforme ? 'ROUGE ATTENDU (dette)' : 'DETTE LEVÉE : retirer le drapeau') : (conforme ? 'OK' : 'ÉCHEC');
    console.log(`${etat.padEnd(22)} ${cas.id} [${cas.niveau}] ${(ms / 1000).toFixed(1)} s — ${cas.titre}`);
    if (cas.dette) console.log(`    dette : ${cas.dette}`);
    for (const l of r.lignes) if (!l.ok) console.log(`    graine ${l.graine} ${l.attaque} : ${l.echecs.join(' ; ')}${l.issue ? ' (issue ' + l.issue + ')' : ''}`);
    if (fichier) console.log(`    trace : ${fichier}`);
    if (!conforme) toutConforme = false;
  }
  process.exitCode = toutConforme ? 0 : 1;
}
