'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const {MatchEngine} = require('../../engine/rugby-engine');
const {configGOAP} = require('../../engine/ai/goap-mode');
const window = {};
vm.runInNewContext(fs.readFileSync(__dirname+'/../../docs/situations/zones.js','utf8'),{window});
const graine = Number(process.argv[2]);
const cle = process.argv[3] || '21626-9';
if (!Number.isSafeInteger(graine) || graine < 1 || !require('../../engine/ai/style-ruck').styleRuck(cle,window.sortiesRuck)) {
  throw Error('Indiquer une graine positive et un identifiant de demi de mêlée connu');
}
const config = configGOAP(null,{agent:{profilsRuck:{A9:cle},zonesRuck:window.sortiesRuck}});
const m = new MatchEngine(graine,4800,config);
m.jouerJusquAuSifflet(0.1);
const {score,stats} = m.getState();
const choix = m._pilote.agents.find(a=>a.id==='A9').events.filter(e=>e.type==='OPEN_PLAY_CHOSEN' && e.sortie);
const modifie = choix.filter(e=>{
  const premier = e.options.reduce((a,b)=>a.valeur-(a.bonusRuck||0) >= b.valeur-(b.bonusRuck||0) ? a : b);
  return premier.action !== e.action;
});
console.log(JSON.stringify({graine,cle,score,stats,lectures:choix.length,changements:modifie.length,
  erreurs:m._pilote.agents.reduce((n,a)=>n+(a.errors||0),0)}));
