// Vol d'un tir au but (transformation, pénalité) : le ballon que le joueur VOIT doit dire la vérité du moteur.
// Réussi : il passe ENTRE les poteaux (5,6 m d'écart) et AU-DESSUS de la barre (3 m). Raté : il passe à côté.
// Le tirage de l'issue a été avancé au moment de la frappe : le déroulé du match ne doit pas changer.
// Usage : node server/test-vol-tir-au-but.js
'use strict';
const assert = require('assert');
const { MatchEngine } = require('../engine/rugby-engine.js');

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); }
}

const HAUTEUR_RENDU_TIR = 8; // le rendu multiplie la hauteur relative par 8 m pendant un tir au but (renderer.js, hauteurVol)

test('chaque tir au but passe la ligne entre les poteaux et au-dessus de la barre s\'il est réussi, à côté s\'il est raté', () => {
  let tirs = 0, reussis = 0, rates = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const m = new MatchEngine(seed, 2400);
    let prev = null;
    while (m.phase !== 'TERMINE' && m.tempsMatch < 2400) {
      m.tick(0.1);
      const tir = (m.phase === 'TRANSFORMATION' || m.phase === 'PENALITE_TIR') && m.ballonEnVol;
      if (!tir) { prev = null; continue; }
      const ligne = m.ballonVolX > 50 ? 100 : 0;
      if (prev && (prev.x - ligne) * (m.ballonVolX - ligne) <= 0) {
        const f = (ligne - prev.x) / (m.ballonVolX - prev.x);
        const y = prev.y + (m.ballonVolY - prev.y) * f;
        const h = (prev.h + (m.ballonVolHauteur - prev.h) * f) * HAUTEUR_RENDU_TIR;
        const entre = Math.abs(y - 35) < 2.8 && h > 3;
        tirs++;
        if (m._issueTir.ok) { reussis++; assert.ok(entre, `tir réussi qui ne passe pas entre les poteaux au-dessus de la barre (y=${y.toFixed(1)}, h=${h.toFixed(1)} m)`); }
        else { rates++; assert.ok(!entre, `tir raté qui passe pourtant entre les poteaux (y=${y.toFixed(1)}, h=${h.toFixed(1)} m)`); }
      }
      prev = { x: m.ballonVolX, y: m.ballonVolY, h: m.ballonVolHauteur };
    }
  }
  assert.ok(tirs >= 20 && reussis > 0 && rates > 0, `échantillon : ${tirs} tirs, ${reussis} réussis, ${rates} ratés`);
});

test('le ballon d\'un tir file au-delà de la ligne d\'en-but (il ne s\'arrête pas au pied des poteaux)', () => {
  // Le vol est échantillonné tous les 0,1 s : le dernier point vu d'un tir tombe entre ~1 et 6 m derrière la ligne.
  // Chaque tir doit franchir la ligne ; sur plusieurs graines, au moins un doit être vu loin derrière.
  let xMax = 0, tirs = 0;
  for (const seed of [1, 2, 3, 4]) {
    const m = new MatchEngine(seed, 2400);
    let cur = null;
    while (m.phase !== 'TERMINE' && m.tempsMatch < 2400) {
      m.tick(0.1);
      if (m.phase === 'TRANSFORMATION' && m.ballonEnVol) cur = Math.max(cur === null ? -99 : cur, m.ballonVolX > 50 ? m.ballonVolX - 100 : -m.ballonVolX);
      else if (cur !== null) { tirs++; assert.ok(cur > 0, `tir arrêté avant la ligne (${cur.toFixed(1)} m)`); xMax = Math.max(xMax, cur); cur = null; }
    }
  }
  assert.ok(tirs >= 10 && xMax > 5, `${tirs} tirs ; le ballon dépasse la ligne de ${xMax.toFixed(1)} m au plus`);
});

console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
