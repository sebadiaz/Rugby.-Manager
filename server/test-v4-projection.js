// RM4-G83 — Projection (docs/SIMULATION_V4/21_EVALUATION_DES_OPTIONS.md) : le choix du porteur SORT d'une projection de ce
// qu'il perçoit et d'une valeur attendue lue avec SES caractéristiques. Aucune règle ne nomme « crochet », « percussion » ou
// « passe » : les mêmes options et le même calcul pour tous. Module pur, non branché sur le match (preuve sur scénarios).
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const P = require('../engine/ai/projection.js');

let nb = 0, echecs = 0;
function test(nom, fn) {
  nb++;
  try { fn(); console.log('OK   ' + nom); } catch (e) { echecs++; console.error('FAIL ' + nom + '\n' + e.stack.split('\n').slice(0, 4).join('\n')); }
}
const meilleure = (c) => P.evaluerOptionsPorteur(c)[0];
const seul = [{ x: 56, y: 35, vitesse: 65, plaquage: 65 }]; // un défenseur vu, avec SES qualités

test('porteur rapide et agile face à un défenseur seul : la meilleure option est une course décalée (le crochet sort du calcul)', () => {
  const o = meilleure({ moi: { x: 50, y: 35, vitesse: 90, car: { agilite: 85, equilibre: 60 } }, sens: 1, defenseurs: seul });
  assert.strictEqual(o.action, 'RUN');
  assert.notStrictEqual(o.angle, 0, 'course décalée');
});

test('porteur lourd et lent face au même défenseur : la course droite au contact est la meilleure (la percussion sort du calcul)', () => {
  const opts = P.evaluerOptionsPorteur({ moi: { x: 50, y: 35, vitesse: 45, car: { agilite: 35, equilibre: 85 } }, sens: 1, defenseurs: seul });
  const o = opts[0], droite = opts.find((c) => c.angle === 0);
  assert.strictEqual(o.action, 'RUN');
  assert.ok(o.contact, 'il va au contact, quelle que soit la direction');
  assert.ok(o.valeur - droite.valeur < 0.1, `s'écarter ne lui rapporte rien : ${o.valeur.toFixed(2)} contre ${droite.valeur.toFixed(2)} tout droit`);
});

test('défenseurs serrés devant moi, partenaire en retrait dans l\'espace : la passe est la meilleure option', () => {
  const o = meilleure({ moi: { x: 50, y: 35, vitesse: 70, car: { agilite: 60, equilibre: 60 } }, sens: 1,
    defenseurs: [{ x: 54, y: 33, vitesse: 65, plaquage: 70 }, { x: 54, y: 37, vitesse: 65, plaquage: 70 }, { x: 56, y: 35, vitesse: 65, plaquage: 70 }], partenaires: [{ id: 'A12', x: 47, y: 44, vitesse: 70 }] });
  assert.strictEqual(o.action, 'PASS');
  assert.strictEqual(o.vers, 'A12');
});

test('une passe que je vois interceptable, ou une course qui sort en touche, ne sont pas des options', () => {
  assert.strictEqual(P.evaluerPasse({ x: 50, y: 35, vitesse: 70 }, 1, { id: 'A12', x: 48, y: 45 }, [{ x: 50, y: 40, vitesse: 65 }]), null);
  assert.strictEqual(P.projeterCourse({ x: 50, y: 68, vitesse: 70 }, 1, [], 60), null, 'course vers la touche toute proche');
});

test('les qualités du DÉFENSEUR comptent : face à un plaqueur faible et lent, la course droite vaut plus que face à un fort et rapide', () => {
  const moi = { x: 50, y: 35, vitesse: 60, car: { agilite: 55, equilibre: 61 } };
  const faible = P.evaluerCourses(moi, 1, [{ x: 56, y: 35, vitesse: 40, plaquage: 35 }]).find((c) => c.angle === 0).valeur;
  const fort = P.evaluerCourses(moi, 1, [{ x: 56, y: 35, vitesse: 85, plaquage: 90 }]).find((c) => c.angle === 0).valeur;
  assert.ok(faible > fort, `${faible.toFixed(2)} > ${fort.toFixed(2)}`);
});

test('ma lecture du jeu fixe jusqu\'où je projette (aucune durée inventée)', () => {
  assert.ok(P.horizon({ car: { lectureJeu: 90 } }) > P.horizon({ car: { lectureJeu: 20 } }));
});

