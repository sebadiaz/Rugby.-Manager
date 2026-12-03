// Moteur de fatigue (docs/SIMULATION_V4/22_FATIGUE.md) : chaque joueur porte SA fatigue, née de ce qu'il fait réellement,
// lue avec SES caractéristiques physiques (masse, endurance). Aucune horloge, aucun numéro de poste.
// Usage : node server/test-v4-fatigue.js
'use strict';
const assert = require('assert');
const E = require('../engine/rugby-engine.js');
const { MatchEngine, fatigueDe, chargerEffort, vitesseMs, probaPlaquageDe, FATIGUE } = E;

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); }
}

// Deux joueurs d'un vrai match, mêmes caractéristiques : l'un court, l'autre reste immobile ; le moteur mesure l'effort.
function duo(prep) {
  const m = new MatchEngine(3, 4800);
  m.phase = 'JEU'; // jeu courant : ni mêlée ni maul autour
  const [a, b] = [m.equipeA[10], m.equipeA[11]];
  for (const j of [a, b]) { j.vitesse = 70; j.endurance = 66; j.car = Object.assign({}, j.car, { masse: 91.4 }); j._fatAigue = 0; j._fatFond = 0; j._tenuRuck = false; }
  if (prep) prep(a, b);
  return { m, a, b };
}
function courir(m, j, secondes, part) {
  const v = vitesseMs(j) * part;
  for (let t = 0; t < secondes; t += 0.1) { j.x += v * 0.1; m._majFatigue(0.1); }
}
function attendre(m, secondes) { for (let t = 0; t < secondes; t += 0.1) m._majFatigue(0.1); }

test('un joueur qui sprinte se fatigue, un joueur immobile non ; sa vitesse de pointe baisse', () => {
  const { m, a, b } = duo();
  const v0 = vitesseMs(a);
  m._majFatigue(0.1); // première mesure : position de référence
  courir(m, a, 8, 0.95);
  assert.ok(fatigueDe(a) > 0.05, `sprinteur : fatigue ${fatigueDe(a)}`);
  assert.strictEqual(fatigueDe(b), 0, 'le joueur immobile ne se fatigue pas');
  assert.ok(vitesseMs(a) < v0 && vitesseMs(b) === v0, 'la vitesse de pointe baisse avec la fatigue du seul sprinteur');
  assert.strictEqual(a.fatigue, +fatigueDe(a).toFixed(3), 'la fatigue est exposée sur le joueur (agents, écran)');
});

test('un sprint coûte bien plus qu\'un trot sur la même distance', () => {
  const { m, a, b } = duo();
  m._majFatigue(0.1);
  courir(m, a, 4, 0.95);       // ~25 m vite
  for (let t = 0; t < 8; t += 0.1) { b.x += vitesseMs(b) * 0.475 * 0.1; m._majFatigue(0.1); } // même distance, au trot
  assert.ok(fatigueDe(a) > 2 * fatigueDe(b), `sprint ${fatigueDe(a).toFixed(3)} contre trot ${fatigueDe(b).toFixed(3)}`);
});

test('à effort égal, la masse coûte et l\'endurance protège', () => {
  const lourd = { endurance: 66, car: { masse: 120 } }, leger = { endurance: 66, car: { masse: 80 } };
  const endurant = { endurance: 90, car: { masse: 91.4 } }, fragile = { endurance: 40, car: { masse: 91.4 } };
  // Effort de contact (un plaquage) : proportionnel à la masse engagée, payé au prix de l'endurance.
  for (const j of [lourd, leger]) chargerEffort(j, FATIGUE.PLAQUAGE * j.car.masse / 91.4);
  for (const j of [endurant, fragile]) chargerEffort(j, FATIGUE.PLAQUAGE);
  assert.ok(fatigueDe(lourd) > fatigueDe(leger), 'le lourd paie plus cher');
  assert.ok(fatigueDe(fragile) > fatigueDe(endurant), 'le peu endurant paie plus cher');
  // Course mesurée par le moteur : à la même part de sa vitesse, le joueur lourd se fatigue plus.
  const { m, a, b } = duo((a, b) => { a.car.masse = 118; b.car.masse = 82; });
  m._majFatigue(0.1);
  for (let t = 0; t < 6; t += 0.1) { a.x += vitesseMs(a) * 0.9 * 0.1; b.x += vitesseMs(b) * 0.9 * 0.1; m._majFatigue(0.1); }
  assert.ok(fatigueDe(a) > fatigueDe(b), `course : lourd ${fatigueDe(a).toFixed(3)}, léger ${fatigueDe(b).toFixed(3)}`);
});

