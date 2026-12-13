'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const [entete, ...lignes] = fs.readFileSync(path.join(__dirname, 'Rugby-242-matchs.csv'), 'utf8').trim().split(/\r?\n/);
const colonnes = entete.split(';');
const matchs = lignes.map(ligne => {
  const champs = ligne.split(';');
  assert.equal(champs.length, colonnes.length);
  return Object.fromEntries(colonnes.map((nom, i) => [nom, champs[i]]));
});
assert.equal(matchs.length, 242);
assert.equal(new Set(matchs.map(m => m.FXID)).size, matchs.length);
const correspondance = {
  essais: 'essais_9', carries: 'courses_1', rucks: 'rucks_23',
  mauls: 'mauls_24', scrums: 'melees_5', lineouts: 'lancers_6',
  penalitesConcedees: 'penalites_7'
};
function distribution(valeurs) {
  const tri = [...valeurs].sort((a,b) => a-b);
  const quantile = p => {
    const x = p * (tri.length - 1);
    const i = Math.floor(x);
    return tri[i] + (x-i) * (tri[Math.ceil(x)] - tri[i]);
  };
  return [0.25, 0.5, 0.75].map(quantile);
}
const reperes = {};
for (const [cle, colonne] of Object.entries(correspondance)) {
  reperes[cle] = distribution(matchs.map(m => {
    assert.match(m[colonne], /^\d+$/);
    return Number(m[colonne]);
  }));
}
if (require.main === module) console.log(JSON.stringify(reperes));
module.exports = {matchs, reperes, distribution};
