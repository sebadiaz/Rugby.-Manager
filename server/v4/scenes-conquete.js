'use strict';

const { jouer } = require('./trace-phase');
const nom = (p) => p ? p.team + p.numero : null;
const aEu = (r, type) => r.evenements.find((e) => e.type === type);
const mm = (x) => Number.isFinite(x) ? +x.toFixed(2) : null;
const haut = () => 0.99999;

module.exports = ({ construire, formationMelee, formationTouche }) => {
  const cases = [];
  const ajouter = (id, titre, injecte, jouer, verifier, niveau = 'MOTEUR', dette = null, prerequis = null) =>
    cases.push({ id, niveau, titre, lot: 9, injecte, jouer, verifier, ...(dette ? { dette, prerequis } : {}) });

  function blocMelee(a, g, mode) {
    const { m, att, def, ...reste } = construire({ id: 'COMBAT-MELEE', phase: 'MELEE', porteur: 9,
      ballon: { dx: 0, y: 35 }, joueurs: formationMelee() }, a, g);
    const ctx = { m, att, def, ...reste };
    if (mode === 'simulee') {
      att(1).horsPoste = true;
      // Reformer à la marque après avoir posé l'indisponibilité du spécialiste.
      m._accorderMelee(def, { x: 50, y: 35 });
    }
    const simulee = !!m.melee.simulee;
    const original = m._meleeResoudreContestation;
    // Un SEUL tirage, celui de la conquête, est contrôlé. Pas la sortie ni le porteur.
    m._meleeResoudreContestation = function () {
      const rng = m.rng;
      let premier = true;
      m.rng = () => {
        if (!premier) return rng();
        premier = false;
        return mode === 'perdue' || mode === 'simulee' ? 0 : haut();
      };
      try { return original.call(m); } finally { m.rng = rng; }
    };
    m._meleeDetecterFautes = () => null;
    const lancement = m._meleeIntroduire;
    m._meleeIntroduire = function () {
      const rng = m.rng; m.rng = haut;
      try { return lancement.call(m); } finally { m.rng = rng; }
    };
    m._meleeIntroduire();
    const rot = mode === 'tourne' || mode === 'negatif' ? (mode === 'tourne' ? 94 : -94) : mode === 'sous-seuil' ? 86 : null;
    let prérotation = null, gagnant = null;
    const r = jouer(ctx, 14, () => {
      if (m.melee?.etat === 'MELEE_CONTESTATION' && rot !== null && prérotation === null) {
        m.melee.rotation = rot; // précondition du tick suivant, pas une issue injectée
        prérotation = rot;
        return null;
      }
      if (m.melee?.resets) return 'REFORMEE';
      if (mode === 'sous-seuil' && prérotation !== null) return 'EN CONTESTATION';
      if (m.melee?.vainqueur) gagnant = m.melee.vainqueur;
      return m.phase !== 'MELEE' ? m.phase : null;
    }, () => ({ etat: m.melee?.etat, rotation: mm(m.melee?.rotation), ballon: m.melee?.balle?.etat,
      gagnant: m.melee?.vainqueur, introduction: m.melee?.equipeIntroduction }));
    return { ...r, a, def, prérotation, gagnant, possession: m.possession, premiereIntroduction: m.melee?.equipeIntroduction,
      resets: m.melee?.resets, etat: m.melee?.etat, balle: m.melee?.balle?.etat, rotation: m.melee?.rotation,
      porteur: nom(m.porteur), gagnees: m.stats[a].scrumsGagnes + m.stats[def].scrumsGagnes,
      turnover: m.stats[def].turnovers, simulee };
  }
  for (const [suffixe, mode, titre] of [
    ['TOURNEE', 'tourne', 'Rotation au-delà de 90° : l’arbitre reforme la mêlée sans changer l’introduction'],
    ['TOURNEE-AUTRE-SENS', 'negatif', 'Même rotation dans l’autre sens : même remise en place'],
    ['PAS-TOURNEE', 'sous-seuil', 'À 86° au même instant : pas de remise en place prématurée'],
    ['PERDUE', 'perdue', 'Le pack sans introduction vole le ballon et son camp sort en possession'],
    ['CONSERVEE', 'conservee', 'Le pack qui introduit conserve et sort le ballon'],
    ['SIMULEE-NON-CONTESTEE', 'simulee', 'Première ligne non formée : la mêlée simulée n’est pas gagnable contre l’introduction'],
  ]) ajouter('CONQUETE-' + suffixe, titre,
    'Packs posés, introduction armée ; fautes aléatoires neutralisées ; angle ou tirage de conquête contrôlé selon le cas',
    (a, g) => blocMelee(a, g, mode), (r) => {
      if (mode === 'tourne' || mode === 'negatif') return [
        [r.issue === 'REFORMEE' && !!aEu(r, 'MELEE_TOURNEE') && r.resets === 1 && r.rotation === 0, 'rotation sifflée exactement une fois'],
        [r.premiereIntroduction === r.a && r.balle === 'RETOUR' && r.etat === 'MELEE_CROUCH'
          && r.gagnees === 0 && !r.turnover, 'même introduction, aucun vainqueur ni possession volée']];
      if (mode === 'sous-seuil') return [[r.issue === 'EN CONTESTATION' && r.prérotation === 86 && !r.resets
        && !aEu(r, 'MELEE_TOURNEE') && Math.abs(r.rotation) > 80 && Math.abs(r.rotation) <= 90, 'la poussée continue']];
      const attendu = mode === 'perdue' ? r.def : r.a;
      return [[r.issue === 'PORTE' && r.gagnant === attendu && r.possession === attendu && r.porteur?.startsWith(attendu),
        `ballon à ${r.porteur}, vainqueur ${r.gagnant}, possession ${r.possession}, issue ${r.issue}`],
        [r.gagnees === 1 && aEu(r, 'MELEE_BASE')?.equipe === attendu && r.turnover === +(mode === 'perdue') && !!aEu(r, 'TURNOVER') === (mode === 'perdue'), 'un gain et le bon turnover'],
        [mode !== 'simulee' || r.simulee, 'le témoin de mêlée simulée est réellement non spécialiste']];
    });

  function touche(a, g, mode) {
    const dx = mode === 'devant' ? -34 : mode === 'maul' ? 40 : 0;
    const joueurs = formationTouche();
    for (const j of Object.values(joueurs)) j.dx = Math.max(-49, Math.min(49, j.dx + dx));
    const ctx = construire({ id: 'TOUCHES', phase: 'TOUCHE', porteur: 2, ballon: { dx, y: 0 }, joueurs }, a, g);
    const { m, att, agent, def, s } = ctx;
    // Rend les issues de lancer reproductibles. Rien n'est écrit dans la
    // boîte de messages, le choix du joueur ou la cible du lancer.
    let contrôle = 0;
    const rng = m.rng;
    // Les tirages de la conquête ne commencent qu'après l'alignement prêt.
    // Les deux cas d'appel utilisent le même tirage et le même pool de sauteurs.
    m.rng = () => {
      if (!m.toucheLancer && m.timerPhase >= 30 && m.phase === 'TOUCHE') {
        const k = contrôle++;
        if (mode === 'perdue' && k === 1) return 0;
        if (mode === 'pas-droit' && k === 2) return 0;
        return 0.6;
      }
      return rng();
    };
    if (mode === 'premier' || mode === 'dernier') m.cfgTouche[a].sauteurs = [mode === 'premier' ? 4 : 8];
    const voix = [];
    for (const n of [4, 8, 9, 10]) {
      const mind = agent(att(n)).touche;
      const etape = mind.etape.bind(mind);
      mind.etape = (...args) => {
        const ev = etape(...args);
        for (const e of ev) voix.push({ ...e, n, t: mm(m.tempsMatch) });
        return ev;
      };
    }
    let cible = null, cibleVol = null;
    const r = jouer(ctx, 65, () => {
      if (m.toucheLancer && !cible) {
        const L = m.toucheLancer;
        cible = nom(L.sauteur);
        cibleVol = mm(s > 0 ? L.sauteur.y : 70 - L.sauteur.y);
      }
      return m.phase === 'TOUCHE' ? null : m.phase;
    }, () => ({ lancer: !!m.toucheLancer, ballonEnVol: m.ballonEnVol, yBallon: mm(m.ballonVolY),
      cible: nom(m.toucheLancer?.sauteur), ciblePasse: nom(m.passeVisuelle?.cible) }));
    return { ...r, voix, appel: voix.find((e) => e.type === 'LINEOUT_CALLED')?.appel,
      cible, cibleVol, porteur: nom(m.porteur), transfert: nom(m.passeVisuelle?.cible), possession: m.possession,
      compte: m.stats[a].lineoutsGagnesLancer, turnovers: m.stats[def].turnovers,
      intro: m.melee?.equipeIntroduction, meleeY: m.melee?.y, a, def, attenduY: s > 0 ? 15 : 55 };
  }
  for (const [suffixe, mode, titre] of [
    ['PREMIER-SAUT', 'premier', 'Lancer sur le n°4 : capture puis transmission au demi'],
    ['FOND-SAUT', 'dernier', 'Lancer sur le n°8 : capture plus loin puis transmission au demi'],
    ['PERDUE', 'perdue', 'Touche volée : le sauteur adverse prend le ballon'],
    ['LANCER-PAS-DROIT', 'pas-droit', 'Lancer pas droit : pas de capture comptée, mêlée sur la ligne des 15 m'],
    ['MAUL-OU-SAQUEE', 'maul', 'Le 9 appelle le maul près de la ligne, le ballon capté devient maul ou plaquage à la réception'],
  ]) ajouter('ALIGNEMENT-' + suffixe, titre,
    'Formation posée, tirages de lancer contrôlés ; seul le pool de sauteurs varie entre 4 et 8', (a, g) => touche(a, g, mode), (r) => [
      [!!r.cible && !!aEu(r, 'TOUCHE_LANCER') && r.trace.some((t) => t.lancer && t.ballonEnVol), 'la touche a été réellement lancée'],
      [mode === 'perdue' ? r.possession === r.def && r.cible?.startsWith(r.def) && r.porteur === r.cible && r.turnovers === 1
        : mode === 'pas-droit' ? r.issue === 'MELEE' && !!aEu(r, 'TOUCHE_PAS_DROIT') && r.intro === r.def && r.meleeY === r.attenduY
          && r.compte === 0 && !r.turnovers
          : mode === 'maul' ? r.appel === 'LINEOUT_MAUL' && r.compte === 1 && ['MAUL', 'RUCK'].includes(r.issue)
          : r.cible === r.a + (mode === 'premier' ? 4 : 8) && (mode === 'premier' ? r.cibleVol < 10 : r.cibleVol > 12) && r.transfert === r.a + '9' && r.compte === 1 && r.issue === 'PORTE',
      `appel ${r.appel}, sauteur ${r.cible}, profondeur ${r.cibleVol}, issue ${r.issue}, transfert ${r.transfert}`],
    ]);

  ajouter('ALIGNEMENT-APPEL-CHANGE-CIBLE', 'L’appel devant ou milieu doit changer le lancer lui-même, pas seulement la parole',
    'Deux touches, mêmes profils et mêmes tirages de conquête ; on change la zone pour provoquer deux appels réels',
    (a, g) => {
      const devant = touche(a, g, 'devant'), auLarge = touche(a, g, 'ordinaire');
      return { issue: devant.appel + ' / ' + auLarge.appel, devant: { ...devant, trace: undefined },
        auLarge: { ...auLarge, trace: undefined }, trace: auLarge.trace };
    }, (r) => [[r.devant.cible !== r.auLarge.cible && r.auLarge.cibleVol - r.devant.cibleVol >= 1,
      `${r.devant.appel} et ${r.auLarge.appel} visent ${r.devant.cible} à ${r.devant.cibleVol} m et ${r.auLarge.cible} à ${r.auLarge.cibleVol} m`]],
    'GOAP', 'Le moteur consomme l’appel maul, mais pas les appels devant/milieu/large pour choisir la cible du lancer.',
    (r) => [[r.devant.appel === 'LINEOUT_FRONT' && r.auLarge.appel === 'LINEOUT_MIDDLE'
      && !!r.devant.cible && !!r.auLarge.cible, 'deux annonces distinctes et deux lancers réels requis']]);
  return cases;
};