test('à vitesse égale, plus d\'appuis donnent plus de chance de passer le contact (effet continu, pas un seuil)', () => {
  let avant = -Infinity;
  for (const agilite of [30, 45, 60, 75, 90]) {
    const v = P.evaluerCourses({ x: 50, y: 35, vitesse: 60, car: { agilite, equilibre: 61 } }, 1, seul).find((c) => c.angle === 0).valeur;
    assert.ok(v >= avant - 1e-9, `agilité ${agilite} : ${v.toFixed(2)} >= ${avant.toFixed(2)}`);
    avant = v;
  }
});

test('l\'équilibre augmente la chance de casser un plaquage ; formule du moteur avec les deux joueurs', () => {
  const d = { plaquage: 60 };
  assert.ok(P.chanceCasser({ vitesse: 60, car: { agilite: 55, equilibre: 85 } }, d) > P.chanceCasser({ vitesse: 60, car: { agilite: 55, equilibre: 40 } }, d));
  assert.ok(Math.abs(P.chanceCasser({ vitesse: 60, car: { agilite: 55, equilibre: 61 } }, d) - 0.145) < 1e-9);
});

test('symétrie et loi 11 : la scène miroir donne le choix miroir ; une passe vers l\'avant n\'est jamais proposée', () => {
  const g = P.evaluerOptionsPorteur({ moi: { x: 50, y: 30, vitesse: 85, car: { agilite: 80 } }, sens: 1, defenseurs: [{ x: 56, y: 31, vitesse: 65, plaquage: 65 }] })[0];
  const d = P.evaluerOptionsPorteur({ moi: { x: 50, y: 40, vitesse: 85, car: { agilite: 80 } }, sens: 1, defenseurs: [{ x: 56, y: 39, vitesse: 65, plaquage: 65 }] })[0];
  assert.strictEqual(g.angle, -d.angle);
  const o = P.evaluerOptionsPorteur({ moi: { x: 50, y: 35, vitesse: 70 }, sens: 1, defenseurs: seul, partenaires: [{ id: 'A14', x: 53, y: 50 }] });
  assert.ok(!o.some((x) => x.action === 'PASS'));
});

test('rien n\'est scripté : le module ne lit aucun numéro et ne contient aucune condition de situation nommée', () => {
  const src = fs.readFileSync(path.join(__dirname, '../engine/ai/projection.js'), 'utf8').replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, '');
  assert.ok(!/numero|isole|surnombre|crochet|percussion|SUPPOSE|PAR_DEFAUT|METRES_APRES|valeurPossession/i.test(src), 'aucun numéro, aucune situation nommée, aucune valeur supposée');
});

// G84 — branchement dans la décision du porteur (option d'agent `projection: true`).
const { lirePorteurParProjection } = require('../engine/ai/open-play.js');
const { deriveSituation } = require('../engine/ai/goals.js');
function croyancesPorteur(moi, { mates = {}, opps = {} } = {}) {
  const fiche = ([n, x, y]) => ({ numero: n, lastSeen: { x, y }, age: 0.1, confidence: 1, vx: 0, vy: 0, available: true, threat: 0.5, qualites: { vitesse: 65, plaquage: 70 } });
  return {
    t: 700, agent: { team: 'A', numero: 12 }, phase: 'PORTE', possession: 'A', score: { A: 0, B: 0 }, heard: [],
    self: Object.assign({ sensAttaque: 1, available: true, grounded: false, jeuPied: 40 }, moi),
    ball: { lastSeen: { x: moi.x, y: moi.y }, age: 0.1, state: 'HELD', owner: 'A12' },
    teammates: Object.fromEntries(Object.entries(mates).map(([id, v]) => [id, fiche(v)])),
    opponents: Object.fromEntries(Object.entries(opps).map(([id, v]) => [id, fiche(v)])), ruck: null,
  };
}
test('G84 : branchée, la projection donne la décision du porteur (passe vers un partenaire en retrait quand la ligne est serrée)', () => {
  const b = croyancesPorteur({ x: 50, y: 35, vitesse: 70, car: { agilite: 60, equilibre: 60 } },
    { mates: { A13: [13, 47, 44] }, opps: { B12: [12, 54, 33], B13: [13, 54, 37], B10: [10, 56, 35] } });
  const d = lirePorteurParProjection(b, deriveSituation(b), {}, {});
  assert.ok(d && d.projection, 'décision issue de la projection');
  assert.strictEqual(d.action, 'PASS');
  assert.strictEqual(d.vers, 13);
});
test('G84 : même scène, porteur agile et rapide face à un seul défenseur -> course décalée demandée au moteur (bornée ±3)', () => {
  const b = croyancesPorteur({ x: 50, y: 35, vitesse: 90, car: { agilite: 85, equilibre: 60, lectureJeu: 60 } }, { opps: { B12: [12, 56, 35], B13: [13, 70, 10] } });
  const d = lirePorteurParProjection(b, deriveSituation(b), {}, {});
  assert.strictEqual(d.action, 'RUN');
  assert.ok(Math.abs(d.decalage) > 0 && Math.abs(d.decalage) <= 3);
});

