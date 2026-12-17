'use strict';
// Comparer le premier geste après ruck à celui des autres demis de mêlée.
// Le poids de 100 observations de référence et le plafond de 2 m sont expérimentaux.
function styleRuck(cle, zones) {
  if (!/^\d+-9$/.test(cle) || !zones) return null;
  const bandes = {};
  const gestes = {PASS:'rp', RUN:'rc', KICK:'rk'};
  for (const zone of ['0-22','23-50','51-77','78-100']) {
    const table = zones[zone];
    const fiche = table?.[cle];
    if (!fiche) continue;
    const autres = {rp:0,rc:0,rk:0};
    for (const [k,v] of Object.entries(table)) {
      if (k === cle || !k.endsWith('-9')) continue;
      for (const g of Object.values(gestes)) autres[g] += v[g] ?? 0;
    }
    const total = f => (f.rp ?? 0)+(f.rc ?? 0)+(f.rk ?? 0);
    const n = total(fiche), ref = total(autres);
    if (!n || !ref) continue;
    // Une occurrence rare ne doit pas suffire à saturer le bonus.
    const limite = 2 * Math.min(1,n/100);
    const bonus = {};
    for (const [action,g] of Object.entries(gestes)) {
      const p = autres[g]/ref;
      const taux = ((fiche[g] ?? 0)+100*p)/(n+100);
      bonus[action] = p ? Math.max(-limite,Math.min(limite,3*Math.log(taux/p))) : 0;
    }
    bandes[zone] = {cle,zone,n,bonus};
  }
  return Object.keys(bandes).length ? bandes : null;
}

function zoneRuck(x,sens) {
  const d = sens === 1 ? x : 100-x;
  if (!Number.isFinite(d) || d < 0 || d > 100) return null;
  return d <= 22 ? '0-22' : d <= 50 ? '23-50' : d < 78 ? '51-77' : '78-100';
}
module.exports = {styleRuck,zoneRuck};
