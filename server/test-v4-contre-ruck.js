// BUG-RM-023 — Contre-ruck CHOISI par le défenseur (loi 15) et ligne de hors-jeu du ruck (loi 15.4), en vrai moteur GOAP.
// Le défenseur perçoit le ruck (qui est lié, qui arrive, leurs gabarits) et choisit seul : gratter un ballon exposé (mains,
// avant la formation, une fois relevé), se lier et pousser quand il voit l'avantage, ou garder le bord / rester dans la
// ligne. Le moteur vérifie la légalité (côté, debout, distance, ruck formé) et résout le geste ; aucun numéro, aucun quota.
// Chaque scène part d'un ruck réel (match GOAP), dont on modifie positions et états ; miroir A/B systématique.
// Usage : node server/test-v4-contre-ruck.js
'use strict';
const assert = require('assert');
const { MatchEngine, Referee } = require('../engine/rugby-engine.js');
const { configGOAP } = require('../engine/ai/goap-mode.js');
const { ligneHorsJeuRuck, deriveSituation } = require('../engine/ai/goals.js');

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 5).join('\n')); }
}
const tous = (m) => [...m.equipeA, ...m.equipeB];
const sensDe = (t) => (t === 'A' ? 1 : -1);
const agentDe = (m, j) => m._pilote.agents.find((a) => a.agent.team === j.team && a.agent.numero === j.numero);

// Un ruck réel : le plaquage vient d'avoir lieu, l'équipe `defense` défend.
function debutRuck(seed, defense) {
  const m = new MatchEngine(seed, 4800, configGOAP(null));
  let n = 0;
  while (n++ < 40000) {
    const avant = m.phase;
    m.tick(0.1);
    if (m.phase === 'RUCK' && avant !== 'RUCK' && m.possession !== defense && m.timerPhase <= 0.15) return m;
  }
  throw new Error('aucun ruck trouvé');
}
// Écarte tout le monde (sauf le plaqué au sol) à 25 m derrière sa ligne, puis place les joueurs demandés.
// `att` / `def` : listes de { numero, dx (m derrière le ballon, de son côté ; négatif = devant), dy, masse, lie, solVisuel }.
function scene(m, att, def) {
  const pt = m.ruckPoint, a = m.possession, d = a === 'A' ? 'B' : 'A';
  for (const j of tous(m)) {
    if (j === m.porteur) continue;
    Object.assign(j, { vitesseCourante: 0, _lieRuck: null, _lie: false, _conteste: null, _gratte: false, _plongeon: null, auSol: 0,
      solVisuel: 0, sinBin: 0, horsJeuKick: 0, ruckRecovery: 0, missCooldown: 0, fixeCooldown: 0 });
    j.x = Math.max(1, Math.min(99, pt.x - sensDe(j.team) * 25)); j.y = 5 + (j.numero * 4) % 60;
  }
  const pris = new Set();
  const poser = (team, spec) => {
    // Le plaqué (au sol, porteur) reste où il est : s'il porte le numéro demandé, un coéquipier libre prend sa place dans la
    // scène (aucun comportement ne dépend du numéro ; seules les caractéristiques imposées comptent).
    let j = tous(m).find((k) => k.team === team && k.numero === spec.numero);
    if (j === m.porteur || pris.has(j)) j = tous(m).find((k) => k.team === team && k !== m.porteur && !pris.has(k) && k.numero !== 9);
    pris.add(j);
    // Joueur déplacé dans la scène : il découvre la situation (aucun but ni plan hérité d'avant le déplacement).
    const ag = agentDe(m, j);
    if (ag) { if (ag.executor.busy) ag.executor.cancel(m, 'SCENE'); ag.selector.current = null; ag.plan = null; ag.goal = null; ag.bans.clear(); }
    j.x = pt.x - sensDe(team) * spec.dx; j.y = pt.y + (spec.dy || 0);
    if (spec.masse) j.car.masse = spec.masse;
    if (spec.grattage !== undefined) j.car.grattage = spec.grattage;
    if (spec.solVisuel) j.solVisuel = spec.solVisuel;
    if (spec.auSol) j.auSol = spec.auSol;
    if (spec.lie) { assert.ok(m._lierAuRuck(j), 'liaison de mise en place acceptée'); j._lie = true; }
    return j;
  };
  return { pt, a, d, att: att.map((s) => poser(a, s)), def: def.map((s) => poser(d, s)) };
}
// Joue le ruck jusqu'à sa fin ; relève, pour les défenseurs suivis, liaison, mains, buts et l'issue.
function jouer(m, suivis, maxTicks = 120) {
  const pt = m.ruckPoint, possAvant = m.possession, vu = new Set(m.events.map((e) => e.id));
  const obs = suivis.map(() => ({ butALaLiaison: null, lie: false, gratte: false, mainsSurRuckForme: false, buts: new Set(), actions: new Set() }));
  let n = 0;
  while (m.phase === 'RUCK' && m.ruckPoint === pt && n++ < maxTicks) {
    m.tick(0.1);
    const forme = tous(m).some((k) => k.team === possAvant && m._estLieAuRuck(k));
    suivis.forEach((j, i) => {
      const o = obs[i], ag = agentDe(m, j);
      if (m._estLieAuRuck(j) && !o.lie) { o.lie = true; o.butALaLiaison = ag && ag.goal; }
      if (j._gratte) { o.gratte = true; if (forme && j._conteste !== pt) o.mainsSurRuckForme = true; }
      if (ag && ag.goal) o.buts.add(ag.goal);
      if (ag && ag.executor.current) o.actions.add(ag.executor.current.name);
    });
  }
  const evs = m.events.filter((e) => !vu.has(e.id)).map((e) => e.type + ':' + (e.message || ''));
  return { obs, evs, possAvant, possApres: m.possession, contre: evs.some((e) => /Contre-ruck/.test(e)) };
}

