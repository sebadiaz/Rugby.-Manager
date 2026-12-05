// BUG-RM-022 — Grattage après plaquage (lois 14 et 15), en vrai moteur GOAP : le plaqueur (ou tout autre défenseur) qui voit un
// ballon EXPOSÉ peut CHOISIR de le gratter ; le moteur seul constate s'il a les mains dessus (debout, relevé, de son côté, ruck
// pas encore formé) puis tranche selon les caractéristiques. Plus aucune liste de numéros établie par le moteur.
// Contrôles : sans soutien, avec soutien rapide, en miroir (A et B), et légalité du geste.
// Usage : node server/test-v4-grattage.js
'use strict';
const assert = require('assert');
const { MatchEngine } = require('../engine/rugby-engine.js');
const { configGOAP } = require('../engine/ai/goap-mode.js');

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); }
}
const tous = (m) => [...m.equipeA, ...m.equipeB];
const sensDe = (t) => (t === 'A' ? 1 : -1);

// Avance un match GOAP jusqu'au début d'un ruck où l'équipe `defense` défend (le plaquage vient d'avoir lieu).
function debutRuck(seed, defense) {
  const m = new MatchEngine(seed, 4800, configGOAP(null));
  let n = 0;
  while (n++ < 40000) {
    const avant = m.phase;
    m.tick(0.1);
    if (m.phase === 'RUCK' && avant !== 'RUCK' && m.possession !== defense && m.timerPhase <= 0.15) return m;
  }
  throw new Error('aucun ruck trouvé');
}
// Scène contrôlée : un seul défenseur (`numero`, grattage `g`) debout à 0,7 m du ballon de son côté, juste relevé ; tous les
// autres joueurs debout sont écartés à 25 m derrière leur ligne. `soutien` : un attaquant placé à 0,8 m au-dessus du ballon, de son côté.
function scene(m, numero, g, soutien) {
  const pt = m.ruckPoint, att = m.possession, def = att === 'A' ? 'B' : 'A';
  let d = null, s = null;
  for (const j of tous(m)) {
    if (j === m.porteur || j.auSol > 0) continue;
    j.vitesseCourante = 0; j._lieRuck = null; j._lie = false; j._conteste = null; j._gratte = false; j._plongeon = null;
    if (j.team === def && j.numero === numero) { d = j; continue; }
    if (soutien && !s && j.team === att && j.numero !== 9) { s = j; continue; }
    j.x = Math.max(1, Math.min(99, pt.x - sensDe(j.team) * 25)); j.y = 5 + (j.numero * 4) % 60;
  }
  d.x = pt.x - sensDe(def) * 0.7; d.y = pt.y; d.solVisuel = 0; d.sinBin = 0; d.horsJeuKick = 0; d.ruckRecovery = 0; d.car.grattage = g;
  if (s) { s.x = pt.x - sensDe(att) * 0.8; s.y = pt.y + 0.3; s.ruckRecovery = 0; }
  return { d, s, pt };
}
// Joue jusqu'à la fin du ruck ; relève si le défenseur a eu les mains sur le ballon, et comment le ruck s'est terminé.
function jouer(m, d) {
  const pt = m.ruckPoint, possAvant = m.possession;
  let gratte = false, tGratte = null, n = 0, fin = null;
  const vu = new Set(m.events.map((e) => e.id));
  while (m.phase === 'RUCK' && m.ruckPoint === pt && n++ < 200) {
    m.tick(0.1);
    if (d._gratte && !gratte) { gratte = true; tGratte = m.timerPhase; }
  }
  for (const e of m.events) if (!vu.has(e.id) && ['TURNOVER', 'PENALITE_RUCK_ISOLE', 'PENALITE_RUCK', 'MELEE_RUCK_INJOUABLE', 'RUCK_SORTIE_9', 'RUCK_SORTIE'].includes(e.type)) { fin = fin || e.type; }
  return { gratte, tGratte, fin, possApres: m.possession, possAvant };
}

test('sans soutien : un bon gratteur seul au-dessus d\'un ballon exposé choisit de le gratter, en A comme en B (miroir)', () => {
  for (const def of ['A', 'B']) {
    let gratte = 0, essais = 0;
    for (const seed of [1, 2, 3, 4]) {
      const m = debutRuck(seed, def);
      const { d } = scene(m, 13, 85, false);
      const r = jouer(m, d);
      essais++; if (r.gratte) gratte++;
    }
    assert.ok(gratte >= 3, `défense ${def} : ${gratte}/${essais} grattages`);
  }
});

