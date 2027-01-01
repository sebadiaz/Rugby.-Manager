'use strict';

const { jouer } = require('./trace-phase.js');

module.exports = function reprises({ construire }) {
  const cases = [];
  const ajouter = (id, titre, injecte, jouer, verifier, niveau = 'SEQUENCE') =>
    cases.push({ id, niveau, titre, injecte, jouer, verifier, lot: 8 });
  const scene = (a, g, joueurs, porteur = 9) =>
    construire({ id: 'REPRISES', phase: 'PORTE', porteur, ballon: joueurs['A' + porteur], joueurs }, a, g);
  const event = (r, type) => r.evenements.find((e) => e.type === type);

  function jeuRapide(a, g, dx, auSol, repli = 5) {
    const ctx = scene(a, g, { A9: { dx, y: 35 }, D6: { dx: Math.min(49, dx + repli), y: 36 } });
    const { m, att, dfd, s, def } = ctx;
    // Si la marque est près de l'en-but, tous les autres défenseurs sont en dehors
    // du champ de ce test : ils reculent normalement, on ne change pas leur intention.
    const d = dfd(6);
    if (auSol) { d.auSol = 3; d._solX = d.x; d._solY = d.y; }
    m._lancerJeuRapidePenalite(a, { x: att(9).x, y: att(9).y });
    const ligne = m.penaliteRecul.ligne, attendu = Math.min(100, Math.max(0, 50 + (dx + 10) * s));
    const r = jouer(ctx, 10, () => !m.penaliteRecul ? 'REPRISE' : null,
      () => ({ reculDefenseur: (d.x - ligne) * s, auSol: d.auSol, horsJeu: d.horsJeuKick }));
    return { ...r, ligne, attendu, def, a, possession: m.possession, tapeur: m.porteur?.numero, horsJeu: d.horsJeuKick,
      recul: (d.x - ligne) * s, disponible: m._disponiblePourPlaquer(d) };
  }
  for (const [suffixe, dx, auSol, repli, disponible] of [
    ['AU-SOL-DANS-LES-DIX', 0, true, 5, false],
    ['DEBOUT-DANS-LES-DIX', 0, false, 5, false],
    ['DEBOUT-REPLIE', 0, false, 11, true],
    ['SUR-LA-LIGNE', 46, true, 5, false],
  ]) {
    ajouter('JEURAPIDE-' + suffixe, disponible ? 'Jeu rapide : défenseur déjà replié, donc disponible'
      : 'Jeu rapide : le défenseur qui n’a pas reculé ne peut pas plaquer',
    'Reprise demandée à la marque ; état et position initiale du fautif contrôlés',
    (a, g) => jeuRapide(a, g, dx, auSol, repli), (r) => [
      [r.issue === 'REPRISE' && r.possession === r.a && r.tapeur === 9 && r.ligne === r.attendu, 'reprise par le bon camp au repère attendu'],
      [disponible ? r.recul >= -0.5 && r.horsJeu === 0 && r.disponible : r.recul < -0.5 && r.horsJeu > 0 && !r.disponible,
        `recul relatif ${r.recul.toFixed(2)}, hors-jeu ${r.horsJeu}, disponible ${r.disponible}`],
    ]);
  }

  function tir(a, g, reussite, sirene) {
    const ctx = scene(a, g, { A9: { dx: 28, y: 35 }, A10: { dx: 28, y: 34 } });
    const { m, att, s, def } = ctx;
    if (sirene) { m.miTempsJouee = true; m.tempsMatch = m.dureeMatch - 0.2; }
    m._lancerTirPenalite(a, { x: att(9).x, y: att(9).y }, 22);
    // Seule l'issue du tir est rendue déterministe par le tirage ; le temps,
    // le vol, le score, et le type de reprise restent à calculer.
    m.rng = () => reussite ? 0 : 0.999999;
    const r = jouer(ctx, 72, () => sirene ? m.phase === 'TERMINE' && 'TERMINE'
      : m.phase === 'COUP_ENVOI' && 'COUP_ENVOI', () => ({ score: m.score[a], enVol: m.ballonEnVol }));
    return { ...r, def, a, points: m.score[a], tentatives: m.stats[a].penalitesButTentees,
      lanceur: m._dernierEquipeKick, reprise: m.xCoupEnvoi, attendu: reussite ? 50 : 50 + 28 * s };
  }
  for (const [suffixe, reussite, sirene, titre] of [
    ['POTEAUX-REUSSIE', true, false, 'Pénalité réussie : +3 et coup de pied de reprise au centre'],
    ['POTEAUX-RATEE', false, false, 'Pénalité ratée : aucun point et renvoi aux 22'],
    ['POTEAUX-APRES-SIRENE', true, true, 'Tir engagé avant 80:00 : le résultat compte avant le coup de sifflet final'],
  ]) ajouter('SANCTION-' + suffixe, titre,
    'Tir demandé à 22 m, tirage contrôlé ; dernier cas démarré 0,2 s avant 80:00', (a, g) => tir(a, g, reussite, sirene), (r) => {
      const frappe = event(r, reussite ? 'PENALITE_REUSSIE' : 'PENALITE_RATEE'), fin = event(r, 'FIN_MATCH');
      const reprise = event(r, reussite ? 'COUP_ENVOI' : 'RENVOI_22');
      return [[!!frappe && frappe.equipe === r.a && r.tentatives === 1 && r.points === (reussite ? 3 : 0), 'un tir compté et bons points'],
        [!!reprise && reprise.equipe === r.def && r.lanceur === r.def && r.reprise === r.attendu, 'type, camp et marque de la reprise'],
        [sirene ? r.issue === 'TERMINE' && !!fin && fin.t > frappe?.t : r.issue === 'COUP_ENVOI' && !fin, 'chronologie après la frappe']];
    }, 'MOTEUR');

  function coin(a, g, sirene) {
    const ctx = scene(a, g, { A9: { dx: 32, y: 14 } });
    const { m, s } = ctx;
    if (sirene) { m.miTempsJouee = true; m.tempsMatch = m.dureeMatch; m._sonnerie = { aJouer: null, vu: false }; }
    m._accorderPenaliteTouche(a, { x: 50 + 32 * s, y: a === 'A' ? 14 : 56 });
    const r = jouer(ctx, 16, () => m.phase === 'TERMINE' ? 'FIN PREMATUREE'
      : m.phase === 'TOUCHE' && !m.penTouche ? 'TOUCHE' : null, () => ({ porteur: m.porteur?.numero, enVol: m.ballonEnVol }));
    return { ...r, a, possession: m.possession, lanceur: m.porteur?.numero, distance: Math.abs(50 + 50 * s - m.toucheLanceurX),
      protege: m._sonnerie?.aJouer, toucheRapide: !!m.toucheRapide };
  }
  for (const sirene of [false, true]) ajouter(sirene ? 'SANCTION-TOUCHE-APRES-SIRENE' : 'SANCTION-TOUCHE-AU-COIN',
    sirene ? 'Pénalité en touche après la sirène : la dernière touche reste à jouer' : 'Pénalité au coin : l’équipe qui botte garde le lancer à cinq mètres',
    'Option pénalité en touche injectée ; la branche après la sirène part du signal de fin déjà posé',
    (a, g) => coin(a, g, sirene), (r) => [[r.issue === 'TOUCHE' && r.possession === r.a && r.lanceur === 2 && r.distance === 5
      && !r.toucheRapide && (!sirene || r.protege === 'TOUCHE'), `issue ${r.issue}, lanceur ${r.lanceur}, distance ${r.distance}`]]);

  function fin(a, g, miTemps, avant) {
    const ctx = scene(a, g, { A9: { dx: 0, y: 20 } });
    const { m, att, def } = ctx;
    m.miTempsJouee = !miTemps;
    m.tempsMatch = (miTemps ? m.dureeMiTemps : m.dureeMatch) - (avant ? 0.3 : 0.05);
    m.equipeKickPremiereMiTemps = a;
    if (avant) m._accorderTouche(def, { x: 50, y: a === 'A' ? 0 : 70 }, 'PORTE');
    let mort = false, vivantApres = false;
    const r = jouer(ctx, avant ? 0.5 : 6, () => {
      if (!avant && !mort && m._sonnerie && m.phase === 'PORTE') {
        vivantApres = true;
        // Injecter le ballon porté dehors APRÈS avoir réellement observé que le jeu continue.
        m._accorderTouche(a, { x: att(9).x, y: a === 'A' ? 0 : 70 }, 'PORTE');
        mort = true;
        return null;
      }
      if (m.phase === 'COUP_ENVOI' && miTemps) return 'REPRISE';
      if (m.phase === 'TERMINE') return 'TERMINE';
      if (avant && m.tempsMatch > m.dureeMatch && m.phase === 'TOUCHE') return 'TOUCHE A JOUER';
      return null;
    });
    return { ...r, vivantApres, a, def };
  }
  for (const [suffixe, miTemps, avant, titre] of [
    ['BALLON-VIVANT', false, false, '80:00 : ballon vivant d’abord, fin sur la nouvelle touche ensuite'],
    ['TOUCHE-DEJA-ACCORDEE', false, true, '80:00 : une touche déjà accordée n’est pas annulée'],
    ['MI-TEMPS', true, false, '40:00 : ballon mort, pause, puis reprise par l’autre équipe'],
  ]) ajouter('CHRONO-' + suffixe, titre,
    'Chrono posé près de la limite ; on pose la touche avant ou après le signal',
    (a, g) => fin(a, g, miTemps, avant), (r) => {
      const gong = event(r, 'SONNERIE'), terme = event(r, miTemps ? 'MI_TEMPS' : 'FIN_MATCH'), envoi = event(r, 'COUP_ENVOI');
      return [[!!gong, 'signal réellement émis'],
        [avant ? r.issue === 'TOUCHE A JOUER' && !terme : r.vivantApres && !!terme && terme.t > gong?.t, 'ballon vivant ou déjà à jouer non coupé'],
        [!miTemps || r.issue === 'REPRISE' && !!envoi && envoi.equipe === r.def && envoi.t > terme?.t, 'pause puis changement de botteur']];
    });
  function maulPack(a, g, fort) {
    const d = 45;
    const joueurs = { A8: { dx: d, y: 35 }, A9: { dx: d - 2, y: 35 } };
    for (let n = 1; n <= 7; n++) joueurs['A' + n] = { dx: d - 0.6 - 0.1 * n, y: 32.8 + 0.55 * n };
    for (let n = 1; n <= 8; n++) joueurs['D' + n] = { dx: d + 0.6 + 0.1 * n, y: 32.8 + 0.55 * n };
    for (let n = 9; n <= 15; n++) joueurs['D' + n] = { dx: 50, y: 7 + 7 * (n - 9) };
    const ctx = scene(a, g, joueurs, 8);
    const { m, att, dfd, s } = ctx;
    for (let n = 1; n <= 8; n++) {
      att(n).car.masse = fort ? 125 : 95;
      dfd(n).car.masse = 115;
    }
    const depart = att(8).x;
    m._formerMaul(att(8), dfd(4));
    let gain = 0;
    const r = jouer(ctx, 10, () => {
      if (!m.maul) return m.phase;
      gain = Math.max(gain, (m.maul.x - depart) * s);
      if (fort && gain >= 1 && m.maul.etat === 'MAUL_MOVING') return 'AVANCE';
      return !fort && gain < 1 && m.events.some((e) => e.type === 'MAUL_ARRET_UN') ? 'ARRET' : null;
    }, () => ({ x: m.maul?.x, vitesse: m.maul?.vitesse, etat: m.maul?.etat }));
    return { ...r, a, gain, score: m.score[a], essais: m.stats[a].essais };
  }
  for (const fort of [true, false]) ajouter(fort ? 'MAUL-PACK-AVANCE' : 'MAUL-PACK-CONTENU',
    fort ? 'Maul porté par un pack puissant : il gagne un mètre en restant en mouvement' : 'Même placement, pack plus léger : premier arrêt sans essai',
    'Maul formé à cinq mètres ; seule la masse du pack attaquant change ; poussée et hasard du moteur intacts',
    (a, g) => maulPack(a, g, fort), (r) => [[fort ? r.issue === 'AVANCE' && r.gain >= 1 && r.score === 0 && !event(r, 'MAUL_ARRET_UN') : r.issue === 'ARRET' && r.gain < 1 && r.score === 0 && !!event(r, 'MAUL_ARRET_UN'),
      `issue ${r.issue}, avancée ${r.gain.toFixed(2)} m, score ${r.score}`]]);

  function fauteMaul(a, g, lance) {
    const ctx = scene(a, g, { A8: { dx: 47, y: 35 }, D4: { dx: 47.7, y: 35 } }, 8);
    const { m, def, att, dfd } = ctx;
    m._formerMaul(att(8), dfd(4));
    if (lance) m.maul.etat = 'MAUL_MOVING';
    const vu = m.events.at(-1).id;
    m.rng = () => 0.999999;
    m._maulSanctionner({ equipeFautive: def, type: 'ECROULEMENT', delibere: true, message: 'Écroulement volontaire injecté' });
    const equipeDef = def === 'A' ? m.equipeA : m.equipeB;
    return { issue: m.phase, score: m.score[a], carton: m.stats[def].cartonsJaunes, exclus: equipeDef.filter((j) => j.sinBin > 0).length,
      a, def, pos: m.possession, essaisPenalite: m.stats[a].essaisPenalite, evenements: m.events.filter((e) => e.id > vu) };
  }
  for (const lance of [true, false]) ajouter(lance ? 'DISCIPLINE-ESSAI-DE-PENALITE' : 'DISCIPLINE-SANS-ESSAI-DE-PENALITE',
    lance ? 'Maul lancé écroulé près de la ligne : carton et sept points sans transformation'
      : 'Même faute sur un maul qui n’avance pas : carton, pas d’essai de pénalité',
    'Faute volontaire et état du maul injectés ; tirage haut pour neutraliser un deuxième carton aléatoire',
    (a, g) => fauteMaul(a, g, lance), (r) => [[r.carton === 1 && r.exclus === 1 && !!event(r, 'CARTON_JAUNE'), 'carton et exclusion effective'],
      [lance ? r.score === 7 && r.essaisPenalite === 1 && r.issue === 'COUP_ENVOI' && !!event(r, 'ESSAI_PENALITE') && r.pos === r.def
        : r.score === 0 && r.essaisPenalite === 0 && !!event(r, 'MAUL_PEN_ECROULEMENT') && !event(r, 'ESSAI_PENALITE') && r.pos === r.a,
      'distinguer pénalité et essai de pénalité']], 'MOTEUR');
  return cases;
};
