'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const {scene, grid, report} = require('./fenetre');
const rows = grid();

test('2916 positions et six dates de lâcher', () => {
  assert.equal(rows.length, 2916);
  assert.ok(rows.every(r => r.states.length === 6));
});
test('les positions initiales ouvertes respectent la largeur du couloir', () => {
  for (const r of rows)
    assert.equal(r.states[0].open, r.gap > 1.2 + .12 * r.length);
});
test('une passe de 10 m se ferme entre 100 et 200 ms', () => {
  assert.ok(scene(10, 3.75, .5, 100, .1).open);
  assert.ok(!scene(10, 3.75, .5, 100, .2).open);
});
test('croisement exact du ballon au milieu du vol', () => {
  const s = scene(20, 4, .5, 100, 0);
  assert.equal(s.open, true);
  assert.equal(s.closest, .5);
  assert.equal(s.distance, 0);
});
test('distance analytique comparée à un pas maximal de 1 ms', () => {
  for (const r of rows.filter((_, i) => i % 17 === 0)) {
    for (const [k,s] of r.states.entries()) {
      const speed = 3 + r.rating / 20;
      let min = Infinity;
      for (let j = 0; j <= 1000; j++) {
        const d = Math.hypot(r.gap-speed*(k/10+j*s.flight/1000), r.length*(r.fraction-j/1000));
        min = Math.min(min, d);
      }
      assert.ok(s.distance <= min + 1e-10 && min - s.distance < .011);
    }
  }
});
test('les ouvertures après traversée sont distinguées', () => {
  assert.ok(rows.some(r => r.states[0].open && !r.states[4].open && r.states[5].open));
});
test('le CSV se reproduit à l’identique', () => {
  assert.equal(report(rows), fs.readFileSync(__dirname + '/fenetre.csv', 'utf8'));
});
