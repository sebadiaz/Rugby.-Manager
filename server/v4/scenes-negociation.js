'use strict';

function observer({ m }) {
  const comm = m._pilote.comm, emissions = [], écoutes = [], actions = [];
  const emit = comm.emit.bind(comm), hear = comm.hear.bind(comm);
  const contexte = () => ({ phase: m.phase, t: m.tempsMatch });
  comm.emit = (msg) => {
    const ret = emit(msg);
    if (ret.accepted) emissions.push({ ...contexte(), id: ret.id, genre: msg.kind, acteur: msg.speakerId,
      dest: msg.toId, enRéponseÀ: msg.replyTo, phaseId: msg.phaseId });
    return ret;
  };
  comm.hear = (args) => {
    const ret = hear(args);
    for (const h of ret) écoutes.push({ ...contexte(), genre: h.kind, id: h.id, acteur: h.from, dest: args.listenerId });
    return ret;
  };
  const log = m.log;
  m.log = function (type, equipe, message, extra) {
    const ret = log.call(this, type, equipe, message, extra);
    if (/^MELEE_(PASSE_HUIT|PICK_AND_GO|BALLON_SORTI)|^PASSE$|^COUP_DE_PIED$|^RUCK/.test(type)) {
      actions.push({ ...contexte(), type, equipe, de: extra?.de, vers: extra?.vers, acteur: this.porteur && this.porteur.team + this.porteur.numero });
    }
    return ret;
  };
  return () => ({ emissions, écoutes, actions });
}

