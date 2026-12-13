/*
 * Rugby Manager — V4, PROJECTION (docs/SIMULATION_V4/21_EVALUATION_DES_OPTIONS.md).
 *
 * Le porteur évalue ses options en PROJETANT ce qu'il perçoit. Rien n'est inventé ici : ce sont les CARACTÉRISTIQUES des
 * joueurs qui font la différence.
 *  - Ma vitesse, celle de chaque défenseur VU, leur plaquage, mes appuis et mon équilibre : ceux des joueurs (perception).
 *  - Le duel au contact : la formule du MOTEUR (echappeAuContact, probabilité de plaquage), lue avec ces caractéristiques.
 *  - La vitesse de course et le vol d'une passe : la physique du MOTEUR.
 *  - Ce qui suit un plaquage cassé n'est pas un forfait : la course continue d'être projetée, sans le défenseur battu.
 *  - Jusqu'où je lis le jeu (horizon) : ma lecture du jeu.
 * Une course qui sort en touche ou une passe que je vois interceptable ne sont pas des options : je ne les envisage pas.
 * Aucune condition de situation, aucun numéro lu. Module pur : aucun état, aucun hasard.
 */
'use strict';

const LARGEUR = 70;
const DT = 0.1;                              // pas de la projection (s)
const RAYON_CONTACT = 1.5;                   // distance de plaquage du moteur (m)
const DIRECTIONS = [-60, -50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60]; // toutes les directions de course examinées

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const nombre = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const vitesseMs = (v) => 3 + (clamp(v, 0, 100) / 100) * 5;   // physique du moteur (vitesseMs, hors fatigue)
const dureeVolPasse = (d) => clamp(d / 20, 0.12, 1.0);         // physique du moteur (_lancerPasseVisuelle)

// Formule du moteur (rugby-engine.js, echappeAuContact).
function avantageAuContact(car) {
  if (!car) return 0;
  const ag = nombre(car.agilite) != null ? (car.agilite - 55) * 0.35 : 0;
  const eq = nombre(car.equilibre) != null ? (car.equilibre - 61) * 0.25 : 0;
  return clamp(ag + eq, -15, 15);
}
// Formule du moteur (probabilité de plaquage, hors fatigue et plongeon) avec LES caractéristiques des deux joueurs.
function chanceCasser(porteur, defenseur) {
  const plaquage = nombre(defenseur.plaquage) ?? nombre(porteur.vitesse) ?? 0; // plaqueur jamais vu de près : je le crois de mon niveau
  return 1 - clamp(0.855 + (plaquage - (porteur.vitesse ?? 0) - avantageAuContact(porteur.car)) / 250, 0.80, 0.95);
}
// Jusqu'où je lis le jeu : MA lecture du jeu, de 1 s (ne lit rien) à 3 s (meilleur lecteur). La conversion lecture -> durée
// est une hypothèse à calibrer ; sans lecture du jeu connue, je ne lis que l'immédiat (1 s), aucune valeur moyenne supposée.
function horizon(porteur) {
  const l = porteur.car && nombre(porteur.car.lectureJeu) != null ? porteur.car.lectureJeu : nombre(porteur.lectureJeu) ?? 0;
  return 1 + 2 * clamp(l, 0, 100) / 100;
}
// Règle d'interception du MOTEUR (rugby-engine.js, SEUIL_COULOIR_INTERCEPTION / GAIN_COULOIR_PAR_METRE /
// LONGUEUR_ININTERCEPTABLE) : un défenseur dans le couloir de la passe peut la prendre ; sous 3 m, aucune passe ne l'est.
const PORTEE_PASSE = 25;
const couloirInterception = (longueur) => (longueur <= 3 ? -1 : 1.2 + 0.12 * longueur);

