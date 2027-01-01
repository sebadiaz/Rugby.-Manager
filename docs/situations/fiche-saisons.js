'use strict';
(function(root) {
  const labels = {
    '9_passe':'Passe du 9 après ruck', '9_course':'Départ du 9 après ruck', '9_pied':'Pied du 9 après ruck',
    gain_ligne:'Ligne d’avantage dépassée', offload:'Passe après contact', soutien:'Course de soutien',
    pick_go:'Pick and go', erreur_course:'Erreur en course', incomplete:'Passe incomplète',
    assistance:'Assistance au plaquage', dominant:'Plaquage dominant', couverture:'Plaquage en couverture',
    box:'Box kick', occupation:'Pied d’occupation', rasant:'Pied rasant'
  };
  function ficheSaisons(cle) {
    const saisons = {};
    for (const an of [2017,2018]) {
      const source = root['saison'+an];
      const valeurs = source.profils[cle];
      saisons[an] = {};
      if (!valeurs) continue;
      source.gestes.forEach((geste,i) => {
        if (!valeurs[i]) return;
        const [n,compte,ref,p,bas,haut] = valeurs[i];
        saisons[an][geste] = {n,compte,reference:ref/10000,probabilite:p/10000,
          intervalle95:[bas/10000,haut/10000]};
      });
    }
    return {cle,nom:root.profilsRugby[cle]?.nom,saisons};
  }
  const pct = x => x.toLocaleString('fr-FR',{style:'percent',maximumFractionDigits:2});
  function element(tag,texte) {
    const e = document.createElement(tag);
    e.textContent = texte;
    return e;
  }
  function cellule(v) {
    if (!v) return element('div','Non observé');
    const div = document.createElement('div');
    const [bas,haut] = v.intervalle95;
    const barre = element('div','');
    barre.className = 'echelle';
    barre.style.setProperty('--bas',100*bas+'%');
    barre.style.setProperty('--haut',100*haut+'%');
    barre.style.setProperty('--p',100*v.probabilite+'%');
    div.append(element('b',pct(v.probabilite)),barre,
      element('span',pct(bas)+' – '+pct(haut)),
      element('small',v.compte+' / '+v.n+' · réf. '+pct(v.reference)));
    return div;
  }
  function afficherSaisons(cle) {
    const {nom,saisons} = ficheSaisons(cle);
    const zone = document.getElementById('tendances');
    zone.replaceChildren();
    for (const [geste,label] of Object.entries(labels)) {
      const a = saisons[2017][geste], b = saisons[2018][geste];
      if (!a && !b) continue;
      const ligne = document.createElement('div');
      ligne.className = 'indicateur';
      ligne.append(element('span',label),cellule(a),cellule(b));
      zone.append(ligne);
    }
    const vide = !zone.childElementCount;
    document.getElementById('enteteSaisons').hidden = vide;
    document.getElementById('noticeSaisons').hidden = vide;
    if (vide) zone.append(element('p','Aucune action admissible pour ce poste. Choisis un poste de 1 à 15 avec des observations.'));
    const bouton = document.getElementById('exportSaisons');
    bouton.disabled = vide;
    bouton.onclick = () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify({cle,nom,saisons},null,2)],{type:'application/json'}));
      const lien = document.createElement('a');
      lien.href = url;
      lien.download = 'rugby-'+cle+'.json';
      lien.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
  }
  Object.assign(root,{ficheSaisons,afficherSaisons});
})(globalThis);
