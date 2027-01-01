'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const elements = new Map();
let fichier;
function element() {
  return {
    children:[], style:{setProperty(){}},
    replaceChildren(){this.children=[];},
    append(...items){this.children.push(...items);},
    get childElementCount(){return this.children.length;},
    click(){fichier=this.download;}
  };
}
const document = {
  createElement:element,
  getElementById(id){
    if (!elements.has(id)) elements.set(id,element());
    return elements.get(id);
  }
};
let data;
const w = vm.createContext({document,Blob,setTimeout:()=>{},URL:{createObjectURL(blob){data=blob;return 'blob:test';}}});
w.window = w;
for (const nom of ['profils','estimations-2017','estimations-2018','fiche-saisons']) {
  vm.runInContext(fs.readFileSync(__dirname+'/../docs/situations/'+nom+'.js','utf8'), w);
}
const ids = new Set();
const total = {};
for (const k of Object.keys(w.profilsRugby)) {
  const fiche = w.ficheSaisons(k);
  const gestes = new Set();
  for (const [an,s] of Object.entries(fiche.saisons)) {
    for (const [g,v] of Object.entries(s)) {
      gestes.add(g);
      ids.add(k.split('-')[0]);
      const [a,b] = v.intervalle95;
      assert.ok(v.n>0 && v.compte>=0 && v.compte<=v.n);
      assert.ok(0<=a && a<=v.probabilite && v.probabilite<=b && b<=1);
      assert.ok(v.reference>=0 && v.reference<=1);
      total[an+g]=(total[an+g] || 0)+v.n;
    }
    if (s['9_passe']) {
      assert.ok(k.endsWith('-9'));
      const r = ['9_passe','9_course','9_pied'].map(g=>s[g]);
      assert.equal(r.reduce((a,v)=>a+v.compte,0),r[0].n);
      assert.ok(Math.abs(r.reduce((a,v)=>a+v.probabilite,0)-1)<.00011);
    }
  }
  w.afficherSaisons(k);
  assert.equal(document.getElementById('exportSaisons').disabled,!gestes.size);
  assert.equal(document.getElementById('tendances').childElementCount,gestes.size||1);
}
assert.equal(ids.size,677);
assert.equal(total['20189_passe'],16052);
assert.equal(total['2018offload'],28525);
w.afficherSaisons('21626-9');
document.getElementById('exportSaisons').onclick();
assert.equal(fichier,'rugby-21626-9.json');
data.text().then(s=>{
  assert.equal(JSON.parse(s).saisons['2018']['9_passe'].compte,604);
  console.log('OK affichage simulé et export JSON, 677 joueurs');
});