// Projection d'une course dans la direction `angle` : les défenseurs vus me poursuivent à LEUR vitesse. Au contact, j'ai
// MA chance de casser SON plaquage ; si je le casse, la course continue sans lui. Renvoie le terrain attendu (m).
function projeterCourse(porteur, sens, defenseurs, angle, tFin = horizon(porteur), t0 = 0, depart = null) {
  const a = (angle * Math.PI) / 180;
  const v = vitesseMs(porteur.vitesse ?? 0);
  const dir = { x: sens * Math.cos(a), y: Math.sin(a) };
  const moi = depart ? { x: depart.x, y: depart.y } : { x: porteur.x, y: porteur.y };
  const x0 = porteur.x;
  const defs = defenseurs.map((d) => ({ ref: d, x: d.x, y: d.y, v: vitesseMs(nombre(d.vitesse) ?? porteur.vitesse ?? 0) }));
  for (let t = t0 + DT; t <= tFin + 1e-9; t += DT) {
    moi.x += dir.x * v * DT;
    moi.y += dir.y * v * DT;
    if (moi.y <= 0 || moi.y >= LARGEUR) return null; // en touche : je rends le ballon, ce n'est pas une option
    for (const d of defs) {
      const dx = moi.x - d.x, dy = moi.y - d.y, n = Math.hypot(dx, dy);
      if (n <= RAYON_CONTACT) {
        const gain = (moi.x - x0) * sens;
        const p = chanceCasser(porteur, d.ref);
        const suite = projeterCourse(porteur, sens, defs.filter((o) => o !== d).map((o) => Object.assign({}, o.ref, { x: o.x, y: o.y })), angle, tFin, t, moi);
        const apres = suite ? suite.attendu : gain;
        return { angle, contact: true, t, gain, attendu: (1 - p) * gain + p * apres };
      }
      const pas = Math.min(n, d.v * DT);
      d.x += (dx / n) * pas; d.y += (dy / n) * pas;
    }
  }
  const gain = (moi.x - x0) * sens;
  return { angle, contact: false, t: tFin, gain, attendu: gain };
}

function evaluerCourses(porteur, sens, defenseurs) {
  const out = [];
  for (const angle of DIRECTIONS) {
    const p = projeterCourse(porteur, sens, defenseurs, angle);
    if (p) out.push(Object.assign(p, { action: 'RUN', valeur: p.attendu }));
  }
  return out;
}

// Passe : vol du ballon selon la physique du moteur. Si un défenseur vu est dans le couloir où le MOTEUR permet une
// interception, je ne l'envisage pas. Sinon, la passe vaut ce que le RECEVEUR fera, avec SES caractéristiques, moins le terrain rendu.
function evaluerPasse(porteur, sens, receveur, defenseurs, poursuivants = defenseurs) {
  const vx = receveur.x - porteur.x, vy = receveur.y - porteur.y;
  const dist = Math.hypot(vx, vy);
  if (dist > PORTEE_PASSE) return null; // règle du moteur (_receveurAgentValide) : au-delà de 25 m, pas de passe à la main
  const vol = dureeVolPasse(dist);
  const d2 = vx * vx + vy * vy || 1;
  const couloir = couloirInterception(dist);
  const coupable = defenseurs.some((d) => {
    const u = ((d.x - porteur.x) * vx + (d.y - porteur.y) * vy) / d2;
    if (u <= 0 || u >= 1) return false;
    return Math.hypot(d.x - (porteur.x + u * vx), d.y - (porteur.y + u * vy)) <= couloir;
  });
  if (coupable) return null;
  const defs = poursuivants.map((d) => {
    const dx = receveur.x - d.x, dy = receveur.y - d.y, n = Math.hypot(dx, dy) || 1;
    const pas = Math.max(0, Math.min(n - RAYON_CONTACT, vitesseMs(nombre(d.vitesse) ?? porteur.vitesse ?? 0) * vol));
    return Object.assign({}, d, { x: d.x + (dx / n) * pas, y: d.y + (dy / n) * pas });
  });
  // Le receveur est vu avec ses qualités ; s'il m'est inconnu, je le crois de mon niveau (pas d'une valeur inventée).
  const rec = { x: receveur.x, y: receveur.y, vitesse: nombre(receveur.vitesse) ?? porteur.vitesse, car: receveur.car || porteur.car };
  const courses = evaluerCourses(rec, sens, defs).sort((a, b) => b.valeur - a.valeur);
  if (!courses.length) return null;
  return { action: 'PASS', vers: receveur.id, valeur: courses[0].valeur + (receveur.x - porteur.x) * sens, course: courses[0] };
}

