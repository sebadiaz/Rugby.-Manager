// RM4-G83 — Projection (docs/SIMULATION_V4/21_EVALUATION_DES_OPTIONS.md) : le choix du porteur SORT d'une projection de ce
// qu'il perçoit et d'une valeur attendue lue avec SES caractéristiques. Aucune règle ne nomme « crochet », « percussion » ou
// « passe » : les mêmes options et le même calcul pour tous. Module pur, non branché sur le match (preuve sur scénarios).
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const P = require('../engine/ai/projection.js');

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); }
}
const meilleure = (c) => P.evaluerOptionsPorteur(c)[0];
const seul = [{ x: 56, y: 35 }];

test('porteur rapide et agile face à un défenseur seul : la meilleure option est une course décalée (le crochet sort du calcul)', () => {
  const o = meilleure({ moi: { x: 50, y: 35, vitesse: 90, car: { agilite: 85, equilibre: 60 } }, sens: 1, defenseurs: seul });
  assert.strictEqual(o.action, 'RUN');
  assert.notStrictEqual(o.angle, 0, 'course décalée');
});

test('porteur lourd et lent face au même défenseur : la course droite au contact est la meilleure (la percussion sort du calcul)', () => {
  const o = meilleure({ moi: { x: 50, y: 35, vitesse: 45, car: { agilite: 35, equilibre: 85 } }, sens: 1, defenseurs: seul });
  assert.strictEqual(o.action, 'RUN');
  assert.strictEqual(o.angle, 0);
  assert.ok(o.contact, 'il va au contact');
});

test('défenseurs serrés devant moi, partenaire en retrait dans l\'espace : la passe est la meilleure option', () => {
  const o = meilleure({ moi: { x: 50, y: 35, vitesse: 70, car: { agilite: 60, equilibre: 60 } }, sens: 1,
    defenseurs: [{ x: 54, y: 33 }, { x: 54, y: 37 }, { x: 56, y: 35 }], partenaires: [{ id: 'A12', x: 47, y: 44 }] });
  assert.strictEqual(o.action, 'PASS');
  assert.strictEqual(o.vers, 'A12');
});

test('une passe que le défenseur peut couper pendant le vol est évaluée comme une perte de possession', () => {
  const o = P.evaluerPasse({ x: 50, y: 35, vitesse: 70 }, 1, { id: 'A12', x: 48, y: 45 }, [{ x: 50, y: 40 }]);
  assert.ok(o.coupee && o.valeur < 0);
});

test('à vitesse égale, plus d\'appuis rendent la course décalée plus attirante (effet continu, pas un seuil)', () => {
  let avant = -Infinity;
  for (const agilite of [30, 45, 60, 75, 90]) {
    const v = P.evaluerCourses({ x: 50, y: 35, vitesse: 70, car: { agilite, equilibre: 61 } }, 1, seul).find((c) => c.angle === 40).valeur;
    assert.ok(v >= avant - 1e-9, `agilité ${agilite} : ${v.toFixed(2)} >= ${avant.toFixed(2)}`);
    avant = v;
  }
});

test('l\'équilibre augmente la chance estimée de casser un plaquage ; joueur moyen : formule du moteur', () => {
  assert.ok(P.chanceCasser({ vitesse: 60, car: { agilite: 55, equilibre: 85 } }) > P.chanceCasser({ vitesse: 60, car: { agilite: 55, equilibre: 40 } }));
  assert.ok(Math.abs(P.chanceCasser({ vitesse: 60, car: { agilite: 55, equilibre: 61 } }) - 0.145) < 1e-9);
});

test('symétrie et loi 11 : la scène miroir donne le choix miroir ; une passe vers l\'avant n\'est jamais proposée', () => {
  const g = P.evaluerOptionsPorteur({ moi: { x: 50, y: 30, vitesse: 85, car: { agilite: 80 } }, sens: 1, defenseurs: [{ x: 56, y: 31 }] })[0];
  const d = P.evaluerOptionsPorteur({ moi: { x: 50, y: 40, vitesse: 85, car: { agilite: 80 } }, sens: 1, defenseurs: [{ x: 56, y: 39 }] })[0];
  assert.strictEqual(g.angle, -d.angle);
  const o = P.evaluerOptionsPorteur({ moi: { x: 50, y: 35, vitesse: 70 }, sens: 1, defenseurs: seul, partenaires: [{ id: 'A14', x: 53, y: 50 }] });
  assert.ok(!o.some((x) => x.action === 'PASS'));
});

test('rien n\'est scripté : le module ne lit aucun numéro et ne contient aucune condition de situation nommée', () => {
  const src = fs.readFileSync(path.join(__dirname, '../engine/ai/projection.js'), 'utf8').replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, '');
  assert.ok(!/numero|isole|surnombre|crochet|percussion/i.test(src), 'aucun numéro ni aucune situation nommée dans le code');
});

// G84 — branchement dans la décision du porteur (option d'agent `projection: true`).
const { lirePorteurParProjection } = require('../engine/ai/open-play.js');
const { deriveSituation } = require('../engine/ai/goals.js');
function croyancesPorteur(moi, { mates = {}, opps = {} } = {}) {
  const fiche = ([n, x, y]) => ({ numero: n, lastSeen: { x, y }, age: 0.1, confidence: 1, vx: 0, vy: 0, available: true, threat: 0.5 });
  return {
    t: 700, agent: { team: 'A', numero: 12 }, phase: 'PORTE', possession: 'A', score: { A: 0, B: 0 }, heard: [],
    self: Object.assign({ sensAttaque: 1, available: true, grounded: false, jeuPied: 40 }, moi),
    ball: { lastSeen: { x: moi.x, y: moi.y }, age: 0.1, state: 'HELD', owner: 'A12' },
    teammates: Object.fromEntries(Object.entries(mates).map(([id, v]) => [id, fiche(v)])),
    opponents: Object.fromEntries(Object.entries(opps).map(([id, v]) => [id, fiche(v)])), ruck: null,
  };
}
test('G84 : branchée, la projection donne la décision du porteur (passe vers un partenaire en retrait quand la ligne est serrée)', () => {
  const b = croyancesPorteur({ x: 50, y: 35, vitesse: 70, car: { agilite: 60, equilibre: 60 } },
    { mates: { A13: [13, 47, 44] }, opps: { B12: [12, 54, 33], B13: [13, 54, 37], B10: [10, 56, 35] } });
  const d = lirePorteurParProjection(b, deriveSituation(b), {}, {});
  assert.ok(d && d.projection, 'décision issue de la projection');
  assert.strictEqual(d.action, 'PASS');
  assert.strictEqual(d.vers, 13);
});
test('G84 : même scène, porteur agile et rapide face à un seul défenseur -> course décalée demandée au moteur (bornée ±3)', () => {
  const b = croyancesPorteur({ x: 50, y: 35, vitesse: 90, car: { agilite: 85, equilibre: 60 } }, { opps: { B12: [12, 56, 35], B13: [13, 70, 10] } });
  const d = lirePorteurParProjection(b, deriveSituation(b), {}, {});
  assert.strictEqual(d.action, 'RUN');
  assert.ok(Math.abs(d.decalage) > 0 && Math.abs(d.decalage) <= 3);
});

console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
