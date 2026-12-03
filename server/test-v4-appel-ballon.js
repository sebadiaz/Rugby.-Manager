// Appel « J'ai ! » sous un ballon en vol : le joueur qui l'ENTEND en tient compte dans SA lecture (rang au point de chute).
// Aucune désignation : chacun décide encore seul ; l'appel n'est qu'une information de plus.
// Usage : node server/test-v4-appel-ballon.js
'use strict';
const assert = require('assert');
const { deriveSituation, GOALS, profilePour } = require('../engine/ai/goals.js');

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); }
}

// Moi (B6) à 15 m de mon estimation du point de chute ; partenaires connus et appels entendus selon le cas.
function croyances(teammates, appels) {
  return {
    t: 100, agent: { team: 'B', numero: 6 }, phase: 'COUP_DE_PIED_JEU', possession: null,
    self: { x: 30, y: 35, sensAttaque: -1, available: true, grounded: false },
    ball: { lastSeen: { x: 40, y: 35 }, state: 'AIR', owner: null, chute: { x: 45, y: 35, reste: 1.5 } },
    teammates, opponents: {},
    heard: appels.map((from, i) => ({ id: i, from, kind: 'MINE', age: 0.2, confidence: 0.9 })),
  };
}
const mate = (numero, x, y) => ({ lastSeen: { x, y }, age: 0, confidence: 1, numero });
const contester = (b) => GOALS.find((g) => g.id === 'CONTEST_AERIAL_BALL').applicable(deriveSituation(b), profilePour(6), {});

test('sans appel ni partenaire vu plus près : je suis le premier, j\'y vais', () => {
  const b = croyances({}, []);
  assert.strictEqual(deriveSituation(b).rangChute, 0);
  assert.ok(contester(b));
});

test('un partenaire que je ne vois pas crie « J\'ai ! » : il compte devant moi', () => {
  assert.strictEqual(deriveSituation(croyances({}, ['B15'])).rangChute, 1);
});

test('deux appels entendus : deux partenaires y vont déjà, je ne fonce pas à mon tour (pas de ruée)', () => {
  const b = croyances({}, ['B15', 'B14']);
  assert.strictEqual(deriveSituation(b).rangChute, 2);
  assert.ok(!contester(b));
});

test('l\'appelant que je VOIS plus loin que moi ne me fait pas reculer ; celui que je vois plus près n\'est pas compté deux fois', () => {
  assert.strictEqual(deriveSituation(croyances({ B15: mate(15, 5, 35) }, ['B15'])).rangChute, 0);
  assert.strictEqual(deriveSituation(croyances({ B15: mate(15, 44, 35) }, ['B15'])).rangChute, 1);
});

test('un autre appel que « J\'ai ! » ne change pas mon rang au point de chute', () => {
  const b = croyances({}, []);
  b.heard = [{ id: 1, from: 'B15', kind: 'SUPPORT', age: 0.2, confidence: 0.9 }];
  assert.strictEqual(deriveSituation(b).rangChute, 0);
});

test('un « J\'ai ! » vieux de plus de sa durée de vie (coup de pied précédent) ne compte plus', () => {
  const b = croyances({}, ['B15']);
  b.heard[0].age = 3;
  assert.strictEqual(deriveSituation(b).rangChute, 0);
});

console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
