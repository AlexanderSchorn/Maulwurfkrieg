/* Public read-only broadcast view. No player token, join or command requests. */
(function(){
  if(location.pathname!=='/master'&&!new URLSearchParams(location.search).has('master'))return;
  document.body.classList.add('master-mode');document.body.classList.add('master-compact');document.querySelector('#viewmode').value='3d';document.title='FREYSE · Gartenfront LIVE';
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=(window.gardenCurrency||String)(text);if(cls)n.className=cls;return n;};
  const panel=(name)=>{const n=el('section',undefined,'tv-panel');n.append(el('h2',name));return n;};
  const side=el('aside',undefined,'tv-side'),combat=panel('FEINDLAGE'),crate=panel('KEIN BIER DEN WÜHLERN'),areas=panel('GARTENREVIERE');
  const counts=el('div',undefined,'tv-counts');combat.append(counts);const wavebar=el('div',undefined,'tv-wavebar'),wavefill=el('i');wavebar.append(wavefill);combat.append(wavebar);const incoming=el('p');combat.append(incoming);
  const bottles=el('div',undefined,'tv-crate');crate.append(bottles);const slots=[];for(let i=0;i<20;i++){const n=el('span',undefined,'tv-bottle');slots.push(n);bottles.append(n);}const crateNote=el('p');crate.append(crateNote);
  const zones=el('div');areas.append(zones);side.append(combat,crate,areas);document.querySelector('.game-body').append(side);
  const roster=el('section',undefined,'tv-roster');document.querySelector('.game-shell').append(roster);
  const ticker=el('section',undefined,'tv-ticker'),headline=el('strong','Warte auf Lagebericht …'),history=el('div');ticker.append(headline,history);document.querySelector('main').append(ticker);
  const controls=el('div',undefined,'tv-controls'),full=el('button','Vollbild'),hud=el('button','Alle Statistiken');hud.setAttribute('aria-pressed','true');
  controls.append(full,hud);document.querySelector('header').append(controls);
  full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(e){headline.textContent='Vollbild ist hier nicht verfügbar. Im Browser den Vollbildmodus wählen.';}};
  document.addEventListener('fullscreenchange',()=>full.textContent=document.fullscreenElement?'Vollbild verlassen':'Vollbild');
  hud.onclick=()=>{const compact=document.body.classList.toggle('master-compact');hud.textContent=compact?'Alle Statistiken':'Kompakte Anzeige';hud.setAttribute('aria-pressed',String(compact));};
  const stale=el('div','VERBINDUNG UNTERBROCHEN · Letzter Stand wird angezeigt','tv-stale');stale.hidden=true;stale.setAttribute('role','alert');document.body.append(stale);
  const phases={lobby:'FAMILIE SAMMELN',break:'BAUPHASE',wave:'ANGRIFF LÄUFT',won:'GARTEN GERETTET',lost:'GARTEN ÜBERRANNT'};
  let lastLog='',lastClock=0,lastPhase='',lastReceipt=0,waveKey='',waveTotal=0;const logs=[];
  window.gardenMaster={
    offline(){stale.hidden=false;document.querySelector('#connection').textContent='OFFLINE · Letzter Spielstand';},
    update(s){
      lastReceipt=Date.now();stale.hidden=true;
      if(s.clock<lastClock||(s.phase==='lobby'&&lastPhase!=='lobby')){logs.length=0;lastLog='';waveKey='';}
      lastClock=s.clock;lastPhase=s.phase;
      document.body.dataset.phase=s.phase;document.querySelector('.edition').textContent='GARTENFRONT LIVE · '+phases[s.phase];
      const alive=s.enemies.filter(e=>e.hp>0),under=alive.filter(e=>e.layer==='underground').length,party=alive.filter(e=>e.kind==='party').length;
      counts.replaceChildren();for(const [v,label] of [[under,'unter der Erde'],[alive.length-under,'an der Oberfläche'],[s.remaining,'im Anmarsch'],[party,'Rückkehrer aktiv']]){const n=el('div');n.append(el('strong',v),el('span',label));counts.append(n);}
      const key=s.wave+':'+s.finale;if(key!==waveKey){waveKey=key;waveTotal=0;}waveTotal=Math.max(waveTotal,s.remaining+alive.length);
      const progress=s.phase==='wave'&&waveTotal?Math.round((1-(s.remaining+alive.length)/waveTotal)*100):s.phase==='break'&&s.wave>0||s.phase==='won'?100:0;
      wavefill.style.width=progress+'%';wavebar.setAttribute('aria-label','Welle zu '+progress+' Prozent abgewehrt');
      const next=Math.min(...s.warnings.map(w=>w.in_seconds));incoming.textContent=s.phase==='wave'?(Number.isFinite(next)?'Nächster Eintritt in '+Math.max(0,Math.ceil(next))+' s':'Noch '+alive.length+' Gegner im Garten'):s.phase==='lobby'?'Am eigenen Gerät beitreten · mindestens 2 Spieler':s.phase==='break'?'Nächste Welle startet durch den Gastgeber':phases[s.phase];
      slots.forEach((n,i)=>{n.classList.toggle('empty',i>=s.bottles);n.setAttribute('aria-label',i<s.bottles?'Flasche vorhanden':'Flasche fehlt');});
      bottles.setAttribute('aria-label',s.bottles+' von 20 Flaschen vorhanden');crateNote.textContent=(20-s.bottles)+' Plätze leer · '+s.pending+' Rückkehrer nächste Welle';
      zones.replaceChildren();for(const b of [...s.biomes,{id:'lawn',name:'Gemeinschaftsrasen'}]){
        const hs=s.hills.filter(h=>{const area=s.biomes.find(a=>h.x>=a.x&&h.x<a.x+a.w&&h.y>=a.y&&h.y<a.y+a.h);return b.id===(area?.id||'lawn');});
        const row=el('div',undefined,'tv-zone'),owner=s.players.find(p=>p.id===s.assignments[b.id]);row.append(el('b',b.name),el('span',owner?.name||'Alle gemeinsam'),el('strong',hs.length+' Hügel · −'+hs.reduce((n,h)=>n+h.damage,0)+' GP'));zones.append(row);
      }
      roster.replaceChildren();if(!s.players.length)roster.append(el('p','Der Garten wartet auf seine Verteidiger. Spieler öffnen die normale Spieladresse.'));
      s.players.forEach(p=>{const card=el('div',undefined,'tv-player');card.append(el('strong',p.name),el('small',p.role+(p.id===s.host?' · Gastgeber':'')),el('p',p.kills+' abgewehrt · '+p.built+' gebaut'),el('p',p.repaired+' repariert · '+p.assists+' geholfen'),el('small',p.invested+' Marken eingesetzt · '+p.marks+' übrig'));roster.append(card);});
      const message=(window.gardenCurrency||String)(s.log);if(message!==lastLog){lastLog=message;logs.unshift(message);logs.length=Math.min(3,logs.length);headline.textContent=logs[0];history.replaceChildren(...logs.slice(1).map(text=>el('span',text)));}
      document.querySelector('#connection').textContent='LIVE · '+s.players.length+' / 8 Spieler';
    }
  };
  setInterval(()=>{if(lastReceipt&&Date.now()-lastReceipt>3000)window.gardenMaster.offline();},1000);
  // Disable map input entirely, including hover previews. The broadcast never issues commands.
  document.querySelector('#garden').setAttribute('aria-label','Live-Spielfeld für den Fernseher. Bedienung an den Spielergeräten.');
})();
