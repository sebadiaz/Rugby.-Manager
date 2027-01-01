'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {lancer} = require('../docs/situations/rejouer');
const window = {};
for (const an of [2017,2018]) {
  vm.runInNewContext(fs.readFileSync(__dirname + '/../docs/situations/duos-' + an + '.js','utf8'), {window});
}
const duos = [...window.duos2017,...window.duos2018];
assert.equal(duos.length,888);
const ids = new Set();
for (const s of duos) {
  const a = s.avant;
  assert.equal(s.phase,'TOUCHE');
  assert.equal(a.phase,'PORTE');
  assert.equal(a.id.split('-')[0],s.id.split('-')[0]);
  assert.equal(a.periode,s.periode);
  assert.deepEqual([...a.equipes].reverse(),[...s.equipes]);
  assert.ok(a.t <= s.t && s.t-a.t <= 90);
  for (const scene of [a,s]) {
    ids.add(scene.id);
    const {m} = lancer(scene,7);
    assert.equal(m.phase,scene.phase);
    assert.equal(m.scenarioEcarts.length,0);
    if (scene === a) assert.equal(m.porteur.numero, a.porteur);
    m.tick(0.1);
    assert.equal(m._pilote.agents.length,30);
    assert.ok(m._pilote.agents.every(p => !p.errors));
  }
}
assert.equal(ids.size,2*duos.length);
console.log('OK', duos.length, 'paires,', ids.size, 'départs GOAP vérifiés');
