'use strict';

const { jouer, PAS } = require('./trace-phase.js');
const id = (j) => j ? j.team + j.numero : null;
const dernier = (m) => m.events.at(-1)?.id ?? 0;
const depuis = (m, vu) => m.events.filter((e) => e.id > vu).map((e) => e.type);
const v = (ok, message) => [ok, message];

module.exports = function jeuCourant({ construire }) {
  const cases = [];
  function ajouter(id, titre, injecte, jouer, verifier, niveau = 'MOTEUR') {
    cases.push({ id, niveau, lot: 6, titre, injecte, jouer, verifier });
  }
  const porter = (id, attaque, graine, joueurs, porteur = 10) =>
    construire({ id, phase: 'PORTE', porteur, ballon: joueurs['A' + porteur], joueurs }, attaque, graine);

  function passe(attaque, g, variante) {
    const couloir = variante === 'interception' || variante === 'defenseur-au-sol';
    const ctx = porter('PASSE', attaque, g, { A10: { dx: 0, y: 29 },
      A12: { dx: variante === 'devant' ? 2 : couloir ? -0.5 : -2, y: couloir ? 47 : 36 },
      ...(couloir ? { D13: { dx: 0, y: 38 } } : {}) });
    const { m, att, dfd, def } = ctx;
    if (variante === 'au-sol') att(12).auSol = 2;
    if (variante === 'defenseur-au-sol') dfd(13).auSol = 2;
    m.rngPasseEnAvant = () => variante === 'liberation' ? 0 : 0.99;
    // Tirage haut pour faire rater la réception, puis bas pour un lâcher avant.
    const tirages = variante === 'en-avant' ? [0.999999, 0] : [];
    m.rng = () => tirages.shift() ?? 0;
    const vu = dernier(m);
    const accepté = m._tenterPasse(att(10), false, 12);
    return { issue: m.phase, accepté, porteur: id(m.porteur), possession: m.possession, attaque, def,
      événements: depuis(m, vu), introduction: m.melee?.equipeIntroduction,
      tentatives: m.stats[attaque].passesTentees, passes: m.stats[attaque].passes,
      enAvants: m.stats[attaque].knockOns, vol: id(m.passeVisuelle?.cible), turnovers: m.stats[def].turnovers };
  }
  const demande = 'Cible 12 demandée au moteur ; tirages de libération, interception et réception contrôlés';
  for (const [suffixe, variante, titre] of [
    ['COURTE', 'courte', 'Passe arrière au 12 : réception et animation sur la même cible'],
    ['CIBLE-DEVANT', 'devant', 'Cible clairement en avant : la demande n’est pas exécutée'],
    ['CIBLE-AU-SOL', 'au-sol', 'Cible au sol : la demande n’est pas exécutée'],
    ['INTERCEPTION', 'interception', 'Défenseur debout dans le couloir : prise de possession'],
    ['INTERCEPTEUR-AU-SOL', 'defenseur-au-sol', 'Même couloir, défenseur au sol : la passe arrive'],
    ['LIBERATION-EN-AVANT', 'liberation', 'Passe lâchée en avant malgré un receveur en retrait : mêlée'],
    ['EN-AVANT-RECEPTION', 'en-avant', 'Réception perdue vers l’avant : en-avant au receveur et mêlée'],
  ]) ajouter('PASSE-' + suffixe, titre, demande, (a, g) => passe(a, g, variante), (r) => {
    if (variante === 'devant' || variante === 'au-sol') return [
      v(r.accepté === false && r.porteur === r.attaque + '10' && r.tentatives === 0 && !r.vol && r.issue === 'PORTE',
        'aucune tentative ni transfert pour la cible indisponible')];
    if (variante === 'interception') return [
      v(r.accepté && r.possession === r.def && r.porteur === r.def + '13' && r.vol === r.porteur
        && r.événements.includes('INTERCEPTION') && r.turnovers === 1 && r.passes === 0, 'le 13 défenseur intercepte réellement')];
    if (variante === 'liberation' || variante === 'en-avant') return [
      v(r.accepté && r.issue === 'MELEE' && r.introduction === r.def && r.passes === 0, 'mêlée au bon camp'),
      v(variante === 'liberation' ? r.événements.includes('MELEE_AVANT')
        : r.événements.includes('PASSE_RATEE') && r.enAvants === 1, 'nature exacte de la faute')];
    return [v(r.accepté && r.tentatives === 1 && r.passes === 1 && r.porteur === r.attaque + '12'
      && r.vol === r.porteur && r.événements.includes('PASSE'), 'une passe reçue par le 12')];
  });

  function libre(a, g, variante) {
    const adversaire = ['adversaire', 'avantage'].includes(variante);
    const ctx = porter('LIBRE', a, g, { A10: { dx: 0, y: 35 }, A11: { dx: 0.2, y: 35.4 },
      A9: { dx: adversaire ? -12 : variante === 'soutien-loin' ? -7 : -5.2, y: 35 }, D7: { dx: adversaire ? -1.7 : 12, y: 35 } });
    const { m, att, dfd, def, s, agent } = ctx;
    if (variante === 'avantage') m._jouerAvantage('MELEE', def, a, { x: 46, y: 35 }, 'Faute injectée');
    const t = m.rng;
    let tirage = 0; m.rng = () => ++tirage === 1 && !adversaire ? 0.999 : 0.5;
    m._ballonEchappe(att(10));
    m.rng = t;
    const bx = m.ballonVolX, by = m.ballonVolY;
    const recul = (att(10).x - bx) * s;
    const horsJeu = att(11).horsJeuKick > 0, soutienEnJeu = att(9).horsJeuKick === 0;
    const distanceInitiale = Math.hypot(att(9).x - bx, att(9).y - by);
    const r = jouer(ctx, 10.1, () => m.phase !== 'COUP_DE_PIED_JEU' ? m.phase : null,
      () => ({ a9: { but: agent(att(9)).goal, distance: Math.hypot(att(9).x - bx, att(9).y - by) },
        d7: { but: agent(dfd(7)).goal, distance: Math.hypot(dfd(7).x - bx, dfd(7).y - by) },
        horsJeu11: att(11).horsJeuKick > 0 }));
    return { ...r, a, def, recul, horsJeu, soutienEnJeu, distanceInitiale, final: id(m.porteur),
      introduction: m.melee?.equipeIntroduction, meleeX: m.melee?.x,
      enAvants: m.stats[a].knockOns + m.stats[def].knockOns, turnover: m.stats[def].turnovers,
      distanceFinale: m.porteur ? Math.hypot(m.porteur.x - bx, m.porteur.y - by) : null };
  }
  for (const [suffixe, variante, titre] of [
    ['SOUTIEN', 'soutien', 'Ballon échappé derrière : le soutien lit le ballon et vient le ramasser'],
    ['SOUTIEN-LOIN', 'soutien-loin', 'Même rebond, soutien plus éloigné : le 10 récupère son propre ballon'],
    ['ADVERSAIRE', 'adversaire', 'Adversaire proche : il ramasse le ballon échappé et renverse la possession'],
    ['SOUS-AVANTAGE', 'avantage', 'Ballon échappé et repris par les fautifs : l’avantage ne disparaît pas'],
  ]) ajouter('LIBRE-' + suffixe, titre, 'Lâcher arrière armé ; premier état et mouvement des joueurs tracés. Faute injectée seulement dans le contrôle de l’avantage',
    (a, g) => libre(a, g, variante), (r) => [
      v(r.recul > 0 && r.horsJeu && r.soutienEnJeu && r.enAvants === 0, 'repère du dernier joueur et aucun en-avant'),
      v(variante === 'avantage' ? r.issue === 'MELEE' && r.introduction === r.a && r.meleeX === 46
        && r.evenements.some((e) => e.type === 'AVANTAGE_REVIENT')
        : r.issue === 'PORTE' && r.final === (variante === 'soutien' ? r.a + '9' : variante === 'soutien-loin' ? r.a + '10' : r.def + '7') && r.distanceFinale <= 1.4
        && (variante === 'soutien' ? r.distanceInitiale > 1.3 && r.trace.some((t) => t.a9.but === 'CONTEST_AERIAL_BALL') : variante === 'soutien-loin' ? r.turnover === 0 : r.turnover === 1),
      `issue ${r.issue}, porteur ${r.final}, distance finale ${r.distanceFinale}`),
    ], 'SEQUENCE');

  function rapide(a, g, variante) {
    const endroit = { x: 50, y: a === 'A' ? 0 : 70 };
    const ctx = porter('TOUCHE-RAPIDE', a, g, { A10: { dx: -18, y: 35 }, A2: { dx: 0, y: 0.4 },
      A11: { dx: variante === 'devant' ? 2 : -1, y: variante === 'quatre' ? 4 : 7 },
      ...(variante === 'pression' ? { D14: { dx: -1, y: 9 } } : {}) });
    const { m, def, att } = ctx;
    const vu = dernier(m);
    m.rng = () => 0;
    m._accorderTouche(def, endroit, variante === 'porte' ? 'PORTE' : 'COUP_DE_PIED');
    const préparée = !!m.toucheRapide;
    const jouée = préparée && m._tickToucheRapide(PAS);
    return { issue: m.phase, préparée, jouée, joueur: id(m.porteur), a, possession: m.possession,
      compte: m.stats[a].touchesRapides, événements: depuis(m, vu), cible: id(m.passeVisuelle?.cible),
      distanceLigne: Math.abs(att(11).y - endroit.y) };
  }
  for (const [suffixe, variante, titre] of [
    ['LEGALE', 'legal', 'Touche rapide : partenaire disponible à sept mètres et en retrait'],
    ['MOINS-DE-CINQ', 'quatre', 'Touche rapide refusée : partenaire à quatre mètres de la touche'],
    ['VERS-LAVANT', 'devant', 'Touche rapide refusée : seul partenaire devant le lanceur'],
    ['SOUS-PRESSION', 'pression', 'Touche rapide non jouée si l’unique partenaire est couvert'],
    ['PORTEE', 'porte', 'Ballon porté en touche : alignement ordonné dans le moteur'],
  ]) ajouter('TOUCHERAPIDE-' + suffixe, titre, 'Sortie posée et tirage de préparation contrôlé ; la remise est tentée à 0,1 s',
    (a, g) => rapide(a, g, variante), (r) => [
      v(r.possession === r.a && (variante === 'porte' ? !r.préparée : r.préparée), 'lancer au bon camp et bon statut de préparation'),
      v(variante === 'legal' ? r.jouée && r.issue === 'PORTE' && r.compte === 1 && r.cible === r.a + '11'
        : !r.jouée && r.issue === 'TOUCHE' && r.compte === 0 && !r.événements.includes('TOUCHE_RAPIDE'),
      `issue ${r.issue}, cible ${r.cible}`),
    ]);
  return cases;
};
