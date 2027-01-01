'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const navigateur = vm.createContext({console});
navigateur.window = navigateur;
for (const fichier of ['rugby-engine','rugby-ai','situations/scenario-harness','situations/rejouer','situations/catalogue']) {
  vm.runInContext(fs.readFileSync(__dirname + '/../docs/' + fichier + '.js','utf8'), navigateur);
}
const {scenesReelles: scenes, RugbyRejeu: {fixture, lancer}} = navigateur;
assert.equal(new Set(scenes.map(s => s.id.split('-')[0])).size, 242);
assert.equal(new Set(scenes.map(s => s.observation)).size, 35);
for (const s of scenes) {
  const {m} = lancer(s);
  assert.equal(m.phase, s.phase, s.id);
  assert.ok(Math.abs(m.getState().ballon.x - s.x) < 0.1, s.id);
  assert.equal(m.possession,'A');
  assert.equal(m.scenarioEcarts.length,0);
  assert.deepEqual(fixture(s,1), fixture({...s,observation:'autre',suite:[]},1));
  m.tick(0.1);
  assert.equal(m._pilote.agents.length, 30);
  assert.ok(m._pilote.agents.every(a => !a.errors));
}
console.log('242 initialisations GOAP en mode navigateur');
const node = require('../docs/situations/rejouer');
const types = new Map(scenes.map(s => [s.observation, s]));
function jouer(s) {
  const {m,journal} = node.lancer(s, 7);
  for (let i = 0; i < 200; i++) m.tick(0.1);
  const etat = m.getState();
  assert.ok(m._pilote.agents.every(a => !a.errors), s.id);
  for (const p of [...etat.equipeA,...etat.equipeB,etat.ballon]) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), s.id);
  }
  assert.ok(etat.tempsMatch > 19, s.id);
  return [etat.ballon, journal];
}
for (const s of types.values()) jouer(s);
assert.deepEqual(jouer(scenes[0]), jouer({...scenes[0], observation:'autre', suite:[]}));
console.log('35 séquences de 20 secondes et rejeu déterministe sans lecture du résultat');
const melee = scenes.find(s => s.phase === 'MELEE');
assert.equal(node.lancer(melee, 7, 'silence').m.aiMode, 'GOAP');
const ruck = scenes.find(s => s.phase === 'RUCK' && s.x > 25 && s.x < 75);
const joueur = (mode, id) => node.fixture(ruck,7,mode).setup.players.find(j => j.id === id);
assert.ok(joueur('retard','A6').x < joueur('base','A6').x);
assert.ok(joueur('pression','B7').x < joueur('base','B7').x);
