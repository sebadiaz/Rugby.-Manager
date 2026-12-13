// Lot 5 du banc : chaque scène repart d'un moteur neuf. Aucun code de production.
'use strict';

module.exports = function phases({ construire, espionnerMethode }) {
  const PAS = 0.1;
  const id = (j) => j ? j.team + j.numero : null;
  const r3 = (x) => +x.toFixed(3);
  const items = (r, type) => r.evenements.filter((e) => e.type === type);

  // L'horloge de match peut s'arrêter pendant une remise en place. La limite
  // porte sur le nombre de ticks, pas sur l'horloge de jeu.
  function jouer(ctx, secondes, fin, releve = () => ({})) {
    const { m } = ctx;
    const trace = [], evenements = [];
    let vu = m.events.at(-1)?.id ?? 0;
    const lire = (pas) => {
      for (const e of m.events) if (e.id > vu) {
        evenements.push({ type: e.type, equipe: e.team, t: r3(pas * PAS), message: e.message, distance: e.distance, decalage: e.decalage });
        vu = e.id;
      }
    };
    const noter = (pas) => trace.push({ t: r3(pas * PAS), chrono: r3(m.tempsMatch),
      phase: m.phase, possession: m.possession, porteur: id(m.porteur), ...releve() });
    noter(0);
    for (let i = 1; i <= Math.round(secondes / PAS); i++) {
      m.tick(PAS);
      lire(i);
      noter(i);
      const issue = fin();
      if (issue) return { issue, duree: r3(i * PAS), evenements, trace };
    }
    return { issue: 'ÉVÉNEMENT ABSENT', duree: secondes, evenements, trace };
  }

  function maul(attaque, graine, receptionDirecte) {
    const ctx = construire({ id: 'MAUL-IMMOBILE', phase: 'PORTE', porteur: 8,
      joueurs: { A8: { dx: 0, y: 35 }, A6: { dx: -0.7, y: 35 }, A9: { dx: -1.6, y: 35 },
        D4: { dx: 0.6, y: 35 }, D5: { dx: 0.8, y: 35.8 } } }, attaque, graine);
    const { m, att, dfd } = ctx;
    // Deux branches identiques sauf provenance du ballon. Cas d'arbitrage :
    // poussée nulle et tirage haut empêchent de sortir par un geste aléatoire.
    m._receptionDirecte = receptionDirecte;
    m._formerMaul(att(8), dfd(4));
    m._maulCalculerPoussee = () => 0;
    m.rng = () => 0.999999;
    const r = jouer(ctx, 14, () => m.phase !== 'MAUL' ? m.phase : null,
      () => ({ etatMaul: m.maul?.etat, delai: m.maul?.timerUseIt, x: m.maul?.x }));
    return { ...r, introduction: m.melee?.equipeIntroduction, attendu: receptionDirecte ? attaque : ctx.def };
  }

  function avantage(attaque, graine, type, perte, gain) {
    const { m, att, dfd, def, s } = construire({ id: 'AVANTAGE', phase: 'PORTE', porteur: 12,
      joueurs: { A12: { dx: 0, y: 35 }, D12: { dx: 1, y: 36 } } }, attaque, graine);
    // MOTEUR : on pose l'état APRÈS la faute, puis celui lu par l'arbitre.
    // Ni la conquête ni la progression ne sont attribuées au GOAP.
    const appels = [];
    const marque = { x: att(12).x, y: att(12).y };
    espionnerMethode(m, '_traiterPenalite', (_, equipe, pos) => appels.push({ type: 'PENALITE', equipe, ...pos }));
    espionnerMethode(m, '_accorderMelee', (_, fautive, pos) => appels.push({ type: 'MELEE', equipe: fautive === 'A' ? 'B' : 'A', ...pos }));
    m._jouerAvantage(type, def, attaque, marque, 'Faute injectée par le banc');
    if (perte) { m.porteur = dfd(12); m.possession = def; }
    else m.porteur.x += gain * s;
    m._tickAvantage(PAS);
    const evenements = m.events.filter((e) => e.type.startsWith('AVANTAGE')).map((e) => ({ type: e.type, equipe: e.team }));
    return { issue: evenements.at(-1)?.type, marque, appels, attaque, actif: !!m.avantage, introduction: m.melee?.equipeIntroduction, evenements };
  }

  function marque(attaque, graine, y) {
    const dx = 49;
    const ctx = construire({ id: 'ESSAI-TRANSFORMATION', phase: 'PORTE', porteur: 14, ballon: { dx, y },
      joueurs: { A14: { dx, y }, D15: { dx: 43, y: 35 } } }, attaque, graine);
    const { m, def } = ctx;
    const r = jouer(ctx, 72, () => m.phase === 'COUP_ENVOI' ? 'COUP_ENVOI' : null,
      () => ({ scoreAttaque: m.score[attaque], ballonEnVol: m.ballonEnVol }));
    return { ...r, attaque, def, score: m.score[attaque], essais: m.stats[attaque].essais,
      tirs: m.stats[attaque].transformationsTentees, renvoiX: m.xCoupEnvoi, decalage: Math.abs(35 - y) };
  }

  function envoi(attaque, graine, profondeur) {
    const ctx = construire({ id: 'ENVOI', phase: 'PORTE', porteur: 10,
      joueurs: { A10: { dx: 0, y: 35 } } }, attaque, graine);
    const { m, def } = ctx;
    // Le moteur choisit normalement la cible puis simule le vol et arbitre.
    // Ici seule la distance de la cible est posée pour encadrer la ligne des 10 m.
    m._choisirCibleCoupEnvoi = () => ({ dm: profondeur, y: 35, tVol: 2.6, variante: 'central' });
    m._nouvelleManche(def);
    const distance = Math.abs(m.ballonCibleX - m.xCoupEnvoi);
    const r = jouer(ctx, 32, () => m.phase !== 'COUP_ENVOI' ? m.phase : null,
      () => ({ enPlace: m.envoiEnPlace, bx: m.ballonVolX, by: m.ballonVolY, hauteur: m.ballonVolHauteur }));
    const avanceEnVol = Math.max(0, ...r.trace.filter((p) => p.phase === 'COUP_ENVOI' && p.enPlace && p.hauteur > 0)
      .map((p) => (p.bx - 50) * ctx.s));
    return { ...r, distance, avanceEnVol, receveurAttendu: def, introduction: m.melee?.equipeIntroduction, meleeX: m.melee?.x };
  }

  const cas = (id, niveau, titre, injecte, jouer, verifier) => ({ id, niveau, lot: 5, titre, injecte, jouer, verifier });
  return [
    ...[false, true].map((direct) => cas(direct ? 'MAUL-RECEPTION-DIRECTE' : 'MAUL-USE-IT', 'MOTEUR',
      direct ? 'Maul injouable après réception directe : mêlée au réceptionneur' : 'Maul arrêté : annonce, cinq secondes, puis mêlée à la défense',
      'Maul formé par le moteur ; poussée bloquée et tirage haut ; seule la réception directe varie',
      (a, g) => maul(a, g, direct), (r) => {
        const [use] = items(r, 'MAUL_USE_IT'), [inj] = items(r, 'MAUL_INJOUABLE');
        return [[items(r, 'MAUL_ARRET_UN').length === 1 && items(r, 'MAUL_ARRET_DEUX').length === 1 && items(r, 'MAUL_USE_IT').length === 1, 'arrêts et annonce uniques'],
          [!!use && !!inj && inj.t - use.t >= 4.99 && inj.t - use.t <= 5.11, 'cinq secondes après « use it »'],
          [r.issue === 'MELEE' && r.introduction === r.attendu, `mêlée ${r.introduction}, attendue ${r.attendu}`]];
      })),
    ...['MELEE', 'PENALITE'].map((type) => cas('AVANTAGE-RETOUR-' + type, 'MOTEUR',
      'Avantage perdu avant bénéfice : retour à la marque et à la bonne sanction',
      'Avantage initialisé puis possession cédée avant un tick arbitre',
      (a, g) => avantage(a, g, type, true, 0), (r) => [[r.issue === 'AVANTAGE_REVIENT' && !r.actif, 'retour effectif'],
        [r.appels.length === 1 && r.appels[0].type === type && r.appels[0].equipe === r.attaque
          && r.appels[0].x === r.marque.x && r.appels[0].y === r.marque.y, 'sanction unique à la marque'],
        [type !== 'MELEE' || r.introduction === r.attaque, 'introduction au bénéficiaire']])),
    cas('AVANTAGE-GAIN-DE-TERRAIN', 'MOTEUR', 'Le même avantage, avec un gain clair, se termine sans reprise',
      'Avantage de mêlée ; seul le déplacement du porteur varie (0 ou 15 m)',
      (a, g) => { const r = avantage(a, g, 'MELEE', false, 15); return { ...r, controle: avantage(a, g, 'MELEE', false, 0) }; },
      (r) => [[r.issue === 'AVANTAGE_JOUE' && !r.actif && r.appels.length === 0, 'gain concret et aucune reprise'],
        [r.controle.actif && r.controle.issue === 'AVANTAGE' && r.controle.appels.length === 0, 'sans gain, avantage encore ouvert']]),
    ...[35, 8].map((y) => cas(y === 35 ? 'ESSAI-TRANSFO-AXE' : 'ESSAI-TRANSFO-TOUCHE', 'SEQUENCE',
      'Essai en course, une transformation dans son axe, puis renvoi par l’équipe qui a encaissé',
      'Porteur à 1 m de la ligne, défense loin ; seul le couloir du porteur varie', (a, g) => marque(a, g, y), (r) => {
        const [essai] = items(r, 'ESSAI');
        const tirs = r.evenements.filter((e) => /^TRANSFORMATION_(REUSSIE|RATEE)$/.test(e.type));
        const [tir] = tirs, [renvoi] = items(r, 'COUP_ENVOI');
        return [[items(r, 'ESSAI').length === 1 && essai.equipe === r.attaque && r.essais === 1, 'un essai du bon camp'],
          [tirs.length === 1 && tir.equipe === r.attaque && r.tirs === 1 && tir.decalage === r.decalage && tir.t > essai?.t, 'un tir après l’essai dans son axe'],
          [!!tir && r.score === (tir.type === 'TRANSFORMATION_REUSSIE' ? 7 : 5), `score : ${r.score}`],
          [r.issue === 'COUP_ENVOI' && items(r, 'COUP_ENVOI').length === 1 && renvoi.equipe === r.def &&
            r.renvoiX === 50 && renvoi.t >= tir?.t, 'renvoi au centre par le camp qui a encaissé']];
      })),
    ...[6, 14].map((d) => cas(d === 6 ? 'ENVOI-TROP-COURT' : 'ENVOI-AU-DELA-DES-DIX', 'MOTEUR',
      d === 6 ? 'Coup d’envoi trop court : mêlée au centre dans le moteur' : 'Coup d’envoi qui dépasse 10 m : pas de sanction pour longueur',
      'Cible dans l’axe à 6 ou 14 m ; placement, vol et réception laissés au moteur', (a, g) => envoi(a, g, d),
      (r) => [[r.distance === d && r.issue !== 'ÉVÉNEMENT ABSENT', `portée ${r.distance} m, issue ${r.issue}`],
        [d === 6 ? r.avanceEnVol > 0 && r.avanceEnVol < 10 : r.avanceEnVol >= 10, 'ligne franchie ou non pendant le vol'],
        [d === 6 ? items(r, 'COUP_ENVOI_COURT').length === 1 && r.issue === 'MELEE' && r.meleeX === 50 &&
          r.introduction === r.receveurAttendu : items(r, 'COUP_ENVOI_COURT').length === 0, 'issue selon la ligne des 10 m']])),
  ];
};
