// Lecture locale du jeu courant. Les vitesses et espaces sont estimés à partir
// des joueurs récemment vus. Un couloir hors du champ de vision reste inconnu.
'use strict';
const { lireTraits, decalage, amplitudeBruit, bruit } = require('./personality.js');
// Personnalité (RM4-G46, docs/SIMULATION_V4/16_PERSONNALITE_DES_AGENTS.md) : décalages de score BORNÉS (±2,5 à ±3 points) sur des choix
// que le porteur fait déjà, lus dans SES propres caractéristiques (trait absent = 50 = aucun effet). Aucun choix n'est ajouté ni
// interdit ; un geste non maîtrisé (me.gestes) reste hors de ses options quelle que soit sa personnalité.
const K_ALTRUISME = 2.5, K_EGOISME = 2.5, K_RISQUE = 3;

const { clamp, dist, LARGEUR, PLAYBOOK_DEFAUT } = require('./position-goals.js');
const { horizon: horizonLecture, vitesseMs } = require('./projection.js');

function espaceDegagement(me, sens, adversaires) {
  // Le botteur observe la couverture dans la zone où son dégagement peut
  // tomber. Les deux cibles restent à portée latérale depuis son poste.
  const profondeur = clamp(me.x + sens * 41, 0, 100);
  const couloirs = [-18, 18].map(decalage => {
    const y = clamp(me.y + decalage, 9, LARGEUR - 9);
    const cible = { x: profondeur, y };
    const distance = adversaires.reduce((proche, d) => Math.min(proche, dist(cible, projeter(d, d.age + 0.5))), Infinity);
    return { y, distance };
  });
  return couloirs.sort((a, b) => b.distance - a.distance || Math.abs(a.y - me.y) - Math.abs(b.y - me.y))[0];
}

function visibleJouable(fiche) {
  return fiche.age <= 0.55 && fiche.available !== false && !fiche.kickOffside;
}

function projeter(fiche, delai) {
  const point = fiche.lastSeen;
  return {
    x: clamp(point.x + (fiche.vx || 0) * delai, 0, 100),
    y: clamp(point.y + (fiche.vy || 0) * delai, 0, LARGEUR),
  };
}

// RENDEZ-VOUS (doc 21) : le premier point de la course OBSERVÉE du porteur que le joueur atteint avec SA vitesse (physique du
// moteur, vitesseMs), dans la limite de ce qu'il lit du jeu (horizon de SA lecture du jeu, comme le porteur). Hors de portée, il
// court vers là où le porteur sera au bout de cet horizon. Aucune distance ni aucun délai fixés d'avance : ce sont les
// caractéristiques des deux joueurs (vitesses, lecture) qui placent le point.
// `rayon` : la distance à laquelle le MOTEUR résout un plaquage (b.rayonPlaquage, physique connue de tous).
function rendezVous(joueur, fiche, vitesse, horizonS, rayon = 0) {
  for (let t = 0; t <= horizonS + 1e-9; t += 0.1) {
    const c = projeter(fiche, fiche.age + t);
    if (dist(joueur, c) <= rayon + vitesse * t) return { point: c, t, atteint: true };
  }
  return { point: projeter(fiche, fiche.age + horizonS), t: Infinity, atteint: false };
}
// Vitesse (m/s) et horizon de lecture d'un joueur, lus dans SES caractéristiques ; un partenaire dont je ne connais pas la vitesse,
// je le crois de mon niveau (aucune valeur moyenne supposée).
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const vitesseDe = (j, repli) => vitesseMs(num(j.vitesse) ?? num(j.qualites && j.qualites.vitesse) ?? num(repli) ?? 0);
const horizonDe = (me) => horizonLecture({ car: me.car, lectureJeu: me.lectureJeu });

// Le plaqueur vise le rendez-vous sur la course adverse (avec SA vitesse et SA lecture).
function intercepter(me, porteur, vitesse, horizonS = horizonDe(me), rayon = 0) {
  return rendezVous(me, porteur, vitesse, horizonS, rayon).point;
}