// G85 — coups de pied projetés, prix de la possession = consigne du plan de jeu par zone.
test('G85 : je ne récupère pas mon propre long dégagement (personne n\'est sous le ballon à la retombée)', () => {
  const opts = P.evaluerCoupsDePied({ moi: { x: 30, y: 35, vitesse: 90, jeuPied: 80 }, sens: 1, defenseurs: [] , partenaires: [] }, 15);
  const deg = opts.find((o) => o.kick === 'DEGAGEMENT');
  assert.ok(deg && !deg.recupere, 'ballon rendu');
});

test('G85 : le prix de la possession (consigne) décide — bas, le dégagement l\'emporte ; haut, je garde le ballon', () => {
  const scene = { moi: { x: 15, y: 35, vitesse: 60, jeuPied: 75, car: { lectureJeu: 60 } }, sens: 1,
    defenseurs: [{ x: 19, y: 33, vitesse: 70, plaquage: 70 }, { x: 19, y: 38, vitesse: 70, plaquage: 70 }],
    adversairesConnus: [{ x: 19, y: 33, vitesse: 70 }, { x: 19, y: 38, vitesse: 70 }, { x: 70, y: 35, vitesse: 75 }] };
  assert.strictEqual(P.evaluerOptionsPorteur(scene, 10)[0].action, 'KICK', 'consigne « on dégage »');
  assert.notStrictEqual(P.evaluerOptionsPorteur(scene, 80)[0].action, 'KICK', 'consigne « on garde le ballon »');
});

test('G85 : sans le geste, ni petit coup de pied ni passe au pied ; un défenseur sur moi empêche de frapper', () => {
  const base = { moi: { x: 60, y: 35, vitesse: 70, jeuPied: 80, gestes: { petitPied: 0, passeAuPied: 0 } }, sens: 1, defenseurs: [{ x: 66, y: 35, vitesse: 70 }] };
  assert.ok(!P.evaluerCoupsDePied(base, 40).some((o) => o.kick === 'CHIP' || o.kick === 'PASSE_PIED'));
  const sait = Object.assign({}, base, { moi: Object.assign({}, base.moi, { gestes: { petitPied: 2, passeAuPied: 2 } }) });
  assert.ok(P.evaluerCoupsDePied(sait, 40).some((o) => o.kick === 'CHIP'));
  assert.strictEqual(P.evaluerCoupsDePied(Object.assign({}, base, { defenseurs: [{ x: 61, y: 35 }] }), 40).length, 0);
});

test('G85 / loi 18 : depuis ma moitié (hors de mes 22), la touche vise la sortie avant les 22 adverses, comme le moteur', () => {
  const touche = (x) => P.evaluerCoupsDePied({ moi: { x, y: 20, vitesse: 60, jeuPied: 70 }, sens: 1, defenseurs: [] }, 20).find((o) => o.kick === 'TOUCHE');
  assert.ok(touche(35).cibleX < 78, 'avant les 22 adverses : ' + touche(35).cibleX);
  assert.ok(touche(10).cibleX - 10 > touche(35).cibleX - 35 - 1e-9, 'depuis mes 22 : pas de plafond');
});

// Drop projeté : chance par la formule de tir du moteur, trois points au prix de la consigne (score et temps).
const ligneSerree = [{ x: 82, y: 31, vitesse: 70, plaquage: 75 }, { x: 82, y: 35, vitesse: 70, plaquage: 75 }, { x: 82, y: 39, vitesse: 70, plaquage: 75 },
  { x: 83, y: 27, vitesse: 70, plaquage: 75 }, { x: 83, y: 43, vitesse: 70, plaquage: 75 }];
