'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {matchs, reperes} = require('./chronologies/reperes');
const suite = ['passe', 'course', 'pied', 'ruck', 'indetermine'].map(x => 'apres_ruck_' + x);
const somme = cle => matchs.reduce((n,m) => n + Number(m[cle]), 0);
assert.equal(somme('lignes_XML'), 434081);
assert.deepEqual(suite.map(somme), [35730, 5015, 4015, 234, 2296]);
for (const m of matchs) assert.equal(suite.reduce((n,k) => n + Number(m[k]), 0), Number(m.rucks_23));
const videos = fs.readFileSync(__dirname + '/chronologies/Rugby-balises-video.csv', 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split(';'));
assert.equal(videos.length, 2296);
assert.equal(new Set(videos.map(v => v[0])).size, 38);
assert.equal(videos.filter(v => v[5] === '-1').length, 75);
for (const v of videos) {
  if (v[5] === '-1') assert.equal(v[8], '');
  else assert.equal(Number(v[6]) - Number(v[5]), Number(v[7]));
}
global.window = global;
require('../docs/js/club-feuille-de-match');
const A = Object.fromEntries(Object.keys(reperes).map(k => [k, 0]));
const etat = {stats:{A, B:{...A, rucks: 101}}, chronologie:[{type:'FIN_MATCH',minute:80}]};
const f = RMClub.feuilleDeMatch(etat);
assert.equal(f.reperes.length, Object.keys(reperes).length);
for (const r of f.reperes) assert.equal(r.mediane, reperes[r.cle][1]);
assert.equal(f.reperes.find(r => r.cle === 'rucks').total, 101);
assert.match(RMClub.htmlFeuilleDeMatch(f), /242 matchs anglais/);
etat.stats.B = {};
assert.doesNotMatch(RMClub.htmlFeuilleDeMatch(RMClub.feuilleDeMatch(etat)), /242 matchs anglais/);
console.log('OK — corpus, transitions, vidéos et feuille de match');
