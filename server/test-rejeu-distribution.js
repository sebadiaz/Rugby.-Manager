'use strict';
const assert = require('node:assert/strict');
const {catalogue} = require('./chronologies/campagne');
const {lancer} = require('../docs/situations/rejouer');

async function verifier() {
  const incidents = new Set(['118011-14394650', '118025-14486135']);
  for await (const s of catalogue()) {
    if (!incidents.delete(s.id)) continue;
    const {m} = lancer(s, 7);
    for (let i=0; i<200; i++) m.tick(0.1);
    const neuf = m._pilote.agents.find(a => a.id === 'A9');
    assert.ok(neuf.events.some(e => e.to === 'DISTRIBUTE_BALL'), s.id);
    for (const e of neuf.events) {
      assert.notEqual(e.type, 'DECISION_ERROR');
      assert.notEqual(e.reason, 'START_GUARD:NO_TARGET');
      if (e.goal === 'DISTRIBUTE_BALL' && e.steps) assert.ok(!e.steps.includes('HOLD_WIDTH'));
    }
    console.log('OK', s.id, 'distribution sans déplacement fictif du 10');
  }
  assert.equal(incidents.size, 0);
}
verifier().catch(e => { console.error(e); process.exitCode = 1; });
