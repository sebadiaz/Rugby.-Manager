'use strict';
// Études 136 et 137. Aucun changement de la simulation de match.
const { evaluerPasse, vitesseMs } = require('../../../engine/ai/projection.js');
const fs = require('node:fs');
const path = require('node:path');

function scene(length, gap, fraction, rating, delay) {
  const carrier = { x: 50, y: 20, vitesse: 70, car: {} };
  const receiver = { ...carrier, id: 'A10', y: carrier.y + length };
  const speed = vitesseMs(rating);
  const x = gap - speed * delay;
  const defender = { x: carrier.x + x, y: carrier.y + fraction * length, vitesse: rating, car: {} };
  // Le cinquième argument vide neutralise la poursuite après réception.
  const open = evaluerPasse(carrier, 1, receiver, [defender], []) !== null;
  const flight = Math.max(.12, Math.min(1, length / 20));
  const vy = length / flight;
  const y = fraction * length;
  // Distance minimale en vol, vitesses constantes, passe latérale.
  const closest = Math.max(0, Math.min(flight, (x * speed + y * vy) / (speed ** 2 + vy ** 2)));
  return { open, distance: Math.hypot(x - speed * closest, y - vy * closest), closest, flight };
}

function grid() {
  const rows = [];
  for (const length of [5, 10, 15, 20])
    for (const rating of [20, 60, 100])
      for (const fraction of [.25, .50, .75])
        for (let i = 0; i <= 80; i++) {
          const gap = 2 + i / 8;
          const states = [0, .1, .2, .3, .4, .5].map(t => scene(length, gap, fraction, rating, t));
          rows.push({length, rating, fraction, gap, states});
        }
  return rows;
}

function report(rows) {
  const output = ['longueur,note,position,delai_ms,rayon,total,ouvert_initial,ferme_au_lacher,ferme_au_moins_une_fois,rouvert,ouvert_au_lacher,proximite_si_ouvert,loin_si_ferme'];
  const groups = new Map();
  for (const r of rows) {
    for (const key of ['tous,tous,tous', r.length+',tous,tous', 'tous,'+r.rating+',tous',
      'tous,tous,'+r.fraction, [r.length,r.rating,r.fraction].join(',')]) {
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r.states);
    }
  }
  for (const [key, items] of groups) {
    for (let i = 0; i < 6; i++) for (const radius of [1, 1.5, 2]) {
      const initial = items.filter(s => s[0].open);
      const lost = initial.filter(s => !s[i].open);
      const ever = initial.filter(s => s.slice(0,i+1).some(v => !v.open));
      const open = items.filter(s => s[i].open);
      const near = open.filter(s => s[i].distance <= radius);
      const far = items.filter(s => !s[i].open && s[i].distance > radius);
      output.push([key,100*i,radius,items.length,initial.length,lost.length,ever.length,
        ever.length-lost.length,open.length,near.length,far.length].join(','));
    }
  }
  return output.join('\n') + '\n';
}
if (require.main === module) fs.writeFileSync(path.join(__dirname, 'fenetre.csv'), report(grid()));
module.exports = {scene, grid, report};