// DERNIER RIDEAU : je suis entre le porteur et mon en-but, aucun partenaire que je vois ne l'est, et le porteur court vers ma
// ligne. Je coupe sa course au rendez-vous que MA vitesse me permet d'atteindre avant qu'il n'arrive à la ligne. Quiconque se
// trouve dans cette situation la lit ainsi (aucun numéro, aucune zone du terrain fixée d'avance).
function lireCouverture(b, s) {
  if (s.phase !== 'PORTE' || !s.advPoss || !s.available || !s.onside) return null;
  const porteur = b.opponents[s.ball?.owner];
  if (!porteur || !visibleJouable(porteur)) return null;
  const balle = porteur.lastSeen, me = b.self, sens = s.sens;
  const ligne = sens > 0 ? 0 : 100;
  if ((balle.x - me.x) * sens <= 0) return null;               // je ne suis pas entre lui et ma ligne
  const vx = porteur.vx || 0;
  if (-vx * sens <= 0) return null;                            // il ne court pas vers ma ligne
  const avantLigne = Math.max(0, (balle.x - ligne) / -vx - porteur.age);
  const h = Math.min(horizonDe(me), avantLigne);
  const rayon = b.rayonPlaquage || 0;
  const r = rendezVous(me, porteur, vitesseDe(me, 0), h, rayon);
  // Un partenaire entre lui et la ligne qui l'atteint AVANT moi (SA vitesse ; inconnue : de mon niveau) ferme la percée : je garde
  // ma profondeur. Un partenaire battu (en récupération) ne compte pas.
  const autre = Object.values(b.teammates).some((j) => {
    if (!visibleJouable(j) || j.recovery || (balle.x - j.lastSeen.x) * sens <= 0) return false;
    const rj = rendezVous(j.lastSeen, porteur, vitesseDe(j, me.vitesse), h, rayon);
    // Strictement avant moi ; à égalité, celui qui en est le plus près y va (chacun le lit de la même façon, personne ne s'efface).
    return rj.atteint && (rj.t < r.t - 1e-9 || (Math.abs(rj.t - r.t) < 1e-9 && dist(j.lastSeen, balle) < dist(me, balle)));
  });
  if (autre) return null;
  return r.point;
}

function espaceDevant(point, sens, adv, profondeur, horizon) {
  let libre = profondeur;
  for (const d of adv) {
    const p = projeter(d, horizon + d.age);
    const avant = (p.x - point.x) * sens;
    const lateral = Math.abs(p.y - point.y);
    if (avant >= -1.5 && lateral < 6) libre = Math.min(libre, Math.max(0, avant) + 1.1 * lateral);
  }
  return libre;
}

function risqueCouloir(de, vers, adv) {
  const dx = vers.x - de.x, dy = vers.y - de.y;
  const d2 = dx * dx + dy * dy;
  return adv.some((d) => {
    const p = projeter(d, 0.18 + d.age);
    const u = ((p.x - de.x) * dx + (p.y - de.y) * dy) / d2;
    return u > 0.12 && u < 0.94 && Math.hypot(p.x - de.x - u * dx, p.y - de.y - u * dy) < 2;
  });
}

