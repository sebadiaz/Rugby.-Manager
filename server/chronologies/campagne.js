// Comparaisons appariées. La référence et les variantes partagent scène et graine.
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const readline = require('node:readline');
const {lancer} = require('../../docs/situations/rejouer');
const variantes = ['base', 'audace', 'lecture', 'fatigue', 'occupation'];

function mesurer(scene, graine, variante, pas = 200) {
  const {m, journal} = lancer(scene, graine, variante);
  const erreurs = new Set();
  for (let i=0; i<pas; i++) {
    m.tick(0.1);
    for (const j of [...m.equipeA, ...m.equipeB]) {
      if (!Number.isFinite(j.x + j.y)) erreurs.add(j.team+j.numero+' position invalide');
    }
  }
  const {ballon, stats} = m.getState();
  if (!Number.isFinite(ballon.x+ballon.y)) erreurs.add('ballon invalide');
  if (m._pilote.agents.length !== 30) erreurs.add('effectif');
  const agents = {};
  for (const agent of m._pilote.agents) {
    const choix = [];
    let sansPlan = 0, echecs = 0;
    for (const e of agent.events) {
      if (e.type === 'NO_PLAN') sansPlan++;
      if (e.type === 'ACTION_FAILED') echecs++;
      if (e.type === 'DECISION_ERROR') erreurs.add(agent.id+' '+e.message);
      if (e.type === 'OPEN_PLAY_CHOSEN' || e.type === 'SPOKE') {
        choix.push([+e.t.toFixed(1), e.kind || e.action, e.kick || e.vers || null]);
      }
    }
    if (agent.errors) erreurs.add(agent.id+' erreur pilote');
    agents[agent.id] = {choix, sansPlan, echecs};
  }
  const actions = journal.map(e => [e.t,e.team,e.type]);
  return {variante, agents, actions, erreurs:[...erreurs], phase:m.phase,
    possession:m.possession, passes:stats.A.passes, pieds:stats.A.kicks, rucks:stats.A.rucks};
}

function comparer(base, autre) {
  const decisions = agent => JSON.stringify(agent.choix.map(c => c.slice(1)));
  const sequence = r => JSON.stringify(r.actions.map(a => a.slice(1)));
  return {
    agentsModifies:Object.keys(base.agents).filter(id => decisions(base.agents[id]) !== decisions(autre.agents[id])),
    sequenceModifiee:sequence(base) !== sequence(autre)
  };
}

async function* catalogue(fichier) {
  if (fichier) {
    const flux = readline.createInterface({input:fs.createReadStream(fichier), crlfDelay:Infinity});
    for await (const ligne of flux) if (ligne.trim()) yield JSON.parse(ligne);
  } else {
    const window = {};
    vm.runInNewContext(fs.readFileSync(__dirname+'/../../docs/situations/catalogue.js','utf8'), {window});
    yield* window.scenesReelles;
  }
}

async function main(args) {
  const [mode='types', debut='0', taille='242', graines='7', fichier] = args;
  const fixe = Number(process.env.RM_DUREE_SCENE || 0);
  if (!Number.isInteger(fixe) || fixe < 0 || fixe > 90) throw Error('Durée hors plage 1–90 s');
  const seeds = graines.split(',').map(Number);
  if (!['types','lot'].includes(mode) || !Number.isSafeInteger(+debut) || +debut<0 ||
      !Number.isSafeInteger(+taille) || +taille<1 || !seeds.every(g=>Number.isSafeInteger(g)&&g>0&&g<=999999))
    throw Error('Usage : node campagne.js [types|lot] [début] [taille] [graines 7,11] [fichier.jsonl]');
  const vus = new Set();
  let i=0, n=0;
  for await (const s of catalogue(fichier)) {
    if (mode === 'types' && vus.has(s.observation)) continue;
    vus.add(s.observation);
    if (i++ < +debut) continue;
    const duree = fixe || (['MELEE','TOUCHE'].includes(s.phase) ? 75 : 20);
    for (const graine of seeds) {
      const essais = variantes.map(v => mesurer(s,graine,v,duree*10));
      for (const essai of essais.slice(1)) Object.assign(essai, comparer(essais[0],essai));
      if (essais.some(e=>e.erreurs.length)) process.exitCode = 1;
      console.log(JSON.stringify({id:s.id, observation:s.observation, phase:s.phase, duree, graine, essais}));
      n++;
    }
    if (i >= +debut + +taille) break;
  }
  if (!n) throw Error('Sélection vide');
  console.error(n+' comparaisons, '+n*variantes.length+' simulations');
}
if (require.main === module) main(process.argv.slice(2)).catch(e=>{ console.error(e); process.exitCode=1; });
module.exports = {mesurer, comparer, catalogue, variantes};
