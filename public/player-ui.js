/* Fixed player HUD. Existing controls are moved, never cloned, so game handlers remain authoritative. */
(function(){
  if(window.gardenMaster)return;
  const $=s=>document.querySelector(s),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  document.body.classList.add('player-mode');$('#viewmode').value='2d';
  const header=$('header'),side=$('.toolbox'),actions=el('div',undefined,'player-actions');
  const arsenal=el('button','Abwehr ausblenden','hud-button'),settings=el('button','Einstellungen','hud-button');
  arsenal.id='arsenal-toggle';arsenal.setAttribute('aria-controls','player-arsenal');arsenal.setAttribute('aria-expanded','true');side.id='player-arsenal';side.setAttribute('aria-label','Abwehr und Gartenpflege');settings.id='settings-open';settings.setAttribute('aria-haspopup','dialog');actions.append(arsenal,settings);header.append(actions);
  function collapse(value){document.body.classList.toggle('arsenal-collapsed',value);arsenal.setAttribute('aria-expanded',String(!value));arsenal.textContent=value?'Abwehr einblenden':'Abwehr ausblenden';}
  arsenal.onclick=()=>collapse(arsenal.getAttribute('aria-expanded')==='true');
  if(window.matchMedia?.('(max-width: 760px)').matches)collapse(true);
  const scroll=el('div',undefined,'weapon-scroll');scroll.id='weapon-scroll';scroll.setAttribute('aria-label','Waffenliste');scroll.tabIndex=0;
  const inspector=el('details',undefined,'weapon-details');inspector.append(el('summary','Auswahl & Wirkung'),$('#selection'));
  scroll.append($('#buildtools'),$('#caretools'),inspector);
  const finance=el('details',undefined,'hud-disclosure'),services=el('details',undefined,'hud-disclosure');finance.open=true;finance.append(el('summary','Einsatz & Kasse'),$('.finance'));services.append(el('summary','Soforthilfe & Nachschub'),$('.services'));
  const tabs=$('.tabs'),check=$('#defense-check');side.append(finance,services,check,tabs,scroll);
  // Only one auxiliary section opens at a time; the weapon list keeps the remaining height.
  services.addEventListener('toggle',()=>{if(services.open)finance.open=false;});finance.addEventListener('toggle',()=>{if(finance.open)services.open=false;});
  const viewSwitch=el('div',undefined,'quick-view');viewSwitch.setAttribute('role','group');viewSwitch.setAttribute('aria-label','Spielfeldansicht');
  const viewButtons=['3d','2d'].map(value=>{const b=el('button',value==='3d'?'3D':'2D');b.setAttribute('aria-pressed',String(value===$('#viewmode').value));b.onclick=()=>{const select=$('#viewmode');if(select.disabled)return;select.value=value;select.onchange?.({target:select});refreshView();};viewSwitch.append(b);return b;});
  function refreshView(){const select=$('#viewmode');viewButtons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(select.value===(i===0?'3d':'2d')));b.disabled=select.disabled;});}
  $('.world-toolbar').querySelector('div').append(viewSwitch);
  const dialog=el('dialog',undefined,'settings-dialog');dialog.id='settings-dialog';dialog.setAttribute('aria-labelledby','settings-title');
  const top=el('div',undefined,'settings-heading'),title=el('h2','Gartenkommando'),close=el('button','Schließen','dialog-close');title.id='settings-title';close.id='settings-close';close.autofocus=true;top.append(title,close);
  const note=el('p','Die gemeinsame Runde läuft weiter, während dieses Fenster geöffnet ist.','settings-note'),nav=el('nav',undefined,'settings-tabs');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Einstellungen und Informationen');
  const panels=el('div',undefined,'settings-pages'),entries=[];
  function page(id,label){const button=el('button',label),pane=el('section',undefined,'settings-page');button.id='settings-tab-'+id;button.setAttribute('role','tab');button.setAttribute('aria-controls','settings-page-'+id);pane.id='settings-page-'+id;pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',button.id);pane.tabIndex=0;button.onclick=()=>show(id);entries.push({id,button,pane});nav.append(button);panels.append(pane);return pane;}
  function show(id){entries.forEach(e=>{const active=e.id===id;e.pane.hidden=!active;e.button.setAttribute('aria-selected',String(active));e.button.tabIndex=active?0:-1;});}
  nav.addEventListener('keydown',event=>{const index=entries.findIndex(e=>e.button===document.activeElement);if(index<0)return;let next;if(event.key==='ArrowRight')next=(index+1)%entries.length;else if(event.key==='ArrowLeft')next=(index+entries.length-1)%entries.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=entries.length-1;else return;event.preventDefault();show(entries[next].id);entries[next].button.focus();});
  const audio=page('audio','Ton'),graphics=page('graphics','Bild'),team=page('team','Team'),beds=page('beds','Beete'),rules=page('rules','Spielhilfe');
  audio.append(el('h3','Musik & Geräusche'));const toggleAudio=el('button','Ton ein / aus');toggleAudio.onclick=()=>$('#audio').click();audio.append(toggleAudio,$('.audio-controls label'),el('p','Lobby-Marsch, Kampfmusik und Geräusche folgen derselben Lautstärke. Am TV empfiehlt sich Ton nur auf einem Gerät.'));
  graphics.append(el('h3','Darstellung'));for(const [id,label] of [['viewmode','Ansicht'],['quality','Grafikqualität']]){const row=el('label',label,'setting-row');row.append($('#'+id));graphics.append(row);}graphics.append($('.map-controls label'),el('p','Die Kamera lässt sich direkt am Spielfeld drehen und vergrößern. WebGL benötigt einen aktuellen Browser.'));
  const teamTitle=el('h3','Familienaufstellung ');teamTitle.append($('#count'));team.append(teamTitle,$('#players'));
  let rosterPage=0,lastState=null,lastMe=null;const pager=el('div',undefined,'settings-pager'),prev=el('button','Zurück'),pageLabel=el('span'),next=el('button','Weiter');pager.append(prev,pageLabel,next);team.append(pager);
  function updateRoster(){if(!lastState)return;const perPage=window.innerHeight<480?1:window.innerHeight<650?3:4,rows=[...$('#players').children],pages=Math.max(1,Math.ceil(rows.length/perPage));rosterPage=Math.max(0,Math.min(pages-1,rosterPage));rows.forEach((row,i)=>row.hidden=Math.floor(i/perPage)!==rosterPage);pageLabel.textContent=(rosterPage+1)+' / '+pages;pager.hidden=pages<=1;prev.disabled=rosterPage===0;next.disabled=rosterPage===pages-1;const visible=new Set(lastState.players.slice(rosterPage*perPage,(rosterPage+1)*perPage).map(p=>p.id)),others=lastState.players.filter(p=>p.id!==lastMe?.id);[...$('#help').children].forEach((button,i)=>button.hidden=!visible.has(others[i]?.id));}
  prev.onclick=()=>{rosterPage--;updateRoster();};next.onclick=()=>{rosterPage++;updateRoster();};
  const help=el('details',undefined,'team-help');help.append(el('summary','Nachbarschaftshilfe'),$('#help'));team.append(help,$('#leave'));
  beds.append(el('h3','Zuständigkeiten & Spielregeln'),$('#assignments'),$('#factorform'));beds.append(el('p','Die Beet-Zuteilung und den Umtauschfaktor legt der Gastgeber vor dem Rundenstart fest. Gemeinschaftsrasen bleibt für alle frei.'));
  const tips=[...document.querySelectorAll('.instructions li')],ruleText=el('article',undefined,'rule-card'),rulePager=el('div',undefined,'settings-pager'),backRule=el('button','Zurück'),ruleCount=el('span'),nextRule=el('button','Weiter');let ruleIndex=0;
  function renderRule(){ruleText.replaceChildren();if(tips[ruleIndex])ruleText.append(tips[ruleIndex].cloneNode(true));ruleCount.textContent=(ruleIndex+1)+' / '+tips.length;backRule.disabled=ruleIndex===0;nextRule.disabled=ruleIndex>=tips.length-1;}
  backRule.onclick=()=>{ruleIndex--;renderRule();};nextRule.onclick=()=>{ruleIndex++;renderRule();};rulePager.append(backRule,ruleCount,nextRule);rules.append(el('h3','So verteidigt ihr den Garten'),ruleText,rulePager);renderRule();
  dialog.append(top,note,nav,panels);document.body.append(dialog);show('audio');
  settings.onclick=()=>{if(!dialog.open)dialog.showModal();};close.onclick=()=>dialog.close();dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
  // Native dialog supplies focus containment, Escape and focus restoration.
  window.addEventListener('resize',updateRoster);
  window.gardenPlayerUI={hideArsenal(){if(window.matchMedia?.('(max-width: 760px)').matches)collapse(true);},update(s,me){lastState=s;lastMe=me;refreshView();document.body.classList.toggle('has-player',!!me);updateRoster();const info=$('#selection b');inspector.querySelector('summary').textContent=info?.textContent||'Auswahl & Wirkung';}};
})();
