// Une ligne de match-profil.js par graine en entrée standard.
'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const [entete,...lignes] = fs.readFileSync(__dirname+'/touches-10-matchs.csv','utf8').trim().split(/\r?\n/);
const colonnes = entete.split(';');
const reference = new Map(lignes.map(l => {
  const champs = l.split(';').map(Number);
  return [champs[0],Object.fromEntries(colonnes.map((c,i)=>[c,champs[i]]))];
}));
const essais = fs.readFileSync(0,'utf8').trim().split(/\r?\n/).map(l=>JSON.parse(l)).sort((a,b)=>a.graine-b.graine);
assert.deepEqual(essais.map(e=>e.graine),[...reference.keys()]);
assert.equal(new Set(essais.map(e=>e.cle)).size,1);
const mesures = ['score_A','score_B','essais','passes','rucks','scrums','lineouts','kicks','penalitesConcedees'];
const totaux = {lectures:0,changements:0};
console.log(['graine','profil','lectures','changements','erreurs',...mesures,...mesures.map(c=>'delta_'+c)].join(';'));
for (const {graine,cle,lectures,changements,erreurs,stats,score} of essais) {
  assert.match(cle,/^\d+-9$/);
  assert.ok(changements >= 0 && changements <= lectures);
  totaux.lectures += lectures;
  totaux.changements += changements;
  const valeurs = [score.A,score.B,...mesures.slice(2).map(c=>stats.A[c]+stats.B[c])];
  assert.ok(valeurs.every(Number.isFinite));
  const ecarts = valeurs.map((v,i)=>v-reference.get(graine)[mesures[i]]);
  mesures.forEach((c,i)=>{totaux[c]=(totaux[c]||0)+valeurs[i];});
  console.log([graine,cle,lectures,changements,erreurs,...valeurs,...ecarts].join(';'));
}
assert.ok(totaux.lectures>0,'Aucun profil observé en sortie');
console.error('Totaux',totaux);
