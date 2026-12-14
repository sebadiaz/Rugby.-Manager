'use strict';
// Parcours dans le bundle du navigateur avec un DOM minimal, sans rendu graphique.
const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const lire = nom => fs.readFileSync(__dirname+'/../docs/situations/'+nom,'utf8');
const html = lire('index.html');
const element = () => ({
  value:'',options:[],checkValidity(){return true;},
  replaceChildren(...opts){this.options=opts;this.value=opts[0]?.value ?? '';},
  get selectedOptions(){return this.options.filter(o=>o.value===this.value);}
});
const els = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,element()]));
els.variante.replaceChildren({value:'base',text:'Référence'},{value:'fatigue',text:'Fatigue'});
els.duree.value='0';
els.terrain.getContext=()=>new Proxy({},{get:()=>()=>{}});
const w = vm.createContext({console,URLSearchParams,location:{search:'?scene=118074-15001518&graine=7&demi=2691-9'},
  document:{getElementById:id=>els[id],createElement:element},
  Option:class{constructor(text,value){this.text=text;this.value=value;}},clearInterval:()=>{}});
w.window=w;
for (const [,f] of html.matchAll(/<script src="([^"]+)"/g)) vm.runInContext(lire(f),w,{filename:f});
assert.equal(els.demi.value,'2691-9');
assert.match(els.profil.textContent,/Wigglesworth/);
assert.equal(els.temoin.hidden,false);
for(let i=0;i<60;i++) els.pas.onclick();
assert.match(els.effet.textContent,/625 observations/);
assert.match(els.effet.textContent,/choix du 9 · passe/);
assert.ok(els.intentions.options.some(o=>o.textContent.includes('Passe vers le n°7')));
assert.ok(els.intentionsBase.options.some(o=>o.textContent.includes('Course')));
els.curseur.oninput({target:{value:0}});
assert.doesNotMatch(els.effet.textContent,/625 observations/);
assert.match(els.effet.textContent,/en attente/);
els.variante.value='fatigue';
els.variante.onchange();
assert.equal(els.demi.value,'');
assert.equal(els.effet.hidden,true);
console.log('OK style et témoin, retour en arrière, séparation des variantes');
// Le 9 peut aussi annoncer une touche. Son champ numérique « sortie » ne
// contient aucun ajustement du profil et ne doit pas masquer la lecture.
els.demi.value='21626-9';
els.demi.onchange();
const lancer = w.RugbyRejeu.lancer;
w.RugbyRejeu.lancer = (...args) => {
  const partie = lancer(...args);
  const tick = partie.m.tick.bind(partie.m);
  partie.m.tick = dt => {
    const resultat = tick(dt);
    partie.m._pilote.agents.find(a=>a.id==='A9').events.push({type:'LINEOUT_CALLED',sortie:0.5,t:partie.m.tempsMatch});
    return resultat;
  };
  return partie;
};
els.reset.onclick();
els.pas.onclick();
assert.match(els.effet.textContent,/en attente/);
console.log('OK annonce de touche ignorée par la comparaison des rucks');
assert.equal(els.probas.options.length,3);
assert.equal(els.metres.textContent,69);
els.rx.value='22';
els.rx.oninput();
assert.equal(els.metres.textContent,22);
els.copierR.onclick();
assert.equal(els.metres.textContent,69);
console.log('OK réglage du ruck et rappel des coordonnées de la scène');