// Petit coup de pied à suivre : la ligne adverse MONTE vite et à plat devant moi, l'herbe derrière elle est
// vide ; je botte court par-dessus et je vais chercher le ballon (le botteur est en jeu). Le moteur résout le
// vol, l'erreur de frappe et la réception disputée.
function lirePetitPied(b, me, sens, adv, distanceBut, course) {
  const sait = me.gestes ? me.gestes.petitPied >= 1 : b.agent.numero >= 9 && (me.jeuPied ?? 0) >= 60;
  if (!sait || distanceBut < 12 || distanceBut > 50 || course >= 6) return null;
  const ligne = adv.filter((d) => { const av = (d.lastSeen.x - me.x) * sens; return av >= 2 && av <= 9 && Math.abs(d.lastSeen.y - me.y) <= 10; });
  const montent = ligne.filter((d) => (d.vx || 0) * sens <= -2).length;
  if (ligne.length < 2 || montent * 2 < ligne.length) return null;
  // Viser l'herbe 7 m derrière le monteur le plus avancé (à 12 m fixes, la ligne était déjà sur le point de chute).
  const profond = ligne.reduce((p, d) => Math.max(p, (d.lastSeen.x - me.x) * sens), 0);
  const portee = Math.min(profond + 7, distanceBut - 1);
  if (portee < profond + 4) return null;
  const cible = { x: clamp(me.x + sens * portee, 1, 99), y: clamp(me.y, 4, LARGEUR - 4) };
  // Le ballon retombe en 1-1,6 s (vol d'un petit coup de pied) : on y arrive au plus tôt à ce moment.
  const vol = clamp(dist(me, cible) / 8, 1.0, 1.6);
  const tMoi = Math.max(vol, dist(me, cible) / 8);
  // Un monteur lancé vers moi (≥ 2 m/s) doit freiner puis repartir dans l'autre sens (~1,2 s) ; le fond court droit.
  const tDef = adv.reduce((t, d) => {
    const enLigne = ligne.includes(d);
    return Math.min(t, Math.max(vol, dist(projeter(d, d.age + 0.3), cible) / 8 + (enLigne ? 1.2 : 0)));
  }, Infinity);
  // C'est un pari : une arrivée à quasi-égalité suffit (le moteur tranche la réception disputée).
  if (tDef < tMoi - 0.1) return null;
  return { action: 'KICK_CHIP', cibleX: cible.x, cibleY: cible.y, score: 8 + 2 * Math.min(3, tDef - tMoi + 0.1) + (distanceBut <= 25 ? 2 : 0) };
}

// DROP-GOAL (lois 8.1e et 8.28) : le porteur se voit à portée et dans un angle jouable, avec le temps de lâcher le ballon
// (aucun défenseur sur lui) ; il estime SA chance selon sa précision et sa portée au pied. L'envie dépend du
// match tel qu'il le lit au tableau : trois points qui égalisent ou font passer devant dans le dernier quart d'un
// match serré valent beaucoup ; ailleurs, l'essai reste le but et le drop ne sort que d'une attaque bloquée.
// Un joueur qui ne maîtrise pas le geste ne l'envisage jamais. Le moteur tranche la réussite (_executerDrop).
function lireDrop(b, me, sens, distanceBut, pression) {
  if (!me.gestes || !(me.gestes.drop >= 1) || !me.car) return null;
  const lateral = Math.abs(me.y - LARGEUR / 2);
  const portee = 22 + 0.25 * (me.car.distancePied ?? 50); // 47 m pour un pied de 100, 37 m pour 60
  if (distanceBut < 8 || distanceBut > portee || pression < 3) return null;
  const angle = Math.atan2(lateral, Math.max(distanceBut, 1)) * 180 / Math.PI;
  if (angle > 40) return null;
  // Chance PERÇUE (une estimation du joueur, pas le résultat) : distance, angle, précision et temps devant le défenseur.
  const chance = clamp((1 - Math.hypot(distanceBut, lateral) / 60 - angle / 120) * (0.55 + (me.car.precisionPied - 60) / 80)
    * clamp((pression - 2) / 4, 0.5, 1), 0, 0.95);
  const ecart = b.score ? (b.agent.team === 'A' ? b.score.A - b.score.B : b.score.B - b.score.A) : 0;
  const duree = Number.isFinite(b.dureeMatch) && b.dureeMatch > 0 ? b.dureeMatch : 4800;
  const finDeMatch = b.t >= duree * 0.8;
  // Trois points qui changent le résultat : derrière de 1 à 3, à égalité, ou devant de 1 à 2 (passer à plus d'un essai transformé = 3+ points d'avance).
  const decisif = finDeMatch && ecart >= -3 && ecart <= 2;
  const score = 10 * chance * (decisif ? 1.6 : 0.6) + (decisif ? 6 : 0) + (me.gestes.drop - 1);
  return { action: 'KICK', kick: 'DROP', score, chance };
}