test('le numéro ne décide rien : le même geste existe pour un pilier, un centre, un ailier (mêmes caractéristiques)', () => {
  for (const numero of [1, 12, 14]) {
    const m = debutRuck(2, 'B');
    const { d } = scene(m, numero, 85, false);
    assert.ok(jouer(m, d).gratte, `n°${numero} ne gratte pas`);
  }
});

test('le moteur tranche (pas l\'agent) : l\'issue varie, jamais écrite d\'avance, et la récupération va au gratteur', () => {
  const fins = {};
  for (const def of ['A', 'B']) for (const seed of [1, 2, 3, 4, 5, 6]) {
    const m = debutRuck(seed, def);
    const { d } = scene(m, 7, 85, false);
    const r = jouer(m, d);
    if (!r.gratte) continue;
    fins[r.fin] = (fins[r.fin] || 0) + 1;
    if (r.fin === 'TURNOVER') assert.strictEqual(r.possApres, d.team, 'le ballon gratté revient à l\'équipe du gratteur');
  }
  assert.ok(Object.keys(fins).length >= 2, 'issues : ' + JSON.stringify(fins));
});

test('avec soutien rapide : un attaquant LIÉ au-dessus du ballon (ruck formé) interdit ensuite les mains (loi 15)', () => {
  for (const def of ['A', 'B']) {
    const m = debutRuck(3, def);
    const { d, s } = scene(m, 7, 85, true);
    assert.ok(m._lierAuRuck(s), 'le soutien se lie');
    d.x = m.ruckPoint.x - sensDe(d.team) * 0.6;
    assert.strictEqual(m._contesterAuRuck(d), false, 'ruck formé : pas de grattage');
    assert.strictEqual(jouer(m, d).gratte, false);
  }
});

test('arrivé AVANT la formation, le gratteur peut continuer ; déblayé, il perd le ballon', () => {
  const m = debutRuck(4, 'A');
  const { d, s, pt } = scene(m, 7, 85, true);
  assert.ok(m._contesterAuRuck(d), 'mains sur le ballon avant la formation');
  assert.ok(m._lierAuRuck(s), 'le soutien se lie ensuite');
  assert.ok(m._contesterAuRuck(d) && m._estContestataire(d), 'il garde le ballon');
  d.x = pt.x - sensDe(d.team) * 2.5;
  assert.strictEqual(m._estContestataire(d), false, 'déblayé à 2,5 m : il ne l\'a plus');
});

test('légalité du geste : refusé au sol, encore couché après son plaquage, du mauvais côté, lié, ou pour l\'équipe en possession', () => {
  const m = debutRuck(5, 'B');
  const { d, pt } = scene(m, 6, 85, false);
  const ok = () => { d._conteste = null; return m._contesterAuRuck(d); };
  d.solVisuel = 0.5; assert.strictEqual(ok(), false, 'pas encore relevé (loi 14)'); d.solVisuel = 0;
  d.auSol = 1; assert.strictEqual(ok(), false, 'au sol'); d.auSol = 0;
  d.x = pt.x + sensDe(d.team) * 0.8; assert.strictEqual(ok(), false, 'mauvais côté'); d.x = pt.x - sensDe(d.team) * 0.7;
  d.x = pt.x - sensDe(d.team) * 2; assert.strictEqual(ok(), false, 'trop loin du ballon'); d.x = pt.x - sensDe(d.team) * 0.7;
  const a = (m.possession === 'A' ? m.equipeA : m.equipeB).find((j) => j !== m.porteur && !(j.auSol > 0));
  a.x = pt.x - sensDe(a.team) * 0.6; a.y = pt.y; a._conteste = null;
  assert.strictEqual(m._contesterAuRuck(a), false, 'équipe en possession');
  assert.ok(ok(), 'debout, relevé, de son côté, au-dessus : accepté');
});

test('LEGACY n\'est pas touché : personne ne gratte par intention', () => {
  const m = new MatchEngine(3, 4800);
  let g = 0;
  while (m.tempsMatch < 300) { m.tick(0.1); for (const j of tous(m)) if (j._gratte || j._conteste) g++; }
  assert.strictEqual(g, 0);
});

console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