// COUPS DE PIED (G85, doc 21). Physique du MOTEUR (rugby-engine.js, _tenterCoupDePiedJeu et dureeVolCoupDePied) : portée
// moyenne selon le jeu au pied du botteur, vol selon le type et la longueur. Qui récupère : celui qui arrive le PREMIER au
// point de chute, avec la vitesse de chaque joueur vu ; seuls mes partenaires EN JEU (derrière moi au départ du ballon,
// loi 10) peuvent le disputer. Ballon rendu : je perds le PRIX DE LA POSSESSION fixé par le plan de jeu de mon équipe
// (consigne de l'entraîneur) et l'adversaire relance avec SES qualités (projetée comme toute course).
const LONGUEUR = 100;
const skillPied = (jeuPied) => clamp(((nombre(jeuPied) ?? 0) - 60) * 0.14, -7, 7);
function dureeVolPied(type, d) {
  if (type === 'CHIP') return clamp(d / 8, 1.0, 1.6);
  if (type === 'PASSE_PIED') return clamp(d / 16, 1.3, 2.4);
  return clamp(d / 14, 1.8, 3.8); // DEGAGEMENT, TOUCHE
}
function arrivee(joueur, point) {
  return Math.max(0, Math.hypot(joueur.x - point.x, joueur.y - point.y) - RAYON_CONTACT) / vitesseMs(nombre(joueur.vitesse) ?? 0);
}
function evaluerPied(croyances, type, chute, vol, prixPossession) {
  const { moi, sens, partenaires = [] } = croyances;
  // Pour le jeu au pied, je tiens compte de TOUS les adversaires que je connais (vus récemment : l'arrière que j'ai vu
  // reculer existe encore même si je ne le vois plus), pas seulement de ceux que j'ai sous les yeux.
  const defenseurs = croyances.adversairesConnus || croyances.defenseurs;
  const enJeu = [moi].concat(partenaires.filter((p) => (p.x - moi.x) * sens <= 0));
  const nous = Math.min(...enJeu.map((j) => arrivee(j, chute)));
  const eux = defenseurs.length ? Math.min(...defenseurs.map((d) => arrivee(d, chute))) : Infinity;
  const gain = (chute.x - moi.x) * sens;
  // Je ne récupère mon coup de pied que si l'un des miens est SOUS le ballon quand il retombe (vol du moteur), avant eux.
  if (type !== 'TOUCHE' && nous <= vol && nous < eux) return { action: 'KICK', kick: type, cibleX: chute.x, cibleY: chute.y, valeur: gain, recupere: true };
  // Ballon rendu. En touche : lancer adverse, pas de relance. Dans le jeu : le premier adversaire arrivé relance, face à
  // mes joueurs qui ont couru vers le point de chute pendant le vol.
  let contre = 0;
  if (type !== 'TOUCHE' && defenseurs.length) {
    const receveur = defenseurs.reduce((a, d) => (arrivee(d, chute) < arrivee(a, chute) ? d : a));
    const chasseurs = enJeu.concat(partenaires.filter((p) => !enJeu.includes(p))).map((j) => {
      const dx = chute.x - j.x, dy = chute.y - j.y, n = Math.hypot(dx, dy) || 1, pas = Math.min(n - RAYON_CONTACT, vitesseMs(nombre(j.vitesse) ?? 0) * vol);
      return { x: j.x + (dx / n) * Math.max(0, pas), y: j.y + (dy / n) * Math.max(0, pas), vitesse: j.vitesse, plaquage: j.car && j.car.plaquage };
    });
    const rel = evaluerCourses({ x: chute.x, y: chute.y, vitesse: receveur.vitesse, car: receveur.car || null }, -sens, chasseurs)
      .sort((a, b) => b.valeur - a.valeur)[0];
    contre = rel ? Math.max(0, rel.valeur) : 0;
  }
  return { action: 'KICK', kick: type, cibleX: chute.x, cibleY: chute.y, valeur: gain - prixPossession - contre, recupere: false };
}
// CHANDELLE (geste `chandelle`) : ballon haut, CONTESTABLE. Portée, vol et arbitrage sont ceux du MOTEUR (_tenterCoupDePiedJeu :
// portée 10 à 20 m + 0,4 × mon jeu au pied, vol 3,2 + d/20 s borné à [3,6 ; 4,6] ; réception disputée : si l'un des miens en jeu
// et l'un des leurs sont tous deux sous le ballon, le chasseur l'emporte avec clamp(0,4 − (dChasseur − dReceveur)/20 ; 0,15 ;
// 0,55), et la réception disputée finit en avant avec 12 % × les mains de celui qui capte). Aucune valeur supposée.
function evaluerChandelle(croyances, sk, prixPossession) {
  const { moi, sens, partenaires = [] } = croyances;
  const d = 15 + sk * 0.4;
  const chute = { x: clamp(moi.x + sens * d, 1, LONGUEUR - 1), y: clamp(moi.y, 3, LARGEUR - 3) };
  const vol = clamp(3.2 + d / 20, 3.6, 4.6);
  const base = evaluerPied(croyances, 'CHANDELLE', chute, vol, prixPossession);
  if (base.recupere) return base;
  const defenseurs = croyances.adversairesConnus || croyances.defenseurs;
  const enJeu = [moi].concat(partenaires.filter((p) => (p.x - moi.x) * sens <= 0));
  const restant = (j) => Math.max(0, Math.hypot(j.x - chute.x, j.y - chute.y) - RAYON_CONTACT - vitesseMs(nombre(j.vitesse) ?? 0) * vol);
  const chasseur = enJeu.reduce((a, j) => (restant(j) < restant(a) ? j : a));
  const receveur = defenseurs.length ? defenseurs.reduce((a, j) => (restant(j) < restant(a) ? j : a)) : null;
  if (!receveur || restant(chasseur) > 0 || restant(receveur) > 0) return base; // pas de duel sous le ballon : le rendu simple
  const pDuel = clamp(0.4 - (restant(chasseur) - restant(receveur)) / 20, 0.15, 0.55);
  const passe = nombre(chasseur.car && chasseur.car.passe) ?? nombre(chasseur.passe);
  const mains = passe === null ? 1 : clamp(1 + (60 - passe) / 90, 0.5, 1.6);
  const pGagne = pDuel * (1 - 0.12 * mains);
  return Object.assign({}, base, { valeur: pGagne * (chute.x - moi.x) * sens + (1 - pGagne) * base.valeur, dispute: true, pGagne });
}
// Les coups de pied que JE sais faire, depuis là où je suis. Aucun si un défenseur est sur moi (règle du moteur : il faut
// 2,2 m pour frapper). Petit coup de pied et passe au pied : seulement si je maîtrise le geste.
function evaluerCoupsDePied(croyances, prixPossession) {
  const { moi, sens, defenseurs } = croyances;
  if (!Number.isFinite(prixPossession) || defenseurs.some((d) => Math.hypot(d.x - moi.x, d.y - moi.y) < 2.2)) return [];
  const sk = skillPied(moi.jeuPied), out = [];
  const pointA = (dist, y) => ({ x: clamp(moi.x + sens * dist, 1, LONGUEUR - 1), y: clamp(y, 1, LARGEUR - 1) });
  // Long dégagement dans un couloir du terrain, et touche (portées moyennes du moteur).
  for (const y of [9, 22, 35, 48, 61]) { const d = 45 + sk, c = pointA(d, y); out.push(evaluerPied(croyances, 'DEGAGEMENT', c, dureeVolPied('DEGAGEMENT', d), prixPossession)); }
  {
    // Touche : comme le moteur (loi 18, rugby-engine.js _tenterCoupDePiedJeu). Hors de mes 22 m, le direct en touche ne gagne
    // rien : le moteur vise la touche EN REBOND ; depuis ma moitié, il vise la sortie AVANT les 22 adverses.
    let d = 35 + 0.7 * sk;
    const versLigne = sens > 0 ? LONGUEUR - moi.x : moi.x;
    const jusqua22 = versLigne - 22;
    if (versLigne > 50 && versLigne < 78 && jusqua22 > 0) d = Math.min(d, Math.max(5, jusqua22 - 4)); // ma moitié, hors de mes 22
    const c = pointA(d, moi.y <= LARGEUR / 2 ? 0 : LARGEUR);
    out.push(evaluerPied(croyances, 'TOUCHE', c, dureeVolPied('TOUCHE', d), prixPossession));
  }
  const g = moi.gestes || {};
  if (g.chandelle >= 1) out.push(evaluerChandelle(croyances, sk, prixPossession));
  if (g.petitPied >= 1) for (const d of [8, 12]) { const c = pointA(d, moi.y); out.push(evaluerPied(croyances, 'CHIP', c, dureeVolPied('CHIP', d), prixPossession)); }
  if (g.passeAuPied >= 1) for (const d of [15, 25, 35]) for (const y of [6, 18, 30, 42, 54, 64]) {
    const c = pointA(d, y), L = Math.hypot(c.x - moi.x, c.y - moi.y);
    out.push(evaluerPied(croyances, 'PASSE_PIED', c, dureeVolPied('PASSE_PIED', L), prixPossession));
  }
  return out;
}

