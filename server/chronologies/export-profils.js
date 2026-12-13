// Export tableur depuis les mêmes compteurs que les fiches du laboratoire.
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const w = vm.createContext({});
w.window = w;
for (const nom of ['profils','zones']) {
  vm.runInContext(fs.readFileSync(__dirname + '/../../docs/situations/' + nom + '.js','utf8'), w);
}
function texte(s) {
  if (/^\s*[=+@-]/.test(s)) throw Error('Valeur interprétable comme formule');
  return '"' + s.replaceAll('"','""') + '"';
}
const gestes = ['rp','rk','rc'];
const champs = ['matchs','minutes','passes','courses','pick','offloads','pieds','box','hauts','plaques','rates',...gestes];
const zones = Object.keys(w.sortiesRuck);
console.log('\uFEFF' + ['PLID','PosID','nom','clubs',...champs,...zones.flatMap(z => gestes.map(g => g+'_'+z))].join(';'));
for (const [k,p] of Object.entries(w.profilsRugby)) {
  const valeurs = zones.flatMap(z => gestes.map(g => w.sortiesRuck[z][k]?.[g] || 0));
  console.log([...k.split('-'),texte(p.nom),texte(p.clubs.join(' / ')),...champs.map(c => p[c] || 0),...valeurs].join(';'));
}
