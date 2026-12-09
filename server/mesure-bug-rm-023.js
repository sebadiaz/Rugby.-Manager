// BUG-RM-023 — Mesures reproductibles du contre-ruck (GOAP, pas de 0,1 s). Outil de mesure, pas un test.
//
//   node server/mesure-bug-rm-023.js match <graine> [dureeSec=4800]
//       Une ligne JSON par match : rucks, rucks avec un défenseur lié, rucks où un défenseur lié a pesé dans la poussée
//       (bilan moteur), grattages réussis, contre-rucks gagnés, ballons injouables (équilibre / sans relais), relayeurs
//       plaqués avant leur première action, essais, plaquages, pénalités de ruck.
//   node server/mesure-bug-rm-023.js photo <fichier.json>
//       Photo de la graine 9 (match de 40 min) juste avant 24:23 et 30:19 : à lancer avec R=<engine/ de da56e56>.
//   node server/mesure-bug-rm-023.js rejeu <fichier.json> <instant> <plaqueur> [dureeSec=6]
//       Rejoue la séquence à partir de la photo (positions, vitesses, caractéristiques ; plaquage recréé sur place).
//
// R=<dossier engine/ avec la barre finale> choisit la version du moteur (défaut : celle du dépôt). Comparer deux versions :
// les extraire avec `git worktree add /tmp/avant 1136e79`, puis R=/tmp/avant/engine/.
'use strict';
const path = require('path');
const R = process.env.R || path.join(__dirname, '..', 'engine') + path.sep;
const { MatchEngine } = require(R + 'rugby-engine.js');
const { configGOAP } = require(R + 'ai/goap-mode.js');
const [mode, a1, a2, a3, a4] = process.argv.slice(2);
const tous = (m) => [...m.equipeA, ...m.equipeB];

function match(graine, duree) {
  const m = new MatchEngine(graine, duree, configGOAP());
  const vus = new Set(), ev = {};
  let rucks = 0, rucksLiaisonDef = 0, ptPrec = null, lieDef = false, bilanVu = null, pousseeDef = 0;
  let relayeur = null, aAgi = false, relPlaques = 0, sorties = 0, garde = 0;
  while (m.phase !== 'TERMINE' && garde++ < 200000) {
    const portAvant = m.porteur, phAvant = m.phase;
    m.tick(0.1);
    if (m.phase === 'RUCK' && m.ruckPoint) {
      if (m.ruckPoint !== ptPrec) { if (ptPrec && lieDef) rucksLiaisonDef++; rucks++; ptPrec = m.ruckPoint; lieDef = false; }
      if ((m.possession === 'A' ? m.equipeB : m.equipeA).some((j) => m._estLieAuRuck(j))) lieDef = true;
    }
    const b = m._bilanRuck; // absent sur les versions sans bilan moteur
    if (b && b !== bilanVu) { bilanVu = b; if (b.liesDef.length && b.contributions.some((c) => b.liesDef.includes(c.id))) pousseeDef++; }
    for (const e of m.events) {
      if (vus.has(e.id)) continue; vus.add(e.id);
      ev[e.type] = (ev[e.type] || 0) + 1;
      const msg = e.message || '';
      if (e.type === 'TURNOVER' && /ruck/i.test(msg)) ev[/Contre-ruck/.test(msg) ? 'CONTRE' : 'GRATTE'] = (ev[/Contre-ruck/.test(msg) ? 'CONTRE' : 'GRATTE'] || 0) + 1;
      if (e.type === 'MELEE_RUCK_INJOUABLE') ev[/aucun joueur/.test(msg) ? 'INJ_SANS' : 'INJ_EQ'] = (ev[/aucun joueur/.test(msg) ? 'INJ_SANS' : 'INJ_EQ'] || 0) + 1;
    }
    // Relayeur : porteur à la sortie d'un ruck conservé ; plaqué (nouveau ruck sur lui) avant toute passe, course ou pied.
    if (phAvant === 'RUCK' && m.phase === 'PORTE' && m.porteur && portAvant && m.porteur.team === portAvant.team) { relayeur = m.porteur; aAgi = false; sorties++; }
    else if (relayeur) {
      if (m.porteur !== relayeur) aAgi = true;
      if (m.phase !== 'PORTE' && m.phase !== 'RUCK') relayeur = null;
      else if (m.phase === 'RUCK' && !aAgi && portAvant === relayeur) { relPlaques++; relayeur = null; }
      else if (aAgi) relayeur = null;
    }
  }
  if (ptPrec && lieDef) rucksLiaisonDef++;
  const s = m.stats;
  return { graine, duree, score: `${m.score.A}-${m.score.B}`, essais: s.A.essais + s.B.essais, rucks, rucksLiaisonDef,
    rucksPousseeDefEffective: pousseeDef, grattages: ev.GRATTE || 0, contreRucks: ev.CONTRE || 0,
    injouables: ev.MELEE_RUCK_INJOUABLE || 0, injEquilibre: ev.INJ_EQ || 0, injSansRelais: ev.INJ_SANS || 0, sorties,
    relayeursPlaquesAvantAction: relPlaques, plaquages: s.A.tacklesMade + s.B.tacklesMade,
    penalitesRuck: (ev.PENALITE_RUCK || 0) + (ev.PENALITE_RUCK_ISOLE || 0) };
}

