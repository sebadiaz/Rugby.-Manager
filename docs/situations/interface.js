'use strict';
(() => {
  const ui = id => document.getElementById(id);
  const ctx = ui('terrain').getContext('2d');
  const chrono = t => Math.floor(t/60) + '′' + String(t%60).padStart(2,'0');
  let corpus, selection, index, session, images, curseur, timer;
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
    for (const j of [...etat.equipeB,...etat.equipeA]) {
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
    ui('play').textContent = curseur === 200 ? 'Rejouer' : 'Jouer';
  }

  function afficher() {
    const {etat, nb} = images[curseur];
    peindre(etat);
    ui('temps').textContent = (curseur/10).toFixed(1) + ' s · ' + etat.phase.replaceAll('_',' ');
    ui('curseur').max = images.length-1;
    ui('curseur').value = curseur;
    ui('pas').disabled = curseur === 200;
    liste('journal',session.journal.slice(0,nb).map(e => '+' + e.t + ' s · ' + e.msg));
    if (curseur === 200) pause();
  }

  function avancer() {
    if (curseur >= 200) return;
    if (++curseur === images.length) {
      session.m.tick(0.1);
      images.push({etat:session.m.getState(), nb:session.journal.length});
    }
    afficher();
  }

  function repartir() {
    curseur = 0;
    pause();
    const s = selection[index];
    const variante = ui('variante');
    for (const opt of variante.options) {
      opt.disabled = (opt.value === 'retard' && ['MELEE','TOUCHE'].includes(s.phase))
        || (opt.value === 'pression' && ['MELEE','TOUCHE'].includes(s.phase));
    }
    if (variante.selectedOptions[0].disabled) variante.value = 'base';
    if (!ui('seed').value || !ui('seed').checkValidity()) ui('seed').value = 1;
    session = RugbyRejeu.lancer(s, Number(ui('seed').value), variante.value);
    images = [{etat:session.m.getState(),nb:0}];
    ui('a').textContent = 'A · ' + s.equipes[0] + ' →';
    ui('b').textContent = 'B · ' + s.equipes[1];
    ui('source').textContent = s.date + ' · période ' + s.periode + ' · ' + chrono(s.t)
      + ' · coordonnées source (' + s.x + ', ' + s.y + ') · réf. ' + s.id;
    ui('fait').textContent = s.observation + (s.porteur ? ' · n° ' + s.porteur : '');
    liste('suite',s.suite.map(([t,c,a]) => '+' + t + ' s · ' + c + ' · ' + a));
    afficher();
  }

  function choisir(i) {
    index = i;
    const debut = Math.floor(i/100)*100;
    const options = selection.slice(debut,debut+100).map((s,j) =>
      new Option((debut+j+1) + '. ' + s.equipes.join(' / ') + ' · ' + chrono(s.t), debut+j));
    ui('cas').replaceChildren(...options);
    ui('cas').value = i;
    ui('nombre').textContent = (i+1) + ' / ' + selection.length;
    ui('page').max = Math.ceil(selection.length/100);
    ui('page').value = 1 + debut/100;
    ui('pagination').hidden = selection.length <= 100;
    repartir();
  }

  function filtrer() {
    selection = corpus.filter(s => !ui('type').value || s.observation === ui('type').value);
    choisir(0);
  }

  function charger(scenes) {
    corpus = scenes;
    const types = [...new Set(corpus.map(s => s.observation))].sort((a,b) => a.localeCompare(b,'fr'));
    ui('type').replaceChildren(new Option('Toutes les situations',''), ...types.map(t => new Option(t,t)));
    filtrer();
  }
  ui('type').onchange = filtrer;
  ui('cas').onchange = e => choisir(Number(e.target.value));
  ui('page').onchange = e => choisir(e.target.value && e.target.checkValidity() ? (e.target.value-1)*100 : 0);
  ui('next').onclick = () => choisir((index+1)%selection.length);
  ui('seed').onchange = ui('variante').onchange = ui('reset').onclick = repartir;
  ui('pas').onclick = () => { pause(); avancer(); };
  ui('curseur').oninput = e => { curseur = Number(e.target.value); pause(); afficher(); };
  ui('play').onclick = () => {
    if (timer) return pause();
    if (curseur === 200) repartir();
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
      for (const s of scenes) {
        if (!['RUCK','MELEE','TOUCHE','MAUL','PORTE'].includes(s.phase) ||
            !Number.isInteger(s.x) || s.x < 1 || s.x > 99 || !Number.isInteger(s.y) || s.y < 0 || s.y > 68 ||
            ![s.observation,s.id,s.date].every(v => typeof v === 'string') || !Number.isInteger(s.t) ||
            ![1,2].includes(s.periode) || !Array.isArray(s.equipes) || s.equipes.length !== 2 ||
            !s.equipes.every(v => typeof v === 'string') || !Array.isArray(s.suite) ||
            !s.suite.every(v => Array.isArray(v) && Number.isInteger(v[0]) && ['A','B'].includes(v[1]) && typeof v[2] === 'string') ||
            !(s.phase === 'PORTE' ? Number.isInteger(s.porteur) && s.porteur >= 1 && s.porteur <= 15 : s.porteur === null)) throw Error();
      }
      charger(scenes);
      ui('message').textContent = scenes.length + ' scènes chargées.';
    } catch { ui('message').textContent = 'Catalogue invalide ou trop volumineux (40 Mo maximum).'; }
  };
  charger(window.scenesReelles);
})();
