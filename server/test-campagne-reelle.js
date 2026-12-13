'use strict';
const assert = require('node:assert/strict');
const {catalogue, variantes, mesurer, comparer} = require('./chronologies/campagne');
const {lancer} = require('../docs/situations/rejouer');
const {fatigueDe} = require('../engine/rugby-engine');
const {ligne} = require('./chronologies/bilan');

async function test() {
  const {value:s} = await catalogue().next();
  const base = lancer(s,7).m;
  for (const v of variantes) {
    const {m} = lancer(s,7,v);
    assert.deepEqual(m.equipeB,base.equipeB);
    for (const [i,j] of m.equipeA.entries()) {
      const origine = base.equipeA[i];
      assert.equal(j.x,origine.x);
      assert.equal(j.y,origine.y);
      assert.equal(j.car.lectureJeu,v==='lecture' ? 35 : origine.car.lectureJeu);
      assert.equal(j.car.priseDeRisque ?? 50,v==='audace' ? 90 : 50);
      assert.equal(fatigueDe(j),v==='fatigue' ? 0.75 : 0);
    }
    m.tick(0.1);
    for (const a of m._pilote.agents) {
      assert.equal(a.playbook.tauxJeuAuPied,v==='occupation' && a.agent.team==='A' ? 2.5 : 1.5);
    }
  }
  const a = mesurer(s,7,'base',65);
  assert.deepEqual(a,mesurer({...s,observation:'inconnue',suite:[]},7,'base',65));
  assert.equal(Object.keys(a.agents).length,30);
  assert.deepEqual(a.erreurs,[]);
  const b = structuredClone(a);
  for (const e of b.actions) e[0] += 1;
  assert.deepEqual(comparer(a,b),{sequenceModifiee:false,agentsModifies:[]});
  b.agents.A9.choix.push([8,'PASS',10]);
  b.actions.push([8,'A','PASSE']);
  assert.deepEqual(comparer(a,b),{sequenceModifiee:true,agentsModifies:['A9']});
  assert.equal(ligne({id:s.id,observation:s.observation,graine:7,duree:20},a)[4],'base');
  console.log('OK paramètres isolés, deux camps, 30 agents, rejeu déterministe et comparaison');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
