'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {styleRuck,zoneRuck} = require('../engine/ai/style-ruck');
const {lancer} = require('../docs/situations/rejouer');
const window = {};
for (const nom of ['zones','catalogue']) vm.runInNewContext(
  fs.readFileSync(__dirname+'/../docs/situations/'+nom+'.js','utf8'),{window});
const zones = window.sortiesRuck;
const faf = '21626-9';
assert.equal(styleRuck('21626-10',zones),null);
assert.equal(styleRuck('0000-9',zones),null);
for (const [x,zone] of [[0,'0-22'],[22,'0-22'],[23,'23-50'],[50,'23-50'],[51,'51-77'],[78,'78-100'],[100,'78-100']]) {
  assert.equal(zoneRuck(x,1),zone);
  assert.equal(zoneRuck(100-x,-1),zone);
}
assert.equal(zoneRuck(undefined,1),null);
const bande = styleRuck(faf,zones)['23-50'];
assert.equal(bande.n,458);
assert.ok(bande.bonus.RUN > bande.bonus.KICK && bande.bonus.KICK > 0 && bande.bonus.PASS < 0);
const echantillon = n => styleRuck('1-9',{'0-22':{'1-9':{rc:n},'2-9':{rp:90,rk:9,rc:1},'3-8':{rc:2000}}})['0-22'];
assert.ok(echantillon(1).bonus.RUN < echantillon(1000).bonus.RUN);
assert.ok(echantillon(1).bonus.RUN <= 0.02);
assert.equal(echantillon(1000).bonus.RUN,2);
assert.equal(echantillon(1000).bonus.PASS,-2);

function rejouer(id,cle) {
  const scene = window.scenesReelles.find(s => s.id === id);
  const {m,journal} = lancer(scene,7,'base',cle ? {cle,zones} : null);
  for (let i=0;i<70;i++) m.tick(.1);
  const faits = m._pilote.agents.flatMap(a=>a.events.filter(e=>e.type==='OPEN_PLAY_CHOSEN' && e.sortie));
  assert.equal(faits.length,cle ? 1 : 0);
  assert.ok(faits.every(e=>e.agent==='A9' && e.sortie.cle===cle));
  const e = m._pilote.agents.find(a=>a.id==='A9').events.find(e=>e.type==='OPEN_PLAY_CHOSEN');
  assert.ok(e.projection);
  const options = e.options.map(o=>[o.action,o.vers,o.kick,+(o.valeur-(o.bonusRuck||0)).toFixed(8)]).sort();
  return {options,choix:e.action,vers:e.vers,passe:journal.find(e=>e.type==='PASSE')?.t};
}

for (const [id,cle,avant,apres] of [
  ['118132-16144038',faf,'PASS','RUN'],
  ['118074-15001518','2691-9','RUN','PASS'],
  ['118011-14394650',faf,'KICK','KICK']
]) {
  const base = rejouer(id,null), style = rejouer(id,cle);
  assert.deepEqual(base.options,style.options,'mêmes possibilités physiques');
  assert.equal(base.choix,avant);
  assert.equal(style.choix,apres);
  if (cle==='2691-9') {
    assert.equal(base.passe,undefined);
    assert.equal(style.vers,7);
    assert.equal(style.passe,5.9);
  }
  if (id==='118132-16144038') {
    assert.equal(base.passe,5.9);
    assert.equal(style.passe,6);
    assert.deepEqual(rejouer(id,cle),style);
  }
  console.log('OK',id,avant,apres,'première passe',base.passe,style.passe);
}