const botteur = (drop = 2) => ({ x: 76, y: 35, vitesse: 65, jeuPied: 82, adresse: 82, gestes: { drop }, car: { lectureJeu: 60, agilite: 55, equilibre: 61 } });
test('drop : trois points très chers (fin de match serré) face à une ligne serrée -> le drop l\'emporte ; à leur prix ordinaire, non', () => {
  assert.strictEqual(P.evaluerOptionsPorteur({ moi: botteur(), sens: 1, defenseurs: ligneSerree }, 60, 120)[0].kick, 'DROP');
  assert.notStrictEqual(P.evaluerOptionsPorteur({ moi: botteur(), sens: 1, defenseurs: ligneSerree }, 60, 15)[0].kick, 'DROP');
});
test('drop : jamais sans le geste, ni avec un défenseur sur moi, ni après un coup franc (loi 8.29)', () => {
  assert.strictEqual(P.evaluerDrop({ moi: botteur(0), sens: 1, defenseurs: ligneSerree }, 120, 60), null);
  assert.strictEqual(P.evaluerDrop({ moi: botteur(), sens: 1, defenseurs: [{ x: 77, y: 35 }] }, 120, 60), null);
  assert.strictEqual(P.evaluerDrop({ moi: botteur(), sens: 1, defenseurs: ligneSerree, dropInterdit: true }, 120, 60), null);
});
test('drop : la chance suit la formule du moteur (adresse, distance, angle), cote du tir posé réduite (BUG-RM-024)', () => {
  const d = P.evaluerDrop({ moi: botteur(), sens: 1, defenseurs: [] }, 120, 60);
  assert.ok(Math.abs(d.chance - P.probaReussiteDrop(24, 0, 82)) < 1e-12);
  assert.ok(d.chance < P.probaReussiteTir(24, 0, 82), 'un drop est moins sûr qu\'un tir posé au même endroit');
  const loin = P.evaluerDrop({ moi: Object.assign(botteur(), { x: 55, y: 10 }), sens: 1, defenseurs: [] }, 120, 60);
  assert.ok(loin.chance < d.chance);
});

test('la formule de tir de la projection est EXACTEMENT celle du moteur (garde-fou contre une divergence)', () => {
  const moteur = require('../engine/rugby-engine.js').probaReussiteTir;
  const echappe = require('../engine/rugby-engine.js').echappeAuContact;
  for (const d of [5, 15, 25, 40, 55]) for (const l of [0, 10, 25]) for (const a of [20, 60, 70, 95, undefined]) {
    assert.strictEqual(P.probaReussiteTir(d, l, a), moteur(d, l, a), `tir ${d}/${l}/${a}`);
    assert.strictEqual(P.probaReussiteDrop(d, l, a), require('../engine/rugby-engine.js').probaReussiteDrop(d, l, a), `drop ${d}/${l}/${a}`);
  }
  for (const ag of [20, 55, 90]) for (const eq of [30, 61, 95]) assert.strictEqual(P.avantageAuContact({ agilite: ag, equilibre: eq }), echappe({ car: { agilite: ag, equilibre: eq } }));
});

test('un arrière que je connais sans le voir (vu couvrir, hors de mon champ) freine ma course et celle de mon receveur ; il n\'intercepte pas', () => {
  const moi = { x: 50, y: 35, vitesse: 75, car: { agilite: 60, equilibre: 60, lectureJeu: 100 } };
  const vus = [{ x: 53, y: 25, vitesse: 65, plaquage: 65 }];
  const arriere = { x: 68, y: 35, vitesse: 80, plaquage: 75 };
  const partenaires = [{ id: 'A13', x: 47, y: 45, vitesse: 75 }];
  const sans = P.evaluerOptionsPorteur({ moi, sens: 1, defenseurs: vus, partenaires });
  const avec = P.evaluerOptionsPorteur({ moi, sens: 1, defenseurs: vus, adversairesConnus: vus.concat([arriere]), partenaires });
  const course = (o) => Math.max(...o.filter((c) => c.action === 'RUN').map((c) => c.valeur));
  const passe = (o) => o.find((c) => c.action === 'PASS');
  assert.ok(course(avec) < course(sans) - 1, `course : ${course(avec).toFixed(1)} m contre ${course(sans).toFixed(1)} m sans l'arrière`);
  assert.ok(passe(avec) && passe(sans), 'la passe reste une option : l\'arrière connu n\'est pas dans le couloir vu');
  assert.ok(passe(avec).valeur <= passe(sans).valeur, 'mon receveur doit aussi le battre');
});

console.log(`\n${nb - echecs}/${nb} tests OK`);
if (echecs) process.exit(1);
