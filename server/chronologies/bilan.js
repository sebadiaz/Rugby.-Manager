// Lire la sortie de campagne.js en flux pour ne pas retenir les 30 traces par essai.
'use strict';
const readline = require('node:readline');
const {variantes} = require('./campagne');
const entete = ['scene','situation','graine','secondes','variante','evenements','premier_evenement_s',
  'sequence_modifiee','agents_choix_modifies','passes_A','pieds_A','rucks_A','phase_finale',
  'possession_finale','agent_sans_plan_max','sans_plan_max','echecs_actions','erreurs'];
function ligne(s,e) {
  const joueurs = Object.entries(e.agents);
  const [id,agent] = joueurs.reduce((a,b)=>a[1].sansPlan >= b[1].sansPlan ? a : b);
  return [s.id,s.observation,s.graine,s.duree,e.variante,e.actions.length,e.actions[0]?.[0] ?? '',
    e.sequenceModifiee == null ? '' : Number(e.sequenceModifiee), (e.agentsModifies||[]).join(' '),
    e.passes,e.pieds,e.rucks,e.phase,e.possession,agent.sansPlan ? id : '',agent.sansPlan,
    joueurs.reduce((total,[,a])=>total+a.echecs,0),e.erreurs.length];
}
async function bilan() {
  const compte = Object.fromEntries(variantes.map(v=>[v,{sequences:0,choix:0,sansEvenement:0,erreurs:0}]));
  const csv = champs => console.log(champs.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';'));
  csv(entete);
  let n = 0;
  for await (const l of readline.createInterface({input:process.stdin,crlfDelay:Infinity})) {
    if (!l.trim()) continue;
    const s = JSON.parse(l);
    if (!Number.isInteger(s.duree) || s.essais.map(e=>e.variante).join() !== variantes.join()) throw Error('Essai incomplet '+s.id);
    for (const e of s.essais) {
      const c = compte[e.variante];
      if (e.sequenceModifiee) c.sequences++;
      if (e.agentsModifies?.length) c.choix++;
      if (e.actions.length === 0) c.sansEvenement++;
      c.erreurs += e.erreurs.length;
      csv(ligne(s,e));
    }
    n++;
  }
  if (!n) throw Error('Aucun essai');
  console.error(n+' scènes appariées', compte);
}
if (require.main === module) bilan().catch(e=>{ console.error(e); process.exitCode=1; });
module.exports = {ligne};
