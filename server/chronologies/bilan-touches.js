// Lire les lignes JSON de TRACER_TOUCHES=1 node server/chronologies/comparer.js.
'use strict';
const assert = require('node:assert/strict');
const readline = require('node:readline');
async function bilan() {
  const graines = new Set();
  const causes = ['penaltouche','direct','rebond','CINQUANTE_VINGT_DEUX','porte','PLAQUE_EN_TOUCHE'];
  console.log(['graine','score_A','score_B','essais','passes','rucks','scrums','kicks','penalitesConcedees',
    'accordees','rapides','lineouts','lancers','sans_lancer_ni_rapide',...causes].join(';'));
  for await (const ligne of readline.createInterface({input:process.stdin,crlfDelay:Infinity})) {
    if (!ligne.trim()) continue;
    const {graine,score,stats,touches} = JSON.parse(ligne);
    assert.ok(!graines.has(graine) && Array.isArray(touches));
    graines.add(graine);
    const total = k => stats.A[k] + stats.B[k];
    const comptees = touches.filter(t => t.comptee);
    assert.equal(comptees.length,total('lineouts'));
    assert.ok(touches.every(t => causes.includes(t.cause) && !(t.rapide && t.lancer)));
    console.log([graine,score.A,score.B,...['essais','passes','rucks','scrums','kicks','penalitesConcedees'].map(total),
      touches.length,touches.filter(t => t.rapide).length,comptees.length,touches.filter(t => t.lancer).length,
      touches.filter(t => !t.lancer && !t.rapide).length,
      ...causes.map(c => comptees.filter(t => t.cause === c).length)].join(';'));
  }
  assert.ok(graines.size);
}
bilan().catch(e => { console.error(e); process.exitCode = 1; });
