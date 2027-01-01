// Exécution hors jeu. Une ligne JSON par match pour conserver toutes les mesures.
'use strict';
const { MatchEngine } = require('../../engine/rugby-engine.js');
const { configGOAP } = require('../../engine/ai/goap-mode.js');
const n = Number(process.argv[2] || 10);
const debut = Number(process.argv[3] || 1);
if (!Number.isSafeInteger(n) || n < 1 || !Number.isSafeInteger(debut)) throw Error('Usage : node comparer.js [nombre] [première graine]');
const matchs = [];
for (let i = 0; i < n; i++) {
  const graine = debut + i;
  const moteur = new MatchEngine(graine, 4800, configGOAP());
  const touches = process.env.TRACER_TOUCHES === "1" ? require("./origines-touches").observer(moteur) : undefined;
  moteur.jouerJusquAuSifflet(0.1);
  const {score, stats, tempsJeuEffectif} = moteur.getState();
  matchs.push(stats);
  console.log(JSON.stringify({graine, score, stats, tempsJeuEffectif, touches}));
}
const {reperes, distribution} = require('./reperes');
for (const [cle, reel] of Object.entries(reperes)) {
  const valeurs = matchs.map(s => s.A[cle] + s.B[cle]);
  if (!valeurs.every(Number.isFinite)) throw Error('Compteur absent : ' + cle);
  const moyenne = valeurs.reduce((a,b) => a+b, 0) / n;
  console.error(cle, 'moyenne GOAP', moyenne.toFixed(1), 'Q1/médiane/Q3 GOAP', distribution(valeurs), 'réel', reel);
}