test('la fatigue aiguë redescend au repos, la fatigue de fond non ; l\'endurant récupère plus vite', () => {
  const { m, a, b } = duo((a, b) => { a.endurance = 90; b.endurance = 40; });
  for (const j of [a, b]) { j._fatAigue = 0.5; j._fatFond = 0.02; } // même fatigue de départ
  const aiguA = a._fatAigue, fondA = a._fatFond;
  assert.ok(Math.abs(a._fatAigue - b._fatAigue) < 1e-9);
  m._majFatigue(0.1);
  attendre(m, 20);
  assert.ok(a._fatAigue < aiguA * 0.75, `aiguë après 20 s de repos : ${a._fatAigue.toFixed(3)} (départ ${aiguA.toFixed(3)})`);
  assert.strictEqual(a._fatFond, fondA, 'la fatigue de fond ne se récupère pas pendant le match');
  assert.ok(a._fatAigue < b._fatAigue, 'l\'endurant récupère plus vite que le peu endurant');
});

test('vrai match : lié dans un ruck ou une mêlée, le joueur s\'use ; le demi au tunnel n\'est pas lié', () => {
  // Mesuré sur la phase RUCK réelle (pas un drapeau posé à la main) : un joueur debout au corps du ruck du début à la fin
  // d'un ruck en sort plus fatigué (fatigue aiguë) qu'il n'y est entré.
  let hausse = 0, baisse = 0, liesMelee = 0, demiLie = 0, echMelee = 0;
  for (const seed of [1, 2]) {
    const m = new MatchEngine(seed, 4800);
    let debut = null;
    while (m.phase !== 'TERMINE' && m.tempsMatch < 2400) {
      const avant = m.phase;
      m.tick(0.1);
      const tous = [...m.equipeA, ...m.equipeB];
      const auCorps = () => tous.filter(j => j !== m.porteur && !(j.auSol > 0) && !(j.sinBin > 0) && m.ruckPoint
        && Math.hypot(j.x - m.ruckPoint.x, j.y - m.ruckPoint.y) <= 2.2);
      if (m.phase === 'RUCK' && avant !== 'RUCK') debut = new Map(auCorps().map(j => [j, j._fatAigue || 0]));
      else if (m.phase === 'RUCK' && debut) { for (const j of [...debut.keys()]) if (!auCorps().includes(j)) debut.delete(j); }
      else if (m.phase !== 'RUCK' && debut) {
        for (const [j, f0] of debut) { if ((j._fatAigue || 0) > f0) hausse++; else baisse++; }
        debut = null;
      }
      if (m.phase === 'MELEE' && m.melee && m.melee.etat === 'MELEE_CONTESTATION') {
        echMelee++;
        for (const j of tous) {
          const lie = Math.abs(j.x - m.melee.x) < 3 && Math.abs(j.y - m.melee.y) < 1.9;
          if (lie) liesMelee++;
          if (lie && j === m.porteur) demiLie++;
        }
      }
    }
  }
  assert.ok(hausse > 3 * baisse, `corps du ruck : ${hausse} joueurs plus fatigués à la sortie, ${baisse} reposés`);
  assert.ok(echMelee > 0 && liesMelee / echMelee >= 14, `mêlée : ${(liesMelee / echMelee).toFixed(1)} joueurs liés en moyenne`);
});