for (const def of ['A', 'B']) {
  const att = def === 'A' ? 'B' : 'A';

  test(`[${def} défend] ballon exposé, soutien tardif : le défenseur relevé peut gratter, jamais avant de s'être relevé`, () => {
    let choisi = 0;
    for (const seed of [3, 5, 7, 11]) {
      const m = debutRuck(seed, def);
      const s = scene(m, [{ numero: 4, dx: 12 }], [{ numero: 7, dx: 0.7, grattage: 85, solVisuel: 0.6 }]);
      const d = s.def[0];
      let mainsAvantRelevé = false;
      const pt = m.ruckPoint, vu = new Set(m.events.map((e) => e.id));
      let n = 0, gratte = false;
      while (m.phase === 'RUCK' && m.ruckPoint === pt && n++ < 60) {
        m.tick(0.1);
        // Mains posées (constat moteur) alors qu'il n'est pas encore relevé : interdit (loi 14.5).
        if (d._conteste === pt && !gratte && d.solVisuel > 0) mainsAvantRelevé = true;
        if (d._conteste === pt) gratte = true;
      }
      assert.ok(!mainsAvantRelevé, 'pas de mains sur le ballon avant de s\'être relevé (loi 14.5)');
      if (gratte) choisi++;
    }
    assert.ok(choisi >= 3, `un bon gratteur seul choisit de gratter un ballon exposé (${choisi}/4)`);
  });

  test(`[${def} défend] soutien rapide, ruck formé : plus de mains pour qui ne les avait pas`, () => {
    for (const seed of [3, 5, 7, 11]) {
      const m = debutRuck(seed, def);
      // Un attaquant est déjà lié au-dessus du ballon : le ruck est formé quand le défenseur arrive à 2 m.
      const s = scene(m, [{ numero: 6, dx: 0.5, lie: true }], [{ numero: 7, dx: 2.0, grattage: 90 }]);
      const r = jouer(m, s.def);
      assert.ok(!r.obs[0].mainsSurRuckForme && !r.obs[0].gratte, 'aucune main sur un ruck déjà formé (loi 15)');
    }
  });

  test(`[${def} défend] avantage de poussée vu : un défenseur choisit de se lier et pousse ; le moteur résout le contre-ruck`, () => {
    let lies = 0, contres = 0, mains = 0;
    for (const seed of [3, 5, 7, 11, 13, 17]) {
      const m = debutRuck(seed, def);
      // Un attaquant léger lié seul, son soutien loin ; deux défenseurs lourds debout, de leur côté, à 1,2 et 1,8 m.
      const s = scene(m, [{ numero: 13, dx: 0.5, masse: 84, lie: true }, { numero: 4, dx: 15 }],
        [{ numero: 4, dx: 1.2, dy: 0.4, masse: 118 }, { numero: 5, dx: 1.8, dy: -0.5, masse: 120 }]);
      const r = jouer(m, s.def);
      if (r.obs.some((o) => o.lie)) lies++;
      if (r.obs.some((o) => o.gratte)) mains++;
      if (r.contre) { contres++; assert.notStrictEqual(r.possApres, r.possAvant, 'contre-ruck gagné : changement de possession'); }
      assert.ok(r.obs.every((o) => !o.lie || o.butALaLiaison === 'CONTEST_BREAKDOWN'), 'au moment de se lier, son but est CONTESTER (son choix)');
    }
    assert.ok(lies >= 4, `les défenseurs choisissent la liaison quand ils voient l'avantage (${lies}/6)`);
    assert.strictEqual(mains, 0, 'aucune main sur le ballon une fois le ruck formé');
    assert.ok(contres >= 1, `la poussée peut gagner le ballon (${contres}/6) : le moteur tranche, rien n'est forcé`);
  });

  test(`[${def} défend] en infériorité : le défenseur garde le bord ou reste dans la ligne, sans se lier`, () => {
    for (const seed of [3, 5, 7, 11]) {
      const m = debutRuck(seed, def);
      const s = scene(m, [{ numero: 4, dx: 0.5, masse: 118, lie: true }, { numero: 5, dx: 0.6, dy: 0.6, masse: 120, lie: true },
        { numero: 6, dx: 0.6, dy: -0.6, masse: 112, lie: true }], [{ numero: 12, dx: 1.5, masse: 92 }]);
      const r = jouer(m, s.def);
      assert.ok(!r.obs[0].lie, 'seul contre trois avants liés, il ne se lie pas');
      assert.ok(!r.contre, 'pas de contre-ruck sans défenseur lié');
    }
  });

  test(`[${def} défend] mauvaise entrée et joueur au sol refusés par le moteur`, () => {
    const m = debutRuck(5, def);
    const s = scene(m, [{ numero: 6, dx: 0.5, lie: true }], [{ numero: 4, dx: -1.0 }, { numero: 5, dx: 0.6, auSol: 1 }]);
    assert.strictEqual(m._lierAuRuck(s.def[0]), false, 'entrée par le côté adverse (hors-jeu) refusée');
    assert.strictEqual(m._lierAuRuck(s.def[1]), false, 'joueur au sol refusé');
    assert.strictEqual(m._contesterAuRuck(s.def[0]), false, 'mains depuis le mauvais côté refusées');
    // Debout de son côté, au-dessus du ballon : liaison acceptée, mais plus de mains sur un ruck formé.
    s.def[1].auSol = 0;
    assert.strictEqual(m._contesterAuRuck(s.def[1]), false, 'ruck formé : pas de mains');
    // Plaqueur encore couché après son plaquage (solVisuel) : pas de liaison, comme pas de mains (loi 15.5, loi 14.5).
    s.def[1].solVisuel = 0.6;
    assert.strictEqual(m._lierAuRuck(s.def[1]), false, 'plaqueur pas encore relevé : liaison refusée');
    s.def[1].solVisuel = 0;
    assert.strictEqual(m._lierAuRuck(s.def[1]), true, 'liaison légale acceptée');
    // Défenseur debout ENTRE le ballon et son lié le plus en arrière : hors-jeu, il ne se lie pas (pas de hors-jeu « blanchi »).
    const pt = m.ruckPoint, devant = s.def[0];
    s.def[1].x = pt.x - sensDe(s.d) * 1.3; // le lié recule (il pousse depuis 1,3 m)
    Object.assign(devant, { x: pt.x - sensDe(s.d) * 0.2, y: pt.y + 0.3 });
    assert.strictEqual(m._lierAuRuck(devant), false, 'défenseur devant son lié : liaison refusée');
  });

  test(`[${def} défend] ligne de hors-jeu (loi 15.4) : la même pour le moteur et la perception, sans recul inventé`, () => {
    const m = debutRuck(7, def);
    const s = scene(m, [{ numero: 6, dx: 0.5, lie: true }], [{ numero: 4, dx: 1.0 }, { numero: 10, dx: 0.6 }]);
    const pt = m.ruckPoint;
    // Aucun défenseur lié (le 4, debout à 1 m derrière le ballon, ne l'est pas) : la ligne passe par le ballon.
    assert.ok(Math.abs(m._ligneHorsJeuRuck(s.d) - pt.x) < 1e-9, 'un défenseur non lié ne déplace pas la ligne');
    // Le 4 se lie : la ligne de SON camp recule jusqu'à lui ; celle de l'attaque passe par son lié.
    assert.ok(m._lierAuRuck(s.def[0]));
    assert.ok(Math.abs(m._ligneHorsJeuRuck(s.d) - s.def[0].x) < 1e-9, 'ligne au dernier lié défensif');
    // (Côté attaque, la ligne n'est pas reculée : le ballon reste au point de plaquage, devant les attaquants liés, et celui
    // qui le joue à la base doit pouvoir s'en approcher. Limite de géométrie documentée dans bugs.md, BUG-RM-023.)
    for (let i = 0; i < 4; i++) m.tick(0.1); // les joueurs le perçoivent (délai de réaction)
    const ag = agentDe(m, s.def[1]);
    const b = ag._beliefs;
    const lies = Object.values(b.teammates).filter((t) => t.lie && Math.hypot(t.lastSeen.x - pt.x, t.lastSeen.y - pt.y) <= 2.5).map((t) => t.lastSeen.x);
    const lignePercue = ligneHorsJeuRuck(b.ball.lastSeen, sensDe(s.d), lies);
    assert.ok(Math.abs(lignePercue - m._ligneHorsJeuRuck(s.d)) < 0.05, `même ligne : perçue ${lignePercue.toFixed(2)}, moteur ${m._ligneHorsJeuRuck(s.d).toFixed(2)}`);
    // Le 10, à 0,6 m derrière le ballon mais DEVANT son lié : hors-jeu pour l'arbitre comme pour lui-même.
    const ligne = { x: m._ligneHorsJeuRuck(s.d), y: pt.y };
    const sensAtt = sensDe(s.a);
    // L'arbitre juge sur cette ligne (marge 0,5 m) ; le joueur s'y place avec sa propre marge, plus prudente (0,3 m).
    // Un défenseur debout 1 m devant son lié (non lié lui-même) : hors-jeu pour l'arbitre et pour sa propre lecture.
    const devant = { x: ligne.x + sensDe(s.d) * 1.0, y: pt.y };
    assert.strictEqual(Referee.horsJeuRuck(devant, ligne, sensAtt), true, 'devant son lié : hors-jeu pour l\'arbitre');
    assert.ok((devant.x - lignePercue) * sensDe(s.d) > 0.3, 'devant son lié : hors-jeu pour sa lecture');
    // Le même défenseur, sans aucun lié dans son camp, 1 m derrière le ballon : en jeu pour les deux (pas de recul inventé).
    const derriere = { x: pt.x - sensDe(s.d) * 1.0, y: pt.y };
    assert.strictEqual(Referee.horsJeuRuck(derriere, { x: ligneHorsJeuRuck(pt, sensDe(s.d), []), y: pt.y }, sensAtt), false);
    assert.strictEqual(deriveSituation(b).onside, (s.def[1].x - lignePercue) * sensDe(s.d) <= 0.3, 'la perception juge sur cette ligne');
  });

  test(`[${def} défend] défenseurs hors-jeu non liés : le relayeur joue le ballon`, () => {
    let joue = 0;
    for (const seed of [3, 5, 7, 11]) {
      const m = debutRuck(seed, def);
      // Deux défenseurs debout devant le ballon (hors-jeu, non liés), deux attaquants liés, le 9 à la base.
      const s = scene(m, [{ numero: 6, dx: 0.5, lie: true }, { numero: 7, dx: 0.6, dy: 0.6, lie: true }, { numero: 9, dx: 1.4 }],
        [{ numero: 6, dx: -1.2, dy: 1 }, { numero: 12, dx: -2.5, dy: -2 }]);
      const ligneAvant = m._ligneHorsJeuRuck(s.d);
      assert.ok(Math.abs(ligneAvant - m.ruckPoint.x) < 1e-9, 'défenseurs non liés : la ligne reste au ballon');
      m.ruckDureeCible = 0.5;
      const r = jouer(m, s.def);
      if (r.possApres === r.possAvant && m.phase === 'PORTE') joue++;
      assert.ok(!r.obs.some((o) => o.lie), 'un défenseur hors-jeu ne se lie pas');
    }
    assert.ok(joue >= 3, `le relayeur sort le ballon (${joue}/4)`);
  });
}

