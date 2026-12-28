/* One device-local calibration control, shared by player settings and TV. */
(function(){
  const audio=window.gardenAudio;if(!audio)return;
  const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
  const controls=el('section');controls.className='audio-sync-controls';const label=el('label','Geräte-Korrektur (ms)'),input=el('input');input.id='audio-sync-delay';input.type='number';input.min='-500';input.max='500';input.step='10';input.value='0';label.append(input);
  const status=el('p','Serverzeit wird beim Einschalten des Tons abgeglichen.'),button=el('button','Neu synchronisieren');status.id='audio-sync-status';status.setAttribute('role','status');
  controls.append(label,status,button,el('small','+ verzögert dieses Gerät, − spielt früher. Alle Geräte müssen dieselbe Spieladresse nutzen.'));
  try{const saved=Number(localStorage.getItem('freyse-audio-delay')||0);if(Number.isFinite(saved)){input.value=String(Math.max(-500,Math.min(500,saved)));audio.setSyncDelay(Number(input.value));}}catch(error){}
  input.onchange=()=>{audio.setSyncDelay(input.value);input.value=String(audio.syncDelay);try{localStorage.setItem('freyse-audio-delay',input.value);}catch(error){}};
  button.onclick=async()=>{button.disabled=true;try{await audio.resync();}finally{button.disabled=false;refresh();}};
  const player=document.querySelector('#settings-page-audio');
  if(player){player.append(controls);const note=player.querySelector('p');if(note)note.textContent='Gemeinsame Serverzeit hält Musik und Effekte im Takt. TV- und Bluetooth-Latenz können eine Korrektur erfordern.';}
  else{const panel=el('details');panel.className='tv-audio-sync';panel.append(el('summary','Audio-Sync'),controls);document.querySelector('header').append(panel);}
  function refresh(){
    const clock=audio.clock;
    if(!audio.enabled){status.textContent='Ton ausgeschaltet · Synchronisation startet nach Klick.';return;}
    if(audio.ctx&&audio.ctx.state!=='running'){status.textContent='Audio vom Browser pausiert · Ton erneut einschalten.';return;}
    if(!clock||clock.now()===null){status.textContent='Kein Zeitabgleich · lokale Wiedergabe. Server aktualisieren / Verbindung prüfen.';return;}
    const age=clock.localNow()-clock.lastSample;
    const names={lobby:'Lobby',building:'Bauen','battle-low':'Kampf · leicht','battle-medium':'Kampf · bedrohlich','battle-high':'Kampf · Boss / Rückkehrer'};const cue=names[audio.state?.audio_track]||'';
    status.textContent=age>20000?'Zeitabgleich veraltet · Wiedergabe läuft auf letzter Zeitbasis weiter.':'Serverzeit abgeglichen · '+cue+' · Netz '+Math.round(clock.rtt)+' ms · Korrektur '+audio.syncDelay+' ms';
  }
  setInterval(refresh,1000);refresh();
  if(typeof document.addEventListener==='function')document.addEventListener('visibilitychange',async()=>{if(!document.hidden&&audio.enabled){try{if(audio.ctx?.state==='suspended')await audio.ctx.resume();await audio.resync();}catch(error){refresh();}}});
})();