function lirePassePied(b, s, me, sens, adv, distanceBut, course) {
  const n = b.agent.numero;
  // Savoir-faire du joueur (gestes maîtrisés) ; repli sur l'ancien seuil si les caractéristiques sont absentes.
  const sait = me.gestes ? me.gestes.passeAuPied >= 1 : (n === 10 || n === 12 || n === 15) && (me.jeuPied ?? 0) >= 65;
  if (!sait || distanceBut > 45 || distanceBut < 8 || course >= 8) return null;
  let meilleur = null;
  for (const m of Object.values(b.teammates)) {
    if (!visibleJouable(m)) continue;
    const p = projeter(m, m.age + 0.3);
    const bord = Math.min(p.y, LARGEUR - p.y);
    if (Math.abs(p.y - me.y) < 18 || bord > 16 || (me.x - p.x) * sens < 0.5) continue; // excentré, près de la touche, en retrait
    const avance = Math.min(12, distanceBut - 3);
    if (avance < 5) continue;
    const cible = { x: clamp(me.x + sens * avance, 1, 99), y: clamp(p.y + Math.sign(p.y - LARGEUR / 2) * 2, 3, LARGEUR - 3) };
    const vol = clamp(dist(me, cible) / 16, 1.3, 2.4);
    const tMoi = dist(p, cible) / 8.5;                       // l'ailier lancé
    const tDef = adv.reduce((t, d) => Math.min(t, dist(projeter(d, d.age + 0.3), cible) / 8), Infinity);
    const arrivee = Math.max(tMoi, vol);
    if (tDef < arrivee + 0.4) continue;                      // un défenseur y sera avant ou en même temps
    const score = 9 + 2.2 * Math.min(4, tDef - arrivee) + (distanceBut <= 22 ? 3 : 0) + ((me.jeuPied ?? 65) - 65) * 0.08;
    if (!meilleur || score > meilleur.score) meilleur = { action: 'KICK_PASS', vers: m.numero, cibleX: cible.x, cibleY: cible.y, score };
  }
  return meilleur;
}

// Chistera : le plaqueur est sur moi ; un soutien tout proche, légèrement en retrait, à l'opposé du plaqueur,
// reçoit dans un espace libre. Le moteur décide de la réussite (en-avant possible selon mes mains).
function lireChistera(b, me, sens, adv, pression) {
  if (pression >= 4) return null; // dans la zone de contact (plaquage déclenché vers 3,7 m)
  if (me.gestes && !(me.gestes.chistera >= 1)) return null; // tout le monde ne sait pas faire une chistera
  const plaqueur = adv.reduce((p, d) => (!p || dist(me, d.lastSeen) < dist(me, p.lastSeen) ? d : p), null);
  if (!plaqueur) return null;
  // Côté du plaqueur PERÇU. Plaqueur pile en face (même y) : aucun côté n'est le sien, les deux restent ouverts. Avant, le
  // « || 1 » attribuait ce cas au côté +y du terrain : la même scène en miroir donnait une chistera dans un sens seulement.
  const cotePlaqueur = Math.sign(plaqueur.lastSeen.y - me.y);
  let meilleur = null;
  for (const m of Object.values(b.teammates)) {
    if (!visibleJouable(m)) continue;
    const p = projeter(m, m.age + 0.15);
    const recul = (me.x - p.x) * sens, d = dist(me, p);
    if (recul < 0.45 || recul > 4 || d < 2 || d > 6 || (cotePlaqueur !== 0 && Math.sign(p.y - me.y) === cotePlaqueur)) continue;
    const libre = adv.reduce((t, o) => Math.min(t, dist(projeter(o, o.age + 0.3), p)), Infinity);
    // Marge d'espace exigée autour du receveur : 3 m, abaissée jusqu'à 1,8 m par un joueur qui aime le risque (relevée jusqu'à 4,2 m par un
    // prudent). Le moteur résout la passe et son interception selon les compétences, pas selon la personnalité.
    if (libre < 3 - decalage(lireTraits(me.car).priseDeRisque, 1.2)) continue;
    const score = 10 + Math.min(6, libre) + Math.max(0, (m.vx || 0) * sens) * 0.4;
    if (!meilleur || score > meilleur.score) meilleur = { action: 'PASS', vers: m.numero, chistera: true, score };
  }
  return meilleur;
}

// Surnombre PERÇU d'un côté (cote = +1 / -1 en y) : partenaires vus en retrait, à moins de 15 m,
// contre défenseurs vus en face (de 2 m derrière à 15 m devant). Positif = un homme de plus.
function surnombreCote(me, sens, cote, mates, adv) {
  const att = mates.filter((m) => (m.lastSeen.y - me.y) * cote > 2 && (me.x - m.lastSeen.x) * sens >= 0 && (me.x - m.lastSeen.x) * sens <= 15).length;
  const def = adv.filter((d) => (d.lastSeen.y - me.y) * cote > 1 && (d.lastSeen.x - me.x) * sens >= -2 && (d.lastSeen.x - me.x) * sens <= 15).length;
  return att - def;
}

