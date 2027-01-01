'use strict';
(() => {
  const ui = id => document.getElementById(id);
  const ctx = ui('terrain').getContext('2d');
  const chrono = t => Math.floor(t/60) + '′' + String(t%60).padStart(2,'0');
  let corpus, duos, selection, index, session, reference, images, curseur, timer, fin;
  const joueurs = ['A','B'].flatMap(c => Array.from({length:15}, (_,i) => c + (i+1)));
  ui('joueur').replaceChildren(...joueurs.map(id => new Option(id,id)));
  ui('joueur').value = 'A9';

  // Les événements du pilote s’accumulent. Garder leur limite à chaque image
  // pour que le retour en arrière ne révèle aucune intention future.
  function capturer(partie) {
    const {m,journal} = partie;
    const limites = (m._pilote?.agents || []).map(a => a.events.length);
    const a = m.stats.A;
    return {limites, nb:journal.length, bilan:'A · ' + a.passes + ' passes · ' + a.kicks + ' coups de pied'};
  }
  function image() {
    const {phase,ballon,equipeA,equipeB} = session.m.getState();
    const positions = joueurs => joueurs.map(({x,y,team,numero}) => ({x,y,team,numero}));
    // Copier les intentions avant le tick suivant. La cible demandée peut être
    // refusée ou limitée par le moteur, elle ne prédit pas la trajectoire.
    const cibles = {};
    for (const agent of session.m._pilote?.agents || []) {
      const intention = agent._intent;
      if (Number.isFinite(intention?.tx) && Number.isFinite(intention.ty)) {
        cibles[agent.id] = {x:intention.tx, y:intention.ty, offre:agent.goal === 'BE_PASS_OPTION'};
      }
    }
    const etat = {phase,ballon,equipeA:positions(equipeA),equipeB:positions(equipeB),cibles};
    return {etat, ...capturer(session), base:reference && capturer(reference)};
  }
  function decisions(partie, vue, suffixe) {
    const i = joueurs.indexOf(ui('joueur').value);
    const evenements = partie.m._pilote?.agents[i]?.events.slice(0,vue.limites[i] || 0) || [];
    const lignes = [];
    for (const e of evenements) {
      const t = '+' + e.t.toFixed(1) + ' s · ';
      if (e.type === 'SPOKE') lignes.push(t + 'Annonce « ' + e.kind + ' »');
      if (e.type === 'OPEN_PLAY_CHOSEN') {
        const geste = {PASS:'Passe vers le n°' + e.vers, RUN:'Course', KICK:'Pied · ' + e.kick};
        lignes.push(t + (geste[e.action] || e.action));
      }
    }
    liste('intentions'+suffixe, lignes.length ? lignes : ['Aucun choix de porteur ou appel enregistré.']);
    const sansPlan = evenements.filter(e => e.type === 'NO_PLAN').length;
    const echecs = evenements.filter(e => e.type === 'ACTION_FAILED').length;
    ui('bilan'+suffixe).textContent = vue.bilan + ' · ' + joueurs[i] + ' · plans introuvables ' + sansPlan + ' · actions refusées ou échouées ' + echecs;
  }
  function afficherDecisions() {
    const vue = images[curseur];
    decisions(session,vue,'');
    const cle = ui('demi').value;
    ui('effet').hidden = !cle;
    if (cle) {
      // Même borne temporelle que le journal lorsque le curseur recule.
      const neuf = session.m._pilote?.agents.findIndex(a => a.id === 'A9');
      const e = session.m._pilote?.agents[neuf]?.events.slice(0,vue.limites[neuf] || 0).reverse().find(e => e.type === 'OPEN_PLAY_CHOSEN' && e.sortie);
      ui('effet').textContent = profils[cle].nom + ' · en attente d’une sortie directe de ruck par A9 dans une zone renseignée.';
      if (e) {
        const {zone,n,bonus} = e.sortie;
        const geste = {PASS:'passe',RUN:'course',KICK:'pied'};
        const detail = Object.keys(geste).map(k => geste[k] + ' ' + (bonus[k]>=0?'+':'') + bonus[k].toFixed(2)).join(' · ');
        ui('effet').textContent = profils[cle].nom + ' · +' + e.t.toFixed(1) + ' s · zone ' + zone + ' · ' + n +
          ' observations · ajustements en mètres de valeur projetée · ' + detail + ' · choix du 9 · ' + geste[e.action];
      }
    }
    ui('temoin').hidden = !reference;
    ui('ecart').textContent = '';
    if (!reference) return;
    decisions(reference,vue.base,'Base');
    const a = session.journal.slice(0,vue.nb), b = reference.journal.slice(0,vue.base.nb);
    let i = 0;
    while (i<a.length && i<b.length && a[i].type===b[i].type && a[i].team===b[i].team) i++;
    const decrire = e => e ? '+' + e.t + ' s · ' + e.msg : 'en attente';
    ui('ecart').textContent = i===a.length && i===b.length
      ? 'Même suite d’événements par équipe jusqu’ici, hors écarts de temps.'
      : 'Premier écart dans le journal — variante (' + decrire(a[i]) + '), référence (' + decrire(b[i]) + ').';
  }
  function peindre(etat) {
    ctx.fillStyle = '#091921';
    ctx.fillRect(0,0,1320,888);
    ctx.save();
    ctx.translate(60,24);
    for (let i=0; i<10; i++) {
      ctx.fillStyle = i%2 ? '#186550' : '#1a6e57';
      ctx.fillRect(i*120,0,120,840);
    }
    ctx.strokeStyle = '#daf6e7';
    ctx.lineWidth = 2;
    ctx.strokeRect(0,0,1200,840);
    for (const x of [5,22,40,50,60,78,95]) {
      ctx.setLineDash([22,50,78].includes(x) ? [] : [12,10]);
      ctx.beginPath(); ctx.moveTo(x*12,0); ctx.lineTo(x*12,840); ctx.stroke();
    }
    ctx.font = 'bold 22px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.setLineDash([]);
    const participants = [...etat.equipeB,...etat.equipeA];
    const id = ui('joueur').value;
    const suivi = participants.find(j => j.team + j.numero === id);
    const cible = etat.cibles[id];
    if (suivi) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(suivi.x*12,suivi.y*12,23,0,2*Math.PI); ctx.stroke();
      if (cible) {
        ctx.setLineDash([8,6]);
        ctx.beginPath(); ctx.moveTo(suivi.x*12,suivi.y*12); ctx.lineTo(cible.x*12,cible.y*12); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(cible.x*12,cible.y*12,9,0,2*Math.PI); ctx.stroke();
      }
      ctx.restore();
    }
    ui('suivi').textContent = id + (cible ? (cible.offre ? ' · Se propose à la passe' : ' · Déplacement demandé') +
      ' · cible ' + cible.x.toFixed(1) + ' × ' + cible.y.toFixed(1) + ' m' : ' · Aucune cible de déplacement transmise');
    for (const j of participants) {
      ctx.fillStyle = j.team === 'A' ? '#95dfff' : '#ffae83';
      ctx.strokeStyle = '#09202b';
      ctx.beginPath(); ctx.arc(j.x*12,j.y*12,17,0,2*Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#081a21';
      ctx.fillText(j.numero,j.x*12,j.y*12);
    }
    const b = etat.ballon;
    ctx.fillStyle = '#ffe957';
    ctx.beginPath(); ctx.ellipse(b.x*12,b.y*12,14,9,-0.5,0,2*Math.PI); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function liste(id, lignes) {
    const zone = ui(id);
    zone.replaceChildren(...lignes.map(texte => {
      const li = document.createElement('li');
      li.textContent = texte;
      return li;
    }));
    if (id === 'journal') zone.scrollTop = zone.scrollHeight;
  }

  function pause() {
    clearInterval(timer);
    timer = null;
    ui('play').textContent = curseur === fin ? 'Rejouer' : 'Jouer';
  }

  function afficher() {
    const {etat, nb} = images[curseur];
    peindre(etat);
    afficherDecisions();
    ui('temps').textContent = (curseur/10).toFixed(1) + ' / ' + fin/10 + ' s · ' + etat.phase.replaceAll('_',' ');
    ui('curseur').max = images.length-1;
    ui('curseur').value = curseur;
    ui('pas').disabled = curseur === fin;
    liste('journal',session.journal.slice(0,nb).map(e => '+' + e.t + ' s · ' + e.msg));
    if (curseur === fin) pause();
  }

  function avancer() {
    if (curseur >= fin) return;
    if (++curseur === images.length) {
      session.m.tick(0.1);
      if (reference) reference.m.tick(0.1);
      images.push(image());
    }
    afficher();
  }

  const profils = window.profilsRugby;
  const demis = Object.keys(profils).filter(k => k.endsWith('-9') && Object.values(window.sortiesRuck).some(z => z[k]))
    .sort((a,b) => profils[a].nom.localeCompare(profils[b].nom,'fr'));
  ui('demi').replaceChildren(new Option('Aucun ajustement',''), ...demis.map(k => new Option(profils[k].nom,k)));
  const fiches = Object.keys(profils).sort((a,b) => profils[a].nom.localeCompare(profils[b].nom,'fr')
    || (profils[b].minutes || 0) - (profils[a].minutes || 0));
  ui('fiche').replaceChildren(...fiches.map(k => new Option(profils[k].nom + ' · n° ' + k.split('-')[1],k)));
  const poids = window.modeleRuck.joueur.poids;
  const clubs = Object.keys(poids).filter(k=>k.startsWith('club:')).map(k=>k.slice(5));
  ui('clubR').replaceChildren(new Option('Club inconnu',''),...clubs.map(c=>new Option(c,c)));
  ui('nomR').replaceChildren(new Option('Joueur inconnu',''),...demis.filter(k=>poids['neuf:'+k]).map(k=>new Option(profils[k].nom,k)));
  function prevoir() {
    const r = {x:Number(ui('rx').value),y:Number(ui('ry').value),t:Number(ui('rt').value),
      periode:Number(ui('periodeR').value),club:ui('clubR').value,cle:ui('nomR').value};
    ui('metres').textContent = r.x;
    ui('largeur').textContent = r.y;
    ui('instant').textContent = chrono(r.t);
    const noms = {contexte:'Contexte',club:'+ club',joueur:'+ club et joueur'};
    ui('probas').replaceChildren(...Object.entries(noms).map(([k,nom])=>{
      const ligne = document.createElement('tr');
      const p = predireRuck(window.modeleRuck[k],r);
      ligne.replaceChildren(...[nom,...p.map(x=>(100*x).toFixed(1).replace('.',',')+' %')].map(texte=>{
        const td = document.createElement('td');
        td.textContent = texte;
        return td;
      }));
      return ligne;
    }));
  }
  function reprendreRuck() {
    const s = depart(selection[index]);
    if (s.phase !== 'RUCK') return;
    ui('rx').value=s.x;
    ui('ry').value=s.y;
    ui('rt').max=Math.max(5400,s.t);
    ui('rt').value=s.t;
    ui('periodeR').value=s.periode;
    ui('clubR').value=clubs.includes(s.equipes[0]) ? s.equipes[0] : '';
    ui('nomR').value=poids['neuf:'+s.acteur] ? s.acteur : '';
    prevoir();
  }
  for (const id of ['rx','ry','rt','periodeR','clubR','nomR']) ui(id).oninput=prevoir;
  ui('copierR').onclick=reprendreRuck;
  let exemples;
  const format = v => v.toLocaleString('fr-FR',{maximumFractionDigits:1});
  function afficherProfil(cle) {
    const {fiche,id,poste,lignes} = comparerProfil(profils,cle,window.sortiesRuck[ui('zone').value]);
    ui('fiche').value = cle;
    window.afficherSaisons(cle);
    ui('volume').textContent = fiche.nom + ' · ' + fiche.clubs.join(' / ') + ' · ' + (fiche.matchs || 0) +
      ' matchs avec temps positif · ' + (fiche.minutes || 0) + ' min · poste ' + poste + ' · PLID ' + id;
    ui('valeurs').replaceChildren(...lignes.map(({label,unite,joueur,poste}) => {
      const ligne = document.createElement('tr');
      const taux = v => v.valeur == null ? '—' : format(v.valeur) + unite;
      const brut = joueur.n ? joueur.compte + ' / ' + joueur.n : '—';
      ligne.replaceChildren(...[label,taux(joueur),brut,taux(poste)].map(texte => {
        const td = document.createElement('td');
        td.textContent = texte;
        return td;
      }));
      return ligne;
    }));
    const cas = exemples.get(cle) || [];
    ui('exemples').replaceChildren(new Option(cas.length ? cas.length + ' scènes disponibles' : 'Aucune scène dans ce catalogue',''),
      ...cas.map(({s},i) => new Option(s.date + ' · ' + s.equipes.join(' / ') + ' · ' + chrono(s.t) + ' · ' + s.observation,i)));
    ui('exemples').disabled = !cas.length;
  }
  ui('zone').onchange = ui('fiche').onchange = () => afficherProfil(ui('fiche').value);
  ui('exemples').onchange = () => {
    if (ui('exemples').value === '') return;
    const {mode,scene} = exemples.get(ui('fiche').value)[Number(ui('exemples').value)];
    ui('depart').value = mode;
    changerDepart(scene);
    ui('terrain').scrollIntoView({block:'center'});
  };

  function repartir() {
    curseur = 0;
    pause();
    const scene = selection[index];
    const s = depart(scene);
    ui('copierR').disabled = s.phase !== 'RUCK';
    ui('lien').textContent = scene.avant
      ? 'Pied de ' + scene.avant.equipes[0] + ' à ' + chrono(scene.avant.t) + ' · lancer de ' +
        scene.equipes[0] + ' à ' + chrono(scene.t) + ' · deux départs indépendants'
      : scene.contexte || '';
    const nom = Object.hasOwn(profils,s.acteur) && profils[s.acteur].nom;
    ui('identite').textContent = nom ? (s.phase === 'RUCK' ? 'Premier geste après le ruck · ' : 'Action réelle · ') + nom
      : 'Joueur non identifié sur cette scène. Fiche libre ci-dessous.';
    if (nom) afficherProfil(s.acteur);
    const duree = Number(ui('duree').value) || (['MELEE','TOUCHE'].includes(s.phase) ? 75 : 20);
    fin = duree * 10;
    const variante = ui('variante');
    for (const opt of variante.options) {
      opt.disabled = (opt.value === 'retard' && ['MELEE','TOUCHE'].includes(s.phase))
        || (opt.value === 'pression' && ['MELEE','TOUCHE'].includes(s.phase));
    }
    if (variante.selectedOptions[0].disabled) variante.value = 'base';
    if (!ui('seed').value || !ui('seed').checkValidity()) ui('seed').value = 1;
    const cle = ui('demi').value;
    const style = cle ? {cle,zones:window.sortiesRuck} : null;
    session = RugbyRejeu.lancer(s, Number(ui('seed').value), variante.value,style);
    reference = !style && variante.value === 'base' ? null : RugbyRejeu.lancer(s, Number(ui('seed').value));
    ui('profil').textContent = style ? 'A9 · ' + profils[cle].nom : variante.selectedOptions[0].text;
    images = [image()];
    ui('a').textContent = 'A · ' + s.equipes[0] + ' →';
    ui('b').textContent = 'B · ' + s.equipes[1];
    ui('source').textContent = s.date + ' · période ' + s.periode + ' · ' + chrono(s.t)
      + ' · coordonnées source (' + s.x + ', ' + s.y + ') · réf. ' + s.id;
    ui('fait').textContent = (nom ? nom + ' · ' : '') + s.observation + (s.porteur ? (s.phase === 'RUCK' ? ' · dernier porteur n° ' : ' · n° ') + s.porteur : '');
    liste('suite',s.suite.map(([t,c,a]) => '+' + t + ' s · ' + c + ' · ' + a));
    afficher();
  }

  function choisir(i) {
    index = i;
    const debut = Math.floor(i/100)*100;
    const options = selection.slice(debut,debut+100).map((s,j) =>
      new Option((debut+j+1) + '. ' + depart(s).equipes.join(' / ') + ' · ' + chrono(depart(s).t), debut+j));
    ui('cas').replaceChildren(...options);
    ui('cas').value = i;
    ui('nombre').textContent = (i+1) + ' / ' + selection.length;
    ui('page').max = Math.ceil(selection.length/100);
    ui('page').value = 1 + debut/100;
    ui('pagination').hidden = selection.length <= 100;
    repartir();
  }

  function catalogueActif() {
    if (ui('depart').value === 'joueurs') return window.exemplesJoueurs;
    return ui('depart').value === 'toutes' ? corpus : duos;
  }

  function depart(s) {
    return ui('depart').value === 'avant' ? s.avant : s;
  }

  function filtrer(courante) {
    const source = catalogueActif();
    const type = ui('type').value;
    selection = source.filter(s => !type || depart(s).observation === type);
    choisir(Math.max(0, selection.findIndex(s => s.id === courante?.id)));
  }

  function changerDepart(courante) {
    const source = catalogueActif();
    const types = [...new Set(source.map(s => depart(s).observation))].sort((a,b) => a.localeCompare(b,'fr'));
    ui('type').replaceChildren(new Option('Toutes les situations',''), ...types.map(t => new Option(t,t)));
    ui('type').value = '';
    filtrer(courante);
  }

  function charger(scenes, couples = scenes.filter(s => s.avant)) {
    corpus = scenes;
    duos = couples;
    exemples = new Map();
    const vus = new Set();
    function ajouter(scene,mode,s) {
      if (!s.acteur || vus.has(s.id)) return;
      vus.add(s.id);
      if (!exemples.has(s.acteur)) exemples.set(s.acteur,[]);
      exemples.get(s.acteur).push({scene,mode,s});
    }
    for (const scene of duos) {
      ajouter(scene,'avant',scene.avant);
      ajouter(scene,'apres',scene);
    }
    for (const scene of corpus) ajouter(scene,'toutes',scene);
    ui('parJoueur').disabled = corpus !== window.scenesReelles;
    if (!ui('parJoueur').disabled) {
      for (const scene of window.exemplesJoueurs) ajouter(scene,'joueurs',scene);
    }
    afficherProfil(ui('fiche').value || fiches[0]);
    ui('depart').value = 'toutes';
    ui('duos').hidden = !duos.length;
    changerDepart();
  }
  ui('joueur').onchange = afficher;
  ui('type').onchange = () => filtrer();
  ui('depart').onchange = () => changerDepart(selection[index]);
  ui('cas').onchange = e => choisir(Number(e.target.value));
  ui('page').onchange = e => choisir(e.target.value && e.target.checkValidity() ? (e.target.value-1)*100 : 0);
  ui('next').onclick = () => choisir((index+1)%selection.length);
  ui('duree').onchange = ui('seed').onchange = ui('reset').onclick = repartir;
  ui('variante').onchange = () => { ui('demi').value = ''; repartir(); };
  ui('demi').onchange = () => { ui('variante').value = 'base'; ui('joueur').value = 'A9'; repartir(); };
  ui('pas').onclick = () => { pause(); avancer(); };
  ui('curseur').oninput = e => { curseur = Number(e.target.value); pause(); afficher(); };
  ui('play').onclick = () => {
    if (timer) return pause();
    if (curseur === fin) repartir();
    ui('play').textContent = 'Pause';
    timer = setInterval(avancer,100);
  };
  ui('importer').onchange = async e => {
    const fichier = e.target.files[0];
    if (!fichier) return;
    pause();
    try {
      if (fichier.size > 40000000) throw Error();
      const scenes = (await fichier.text()).trim().split(/\r?\n/).map(l => JSON.parse(l));
      for (const scene of scenes) {
        const a = scene.avant;
        if (a !== undefined && (!a || scene.phase !== 'TOUCHE' || a.phase !== 'PORTE' ||
            a.avant !== undefined || a.id.split('-')[0] !== scene.id.split('-')[0] ||
            a.periode !== scene.periode || a.t > scene.t || scene.t - a.t > 90 ||
            a.equipes[0] !== scene.equipes[1] || a.equipes[1] !== scene.equipes[0])) throw Error();
        if (scene.contexte !== undefined && typeof scene.contexte !== 'string') throw Error();
        verifier(scene);
        if (a) verifier(a);
      }
      function verifier(s) {
        if (s.acteur !== undefined && (typeof s.acteur !== 'string' || !/^\d+-\d+$/.test(s.acteur))) throw Error();
        if (!['RUCK','MELEE','TOUCHE','MAUL','PORTE'].includes(s.phase) ||
            !Number.isInteger(s.x) || s.x < 1 || s.x > 99 || !Number.isInteger(s.y) || s.y < 0 || s.y > 68 ||
            ![s.observation,s.id,s.date].every(v => typeof v === 'string') || !Number.isInteger(s.t) ||
            ![1,2].includes(s.periode) || !Array.isArray(s.equipes) || s.equipes.length !== 2 ||
            !s.equipes.every(v => typeof v === 'string') || !Array.isArray(s.suite) ||
            !s.suite.every(v => Array.isArray(v) && Number.isInteger(v[0]) && ['A','B'].includes(v[1]) && typeof v[2] === 'string') ||
            !(s.phase === 'PORTE' ? Number.isInteger(s.porteur) && s.porteur >= 1 && s.porteur <= 15 :
              s.porteur === null || (s.phase === 'RUCK' && [8,10].includes(s.porteur)))) throw Error();
      }
      charger(scenes);
      ui('message').textContent = scenes.length + ' scènes chargées.';
    } catch { ui('message').textContent = 'Catalogue invalide ou trop volumineux (40 Mo maximum).'; }
  };
  charger(window.scenesReelles, [...window.duos2017, ...window.duos2018]);
  // Lien de reproduction d'une observation du catalogue embarqué.
  const params = new URLSearchParams(location.search);
  const scene = corpus.findIndex(s => s.id === params.get('scene'));
  const paire = duos.find(s => s.avant.id === params.get('scene') || s.id === params.get('scene'));
  const exemple = window.exemplesJoueurs.find(s => s.id === params.get('scene'));
  if (scene >= 0 || paire || exemple) {
    if (demis.includes(params.get('demi'))) ui('demi').value = params.get('demi');
    if (joueurs.includes(params.get('joueur'))) ui('joueur').value = params.get('joueur');
    const graine = Number(params.get('graine'));
    if (Number.isInteger(graine) && graine > 0 && graine <= 999999) ui('seed').value = graine;
    if (paire) {
      ui('depart').value = paire.avant.id === params.get('scene') ? 'avant' : 'apres';
      changerDepart(paire);
    } else if (scene >= 0) choisir(scene);
    else {
      ui('depart').value = 'joueurs';
      changerDepart(exemple);
    }
  }
  if (ui('copierR').disabled) prevoir(); else reprendreRuck();
  if (Object.hasOwn(profils,params.get('fiche'))) afficherProfil(params.get('fiche'));
})();
