// Liaison au ruck (loi 15) en vrai match GOAP : le joueur DEMANDE à se lier, le moteur constate la liaison
// (debout, de son côté, au-dessus du ballon). Lié, il protège le ballon et tient sa place, mais ne le joue pas à la main :
// c'est un joueur libre qui le sort. Aucun numéro lu.
// Usage : node server/test-v4-liaison-ruck.js
'use strict';
const assert = require('assert');
const { MatchEngine } = require('../engine/rugby-engine.js');
const { configGOAP } = require('../engine/ai/goap-mode.js');

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); }
}

// Parcourt 600 s de match GOAP sur quatre graines (élargi : les grattages coupent des séquences, le seuil d'échantillon reste) et relève liaisons, sorties de ruck et immobilité des liés.
const obs = { rucks: 0, rucksAvecLie: 0, sortiesParLie: 0, sorties: 0, liesDeplaces: 0, liesObserves: 0, liesHorsRuck: 0, liesDuMauvaisCote: 0 };
for (const seed of [1, 2, 3, 4]) {
  const m = new MatchEngine(seed, 4800, configGOAP(null));
  let ruckVu = null, avecLie = false, liesAvant = new Map();
  while (m.tempsMatch < 600) {
    const avant = m.phase;
    const vus = new Set(m.events.map((e) => e.id));
    m.tick(0.1);
    const tous = [...m.equipeA, ...m.equipeB];
    if (m.phase === 'RUCK') {
      if (ruckVu !== m.ruckPoint) { ruckVu = m.ruckPoint; obs.rucks++; avecLie = false; liesAvant = new Map(); }
      for (const j of tous) {
        if (!j._lie) continue;
        if (!avecLie) { avecLie = true; obs.rucksAvecLie++; }
        obs.liesObserves++;
        if ((j.x - m.ruckPoint.x) * j.sensAttaque > 0.35) obs.liesDuMauvaisCote++;
        const p = liesAvant.get(j);
        // Seul mouvement admis : la bousculade contre les corps liés au contact (séparation des torses, 0,21 m par voisin).
        const dep = p ? Math.hypot(j.x - p.x, j.y - p.y) : 0;
        const voisinsLies = tous.filter((k) => k !== j && k._lieRuck === m.ruckPoint && Math.hypot(k.x - j.x, k.y - j.y) <= 0.6).length; // 0,6 m : le voisin qui a poussé a pu être lui-même écarté
        if (dep > 0.01 && dep > 0.21 * voisinsLies) { obs.liesDeplaces++; if (!obs.exemple) obs.exemple = [+dep.toFixed(2), voisinsLies]; }
        liesAvant.set(j, { x: j.x, y: j.y });
      }
    } else {
      // Hors ruck, aucun joueur ne reste « lié au ruck » (mêlée et maul mis à part).
      if (!['MELEE', 'MAUL'].includes(m.phase)) for (const j of tous) if (j._lieRuck && j._lie) obs.liesHorsRuck++;
      // Vraie sortie de ruck (ballon sorti ou gratté) : une pénalité sifflée au ruck puis jouée vite par un ancien lié est
      // légale (le ruck est fini) et ne compte pas.
      const sortieReelle = m.events.some((e) => !vus.has(e.id) && ['RUCK_SORTIE', 'RUCK_SORTIE_9', 'TURNOVER'].includes(e.type))
        && !m.events.some((e) => !vus.has(e.id) && /^PENALITE/.test(e.type));
      if (avant === 'RUCK' && m.phase === 'PORTE' && m.porteur && sortieReelle) {
        obs.sorties++;
        // Contre-ruck réussi (loi 15) : les défenseurs liés ont repoussé le ballon, le ruck est FINI et celui qui le ramasse de leur
        // côté n'est plus lié à rien : ce n'est pas un joueur lié qui sort le ballon d'un ruck vivant. Compté à part, pour rester visible.
        const parContreRuck = m.events.some((e) => !vus.has(e.id) && e.type === 'TURNOVER' && /Contre-ruck/.test(e.message || ''));
        if (liesAvant.has(m.porteur)) { if (parContreRuck) obs.sortiesContreRuck = (obs.sortiesContreRuck || 0) + 1; else obs.sortiesParLie++; }
      }
    }
  }
}

test('des joueurs se lient réellement au ruck (au moins un ruck sur deux)', () => {
  assert.ok(obs.rucks >= 50, `trop peu de rucks (${obs.rucks})`);
  assert.ok(obs.rucksAvecLie >= obs.rucks * 0.5, `${obs.rucksAvecLie} rucks avec un joueur lié sur ${obs.rucks}`);
});

test('un joueur lié ne sort jamais le ballon : c\'est un joueur libre qui le joue (loi 15, pas de mains dans le ruck)', () => {
  assert.ok(obs.sorties >= 50, `trop peu de sorties (${obs.sorties})`);
  assert.strictEqual(obs.sortiesParLie, 0, `${obs.sortiesParLie} sorties par un joueur lié`);
});

test('lié, il tient sa place (au plus bousculé contre un autre corps lié), de son côté du ballon ; la liaison cesse avec le ruck', () => {
  assert.ok(obs.liesObserves > 100, `trop peu d'observations (${obs.liesObserves})`);
  assert.strictEqual(obs.liesDeplaces, 0, `${obs.liesDeplaces} déplacements d'un joueur lié`);
  assert.strictEqual(obs.liesDuMauvaisCote, 0, `${obs.liesDuMauvaisCote} liés du mauvais côté du ballon`);
  assert.strictEqual(obs.liesHorsRuck, 0, `${obs.liesHorsRuck} liés au ruck hors ruck`);
});

test('LEGACY n\'est pas touché : sans intention d\'agent, personne n\'est lié au ruck', () => {
  const m = new MatchEngine(3, 4800);
  let lies = 0;
  while (m.tempsMatch < 300) { m.tick(0.1); for (const j of [...m.equipeA, ...m.equipeB]) if (j._lieRuck) lies++; }
  assert.strictEqual(lies, 0);
});

console.log(JSON.stringify(obs));
console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
