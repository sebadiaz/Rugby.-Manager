// RM4-G77 et G78 — Duel au contact et crochet (doc 20, centres) : le porteur échappe au plaquage par ses APPUIS (agilité) et le casse par son
// ÉQUILIBRE, pas seulement par sa vitesse. Le moteur tranche ; termes centrés sur la moyenne ; aucun numéro lu.
'use strict';
const assert = require('assert');
const { MatchEngine, echappeAuContact } = require('../engine/rugby-engine.js');

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); }
}
const p = (numero, agilite, equilibre) => ({ numero, car: { agilite, equilibre } });

test('rien n\'est scripté : mêmes appuis et même équilibre = même avantage, quel que soit le numéro', () => {
  const ref = echappeAuContact(p(13, 80, 70));
  for (const n of [1, 4, 9, 12, 15]) assert.strictEqual(echappeAuContact(p(n, 80, 70)), ref);
});

test('centré et borné : un porteur moyen n\'y gagne rien ; agilité et équilibre aident ; ±15 au plus ; absent = 0', () => {
  assert.strictEqual(echappeAuContact(p(10, 55, 61)), 0);
  assert.ok(echappeAuContact(p(10, 85, 61)) > 0 && echappeAuContact(p(10, 30, 61)) < 0);
  assert.ok(echappeAuContact(p(10, 55, 90)) > 0);
  assert.strictEqual(echappeAuContact(p(10, 100, 100)), 15);
  assert.strictEqual(echappeAuContact(p(10, 0, 0)), -15);
  assert.strictEqual(echappeAuContact({ numero: 10 }), 0);
});

test('les caractéristiques existent pour tous ; explicite prioritaire ; un joueur venu avec ses attributs les tire de LUI', () => {
  const vif = { vitesse: 88, plaquage: 50, puissance: 45, endurance: 70, decision: 70, passe: 60, jeuPied: 40, adresse: 40 };
  const m = new MatchEngine(1, 4800, { personnalites: 'NEUTRE', joueursA: { 13: { caracteristiques: { agilite: 93 } }, 3: vif, 12: Object.assign({}, vif) } });
  for (const j of m.equipeA.concat(m.equipeB)) for (const k of ['agilite', 'equilibre']) assert.ok(typeof j.car[k] === 'number', `${j.team}${j.numero}.${k}`);
  assert.strictEqual(m.equipeA.find((j) => j.numero === 13).car.agilite, 93);
  const a3 = m.equipeA.find((j) => j.numero === 3).car, a12 = m.equipeA.find((j) => j.numero === 12).car;
  assert.strictEqual(a3.agilite, a12.agilite, 'mêmes attributs = même agilité au 3 et au 12');
  assert.strictEqual(a3.equilibre, a12.equilibre);
});

// Tendance : mêmes graines, mêmes joueurs ; seuls les appuis et l'équilibre des trois-quarts de A changent. Des trois-quarts
// insaisissables battent plus de défenseurs que des trois-quarts aux appuis lourds. Le moteur tranche chaque duel.
test('tendance en match : des trois-quarts aux bons appuis battent plus de défenseurs (mêmes graines)', () => {
  const lignes = (agilite, equilibre) => { const o = {}; for (let n = 9; n <= 15; n++) o[n] = { caracteristiques: { agilite, equilibre } }; return o; };
  let vifs = 0, lourds = 0;
  for (const graine of [1, 2, 3, 4, 5, 6, 7, 8]) {
    for (const [cfg, ajout] of [[lignes(90, 75), (v) => { vifs += v; }], [lignes(30, 45), (v) => { lourds += v; }]]) {
      const m = new MatchEngine(graine, 4800, { personnalites: 'NEUTRE', joueursA: cfg });
      for (let t = 0; t < 2400; t += 0.1) m.tick(0.1);
      ajout(m.stats.A.defenseursBattus);
    }
  }
  console.log(`     défenseurs battus par A sur 8 graines (40 min) : appuis vifs ${vifs}, appuis lourds ${lourds}`);
  assert.ok(vifs > lourds * 1.2, 'vifs > lourds de plus de 20 %');
});

// G78 — CROCHET décidé par le porteur (open-play.lireCrochet).
const { lireCrochet } = require('../engine/ai/open-play.js');
const vu = (x, y) => ({ lastSeen: { x, y }, age: 0.1, vx: 0, vy: 0 });
const porteur = (agilite, crochet, y = 35) => ({ x: 50, y, gestes: { crochet }, car: { agilite } });

test('G78 : face à un défenseur isolé, le porteur qui maîtrise le geste crochète du côté libre', () => {
  const c = lireCrochet(porteur(80, 2), 1, [vu(54, 34), vu(70, 10), vu(72, 60)], 4);
  assert.ok(c && c.crochet && c.decalage > 0, 'crochet vers +y, à l\'opposé de l\'épaule du défenseur');
  const g = lireCrochet(porteur(80, 2), 1, [vu(54, 36), vu(70, 10), vu(72, 60)], 4);
  assert.ok(g && g.decalage < 0, 'défenseur de l\'autre côté : crochet vers -y');
});

test('G78 : pas de crochet sans le geste, face à deux défenseurs serrés, ou vers la touche', () => {
  assert.strictEqual(lireCrochet(porteur(80, 0), 1, [vu(54, 34)], 4), null, 'geste non maîtrisé');
  assert.strictEqual(lireCrochet(porteur(80, 2), 1, [vu(54, 34), vu(55, 37)], 4), null, 'deux défenseurs devant');
  assert.strictEqual(lireCrochet(porteur(80, 2), 1, [vu(54, 34), vu(56, 31)], 4), null, 'défenseur non isolé (partenaire à 3,6 m)');
  assert.strictEqual(lireCrochet(porteur(80, 2, 66), 1, [vu(54, 65)], 4), null, 'crochet vers la touche refusé');
});

test('G78 : l\'amplitude du crochet suit l\'agilité ; même scène et mêmes qualités = même choix (aucun numéro lu)', () => {
  const vif = lireCrochet(porteur(90, 3), 1, [vu(54, 34)], 4), moyen = lireCrochet(porteur(60, 1), 1, [vu(54, 34)], 4);
  assert.ok(vif.decalage > moyen.decalage);
  assert.ok(vif.decalage <= 3);
});

test('moteur : le geste crochet se déduit de l\'agilité (explicite prioritaire)', () => {
  const m = new MatchEngine(1, 4800, { personnalites: 'NEUTRE', joueursA: { 1: { gestes: { crochet: 3 } } } });
  assert.strictEqual(m.equipeA.find((j) => j.numero === 1).gestes.crochet, 3);
  for (const j of m.equipeA.concat(m.equipeB)) assert.ok(Number.isInteger(j.gestes.crochet));
});

console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