// Portée de passe selon la maîtrise de la passe longue : tout le monde ne passe pas à 20 m.
function porteePasse(me) {
  const n = me.gestes ? me.gestes.passeLongue : 2;
  return [12, 16, 21, 24][Math.max(0, Math.min(3, n))];
}

// Options de passe du porteur, notées selon SA lecture (espace, réception lancée, surnombre vu, risque).
function optionsDePasse(b, me, sens, adv, course, pression, profile, playbook) {
  const options = [];
  const mates = Object.values(b.teammates).filter(visibleJouable);
  const surnombre = { [1]: surnombreCote(me, sens, 1, mates, adv), [-1]: surnombreCote(me, sens, -1, mates, adv) };
  for (const m of Object.values(b.teammates)) {
    if (!visibleJouable(m)) continue;
    const p = m.lastSeen;
    const recul = (me.x - p.x) * sens;
    const cote = Math.sign(p.y - me.y) || 1;
    const longueur = dist(me, p);
    if (recul < 0.45 || recul > 11 || longueur < 3 || longueur > porteePasse(me) || Math.abs(p.y - me.y) < 2) continue;
    const enCourse = Math.max(0, (m.vx || 0) * sens);
    const reception = projeter(m, longueur / 20 + m.age);
    const air = espaceDevant(reception, sens, adv, 17, longueur / 20);
    const proche = adv.reduce((min, d) => Math.min(min, dist(reception, projeter(d, longueur / 20 + d.age))), Infinity);
    const bord = Math.min(reception.y, LARGEUR - reception.y);
    const risque = risqueCouloir(me, reception, adv);
    // Le gain attendu rétribue une réception lancée et un défenseur fixé.
    // Le plein large a un coût si l'ailier manque de place ou si la passe est longue.
    const score = 0.76 * air + 0.36 * Math.min(12, proche) + 0.55 * enCourse
      - 0.32 * recul - 0.16 * longueur - Math.max(0, 5 - bord) - (risque ? 12 : 0)
      + (course < 8 && pression < 9 ? 3 : 0)
      + (m.numero === 10 ? 1.4 * profile.distribute : 0)
      + (m.numero <= 8 && b.agent.numero === 9 ? ((playbook.sortieAvant ?? 0.34) - 0.34) * 8 : 0)
      + (b.agent.numero === 12 || b.agent.numero === 13 ? clamp((playbook.passeCentres ?? 1) - 1, -1, 1) * 2 : 0)
      + clamp((playbook.attackWidth || 1) - 1, -0.5, 0.5) * Math.abs(p.y - me.y) * 0.25
      + 2.5 * clamp(surnombre[cote], 0, 3);  // servir le côté où l'on voit un homme de plus
    options.push({ action: 'PASS', vers: m.numero, score, surnombre: surnombre[cote] });
  }
  return options;
}

