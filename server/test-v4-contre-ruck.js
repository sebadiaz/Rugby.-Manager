// BUG-RM-023 — Contre-ruck CHOISI par le défenseur (loi 15.10) et ligne de hors-jeu du ruck (loi 15.4), en vrai moteur GOAP.
// Le défenseur perçoit le ruck (qui est lié, qui arrive, leurs gabarits) et choisit seul : gratter un ballon exposé (mains,
// avant la formation, une fois relevé), se lier et pousser (but COUNTER_RUCK, action BIND_RUCK) quand il voit que sa poussée
// peut l'emporter, ou garder le bord. Le moteur vérifie la légalité (côté, debout, distance, ruck formé) et résout la poussée
// avec les seuls joueurs LIÉS ; aucun numéro, aucun quota, aucun turnover écrit par l'agent.
// Preuve principale : deux scènes de même géométrie au point de contact, un seul élément perceptible change (le soutien
// attaquant se relève, ou court vers le ballon) ; chaîne tracée perception → but → action → intention « lier » → acceptation
// moteur → contribution à la poussée (bilan moteur) → effet sur le ballon (contrefactuel : même tirage, sans sa poussée).
// Chaque scène part d'un ruck réel (match GOAP), dont on modifie positions et états ; miroir A/B systématique.
// Usage : node server/test-v4-contre-ruck.js
'use strict';
const assert = require('assert');
const { MatchEngine, Referee } = require('../engine/rugby-engine.js');
const { configGOAP } = require('../engine/ai/goap-mode.js');
const { ligneHorsJeuRuck, deriveSituation, avantageContreRuck } = require('../engine/ai/goals.js');
// Lecture de l'avantage de poussée par le joueur (absente sur main : NaN, pour que le test échoue sur le COMPORTEMENT).
const lireAvantage = (sit) => (typeof avantageContreRuck === 'function' ? avantageContreRuck(sit) : NaN);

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
    // Loin du point de contact (près de la ligne de but, le recul de 25 m est borné : on les écarte alors sur l'autre touche).
    j.x = Math.max(1, Math.min(99, pt.x - sensDe(j.team) * 25)); j.y = (pt.y > 35 ? 2 : 52) + (j.numero * 3) % 16;
  }
  // Tout le monde a été déplacé : les souvenirs d'avant la scène (positions vues) n'ont plus cours.
  for (const ag of m._pilote.agents) { ag.context.mem = { ball: null, teammates: {}, opponents: {}, phase: null, possession: null, score: null, ruck: null }; ag.context.lastObsT = null; }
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
    if (spec.recuperation) j.ruckRecovery = spec.recuperation; // il se relève : indisponible, il ne vient pas encore
    if (spec.sprint) { j.vitesseCourante = spec.sprint; j.orientation = Math.atan2(pt.y - j.y, pt.x - j.x); } // court vers le ballon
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

  // SCÈNES EN MIROIR. Même géométrie au point de contact : l'attaquant X (90 kg) lié au-dessus du ballon, le 9 à la base,
  // le défenseur P (110 kg) déjà lié, le sujet S (112 kg) debout de son côté à 1,6 m. Seul change le soutien attaquant Y
  // (118 kg, à 4 m derrière le ballon) : il est AU SOL (déblayé, il ne viendra pas à temps) ou il COURT vers le ballon.
  // Y est l'attaquant n° 1 (ou, s'il est le plaqué, le premier coéquipier libre). Avant le 12 décembre 2026, Y était le n° 4 :
  // le ruck de départ est tiré d'un match réel, et quand l'histoire de ce match a changé (fin des combinaisons imposées en
  // GOAP), le n° 4 de la graine 7 (B défend) a choisi d'être option de passe et s'est arrêté à 0,9 m du ruck. S, voyant que
  // personne n'arrivait plus, poussait à juste titre, mais la scène ne montrait plus « un soutien qui arrive ». Le n° 1 était
  // le Y effectif de cette graine avant le changement ; avec lui, la scène tient sur l'ancien et le nouveau moteur.
  // Tirage de la poussée fixé à mi-chemin entre la probabilité SANS et AVEC la poussée de S : le ballon ne change de camp
  // que si la poussée de S compte réellement (contrefactuel calculé sur les forces du moteur, pas sur une valeur supposée).
  function sceneMiroir(seed, yCourt) {
    const m = debutRuck(seed, def);
    const s = scene(m,
      [{ numero: 6, dx: 0.5, masse: 90, lie: true }, { numero: 9, dx: 1.6, dy: 1.5 },
        yCourt ? { numero: 1, dx: 4.0, dy: 0.3, masse: 118, sprint: 7 } : { numero: 1, dx: 4.0, dy: 0.3, masse: 118, auSol: 8 }],
      [{ numero: 4, dx: 0.5, dy: -0.5, masse: 110, lie: true }, { numero: 5, dx: 1.6, dy: 0.6, masse: 112 }]);
    const S = s.def[1], ag = agentDe(m, S), idS = S.team + S.numero;
    m.ruckDureeCible = 3; m._tirerFauteRuck = () => null;
    let tirageFixe = null, pSans = null;
    m._tirageContreRuck = () => {
      const b = m._bilanRuck, fS = (b.forcesContre.find((c) => c.id === idS) || { f: 0 }).f;
      pSans = Math.max(0, (b.fD - fS - b.fA) / (b.fD - fS + b.fA));
      tirageFixe = fS ? (pSans + b.pContre) / 2 : 0.5;
      return tirageFixe;
    };
    const tr = { avantage: null, but: null, actions: new Set(), intentionLier: false, accepte: false };
    const pt = m.ruckPoint, possAvant = m.possession;
    let n = 0;
    while (m.phase === 'RUCK' && m.ruckPoint === pt && n++ < 80) {
      m.tick(0.1);
      // Joueur placé dans la scène : tant qu'il n'a pas encore lu ce ruck, il découvre la situation (pas d'engagement hérité).
      if (!(ag._sit && ag._sit.ruckLu)) { ag.selector.current = null; ag.goal = null; continue; }
      // Perception AU MOMENT de son premier choix sur ce ruck (ce qu'il voyait quand il a décidé).
      if (!tr.but && ag.goal) { tr.but = ag.goal; tr.avantage = lireAvantage(ag._sit); }
      if (ag.executor.current) tr.actions.add(ag.executor.current.name);
      const it = m._intentionsAgents && m._intentionsAgents.get(idS);
      if (it && it.lier) tr.intentionLier = true;
      if (m._estLieAuRuck(S) && !tr.accepte) { tr.accepte = true; tr.butALaLiaison = ag.goal; }
    }
    const b = m._bilanRuck;
    tr.butFinal = ag.goal; Object.assign(tr, { possAvant, possApres: m.possession });
    tr.bilanDeCeRuck = !!(b && b.pt.x === pt.x && b.pt.y === pt.y);
    tr.contribution = tr.bilanDeCeRuck ? (b.contributions.find((c) => c.id === idS) || null) : null;
    Object.assign(tr, { bilan: b, pSans, tirageFixe, possAvant, possApres: m.possession, idS });
    return tr;
  }

  const avantagePousse = new Map(); // graine -> avantage perçu dans la scène POUSSE (comparaison appariée)
  test(`[${def} défend] scène POUSSE : le soutien adverse est au sol, S choisit de se lier et sa poussée fait tourner le ballon`, () => {
    let ok = 0;
    const seeds = [3, 5, 7, 11, 13, 17];
    for (const seed of seeds) {
      const tr = sceneMiroir(seed, false);
      avantagePousse.set(seed, tr.avantage);
      assert.strictEqual(tr.but, 'COUNTER_RUCK', `but choisi : COUNTER_RUCK (son choix, rien ne le lui impose) ; obtenu ${tr.but}`);
      assert.ok(tr.actions.has('BIND_RUCK'), 'action BIND_RUCK');
      assert.ok(tr.intentionLier, 'intention « lier » transmise au moteur');
      assert.ok(tr.accepte && tr.butALaLiaison === 'COUNTER_RUCK', 'liaison acceptée par le moteur (debout, de son côté, derrière sa ligne)');
      assert.ok(tr.avantage > 0.25, `perception : avantage de poussée vu ${tr.avantage}`);
      assert.ok(tr.bilanDeCeRuck, 'le moteur rend le bilan de CE ruck (qui est lié, quelle force) : sans lui, un turnover ne prouve rien');
      assert.ok(tr.bilan.liesDef.includes(tr.idS), 'il est lié au moment de la résolution');
      assert.ok(tr.contribution && tr.contribution.f > 0, 'sa force entre dans la poussée du moteur');
      assert.ok(tr.pSans < tr.bilan.pContre, `sa poussée augmente la probabilité de contre-ruck (${tr.pSans.toFixed(2)} -> ${tr.bilan.pContre.toFixed(2)})`);
      assert.ok(tr.pSans <= tr.tirageFixe, 'au même tirage, sans sa poussée, le ballon restait à l\'attaque');
      assert.strictEqual(tr.bilan.issue, 'CONTRE_RUCK', 'effet : le ballon est gagné en poussant (loi 15.10)');
      assert.notStrictEqual(tr.possApres, tr.possAvant, 'changement de possession');
      ok++;
    }
    assert.strictEqual(ok, seeds.length, `S choisit la poussée quand elle peut l'emporter (${ok}/${seeds.length})`);
  });

  test(`[${def} défend] scène GARDE : le soutien adverse arrive, S ne se lie pas et ne pèse pas dans la poussée`, () => {
    const seeds = [3, 5, 7, 11, 13, 17];
    let vu = 0;
    for (const seed of seeds) {
      const tr = sceneMiroir(seed, true);
      // Seul élément changé : le soutien qui court. Quand il le voit venir (perception avec son délai et son champ de vision),
      // l'avantage qu'il lit baisse (même graine) et il ne se lie pas.
      const avP = avantagePousse.get(seed);
      // Debout à 1,6 m, avant non lié : il ne doit pas compter dans la poussée (sur main, le moteur comptait tout avant
      // numéroté <= 8 à moins de 8 m ; le bilan rend ce compte vérifiable).
      assert.ok(tr.bilanDeCeRuck, 'le moteur rend le bilan de CE ruck : sans lui, impossible de vérifier qui a poussé');
      if (!tr.accepte) assert.ok(!tr.contribution, 'non lié : aucune contribution à la poussée');
      assert.ok(tr.avantage !== null && avP !== undefined, 'il a lu le ruck dans les deux scènes');
      if (tr.avantage >= avP - 0.15) continue; // il ne l'a pas encore vu courir au moment de choisir : choix honnête, non compté
      vu++;
      assert.notStrictEqual(tr.but, 'COUNTER_RUCK', `il ne choisit pas le contre-ruck (avantage vu ${avP.toFixed(2)} -> ${tr.avantage.toFixed(2)})`);
      assert.ok(!tr.intentionLier && !tr.accepte, 'aucune intention de liaison, aucune liaison');
      assert.ok(!tr.contribution, 'aucune contribution à la poussée');
      assert.notStrictEqual(tr.bilan.issue, 'CONTRE_RUCK', 'pas de contre-ruck');
    }
    assert.strictEqual(vu, seeds.length, `le soutien en course est vu au moment du choix (${vu}/${seeds.length})`);
  });

  test(`[${def} défend] ruck formé au sens de la loi 15.2 : ni la phase interne RUCK, ni la seule liaison d'un attaquant`, () => {
    const m = debutRuck(5, def);
    assert.strictEqual(m.phase, 'RUCK');
    assert.strictEqual(m._ruckFormeLoi(), false, 'juste après le plaquage : ballon au sol, pas de ruck (phase interne seulement)');
    const s = scene(m, [{ numero: 6, dx: 0.5, lie: true }], [{ numero: 7, dx: 2.5, grattage: 85 }, { numero: 4, dx: 2.5, dy: 0.5 }]);
    assert.strictEqual(m._ruckFormeLoi(), false, 'un attaquant seul au-dessus du ballon : toujours pas de ruck');
    // Un défenseur qui arrive debout au contact forme le ruck, même sans se lier ; c'est pourquoi il ne peut plus y mettre
    // les mains (15.11).
    const pt = m.ruckPoint;
    Object.assign(s.def[0], { x: pt.x - sensDe(s.d) * 0.7, y: pt.y });
    assert.strictEqual(m._ruckFormeLoi(), true, 'défenseur debout au contact : ruck formé (15.2), lié ou non');
    assert.strictEqual(m._contesterAuRuck(s.def[0]), false, 'arrivant sur un attaquant déjà lié : pas de mains');
    Object.assign(s.def[1], { x: pt.x - sensDe(s.d) * 0.6, y: pt.y + 0.5 });
    assert.ok(m._lierAuRuck(s.def[1]), 'il peut se lier');
    assert.strictEqual(m._ruckFormeLoi(), true, 'un joueur de chaque camp debout, en contact au-dessus du ballon : ruck formé');
  });

  test(`[${def} défend] ballon exposé : le gratteur arrivé AVANT le soutien garde les mains ; son arrivée et celle du soutien forment le ruck`, () => {
    const m = debutRuck(5, def);
    const s = scene(m, [{ numero: 6, dx: 3.0 }], [{ numero: 7, dx: 0.7, grattage: 85 }]);
    assert.strictEqual(m._ruckFormeLoi(), false, 'personne au-dessus du ballon : pas de ruck');
    assert.ok(m._contesterAuRuck(s.def[0]), 'ballon exposé : mains légales (loi 14)');
    assert.strictEqual(m._ruckFormeLoi(), false, 'un gratteur seul ne forme pas un ruck');
    s.att[0].x = m.ruckPoint.x - sensDe(s.a) * 0.5; s.att[0].y = m.ruckPoint.y;
    assert.ok(m._lierAuRuck(s.att[0]), 'le soutien se lie sur lui');
    assert.ok(m._contesterAuRuck(s.def[0]) && m._estContestataire(s.def[0]), 'arrivé avant la formation, il peut continuer (loi 15)');
    assert.strictEqual(m._ruckFormeLoi(), true, 'ruck formé : un de chaque camp au contact');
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