function photo(fichier) {
  const out = {};
  for (const T of [1463.4, 1819.0]) {
    const m = new MatchEngine(9, 2400, configGOAP());
    while (m.tempsMatch < T - 1e-6) m.tick(0.1);
    out[T] = { possession: m.possession, porteur: m.porteur && m.porteur.team + m.porteur.numero,
      joueurs: tous(m).map((j) => ({ id: j.team + j.numero,
        fiche: JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(j).filter(([k, v]) => (k === 'car' || k === 'gestes' || typeof v === 'number' || typeof v === 'string') && !k.startsWith('_'))))),
        x: j.x, y: j.y, orientation: j.orientation, vitesseCourante: j.vitesseCourante, auSol: j.auSol, solVisuel: j.solVisuel || 0 })) };
  }
  require('fs').writeFileSync(fichier, JSON.stringify(out));
}

function rejeu(fichier, instant, plaqueurId, duree) {
  const snap = JSON.parse(require('fs').readFileSync(fichier, 'utf8'))[instant];
  const m = new MatchEngine(9, 2400, configGOAP());
  for (let i = 0; i < 5; i++) m.tick(0.1); // agents initialisés
  const ETAT = new Set(['x', 'y', 'orientation', 'vitesseCourante', 'auSol', 'solVisuel', 'ruckRecovery', 'missCooldown', 'fixeCooldown', 'horsJeuKick', 'sinBin', 'fatigue', 'team', 'numero', 'sensAttaque', 'channelY']);
  for (const s of snap.joueurs) {
    const j = tous(m).find((k) => k.team + k.numero === s.id);
    for (const [k, v] of Object.entries(s.fiche)) { if (ETAT.has(k)) continue; if (k === 'car' || k === 'gestes') j[k] = Object.assign({}, j[k], v); else if (typeof j[k] === typeof v) j[k] = v; }
    Object.assign(j, { x: s.x, y: s.y, orientation: s.orientation, vitesseCourante: s.vitesseCourante, auSol: s.auSol, solVisuel: s.solVisuel, ruckRecovery: 0, missCooldown: 0, fixeCooldown: 0, horsJeuKick: 0 });
  }
  Object.assign(m, { phase: 'PORTE', possession: snap.possession, timerPhase: 1, ballonEnVol: false, passeVisuelle: null, combinaison: null });
  m.porteur = tous(m).find((k) => k.team + k.numero === snap.porteur);
  const pl = tous(m).find((k) => k.team + k.numero === plaqueurId), sv = pl.solVisuel;
  m._plaquerSurPlace(m.porteur, pl); pl.solVisuel = sv;
  const ag = (j) => m._pilote.agents.find((a) => a.agent.team === j.team && a.agent.numero === j.numero);
  const vus = new Set(m.events.map((e) => e.id)), t0 = m.tempsMatch;
  while (m.tempsMatch < t0 + duree) {
    m.tick(0.1);
    for (const e of m.events) { if (vus.has(e.id)) continue; vus.add(e.id); if (!/STAT|FATIG/.test(e.type)) console.log(`   ${e.type} ${e.team || ''} ${(e.message || '').slice(0, 100)}`); }
    if (m.phase === 'RUCK' && m.ruckPoint) {
      const pt = m.ruckPoint;
      const pres = tous(m).map((j) => ({ j, d: Math.hypot(j.x - pt.x, j.y - pt.y) })).filter((o) => o.d < 8).sort((x, y) => x.d - y.d).slice(0, 6);
      console.log(`+${(m.tempsMatch - t0).toFixed(1)} RUCK ` + pres.map(({ j, d }) => `${j.team}${j.numero}:${d.toFixed(2)}${j._lieRuck === pt ? 'L' : ''}${j._conteste === pt ? 'M' : ''}[${(ag(j) && ag(j).goal) || ''}]`).join(' '));
    } else if (m.phase !== 'PORTE') break;
  }
}

if (mode === 'match') console.log(JSON.stringify(match(Number(a1 || 1), Number(a2 || 4800))));
else if (mode === 'photo') photo(a1);
else if (mode === 'rejeu') rejeu(a1, a2, a3, Number(a4 || 6));
else { console.error('usage : match <graine> [durée] | photo <fichier> | rejeu <fichier> <instant> <plaqueur> [durée]'); process.exit(2); }
