'use strict';
// Mesures descriptives, sans effet sur les décisions des agents.
(function(root) {
  function comparer(profils, cle, zone) {
    const fiche = profils[cle];
    if (!fiche || !Object.hasOwn(profils, cle)) return null;
    const [id, poste] = cle.split('-');
    const autres = {};
    // La zone restreint uniquement les trois mesures de sortie de ruck.
    const localiser = (k,p) => zone ? {...p,rp:0,rc:0,rk:0,...zone[k]} : p;
    const local = localiser(cle,fiche);
    for (const [k,p] of Object.entries(profils)) {
      if (k === cle || k.split('-')[1] !== poste) continue;
      for (const [champ,v] of Object.entries(localiser(k,p))) {
        if (Number.isFinite(v)) autres[champ] = (autres[champ] || 0) + v;
      }
    }
    const lignes = [];
    function mesure(label, champ, base, facteur = 100) {
      function taux(p) {
        const n = base.reduce((v,k) => v + (p[k] || 0), 0);
        const compte = p[champ] || 0;
        return {compte,n,valeur:n ? facteur * compte/n : null};
      }
      lignes.push({label,unite:facteur===80 ? '' : ' %', joueur:taux(local), poste:taux(autres)});
    }
    const ruck = ['rp','rk','rc'];
    mesure('Passe après ruck','rp',ruck);
    mesure('Pied après ruck','rk',ruck);
    mesure('Course après ruck','rc',ruck);
    mesure('Box kicks parmi les pieds de jeu','box',['pieds']);
    mesure('Chandelles parmi les pieds de jeu','hauts',['pieds']);
    mesure('Pick and go parmi les courses','pick',['courses']);
    mesure('Passes après contact par course','offloads',['courses']);
    // Les codes 2 et 12 peuvent se recouvrir, aucun taux de réussite déduit.
    mesure('Plaquages codés (2) / 80 min','plaques',['minutes'],80);
    mesure('Manqués codés (12) / 80 min','rates',['minutes'],80);
    mesure('Passes / 80 min','passes',['minutes'],80);
    mesure('Courses / 80 min','courses',['minutes'],80);
    mesure('Pieds de jeu / 80 min','pieds',['minutes'],80);
    return {fiche, id, poste, lignes};
  }
  root.comparerProfil = comparer;
})(globalThis);
