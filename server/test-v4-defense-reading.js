// Lecture INDIVIDUELLE d'une course croisée adverse par un défenseur (READ_CROSS). Aucune consigne d'équipe.
'use strict';
const assert = require('assert');
const { lireAttaqueAdverse, individualPlacement, candidatsDefense } = require('../engine/ai/individual-placement.js');
const { deriveSituation } = require('../engine/ai/goals.js');
let nb = 0, ko = 0;
function test(n, f) { nb++; try { f(); console.log('OK   ' + n); } catch (e) { ko++; console.error('FAIL ' + n + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); } }

// Défenseur de A (A attaque vers x = 100, donc défend la ligne x = 0) ; B porte le ballon vers x = 0.
function croyances(numero, moi, porteur, { mates = {}, opps = {} } = {}) {
  const fiche = ([n, x, y, vx = 0, vy = 0]) => ({ numero: n, lastSeen: { x, y }, age: 0.1, confidence: 1, vx, vy, available: true, threat: 0.5 });
  return {
    t: 700, agent: { team: 'A', numero }, phase: 'PORTE', possession: 'B', score: { A: 0, B: 0 }, heard: [],
    self: { x: moi.x, y: moi.y, sensAttaque: 1, vitesse: 70, available: true, grounded: false },
    ball: { lastSeen: { x: porteur[1], y: porteur[2] }, age: 0.1, state: 'HELD', owner: 'B12' },
    teammates: Object.fromEntries(Object.entries(mates).map(([id, v]) => [id, fiche(v)])),
    opponents: Object.fromEntries(Object.entries(Object.assign({ B12: porteur }, opps)).map(([id, v]) => [id, fiche(v)])), ruck: null,
  };
}
const lire = (b) => { const s = deriveSituation(b); return lireAttaqueAdverse(b, s, b.self, s.ball.lastSeen, b.opponents[s.ball.owner], s.sens); };

test('pas de « prise de l\'homme en plus » : un surnombre vu à l\'extérieur ne vide pas la ligne (retiré après mesure)', () => {
  const b = croyances(13, { x: 40, y: 38 }, [12, 46, 30], {
    mates: { A14: [14, 40, 52] }, opps: { B13: [13, 47, 42], B15: [15, 48, 48], B14: [14, 48, 58] } });
  assert.ok(!lire(b).some((x) => x.id === 'MARK_EXTRA_MAN'));
});

test('READ_CROSS : un attaquant repique à contre-sens juste derrière un porteur qui dérive -> je coupe sa course', () => {
  // Le porteur dérive vers +y (vy=4) ; B13 arrive derrière lui en courant vers -y (vy=-4), dans mon couloir.
  const b = croyances(12, { x: 40, y: 28 }, [12, 46, 30, -1, 4], { opps: { B13: [13, 48, 33, -1, -4] } });
  const c = lire(b).find((x) => x.id === 'READ_CROSS');
  assert.ok(c, 'croisée lue');
  assert.ok(c.target.y < 33, 'je vise sa course future, pas sa position : ' + c.target.y);
  // Sans dérive du porteur, rien à lire.
  const b2 = croyances(12, { x: 40, y: 28 }, [12, 46, 30, -1, 0], { opps: { B13: [13, 48, 33, -1, -4] } });
  assert.ok(!lire(b2).some((x) => x.id === 'READ_CROSS'));
});

test('la croisée lue reste un candidat : le défenseur la compare à ses autres placements', () => {
  const b = croyances(12, { x: 40, y: 28 }, [12, 46, 30, -1, 4], { opps: { B13: [13, 48, 33, -1, -4] } });
  const p = individualPlacement(b, 'DEFEND', {}, { vitesseMs: 7 }, true);
  assert.ok(p.candidates.some((c) => c.id === 'READ_CROSS'));
  assert.ok(p.candidates.length >= 3);
});

// G80 — DÉFENSE GLISSÉE choisie par le défenseur (candidat DRIFT_OUT de candidatsDefense).
const glisse = (b) => candidatsDefense(b, deriveSituation(b), {}, true).find((c) => c.id === 'DRIFT_OUT');
// Porteur B10 en (46, 20), je suis A13 en (40, 36) ; à mon extérieur (+y), trois attaquants pour un défenseur (A14).
const scene = (mates, opps, moi = { x: 40, y: 36 }) => croyances(13, moi, [10, 46, 20], { mates, opps });
const surnombre = { B12: [12, 47, 40], B13: [13, 48, 47], B14: [14, 48, 58] };

test('G80 : surnombre vu à mon extérieur et un partenaire intérieur qui couvre -> je glisse vers l\'extérieur, aligné sur ma ligne', () => {
  const c = glisse(scene({ A12: [12, 40, 30], A14: [14, 40, 55] }, surnombre));
  assert.ok(c, 'glissement envisagé');
  assert.ok(c.target.y > 36 && c.target.y <= 40, 'un cran vers l\'extérieur depuis ma position : ' + c.target.y);
  assert.ok(c.target.x < 40 + 4, 'pas de montée en pointe au-delà de la ligne');
});

test('G80 : pas de glissement sans partenaire intérieur, sans surnombre, ou quand le porteur est sur moi', () => {
  assert.ok(!glisse(scene({ A14: [14, 40, 55] }, surnombre)), 'personne à mon intérieur');
  assert.ok(!glisse(scene({ A12: [12, 40, 30], A15: [15, 40, 44], A14: [14, 40, 50], A11: [11, 40, 60] }, surnombre)), 'autant de défenseurs que d\'attaquants dehors');
  const b = croyances(13, { x: 42, y: 22 }, [10, 46, 20], { mates: { A12: [12, 40, 16], A14: [14, 40, 55] }, opps: surnombre });
  assert.ok(!glisse(b), 'porteur à moins de 8 m : je plaque, je ne glisse pas');
});

test('G80 : rien n\'est scripté — même scène, même choix, quel que soit mon numéro', () => {
  const ref = JSON.stringify(glisse(scene({ A12: [12, 40, 30], A14: [14, 40, 55] }, surnombre)).target);
  for (const n of [3, 7, 9, 11]) {
    const b = croyances(n, { x: 40, y: 36 }, [10, 46, 20], { mates: { A12: [12, 40, 30], A14: [14, 40, 55] }, opps: surnombre });
    assert.strictEqual(JSON.stringify(glisse(b).target), ref, 'numéro ' + n);
  }
});

console.log(`\n${nb - ko}/${nb} tests OK`);
if (ko) process.exit(1);
