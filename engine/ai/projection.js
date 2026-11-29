/*
 * Rugby Manager — V4, PROJECTION (RM4-G83, docs/SIMULATION_V4/21_EVALUATION_DES_OPTIONS.md).
 *
 * Un joueur évalue ses options en PROJETANT ce qu'il perçoit sur un court horizon, puis en estimant la valeur attendue de
 * chacune avec SES caractéristiques. Aucun seuil de situation : il n'y a ici ni « si un défenseur est isolé », ni « si
 * surnombre ». Seuls figurent des grandeurs physiques (pas de temps, horizon, rayon de contact, vitesses), la même formule
 * de duel que le moteur (lue avec les croyances du joueur, pas avec la vérité) et des VALEURS GÉNÉRALES communes à tous
 * (valeur d'un mètre après un plaquage cassé). Ce sont des hypothèses à calibrer. Module pur : aucun état, aucun hasard.
 */
'use strict';

const LARGEUR = 70;
const DT = 0.1;                 // s
const HORIZON = 2.0;            // s : au-delà, la lecture d'un joueur ne vaut plus grand-chose
const RAYON_CONTACT = 1.5;      // m : distance où le défenseur peut plaquer
const VITESSE_DEF_PAR_DEFAUT = 65; // vitesse supposée d'un défenseur dont on ignore les qualités (valeur générale)
const VITESSE_PASSE = 15;       // m/s : vol du ballon
const METRES_APRES_PLAQUAGE_CASSE = 8; // valeur générale : terrain gagné en moyenne quand on casse un plaquage
const PLAQUAGE_SUPPOSE = 60;    // qualité supposée d'un plaqueur inconnu (valeur générale)
const ANGLES = [-40, -20, 0, 20, 40]; // directions de course examinées (degrés), les mêmes pour tous

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const vitesseMs = (v) => 3 + (clamp(v, 0, 100) / 100) * 5; // même physique que le moteur (hors fatigue)

// Même avantage au contact que le moteur (rugby-engine.js, echappeAuContact) : appuis et équilibre, centrés et bornés.
function avantageAuContact(car) {
  if (!car) return 0;
  const ag = typeof car.agilite === 'number' ? (car.agilite - 55) * 0.35 : 0;
  const eq = typeof car.equilibre === 'number' ? (car.equilibre - 61) * 0.25 : 0;
  return clamp(ag + eq, -15, 15);
}
// Chance ESTIMÉE de casser le plaquage d'un défenseur dont on ignore la qualité : formule du moteur, plaqueur supposé moyen.
function chanceCasser(porteur) {
  const marge = PLAQUAGE_SUPPOSE - (porteur.vitesse ?? 60) - avantageAuContact(porteur.car);
  return 1 - clamp(0.855 + marge / 250, 0.80, 0.95);
}

// Projette une course du porteur dans la direction `angle` (degrés, 0 = droit vers l'en-but adverse). Chaque défenseur vu
// poursuit le porteur. Un porteur qui CHANGE DE DIRECTION gêne la poursuite d'autant plus qu'il a d'appuis (agilité) : c'est
// le modèle physique du crochet, pas une règle de situation.
function projeterCourse(porteur, sens, defenseurs, angle) {
  const a = (angle * Math.PI) / 180;
  const v = vitesseMs(porteur.vitesse ?? 60);
  const dir = { x: sens * Math.cos(a), y: Math.sin(a) };
  const appuis = porteur.car && typeof porteur.car.agilite === 'number' ? clamp((porteur.car.agilite - 55) / 45, -1, 1) : 0;
  const gene = 1 - 0.3 * appuis * Math.abs(Math.sin(a)); // freinage de la poursuite quand je change d'appuis
  const moi = { x: porteur.x, y: porteur.y };
  const defs = defenseurs.map((d) => ({ x: d.x, y: d.y, v: vitesseMs(d.vitesse ?? VITESSE_DEF_PAR_DEFAUT) * gene }));
  for (let t = DT; t <= HORIZON + 1e-9; t += DT) {
    moi.x += dir.x * v * DT;
    moi.y = clamp(moi.y + dir.y * v * DT, 0, LARGEUR);
    for (const d of defs) {
      const dx = moi.x - d.x, dy = moi.y - d.y, n = Math.hypot(dx, dy);
      if (n <= RAYON_CONTACT) return { angle, contact: true, t, gain: (moi.x - porteur.x) * sens };
      const pas = Math.min(n, d.v * DT);
      d.x += (dx / n) * pas; d.y += (dy / n) * pas;
    }
    if (moi.y <= 0 || moi.y >= LARGEUR) return { angle, contact: false, enTouche: true, t, gain: (moi.x - porteur.x) * sens };
  }
  return { angle, contact: false, t: HORIZON, gain: (moi.x - porteur.x) * sens };
}