function lirePorteur(b, s, profile, playbook) {
  if (s.phase !== 'PORTE' || !s.aLeBallon || !s.available || !s.onside || s.ball.age > 0.35) return null;
  const me = b.self, sens = s.sens;
  const adv = Object.values(b.opponents).filter(visibleJouable);
  if (adv.length < 2) return null;
  const pression = adv.reduce((min, d) => Math.min(min, dist(me, d.lastSeen)), Infinity);
  const distanceBut = sens > 0 ? 100 - me.x : me.x;
  const territoire = 100 - distanceBut;
  const course = espaceDevant(me, sens, adv, 17, 0.35);
  const traits = lireTraits(me.car);
  // L'attrait perçu de GARDER le ballon : l'égoïsme le relève, l'altruisme le baisse. Il entre dans le score de la course et dans
  // toutes les marges que les alternatives (passe, pied, chistera) doivent franchir : un altruiste se contente d'une marge plus
  // faible pour servir un partenaire, un égoïste en exige une plus forte avant de se délester.
  const gardeLeBallon = decalage(traits.egoisme, K_EGOISME) - decalage(traits.altruisme, K_ALTRUISME);
  const courseEff = course + gardeLeBallon;
  const chistera = lireChistera(b, me, sens, adv, pression);
  // Le goût du risque abaisse (ou relève) la marge exigée pour tenter la chistera : seul un joueur qui MAÎTRISE le geste y arrive (lireChistera).
  if (chistera && chistera.score >= courseEff + 6 - decalage(traits.priseDeRisque, K_RISQUE)) return { ...chistera, options: [chistera], pression, course, age: s.ball.age };
  const options = [{ action: 'RUN', score: course + (distanceBut < 7 ? 5 : 0) + gardeLeBallon }];
  if (course >= 8 && distanceBut <= 35) for (const decalage of [-3, 3]) {
    const y = me.y + decalage;
    if (y < 3 || y > LARGEUR - 3) continue;
    const air = espaceDevant({ x: me.x, y }, sens, adv, 17, 0.35);
    const score = air + (distanceBut < 7 ? 5 : 0) - 1 + gardeLeBallon;
    if (air >= course + 3 && score > options[0].score) options[0] = { action: 'RUN', decalage, score };
  }
  for (const o of optionsDePasse(b, me, sens, adv, course, pression, profile, playbook)) options.push(o);
  // Sortie de camp quand la ligne monte et que les soutiens disponibles sont
  // couverts. La cible est une demande : le moteur applique ses lois et son vol.
  const consignePied = (playbook.tauxJeuAuPied ?? 1.5) * (b.agent.numero === 10 ? (playbook.piedOuvreur ?? 1) : 1);
  if (consignePied > 0 && territoire < 30 && pression >= 3.2 && pression <= 10 && (me.jeuPied ?? 0) >= 55 && distanceBut > 68) {
    const fond = adv.filter(d => (d.lastSeen.x - me.x) * sens >= 15);
    const couloir = espaceDegagement(me, sens, fond);
    // Les deux sorties ont un coût : trouver la touche rend le lancer et
    // botter dans un fond couvert expose à une relance immédiate.
    const touche = territoire <= 22 && couloir.distance < 12 && pression <= 6;
    const score = (territoire <= 22 ? 9.5 : 6) + (couloir.distance >= 12 ? 2 : 0)
      + (me.jeuPied - 55) * 0.09 + clamp(consignePied - 1.5, -1.5, 1.5) * 2;
    options.push({ action: 'KICK', kick: touche ? 'TOUCHE' : 'DEGAGEMENT', cibleY: touche ? null : couloir.y, score });
  }
  // Passe au pied (cross-kick) : un bon botteur dans le camp adverse voit un partenaire excentré, en retrait
  // (donc en jeu), qui arrivera au point de chute avant tout défenseur qu'il voit. Le moteur fait voler le
  // ballon avec son erreur propre et résout la réception disputée.
  const passePied = lirePassePied(b, s, me, sens, adv, distanceBut, course);
  const audace = decalage(traits.priseDeRisque, K_RISQUE); // gestes osés : passe au pied, petit coup de pied
  if (passePied) options.push({ ...passePied, score: passePied.score + audace });
  const petitPied = lirePetitPied(b, me, sens, adv, distanceBut, course);
  if (petitPied) options.push({ ...petitPied, score: petitPied.score + audace });
  const drop = lireDrop(b, me, sens, distanceBut, pression);
  if (drop) options.push(drop);
  // Sang-froid (RM4-G47) : sous la valeur neutre, le jugement se brouille quand l'adversaire est proche. Le bruit est déterministe
  // (graine du match, identifiant du joueur, instant, option), nul à 50 ou plus et réduit quand le joueur est loin de tout défenseur.
  const amplitude = amplitudeBruit(traits.sangFroid, clamp((pression - 2.5) / 6, 0, 1));
  if (amplitude > 0) {
    const id = b.agent.team + b.agent.numero;
    for (const o of options) o.score += bruit(profile && profile.graine != null ? profile.graine : 0, id + ':' + o.action + (o.vers || '') + (o.kick || ''), b.t, amplitude);
  }
  options.sort((a, c) => c.score - a.score || (a.vers || 0) - (c.vers || 0));
  const choix = options[0];
  // Fixer avant de servir : passer dès 9 m (essayé) laissait glisser la défense, −1,7 essai par match.
  if (choix.action === 'PASS' && (pression < 2.5 || pression > 7 || courseEff >= 7 || choix.score < courseEff + 6 || choix.score < 9)) return null;
  if (choix.action === 'KICK' && (choix.score < courseEff + 3 || choix.score < (options[1]?.score ?? 0) + 2)) return null;
  if (choix.action === 'KICK_CHIP') return { action: 'KICK', kick: 'CHIP', cibleX: choix.cibleX, cibleY: choix.cibleY,
    options, pression, course, age: s.ball.age, score: choix.score };
  if (choix.action === 'KICK_PASS') return { action: 'KICK', kick: 'PASSE_PIED', cibleX: choix.cibleX, cibleY: choix.cibleY, vers: choix.vers,
    options, pression, course, age: s.ball.age, score: choix.score };
  // Laisser le jeu de phase et ses consignes décider dans les lectures serrées.
  if (choix.action === 'RUN' && (choix.decalage == null || pression < 6 || distanceBut > 25)) return null;
  return { ...choix, options, pression, course, age: s.ball.age };
}

