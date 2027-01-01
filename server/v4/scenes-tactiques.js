'use strict';

const { jouer } = require('./trace-phase');
const id = (j) => j ? j.team + j.numero : null;
const mm = (x) => Number.isFinite(x) ? +x.toFixed(2) : null;

function instruments(ctx, roles) {
  const { m, att, dfd, agent, s } = ctx;
  const joueurs = Object.fromEntries(roles.map((r) => [r, (r[0] === 'A' ? att : dfd)(+r.slice(1))]));
  const role = (j) => j ? (j.team === ctx.attaque ? 'A' : 'D') + j.numero : null;
  const lire = () => Object.fromEntries(Object.entries(joueurs).map(([k, j]) => {
    const a = agent(j), jeu = m._intentionsAgents?.get(id(j))?.jeu;
    return [k, { x: mm((j.x - 50) * s), y: mm(s > 0 ? j.y : 70 - j.y), but: a.goal,
      placement: a.placement?.placementGoal ?? null, action: a.executor.current?.name ?? null,
      auSol: mm(j.auSol), jeu: jeu ? { action: jeu.action, vers: jeu.vers, kick: jeu.kick, type: jeu.type } : null,
      cible: a.placement?.target ? { x: mm((a.placement.target.x - 50) * s),
        y: mm(s > 0 ? a.placement.target.y : 70 - a.placement.target.y) } : null }];
  }));
  function acteurs() {
    return Object.fromEntries(Object.entries(joueurs).map(([k, j]) => [k, agent(j).events
      .filter((e) => ['OPEN_PLAY_CHOSEN', 'PLACEMENT_CHOSEN', 'ACTION_STARTED', 'ACTION_FAILED', 'DECISION_ERROR'].includes(e.type))
      .map((e) => ({ t: e.t, type: e.type, but: e.goal, action: e.action, kick: e.kick, vers: e.vers,
        decalage: e.decalage, placement: e.placement, raison: e.reason ?? e.message,
        options: (e.options || []).slice(0, 5).map((o) => [o.action, o.vers, o.kick, mm(o.valeur)]) }))]));
  }
  // Ces enveloppes ne changent ni demande ni résultat. En phase avec le vol,
  // une cible désignée n'est pas encore un porteur réellement en mesure d'agir.
  const executions = [];
  for (const nom of ['_tenterPasse', '_tenterCoupDePiedJeu']) {
    const original = m[nom];
    m[nom] = function (j, ...args) {
      const r = original.call(this, j, ...args);
      executions.push({ t: mm(this.tempsMatch), joueur: role(j), geste: nom === '_tenterPasse' ? 'PASSE' : 'PIED',
        type: nom === '_tenterPasse' ? null : args[0], demande: nom === '_tenterPasse' ? args[1] : null,
        refus: r === false, porteur: role(this.porteur), possession: this.possession, phase: this.phase,
        cibleX: nom === '_tenterCoupDePiedJeu' ? mm(this.cibleCoupDePiedX) : null,
        cibleY: nom === '_tenterCoupDePiedJeu' ? mm(this.cibleCoupDePiedY) : null });
      return r;
    };
  }
  return { lire, acteurs, role, executions };
}

