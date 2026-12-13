'use strict';

const { jouer } = require('./trace-phase');

module.exports = ({ scene, instruments, ajouter }) => {
  function enJeu(a, g, maitrise, devant = false) {
    const J = { A9: { dx: -5, y: 35 }, A11: { dx: devant ? -2.6 : -6.3, y: 35 },
      D12: { dx: -1, y: 26 }, D13: { dx: -1, y: 44 }, D10: { dx: 30, y: 35 },
      D15: { dx: 48, y: 35 }, D14: { dx: 48, y: 60 }, D11: { dx: 48, y: 10 } };
    const ctx = scene('UPUNDER', a, g, J, 9, 3);
    const { m, att, agent } = ctx;
    const p = att(9), chasseur = att(11);
    p.gestes = { ...p.gestes, chandelle: maitrise ? 2 : 0, petitPied: 0, passeAuPied: 0, drop: 0 };
    p.jeuPied = 70; p.vitesse = 40; chasseur.vitesse = 99;
    const ag = agent(p);
    ag.playbook = { ...ag.playbook, prixPossession: { nos22: 22, notreMoitie: 22, leurMoitie: 22, leurs22: 22 }, tauxJeuAuPied: 1.5 };
    const obs = instruments(ctx, Object.keys(J));
    // Lire les messages après livraison normale ; ne jamais émettre ou livrer à la place du 9.
    const comm = m._pilote.comm, emis = [], entendus = [];
    const emit = comm.emit.bind(comm), hear = comm.hear.bind(comm);
    comm.emit = (msg) => {
      const r = emit(msg);
      if (r.accepted && msg.kind === 'KICK_HIGH') emis.push({ ...msg });
      return r;
    };
    comm.hear = (args) => {
      const r = hear(args);
      for (const h of r) if (h.kind === 'KICK_HIGH') entendus.push({ ...h, qui: args.listenerId, quand: args.time });
      return r;
    };
    let vol = false, positionsFrappe = null;
    const tenter = m._tenterCoupDePiedJeu;
    m._tenterCoupDePiedJeu = function (j, type, ...args) {
      if (j === p && type === 'CHANDELLE') {
        const coéquipiers = j.team === 'A' ? m.equipeA : m.equipeB;
        positionsFrappe = coéquipiers.filter(k => k !== j && k.auSol === 0 && k.sinBin <= 0
          && Math.hypot(j.x - k.x, j.y - k.y) <= 6).map(k => ({ n: k.numero, avance: (k.x - j.x) * j.sensAttaque }));
      }
      return tenter.call(this, j, type, ...args);
    };
    const r = jouer(ctx, maitrise ? 9 : 1.5, () => {
      if (m.phase === 'COUP_DE_PIED_JEU') vol = true;
      if (vol && m.phase !== 'COUP_DE_PIED_JEU') return 'RETOMBEE ' + m.phase;
      if ((!maitrise || devant) && !vol && m.phase === 'PORTE' && (obs.executions.length || m.tempsMatch > 1.3)) return 'AUTRE CHOIX';
      return null;
    }, () => ({ ...obs.lire(), enVol: m.ballonEnVol, hauteur: m.ballonVolHauteur,
      chasseLegal11: chasseur.horsJeuKick === 0, typePied: m.typeCoupDePiedJeu }));
    const acteurs = obs.acteurs();
    return { ...r, vol, choix: acteurs.A9.find((e) => e.type === 'OPEN_PLAY_CHOSEN'), acteurs,
      frappe: obs.executions.find((e) => e.joueur === 'A9' && e.geste === 'PIED' && e.type === 'CHANDELLE'
        && e.phase === 'COUP_DE_PIED_JEU'), executions: obs.executions, emis, entendus, a, positionsFrappe };
  }
  const depart = 'Demi au milieu du terrain, soutien rapide proche, couverture profonde, consigne et profils identiques entre graines. Ni intention ni tirage forcés.';
  const vraieFrappe = (r) => !!r.frappe && r.choix?.kick === 'CHANDELLE' && r.vol;
  ajouter('UPUNDER-JOUE', 'Le 9 choisit une vraie chandelle ; le ballon vole et des agents lisent la retombée',
    depart, (a, g) => enJeu(a, g, true),
    (r) => [[vraieFrappe(r) && r.issue.startsWith('RETOMBEE') && r.trace.some((t) => t.enVol && t.hauteur > 0.5),
      `choix ${r.choix?.kick}, frappe ${r.frappe?.type}, issue ${r.issue}`],
    [r.trace.some((t) => t.chasseLegal11 && t.A11.placement === 'CONTEST_KICK') ||
      Object.entries(r.acteurs).some(([k, events]) => k[0] === 'D' && events.some((e) => e.placement === 'CONTEST_KICK')),
    'au moins un joueur réagit à la trajectoire ; pas de récupération imposée']]);
  ajouter('UPUNDER-SANS-GESTE', 'Même situation, demi qui ne maîtrise pas la chandelle : une autre option est choisie',
    depart + ' Seule la maîtrise de la chandelle est retirée.', (a, g) => enJeu(a, g, false),
    (r) => [[!!r.choix && r.choix.kick !== 'CHANDELLE' && !r.frappe, `autre choix : ${r.choix?.action} ${r.choix?.kick || ''}`]]);
  ajouter('UPUNDER-APPEL-AVANT', 'Le 9 doit annoncer la chandelle et un trois-quarts l’entendre avant la frappe',
    depart, (a, g) => enJeu(a, g, true),
    (r) => [[r.emis.some((e) => e.speakerId === r.a + '9' && e.time < r.frappe?.t)
      && r.entendus.some((e) => e.qui === r.a + '11' && e.quand < r.frappe?.t),
    `frappe à ${r.frappe?.t} s, ${r.emis.length} KICK_HIGH émis et ${r.entendus.length} entendus`]],
    'La chandelle choisie par le 9 part sans appel KICK_HIGH entendu avant la frappe.',
    (r) => [[vraieFrappe(r), 'doit reproduire une vraie chandelle choisie et frappée par le 9']]);
  ajouter('UPUNDER-AUCUN-CHASSEUR-PLACE', 'Seul soutien proche devant le botteur : il faut préparer la chasse ou renoncer',
    depart + ' L’ailier démarre cette fois devant le botteur ; les autres sont éloignés.',
    (a, g) => enJeu(a, g, true, true),
    (r) => {
      const annonce = r.emis.find((e) => e.speakerId === r.a + '9' && e.time < r.frappe?.t);
      const entendu = r.entendus.some((e) => e.qui === r.a + '11' && e.quand < r.frappe?.t);
      // 6 m = enveloppe de proximité de cette fixture, PAS une règle du jeu
      // ni une distance à figer dans le modèle de décision.
      const derrière = r.positionsFrappe?.some((k) => k.avance <= 0);
      return [[!!r.choix && r.trace[0].A11.x > r.trace[0].A9.x
        && (!r.frappe || (!!annonce && entendu && derrière)),
        `premier choix ${r.choix?.action} ${r.choix?.kick || ''} ; frappe ${r.frappe?.t ?? 'non'} ; chasseur en place ${!!derrière}`]];
    });

};
