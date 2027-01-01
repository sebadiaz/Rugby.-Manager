// Rejoue l'incident A10, sans exiger une passe ni une issue particulière du match.
'use strict';
const assert = require('node:assert/strict');
const {catalogue} = require('./chronologies/campagne');
const {lancer} = require('../docs/situations/rejouer');
const {GoalBasedRugbyAgent} = require('../engine/ai/agent-controller');

function verifierSens(team, sens) {
  const agent = new GoalBasedRugbyAgent({team,numero:10}, {placement:true,openPlay:true});
  agent.goal = 'BE_PASS_OPTION';
  agent._sit = {phase:'RUCK',onside:true,available:true,sens};
  agent._beliefs = {self:{lie:false}};
  agent.placement = {target:{x:50+sens*4,y:12},vmaxFactor:0.9};
  const etat = {phase:'RUCK',tempsMatch:1,ball:{},possession:team,ruck:{x:50,y:35}};
  assert.equal(agent.act(etat),null, 'ne pas écraser le placement du ruck');
  etat.phase='PORTE';
  agent.placement.target.x=50-sens;
  agent._sit.phase='PORTE';
  const intention = agent.act(etat);
  assert.equal(intention.tx,50-sens);
  assert.equal(intention.ty,12);
  assert.ok(!intention.ramasser && !intention.lier);
  assert.ok(intention.jeuCourant);
  agent._intent=null;
  etat.phase='RUCK';
  assert.equal(agent.act(etat), null, 'ne pas recycler une cible de plein jeu au ruck');
}

async function verifierScene() {
  let scene;
  for await (const s of catalogue()) if (s.id==='118053-14687004') scene=s;
  assert.ok(scene);
  const {m} = lancer(scene,7);
  const dix = m.equipeA.find(j=>j.numero===10);
  let offres=0, rapprochements=0;
  for (let i=0;i<750;i++) {
    const {x,y}=dix;
    const phase=m.phase;
    m.tick(0.1);
    const a=m._pilote.agents.find(j=>j.id==='A10');
    if (phase!=='PORTE' || m.phase!=='PORTE' || a.goal!=='BE_PASS_OPTION' ||
        !a._intent || !a._intent.jeuCourant) continue;
    const {tx,ty}=a._intent;
    assert.ok(Number.isFinite(tx) && Number.isFinite(ty));
    assert.equal(tx,a.placement.target.x);
    assert.equal(ty,a.placement.target.y);
    offres++;
    if (Math.hypot(tx-dix.x,ty-dix.y)<Math.hypot(tx-x,ty-y)-0.001) rapprochements++;
  }
  const agents=m._pilote.agents;
  assert.ok(offres>0 && rapprochements>0);
  assert.ok(!agents.some(a=>a.events.some(e=>e.type==='ACTION_FAILED' && e.action==='HOLD_WIDTH' && e.reason==='START_GUARD:NO_TARGET')));
  const dixEvents=agents.find(a=>a.id==='A10').events;
  assert.equal(dixEvents.filter(e=>e.type==='NO_PLAN' && e.goal==='BE_PASS_OPTION').length,0);
  console.log('OK A10 :',offres,'pas avec offre en jeu courant,',rapprochements,'rapprochements réels, deux sens vérifiés');
}
verifierSens('A',1);
verifierSens('B',-1);
verifierScene().catch(e=>{console.error(e);process.exitCode=1;});