module.exports = function tactiques({ construire }) {
  const cas = [];
  const ajouter = (id, titre, injecte, jouer, verifier, dette = null, prerequis = null) =>
    cas.push({ id, titre, injecte, jouer, verifier, lot: 9, niveau: 'GOAP', ...(dette ? { dette, prerequis } : {}) });
  function scene(id, a, g, joueurs, porteur = 12, graineProfils) {
    return construire({ id, phase: 'PORTE', porteur, ballon: joueurs['A' + porteur], joueurs, graineProfils }, a, g);
  }
  function jouerPorteur(a, g, spec) {
    const n = spec.porteur ?? 12;
    const ctx = scene(spec.id, a, g, spec.joueurs, n, spec.graineProfils);
    const { m, att, dfd, s, def } = ctx;
    const p = att(n), depart = { x: p.x, y: p.y };
    if (spec.stats) spec.stats(ctx);
    const roles = [...new Set(['A' + n, ...Object.keys(spec.joueurs)])];
    const obs = instruments(ctx, roles);
    let arrive = null, premièrePasse = null;
    const r = jouer(ctx, spec.duree ?? 3, () => {
      if (!premièrePasse && m.passeVisuelle?.cible && m.passeVisuelle.cible !== p) premièrePasse = obs.role(m.passeVisuelle.cible);
      if (premièrePasse && !m.passeVisuelle && m.phase === 'PORTE') {
        arrive = obs.role(m.porteur);
        return 'RECEPTION';
      }
      if (m.phase !== 'PORTE') return m.phase;
      if (spec.finGain && (p.x - depart.x) * s >= spec.finGain) return 'COURSE';
      return null;
    }, () => ({ ...obs.lire(), cibleEnVol: obs.role(m.passeVisuelle?.cible) }));
    return { ...r, a, def, porteur: obs.role(m.porteur), passage: premièrePasse, arrive, acteurs: obs.acteurs(), executions: obs.executions,
      gain: mm((p.x - depart.x) * s), deplacementY: mm((p.y - depart.y) * s),
      passes: m.stats[a].passes, coups: m.stats[a].kicks, contact: m.stats[def].tacklesAttempted,
      essais: m.stats[a].essais };
  }
  const premier = (r, rôle) => r.acteurs[rôle]?.find((e) => e.type === 'OPEN_PLAY_CHOSEN');
  const placements = (r, rôle) => r.acteurs[rôle]?.filter((e) => e.type === 'PLACEMENT_CHOSEN') || [];
  const pasErreur = (r) => Object.values(r.acteurs).every(es => es.every(e => e.type !== 'DECISION_ERROR'));
  const passe = (r, n, attendu) => r.executions.some((e) => e.geste === 'PASSE' && e.joueur === 'A' + n && e.demande === attendu
    && !e.refus && e.porteur === 'A' + attendu) && r.arrive === 'A' + attendu && r.passes > 0;
  const demandee = (r, n, vers) => r.acteurs['A' + n]?.some((e) => e.type === 'OPEN_PLAY_CHOSEN' && e.action === 'PASS' && e.vers === vers);
  const CARRE = { A12: { dx: 0, y: 35 }, A13: { dx: -3, y: 44 },
    D12: { dx: 4, y: 33 }, D13: { dx: 4, y: 37 }, D10: { dx: 6, y: 35 } };
  const faire = (id, joueurs, opts = {}) => (a, g) => jouerPorteur(a, g, { id, joueurs, ...opts });
  const aAgi = (r, who) => r.acteurs[who].some(e => e.type === 'OPEN_PLAY_CHOSEN');
  const vole = (r, joueur) => r.trace.some((t) => t.cibleEnVol === joueur);

  ajouter('LECTURE-SERVIR-EXTERIEUR', 'Rideau serré devant : servir le partenaire disponible à droite',
    'Centre et soutien séparés ; trois défenseurs dans l’axe ; aucun tirage ni intention injectés',
    faire('SERVIR', CARRE), (r) => [[pasErreur(r) && demandee(r, 12, 13) && passe(r, 12, 13) && vole(r, 'A13'),
      `demandes : ${r.acteurs.A12.filter(e => e.type === 'OPEN_PLAY_CHOSEN').map(e => e.action + (e.vers || '')).join('|')} ; reçu : ${r.arrive}`]]);
  ajouter('LECTURE-SERVIR-INTERIEUR', 'Même rideau, soutien à gauche : servir ce côté et non le précédent',
    'Géométrie latérale de la scène précédente retournée, sans inversion de possession',
    faire('SERVIR-INT', Object.fromEntries(Object.entries(CARRE).map(([k,j]) => [k, {dx:j.dx,y:70-j.y}]))),
    (r) => [[pasErreur(r) && demandee(r, 12, 13) && passe(r, 12, 13) && vole(r, 'A13'),
      `réception : ${r.arrive} ; passe exécutée : ${r.passes}`]]);
  ajouter('LECTURE-SOUTIEN-AU-SOL', 'Même fermeture, soutien au sol : ne pas lui remettre le ballon',
    'Seule l’indisponibilité du 13 avant la première lecture change',
    faire('APPUI-SOL', CARRE, { stats: ({ att }) => { att(13).auSol = 5; } }),
    (r) => [[pasErreur(r) && aAgi(r, 'A12') && !demandee(r, 12, 13) && !vole(r, 'A13'),
      `contact : ${r.contact}, premier choix : ${premier(r, 'A12')?.action}`]]);
  ajouter('LECTURE-COULOIR-LIBRE', 'Couloir libre à l’approche du rideau : avancer balle en main',
    'Même 12 et même soutien, trois défenseurs écartés latéralement ; aucune action injectée',
    faire('COULOIR', { ...CARRE, D12: { dx: 4, y: 23 }, D13: { dx: 4, y: 49 }, D10: { dx: 6, y: 20 } }, { finGain: 4 }),
    (r) => [[pasErreur(r) && premier(r, 'A12')?.action === 'RUN' && r.issue === 'COURSE' && r.porteur === 'A12'
      && !r.passes && r.gain >= 4, `choix ${premier(r, 'A12')?.action}, gain ${r.gain} m, ${r.issue}`]]);

  // Expose les aides aux autres familles sans importer le banc (pas de cycle).
  return { cas, scene, faire, jouerPorteur, instruments, premier, placements, pasErreur, passe, demandee, aAgi, vole, ajouter };
};
