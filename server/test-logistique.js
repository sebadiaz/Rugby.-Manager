'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const bilan = require('./chronologies/logistique-bilan.json');
const w = vm.createContext({});
w.window=w;
for (const f of ['modele-ruck','logistique']) vm.runInContext(
  fs.readFileSync(__dirname+'/../docs/situations/'+f+'.js','utf8'),w);
for (const [k,m] of Object.entries(w.modeleRuck)) {
  const proba = w.predireRuck(m,bilan.exemple);
  proba.forEach((v,i)=>assert.ok(Math.abs(v-bilan.prediction[k][i])<1e-10));
  for (const x of [0,5,22,23,50,51,77,78,100]) {
    const s = {...bilan.exemple,x};
    const p = w.predireRuck(m,s);
    assert.ok(p.every(v=>Number.isFinite(v) && v>=0 && v<=1));
    assert.ok(Math.abs(p.reduce((a,b)=>a+b)-1)<1e-12);
    assert.deepEqual(p,w.predireRuck(m,{...s,y:68-s.y,geste:2,suite:['pied']}));
  }
  assert.throws(()=>w.predireRuck(m,{...bilan.exemple,x:101}));
}
assert.equal(bilan.test,16096);
assert.equal(bilan.comparables,13663);
console.log('OK, trois modèles identiques à Python, probabilités normalisées et symétrie du terrain');