// DROP (doc 21 § 9). Chance de réussite : formule du MOTEUR (rugby-engine.js, probaReussiteDrop : la cote du tir posé
// réduite par l'écart drop / pénalité observé, botté en pleine action) avec MON adresse, ma distance et mon angle. Valeur : trois points au prix que la CONSIGNE du plan de jeu leur donne
// (selon le score et le temps, choix du propriétaire), contre la possession rendue si je le rate (renvoi adverse).
// Seulement si je maîtrise le geste, si personne n'est sur moi (2,2 m, règle du moteur) et si la loi 8.29 me le permet.
function probaReussiteTir(distanceM, lateralM, adresse) {
  const dist = Math.hypot(distanceM, lateralM);
  const angle = Math.abs(Math.atan2(lateralM, Math.max(distanceM, 0.01))) * 180 / Math.PI;
  const skill = nombre(adresse) != null ? clamp((adresse - 70) * 0.004, -0.22, 0.1) : 0;
  return clamp(1.05 - dist / 150 - angle / 160 + skill, 0.12, 0.97);
}
// Drop : la cote du tir posé multipliée par l'écart sourcé drop / pénalité (rapports World Rugby du Tournoi des Six Nations) ;
// EXACTEMENT la formule du moteur (rugby-engine.js, probaReussiteDrop, BUG-RM-024).
const RAPPORT_COTE_DROP = (0.31 / 0.69) / (0.74 / 0.26);
function probaReussiteDrop(distanceM, lateralM, adresse) {
  const p = probaReussiteTir(distanceM, lateralM, adresse);
  const cote = (p / (1 - p)) * RAPPORT_COTE_DROP;
  return cote / (1 + cote);
}
function evaluerDrop(croyances, valeurTroisPoints, prixPossession) {
  const { moi, sens, defenseurs } = croyances;
  if (!moi.gestes || !(moi.gestes.drop >= 1) || croyances.dropInterdit) return null;
  if (!Number.isFinite(valeurTroisPoints) || !Number.isFinite(prixPossession)) return null;
  if (defenseurs.some((d) => Math.hypot(d.x - moi.x, d.y - moi.y) < 2.2)) return null;
  const distBut = sens > 0 ? LONGUEUR - moi.x : moi.x;
  const p = probaReussiteDrop(distBut, Math.abs(moi.y - LARGEUR / 2), moi.adresse);
  return { action: 'KICK', kick: 'DROP', chance: p, valeur: p * valeurTroisPoints - (1 - p) * prixPossession };
}

