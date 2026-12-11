'use strict';
// Diagnostic en lecture seule. Usage : node rugby-scenes.cjs /chemin/du/depot > rugby-scenes.csv
const path = require('node:path');
const assert = require('node:assert/strict');
const repo = path.resolve(process.argv[2] || '.');
const { createScenarioEngine } = require(path.join(repo,'server/v4/scenario-harness.js'));
const { configGOAP } = require(path.join(repo,'engine/ai/goap-mode.js'));
const id = j => j ? j.team+j.numero : '';
const seeds=[3,5,7];
function scene(team, seed, phase, positions) {
  const opp=team==='A'?'B':'A', s=team==='A'?1:-1;
  const players=[team,opp].flatMap((t, i)=>Array.from({length:15},(_,n)=>{
    const number=n+1, [dx,y]=positions[(i?'D':'A')+number] || [i?24:-24,5+3*n];
    return {id:t+number, team:t, number, x:50+s*dx,y};
  }));
  const m=createScenarioEngine({id:'LABO',seed,phase,setup:{possession:team,players,ball:{x:50,y:35,carrier:team+8}}},{strict:true,config:configGOAP()});
  assert.equal(m.aiMode,'GOAP');
  m._pilote = m._fabriquePilote(m);
  assert.equal(m._pilote.agents.length,30);
  const a=n=>m[('equipe'+team)].find(j=>j.numero===n), d=n=>m[('equipe'+opp)].find(j=>j.numero===n);
  return {m,a,d,s,team,opp};
}
function hook(m, method, fn) {
  const base=m[method];
  assert.equal(typeof base,'function');
  m[method]=function(...args) {return fn(base.bind(this), ...args)};
}
const num=x=>Number.isFinite(x)?+x.toFixed(3):'';
const rows=[], trace=[];
for(const team of ['A','B']) for(const seed of seeds) {
  for(const distance of [0.8,12]) {
    const {m,a,d}=scene(team,seed,'RUCK',{A8:[0,35], A6:[-distance,35.35], D7:[0.7,35]});
    const p=d(7), support=a(6), pt=m.ruckPoint, ag=m._pilote.agents.find(g=>g.agent.team===p.team && g.agent.numero===7);
    p.car.grattage=85;
    p.solVisuel=0.6; // état initial explicite : plaqueur pas encore relevé
    let mains='', liaison='', premiereLiaisonAtt='', demande='', but='', avantReleve=false, appels=0;
    hook(m,'_contesterAuRuck',(real,j)=>{
      const r=real(j);
      if(j===p){appels++; if(demande===''){demande=+m.tempsMatch.toFixed(2);but=ag.goal;} if(r && mains===''){mains=+m.tempsMatch.toFixed(2); avantReleve=p.solVisuel>0;}}
      return r;
    });
    let tick=0, eventIndex = m.events.at(-1)?.id ?? 0;
    function snap() {
      const events=m.events.filter(e=>e.id>eventIndex);
      if(events.length) eventIndex=events.at(-1).id;
      trace.push({attaque:team,graine:seed,soutien_dx_initial:distance,t:num(m.tempsMatch),phase:m.phase,possession:m.possession,
        point_x:pt.x,point_y:pt.y,plaqueur:id(p),def_x:num(p.x),def_y:num(p.y),relevage_restant:num(p.solVisuel),soutien:id(support),
        soutien_x:num(support.x),soutien_y:num(support.y),soutien_lie:m._estLieAuRuck(support),but:ag.goal ?? '',
        action:ag.executor.current?.name ?? '',demande_mains:!!m._intentionsAgents?.get(id(p))?.contester,
        demande_liaison:!!m._intentionsAgents?.get(id(p))?.lier,mains:m._estContestataire(p),lie:m._estLieAuRuck(p),
        evenements:events.map(e=>e.type).join('|')});
    }
    snap();
    while(m.phase==='RUCK' && m.ruckPoint===pt && tick++<80){
      m.tick(.1);
      const t=+m.tempsMatch.toFixed(2);
      snap();
      if(liaison===''&&m._estLieAuRuck(p)) liaison=t;
      if(premiereLiaisonAtt===''&&m._estLieAuRuck(support)) premiereLiaisonAtt=t;
    }
    assert.equal(avantReleve,false);
    rows.push({famille:'grattage',attaque:team,graine:seed,variante:distance+'m',joueur:id(p),t_demande_mains:demande,but_demande:but,t_mains:mains,t_liaison_def:liaison,t_liaison_soutien:premiereLiaisonAtt,nb_appels_mains:appels,fin:m.phase,t_fin:num(m.tempsMatch),possession:m.possession,evenements:m.events.map(e=>e.type).slice(-5).join('|')});
  }
  for(const distance of [5.9,6.1]) {
    const {m,d}=scene(team,seed,'RUCK',{A8:[0,35],D7:[.7,35],D12:[distance,35]});
    const p=d(12), pt=m.ruckPoint;
    // Unitaire moteur : isoler la fonction appelée à la sortie, sans prétendre
    // avoir reproduit un relayeur plaqué. Le garde est debout et jamais lié.
    assert.equal(m._estLieAuRuck(p),false);
    assert.ok(m._disponiblePourPlaquer(p));
    m._imposerRecuperationRuck(pt);
    rows.push({famille:'recuperation',attaque:team,graine:seed,variante:distance+'m',joueur:id(p),distance_mesuree:num(Math.hypot(p.x-pt.x,p.y-pt.y)),lie:false,recuperation:p.ruckRecovery,disponible:m._disponiblePourPlaquer(p)});
  }
  for(const distance of [2.59,2.61]) {
    const {m,a,d,s,opp}=scene(team,seed,'PORTE',{A8:[0,35],D7:[-distance,35]});
    const p=a(8), plaqueur=d(7);
    Object.assign(p,{vitesseCourante:6,orientation:s===1?0:Math.PI});
    Object.assign(plaqueur,{vitesseCourante:3,orientation:p.orientation});
    m._pilote={avantTick(){}}; // intention injectée : test physique, pas décision GOAP
    m.setAgentIntent(team,8,{jeu:{action:'RUN'}});
    let contact=null, mesure=null;
    hook(m,'_contactPlaquageGOAP',(real,porteur,def,dist)=>{const r=real(porteur,def,dist);assert.equal(def,plaqueur);mesure=num(dist);contact=r;return r;});
    m.tick(.1);
    rows.push({famille:'portee',attaque:team,graine:seed,variante:distance+'m',joueur:id(plaqueur),distance_mesuree:mesure,contact,tentatives:m.stats[opp].tacklesAttempted,fin:m.phase,t_fin:num(m.tempsMatch),possession:m.possession,evenements:m.events.map(e=>e.type).slice(-5).join('|')});
  }
}
const out=process.argv.includes('--trace')?trace:rows;
const cols=[...new Set(out.flatMap(r=>Object.keys(r)))];
console.log(cols.join(';'));
for(const r of out) console.log(cols.map(c=>r[c]??'').join(';'));