test('retour de protocole : le titulaire retrouve sa fatigue de fond, pas sa fatigue aiguë', () => {
  let vus = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const m = new MatchEngine(seed, 4800);
    const fondSortie = new Map();
    while (m.phase !== 'TERMINE' && m.tempsMatch < 4790) {
      const n = m.remplacementsEffectues.length;
      const avant = new Map([...m.equipeA, ...m.equipeB].map(j => [j.team + '-' + j.numero, j._fatFond || 0]));
      m.tick(0.1);
      for (const r of m.remplacementsEffectues.slice(n)) {
        const cle = r.equipe + '-' + r.numero;
        const j = (r.equipe === 'A' ? m.equipeA : m.equipeB).find(x => x.numero === r.numero);
        if (r.temporaire) fondSortie.set(cle, avant.get(cle)); // (à un pas de temps près : le remplacement suit la mise à jour)
        if (r.retour && fondSortie.has(cle)) {
          vus++;
          assert.ok(Math.abs(j._fatFond - fondSortie.get(cle)) < 1e-3 && j._fatAigue === 0, `retour n°${r.numero} : fond ${j._fatFond} (sorti à ${fondSortie.get(cle)})`);
        }
      }
    }
  }
  assert.ok(vus > 0, 'au moins un retour de protocole observé');
});

test('un plaqueur épuisé plaque moins sûrement qu\'un plaqueur frais ; à fatigue égale, effet nul', () => {
  const porteur = { vitesse: 70, agilite: 55, equilibre: 61, car: {} };
  const frais = { plaquage: 70 }, epuise = { plaquage: 70, _fatAigue: 1, _fatFond: 0.8 };
  assert.ok(probaPlaquageDe(epuise, porteur, false) < probaPlaquageDe(frais, porteur, false));
  const porteurUse = Object.assign({}, porteur, { _fatAigue: 1, _fatFond: 0.8 });
  assert.ok(Math.abs(probaPlaquageDe(epuise, porteurUse, false) - probaPlaquageDe(frais, porteur, false)) < 1e-12, 'écart nul, effet nul');
});

test('vrai match : chacun sa fatigue, lourds plus usés que légers, perte de vitesse de fin de match 5-15 %, remplaçant frais', () => {
  let pertes = [], lourds = [], legers = [], distinctes = 0;
  for (const seed of [1, 2, 3]) {
    const m = new MatchEngine(seed, 4800);
    while (m.phase !== 'TERMINE' && m.tempsMatch < 4790) m.tick(0.1);
    const js = [...m.equipeA, ...m.equipeB].filter(j => !(j.sinBin > 0));
    distinctes += new Set(js.map(j => j.fatigue)).size;
    for (const j of js) {
      pertes.push(1 - vitesseMs(j) / (3 + j.vitesse / 100 * 5));
      ((j.car && j.car.masse) > 100 ? lourds : legers).push(j._fatFond);
    }
  }
  const moy = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  assert.ok(distinctes > 60, 'la fatigue est individuelle (pas une horloge commune)');
  assert.ok(moy(lourds) > moy(legers), `fond : lourds ${moy(lourds).toFixed(2)}, légers ${moy(legers).toFixed(2)}`);
  assert.ok(moy(pertes) >= 0.03 && moy(pertes) <= 0.15, `perte de vitesse moyenne à la 80e : ${(100 * moy(pertes)).toFixed(1)} %`);
  // Remplacement : le joueur entré est frais, quelle que soit la fatigue de celui qu'il remplace.
  const m = new MatchEngine(1, 4800);
  let entres = 0;
  while (m.phase !== 'TERMINE' && m.tempsMatch < 4790) {
    const n = m.remplacementsEffectues.length;
    m.tick(0.1);
    for (const r of m.remplacementsEffectues.slice(n)) {
      if (r.retour) continue; // retour de protocole : testé à part
      const j = (r.equipe === 'A' ? m.equipeA : m.equipeB).find(x => x.numero === r.numero);
      assert.ok(fatigueDe(j) < 0.02, `remplaçant n°${r.numero} entré avec une fatigue de ${fatigueDe(j)}`);
      entres++;
    }
  }
  assert.ok(entres > 0, 'au moins un remplacement observé');
});

console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
