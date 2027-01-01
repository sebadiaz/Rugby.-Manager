// Observation hors jeu. Distinguer attribution, alignement compté et lancer effectif.
'use strict';
function observer(m) {
  const traces = [];
  let rebond = false, indice, enCours;
  function entourer(nom, fn) {
    const original = m[nom].bind(m);
    m[nom] = (...args) => fn(original, ...args);
  }
  entourer('tick', (tick, ...args) => {
    indice = null;
    return tick(...args);
  });
  entourer('_tickRouleBallon', (tick, ...args) => {
    rebond = true;
    try { return tick(...args); } finally { rebond = false; }
  });
  entourer('log', (log, code, ...args) => {
    if (['PLAQUE_EN_TOUCHE','CINQUANTE_VINGT_DEUX'].includes(code)) indice = code;
    if (enCours && code === 'TOUCHE_RAPIDE') enCours.rapide = true;
    if (enCours && code === 'TOUCHE_LANCER') enCours.lancer = true;
    return log(code, ...args);
  });
  for (const nom of ['_accorderTouche','_accorderPenaliteTouche']) {
    entourer(nom, (attribuer, ...args) => {
      const pied = args[2] === 'COUP_DE_PIED';
      const cause = nom === '_accorderPenaliteTouche' ? 'penaltouche' :
        indice || (pied ? (rebond ? 'rebond' : 'direct') : 'porte');
      enCours = {t:m.tempsMatch, cause, type:pied ? m.typeCoupDePiedJeu : null,
        comptee:false, lancer:false, rapide:false};
      traces.push(enCours);
      return attribuer(...args);
    });
  }
  entourer('_tickTouche', (tick, ...args) => {
    const total = () => m.stats.A.lineouts + m.stats.B.lineouts;
    const avant = total();
    const res = tick(...args);
    if (total() > avant) enCours.comptee = true;
    return res;
  });
  return traces;
}
module.exports = {observer};