// `croyances` : { moi: {x, y, vitesse, car}, sens, defenseurs: [{x, y, vitesse, plaquage}], partenaires: [{id, x, y, vitesse, car}] }
// — ce que le joueur PERÇOIT. Options triées par valeur attendue (mètres).
function evaluerOptionsPorteur(croyances, prixPossession, valeurTroisPoints) {
  const { moi, sens, defenseurs, partenaires = [] } = croyances;
  // Qui peut me rattraper ou rattraper mon receveur : TOUS les adversaires que je connais (l'arrière que j'ai vu couvrir
  // existe encore quand je ne le vois plus), à la dernière place où je les ai vus. L'interception, elle, ne se lit que sur
  // ceux que je VOIS dans le couloir de la passe, à l'instant de la donner.
  const poursuivants = croyances.adversairesConnus && croyances.adversairesConnus.length ? croyances.adversairesConnus : defenseurs;
  const options = evaluerCourses(moi, sens, poursuivants);
  for (const o of evaluerCoupsDePied(croyances, prixPossession)) options.push(o);
  const drop = evaluerDrop(croyances, valeurTroisPoints, prixPossession);
  if (drop) options.push(drop);
  for (const p of partenaires) {
    if ((p.x - moi.x) * sens > 0) continue; // loi 11 : jamais vers l'avant
    const o = evaluerPasse(moi, sens, p, defenseurs, poursuivants);
    if (o) options.push(o);
  }
  return options.sort((a, b) => b.valeur - a.valeur);
}

module.exports = { DT, vitesseMs, evaluerOptionsPorteur, evaluerCoupsDePied, evaluerDrop, probaReussiteTir, probaReussiteDrop, evaluerCourses, evaluerPasse, projeterCourse, chanceCasser, avantageAuContact, horizon, DIRECTIONS };