// Receveur préféré : même lecture que lirePorteur, sans les seuils de décision. Quand le moteur fait partir
// une passe (cadence calibrée), il sert ce joueur s'il est un receveur légal ; sinon il reprend son choix.
function receveurPrefere(b, s, profile, playbook) {
  if (s.phase !== 'PORTE' || !s.aLeBallon || !s.available || s.ball.age > 0.35) return null;
  const me = b.self, sens = s.sens;
  const adv = Object.values(b.opponents).filter(visibleJouable);
  const pression = adv.reduce((min, d) => Math.min(min, dist(me, d.lastSeen)), Infinity);
  const course = espaceDevant(me, sens, adv, 17, 0.35);
  const opts = optionsDePasse(b, me, sens, adv, course, pression, profile, playbook);
  opts.sort((a, c) => c.score - a.score || a.vers - c.vers);
  return opts.length ? opts[0].vers : null;
}

// PROJECTION (G84, doc 21) : le porteur choisit entre ses courses et ses passes en PROJETANT ce qu'il perçoit (projection.js),
// sans lecture à seuils. Les gestes au pied (et la chistera) restent lus par lirePorteur tant qu'ils n'ont pas été repris
// par la projection : leurs scores ne sont pas sur la même échelle (mètres attendus). Activé par l'option d'agent
// `projection: true` ; désactivé par défaut (le match ne change pas sans elle).
const { evaluerOptionsPorteur } = require('./projection.js');
function lirePorteurParProjection(b, s, profile, playbook, sortie) {
  if (s.phase !== 'PORTE' || !s.aLeBallon || !s.available || !s.onside || s.ball.age > 0.35) return null;
  const ancienne = lirePorteur(b, s, profile, playbook);
  if (ancienne && ancienne.chistera) return ancienne; // la chistera reste lue par l'ancienne lecture tant qu'elle n'est pas projetée
  const me = b.self, sens = s.sens;
  const adv = Object.values(b.opponents).filter(visibleJouable);
  const partenaires = Object.entries(b.teammates)
    .filter(([, m]) => m.age <= 0.55 && m.available !== false && !m.kickOffside && Number.isInteger(m.numero))
    .map(([id, m]) => ({ id, numero: m.numero, x: m.lastSeen.x, y: m.lastSeen.y, vitesse: m.qualites && m.qualites.vitesse, car: m.qualites || null }));
  // Les qualités des joueurs vus (perception) : aucune valeur supposée.
  // Prix d'une possession rendue : CONSIGNE du plan de jeu de mon équipe (combien de terrain l'entraîneur accepte d'échanger
  // contre le ballon), par zone.
  // La consigne se lit selon la ZONE où je suis ; une équipe qui demande plus de jeu au pied (tauxJeuAuPied, 1,5 = neutre)
  // abaisse d'autant ce prix.
  const consigne = Object.assign({}, PLAYBOOK_DEFAUT.prixPossession, typeof playbook.prixPossession === 'object' ? playbook.prixPossession : null);
  const distBut = sens > 0 ? 100 - me.x : me.x;
  const zone = distBut > 78 ? 'nos22' : distBut > 50 ? 'notreMoitie' : distBut > 22 ? 'leurMoitie' : 'leurs22';
  const prixPossession = consigne[zone] * 1.5 / clamp(playbook.tauxJeuAuPied ?? 1.5, 0.3, 4);
  // Ce que valent trois points : CONSIGNE du plan de jeu selon le tableau d'affichage et le temps (lus par le joueur).
  const pts = Object.assign({}, PLAYBOOK_DEFAUT.valeurTroisPoints, typeof playbook.valeurTroisPoints === 'object' ? playbook.valeurTroisPoints : null);
  const ecart = b.score ? (b.agent.team === 'A' ? b.score.A - b.score.B : b.score.B - b.score.A) : 0;
  const duree = Number.isFinite(b.dureeMatch) && b.dureeMatch > 0 ? b.dureeMatch : null;
  const fin = duree != null && b.t >= duree * 0.75;
  const valeurTroisPoints = fin && ecart >= -3 && ecart <= 2 ? pts.finDeMatchSerre
    : ecart >= 10 ? pts.largementDevant : ecart <= -8 ? pts.largementDerriere : pts.base;
  const options = evaluerOptionsPorteur({ moi: { x: me.x, y: me.y, vitesse: me.vitesse, car: me.car, jeuPied: me.jeuPied, adresse: me.adresse, gestes: me.gestes }, sens,
    dropInterdit: b.dropInterdit === b.agent.team,
    defenseurs: adv.map((d) => ({ x: d.lastSeen.x, y: d.lastSeen.y, vitesse: d.qualites && d.qualites.vitesse, plaquage: d.qualites && d.qualites.plaquage, car: d.qualites || null })),
    adversairesConnus: Object.values(b.opponents).filter((d) => d.confidence > 0 && d.available !== false)
      .map((d) => ({ x: d.lastSeen.x, y: d.lastSeen.y, vitesse: d.qualites && d.qualites.vitesse, plaquage: d.qualites && d.qualites.plaquage, car: d.qualites || null })),
    partenaires }, prixPossession, valeurTroisPoints);
  // Personnalité : l'attrait de GARDER le ballon (égoïsme / altruisme, G46) déforme la valeur des courses, comme ailleurs.
  const traits = lireTraits(me.car);
  const garde = decalage(traits.egoisme, K_EGOISME) - decalage(traits.altruisme, K_ALTRUISME);
  for (const o of options) if (o.action === 'RUN') o.valeur += garde;
  // Ne modifier que les options déjà projetées. Le drop reste lié au score.
  if (sortie) for (const o of options) {
    if (o.kick === 'DROP') continue;
    o.bonusRuck = sortie.bonus[o.action] ?? 0;
    o.valeur += o.bonusRuck;
  }
  options.sort((p, q) => q.valeur - p.valeur);
  const choix = options[0];
  if (!choix) return null;
  if (choix.action === 'PASS') {
    const rec = partenaires.find((p) => p.id === choix.vers);
    return rec ? { action: 'PASS', vers: rec.numero, options, age: s.ball.age, score: choix.valeur, projection: true, ...(sortie ? {sortie} : {}) } : null;
  }
  if (choix.action === 'KICK') {
    return { action: 'KICK', kick: choix.kick, cibleX: choix.cibleX, cibleY: choix.cibleY, options, age: s.ball.age, score: choix.valeur, projection: true, ...(sortie ? {sortie} : {}) };
  }
  // Direction de course -> demande latérale au moteur (le moteur avance à 6 m/s de composante avant ; bornée à ±3).
  const decal = clamp(6 * Math.tan((choix.angle * Math.PI) / 180), -3, 3);
  return { action: 'RUN', decalage: decal, options, age: s.ball.age, score: choix.valeur, projection: true, ...(sortie ? {sortie} : {}) };
}

module.exports = { projeter, lirePorteurParProjection, lirePorteur, lirePetitPied, lireDrop, receveurPrefere, optionsDePasse, surnombreCote, lirePassePied, lireChistera, intercepter, rendezVous, vitesseDe, horizonDe, visibleJouable, espaceDevant, lireCouverture };
