'use strict';
const PAS = 0.1;
const id = (j) => j ? j.team + j.numero : null;
const r3 = (x) => +x.toFixed(3);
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

module.exports = { jouer, PAS };
