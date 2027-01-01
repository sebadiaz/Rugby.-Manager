'use strict';

const { jouer, PAS } = require('./trace-phase.js');
const id = (j) => j ? j.team + j.numero : null;

module.exports = function territoire({ construire }) {
  const cases = [];
  const ajouter = (id, titre, injecte, jouer, verifier, niveau = 'MOTEUR') =>
    cases.push({ id, niveau, titre, injecte, jouer, verifier, lot: 7 });
  const scene = (a, g, joueurs) =>
    construire({ id: 'TERRITOIRE', phase: 'PORTE', porteur: 10, ballon: joueurs.A10, joueurs }, a, g);
  const aEu = (r, type) => r.evenements.some((e) => e.type === type);

  function direct(a, g, dx) {
    const ctx = scene(a, g, { A10: { dx, y: 8 } });
    const { m, att, def } = ctx;
    // On injecte une erreur de direction : sortie directe dans les deux cas.
    // Le moteur préfère normalement viser un rebond hors de ses 22.
    m.rng = () => 0.9;
    m._tenterCoupDePiedJeu(att(10), 'TOUCHE');
    m.cibleCoupDePiedY = a === 'A' ? -2 : 72;
    const depart = m.xCoupDePiedJeu, chute = m.cibleCoupDePiedX;
    const r = jouer(ctx, 10, () => m.phase !== 'COUP_DE_PIED_JEU' ? m.phase : null,
      () => ({ bx: m.ballonVolX, by: m.ballonVolY, enVol: m.ballonEnVol }));
    return { ...r, def, chute, depart, marque: m.toucheLanceurX, lanceur: id(m.porteur) };
  }
  for (const [suffixe, dx] of [['DEPUIS-LES-22', -32], ['HORS-DES-22', -12]]) {
    ajouter('PIED-DIRECT-' + suffixe, dx < -28 ? 'Touche directe depuis ses 22 : marque à la sortie'
      : 'Touche directe hors de ses 22 : pas de terrain gagné',
    'Coup demandé, trajectoire directe imposée ; seul le point de frappe change', (a, g) => direct(a, g, dx),
    (r) => [[r.issue === 'TOUCHE' && aEu(r, 'TOUCHE') && r.lanceur?.startsWith(r.def), 'lancer dans le camp qui reçoit'],
      [Math.abs(r.chute - r.depart) > 10 && r.marque === (dx < -28 ? r.chute : r.depart),
        `marque ${r.marque}, départ ${r.depart}, chute ${r.chute}`]]);
  }

  function roule(a, g, dxDepart, dxSortie) {
    const { m, att, def, s } = scene(a, g, { A10: { dx: dxDepart, y: 6 } });
    m._tenterCoupDePiedJeu(att(10), 'TOUCHE');
    // On injecte le dernier rebond, pas la décision du botteur ni le vol.
    m.ballonEnVol = false;
    m.ballonVolX = 50 + dxSortie * s;
    m.ballonVolY = a === 'A' ? 0.12 : 69.88;
    m._rouleBallon = { vx: 0, vy: -4 * s };
    const vu = m.events.at(-1).id;
    const sortie = m._tickRouleBallon(PAS);
    return { issue: m.phase, sortie, possession: m.possession, a, def, marque: m.toucheLanceurX, cible: 50 + dxSortie * s,
      compte: m.stats[a].cinquanteVingtDeux,
      evenements: m.events.filter((e) => e.id > vu) };
  }
  for (const [suffixe, dxDepart, dxSortie, gagne] of [
    ['5022', -3, 32, true], ['REBOND-DEPUIS-CAMP-ADVERSE', 3, 32, false], ['REBOND-HORS-22-ADVERSES', -3, 26, false],
  ]) ajouter('PIED-' + suffixe, gagne ? '50:22 : lancer conservé après rebond' : 'Rebond en touche sans 50:22 : lancer rendu',
    'Dernier rebond près de la ligne injecté ; zone de frappe ou zone de sortie modifiée',
    (a, g) => roule(a, g, dxDepart, dxSortie), (r) => [
      [r.sortie && r.issue === 'TOUCHE' && r.marque === r.cible, 'sortie réelle à la ligne'],
      [r.possession === (gagne ? r.a : r.def) && r.compte === +gagne && aEu(r, 'CINQUANTE_VINGT_DEUX') === gagne, 'lancer et compteur de 50:22'],
    ]);

  function chasse(a, g) {
    const { m, att } = scene(a, g, { A10: { dx: 0, y: 35 }, A11: { dx: 2, y: 35 }, A14: { dx: -2, y: 35 } });
    m._tenterCoupDePiedJeu(att(10), 'CHANDELLE');
    return { issue: m.phase, horsJeuDevant: att(11).horsJeuKick, horsJeuDerriere: att(14).horsJeuKick,
      ligne: att(11).horsJeuKickX, marque: m.xCoupDePiedJeu,
      plaqueurDevant: m._disponiblePourPlaquer(att(11)), plaqueurDerriere: m._disponiblePourPlaquer(att(14)) };
  }
  ajouter('PIED-CHASSE-HORS-JEU', 'Deux chasseurs à ±2 m : seul celui derrière le botteur est en jeu à la frappe',
    'Chandelle demandée au moteur ; état immédiatement après la frappe', chasse, (r) => [
      [r.issue === 'COUP_DE_PIED_JEU' && r.horsJeuDevant > 0 && r.horsJeuDerriere === 0 && r.ligne === r.marque, 'repère de hors-jeu'],
      [!r.plaqueurDevant && r.plaqueurDerriere, 'le joueur devant ne peut pas plaquer'],
    ]);

  function recevoir(a, g, mode) {
    const dx = mode === 'hors-22' ? 25 : mode === 'en-but-defense' || mode === 'en-but-attaque' ? 50 : 34;
    const dedans = dx === 50;
    const ctx = scene(a, g, { A10: { dx: 0, y: 35 },
      D15: { dx: mode === 'en-but-attaque' ? 42 : dx, y: 35 },
      ...(mode === 'en-but-attaque' ? { A14: { dx, y: 35 } } : {}) });
    const { m, att, s, def } = ctx;
    // Le harnais place un état de réception, pas le choix ou la trajectoire.
    if (mode === 'ballon-libre') m._ballonEchappe(att(10));
    else m._tenterCoupDePiedJeu(att(10), 'OCCUPATION');
    // Le chasseur A14 (s'il est là) est remis en jeu avant la réception.
    if (mode === 'en-but-attaque') att(14).horsJeuKick = 0;
    m.ballonEnVol = false; m._receptionEnAttente = true; m._rouleBallon = null;
    m.ballonVolX = 50 + dx * s; m.ballonVolY = 35; m.ballonVolHauteur = 0;
    m.timerReceptionAuSol = mode === 'rebond' ? 0.6 : 0;
    if (dedans) { m._entrerEnBut(); }
    m.rng = () => 0;
    const vu = m.events.at(-1).id;
    m._tickReceptionCoupDePied(PAS);
    return { issue: m.phase, a, def, porteur: id(m.porteur), possession: m.possession,
      marque: m.penaliteRecul?.markX, bx: 50 + dx * s,
      renvoi: m.xCoupEnvoi, score: m.score[a], essais: m.stats[a].essais,
      evenements: m.events.filter((e) => e.id > vu) };
  }
  for (const [suffixe, mode, titre] of [
    ['PRISE-DIRECTE', 'direct', 'Réception directe dans les 22 : la marque donne un coup franc'],
    ['HORS-DES-22', 'hors-22', 'Réception directe hors des 22 : pas de marque'],
    ['APRES-REBOND', 'rebond', 'Réception dans les 22 après rebond : pas de marque'],
    ['SUR-BALLON-LIBRE', 'ballon-libre', 'Ramassage d’un ballon lâché : pas de marque dans les 22'],
  ]) ajouter('MARQUE-' + suffixe, titre, 'Point de réception au sol injecté, ou arrivée de volée ; tirage favorable à la marque',
    (a, g) => recevoir(a, g, mode), (r) => [
      [r.issue === 'PORTE' && r.possession === r.def, 'possession au receveur'],
      [mode === 'direct' ? aEu(r, 'COUP_FRANC') && Math.abs(r.marque - r.bx) < 0.15
        : !aEu(r, 'COUP_FRANC') && r.porteur === r.def + '15' && r.marque === undefined, 'coup franc seulement dans le cas direct admissible'],
    ]);
  ajouter('ENBUT-APLATIT-DEFENSE', 'Coup de pied d’attaque aplati par la défense : renvoi sur la ligne d’en-but',
    'Réception dans l’en-but, seul l’arrière défenseur est à portée', (a, g) => recevoir(a, g, 'en-but-defense'),
    (r) => [[r.issue === 'COUP_ENVOI' && aEu(r, 'EN_BUT_APLATI') && aEu(r, 'RENVOI_EN_BUT') && r.renvoi === r.bx && r.score === 0
      && r.possession === r.def, 'renvoi de la défense, aucun essai']]);
  ajouter('ENBUT-APLATIT-ATTAQUE', 'Coup de pied à suivre : le chasseur remis en jeu aplatit, cinq points',
    'Réception dans l’en-but, seul le chasseur remis en jeu est à portée', (a, g) => recevoir(a, g, 'en-but-attaque'),
    (r) => [[r.issue === 'ESSAI' && aEu(r, 'ESSAI') && !aEu(r, 'RENVOI_EN_BUT') && r.score === 5 && r.essais === 1
      && r.porteur === r.a + '14', 'essai du chasseur, sans renvoi prématuré']]);
  return cases;
};