// Valeur attendue (en mètres) d'une course projetée : terrain pris, plus le terrain d'un plaquage cassé selon MA chance de
// le casser. Une course qui finit en touche rend le ballon : elle ne vaut que ce qu'elle a pris, moins une possession.
function valeurCourse(porteur, projection, valeurPossession) {
  if (projection.enTouche) return projection.gain - valeurPossession;
  if (!projection.contact) return projection.gain;
  return projection.gain + chanceCasser(porteur) * METRES_APRES_PLAQUAGE_CASSE;
}

// Toutes les courses examinées, de la même façon pour tous.
function evaluerCourses(porteur, sens, defenseurs, valeurPossession = 20) {
  return ANGLES.map((angle) => {
    const p = projeterCourse(porteur, sens, defenseurs, angle);
    return Object.assign(p, { action: 'RUN', valeur: valeurCourse(porteur, p, valeurPossession) });
  });
}

// Une passe : le ballon vole jusqu'au receveur ; un défenseur qui peut couper la trajectoire pendant le vol la rend perdue
// (interception ou en-avant), sinon le receveur court à son tour, évalué comme toute course mais SANS connaître ses qualités
// (le passeur suppose un coéquipier moyen s'il ne les connaît pas).
function evaluerPasse(porteur, sens, receveur, defenseurs, valeurPossession = 20) {
  const dist = Math.hypot(receveur.x - porteur.x, receveur.y - porteur.y);
  const vol = dist / VITESSE_PASSE;
  const coupee = defenseurs.some((d) => {
    const vx = receveur.x - porteur.x, vy = receveur.y - porteur.y, d2 = vx * vx + vy * vy || 1;
    const u = clamp(((d.x - porteur.x) * vx + (d.y - porteur.y) * vy) / d2, 0, 1);
    const px = porteur.x + u * vx, py = porteur.y + u * vy;
    return Math.hypot(d.x - px, d.y - py) <= vitesseMs(d.vitesse ?? VITESSE_DEF_PAR_DEFAUT) * vol * u + 0.5;
  });
  if (coupee) return { action: 'PASS', vers: receveur.id, valeur: -valeurPossession, coupee: true };
  // Pendant le vol, les défenseurs avancent vers le receveur.
  const defs = defenseurs.map((d) => {
    const dx = receveur.x - d.x, dy = receveur.y - d.y, n = Math.hypot(dx, dy) || 1;
    const pas = Math.min(n - RAYON_CONTACT, vitesseMs(d.vitesse ?? VITESSE_DEF_PAR_DEFAUT) * vol);
    return { x: d.x + (dx / n) * Math.max(0, pas), y: d.y + (dy / n) * Math.max(0, pas), vitesse: d.vitesse };
  });
  const rec = { x: receveur.x, y: receveur.y, vitesse: receveur.vitesse ?? 60, car: receveur.car || null };
  const meilleure = evaluerCourses(rec, sens, defs, valeurPossession).sort((a, b) => b.valeur - a.valeur)[0];
  // Le terrain perdu en reculant pour passer (le receveur est en retrait) est compté.
  const recul = (receveur.x - porteur.x) * sens;
  return { action: 'PASS', vers: receveur.id, valeur: meilleure.valeur + recul, course: meilleure };
}

// Options du porteur, triées par valeur décroissante. `croyances` : { moi: {x, y, vitesse, car}, sens, defenseurs: [...],
// partenaires: [{id, x, y, vitesse?, car?}] } — ce que le joueur PERÇOIT (positions vues), pas la vérité du moteur.
function evaluerOptionsPorteur(croyances, valeurPossession = 20) {
  const { moi, sens, defenseurs, partenaires = [] } = croyances;
  const options = evaluerCourses(moi, sens, defenseurs, valeurPossession);
  for (const p of partenaires) if ((p.x - moi.x) * sens <= 0) options.push(evaluerPasse(moi, sens, p, defenseurs, valeurPossession)); // passe vers l'arrière seulement (loi 11)
  return options.sort((a, b) => b.valeur - a.valeur);
}

module.exports = { evaluerOptionsPorteur, evaluerCourses, evaluerPasse, projeterCourse, chanceCasser, avantageAuContact,
  HORIZON, ANGLES, RAYON_CONTACT };
