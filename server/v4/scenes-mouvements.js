'use strict';

const { jouer } = require('./trace-phase');

module.exports = ({ scene, faire, instruments, premier, placements, pasErreur, passe, demandee, ajouter }) => {
  const has = (r, rôle, what) => placements(r, rôle).some((p) => p.placement === what);
  const aAgi = (r, rôle) => r.acteurs[rôle]?.some((e) => e.type === 'OPEN_PLAY_CHOSEN');
  const terrain = { A12: { dx: 0, y: 35 }, A11: { dx: -3, y: 26 }, A13: { dx: -3, y: 44 },
    D12: { dx: 4, y: 35 }, D10: { dx: 6, y: 36 } };
  for (const [cote, y, n] of [['GAUCHE', 26, 13], ['DROITE', 44, 11]]) {
    ajouter('LECTURE-COUVERTURE-' + cote, 'Même attaque : la fermeture d’un soutien déplace la passe vers l’autre',
      'Deux soutiens visibles ; un seul défenseur change de couloir',
      faire('LECTURE-COUVERTURE', { ...terrain, D13: { dx: 3, y } }),
      (r) => [[pasErreur(r) && demandee(r, 12, n) && passe(r, 12, n),
        `côté couvert ${y}, choix ${premier(r, 'A12')?.vers}, ballon reçu par ${r.arrive}`]]);
  }
  for (const [suffixe, dy, gain] of [['FERME', 35, 6], ['DEBORDE', 13, 5]]) {
    ajouter('COUVERTURE-' + suffixe, dy === 35 ? 'Dernier défenseur dans l’axe : il ferme et atteint le porteur'
      : 'Arrière décalé : il revient, mais le porteur a le temps de prendre du terrain',
    'Porteur à 8 m de la ligne, arrière à 1 m de sa ligne ; seule sa position latérale initiale change',
    faire('ULTIME', { A12: { dx: 42, y: 35 }, D15: { dx: 49, y: dy }, D12: { dx: 20, y: 25 } },
      { duree: 3, finGain: gain }),
    (r) => {
      const t = r.trace.at(-1), d0 = Math.abs(r.trace[0].D15.y - r.trace[0].A12.y), d1 = Math.abs(t.D15.y - t.A12.y);
      return [[pasErreur(r) && aAgi(r, 'A12'), 'le porteur a lu le jeu'],
        [dy === 35 ? r.contact >= 1 && has(r, 'D15', 'PRESS_CARRIER') && r.gain < 6
          : has(r, 'D15', 'COVER_BREAK') && d1 < d0 - 2 && r.issue === 'COURSE' && !r.contact,
        `issue ${r.issue}, mètres ${r.gain}, contact ${r.contact}, écart latéral ${d0.toFixed(1)} → ${d1.toFixed(1)} m`]];
    });
  }

  function ailes(y) {
    return faire('LARGEUR', { A12: { dx: 0, y }, A10: { dx: -4, y: 35 }, A11: { dx: -8, y: 5 }, A14: { dx: -8, y: 63 },
      A15: { dx: -9, y: 38 }, D15: { dx: 25, y: 35 }, D12: { dx: 12, y: 35 }, D13: { dx: 12, y: 48 } },
    { duree: 3, finGain: 3 });
  }
  ajouter('SOUTIEN-MILIEU', 'Ballon au milieu : deux ailes tenues, l’arrière peut s’intercaler',
    'Soutiens et arrière répartis sur la largeur, aucune intention injectée', ailes(35),
    (r) => [[pasErreur(r) && has(r, 'A14', 'PRESERVE_WIDTH') && has(r, 'A11', 'PRESERVE_WIDTH') && has(r, 'A15', 'JOIN_LINE'),
      'ailiers à la largeur et choix d’un intercalé'],
    [r.trace.some((t) => t.A14.x < t.A12.x - 1 && Math.abs(t.A14.y - t.A12.y) > 18),
      'option en retrait dans un autre couloir, pas tous autour du porteur']]);
  ajouter('SOUTIEN-AILE-MIROIR', 'Près d’une touche, c’est l’ailier le plus éloigné du ballon qui doit garder la largeur',
    'Ballon alternativement près de la touche de chaque côté ; scénario rejoué dans les deux sens',
    (a, g) => {
      const gauche = ailes(12)(a, g), droite = ailes(55)(a, g);
      return { issue: gauche.issue + ' / ' + droite.issue, gauche: { ...gauche, trace: undefined },
        droite: { ...droite, trace: undefined }, trace: gauche.trace.map(t => ({ ...t, variante: 'gauche' }))
          .concat(droite.trace.map(t => ({ ...t, variante: 'droite' }))) };
    }, (r) => [[has(r.gauche, 'A14', 'PRESERVE_WIDTH') && !has(r.gauche, 'A11', 'PRESERVE_WIDTH')
      && has(r.droite, 'A11', 'PRESERVE_WIDTH') && !has(r.droite, 'A14', 'PRESERVE_WIDTH'),
    'l’ailier éloigné du ballon doit tenir la largeur en repère relatif']],
    'Les couloirs des ailiers restent liés au repère du terrain : la même scène tournée de 180° ne distribue pas les rôles pareil.',
    (r) => [[pasErreur(r.gauche) && pasErreur(r.droite) && [r.gauche, r.droite].every(x =>
      ['A11','A14'].every(j => placements(x, j).length > 0)), 'les deux ailes doivent avoir pris une décision visible']]);

  function tourner(a, g, proche) {
    const ctx = scene('TOURNER', a, g, { A10: { dx: 0, y: 35 }, A9: { dx: -7, y: 40 }, A14: { dx: -6, y: 49 },
      D7: { dx: proche ? -4 : -7, y: 35 }, D12: { dx: 13, y: 38 }, D15: { dx: 25, y: 33 } }, 10);
    const { m, att, def } = ctx;
    const obs = instruments(ctx, ['A10', 'A9', 'A14', 'D7', 'D12', 'D15']);
    let avant = null, ramasse = null, tPerte = null;
    const r = jouer(ctx, 4, () => {
      if (!avant && m.tempsMatch >= 0.6 && m.phase === 'PORTE' && m.porteur === att(10)) {
        avant = obs.lire(); tPerte = m.tempsMatch;
        // Une courte préhistoire réelle met les agents en mouvement et en
        // perception. Ensuite on déclenche le lâcher ; le ramasseur n'est pas fixé.
        const rng = m.rng; m.rng = () => 0.5;
        try { m._ballonEchappe(att(10)); } finally { m.rng = rng; }
      } else if (avant && !ramasse && m.phase === 'PORTE' && m.porteur) {
        ramasse = { qui: obs.role(m.porteur), t: m.tempsMatch, possession: m.possession };
      }
      if (ramasse && m.tempsMatch - ramasse.t >= 1.4) return 'APRES RAMASSAGE';
      return null;
    }, () => obs.lire());
    return { ...r, avant, ramasse, tPerte, acteurs: obs.acteurs(), executions: obs.executions, a, def,
      premierGain: r.trace.find((t) => t.possession === def)?.t,
      reprises: r.trace.filter((t) => ramasse && t.t >= ramasse.t - 1e-8)
        .map(t => ({ t: t.t, qui: t.porteur, A14: t.A14.but, A10: t.A10.but, D7: t.D7.but, D12: t.D12.but })),
      pertes: m.stats[a].turnoversConcedes };
  }
  for (const proche of [true, false]) ajouter(proche ? 'TURNOVER-RENVERSEMENT' : 'TURNOVER-CONTROLE-CONSERVE',
    proche ? 'Après perte et récupération adverse, les deux camps changent de rôles'
      : 'Même lâcher, adversaire plus éloigné : contrôle sans renversement du jeu',
    '0,6 s de jeu GOAP avant un lâcher arrière centré injecté ; seul le placement initial du défenseur change',
    (a, g) => tourner(a, g, proche), (r) => [
      [pasErreur(r) && r.issue === 'APRES RAMASSAGE' && r.avant?.D7.but === 'DEFEND' && r.ramasse?.t > r.tPerte,
        'avant/après réellement observé, pas de réinitialisation des agents'],
      [proche ? r.ramasse?.qui === 'D7' && r.ramasse.possession === r.def && r.pertes === 1
        && r.reprises.some((t) => ['BE_PASS_OPTION', 'SUPPORT_CARRIER', 'RETURN_TO_PLAYBOOK'].includes(t.D12) && t.D12 !== r.avant.D12.but)
        && r.reprises.some((t) => ['DEFEND', 'COVER_BACKFIELD', 'PREVENT_TRY'].includes(t.A14) && t.A14 !== r.avant.A14.but)
        : r.ramasse?.possession === r.a && r.pertes === 0 && !r.premierGain,
      `ramassage ${r.ramasse?.qui}, pertes ${r.pertes}, première bascule ${r.premierGain}, choix D7 ${r.acteurs.D7.filter(e => e.type === 'OPEN_PLAY_CHOSEN').map(e => e.action).join('|')}`],
    ]);
};
