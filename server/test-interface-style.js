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
