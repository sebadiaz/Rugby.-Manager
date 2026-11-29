// RM4-G71 — 5 de devant : le poids d'un joueur dans un ruck ou un maul vient de SON corps (masse) et de SA technique de
// déblayage, jamais de son numéro ; un bon déblayeur préfère s'engager au regroupement. Spécification : docs/SIMULATION_V4/19_CINQ_DE_DEVANT.md.
'use strict';
const assert = require('assert');
const { MatchEngine, forceMaul } = require('../engine/rugby-engine.js');
const { appliquerAptitudes } = require('../engine/ai/aptitudes.js');
const { profilePour } = require('../engine/ai/goals.js');

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); }
}
const joueur = (numero, masse, deblayage, autres = {}) => Object.assign({ numero, plaquage: 60, puissance: 60, car: { masse, deblayage } }, autres);

test('rien n\'est scripté : même corps et même technique = même poids au regroupement, quel que soit le numéro', () => {
  const ref = forceMaul(joueur(3, 118, 70));
  for (const n of [1, 5, 9, 11, 14]) assert.strictEqual(forceMaul(joueur(n, 118, 70)), ref, 'numéro ' + n);
  assert.ok(forceMaul(joueur(14, 110, 60)) > forceMaul(joueur(4, 95, 60)), 'un ailier de 110 kg pèse plus qu\'un deuxième ligne de 95 kg');
});

test('le poids suit la masse et la technique de déblayage (bornées)', () => {
  assert.ok(forceMaul(joueur(1, 120, 60)) > forceMaul(joueur(1, 105, 60)));
  assert.ok(forceMaul(joueur(1, 110, 85)) > forceMaul(joueur(1, 110, 40)));
  assert.ok(forceMaul(joueur(1, 200, 60)) === forceMaul(joueur(1, 150, 60)), 'borné en haut');
  assert.ok(forceMaul(joueur(1, 40, 60)) === forceMaul(joueur(1, 60, 60)), 'borné en bas');
});

test('joueurs générés : même équilibre avants / trois-quarts qu\'avant la réforme (~80 / ~40), sans lire le numéro', () => {
  const sommes = { av: [], tq: [] };
  for (const graine of [1, 2, 3, 4, 5, 6]) {
    const m = new MatchEngine(graine, 4800, { personnalites: 'NEUTRE' });
    for (const j of m.equipeA.concat(m.equipeB)) {
      const base = forceMaul(j) - (j.plaquage - 60) * 0.2 - ((j.puissance ?? 60) - 60) * 0.25 - (j.car.deblayage - 55) * 0.15;
      (j.numero <= 8 ? sommes.av : sommes.tq).push(base);
    }
  }
  const moy = (t) => t.reduce((a, b) => a + b, 0) / t.length;
  assert.ok(Math.abs(moy(sommes.av) - 80) < 8, 'avants : ' + moy(sommes.av).toFixed(1));
  assert.ok(Math.abs(moy(sommes.tq) - 40) < 8, 'trois-quarts : ' + moy(sommes.tq).toFixed(1));
});

test('le déblayage existe pour tous ; explicite prioritaire ; un joueur venu avec ses attributs le tire de LUI', () => {
  const lourd = { vitesse: 50, plaquage: 85, puissance: 90, endurance: 75, decision: 60, passe: 40, jeuPied: 20, adresse: 30 };
  const m = new MatchEngine(1, 4800, { personnalites: 'NEUTRE', joueursA: { 2: { caracteristiques: { deblayage: 91 } }, 14: lourd, 4: Object.assign({}, lourd) } });
  for (const j of m.equipeA.concat(m.equipeB)) assert.ok(typeof j.car.deblayage === 'number', `${j.team}${j.numero}`);
  assert.strictEqual(m.equipeA.find((j) => j.numero === 2).car.deblayage, 91);
  assert.strictEqual(m.equipeA.find((j) => j.numero === 14).car.deblayage, m.equipeA.find((j) => j.numero === 4).car.deblayage,
    'mêmes attributs propres = même déblayage au 4 et au 14');
});

test('aptitude : un bon déblayeur s\'engage plus volontiers au regroupement (60 ou absent = inchangé)', () => {
  const p = profilePour(3);
  assert.strictEqual(appliquerAptitudes(p, { deblayage: 60 }), p);
  assert.ok(appliquerAptitudes(p, { deblayage: 90 }).ruck > p.ruck);
  assert.ok(appliquerAptitudes(p, { deblayage: 25 }).ruck < p.ruck);
});

// Tendance en match : un paquet d'avants lourd et bon déblayeur perd moins de ballons au ruck et gagne plus de mauls qu'un paquet
// léger, toutes choses égales par ailleurs (mêmes graines). Le moteur tranche chaque regroupement : aucun résultat n'est écrit.
test('tendance en match : un pack lourd et bon déblayeur concède moins de turnovers que le même pack léger', () => {
  const pack = (masse, deblayage) => { const o = {}; for (let n = 1; n <= 8; n++) o[n] = { caracteristiques: { masse, deblayage } }; return o; };
  let lourd = 0, leger = 0;
  for (const graine of [1, 2, 3, 4, 5, 6, 7, 8]) {
    for (const [cfg, ajout] of [[pack(122, 85), (v) => { lourd += v; }], [pack(98, 35), (v) => { leger += v; }]]) {
      const m = new MatchEngine(graine, 4800, { personnalites: 'NEUTRE', joueursA: cfg });
      for (let t = 0; t < 2400; t += 0.1) m.tick(0.1);
      ajout(m.stats.A.turnoversConcedes);
    }
  }
  console.log(`     turnovers concédés par A sur 8 graines (40 min) : pack lourd ${lourd}, pack léger ${leger}`);
  assert.ok(lourd < leger, 'lourd < léger');
});

console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
