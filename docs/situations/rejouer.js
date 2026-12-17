'use strict';
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./scenario-harness.js'), require('../../engine/ai/goap-mode.js'));
  } else root.RugbyRejeu = factory(root.RugbyScenarios, root.RugbyAI);
})(globalThis, function ({createScenarioEngine}, {configGOAP}) {
  // Le résultat observé et la suite historique ne sont jamais lus par le placement.
  function fixture({id, phase, x, y, porteur}, seed, variante = 'base') {
    const bord = phase === 'TOUCHE';
    const contact = phase === 'RUCK' || phase === 'MAUL';
    const by = bord ? (y < 34 ? 0 : 70) : y * 70 / 68;
    const sens = by < 35 ? 1 : -1;
    const ball = {x, y: by, carrier: 'A' + (porteur || 8)};
    const players = [];
    // Répartir les lignes selon la profondeur disponible sans les empiler sur l'en-but.
    for (const team of ['A', 'B']) {
      const attaque = team === 'A';
      const profondeur = attaque ? -Math.min(1, x / 22) : Math.min(1, (100 - x) / 22);
      for (let number = 1; number <= 15; number++) {
        const avant = number <= 8;
        let recul = avant ? 3 + number % 3 : number === 15 ? 21 : 8 + number % 4;
        let largeur = [0, 9, 17, 26, 34, 41, 47, 54, 60, 5, 16, 3, 30, 45, 66, 35][number];
        if (bord && avant) {
          largeur = by + sens * (4 + number * 1.3);
          recul = 1.5;
          if (attaque && number === 2) [recul, largeur] = [0, by + sens * 0.5];
        }
        if (phase === 'MELEE' && avant) largeur = by + (number - 4.5) * 0.9;
        if (phase === 'MELEE' && number === 9) [recul, largeur] = [2, by + sens * 3];
        if (contact || phase === 'PORTE') {
          if (number === 9) [recul, largeur] = [2.4, by + sens * 1.4];
          if (number === 10) [recul, largeur] = [6, by + sens * 10];
          if (number === 6 || number === 7) {
            recul = attaque ? (variante === 'retard' ? 10 : 2.8) : 3.8;
            largeur = by + sens * (number === 6 ? 3 : 6);
          }
          if (number === 8) [recul, largeur] = [contact ? 1.1 : 5, by];
          if (!attaque && variante === 'pression' && number !== 15) recul *= 0.55;
        }
        let px = x + profondeur * recul;
        if (contact && number === 8 && !attaque) px = x + Math.min(1, 100-x);
        if (attaque && (contact || phase === 'PORTE') && number === (porteur || 8)) {
          px = x;
          largeur = by;
        }
        players.push({team, number, id: team + number, x:px, y:largeur});
      }
    }
    return {id, seed, phase, setup:{ball, possession:'A', players}};
  }

  function lancer(scene, seed = 1, variante = 'base', style = null) {
    const tactique = variante === 'occupation' ? {attaqueA:{tauxJeuAuPied:2.5}} : {};
    const agent = style ? {profilsRuck:{A9:style.cle},zonesRuck:style.zones} : {};
    const config = configGOAP(tactique, {voix: variante !== 'silence',agent});
    const m = createScenarioEngine(fixture(scene, seed, variante), {strict:true, enCoursDeJeu:true, config});
    // Modifier une seule dimension avant la première perception des agents.
    for (const j of m.equipeA) {
      if (variante === 'audace') j.car.priseDeRisque = 90;
      if (variante === 'lecture') j.car.lectureJeu = 35;
      if (variante === 'fatigue') j.fatigue = j._fatAigue = j._fatFond = 0.75;
    }
    const journal = [];
    const log = m.log.bind(m);
    m.log = (type, team, msg, extra) => {
      journal.push({t:+m.tempsMatch.toFixed(1), type, team, msg});
      return log(type, team, msg, extra);
    };
    return {m, journal};
  }
  return {fixture, lancer};
});