w.RugbyRejeu.lancer = lancer;
const catalogue = fs.readFileSync(__dirname+'/chronologies/relais.jsonl','utf8');
els.importer.files = [{size:Buffer.byteLength(catalogue),text:async()=>catalogue}];
els.importer.onchange({target:els.importer}).then(()=>{
  assert.equal(els.message.textContent,'20 scènes chargées.');
  console.log('OK import des 10 paires de sorties du 9');
}).then(async()=>{
  const text = fs.readFileSync(__dirname+'/chronologies/coordination.jsonl','utf8');
  const scenes = text.trim().split('\n').map(l=>JSON.parse(l));
  assert.equal(scenes.length,312);
  await els.importer.onchange({target:{files:[{size:Buffer.byteLength(text),text:async()=>text}]}});
  assert.equal(els.message.textContent,'312 scènes chargées.');
  const {lancer} = require('../docs/situations/rejouer.js');
  for (const [i,s] of scenes.entries()) {
    assert.equal(s.porteur, i%2 ? 10 : 8);
    assert.equal(s.acteur,scenes[i-i%2].acteur);
    const {m} = lancer(s);
    assert.ok(m.equipeA.find(j=>j.numero===s.porteur).auSol>0,s.id);
    m.tick(0.1);
  }
  console.log('OK import et démarrage des 156 paires avec dernier porteur au sol');
}).then(async()=>{
  const text = fs.readFileSync(__dirname+"/chronologies/valeur.jsonl","utf8");
  await els.importer.onchange({target:{files:[{size:Buffer.byteLength(text),text:async()=>text}]}});
  assert.equal(els.message.textContent,"42 scènes chargées.");
  const scenes = text.trim().split("\n").map(l=>JSON.parse(l));
  for (const [i,s] of scenes.entries()) {
    const a = scenes[i-i%2];
    assert.equal(s.acteur,a.acteur);
    assert.equal(s.porteur,a.porteur);
    assert.equal(s.suite[0][2],i%2 ? "course" : "passe");
    lancer(s).m.tick(0.1);
  }
  console.log("OK import et démarrage des 21 paires passe et course");
}).then(async()=>{
  const text = fs.readFileSync(__dirname+'/chronologies/horizons.jsonl','utf8');
  await els.importer.onchange({target:{files:[{size:Buffer.byteLength(text),text:async()=>text}]}});
  assert.equal(els.message.textContent,'72 scènes chargées.');
  assert.match(els.lien.textContent,/Départ 1\/3/);
  const scenes = text.trim().split('\n').map(l=>JSON.parse(l));
  for (const [i,s] of scenes.entries()) {
    const a = scenes[i-i%3];
    assert.equal(s.acteur,a.acteur);
    assert.equal(s.id.split('-')[0],a.id.split('-')[0]);
    if (i%3) assert.ok(s.t>scenes[i-1].t);
    const {m} = lancer(s);
    for (let k=0;k<10;k++) m.tick(0.1);
  }
  console.log('OK import et première seconde des 24 séquences à trois départs');
}).then(async()=>{
  const text = fs.readFileSync(__dirname+'/chronologies/motifs.jsonl','utf8');
  await els.importer.onchange({target:{files:[{size:Buffer.byteLength(text),text:async()=>text}]}});
  assert.equal(els.message.textContent,'68 scènes chargées.');
  assert.match(els.lien.textContent,/Motif 121212/);
  const scenes = text.trim().split('\n').map(l=>JSON.parse(l));
  assert.equal(new Set(scenes.map(s=>s.id.split('-')[0])).size,16);
  for (const s of scenes) {
    const {m} = lancer(s);
    for (let k=0;k<10;k++) m.tick(0.1);
  }
  console.log('OK import et première seconde des 68 départs de motifs');
}).then(async()=>{
  const text = fs.readFileSync(__dirname+'/chronologies/adaptation.jsonl','utf8');
  await els.importer.onchange({target:{files:[{size:Buffer.byteLength(text),text:async()=>text}]}});
  assert.equal(els.message.textContent,'60 scènes chargées.');
  const scenes = text.trim().split('\n').map(l=>JSON.parse(l));
  assert.equal(new Set(scenes.map(s=>s.id.split('-')[0])).size,20);
  for (const [i,s] of scenes.entries()) {
    if (i%3) assert.ok(s.x<=scenes[i-1].x && s.t>scenes[i-1].t);
    const {m} = lancer(s);
    for (let k=0;k<10;k++) m.tick(0.1);
  }
  console.log('OK import et première seconde des 60 départs après stagnation');
}).catch(err=>{console.error(err); process.exitCode=1;});