module.exports = ({ jouerFixe, jouerRelais, jouerPorteur }) => {
  const cas = [];
  const ajouter = (id, titre, injecte, jouer, verifier, dette = null, prerequis = null) =>
    cas.push({ id: 'NEGOCIATION-' + id, niveau: 'GOAP', lot: 10, titre, injecte, jouer, verifier,
      ...(dette ? { dette, prerequis } : {}) });
  const evt = (r, type, n) => r.dits.find((d) => d.type === type && (!n || d.qui === n));
  const avant = (a, b) => !!a && !!b && a.t < b.t - 1e-8;
  const sortie = (r) => r.sortie?.phase === 'PORTE' && r.sortie.porteur?.startsWith(r.attaque);
  const plan = (r) => evt(r, 'SCRUM_ADVICE', 10);
  const entendu = (r) => evt(r, 'SCRUM_ADVICE_HEARD', 9);
  const appel = (r) => evt(r, 'SCRUM_CALLED', 9);
  const scénario = 'Mêlée à la médiane, mêmes packs, aucun appel injecté ni action imposée.';
  function mêlée(a, g, mode) {
    return jouerFixe('MELEE', a, g, { observer, avantDepart: ({ m }) => {
      if (mode === 'bloque') {
        const original = m._meleeResoudreContestation;
        m._meleeResoudreContestation = function (...args) {
          const ret = original.apply(this, args);
          if (this.melee?.vainqueur === a) this.melee.qualite = 'PRESSION';
          return ret;
        };
      }
      if (mode === 'tardif') {
        const original = m._meleeArriveeBase;
        m._meleeArriveeBase = function (...args) {
          // Un seul stimulus : dégradation du ballon au moment où il arrive à la base.
          // L'état n'est PAS modifié en réponse à une action particulière du 8.
          if (this.melee?.vainqueur === a) this.melee.qualite = 'PRESSION';
          return original.apply(this, args);
        };
      }
      if (mode === 'silence') {
        const hear = m._pilote.comm.hear;
        m._pilote.comm.hear = (args) => hear(args).filter((h) => !(args.listenerId === a + '9'
          && h.from === a + '8' && /^SCRUM_8_(READY|BLOCKED)$/.test(h.kind)));
      }
    } });
  }
  ajouter('MELEE-ACCORD', 'Le 10 propose une orientation, le 8 se dit prêt, le 9 tranche avant la sortie',
    scénario, (a, g) => mêlée(a, g, 'accord'), (r) => {
      const prêt = evt(r, 'SCRUM_8_ANSWER_HEARD', 9), part = evt(r, 'SCRUM_8_GOING_SAID', 8);
      const replie = evt(r, 'SCRUM_9_REPLANS', 9);
      return [[avant(plan(r), entendu(r)) && avant(entendu(r), appel(r)) && avant(prêt, appel(r))
        && prêt.reponse === 'SCRUM_8_READY', 'les deux informations arrivent avant l’annonce du 9'],
        [sortie(r) && avant(appel(r), part) && avant(part, replie) && avant(replie, r.sortie)
          && r.sortie.par?.includes('MELEE_PASSE_HUIT') && r.sortie.porteur === r.attaque + r.demandeHuit?.vers,
          `préparation ${plan(r)?.avis}, choix ${appel(r)?.appel}, annonce ${part?.choix}, sortie ${r.sortie?.porteur}`]];
    });
  ajouter('MELEE-HUIT-REFUSE', 'Le 8 refuse avant la décision ; le 9 ne l’envoie pas malgré le plan',
    'Qualité de balle passée sous pression à la contestation. Aucun état de joueur ni geste imposé.',
    (a, g) => mêlée(a, g, 'bloque'), (r) => {
      const refuse = evt(r, 'SCRUM_8_BLOCKED_SAID', 8), entenduRefus = evt(r, 'SCRUM_8_ANSWER_HEARD', 9);
      return [[avant(refuse, entenduRefus) && avant(entenduRefus, appel(r)) && refuse.raison === 'SOUS_PRESSION',
        'le 8 exprime son refus et le 9 l’entend'],
        [sortie(r) && appel(r)?.appel !== 'SCRUM_8_BREAK' && !evt(r, 'SCRUM_8_GOING_SAID', 8)
          && r.sortie.par?.includes('MELEE_BALLON_SORTI'), `appel ${appel(r)?.appel}, sortie ${r.sortie?.porteur}`]];
    });
  ajouter('MELEE-CHOIX-REVOQUE', 'Le 8 était prêt, la balle se dégrade : abandon annoncé et sortie sans départ du 8',
    'Le seul changement intervient à l’arrivée du ballon à la base : qualité sous pression.',
    (a, g) => mêlée(a, g, 'tardif'), (r) => [[avant(evt(r, 'SCRUM_8_ANSWER_HEARD', 9), appel(r)) &&
      appel(r)?.appel === 'SCRUM_8_BREAK' && avant(appel(r), evt(r, 'SCRUM_8_ABORT_SAID', 8))
      && avant(evt(r, 'SCRUM_8_ABORT_SAID', 8), r.sortie), 'le 8 change de lecture après l’accord'],
      [sortie(r) && !evt(r, 'SCRUM_8_GOING_SAID', 8) && r.sortie.par?.includes('MELEE_BALLON_SORTI'),
        `nouvelle issue : ${r.sortie?.par} par ${r.sortie?.porteur}`]]);
  ajouter('MELEE-NEUF-REVALIDE', 'Après un changement du 8, le 9 accuse et tranche de nouveau avant le geste',
    'Même ballon dégradé à la base que le témoin de renoncement.',
    (a, g) => mêlée(a, g, 'tardif'),
    (r) => {
      const abort = evt(r, 'SCRUM_8_ABORT_SAID', 8);
      const reçu = r.negociation.écoutes.find((e) => e.genre === 'SCRUM_8_ABORT' && e.dest === r.attaque + '9');
      const rechoix = r.dits.find((e) => e.qui === 9 && ['SCRUM_REVISED', 'SCRUM_FINAL_DECISION', 'SCRUM_CALLED'].includes(e.type)
        && e.t >= reçu?.t - 1e-8 && e.t > abort?.t + 1e-8);
      return [[!!reçu && !!rechoix && avant(rechoix, r.sortie),
        `abandon à ${abort?.t} ; entendu à ${reçu?.t?.toFixed(2)} ; décision révisée à ${rechoix?.t} ; sortie à ${r.sortie?.t}`]];
    },
    'Le ballon sort autrement, mais le 9 ne trace pas de nouvelle décision après la révision du 8.',
    (r) => [[sortie(r) && avant(appel(r), evt(r, 'SCRUM_8_ABORT_SAID', 8)) && avant(evt(r, 'SCRUM_8_ABORT_SAID', 8), r.sortie),
      'il faut reproduire un plan initial, la révision du 8 et une sortie réelle']]);
  ajouter('MELEE-SILENCE-HUIT', 'Réponse du 8 inaudible : le 9 finit par trancher sans attendre indéfiniment',
    'Seule la réponse du 8 est retirée de ce que le 9 reçoit ; l’ouvreur et le moteur ne sont pas modifiés.',
    (a, g) => mêlée(a, g, 'silence'), (r) => [[!!plan(r) && !!evt(r, 'SCRUM_8_READY_SAID', 8) &&
      !evt(r, 'SCRUM_8_ANSWER_HEARD', 9) && !!appel(r) && appel(r).appel !== 'SCRUM_8_BREAK'
      && sortie(r) && avant(appel(r), r.sortie), 'réponse formulée mais non reçue, jeu repris sans blocage']]);

  const ruck = (a, g, type) => jouerRelais(type, 9, a, g, { observer });
  ajouter('RUCK-DECISION-MOTEUR', 'Sortie du ruck au large ou fermé : le relayeur agit réellement',
    'Ruck du banc, durée contrôlée de 1,5 s ; soutien large ou côté fermé. Aucune intention injectée.', (a, g) => {
      const large = ruck(a, g, 'LARGE'), ferme = ruck(a, g, 'FERME');
      return { issue: large.issue + ' / ' + ferme.issue, large: { ...large, trace: undefined },
        ferme: { ...ferme, trace: undefined }, trace: large.trace.map(t => ({ ...t, variante: 'large' }))
          .concat(ferme.trace.map(t => ({ ...t, variante: 'fermé' }))) };
    }, (r) => [[['large', 'ferme'].every(k => r[k].sortie != null && r[k].acceptee && r[k].relayeur === r[k].attaque + '9'
      && !r[k].plaqueAvantAction), `ouvert ${r.large.acceptee?.action}, fermé ${r.ferme.acceptee?.action}`]]);
  ajouter('RUCK-PLAN-AVANT', 'Le 10 propose le plan pendant le ruck ; le 9 l’entend et tranche avant l’exécution à la sortie',
    'Ruck du banc avec soutien prêt côté large. Aucun message injecté.',
    (a, g) => ruck(a, g, 'LARGE'), (r) => {
      const ens = r.negociation.emissions;
      const proposition = ens.find((e) => /^RUCK_PLAN(?:_|$)/.test(e.genre) && e.phase === 'RUCK' && e.acteur === r.attaque + '10' && e.phaseId);
      const entendu9 = r.negociation.écoutes.find((e) => e.id === proposition?.id && e.dest === r.attaque + '9');
      const décision = ens.find((e) => /^RUCK_FINAL(?:_|$)/.test(e.genre) && e.acteur === r.attaque + '9'
        && e.phaseId === proposition?.phaseId && e.t >= entendu9?.t - 1e-8);
      return [[!!proposition && !!entendu9 && !!décision && avant(décision, r.acceptee),
        `plan du 10 : ${proposition?.genre ?? 'absent'}, décision du 9 : ${décision?.genre ?? 'absente'}, sortie ${r.sortie} s`]];
    },
    'Le 9 joue réellement la sortie de ruck, mais aucun plan du 10 ni décision négociée avant cette sortie.',
    (r) => [[r.relayeur === r.attaque + '9' && r.sortie > 0 && !!r.acceptee && !r.plaqueAvantAction,
      'une sortie jouée par le 9 et une action acceptée doivent exister']]);
  ajouter('RUCK-DEPART-AU-RAS', 'Même ruck : le 9 part au ras si ce couloir s’ouvre, et passe si le garde le ferme',
    'Soutiens identiques, seul le placement latéral initial du défenseur change (35,8 m contre 48 m).',
    (a, g) => {
      const lancer = (y) => jouerRelais('LARGE', 9, a, g, { observer, extra: { D10: { dx: 4, y } } });
      const fermé = lancer(35.8), ouvert = lancer(48);
      const départ = ouvert.trace.find((t) => t.t >= ouvert.sortie), fin = ouvert.trace.at(-1);
      const avance = départ ? (fin.r_x - départ.r_x) * (a === 'A' ? 1 : -1) : null;
      const latéral = départ ? Math.abs(fin.r_y - départ.r_y) : null;
      return { issue: ouvert.issue + ' / ' + fermé.issue, avance, latéral,
        ouvert: { ...ouvert, trace: undefined }, fermé: { ...fermé, trace: undefined },
        trace: ouvert.trace.map(t => ({ ...t, variante: 'ras libre' })).concat(fermé.trace.map(t => ({ ...t, variante: 'ras tenu' }))) };
    }, (r) => [[r.ouvert.acceptee?.action === 'RUN_AGENT' && r.ouvert.demande?.action === 'RUN' && r.avance >= 2 && r.latéral <= 3,
      `ras : ${r.ouvert.acceptee?.action}, gain ${r.avance} m, écarts latéraux ${r.latéral} m`],
      [r.fermé.acceptee?.action === 'PASS_AGENT' && r.fermé.negociation.actions.some((e) => e.type === 'PASSE' && e.de === 9),
        `ras fermé : ${r.fermé.acceptee?.action}, passe réellement jouée par le 9`]],
    'Comparer le ras et la passe fonctionne côté A, mais pas dans la même scène tournée de 180° côté B.',
    (r) => [[r.ouvert.relayeur === r.ouvert.attaque + '9' && r.fermé.relayeur === r.fermé.attaque + '9'
      && !!r.ouvert.acceptee && !!r.fermé.acceptee, 'le 9 doit avoir réellement joué les deux variantes']]);

  ajouter('RUCK-RAS-SANS-APPUI', 'Sans passe courte propre, le 9 ramasse et gagne du terrain au ras',
    'Ruck du banc, partenaires éloignés ; aucune course ni intention ne sont imposées.',
    (a, g) => {
      const r = jouerRelais('FERME', 9, a, g, { observer, extra: { D10: { dx: 4, y: 48 } } });
      const début = r.trace.find((t) => t.t >= r.sortie), fin = r.trace.at(-1);
      return { ...r, avance: début ? (fin.r_x - début.r_x) * (a === 'A' ? 1 : -1) : null,
        latéral: début ? Math.abs(fin.r_y - début.r_y) : null };
    }, (r) => [[r.relayeur === r.attaque + '9' && r.demande?.action === 'RUN' && r.acceptee?.action === 'RUN_AGENT'
      && r.avance >= 2 && r.latéral <= 3,
    `sortie ${r.relayeur}, course ${r.avance?.toFixed(2)} m, déplacement latéral ${r.latéral?.toFixed(2)} m`]]);
  ajouter('MONTEE-PASSE-PAS-GARANTIE', 'Même demande du 9 : la montée peut empêcher la passe avant que le ballon ne parte',
    '9 en possession à la sortie du regroupement ; défenseur à 4 ou 2,4 m, lancé à 4 m/s. Profils identiques entre graines.',
    (a, g) => {
      const courir = (dx) => jouerPorteur(a, g, { id: 'MONTEE-PASSE', porteur: 9, graineProfils: 3,
        joueurs: { A9: { dx: 0, y: 35 }, A13: { dx: -3, y: 44 }, D12: { dx, y: 35 },
          D13: { dx: 7, y: 43 }, D15: { dx: 22, y: 35 } },
        stats: ({ dfd, att }) => {
          const d = dfd(12), p = att(9);
          d.vitesseCourante = 4;
          d.orientation = Math.atan2(p.y - d.y, p.x - d.x);
        } });
      const marge = courir(4), près = courir(2.4);
      return { issue: marge.issue + ' / ' + près.issue, marge: { ...marge, trace: undefined },
        près: { ...près, trace: undefined }, trace: marge.trace.map(t => ({ ...t, variante: 'avec marge' }))
          .concat(près.trace.map(t => ({ ...t, variante: 'défense proche' }))) };
    }, (r) => {
      const vise = (x) => x.acteurs.A9.find((e) => e.type === 'OPEN_PLAY_CHOSEN' && e.action === 'PASS' && e.vers === 13);
      return [[!!vise(r.marge) && !!vise(r.près), 'même intention réelle de servir le 13'],
        [r.marge.arrive === 'A13' && r.marge.executions.some((e) => e.geste === 'PASSE' && e.demande === 13)
          && r.marge.passes === 1, 'avec de la marge, la passe est reçue'],
        [r.près.contact >= 1 && r.près.issue === 'RUCK' && !r.près.executions.some((e) => e.geste === 'PASSE')
          && !r.près.passes, 'sous la montée, plaqué avant le lâcher, pas une interception ni un échec de réception']];
    });
  return cas;
};
