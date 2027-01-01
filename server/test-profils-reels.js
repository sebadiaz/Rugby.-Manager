'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {lancer} = require('../docs/situations/rejouer');
const w = vm.createContext({});
w.window = w;
for (const fichier of ['profils','zones','comportements','exemples','catalogue','duos-2017','duos-2018']) {
  vm.runInContext(fs.readFileSync(__dirname + '/../docs/situations/' + fichier + '.js','utf8'), w);
}
const p = w.profilsRugby;
const joueurs = fiches => new Set(fiches.map(k => k.split('-')[0]));
assert.equal(joueurs(Object.keys(p)).size,682);
assert.equal(Object.keys(p).length,1395);
const duos = [...w.duos2017,...w.duos2018];
for (const s of [...w.scenesReelles,...duos,...duos.map(s=>s.avant),...w.exemplesJoueurs]) {
  if (s.acteur) assert.ok(p[s.acteur]?.nom,s.id);
}
assert.equal(joueurs(w.exemplesJoueurs.map(s => s.acteur)).size,616);
let total = 0, sansZone = 0;
for (const [k,v] of Object.entries(p)) {
  for (const geste of ['rp','rk','rc']) {
    const n = v[geste] || 0;
    const zones = Object.values(w.sortiesRuck).reduce((a,z) => a+(z[k]?.[geste] || 0),0);
    assert.ok(n >= zones);
    total += n;
    sansZone += n-zones;
  }
}
assert.equal(total,41797);
assert.equal(sansZone,3);
assert.equal(w.scenesReelles[0].acteur,'10421-9');
assert.equal(p['10421-9'].nom,'Willi Heinz');
const k = '21626-9';
const faf = w.comparerProfil(p,k,w.sortiesRuck['23-50']);
assert.equal(faf.fiche.nom,'Faf de Klerk');
assert.equal(faf.lignes[1].joueur.compte,118);
assert.equal(faf.lignes[1].joueur.n,458);
assert.equal(faf.lignes[1].poste.valeur.toFixed(1),'20.2');
assert.equal(w.comparerProfil(p,k,{}).lignes[1].joueur.valeur,null);
assert.equal(w.comparerProfil(p,k,{}).lignes.at(-1).joueur.valeur,w.comparerProfil(p,k).lignes.at(-1).joueur.valeur);
assert.equal(w.comparerProfil(p,'inconnu'),null);
console.log('OK identités, postes, fréquences et zones');
for (const s of w.exemplesJoueurs) {
  const {m} = lancer(s,7);
  assert.equal(m.phase,s.phase);
  assert.equal(m.scenarioEcarts.length,0);
  m.tick(0.1);
  assert.equal(m._pilote.agents.length,30);
  assert.ok(m._pilote.agents.every(a => !a.errors),s.id);
}
console.log('OK 616 initialisations sur données nominatives');
