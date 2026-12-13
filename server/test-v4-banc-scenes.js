// Banc de scènes GOAP (server/v4/banc-scenes.js) : chaque cas doit être conforme, c'est-à-dire vert, ou ROUGE s'il porte
// une dette déclarée (comportement connu comme mauvais, jamais verrouillé comme « attendu »). Une dette devenue verte fait
// échouer ce test : il faut alors retirer le drapeau et le dire dans bugs.md.
'use strict';
const path = require('path');
const os = require('os');
const { lancer } = require('./v4/banc-scenes.js');

const sortie = path.join(os.tmpdir(), 'rugby-banc-scenes-test');
let echecs = 0;
for (const { cas, r, ms, fichier, conforme } of lancer([], { sortie })) {
  const etat = !r.valide ? 'PRÉCONDITION ABSENTE' : cas.dette ? (conforme ? 'ROUGE ATTENDU (dette)' : 'DETTE LEVÉE') : (conforme ? 'OK' : 'FAIL');
  console.log(`${etat.padEnd(22)} ${cas.id} [${cas.niveau}] ${(ms / 1000).toFixed(1)} s`);
  if (!conforme) {
    echecs++;
    for (const l of r.lignes) if (!l.ok) console.log(`    graine ${l.graine} ${l.attaque} : ${l.echecs.join(' ; ')}`);
    if (cas.dette && r.valide) console.log('    la dette « ' + cas.dette + ' » semble levée : retirer le drapeau `dette` et le consigner dans bugs.md');
    if (fichier) console.log('    trace : ' + fichier);
  }
}
console.log(echecs ? `\n${echecs} cas non conforme(s).` : '\nBanc de scènes conforme.');
process.exitCode = echecs ? 1 : 0;
