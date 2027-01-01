'use strict';
// Les variables sont calculées au point de ruck, avant le geste observé.
(function(root) {
  function predire(modele,{x,y,t,periode,club,cle}) {
    if (![x,y,t].every(Number.isFinite) || x<0 || x>100 || y<0 || y>68 || t<0 ||
        ![1,2].includes(periode)) throw new RangeError('Contexte invalide');
    const bord = Math.min(y,68-y)/34;
    const zone = x<=22 ? 0 : x<=50 ? 1 : x<78 ? 2 : 3;
    const vars = {x:x/50,bord,bord2:bord*bord,temps:t/4800,seconde:Number(periode===2),
      ['zone'+zone]:1,['club:'+club]:1,['neuf:'+cle]:1};
    for (const k of [5,15,22,30,40,50,65,78,90,95]) vars['pli'+k] = Math.max(0,x-k)/10;
    const logits = [...modele.constante];
    for (const [k,v] of Object.entries(vars)) {
      const poids = modele.poids[k];
      if (poids) poids.forEach((beta,i)=>{logits[i]+=beta*v;});
    }
    const max = Math.max(...logits);
    const exp = logits.map(v=>Math.exp(v-max));
    const somme = exp.reduce((a,b)=>a+b,0);
    return exp.map(v=>v/somme);
  }
  root.predireRuck = predire;
})(globalThis);