// Moteur seul : la résolution du contre-ruck dépend des corps liés et de leurs caractéristiques ; sans défenseur lié, rien
// ne change (pas de tirage supplémentaire).
test('résolution moteur : poussée dominante, équilibre, et aucun défenseur lié (miroir)', () => {
  for (const def of ['A', 'B']) {
    const issue = (masses, rng) => {
      const m = debutRuck(5, def);
      const s = scene(m, [{ numero: 6, dx: 0.5, masse: masses[0], lie: true }, { numero: 9, dx: 1.2 }],
        masses.slice(1).map((ms, i) => ({ numero: 4 + i, dx: 0.5, dy: i ? 0.6 : -0.6, masse: ms, lie: true })));
      for (const j of [...s.att, ...s.def]) { j.puissance = 60; j.plaquage = 60; j.car.deblayage = 55; }
      m.setAgentIntent(s.a, 9, { tx: m.ruckPoint.x - sensDe(s.a) * 1.2, ty: m.ruckPoint.y, ramasser: true });
      m.timerPhase = 30; m.ruckDureeCible = 0; m._tirerFauteRuck = () => null; m.ruckTempsSansSoutien = 0;
      let tirages = 0; m.rng = () => { tirages++; return rng; };
      const avant = m.possession;
      m._tickRuck(0.05);
      const ev = m.events[m.events.length - 1];
      return { change: m.possession !== avant, contre: /Contre-ruck/.test(ev.message || ''), tirages, porteur: m.porteur };
    };
    const dom = issue([84, 118, 120], 0.3);
    assert.ok(dom.change && dom.contre, `[${def}] deux lourds contre un léger : contre-ruck gagné à 0,3`);
    assert.ok(dom.porteur && dom.porteur.team === def, 'le ballon revient à un défenseur qui a poussé');
    const egal = issue([100, 100], 0.01);
    assert.ok(!egal.contre, `[${def}] à forces égales, la poussée ne gagne rien`);
    const sansDef = issue([100], 0.99);
    const avecDef = issue([100, 60], 0.99);
    assert.strictEqual(sansDef.tirages + 1, avecDef.tirages, 'un tirage de plus seulement s\'il y a un défenseur lié');
  }
});

console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
