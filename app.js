(function () {
  var STORAGE_KEY = 'slip_darts_v29_state';

  // Fullscreen works on HTTPS (including GitHub Pages); Safari's prefixed API is supported too.
  function syncFullscreenButton() {
    var button = document.getElementById('fullscreenToggle');
    var icon = document.getElementById('fullscreenToggleIcon');
    if (!button || !icon) { return; }
    var active = !!(document.fullscreenElement || document.webkitFullscreenElement);
    var label = active ? 'Quitter le plein écran' : 'Passer en plein écran';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    icon.textContent = active ? '⤢' : '⛶';
  }

  function toggleFullscreen() {
    var active = document.fullscreenElement || document.webkitFullscreenElement;
    var operation;
    if (active) {
      operation = document.exitFullscreen || document.webkitExitFullscreen;
      if (operation) {
        var exitResult = operation.call(document);
        if (exitResult && typeof exitResult.catch === 'function') { exitResult.catch(function () {}); }
      }
    } else {
      var root = document.documentElement;
      operation = root.requestFullscreen || root.webkitRequestFullscreen;
      if (operation) {
        var enterResult = operation.call(root);
        if (enterResult && typeof enterResult.catch === 'function') { enterResult.catch(function () {}); }
      }
    }
    syncFullscreenButton();
  }

  var fullscreenButton = document.getElementById('fullscreenToggle');
  if (fullscreenButton) { fullscreenButton.addEventListener('click', toggleFullscreen); }
  document.addEventListener('fullscreenchange', syncFullscreenButton);
  document.addEventListener('webkitfullscreenchange', syncFullscreenButton);
  syncFullscreenButton();

  var AMBIANCES = {
    scene: { id:'scene', label:'Scène', vars:{
      '--bg':'#170d27','--page-bg':'radial-gradient(ellipse at 50% 0%, #612052 0%, #261136 38%, #100d1d 100%)','--surface':'#24152f','--surface-2':'#35203f','--text':'#fffaff','--muted':'#c4a9cf','--accent':'#f342a7','--accent-2':'#ffd45c','--border':'rgba(245,112,207,.32)','--radius':'16px','--font':'"Arial Narrow", "Trebuchet MS", sans-serif','--card-padding':'14px','--active-glow':'0 0 0 2px #ffd45c, 0 0 22px rgba(243,66,167,.42)','--score-size':'60px'
    }},
    arena: { id:'arena', label:'Arena', vars:{
      '--bg':'#090a0d','--page-bg':'radial-gradient(ellipse at 50% 0%, #292329 0%, #111114 42%, #07080a 100%)','--surface':'#17171b','--surface-2':'#242328','--text':'#faf9f7','--muted':'#a4a0a1','--accent':'#f22b3d','--accent-2':'#ffffff','--border':'rgba(255,255,255,.15)','--radius':'5px','--font':'Impact, "Arial Narrow", sans-serif','--card-padding':'13px','--active-glow':'0 0 0 2px #f22b3d, 0 0 18px rgba(242,43,61,.38)','--score-size':'60px'
    }},
    pub: { id:'pub', label:'Pub', vars:{
      '--bg':'#20160f','--page-bg':'radial-gradient(ellipse at top, #503420 0%, #2a1c13 48%, #17110d 100%)','--surface':'#2c2118','--surface-2':'#3a2b1d','--text':'#f6ead4','--muted':'#c0aa88','--accent':'#83aa69','--accent-2':'#e5bd72','--border':'rgba(229,189,114,.34)','--radius':'8px','--font':'Georgia, "Palatino Linotype", serif','--card-padding':'12px','--active-glow':'0 0 0 2px #e5bd72','--score-size':'60px'
    }},
    perso: { id:'perso', label:'Perso', vars:{
      '--bg':'#182322','--page-bg':'linear-gradient(145deg, #1e302d, #111918 68%)','--surface':'#23312e','--surface-2':'#30423d','--text':'#f4f7ef','--muted':'#b1c0b4','--accent':'#70d6a6','--accent-2':'#f0c86d','--border':'rgba(255,255,255,.17)','--radius':'14px','--font':'"Trebuchet MS", sans-serif','--card-padding':'14px','--active-glow':'0 0 0 2px #70d6a6','--score-size':'60px'
    }}
  };

  function createDefaultStore() {
    return {
      brand: {
        onboardingDone: false,
        title: 'S.L.I.P.',
        subtitle: 'Pommiers-Moulons',
        logoDataUrl: ''
      },
      ambiance: 'scene',
      customColors: {
        bg: '',
        accent: ''
      },
      tv: {
        followPhoneTheme: true,
        tvTheme: 'scene',
        layout: 'grid',
        showLogo: true,
        showRules: true,
        showLastTurn: true,
        showClock: true
      },
      voice: {
        enabled: true,
        voiceURI: ''
      },
      sound: { enabled: true },
      killerOpts: {
        autokill: false
      },
      startConfig: {
        gameGroup: 'X01',
        subMode: '501',
        checkout: 'Straight',
        doubleIn: false,
        playMode: 'friends',
        sets: 1,
        legs: 1,
        randomOrder: false,
        selectedPlayers: []
      },
      roster: [
        { id: 'p_demo_1', name: 'Joueur 1', elo: 1000 },
        { id: 'p_demo_2', name: 'Joueur 2', elo: 1000 }
      ],
      stats: {},
      history: [],
      evening: { id: 'evening_' + Date.now(), startedAt: new Date().toISOString(), scores: {}, results: [], lastResult: null },
      championship: null,
      activeMatch: null
    };
  }

  var multiplier = 1;
  var audioContext = null;
  function playSfx(kind) {
    if (!store.sound || !store.sound.enabled) { return; }
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { return; }
      audioContext = audioContext || new Ctx();
      if (audioContext.state === 'suspended') { audioContext.resume(); }
      var now = audioContext.currentTime;
      function tone(freq, duration, type, volume, delay) {
        var osc = audioContext.createOscillator(), gain = audioContext.createGain();
        osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(volume, now + delay + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
        osc.connect(gain); gain.connect(audioContext.destination);
        osc.start(now + delay); osc.stop(now + delay + duration + 0.02);
      }
      if (kind === 'hit') { tone(175, .075, 'triangle', .11, 0); tone(780, .025, 'square', .035, 0); }
      else if (kind === 'bust') { tone(105, .24, 'sawtooth', .12, 0); }
      else { [523,659,784].forEach(function(f,i){tone(f,.13,'sine',.10,i*.11);}); }
    } catch (e) {}
  }
  var camStream = null;
  var isTvView = window.__tvMode === true;
  var tvCelebrationKey = '';
  var tvAmbientKey = '';
  var tvAmbientUntil = 0;

  function uniqueSelectedPlayers(players) {
    var ids = Object.create(null);
    var names = Object.create(null);
    return (Array.isArray(players) ? players : []).filter(function (player) {
      if (!player || typeof player !== 'object') { return false; }
      var id = player.id ? String(player.id) : '';
      var name = String(player.name || '').trim().toLocaleLowerCase();
      if ((id && ids[id]) || (name && names[name])) { return false; }
      if (id) { ids[id] = true; }
      if (name) { names[name] = true; }
      return true;
    });
  }

  function loadStore() {
    var def = createDefaultStore();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) { return def; }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') { return def; }
      return {
        brand: Object.assign({}, def.brand, parsed.brand || {}),
        ambiance: AMBIANCES[parsed.ambiance] ? parsed.ambiance : (parsed.ambiance === 'tv_pro' ? 'scene' : def.ambiance),
        customColors: Object.assign({}, def.customColors, parsed.customColors || {}),
        tv: Object.assign({}, def.tv, parsed.tv || {}),
        voice: Object.assign({}, def.voice, parsed.voice || {}),
        sound: Object.assign({}, def.sound, parsed.sound || {}),
        killerOpts: Object.assign({}, def.killerOpts, parsed.killerOpts || {}),
        startConfig: Object.assign({}, def.startConfig, parsed.startConfig || {}, {
          selectedPlayers: uniqueSelectedPlayers(Array.isArray(parsed.startConfig && parsed.startConfig.selectedPlayers) ? parsed.startConfig.selectedPlayers : def.startConfig.selectedPlayers)
        }),
        roster: Array.isArray(parsed.roster) ? parsed.roster.map(function (pl) { return Object.assign({ elo: 1000 }, pl); }) : def.roster,
        stats: parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {},
        history: Array.isArray(parsed.history) ? parsed.history : [],
        championship: parsed.championship && typeof parsed.championship === 'object' ? parsed.championship : null,
        tournament: parsed.tournament && typeof parsed.tournament === 'object' ? parsed.tournament : null,
        tournamentHistory: Array.isArray(parsed.tournamentHistory) ? parsed.tournamentHistory : [],
        evening: parsed.evening && typeof parsed.evening === 'object' ? parsed.evening : { id: 'evening_' + Date.now(), startedAt: new Date().toISOString(), scores: {}, results: [], lastResult: null },
        activeMatch: parsed.activeMatch ? Object.assign({}, parsed.activeMatch, {
          undoStack: Array.isArray(parsed.activeMatch.undoStack) ? parsed.activeMatch.undoStack : [],
          turnDarts: Array.isArray(parsed.activeMatch.turnDarts) ? parsed.activeMatch.turnDarts : []
        }) : null
      };
    } catch (e) {
      return def;
    }
  }

  var store = loadStore();

  // Même origine, même URL : la TV reçoit une copie complète de l’état de jeu.
  var dartsSync = null;
  try {
    if ('BroadcastChannel' in window) {
      dartsSync = new BroadcastChannel('slip-darts-sync');
      dartsSync.onmessage = function (event) {
        var message = event && event.data;
        if (!message || typeof message !== 'object') return;
        if (!isTvView && message.type === 'request-state') {
          publishGameState();
          return;
        }
        if (isTvView && message.state && typeof message.state === 'object') {
          store = message.state;
          renderTvView();
        }
      };
    }
  } catch (syncError) { dartsSync = null; }
  function publishGameState() {
    if (!isTvView && dartsSync) {
      try { dartsSync.postMessage({ type: 'game-state', version: 26, state: JSON.parse(JSON.stringify(store)) }); } catch (e) {}
    }
  }

  function eveningState() {
    if (!store.evening || typeof store.evening !== 'object') store.evening = { id: 'evening_' + Date.now(), startedAt: new Date().toISOString(), scores: {}, results: [], lastResult: null };
    store.evening.scores = store.evening.scores || {};
    store.evening.results = Array.isArray(store.evening.results) ? store.evening.results : [];
    return store.evening;
  }
  function eveningPlayerKey(player) { return String((player && player.id) || (player && player.name) || 'joueur').trim(); }
  function eveningRows() {
    var e = eveningState(), byKey = e.scores;
    return Object.keys(byKey).map(function(key) { return Object.assign({key:key}, byKey[key]); }).sort(function(a,b) { return (Number(b.points)||0)-(Number(a.points)||0) || (Number(b.wins)||0)-(Number(a.wins)||0) || String(a.name).localeCompare(String(b.name),'fr'); });
  }
  function recordEveningWin(player, points, label, detail) {
    if (!player || player.isBot) return;
    var e=eveningState(), key=eveningPlayerKey(player), row=e.scores[key] || {id:player.id||key,name:player.name||'Joueur',points:0,wins:0,bonuses:0};
    row.name=player.name||row.name; row.points=(Number(row.points)||0)+points; row.wins=(Number(row.wins)||0)+(label==='Victoire' ? 1:0); row.bonuses=(Number(row.bonuses)||0)+(label==='Bonus tournoi' ? 1:0); e.scores[key]=row;
    var result={type:label==='Bonus tournoi'?'tournament':'game',label:label,name:row.name,points:points,detail:detail||'',date:new Date().toISOString()};
    e.results.unshift(result); e.results=e.results.slice(0,100); e.lastResult=result;
  }
  function avatarMarkup(name) {
    var label = String(name || 'Joueur').trim();
    var initials = label.split(/\s+/).filter(Boolean).slice(0, 2).map(function (part) { return Array.from(part)[0] || ''; }).join('').toLocaleUpperCase('fr');
    var hash = 0; for (var i = 0; i < label.length; i++) { hash = ((hash << 5) - hash + label.charCodeAt(i)) | 0; }
    var palette = ['#df6a52','#378d86','#6d75c7','#bd7b35','#9870ac','#4082b4'];
    return '<span class="player-avatar" style="--avatar-color:' + palette[Math.abs(hash) % palette.length] + '" aria-hidden="true">' + escapeHtml(initials || 'J') + '</span>';
  }

  function renderEveningRanking(targetId) {
    var el=document.getElementById(targetId); if(!el)return;
    var rows=eveningRows();
    if(!rows.length){el.innerHTML='<div class="muted">Aucun point pour cette soirée. La première victoire vaut 3 points !</div>';return;}
    var podium=rows.slice(0,3).map(function(r,i){return '<div class="evening-rank"><span>'+(i===0?'🥇':i===1?'🥈':'🥉')+'</span>'+avatarMarkup(r.name)+'<strong>'+escapeHtml(r.name)+'</strong><span class="evening-points">'+(Number(r.points)||0)+' pts</span></div>';}).join('');
    var rest=rows.slice(3).map(function(r,i){return '<div class="muted" style="padding:3px 2px;">'+(i+4)+'. '+escapeHtml(r.name)+' — '+(Number(r.points)||0)+' pts</div>';}).join('');
    el.innerHTML='<h2>🏆 Classement du soir</h2><div class="evening-podium">'+podium+'</div>'+(rest?'<div>'+rest+'</div>':'');
  }
  function buildShareText(kind) {
    var ch=store.tournament, m=store.activeMatch, rows=eveningRows();
    if(kind==='tournament' || (!kind && ch && ch.status==='done')) {
      if(ch && ch.status==='done') return '🏆 '+(ch.winnerName||'Un champion')+' remporte le tournoi « '+(ch.name||'Tournoi de fléchettes')+' » !\nBien joué à toute la bande 🎯';
    }
    if(kind==='game' || (!kind && m && m.status==='done')) {
      if(m && m.status==='done') { var w=m.players.filter(function(pl){return pl.rank===1;})[0] || m.players.slice().sort(function(a,b){return (Number(b.score)||0)-(Number(a.score)||0);})[0]; return '🎯 Résultat de la partie — '+(m.modeType==='X01'?'X01 '+m.startPoints:(OTHER_MODE_LABELS[m.modeType]||m.modeType))+'\n🏆 '+(w?w.name:'Partie terminée')+' remporte la partie !\nMerci pour cette belle partie entre amis.'; }
    }
    if(kind==='tournament' && ch && ch.status==='playing') return '🏆 Tournoi « '+(ch.name||'Tournoi de fléchettes')+' » en cours !\nLe classement de la soirée : '+(rows.length?rows.map(function(r,i){return (i+1)+'. '+r.name+' ('+r.points+' pts)';}).join(' · '):'aucun point pour le moment')+'\nÀ vous de jouer 🎯';
    var lead=rows.length?'🏆 '+rows[0].name+' mène avec '+rows[0].points+' points !':'La soirée de fléchettes commence !';
    return '🎯 Classement du soir\n'+lead+'\n'+(rows.length?rows.map(function(r,i){return (i+1)+'. '+r.name+' — '+r.points+' pts';}).join('\n'):'Aucun point pour le moment.')+'\n\nÀ qui le tour ?';
  }
  var gameResultCanvas = null;
  var gameResultMatchId = null;
  function drawGameResultCard(match) {
    if (!match || match.status !== 'done') return null;
    var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var players = (match.players || []).slice();
    var ranked = players.slice().sort(function(a,b) {
      var ar=Number(a.rank)||999, br=Number(b.rank)||999;
      if(ar!==br)return ar-br;
      return (Number(b.score)||0)-(Number(a.score)||0);
    });
    var winner = players.filter(function(pl){return Number(pl.rank)===1;})[0] || ranked[0];
    var height = Math.max(790, 475 + ranked.length * 112);
    canvas.width = 1080; canvas.height = height;
    var g = ctx.createLinearGradient(0,0,1080,height);
    g.addColorStop(0,'#101a2b'); g.addColorStop(.55,'#0b101b'); g.addColorStop(1,'#171426');
    ctx.fillStyle=g; ctx.fillRect(0,0,1080,height);
    // Decorative glow and frame
    var glow=ctx.createRadialGradient(840,60,10,840,60,520);glow.addColorStop(0,'rgba(37,99,235,.27)');glow.addColorStop(1,'rgba(37,99,235,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,1080,500);
    ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=2;roundRect(ctx,24,24,1032,height-48,30);ctx.stroke();
    ctx.fillStyle='#eab308';roundRect(ctx,60,58,9,52,5);ctx.fill();
    ctx.textBaseline='alphabetic';ctx.textAlign='left';
    ctx.fillStyle='#f4f7ff';ctx.font='800 34px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.fillText(String((store.brand&&store.brand.title)||'SLIP Darts').slice(0,40),90,91);
    ctx.fillStyle='#8fa4c7';ctx.font='600 19px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.fillText('RÉSULTAT DE LA PARTIE',90,128);
    ctx.textAlign='right';ctx.fillText(new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}),1018,91);
    var mode = match.modeType==='X01' ? 'X01 '+match.startPoints : (OTHER_MODE_LABELS[match.modeType]||match.modeType);
    ctx.textAlign='left';ctx.fillStyle='#eab308';ctx.font='800 27px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.fillText(mode,62,192);
    ctx.fillStyle='#8fa4c7';ctx.font='500 17px system-ui, -apple-system, "Segoe UI", sans-serif';
    if(match.modeType==='X01') ctx.fillText((match.checkout==='Double'?'Double Out':'Sortie libre')+'  ·  '+(Number(match.sets)||1)+' set(s), '+(Number(match.legs)||1)+' manche(s)',62,224);
    else ctx.fillText('Classement final  ·  '+ranked.length+' joueur'+(ranked.length>1?'s':''),62,224);
    var turnTop = 270;
    ctx.fillStyle='#8fa4c7';ctx.font='700 15px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.fillText('CLASSEMENT',62,turnTop);
    ctx.textAlign='right';ctx.fillText(match.modeType==='X01'?'MOY. / 3 FLÉCH.':'SCORE',1018,turnTop);
    var y=turnTop+24;
    ranked.forEach(function(pl,index){
      var rowH=88, isWinner=pl===winner, rowY=y;
      ctx.fillStyle=isWinner?'rgba(234,179,8,.14)':'rgba(255,255,255,.045)';roundRect(ctx,54,rowY,972,rowH,18);ctx.fill();
      ctx.strokeStyle=isWinner?'rgba(234,179,8,.64)':'rgba(255,255,255,.07)';ctx.lineWidth=1.5;roundRect(ctx,54,rowY,972,rowH,18);ctx.stroke();
      ctx.fillStyle=isWinner?'#eab308':'#7183a1';ctx.font='900 24px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.textAlign='left';ctx.fillText(isWinner?'🏆':String(index+1).padStart(2,'0'),76,rowY+54);
      ctx.fillStyle='#f4f7ff';ctx.font='750 25px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.fillText(String(pl.name||'Joueur').slice(0,28),145,rowY+39);
      var details=[];
      if(match.modeType==='X01'){
        var darts=Number(pl.dartsThrownTotal)||0, points=Number(pl.pointsScoredTotal)||0;
        var avg=darts?(points/darts*3).toFixed(1):'—';
        details.push('Reste '+(Number(pl.score)||0));
        details.push((Number(pl.checkoutAttempts)>0?'Checkout '+Math.round((Number(pl.checkoutHits)||0)/Number(pl.checkoutAttempts)*100)+'%':'Checkout —'));
        details.push('Meilleure sortie '+((Number(pl.bestCheckout)||0)>0?Number(pl.bestCheckout):'—'));
        ctx.fillStyle='#fff';ctx.font='800 30px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.textAlign='right';ctx.fillText(avg,996,rowY+40);
      } else {
        ctx.fillStyle='#fff';ctx.font='800 30px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.textAlign='right';ctx.fillText(String(Number(pl.score)||0),996,rowY+40);
      }
      ctx.fillStyle='#9aabc7';ctx.font='500 15px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.textAlign='left';
      if(details.length)ctx.fillText(details.join('   ·   '),145,rowY+66);
      else if(isWinner)ctx.fillText('VAINQUEUR',145,rowY+66);
      y+=rowH+10;
    });
    var best=0;ranked.forEach(function(pl){best=Math.max(best,Number(pl.bestTurn)||0,(Array.isArray(pl._turnScores)?Math.max.apply(null,pl._turnScores.map(Number).concat([0])):0));});
    var performance=best>=180?'180 !':best>=140?'140+':best>0?String(best)+' points':'—';
    var footY=y+14;
    ctx.fillStyle='rgba(37,99,235,.14)';roundRect(ctx,54,footY,972,76,17);ctx.fill();
    ctx.fillStyle='#8fa4c7';ctx.font='700 15px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.textAlign='left';ctx.fillText('MEILLEURE PERFORMANCE',78,footY+30);
    ctx.fillStyle='#f4f7ff';ctx.font='900 26px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.fillText(performance,78,footY+60);
    ctx.textAlign='right';ctx.fillStyle='#7183a1';ctx.font='600 15px system-ui, -apple-system, "Segoe UI", sans-serif';ctx.fillText('SLIP DARTS  ·  LA SCÈNE EST À VOUS',1000, height-55);
    return canvas;
  }
  function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function prepareGameResultCard(match){
    if(!match||match.status!=='done'||(gameResultMatchId===match.id&&gameResultCanvas))return;
    gameResultCanvas=drawGameResultCard(match);gameResultMatchId=match.id;
    if(!gameResultCanvas)return;
    var preview=document.getElementById('gameResultPreview'),link=document.getElementById('gameResultDownload');
    if(preview)preview.src=gameResultCanvas.toDataURL('image/png');
    if(link)link.href=gameResultCanvas.toDataURL('image/png');
  }
  window.closeGameResultCard=function(){var modal=document.getElementById('gameResultModal');if(modal)modal.classList.remove('open');};
  window.openGameResultCard=function(){
    prepareGameResultCard(store.activeMatch);
    var modal=document.getElementById('gameResultModal');
    if(!gameResultCanvas){window.alert('La carte de résultat n’a pas pu être générée sur cet appareil.');return;}
    if(modal)modal.classList.add('open');
  };
  window.shareGameResultCard=async function(){
    if(!gameResultCanvas)prepareGameResultCard(store.activeMatch);
    if(!gameResultCanvas)return;
    var hint=document.getElementById('gameResultShareHint');
    try{
      var blob=await new Promise(function(resolve){gameResultCanvas.toBlob(resolve,'image/png');});
      if(blob&&navigator.share&&navigator.canShare){
        var file=new File([blob],'resultat-slip-darts.png',{type:'image/png'});
        if(navigator.canShare({files:[file]})){await navigator.share({title:'Résultat de la partie · SLIP Darts',text:buildShareText('game'),files:[file]});return;}
      }
    }catch(err){if(err&&err.name==='AbortError')return;}
    var link=document.getElementById('gameResultDownload');
    if(link){link.click();if(hint)hint.textContent='Le partage d’image n’est pas disponible ici : le téléchargement PNG a été lancé.';}
  };
  window.shareResult = async function(kind) {
    if(kind==='game'){window.openGameResultCard();return;}
    var text=buildShareText(kind);
    try { if(navigator.share){await navigator.share({title:'Résultat fléchettes',text:text});return;} } catch(err) { if(err&&err.name==='AbortError')return; }
    try { if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);window.alert('Résultat copié. Vous pouvez le coller dans un SMS ou WhatsApp.');return;} } catch(err) {}
    var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');window.alert('Résultat copié. Vous pouvez le coller dans un SMS ou WhatsApp.');}catch(err){window.alert(text);}document.body.removeChild(ta);
  };
  window.resetEvening = function() { if(!window.confirm('Commencer une nouvelle soirée et remettre le classement à zéro ?'))return; store.evening={id:'evening_'+Date.now(),startedAt:new Date().toISOString(),scores:{},results:[],lastResult:null};saveStore();renderEveningRanking('eveningRanking');renderEveningRanking('gameEveningRanking');if(window.__tvMode===true)renderEveningRanking('tvEveningRanking'); };

  function saveStore() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {}
    publishGameState();
  }

  /* Voix FR (zéro bruitage parasite) */
  function getVoicesFR() {
    try {
      if (!('speechSynthesis' in window) || typeof window.speechSynthesis.getVoices !== 'function') {
        return [];
      }
      var list = window.speechSynthesis.getVoices() || [];
      var fr = [];
      for (var i = 0; i < list.length; i++) {
        if ((list[i].lang || '').toLowerCase().indexOf('fr') === 0) {
          fr.push(list[i]);
        }
      }
      return fr.length > 0 ? fr : list;
    } catch (e) {
      return [];
    }
  }

  function populateVoiceSelect() {
    var sel = document.getElementById('voiceSelect');
    if (!sel) { return; }
    var voices = getVoicesFR();
    var current = store.voice.voiceURI || '';
    sel.innerHTML = '<option value="">Voix par défaut (FR)</option>';
    for (var i = 0; i < voices.length; i++) {
      var v = voices[i];
      var opt = document.createElement('option');
      opt.value = v.voiceURI || v.name;
      opt.textContent = v.name + (v.lang ? ' (' + v.lang + ')' : '');
      if (opt.value === current) { opt.selected = true; }
      sel.appendChild(opt);
    }
  }

  function speakFR(text) {
    if (!store.voice.enabled || !text) { return; }
    try {
      if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') { return; }
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(String(text));
      u.lang = 'fr-FR';
      u.rate = 0.95;
      var voices = getVoicesFR();
      if (store.voice.voiceURI && voices.length > 0) {
        for (var i = 0; i < voices.length; i++) {
          var key = voices[i].voiceURI || voices[i].name;
          if (key === store.voice.voiceURI) {
            u.voice = voices[i];
            break;
          }
        }
      }
      if (!u.voice && voices.length > 0) {
        var frenchVoices = voices.filter(function (voice) { return /^fr(?:-|$)/i.test(voice.lang || ''); });
        var preferred = frenchVoices.filter(function (voice) { return /google|am[eé]lie|thomas/i.test(voice.name || ''); })[0];
        u.voice = preferred || frenchVoices[0] || null;
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = populateVoiceSelect;
    }
  } catch (e) {}

  /* Application des ambiances */
  function applyAmbiance(targetEl, ambId, overrides) {
    if (!targetEl) { return; }
    var amb = AMBIANCES[ambId] || AMBIANCES.scene;
    targetEl.setAttribute('data-theme', amb.id);
    targetEl.setAttribute('data-ambiance', amb.id);
    var keys = Object.keys(amb.vars);
    for (var i = 0; i < keys.length; i++) {
      targetEl.style.setProperty(keys[i], amb.vars[keys[i]]);
    }
    if (overrides && overrides.bg) {
      targetEl.style.setProperty('--bg', overrides.bg);
    }
    if (overrides && overrides.accent) { targetEl.style.setProperty('--accent', overrides.accent); }
    if (amb.id === 'perso' && overrides) {
      targetEl.style.setProperty('--bg', overrides.bg || '#182322');
      targetEl.style.setProperty('--page-bg', 'linear-gradient(145deg, ' + (overrides.bg || '#182322') + ', #111918 76%)');
      targetEl.style.setProperty('--accent', overrides.accent || '#70d6a6');
      targetEl.style.setProperty('--score-size', (Number(overrides.scoreSize) || 60) + 'px');
      targetEl.style.setProperty('--radius', (overrides.cornerRadius !== undefined ? Number(overrides.cornerRadius) : 14) + 'px');
    }
  }

  function getInitials(title) {
    var clean = (title || 'SL').trim();
    if (!clean) { return 'SL'; }
    var parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }

  function renderBrandIntoDom(logoEl, titleEl, subEl, showLogo) {
    if (titleEl) {
      titleEl.textContent = store.brand.title || 'S.L.I.P.';
    }
    if (subEl) {
      subEl.textContent = store.brand.subtitle || '';
      subEl.style.display = store.brand.subtitle ? '' : 'none';
    }
    if (logoEl) {
      if (showLogo === false) {
        logoEl.style.display = 'none';
      } else {
        logoEl.style.display = 'flex';
        if (store.brand.logoDataUrl) {
          logoEl.innerHTML = '<img src="' + store.brand.logoDataUrl + '" alt="Logo" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">';
        } else {
          logoEl.textContent = getInitials(store.brand.title);
        }
      }
    }
  }

  function handleLogoUpload(file, onDone) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) { return; }
    try {
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          try {
            var maxSide = 160;
            var w = img.width;
            var h = img.height;
            if (w > maxSide || h > maxSide) {
              if (w >= h) {
                h = Math.round(h * maxSide / w);
                w = maxSide;
              } else {
                w = Math.round(w * maxSide / h);
                h = maxSide;
              }
            }
            var canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            onDone(canvas.toDataURL('image/png', 0.9));
          } catch (err) {
            onDone(ev.target.result);
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    } catch (e) {}
  }

  var pendingOnboardingLogo = '';

  function openOnboardingIfNeeded() {
    var modal = document.getElementById('onboardingModal');
    if (!modal) { return; }
    if (!store.brand.onboardingDone) {
      pendingOnboardingLogo = store.brand.logoDataUrl || '';
      document.getElementById('obNameInput').value = store.brand.title || '';
      document.getElementById('obSubInput').value = store.brand.subtitle || '';
      renderBrandIntoDom(document.getElementById('obLogoPreview'), null, null, true);
      if (pendingOnboardingLogo) {
        document.getElementById('obLogoPreview').innerHTML = '<img src="' + pendingOnboardingLogo + '" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">';
      }
      modal.classList.add('open');
    } else {
      modal.classList.remove('open');
    }
  }

  var obFileEl = document.getElementById('obLogoFile');
  if (obFileEl) {
    obFileEl.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      handleLogoUpload(file, function (dataUrl) {
        pendingOnboardingLogo = dataUrl;
        document.getElementById('obLogoPreview').innerHTML = '<img src="' + dataUrl + '" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">';
      });
    });
  }

  var obSaveEl = document.getElementById('obSaveBtn');
  if (obSaveEl) {
    obSaveEl.addEventListener('click', function () {
      var nameVal = (document.getElementById('obNameInput').value || '').trim();
      if (!nameVal) {
        document.getElementById('obNameInput').focus();
        return;
      }
      store.brand.title = nameVal;
      store.brand.subtitle = (document.getElementById('obSubInput').value || '').trim();
      store.brand.logoDataUrl = pendingOnboardingLogo || '';
      store.brand.onboardingDone = true;
      saveStore();
      document.getElementById('onboardingModal').classList.remove('open');
      renderApp();
    });
  }

  // TOURNOI À ÉLIMINATION DIRECTE — les matchs délèguent au moteur habituel via startMatchFromHome().
  function tournamentPlayersInRound() { return store.roster || []; }
  window.toggleTournamentX01 = function () { var el=document.getElementById('tournamentX01Options'); if(el) el.style.display=document.getElementById('tournamentGame').value==='X01'?'':'none'; };
  function renderTournamentSetup() {
    var el=document.getElementById('tournamentRoster'); if(!el) return;
    var chosen=(store.tournament&&store.tournament.status==='playing')?store.tournament.players.map(function(p){return p.id;}):[];
    var roster=tournamentPlayersInRound();
    el.innerHTML=roster.length?roster.map(function(p){return '<label class="tourney-player"><input type="checkbox" class="tourney-player-check" value="'+escapeHtml(p.id)+'" '+(chosen.indexOf(p.id)>=0?'checked':'')+'><span>'+escapeHtml(p.name)+'</span></label>';}).join(''):'<div class="muted">Aucun joueur enregistré. Ajoutez des joueurs dans l’onglet Joueurs.</div>';
  }
  function tournamentMatch(ch,id) { for(var r=0;r<ch.rounds.length;r++) for(var m=0;m<ch.rounds[r].matches.length;m++) if(ch.rounds[r].matches[m].id===id) return ch.rounds[r].matches[m]; return null; }
  function propagateTournament(ch, roundIndex, matchIndex) {
    var round=ch.rounds[roundIndex], match=round&&round.matches[matchIndex];
    if(!match||match.status!=='done'||!match.winnerId||roundIndex>=ch.rounds.length-1) return;
    var bracketIndex=Number.isInteger(match.bracketIndex)?match.bracketIndex:matchIndex;
    var next=ch.rounds[roundIndex+1].matches[Math.floor(bracketIndex/2)];
    if(!next) return;
    var side=bracketIndex%2===0?'player1Id':'player2Id';
    next[side]=match.winnerId;
    next.status=next.player1Id&&next.player2Id?'pending':'waiting';
  }
  function buildTournamentRounds(players) {
    var size=1; while(size<players.length) size*=2;
    var byeCount=size-players.length, shuffled=players.slice();
    for(var i=shuffled.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=shuffled[i];shuffled[i]=shuffled[j];shuffled[j]=t;}
    var pairCount=size/2, byePairs=[];
    for(var q=0;q<pairCount;q++) byePairs.push(q);
    for(var bp=byePairs.length-1;bp>0;bp--){var bj=Math.floor(Math.random()*(bp+1));var bt=byePairs[bp];byePairs[bp]=byePairs[bj];byePairs[bj]=bt;}
    byePairs=byePairs.slice(0,byeCount).sort(function(a,b){return a-b;});
    var slots=new Array(size).fill(null), byeRecords=[], playerIndex=0, byeSet={};
    byePairs.forEach(function(pairIndex){
      byeSet[pairIndex]=true;
      var player=shuffled[playerIndex++], side=Math.random()<0.5?0:1;
      slots[pairIndex*2+side]=player;
      byeRecords.push({playerId:player.id,playerName:player.name,bracketIndex:pairIndex});
    });
    for(var pair=0;pair<pairCount;pair++) if(!byeSet[pair]) { slots[pair*2]=shuffled[playerIndex++]; slots[pair*2+1]=shuffled[playerIndex++]; }
    var rounds=[], slotCount=pairCount;
    for(var r=0;r<Math.log2(size);r++){
      var matches=[], thisByeRecords=r===0?byeRecords:[];
      for(var m=0;m<slotCount;m++){
        var a=r===0?slots[2*m]:null, b=r===0?slots[2*m+1]:null;
        if(r===0&&(!a||!b)) continue; // Une exemption est une avance automatique, jamais un match.
        matches.push({id:'tm_'+Date.now()+'_'+r+'_'+m+'_'+Math.random().toString(36).slice(2,7),bracketIndex:m,player1Id:a?a.id:null,player2Id:b?b.id:null,status:r===0?'pending':'waiting',winnerId:null,bye:false});
      }
      rounds.push({number:r+1,slotCount:slotCount,matches:matches,byes:thisByeRecords});
      slotCount=Math.floor(slotCount/2);
    }
    var ch={rounds:rounds};
    // Les exemptions sont placées directement au tour suivant, sans créer de faux match à un joueur.
    byeRecords.forEach(function(bye){var next=rounds[1]&&rounds[1].matches[Math.floor(bye.bracketIndex/2)];if(next){next[bye.bracketIndex%2===0?'player1Id':'player2Id']=bye.playerId;next.status=next.player1Id&&next.player2Id?'pending':'waiting';}});
    return rounds;
  }
  window.createTournament = function(){
    var checks=Array.prototype.slice.call(document.querySelectorAll('.tourney-player-check:checked'));
    var players=checks.map(function(box){return (store.roster||[]).filter(function(p){return String(p.id)===box.value;})[0];}).filter(Boolean);
    var wanted=parseInt(document.getElementById('tournamentPlayerCount').value,10)||2;
    if(players.length!==wanted){alert('Sélectionnez exactement '+wanted+' joueurs enregistrés.');return;}
    var game=document.getElementById('tournamentGame').value;
    store.tournament={id:'tournament_'+Date.now(),name:(document.getElementById('tournamentName').value||'').trim()||'Tournoi de fléchettes',createdAt:new Date().toISOString(),status:'playing',game:game,points:game==='X01'?document.getElementById('tournamentPoints').value:null,checkout:game==='X01'?document.getElementById('tournamentOut').value:'Straight',doubleIn:game==='X01'&&document.getElementById('tournamentDoubleIn').checked,multiBoards:document.getElementById('tournamentMultiBoards').checked,players:players.map(function(p){return{id:p.id,name:p.name,isBot:!!p.isBot};}),rounds:buildTournamentRounds(players),winnerId:null};
    var start=document.getElementById('tournamentSetup'); if(start)start.style.display='none'; saveStore(); renderTournament();
  };
  function tournamentCurrentRoundIndex(ch){for(var r=0;r<ch.rounds.length;r++)if(ch.rounds[r].matches.some(function(m){return m.status!=='done';}))return r;return ch.rounds.length-1;}
  function tournamentNextMatch(ch){var first=tournamentCurrentRoundIndex(ch);for(var r=first;r<ch.rounds.length;r++)for(var m=0;m<ch.rounds[r].matches.length;m++){var x=ch.rounds[r].matches[m];if(x.status==='pending'&&x.player1Id&&x.player2Id)return x;}return null;}
  function finishTournamentIfReady(ch){var last=ch.rounds[ch.rounds.length-1],final=last&&last.matches[0];if(final&&final.status==='done'&&final.winnerId){ch.status='done';ch.winnerId=final.winnerId;var champ=ch.players.filter(function(p){return p.id===ch.winnerId;})[0];ch.winnerName=champ?champ.name:'—';if(!ch._historySaved){store.tournamentHistory.unshift({id:ch.id,name:ch.name,winnerName:ch.winnerName,date:new Date().toISOString(),game:ch.game,players:ch.players.length});store.tournamentHistory=store.tournamentHistory.slice(0,50);ch._historySaved=true;}if(!ch._eveningBonusRecorded){recordEveningWin(champ,5,'Bonus tournoi',ch.name||'Tournoi de fléchettes');ch._eveningBonusRecorded=true;}}}
  window.chooseTournamentWinner=function(matchId,winnerId){
    var ch=store.tournament,pair=ch&&tournamentMatch(ch,matchId);
    if(!ch||ch.status!=='playing'||!ch.multiBoards||!pair||pair.status!=='pending'||!pair.player1Id||!pair.player2Id)return;
    var pairRound=-1;for(var rr=0;rr<ch.rounds.length;rr++)if(ch.rounds[rr].matches.indexOf(pair)>=0){pairRound=rr;break;}
    if(pairRound!==tournamentCurrentRoundIndex(ch))return;
    if(winnerId!==pair.player1Id&&winnerId!==pair.player2Id)return;
    pair.status='done';pair.winnerId=winnerId;
    var winner=ch.players.filter(function(p){return p.id===winnerId;})[0];pair.winnerName=winner?winner.name:'—';pair.score=null;pair.date=new Date().toISOString();
    var r=-1,idx=-1;for(var ri=0;ri<ch.rounds.length;ri++){var mi=ch.rounds[ri].matches.indexOf(pair);if(mi>=0){r=ri;idx=mi;break;}}
    propagateTournament(ch,r,idx);finishTournamentIfReady(ch);saveStore();renderTournament();
  };
  function tournamentMatchWinner(match,pair){
    var ids=[pair.player1Id,pair.player2Id];
    if(!ids[0]||!ids[1]||ids[0]===ids[1]) return null;
    var entrants=[];
    ids.forEach(function(id){var p=(match.players||[]).filter(function(x){return x.id===id;})[0];if(p)entrants.push(p);});
    if(entrants.length!==2||entrants[0].id===entrants[1].id) return null;
    var ranked=entrants.filter(function(p){return Number(p.rank)>0;});
    var winner=null;
    if(match.modeType==='KILLER'&&ranked.length) winner=ranked.filter(function(p){return Number(p.rank)===1;})[0]||ranked.slice().sort(function(a,b){return Number(b.rank)-Number(a.rank);})[0];
    else winner=ranked.filter(function(p){return Number(p.rank)===1;})[0]||null;
    if(!winner){
      var metric=function(p){if(match.modeType==='X01')return Number(p.score)||0;if(match.modeType==='AROUND_CLOCK')return Number(p.clockTarget)||1;return Number(p.score)||0;};
      var av=metric(entrants[0]),bv=metric(entrants[1]);
      if(av!==bv) winner=match.modeType==='X01'?(av<bv?entrants[0]:entrants[1]):(av>bv?entrants[0]:entrants[1]);
      else winner=entrants.filter(function(p){return p.id===pair.player1Id;})[0];
    }
    return winner&&ids.indexOf(winner.id)>=0?winner:null;
  }
  function recordTournamentResult(match){var ch=store.tournament;if(!ch||ch.status!=='playing'||match.tournamentId!==ch.id)return;var pair=tournamentMatch(ch,match.tournamentMatchId);if(!pair||pair.status==='done')return;var winner=tournamentMatchWinner(match,pair);if(!winner)return;if(!(Number(winner.rank)>0))winner.rank=1;pair.status='done';pair.winnerId=winner.id;pair.winnerName=winner.name;pair.score=match.players.map(function(p){return Number(p.legsWon)||0;});pair.date=new Date().toISOString();var r=-1,idx=-1;for(var ri=0;ri<ch.rounds.length;ri++){var mi=ch.rounds[ri].matches.indexOf(pair);if(mi>=0){r=ri;idx=mi;break;}}propagateTournament(ch,r,idx);finishTournamentIfReady(ch);saveStore();renderTournament();}
  window.startTournamentMatch=function(id){var ch=store.tournament,pair=ch&&tournamentMatch(ch,id);if(!ch||ch.status!=='playing'||!pair||pair.status!=='pending'||!pair.player1Id||!pair.player2Id)return;var p1=ch.players.filter(function(p){return p.id===pair.player1Id;})[0],p2=ch.players.filter(function(p){return p.id===pair.player2Id;})[0];if(!p1||!p2)return;var cfg=store.startConfig;cfg.playMode='competition';cfg.gameGroup=ch.game==='CRICKET'?'CRICKET':(['X01'].indexOf(ch.game)>=0?'X01':'OTHER');cfg.subMode=ch.game==='X01'?ch.points:ch.game;cfg.checkout=ch.checkout;cfg.doubleIn=ch.doubleIn;cfg.sets=1;cfg.legs=1;cfg.randomOrder=false;cfg.selectedPlayers=[p1,p2].map(function(p){return{id:p.id,name:p.name,isBot:!!p.isBot};});window.startMatchFromHome();store.activeMatch.tournamentId=ch.id;store.activeMatch.tournamentMatchId=pair.id;pair.status='playing';saveStore();renderActiveMatch();};
  function tournamentRoundLabel(round,ri,ch){
    if(ri===ch.rounds.length-1) return 'Finale';
    var count=Number(round.slotCount)||round.matches.length;
    var labels={2:'Demi-finales',4:'Quarts de finale',8:'Huitièmes de finale',16:'Seizièmes de finale',32:'Trente-deuxièmes de finale',64:'Soixante-quatrièmes de finale'};
    return labels[count]||('Tour '+(ri+1));
  }
  function renderTournament(){
    var out=document.getElementById('tournamentBoard');if(!out)return;
    var ch=store.tournament,shareBtn=document.getElementById('tournamentShareButton');if(shareBtn)shareBtn.style.display=ch?'':'none';if(!ch){out.innerHTML='';return;}
    var names={};ch.players.forEach(function(p){names[p.id]=p.name;});var next=tournamentNextMatch(ch);
    var html='<div class="tourney-banner">'+(ch.status==='done'?'🏆 CHAMPION DU TOURNOI : '+escapeHtml(ch.winnerName):ch.multiBoards?'Mode multi-cibles — choisissez le vainqueur de chaque duel':next?'Prochain match : '+escapeHtml(names[next.player1Id]||'—')+' vs '+escapeHtml(names[next.player2Id]||'—'):'Tournoi en cours — match suivant à déterminer')+'</div><div class="muted">'+escapeHtml(ch.name)+' · '+escapeHtml(ch.game==='X01'?'X01 '+ch.points+' · '+(ch.doubleIn?'Double In · ':'')+(ch.checkout==='Double'?'Double Out':'Straight Out'):(OTHER_MODE_LABELS[ch.game]||ch.game))+' · '+ch.players.length+' joueurs'+(ch.multiBoards?' · Multi-cibles (vainqueur seul)':'')+'</div><div class="tourney-rounds">';
    ch.rounds.forEach(function(round,ri){html+='<div class="tourney-round"><div class="section-label">'+tournamentRoundLabel(round,ri,ch)+'</div>';
      (round.byes||[]).forEach(function(by){html+='<div class="tourney-match"><div class="tourney-player-line tourney-winner">'+avatarMarkup(by.playerName||names[by.playerId]||'Joueur')+escapeHtml(by.playerName||names[by.playerId]||'Joueur')+'</div><div class="muted">Exempt · qualifié automatiquement</div></div>';});
      round.matches.forEach(function(m){var a=names[m.player1Id]||'À déterminer',b=names[m.player2Id]||'À déterminer';var ready=m.player1Id&&m.player2Id;html+='<div class="tourney-match"><div class="tourney-player-line '+(m.winnerId===m.player1Id?'tourney-winner':'')+'">'+avatarMarkup(a)+escapeHtml(a)+'</div><div class="muted tourney-versus">vs</div><div class="tourney-player-line '+(m.winnerId===m.player2Id?'tourney-winner':'')+'">'+avatarMarkup(b)+escapeHtml(b)+'</div>'+(m.status==='done'?'<div class="muted">Terminé'+(m.score?' · '+m.score.join(' – '):'')+'</div>':m.status==='playing'?'<div class="muted">Partie en cours</div>':ready&&ch.multiBoards&&ri===tournamentCurrentRoundIndex(ch)?'<button type="button" class="btn btn-primary mt-1" onclick="chooseTournamentWinner(\''+m.id+'\',\''+m.player1Id+'\')">Vainqueur : '+escapeHtml(a)+'</button><button type="button" class="btn mt-1" onclick="chooseTournamentWinner(\''+m.id+'\',\''+m.player2Id+'\')">Vainqueur : '+escapeHtml(b)+'</button><button type="button" class="btn btn-sm mt-1" onclick="startTournamentMatch(\''+m.id+'\')">Jouer quand même (score détaillé)</button>':ready?'<button class="btn btn-primary mt-1" onclick="startTournamentMatch(\''+m.id+'\')">Jouer ce match</button>':'<div class="muted">En attente des qualifications</div>')+'</div>';});
      html+='</div>';});
    html+='</div><div class="row-gap mt-2">'+(ch.status==='playing'?'<button class="btn btn-danger" onclick="cancelTournament()">Annuler le tournoi</button>':'<button class="btn btn-primary" onclick="newTournament()">Nouveau tournoi</button>')+'</div>';out.innerHTML=html;
    var setup=document.getElementById('tournamentSetup');if(setup)setup.style.display=ch.status==='playing'?'none':'';
  }
  function renderTournamentHistory(){var el=document.getElementById('tournamentHistory');if(!el)return;var h=store.tournamentHistory||[];el.innerHTML=h.length?h.map(function(t){return '<div class="selected-item"><span>🏆 <strong>'+escapeHtml(t.name)+'</strong> — '+escapeHtml(t.winnerName)+' <span class="muted">('+new Date(t.date).toLocaleDateString('fr-FR')+')</span></span></div>';}).join(''):'<div class="muted">Aucun tournoi terminé pour le moment.</div>';}
  window.cancelTournament=function(){if(!confirm('Annuler ce tournoi ?'))return;store.tournament=null;saveStore();renderTournamentSetup();renderTournament();};
  window.newTournament=function(){store.tournament=null;var s=document.getElementById('tournamentName');if(s)s.value='';saveStore();renderTournamentSetup();renderTournament();};

  var currentTabName = 'home';
  window.openSettings = function () {
    if (currentTabName !== 'settings') { window.switchTab('settings'); }
  };
  window.backFromSettings = function () {
    var destination = currentTabName === 'settings' ? 'home' : currentTabName;
    window.switchTab(destination);
    if (destination === 'game' && store.activeMatch) { renderActiveMatch(); }
  };
  window.switchTab = function (tabName) {
    if (tabName !== 'settings') { currentTabName = tabName; }
    var panels = document.querySelectorAll('.tab-panel');
    for (var i = 0; i < panels.length; i++) {
      panels[i].style.display = 'none';
    }
    var navs = document.querySelectorAll('.nav-item');
    for (var j = 0; j < navs.length; j++) {
      navs[j].classList.remove('active');
    }
    var target = document.getElementById('tab-' + tabName);
    if (target) { target.style.display = ''; }
    var navEl = document.getElementById('nav-' + tabName);
    if (navEl) { navEl.classList.add('active'); }
    var settingsBack = document.getElementById('settingsBackButton');
    if (settingsBack) { settingsBack.textContent = currentTabName === 'game' ? '← Retour à la partie' : '← Retour'; }

    document.body.classList.toggle('game-playing', tabName === 'game');
    if (tabName === 'players') { renderRoster(); }
    if (tabName === 'stats') { renderStats(); }
    if (tabName === 'history') { renderHistory(); }
    if (tabName === 'settings') { syncSettingsForm(); }
    if (tabName === 'tournament') { renderTournamentSetup(); renderTournament(); renderTournamentHistory(); }
  };

  var statsEloSortDescending = true;
  var competitionFormat = 'bracket';
  var champSortKey = 'ranking';
  var champSortDesc = true;

  function getPlayerElo(player) {
    var roster = store.roster || [];
    var rosterPlayer = null;
    if (player.id) {
      rosterPlayer = roster.filter(function (r) { return r.id === player.id; })[0] || null;
    }
    if (!rosterPlayer) { rosterPlayer = roster.filter(function (r) { return r.name === player.name; })[0] || null; }
    if (rosterPlayer && isFinite(Number(rosterPlayer.elo))) { return Math.round(Number(rosterPlayer.elo)); }
    var st = store.stats && store.stats[player.name];
    return st && isFinite(Number(st.elo)) ? Math.round(Number(st.elo)) : 1000;
  }

  window.selectPlayMode = function (mode) {
    var cfg = store.startConfig;
    if (mode === 'training') {
      cfg.playMode = 'training'; cfg.gameGroup = 'OTHER'; cfg.subMode = 'HIGH_SCORE'; cfg.checkout = 'Straight';
    } else if (mode === 'competition') {
      cfg.playMode = 'competition'; cfg.gameGroup = 'X01'; cfg.subMode = '501'; cfg.checkout = 'Double';
    } else {
      cfg.playMode = 'friends'; cfg.gameGroup = 'X01'; cfg.subMode = '501'; cfg.checkout = 'Straight';
    }
    saveStore(); renderHomeConfig();
  };

  window.sortStatsByElo = function () {
    statsEloSortDescending = !statsEloSortDescending;
    var mark = document.getElementById('statsEloSortMark');
    if (mark) { mark.textContent = statsEloSortDescending ? '↓' : '↑'; }
    renderStats();
  };

  window.setGameGroup = function (group) {
    store.startConfig.gameGroup = group;
    if (group === 'X01') {
      store.startConfig.subMode = '501';
    } else if (group === 'CRICKET') {
      store.startConfig.subMode = 'Standard';
    } else {
      store.startConfig.subMode = 'KILLER';
    }
    saveStore();
    renderHomeConfig();
  };

  var X01_POINTS = ['301', '501', '701'];
  var OTHER_MODES = ['KILLER', 'HIGH_SCORE', 'AROUND_CLOCK', 'SHANGHAI', 'BOBS27', 'HALVE_IT'];
  var OTHER_MODE_LABELS = {
    CRICKET: 'Cricket · Standard',
    KILLER: 'Killer (+3 / -3)',
    HIGH_SCORE: 'High Score',
    AROUND_CLOCK: "Tour de l'horloge",
    SHANGHAI: 'Shanghai',
    BOBS27: "Bob's 27",
    HALVE_IT: 'Halve It'
  };

  window.cycleConfigOption = function (key) {
    var cfg = store.startConfig;
    if (key === 'points') {
      var idx = X01_POINTS.indexOf(cfg.subMode);
      cfg.subMode = X01_POINTS[(idx + 1) % X01_POINTS.length];
    } else if (key === 'checkout') {
      cfg.checkout = cfg.checkout === 'Straight' ? 'Double' : 'Straight';
    } else if (key === 'sets') {
      cfg.sets = cfg.sets >= 5 ? 1 : cfg.sets + 1;
    } else if (key === 'legs') {
      cfg.legs = cfg.legs >= 5 ? 1 : cfg.legs + 1;
    } else if (key === 'otherMode') {
      var oIdx = OTHER_MODES.indexOf(cfg.subMode);
      cfg.subMode = OTHER_MODES[(oIdx + 1) % OTHER_MODES.length];
    }
    saveStore();
    renderHomeConfig();
  };

  window.setCompetitionFormat = function (format) {
    competitionFormat = format === 'league' ? 'league' : 'bracket';
    if (competitionFormat === 'league') { store.startConfig.playMode = 'competition'; }
    saveStore(); renderHomeConfig();
  };

  function generateLeagueRounds(players) {
    var list = players.map(function (p) { return p.id; });
    if (list.length % 2) { list.push(null); }
    var n = list.length, rounds = [];
    for (var r = 0; r < n - 1; r++) {
      var matches = [];
      var byePlayerId = null;
      for (var i = 0; i < n / 2; i++) {
        var a = list[i], b = list[n - 1 - i];
        if (a && b) { matches.push({ id: 'lgm_' + r + '_' + i, player1Id: a, player2Id: b, status: 'pending', leg1: 0, leg2: 0 }); }
        else if (a || b) { byePlayerId = a || b; }
      }
      if (byePlayerId) { matches.push({ id: 'bye_' + r, byePlayerId: byePlayerId, status: 'bye' }); }
      rounds.push({ number: r + 1, matches: matches });
      list.splice(1, 0, list.pop());
    }
    return rounds;
  }

  window.createChampionship = function () {
    var players = uniqueSelectedPlayers(store.startConfig.selectedPlayers || []);
    var name = (document.getElementById('champNameInput').value || '').trim() || 'Championnat SLIP-Darts';
    if (players.length < 3) { alert('Sélectionnez au moins trois joueurs pour créer le championnat.'); return; }
    var game = document.getElementById('champGameSelect').value;
    var out = document.getElementById('champOutSelect').value;
    var doubleIn = !!document.getElementById('champDoubleIn').checked;
    store.championship = { id: 'champ_' + Date.now(), name: name, game: game, checkout: out, doubleIn: doubleIn, createdAt: new Date().toISOString(), status: 'playing', players: players.map(function (p) { return { id:p.id, name:p.name, isBot:!!p.isBot }; }), rounds: generateLeagueRounds(players), results: {}, finalStandings: null };
    saveStore(); renderChampionship();
  };

  function championshipStandings(ch) {
    var rows = ch.players.map(function (p) {
      var st = ch.results[p.id] || {};
      var darts = Number(st.darts) || 0, points = Number(st.points) || 0;
      return { id:p.id, name:p.name, played:st.played||0, wins:st.wins||0, draws:st.draws||0, losses:st.losses||0, points:st.pointsLeague||0, legsFor:st.legsFor||0, legsAgainst:st.legsAgainst||0, legDiff:(st.legsFor||0)-(st.legsAgainst||0), darts:darts, scored:points, average:darts ? points/darts*3 : 0 };
    });
    return rows.sort(function (a,b) { return b.points-a.points || b.wins-a.wins || b.legDiff-a.legDiff || b.average-a.average || a.name.localeCompare(b.name,'fr'); });
  }

  function currentLeagueRound(ch) {
    for (var i=0; i<ch.rounds.length; i++) {
      if (ch.rounds[i].matches.some(function (m) { return m.status === 'pending' || m.status === 'playing'; })) { return i; }
    }
    return ch.rounds.length-1;
  }

  function renderChampionship() {
    var out = document.getElementById('championshipBoard');
    if (!out) { return; }
    var ch = store.championship;
    var setup = document.getElementById('championshipSetup');
    if (!ch) { if(setup) setup.style.display=''; out.innerHTML = ''; return; }
    if(setup) setup.style.display='none';
    var nameInput=document.getElementById('champNameInput'), gameSelect=document.getElementById('champGameSelect'), outSelect=document.getElementById('champOutSelect'), inCheck=document.getElementById('champDoubleIn');
    if(nameInput) nameInput.value=ch.name||''; if(gameSelect) gameSelect.value=ch.game||'501'; if(outSelect) outSelect.value=ch.checkout||'Double'; if(inCheck) inCheck.checked=!!ch.doubleIn;
    var rows = championshipStandings(ch), rankingIds = rows.map(function(r){return r.id;}), final = ch.status === 'done';
    if (champSortKey !== 'ranking') { rows.sort(function(a,b){ var av=a[champSortKey], bv=b[champSortKey]; var cmp=(typeof av==='string')?av.localeCompare(bv,'fr'):(av-bv); return (champSortDesc?-1:1)*cmp || rankingIds.indexOf(a.id)-rankingIds.indexOf(b.id); }); }
    var doneMatches = ch.rounds.reduce(function (n,r) { return n+r.matches.filter(function(m){return m.status==='done'||m.status==='bye';}).length; },0);
    var allMatches = ch.rounds.reduce(function(n,r){return n+r.matches.length;},0);
    var html = '<div class="card champ-card"><div class="champ-head"><div><div class="champ-eyebrow">'+(final?'CLASSEMENT FINAL':'EN COURS')+'</div><div class="champ-title">'+escapeHtml(ch.name)+'</div><div class="muted">X01 '+escapeHtml(ch.game)+' · '+(ch.doubleIn?'Double In · ':'')+(ch.checkout==='Double'?'Double Out':'Straight Out')+' · '+ch.players.length+' joueurs</div></div><div class="champ-metric"><strong>'+doneMatches+' / '+allMatches+'</strong>rencontres et exemptions</div></div>';
    if (final) { html += '<div class="champ-podium">🏆 <strong>Champion : '+escapeHtml(rows[0].name)+'</strong><div class="muted">'+rows.slice(0,3).map(function(r,i){return (i+1)+'. '+escapeHtml(r.name);}).join('　·　')+'</div></div>'; }
    if (!final) {
      var roundIdx = currentLeagueRound(ch), round = ch.rounds[roundIdx];
      if (round) { html += '<div class="champ-round"><h3>Ronde '+round.number+' / '+ch.rounds.length+'</h3>';
        round.matches.forEach(function(m){
          if (m.status==='bye') { var bp=ch.players.filter(function(p){return p.id===m.byePlayerId;})[0]; html += '<div class="champ-match champ-bye"><span>'+escapeHtml(bp?bp.name:'Joueur')+' — exempt(e)</span><span class="badge">REPOS</span></div>'; return; }
          var p1=ch.players.filter(function(p){return p.id===m.player1Id;})[0], p2=ch.players.filter(function(p){return p.id===m.player2Id;})[0];
          html += '<div class="champ-match"><span>'+escapeHtml(p1.name)+' <span class="muted">contre</span> '+escapeHtml(p2.name)+'</span>'+(m.status==='done'?'<span class="champ-result">'+m.leg1+' – '+m.leg2+'</span>':'<button type="button" class="btn btn-primary btn-sm" onclick="startChampionshipMatch(\''+m.id+'\')">Jouer</button>')+'</div>';
        }); html += '</div>'; }
    }
    html += '<div class="champ-table-wrap"><table class="champ-table"><thead><tr><th>#</th><th><button class="stats-sort-button" onclick="sortChampionship(\'name\')">Joueur</button></th><th><button class="stats-sort-button" onclick="sortChampionship(\'played\')">MJ</button></th><th><button class="stats-sort-button" onclick="sortChampionship(\'wins\')">V</button></th><th>N</th><th>D</th><th><button class="stats-sort-button" onclick="sortChampionship(\'points\')">Pts</button></th><th><button class="stats-sort-button" onclick="sortChampionship(\'legDiff\')">Diff. manches</button></th><th><button class="stats-sort-button" onclick="sortChampionship(\'average\')">Moy. 3 fléchettes</button></th></tr></thead><tbody>';
    html += rows.map(function(r,i){return '<tr><td>'+(rankingIds.indexOf(r.id)+1)+'</td><td>'+escapeHtml(r.name)+'</td><td>'+r.played+'</td><td>'+r.wins+'</td><td>'+r.draws+'</td><td>'+r.losses+'</td><td><strong>'+r.points+'</strong></td><td>'+ (r.legDiff>0?'+':'')+r.legDiff+' ('+r.legsFor+'–'+r.legsAgainst+')</td><td>'+ (r.darts?r.average.toFixed(1):'—')+'</td></tr>';}).join('');
    html += '</tbody></table></div><div class="muted mt-1">Départage : points (2 victoire, 1 nul) → victoires → différence de manches → moyenne 3 fléchettes → ordre alphabétique.</div>';
    html += '<div class="row-gap mt-2"><button type="button" class="btn btn-sm" onclick="exportChampionship()">Exporter le championnat (JSON)</button>'+(final?'<button type="button" class="btn btn-sm" onclick="newChampionship()">Nouveau championnat</button>':'<button type="button" class="btn btn-sm btn-danger" onclick="cancelChampionship()">Annuler le championnat</button>')+'</div></div>';
    out.innerHTML = html;
  }

  window.sortChampionship = function(key) { if(champSortKey===key) champSortDesc=!champSortDesc; else {champSortKey=key; champSortDesc=key!=='name';} renderChampionship(); };

  window.startChampionshipMatch = function (matchId) {
    var ch=store.championship; if(!ch||ch.status!=='playing') return;
    var pair=null; ch.rounds.forEach(function(r){r.matches.forEach(function(m){if(m.id===matchId) pair=m;});});
    if(!pair||pair.status!=='pending') return;
    var p1=ch.players.filter(function(p){return p.id===pair.player1Id;})[0], p2=ch.players.filter(function(p){return p.id===pair.player2Id;})[0];
    store.startConfig.playMode='competition'; store.startConfig.gameGroup='X01'; store.startConfig.subMode=ch.game; store.startConfig.checkout=ch.checkout; store.startConfig.doubleIn=ch.doubleIn; store.startConfig.sets=1; store.startConfig.legs=1; store.startConfig.randomOrder=false; store.startConfig.selectedPlayers=[{id:p1.id,name:p1.name,isBot:!!p1.isBot},{id:p2.id,name:p2.name,isBot:!!p2.isBot}];
    window.startMatchFromHome();
    store.activeMatch.championshipId=ch.id; store.activeMatch.championshipPairId=pair.id; pair.status='playing';
    saveStore(); renderActiveMatch();
  };

  function recordChampionshipResult(match) {
    var ch=store.championship; if(!ch||ch.id!==match.championshipId) return;
    var pair=null; ch.rounds.forEach(function(r){r.matches.forEach(function(m){if(m.id===match.championshipPairId) pair=m;});});
    if(!pair||pair.status==='done') return;
    var p1=match.players.filter(function(p){return p.id===pair.player1Id;})[0], p2=match.players.filter(function(p){return p.id===pair.player2Id;})[0];
    if(!p1||!p2) return;
    pair.leg1=p1.legsWon; pair.leg2=p2.legsWon; pair.status='done'; pair.date=new Date().toISOString();
    [p1,p2].forEach(function(p){var st=ch.results[p.id]||(ch.results[p.id]={played:0,wins:0,draws:0,losses:0,pointsLeague:0,legsFor:0,legsAgainst:0,darts:0,points:0}); st.played++; st.legsFor+=p.legsWon; st.legsAgainst+=(p===p1?p2.legsWon:p1.legsWon); st.darts+=Number(p.dartsThrownTotal)||0; st.points+=Number(p.pointsScoredTotal)||0;});
    if(pair.leg1>pair.leg2){ch.results[p1.id].wins++;ch.results[p1.id].pointsLeague+=2;ch.results[p2.id].losses++;} else if(pair.leg2>pair.leg1){ch.results[p2.id].wins++;ch.results[p2.id].pointsLeague+=2;ch.results[p1.id].losses++;} else {ch.results[p1.id].draws++;ch.results[p2.id].draws++;ch.results[p1.id].pointsLeague++;ch.results[p2.id].pointsLeague++;}
    var ended=ch.rounds.every(function(r){return r.matches.every(function(m){return m.status==='done'||m.status==='bye';});});
    if(ended){ch.status='done';ch.finalStandings=championshipStandings(ch).map(function(r){return {id:r.id,name:r.name,points:r.points,wins:r.wins,legDiff:r.legDiff,average:Number(r.average.toFixed(2))};}); store.history.unshift({id:ch.id,date:new Date().toISOString(),mode:'Championnat · '+ch.name,status:'done',winnerName:ch.finalStandings[0]?ch.finalStandings[0].name:'—',classification:ch.finalStandings});if(store.history.length>50)store.history.length=50;}
    saveStore();
  }

  window.returnToChampionship = function () { store.activeMatch=null; saveStore(); window.switchTab('home'); if(store.startConfig.playMode!=='competition') window.selectPlayMode('competition'); competitionFormat='league'; renderHomeConfig(); window.scrollTo(0,0); };
  window.newChampionship = function () { store.championship=null; saveStore(); renderChampionship(); };
  window.cancelChampionship = function () { if(!confirm('Annuler ce championnat et supprimer son classement en cours ?')) return; store.championship=null; competitionFormat='league'; saveStore(); renderHomeConfig(); };
  window.exportChampionship = function () { if(!store.championship)return; var blob=new Blob([JSON.stringify(store.championship,null,2)],{type:'application/json'}); var url=URL.createObjectURL(blob); var a=document.createElement('a'); a.href=url; a.download=(store.championship.name||'championnat').replace(/[^a-z0-9_-]+/gi,'_')+'.json'; a.click(); setTimeout(function(){URL.revokeObjectURL(url);},1000); };

  function renderHomeConfig() {
    var cfg = store.startConfig;
    ['training', 'friends', 'competition'].forEach(function (mode) {
      var modeCard = document.getElementById('playMode-' + mode);
      if (modeCard) { modeCard.classList.toggle('active', (cfg.playMode || 'friends') === mode); }
    });
    document.getElementById('groupBtn-X01').classList.toggle('active', cfg.gameGroup === 'X01');
    document.getElementById('groupBtn-CRICKET').classList.toggle('active', cfg.gameGroup === 'CRICKET');
    document.getElementById('groupBtn-OTHER').classList.toggle('active', cfg.gameGroup === 'OTHER');

    var grid = document.getElementById('homeConfigGrid');
    if (cfg.playMode === 'competition' && store.championship && store.championship.status === 'playing') { competitionFormat = 'league'; }
    var leagueMode = cfg.playMode === 'competition' && competitionFormat === 'league';
    document.getElementById('competitionFormat').style.display = cfg.playMode === 'competition' ? '' : 'none';
    document.getElementById('formatBracketBtn').classList.toggle('active', !leagueMode);
    document.getElementById('formatLeagueBtn').classList.toggle('active', leagueMode);
    document.getElementById('championshipPanel').style.display = leagueMode ? '' : 'none';
    document.getElementById('homeConfigGrid').style.display = leagueMode ? 'none' : '';
    document.getElementById('homeStartButton').style.display = leagueMode ? 'none' : '';
    var playerCard = document.getElementById('homeSelectedPlayers').closest('.card');
    if (playerCard) { playerCard.style.display = leagueMode ? '' : ''; }
    if (cfg.gameGroup === 'X01') {
      grid.innerHTML =
        '<div class="config-box"><div class="config-box-title">Points</div><button type="button" class="config-val-btn" onclick="cycleConfigOption(\'points\')">' + cfg.subMode + '</button></div>' +
        '<div class="config-box"><div class="config-box-title">Check-Out</div><button type="button" class="config-val-btn ' + (cfg.checkout === 'Double' ? 'alt' : '') + '" onclick="cycleConfigOption(\'checkout\')">' + cfg.checkout + '</button></div>' +
        '<div class="config-box"><div class="config-box-title">Sets</div><button type="button" class="config-val-btn" onclick="cycleConfigOption(\'sets\')">' + cfg.sets + '</button></div>' +
        '<div class="config-box"><div class="config-box-title">Legs</div><button type="button" class="config-val-btn" onclick="cycleConfigOption(\'legs\')">' + cfg.legs + '</button></div>';
    } else if (cfg.gameGroup === 'CRICKET') {
      grid.innerHTML =
        '<div class="config-box"><div class="config-box-title">Mode</div><button type="button" class="config-val-btn">Standard</button></div>' +
        '<div class="config-box"><div class="config-box-title">Sets</div><button type="button" class="config-val-btn" onclick="cycleConfigOption(\'sets\')">' + cfg.sets + '</button></div>';
    } else {
      var labelMode = OTHER_MODE_LABELS[cfg.subMode] || cfg.subMode;
      grid.innerHTML =
        '<div class="config-box" style="grid-column:span 2;"><div class="config-box-title">Mode</div><button type="button" class="config-val-btn" onclick="cycleConfigOption(\'otherMode\')">' + labelMode + '</button></div>';
    }

    document.getElementById('randomOrderCheck').checked = !!cfg.randomOrder;
    renderSelectedPlayers();
    renderChampionship();
  }

  window.toggleRandomOrder = function (checked) {
    store.startConfig.randomOrder = !!checked;
    saveStore();
  };

  function selectedPlayerExists(player) {
    var id = player && player.id;
    var name = String(player && player.name || '').trim().toLocaleLowerCase();
    return (store.startConfig.selectedPlayers || []).some(function (p) {
      return (id && p.id === id) || (name && String(p.name || '').trim().toLocaleLowerCase() === name);
    });
  }

  function showPickerWarning(message) {
    var el = document.getElementById('pickerWarning');
    if (el) { el.textContent = message || ''; }
  }

  window.addBotPlayer = function () {
    var bots = store.startConfig.selectedPlayers.filter(function (p) { return p.isBot; });
    var num = bots.length + 1;
    while (selectedPlayerExists({ name: 'Bot ' + num })) { num += 1; }
    store.startConfig.selectedPlayers.push({
      id: 'bot_' + Date.now() + '_' + num,
      name: 'Bot ' + num,
      isBot: true
    });
    saveStore();
    renderSelectedPlayers();
  };

  window.removeSelectedPlayer = function (idx) {
    store.startConfig.selectedPlayers.splice(idx, 1);
    saveStore();
    renderSelectedPlayers();
  };

  function renderSelectedPlayers() {
    var list = document.getElementById('homeSelectedPlayers');
    var arr = uniqueSelectedPlayers(store.startConfig.selectedPlayers);
    store.startConfig.selectedPlayers = arr;
    if (arr.length === 0) {
      list.innerHTML = '<div class="muted">Ajoutez au moins un joueur ou un bot.</div>';
      return;
    }
    list.innerHTML = arr.map(function (p, i) {
      return '<div class="selected-item">' +
        '<span>' + escapeHtml(p.name) + (p.isBot ? ' <span class="badge">BOT</span>' : '') + ' <span class="elo-badge">ELO ' + getPlayerElo(p) + '</span></span>' +
        '<button type="button" class="btn btn-sm btn-danger" onclick="removeSelectedPlayer(' + i + ')">✕</button>' +
        '</div>';
    }).join('');
  }

  window.openPlayerPicker = function () {
    showPickerWarning('');
    renderPickerRoster();
    document.getElementById('playerPickerModal').classList.add('open');
  };

  window.closePlayerPicker = function () {
    document.getElementById('playerPickerModal').classList.remove('open');
  };

  function renderPickerRoster() {
    var wrap = document.getElementById('pickerRosterList');
    if (!store.roster.length) {
      wrap.innerHTML = '<div class="muted">Aucun joueur enregistré.</div>';
      return;
    }
    wrap.innerHTML = store.roster.map(function (pl) {
      var already = selectedPlayerExists(pl);
      return '<div class="selected-item">' +
        '<span>' + escapeHtml(pl.name) + ' <span class="elo-badge">ELO ' + getPlayerElo(pl) + '</span></span>' +
        '<button type="button" class="btn btn-sm btn-primary" ' + (already ? 'disabled aria-disabled="true" title="Déjà dans cette partie"' : '') + ' onclick="pickRosterPlayer(\'' + pl.id + '\')">' + (already ? 'Ajouté' : 'Choisir') + '</button>' +
        '</div>';
    }).join('');
  }

  window.pickRosterPlayer = function (id) {
    var found = null;
    for (var i = 0; i < store.roster.length; i++) {
      if (store.roster[i].id === id) { found = store.roster[i]; break; }
    }
    if (!found) { return; }
    if (selectedPlayerExists(found)) {
      showPickerWarning(found.name + ' est déjà dans cette partie.');
      return;
    }
    store.startConfig.selectedPlayers.push({
      id: found.id,
      name: found.name,
      isBot: false
    });
    saveStore();
    renderSelectedPlayers();
    closePlayerPicker();
  };

  window.createAndPickPlayer = function () {
    var inp = document.getElementById('quickNewPlayerInput');
    var val = (inp.value || '').trim();
    if (!val) { return; }
    if (selectedPlayerExists({ name: val })) {
      showPickerWarning(val + ' est déjà dans cette partie.');
      return;
    }
    var existing = store.roster.filter(function (pl) { return String(pl.name || '').trim().toLocaleLowerCase() === val.toLocaleLowerCase(); })[0];
    if (existing) {
      if (selectedPlayerExists(existing)) {
        showPickerWarning(existing.name + ' est déjà dans cette partie.');
        renderPickerRoster();
        return;
      }
      store.startConfig.selectedPlayers.push({ id: existing.id, name: existing.name, isBot: false });
      inp.value = '';
      saveStore(); renderSelectedPlayers(); closePlayerPicker();
      return;
    }
    var newPl = { id: 'pl_' + Date.now(), name: val, elo: 1000 };
    store.roster.push(newPl);
    store.startConfig.selectedPlayers.push({
      id: newPl.id,
      name: newPl.name,
      isBot: false
    });
    inp.value = '';
    saveStore();
    renderSelectedPlayers();
    closePlayerPicker();
  };

  /* Démarrage et logique de partie (avec Killer +3 / -3 et Autokill) */
  window.startMatchFromHome = function () {
    if (botTimerHandle) { clearTimeout(botTimerHandle); botTimerHandle = null; }
    var selected = [];
    var seenPlayerIds = Object.create(null);
    var seenPlayerNames = Object.create(null);
    (store.startConfig.selectedPlayers || []).forEach(function (pl) {
      var idKey = pl.id ? String(pl.id) : '';
      var nameKey = String(pl.name || '').trim().toLocaleLowerCase();
      if ((idKey && seenPlayerIds[idKey]) || (nameKey && seenPlayerNames[nameKey])) { return; }
      if (idKey) { seenPlayerIds[idKey] = true; }
      if (nameKey) { seenPlayerNames[nameKey] = true; }
      selected.push(pl);
    });
    if (selected.length === 0) {
      selected.push({ id: 'p_solo_1', name: 'Joueur 1', isBot: false });
    }
    if (store.startConfig.randomOrder) {
      for (var i = selected.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = selected[i];
        selected[i] = selected[j];
        selected[j] = tmp;
      }
    }

    var cfg = store.startConfig;
    var modeType = cfg.gameGroup === 'X01' ? 'X01' : (cfg.gameGroup === 'CRICKET' ? 'CRICKET' : cfg.subMode);
    var startPts = modeType === 'X01' ? parseInt(cfg.subMode, 10) || 501 : 0;
    if (modeType === 'KILLER' && selected.length < 2) { alert('Le Killer nécessite au moins 2 joueurs.'); return; }
    if (modeType === 'KILLER' && selected.length > 20) { alert('Le Killer accepte au maximum 20 joueurs pour attribuer un numéro unique à chacun.'); return; }

    var availNums = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20];
    for (var a = availNums.length - 1; a > 0; a--) {
      var b = Math.floor(Math.random() * (a + 1));
      var t = availNums[a]; availNums[a] = availNums[b]; availNums[b] = t;
    }

    var players = selected.map(function (p, idx) {
      return {
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        score: modeType === 'X01' ? startPts : (modeType === 'BOBS27' ? 27 : 0),
        hasStarted: !(modeType === 'X01' && cfg.doubleIn),
        killerNum: availNums[idx % availNums.length],
        killerMeter: 0,
        killerSelfHit: false,
        clockTarget: 1,
        elim: false,
        finished: false,
        rank: null,
        legsWon: 0,
        setsWon: 0,
        dartsThrownTotal: 0,
        pointsScoredTotal: 0,
        checkoutAttempts: 0,
        checkoutHits: 0,
        doubleAttempts: 0,
        doubleHits: 0,
        finish180: 0, finish140: 0, finish100: 0,
        _turnScores: [],
        bestCheckout: 0,
        bestTurn: 0,
        _turnPtsAcc: 0,
        _checkoutEligible: false,
        _checkoutCounted: false,
        _roundHit: {},
        _roundPts: 0,
        _roundHitDouble: false,
        marks: { 15: 0, 16: 0, 17: 0, 18: 0, 19: 0, 20: 0, 25: 0 }
      };
    });

    store.activeMatch = {
      id: 'm_' + Date.now(),
      date: new Date().toISOString(),
      modeType: modeType,
      startPoints: startPts,
      checkout: cfg.checkout,
      doubleIn: !!cfg.doubleIn,
      sets: cfg.sets,
      legs: cfg.legs,
      legsToWin: Math.ceil((cfg.legs || 1) / 2),
      setsToWin: Math.ceil((cfg.sets || 1) / 2),
      legNumber: 1,
      setNumber: 1,
      startingPlayerIdx: 0,
      turnIndex: 0,
      dartsInTurn: 0,
      finCounter: 0,
      status: 'playing',
      lastTurnText: 'Partie démarrée',
      players: players,
      undoStack: [],
      turnDarts: [],
      roundNumber: 1,
      turnsInRound: 0,
      maxRounds: roundModeMaxRounds(modeType),
      replayConfig: JSON.parse(JSON.stringify(cfg)),
      replayPlayers: selected.map(function (pl) { return { id: pl.id, name: pl.name, isBot: !!pl.isBot }; })
    };

    multiplier = 1;
    saveStore();
    showActiveMatchScreen();
  };

  function showActiveMatchScreen() {
    currentTabName = 'game';
    document.body.classList.add('game-playing');
    var panels = document.querySelectorAll('.tab-panel');
    for (var i = 0; i < panels.length; i++) {
      panels[i].style.display = 'none';
    }
    document.getElementById('tab-game').style.display = '';
    renderNumpad();
    renderActiveMatch();
  }

  window.quitMatchToHome = function () {
    stopLocalCamera();
    if (botTimerHandle) { clearTimeout(botTimerHandle); botTimerHandle = null; }
    var wasChampionshipMatch = store.activeMatch && store.activeMatch.championshipId;
    if (store.activeMatch && store.activeMatch.status === 'playing') {
      store.activeMatch.status = 'aborted';
      recordHistoryIfNeeded(store.activeMatch);
    }
    var wasTournamentMatch=store.activeMatch&&store.activeMatch.tournamentId;
    if(wasTournamentMatch&&store.tournament){var abandoned=tournamentMatch(store.tournament,store.activeMatch.tournamentMatchId);if(abandoned&&abandoned.status==='playing')abandoned.status='pending';}
    if (wasChampionshipMatch && store.championship) {
      store.championship.rounds.forEach(function(r){r.matches.forEach(function(mm){if(mm.id===store.activeMatch.championshipPairId && mm.status==='playing') mm.status='pending';});});
    }
    store.activeMatch = null;
    if(wasChampionshipMatch) competitionFormat='league';
    saveStore();
    switchTab('home');
    if(wasChampionshipMatch) renderHomeConfig();
  };

  // ---- Bot (joueur automatique) ----
  var botTimerHandle = null;

  function parseThrowLabel(lbl) {
    if (lbl === 'Bull') { return { seg: 25, mult: 2 }; }
    if (lbl === '25') { return { seg: 25, mult: 1 }; }
    var mm = /^([TD]?)(\d+)$/.exec(lbl);
    if (!mm) { return { seg: 20, mult: 1 }; }
    var mult = mm[1] === 'T' ? 3 : (mm[1] === 'D' ? 2 : 1);
    return { seg: parseInt(mm[2], 10), mult: mult };
  }

  function botPickTarget(m, p) {
    if (m.modeType === 'X01') {
      var dartsLeft = 3 - m.dartsInTurn;
      var combo = getFinishSuggestion(p.score, m.checkout, dartsLeft);
      if (combo && combo.length) { return parseThrowLabel(combo[0]); }
      return { seg: 20, mult: 3 };
    }
    if (m.modeType === 'CRICKET') {
      for (var i = 0; i < CRICKET_NUMS.length; i++) {
        var n = CRICKET_NUMS[i];
        if ((p.marks[n] || 0) < 3) { return { seg: n, mult: 3 }; }
      }
      for (var j = 0; j < CRICKET_NUMS.length; j++) {
        var n2 = CRICKET_NUMS[j];
        var stillOpen = m.players.some(function (op) { return op !== p && (op.marks[n2] || 0) < 3; });
        if (stillOpen) { return { seg: n2, mult: 1 }; }
      }
      return { seg: 20, mult: 1 };
    }
    if (m.modeType === 'KILLER') {
      if (p.killerMeter < 3 && !p.killerSelfHit) { return { seg: p.killerNum, mult: 1 }; }
      var autokill = !!(store.killerOpts && store.killerOpts.autokill);
      if (autokill && (p.killerMeter >= 3 || p.killerSelfHit)) {
        var opp = m.players.filter(function (op) { return op !== p && !op.elim; })[0];
        if (opp) { return { seg: opp.killerNum, mult: 1 }; }
      }
      return { seg: p.killerNum, mult: 1 };
    }
    if (m.modeType === 'AROUND_CLOCK') {
      return { seg: Math.min(20, p.clockTarget), mult: 1 };
    }
    if (m.modeType === 'SHANGHAI') {
      var missing = !p._roundHit[1] ? 1 : (!p._roundHit[2] ? 2 : (!p._roundHit[3] ? 3 : 3));
      return { seg: m.roundNumber, mult: missing };
    }
    if (m.modeType === 'BOBS27') {
      return { seg: m.roundNumber, mult: 2 };
    }
    if (m.modeType === 'HALVE_IT') {
      var t = HALVE_IT_TARGETS[m.roundNumber - 1];
      if (t === 'D') { return { seg: 20, mult: 2 }; }
      if (t === 'T') { return { seg: 20, mult: 3 }; }
      if (t === 'B') { return { seg: 25, mult: 2 }; }
      return { seg: t, mult: 1 };
    }
    return { seg: 20, mult: 3 };
  }

  function botThrowOneDart() {
    var m = store.activeMatch;
    if (!m || m.status !== 'playing') { return; }
    var p = m.players[m.turnIndex];
    if (!p || !p.isBot) { return; }
    var target = botPickTarget(m, p);
    var seg = target.seg, mult = target.mult;
    var roll = Math.random();
    if (roll >= 0.6 && roll < 0.85) { mult = 1; }
    else if (roll >= 0.85) { seg = 0; mult = 1; }
    setMultiplier(mult);
    pressSegment(seg);
  }

  function maybeScheduleBotTurn() {
    var m = store.activeMatch;
    if (!m || m.status !== 'playing') { return; }
    var cur = m.players[m.turnIndex];
    if (!cur || !cur.isBot) { return; }
    if (botTimerHandle) { return; }
    botTimerHandle = setTimeout(function () {
      botTimerHandle = null;
      botThrowOneDart();
    }, 550);
  }

  window.setMultiplier = function (m) {
    multiplier = m;
    document.getElementById('mult1').classList.toggle('active', m === 1);
    document.getElementById('mult2').classList.toggle('active', m === 2);
    document.getElementById('mult3').classList.toggle('active', m === 3);
  };

  var CRICKET_NUMS = [20, 19, 18, 17, 16, 15, 25];
  var HALVE_IT_TARGETS = [20, 19, 18, 17, 16, 15, 'D', 'T', 'B'];

  function roundModeMaxRounds(modeType) {
    if (modeType === 'HIGH_SCORE') { return 10; }
    if (modeType === 'SHANGHAI') { return 7; }
    if (modeType === 'BOBS27') { return 10; }
    if (modeType === 'HALVE_IT') { return 9; }
    return 0;
  }

  function roundTargetLabel(m) {
    var rn = Math.min(m.roundNumber, m.maxRounds || m.roundNumber);
    if (m.modeType === 'SHANGHAI') { return String(rn); }
    if (m.modeType === 'BOBS27') { return 'D' + rn; }
    if (m.modeType === 'HALVE_IT') {
      var t = HALVE_IT_TARGETS[rn - 1];
      if (t === 'D') { return 'un Double'; }
      if (t === 'T') { return 'un Triple'; }
      if (t === 'B') { return 'le Bull'; }
      return String(t);
    }
    return '';
  }

  function renderNumpad() {
    var pad = document.getElementById('numpadGrid');
    var m = store.activeMatch;
    var html = '';
    if (m && m.modeType === 'CRICKET') {
      CRICKET_NUMS.forEach(function (n) {
        html += '<button type="button" class="num-btn" onclick="pressSegment(' + n + ')">' + (n === 25 ? 'BULL' : n) + '</button>';
      });
    } else {
      for (var n = 1; n <= 20; n++) {
        html += '<button type="button" class="num-btn" onclick="pressSegment(' + n + ')">' + n + '</button>';
      }
      html += '<button type="button" class="num-btn" onclick="pressSegment(25)">BULL</button>';
    }
    pad.innerHTML = html;
  }

  function applyKillerRule(match, activePlayer, seg, mult) {
    var autokill = !!(store.killerOpts && store.killerOpts.autokill);
    var sayMsg = '';

    if (seg === activePlayer.killerNum) {
      if (activePlayer.killerMeter < 3 && !activePlayer.killerSelfHit) {
        var prev = activePlayer.killerMeter;
        activePlayer.killerMeter = Math.min(3, activePlayer.killerMeter + mult);
        if (activePlayer.killerMeter >= 3 && prev < 3) {
          sayMsg = activePlayer.name + ' est Killer.';
        }
      } else if (autokill && match.players.some(function (pl) { return pl !== activePlayer && !pl.elim; })) {
        activePlayer.killerSelfHit = true;
        activePlayer.killerMeter -= mult;
        if (activePlayer.killerMeter <= -3) {
          activePlayer.killerMeter = -3;
          activePlayer.elim = true;
          activePlayer.finished = true;
          activePlayer.killerSelfHit = false;
          match.finCounter += 1;
          activePlayer.rank = match.players.length - match.finCounter + 1;
          sayMsg = activePlayer.name + ' éliminé.';
        }
      }
    } else if (activePlayer.killerMeter >= 3 && seg >= 1 && seg <= 20) {
      for (var i = 0; i < match.players.length; i++) {
        var opp = match.players[i];
        if (!opp.elim && opp.killerNum === seg) {
          opp.killerMeter -= mult;
          if (opp.killerMeter <= -3) {
            opp.killerMeter = -3;
            opp.elim = true;
            opp.finished = true;
            opp.killerSelfHit = false;
            match.finCounter += 1;
            opp.rank = match.players.length - match.finCounter + 1;
            sayMsg = opp.name + ' éliminé.';
          }
          break;
        }
      }
    }

    var alive = match.players.filter(function (pl) { return !pl.elim; });
    if (alive.length === 1 && match.players.length > 1) {
      var winPl = alive[0];
      winPl.finished = true;
      winPl.rank = 1;
      match.status = 'done';
      sayMsg = 'Victoire de ' + winPl.name + '.';
    }
    return sayMsg;
  }

  // ---- Suggestions de finish (checkout) ----
  var DART_VALUES = (function () {
    var arr = [];
    for (var n = 1; n <= 20; n++) {
      arr.push({ v: n, label: String(n), isDouble: false });
      arr.push({ v: n * 2, label: 'D' + n, isDouble: true });
      arr.push({ v: n * 3, label: 'T' + n, isDouble: false });
    }
    arr.push({ v: 25, label: '25', isDouble: false });
    arr.push({ v: 50, label: 'Bull', isDouble: true });
    arr.sort(function (a, b) { return b.v - a.v; });
    return arr;
  })();

  function tryFinishCombo(score, checkoutMode, dartsLeft) {
    if (score <= 0) { return null; }
    if (dartsLeft === 1) {
      for (var i = 0; i < DART_VALUES.length; i++) {
        var d = DART_VALUES[i];
        if (d.v === score && (checkoutMode !== 'Double' || d.isDouble)) {
          return [d.label];
        }
      }
      return null;
    }
    for (var j = 0; j < DART_VALUES.length; j++) {
      var dj = DART_VALUES[j];
      var rem = score - dj.v;
      if (rem <= 0) { continue; }
      var sub = tryFinishCombo(rem, checkoutMode, dartsLeft - 1);
      if (sub) { return [dj.label].concat(sub); }
    }
    return null;
  }

  function getFinishSuggestion(score, checkoutMode, dartsLeft) {
    for (var k = 1; k <= dartsLeft; k++) {
      var combo = tryFinishCombo(score, checkoutMode, k);
      if (combo) { return combo; }
    }
    return null;
  }

  function renderFinishSuggestion() {
    var el = document.getElementById('finishSuggestion');
    if (!el) { return; }
    var m = store.activeMatch;
    var p = m && m.status === 'playing' ? m.players[m.turnIndex] : null;
    if (!m || !p || m.modeType !== 'X01' || p.score <= 0 || p.score > 170) { el.style.display = 'none'; return; }
    var dartsLeft = 3 - m.dartsInTurn;
    var combo = getFinishSuggestion(p.score, m.checkout, dartsLeft);
    if (!combo) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.innerHTML = '<div class="checkout-head"><span class="checkout-target" aria-hidden="true">◎</span><div><span class="checkout-kicker">TRAJECTOIRE DE SORTIE</span><strong class="checkout-route-text">' + combo.map(escapeHtml).join('  →  ') + '</strong><span class="checkout-caption">' + escapeHtml(p.name) + ' · ' + p.score + ' points · ' + (m.checkout === 'Double' ? 'double obligatoire' : 'sortie libre') + '</span></div></div><div class="checkout-routes">' + combo.map(function(label, index) { return '<button type="button" class="checkout-dart" aria-label="Jouer ' + escapeHtml(label) + '" onclick="enterSuggestedDart(' + JSON.stringify(label) + ')">' + escapeHtml(label) + (index === combo.length - 1 ? ' · sortie' : '') + '</button>'; }).join('') + '</div>';
el.classList.remove('checkout-arrive'); void el.offsetWidth; el.classList.add('checkout-arrive');
  }

  window.enterSuggestedDart = function(label) {
    var dart = parseThrowLabel(label);
    multiplier = dart.mult;
    window.pressSegment(dart.seg);
  };

  // ---- Fin de manche / set en X01 ----
  function finalizeX01Leg(m, winner) {
    winner.legsWon += 1;
    var total = m.players.length;
    var setWon = winner.legsWon >= m.legsToWin;
    var matchWon = false;
    if (setWon) {
      winner.setsWon += 1;
      for (var i = 0; i < total; i++) { m.players[i].legsWon = 0; }
      matchWon = winner.setsWon >= m.setsToWin;
    }
    if (matchWon) {
      winner.finished = true;
      winner.rank = ++m.finCounter;
      m.status = 'done';
      m.lastTurnText = 'Victoire de ' + winner.name + ' !';
      recordX01Turn(m, winner);
      recordHistoryIfNeeded(m);
      return 'Game shot ! Victoire de ' + winner.name;
    }
    // la partie continue : nouvelle manche (et nouveau set si besoin)
    for (var j = 0; j < total; j++) {
      m.players[j].score = m.startPoints;
      m.players[j].hasStarted = !m.doubleIn;
    }
    if (setWon) {
      m.setNumber += 1;
      m.legNumber = 1;
      m.lastTurnText = 'Set remporté par ' + winner.name;
    } else {
      m.legNumber += 1;
      m.lastTurnText = 'Manche remportée par ' + winner.name;
    }
    m.startingPlayerIdx = (m.startingPlayerIdx + 1) % total;
    m.turnIndex = m.startingPlayerIdx;
    m.dartsInTurn = 0;
    return setWon ? ('Set pour ' + winner.name) : ('Manche pour ' + winner.name);
  }

  function pushUndoSnapshot(m) {
    m.undoStack = Array.isArray(m.undoStack) ? m.undoStack : [];
    m.undoStack.push(JSON.stringify({
      players: m.players, turnIndex: m.turnIndex, dartsInTurn: m.dartsInTurn,
      finCounter: m.finCounter, status: m.status, lastTurnText: m.lastTurnText,
      legNumber: m.legNumber, setNumber: m.setNumber, startingPlayerIdx: m.startingPlayerIdx,
      roundNumber: m.roundNumber, turnsInRound: m.turnsInRound,
      turnDarts: Array.isArray(m.turnDarts) ? m.turnDarts : [],
      recentX01Turns: Array.isArray(m.recentX01Turns) ? m.recentX01Turns : [],
      celebration180Until: Number(m._celebrate180Until) || 0,
      evening: JSON.parse(JSON.stringify(eveningState())),
      tournament: JSON.parse(JSON.stringify(store.tournament)), tournamentHistory: JSON.parse(JSON.stringify(store.tournamentHistory || [])),
      eveningRecorded: !!m._eveningRecorded, eveningBonusRecorded: !!m._eveningBonusRecorded,
      recorded: !!m._recorded, eloUpdated: !!m._eloUpdated
    }));
  }

  window.pressSegment = function (seg) {
    var m = store.activeMatch;
    if (!m || m.status !== 'playing') { return; }

    pushUndoSnapshot(m);
    var p = m.players[m.turnIndex];
    if (m.dartsInTurn === 0) { m.turnDarts = []; }
    p.dartsThrownTotal = (Number(p.dartsThrownTotal) || 0) + 1;
    var multUsed = (seg === 25 && multiplier === 3) ? 2 : multiplier;
    var dartLabel = seg === 0 ? '0' : (seg === 25 ? (multUsed === 2 ? 'Bull' : '25') : (multUsed === 3 ? 'T' : (multUsed === 2 ? 'D' : '')) + seg);
    var dartPoints = seg * multUsed;
    if (m.modeType !== 'X01' && seg > 0) { playSfx('hit'); }
    if (m.modeType === 'X01' && m.checkout === 'Double' && multUsed === 2) {
      p.doubleAttempts = (p.doubleAttempts || 0) + 1;
      if (seg > 0) { p.doubleHits = (p.doubleHits || 0) + 1; }
    }
    m.turnDarts = Array.isArray(m.turnDarts) ? m.turnDarts : [];
    m.turnDarts.push({ label: dartLabel, points: dartPoints, seg: seg, multiplier: multUsed });
    if (m.turnDarts.length > 3) { m.turnDarts = m.turnDarts.slice(-3); }
    if (m.dartsInTurn === 0 && m.modeType !== 'X01') { p._turnPtsAcc = 0; }

    if (m.dartsInTurn === 0) {
      p._turnPtsAcc = 0;
      p._turnStatRecorded = false;
      p._turnStartScore = p.score;
      p._checkoutEligible = (m.modeType === 'X01' && p.score <= 170);
      p._checkoutCounted = false;
      p._roundHit = {};
      p._roundPts = 0;
      p._roundHitDouble = false;
    }

    var pts = dartPoints;
    var spoken = '';
    var turnFinished = false;
    var x01VolleyEnded = false;

    if (m.modeType === 'KILLER') {
      spoken = applyKillerRule(m, p, seg, multUsed);
      m.lastTurnText = p.name + ' : ' + (multUsed === 3 ? 'T' : (multUsed === 2 ? 'D' : '')) + seg + ' (Jauge ' + (p.killerMeter > 0 ? '+' : '') + p.killerMeter + ')';
    } else if (m.modeType === 'X01') {
      if (m.doubleIn && !p.hasStarted && multUsed !== 2) {
        m.lastTurnText = p.name + ' : entrée en double — aucun score';
        spoken = 'Entrée en double';
        turnFinished = false;
      } else {
      if (m.doubleIn && !p.hasStarted && multUsed === 2) { p.hasStarted = true; }
      var nextScore = p.score - pts;
      var isBust = nextScore < 0 || (m.checkout === 'Double' && nextScore === 0 && multUsed !== 2) || (m.checkout === 'Double' && nextScore === 1);
      if (isBust) {
        p.score = p._turnStartScore;
        p.pointsScoredTotal = Math.max(0, (Number(p.pointsScoredTotal) || 0) - (Number(p._turnPtsAcc) || 0));
        p._turnPtsAcc = 0;
        playSfx('bust');
        m.lastTurnText = p.name + ' : Bust — retour à ' + p.score;
        spoken = 'Bust';
        turnFinished = true;
        x01VolleyEnded = true;
      } else {
        p.score = nextScore;
        playSfx('hit');
        p.pointsScoredTotal += pts;
        p._turnPtsAcc += pts;
        m.lastTurnText = p.name + ' : ' + pts + ' (reste ' + p.score + ')';
        spoken = String(p.score);
        if (p.score === 0) {
          var checkoutValue = p._turnStartScore || pts;
          if (checkoutValue > (p.bestCheckout || 0)) { p.bestCheckout = checkoutValue; }
          if (p._checkoutEligible && !p._checkoutCounted) {
            p.checkoutAttempts += 1; p.checkoutHits += 1; p._checkoutCounted = true;
          }
          if (p._turnPtsAcc > p.bestTurn) { p.bestTurn = p._turnPtsAcc; }
          spoken = finalizeX01Leg(m, p);
          turnFinished = true;
          x01VolleyEnded = true;
        }
      }
      if (p._checkoutEligible && !p._checkoutCounted && (isBust || m.dartsInTurn + 1 >= 3)) {
        p.checkoutAttempts += 1; p._checkoutCounted = true;
      }
      }
    } else if (m.modeType === 'AROUND_CLOCK') {
      if (seg === p.clockTarget) {
        p.clockTarget += 1;
        m.lastTurnText = p.name + ' : cible ' + seg + ' validée';
        spoken = String(p.clockTarget);
        if (p.clockTarget > 20) {
          p.finished = true;
          p.rank = ++m.finCounter;
          m.status = 'done';
          spoken = 'Game shot ! Victoire de ' + p.name;
        }
      } else {
        m.lastTurnText = p.name + ' : visait ' + p.clockTarget + ', touché ' + seg;
      }
    } else if (m.modeType === 'CRICKET') {
      if (CRICKET_NUMS.indexOf(seg) === -1) {
        m.lastTurnText = p.name + ' : Manqué';
        spoken = 'Manqué';
      } else {
        var curMarks = p.marks[seg] || 0;
        var addMarks = multUsed;
        var closingMarks = Math.min(addMarks, 3 - curMarks);
        var overflowMarks = addMarks - closingMarks;
        p.marks[seg] = curMarks + closingMarks;
        var cricketScoreValue = (seg === 25) ? 25 : seg;
        var scoredPts = 0;
        if (overflowMarks > 0) {
          var opponentsOpen = m.players.some(function (op) { return op !== p && !op.finished && (op.marks[seg] || 0) < 3; });
          if (opponentsOpen) {
            scoredPts = overflowMarks * cricketScoreValue;
            p.score += scoredPts;
            p.pointsScoredTotal += scoredPts;
          }
        }
        var cricketLabel = (seg === 25 ? 'Bull' : String(seg)) + ' x' + addMarks;
        m.lastTurnText = p.name + ' : ' + cricketLabel + (scoredPts > 0 ? ' (+' + scoredPts + ')' : '') + ' — score ' + p.score;
        spoken = scoredPts > 0 ? String(scoredPts) : (p.marks[seg] >= 3 ? 'Fermé' : 'Marque');

        var hasClosedAll = function (pl) {
          return CRICKET_NUMS.every(function (nn) { return (pl.marks[nn] || 0) >= 3; });
        };
        var activeCricketPlayers = m.players.filter(function (pl) { return !pl.finished; });
        for (var ci = 0; ci < activeCricketPlayers.length; ci++) {
          var cand = activeCricketPlayers[ci];
          if (hasClosedAll(cand)) {
            var leads = activeCricketPlayers.every(function (op) { return op === cand || cand.score >= op.score; });
            if (leads) {
              cand.finished = true;
              cand.rank = ++m.finCounter;
              m.status = 'done';
              spoken = 'Game shot ! Victoire de ' + cand.name;
              m.lastTurnText = 'Victoire de ' + cand.name + ' !';
              break;
            }
          }
        }
      }
    } else if (m.modeType === 'SHANGHAI') {
      var shTarget = m.roundNumber;
      if (seg === shTarget) {
        p.score += pts;
        p.pointsScoredTotal += pts;
        p._roundHit[multUsed] = true;
        m.lastTurnText = p.name + ' : ' + (multUsed === 3 ? 'Triple ' : (multUsed === 2 ? 'Double ' : '')) + shTarget + ' (+' + pts + ') — score ' + p.score;
        spoken = String(pts);
        if (p._roundHit[1] && p._roundHit[2] && p._roundHit[3]) {
          p.finished = true;
          p.rank = ++m.finCounter;
          m.status = 'done';
          spoken = 'Shanghai ! Victoire de ' + p.name;
          m.lastTurnText = 'SHANGHAI ! Victoire de ' + p.name + ' !';
        }
      } else {
        m.lastTurnText = p.name + ' : raté (cible ' + shTarget + ')';
        spoken = 'Manqué';
      }
    } else if (m.modeType === 'BOBS27') {
      if (seg === m.roundNumber && multUsed === 2) {
        p._roundHitDouble = true;
        m.lastTurnText = p.name + ' : D' + m.roundNumber + ' touché';
        spoken = 'Touché';
      } else {
        m.lastTurnText = p.name + ' : visait D' + m.roundNumber;
        spoken = '';
      }
    } else if (m.modeType === 'HALVE_IT') {
      var hiTarget = HALVE_IT_TARGETS[m.roundNumber - 1];
      var hiVal = 0;
      if (hiTarget === 'D') { if (multUsed === 2) { hiVal = pts; } }
      else if (hiTarget === 'T') { if (multUsed === 3) { hiVal = pts; } }
      else if (hiTarget === 'B') { if (seg === 25) { hiVal = pts; } }
      else if (seg === hiTarget) { hiVal = pts; }
      p._roundPts = (p._roundPts || 0) + hiVal;
      m.lastTurnText = p.name + ' : ' + (hiVal > 0 ? '+' + hiVal + ' ce tour' : 'rien ce tour') + ' (cible ' + roundTargetLabel(m) + ')';
      spoken = hiVal > 0 ? String(hiVal) : '';
    } else {
      p.score += pts;
      m.lastTurnText = p.name + ' : +' + pts + ' (total ' + p.score + ')';
      spoken = String(p.score);
    }

    if (m.modeType !== 'X01') {
      p._turnPtsAcc = (Number(p._turnPtsAcc) || 0) + Math.max(0, Number(pts) || 0);
      if (p._turnPtsAcc > (Number(p.bestTurn) || 0)) { p.bestTurn = p._turnPtsAcc; }
    }
    if (m.status === 'playing') {
      if (!turnFinished) {
        m.dartsInTurn += 1;
        if (m.dartsInTurn >= 3) {
          if (m.modeType === 'X01') { x01VolleyEnded = true; }
          var turnPerformance = Number(p._turnPtsAcc) || 0;
          if (m.modeType === 'X01' && turnPerformance > p.bestTurn) { p.bestTurn = turnPerformance; }
          else if (m.modeType !== 'X01' && turnPerformance > (Number(p.bestTurn) || 0)) { p.bestTurn = turnPerformance; }
          if (m.modeType === 'BOBS27') {
            var dblVal = m.roundNumber * 2;
            if (p._roundHitDouble) { p.score += dblVal; p.pointsScoredTotal += dblVal; }
            else { p.score -= dblVal; }
          } else if (m.modeType === 'HALVE_IT') {
            if ((p._roundPts || 0) > 0) { p.score += p._roundPts; p.pointsScoredTotal += p._roundPts; }
            else { p.score = Math.floor(p.score / 2); }
          }
          if (m.maxRounds) {
            m.turnsInRound = (m.turnsInRound || 0) + 1;
            if (m.turnsInRound >= m.players.length) {
              m.turnsInRound = 0;
              m.roundNumber += 1;
              if (m.roundNumber > m.maxRounds) {
                m.status = 'done';
                if (['HIGH_SCORE', 'BOBS27', 'HALVE_IT', 'SHANGHAI'].indexOf(m.modeType) >= 0) {
                  var roundWinner = m.players.slice().sort(function (a, b) { return Number(b.score) - Number(a.score); })[0];
                  if (roundWinner) { roundWinner.finished = true; roundWinner.rank = 1; }
                }
              }
            }
          }
          if (m.status !== 'playing') { recordHistoryIfNeeded(m); }
          else { advanceTurn(m, false); }
        }
      } else if (m.modeType === 'X01' && m.status === 'playing') {
        if (spoken === 'Bust') { advanceTurn(m, true); }
      } else {
        advanceTurn(m, true);
      }
    } else {
      if (m.modeType === 'X01') { recordX01Turn(m, p); }
      recordHistoryIfNeeded(m);
    }
    if (m.status === 'done' && m._soundWinnerPlayed !== true) { m._soundWinnerPlayed = true; playSfx('winner'); }
    if (m.modeType === 'X01' && x01VolleyEnded) {
      var volleyScore = Math.max(0, Number(p._turnPtsAcc) || 0);
      m.recentX01Turns = Array.isArray(m.recentX01Turns) ? m.recentX01Turns : [];
      m.recentX01Turns.push({ name: p.name, score: volleyScore });
      if (m.recentX01Turns.length > 3) { m.recentX01Turns = m.recentX01Turns.slice(-3); }
      if (volleyScore === 180) {
        spoken = 'Cent quatre-vingts !';
        m._celebrate180Until = Date.now() + 1200;
      } else if (spoken !== 'Bust') {
        spoken = String(volleyScore);
      }
      if (volleyScore === 180) {
        window.setTimeout(function () { document.body.classList.remove('dart-180-state'); }, 1300);
      }
    } else if (m.modeType === 'X01') {
      spoken = '';
    }

    window.setMultiplier(1);
    saveStore();
    renderActiveMatch();
    speakFR(spoken);
  };

  window.missDart = function () {
    pressSegment(0);
  };

  window.nextPlayerTurn = function () {
    var m = store.activeMatch;
    if (!m || m.status !== 'playing') { return; }
    pushUndoSnapshot(m);
    var endingPlayer = m.players[m.turnIndex];
    if (m.modeType === 'X01') {
      var manualVolleyScore = Math.max(0, Number(endingPlayer._turnPtsAcc) || 0);
      m.recentX01Turns = Array.isArray(m.recentX01Turns) ? m.recentX01Turns : [];
      m.recentX01Turns.push({ name: endingPlayer.name, score: manualVolleyScore });
      if (m.recentX01Turns.length > 3) { m.recentX01Turns = m.recentX01Turns.slice(-3); }
    }
    advanceTurn(m, true);
    setMultiplier(1);
    saveStore();
    renderActiveMatch();
  };

  window.undoDart = function () {
    var m = store.activeMatch;
    if (!m || !m.undoStack || m.undoStack.length === 0) { return; }
    var snap = JSON.parse(m.undoStack.pop());
    m.players = snap.players;
    m.turnIndex = snap.turnIndex;
    m.dartsInTurn = snap.dartsInTurn;
    m.finCounter = snap.finCounter;
    m.status = snap.status;
    m.lastTurnText = snap.lastTurnText;
    if (snap.legNumber !== undefined) { m.legNumber = snap.legNumber; }
    if (snap.setNumber !== undefined) { m.setNumber = snap.setNumber; }
    if (snap.startingPlayerIdx !== undefined) { m.startingPlayerIdx = snap.startingPlayerIdx; }
    if (snap.roundNumber !== undefined) { m.roundNumber = snap.roundNumber; }
    if (snap.turnsInRound !== undefined) { m.turnsInRound = snap.turnsInRound; }
    m.turnDarts = Array.isArray(snap.turnDarts) ? snap.turnDarts : [];
    m.recentX01Turns = Array.isArray(snap.recentX01Turns) ? snap.recentX01Turns : [];
    m._celebrate180Until = Number(snap.celebration180Until) || 0;
    if (snap.evening) { store.evening = snap.evening; }
    if (snap.tournament !== undefined) { store.tournament = snap.tournament; }
    if (snap.tournamentHistory) { store.tournamentHistory = snap.tournamentHistory; }
    m._eveningRecorded = !!snap.eveningRecorded;
    m._eveningBonusRecorded = !!snap.eveningBonusRecorded;
    if (m._recorded && !snap.recorded && m._recordUndo) {
      store.history = m._recordUndo.history;
      store.stats = m._recordUndo.stats;
      store.roster = m._recordUndo.roster;
      delete m._recordUndo;
    }
    m._recorded = !!snap.recorded;
    m._eloUpdated = !!snap.eloUpdated;
    setMultiplier(1);
    saveStore();
    renderActiveMatch();
  };

  function recordX01Turn(match, player) {
    if (!match || match.modeType !== 'X01' || !player || player._turnStatRecorded) { return; }
    player._turnStatRecorded = true;
    var score = Math.max(0, Number(player._turnPtsAcc) || 0);
    player._turnScores = Array.isArray(player._turnScores) ? player._turnScores : [];
    player._turnScores.push(score);
    if (score === 180) { player.finish180 = (player.finish180 || 0) + 1; }
    if (score >= 140) { player.finish140 = (player.finish140 || 0) + 1; }
    if (score >= 100) { player.finish100 = (player.finish100 || 0) + 1; }
  }

  function advanceTurn(m, forceNext) {
    if (m.modeType === 'X01') { recordX01Turn(m, m.players[m.turnIndex]); }
    m.dartsInTurn = 0;
    var total = m.players.length;
    for (var step = 1; step <= total; step++) {
      var candIdx = (m.turnIndex + step) % total;
      var cand = m.players[candIdx];
      if (!cand.elim && !cand.finished) {
        m.turnIndex = candIdx;
        return;
      }
    }
    if (forceNext) {
      m.turnIndex = (m.turnIndex + 1) % total;
    }
  }

  function recordHistoryIfNeeded(match) {
    if (!match || match._recorded) { return; }
    match._recordUndo = {
      history: JSON.parse(JSON.stringify(store.history)),
      stats: JSON.parse(JSON.stringify(store.stats)),
      roster: JSON.parse(JSON.stringify(store.roster))
    };
    match._recorded = true;

    var winner = null;
    if (match.modeType === 'KILLER') {
      var killerRanked = match.players.filter(function (pl) { return Number(pl.rank) > 0; });
      winner = killerRanked.filter(function (pl) { return Number(pl.rank) === 1; })[0] || killerRanked.sort(function (a, b) { return Number(b.rank) - Number(a.rank); })[0] || null;
    } else {
      for (var i = 0; i < match.players.length; i++) {
        if (match.players[i].rank === 1) { winner = match.players[i]; break; }
      }
    }
    if (!winner && match.modeType !== 'X01') {
      var sorted = match.players.slice().sort(function (a, b) { return b.score - a.score; });
      if (sorted[0]) { winner = sorted[0]; }
    }

    if (match.status === 'done' && winner && !match._eveningRecorded) { recordEveningWin(winner, 3, 'Victoire', match.modeType === 'X01' ? 'X01 ' + match.startPoints : (OTHER_MODE_LABELS[match.modeType] || match.modeType)); match._eveningRecorded=true; }

    store.history.unshift({
      id: match.id,
      date: match.date,
      mode: match.modeType + (match.modeType === 'X01' ? ' ' + match.startPoints : ''),
      status: match.status,
      winnerName: winner ? winner.name : '—',
      replayConfig: match.replayConfig || null,
      replayPlayers: match.replayPlayers || match.players.map(function(pl){return {id:pl.id,name:pl.name,isBot:!!pl.isBot};}),
      playerStats: match.players.map(function(pl){ return { id:pl.id, name:pl.name, dartsThrownTotal:pl.dartsThrownTotal||0, pointsScoredTotal:pl.pointsScoredTotal||0, turnScores:Array.isArray(pl._turnScores)?pl._turnScores.slice():[], doubleAttempts:pl.doubleAttempts||0, doubleHits:pl.doubleHits||0, finish180:pl.finish180||0, finish140:pl.finish140||0, finish100:pl.finish100||0 }; })
    });
    if (store.history.length > 50) { store.history.length = 50; }

    if (match.status === 'done') {
      if (match.modeType === 'X01' && !match._eloUpdated && winner && !winner.isBot && match.players.filter(function (pl) { return !pl.isBot; }).length > 1) {
        var ratings = match.players.map(function (pl) { return getPlayerElo(pl); });
        var winnerIdx = match.players.indexOf(winner);
        var deltas = match.players.map(function () { return 0; });
        for (var ei = 0; ei < match.players.length; ei++) {
          if (ei === winnerIdx || match.players[ei].isBot) { continue; }
          var expected = 1 / (1 + Math.pow(10, (ratings[ei] - ratings[winnerIdx]) / 400));
          var delta = 24 * (1 - expected);
          deltas[winnerIdx] += delta; deltas[ei] -= delta;
        }
        match.players.forEach(function (pl, pi) {
          if (pl.isBot) { return; }
          var updated = Math.max(0, Math.round(ratings[pi] + deltas[pi]));
          var rosterPlayer = (store.roster || []).filter(function (r) { return (pl.id && r.id === pl.id) || r.name === pl.name; })[0];
          if (rosterPlayer) { rosterPlayer.elo = updated; }
          if (store.stats[pl.name]) { store.stats[pl.name].elo = updated; }
          pl.elo = updated;
        });
        match._eloUpdated = true;
      }
      for (var j = 0; j < match.players.length; j++) {
        var pl = match.players[j];
        if (!store.stats[pl.name]) {
          store.stats[pl.name] = { games: 0, wins: 0, dartsThrown: 0, pointsScored: 0, checkoutAttempts: 0, checkoutHits: 0, bestTurn: 0, bestCheckout: 0, elo: getPlayerElo(pl), byMode: {} };
        }
        var st = store.stats[pl.name];
        st.byMode = st.byMode && typeof st.byMode === 'object' ? st.byMode : {};
        st.games = Number(st.games) || 0; st.wins = Number(st.wins) || 0;
        st.dartsThrown = Number(st.dartsThrown) || 0; st.pointsScored = Number(st.pointsScored) || 0;
        st.checkoutAttempts = Number(st.checkoutAttempts) || 0; st.checkoutHits = Number(st.checkoutHits) || 0;
        st.bestTurn = Number(st.bestTurn) || 0; st.bestCheckout = Number(st.bestCheckout) || 0;
        st.doubleAttempts = Number(st.doubleAttempts) || 0; st.doubleHits = Number(st.doubleHits) || 0;
        st.finish180 = Number(st.finish180) || 0; st.finish140 = Number(st.finish140) || 0; st.finish100 = Number(st.finish100) || 0;
        st.games += 1;
        var isWin = winner && winner.name === pl.name;
        if (isWin) { st.wins += 1; }
        st.dartsThrown += (pl.dartsThrownTotal || 0);
        st.pointsScored += (pl.pointsScoredTotal || 0);
        st.checkoutAttempts += (pl.checkoutAttempts || 0);
        st.checkoutHits += (pl.checkoutHits || 0);
        st.doubleAttempts += (pl.doubleAttempts || 0); st.doubleHits += (pl.doubleHits || 0);
        st.finish180 += (pl.finish180 || 0); st.finish140 += (pl.finish140 || 0); st.finish100 += (pl.finish100 || 0);
        if ((pl.bestTurn || 0) > st.bestTurn) { st.bestTurn = pl.bestTurn; }
        if (match.modeType === 'X01' && (pl.bestCheckout || 0) > (st.bestCheckout || 0)) { st.bestCheckout = pl.bestCheckout; }
        st.elo = pl.elo || getPlayerElo(pl);
        if (!st.byMode[match.modeType]) { st.byMode[match.modeType] = { games: 0, wins: 0, dartsThrown: 0, pointsScored: 0, checkoutAttempts: 0, checkoutHits: 0, bestTurn: 0, bestCheckout: 0, doubleAttempts: 0, doubleHits: 0, finish180: 0, finish140: 0, finish100: 0 }; }
        var stm = st.byMode[match.modeType];
        stm.games = Number(stm.games) || 0; stm.wins = Number(stm.wins) || 0;
        stm.dartsThrown = Number(stm.dartsThrown) || 0; stm.pointsScored = Number(stm.pointsScored) || 0;
        stm.checkoutAttempts = Number(stm.checkoutAttempts) || 0; stm.checkoutHits = Number(stm.checkoutHits) || 0;
        stm.bestTurn = Number(stm.bestTurn) || 0; stm.bestCheckout = Number(stm.bestCheckout) || 0;
        stm.doubleAttempts = Number(stm.doubleAttempts) || 0; stm.doubleHits = Number(stm.doubleHits) || 0;
        stm.finish180 = Number(stm.finish180) || 0; stm.finish140 = Number(stm.finish140) || 0; stm.finish100 = Number(stm.finish100) || 0;
        stm.games += 1;
        if (isWin) { stm.wins += 1; }
        stm.dartsThrown += (pl.dartsThrownTotal || 0);
        stm.pointsScored += (pl.pointsScoredTotal || 0);
        stm.checkoutAttempts += (pl.checkoutAttempts || 0);
        stm.checkoutHits += (pl.checkoutHits || 0);
        stm.doubleAttempts += (pl.doubleAttempts || 0); stm.doubleHits += (pl.doubleHits || 0);
        stm.finish180 += (pl.finish180 || 0); stm.finish140 += (pl.finish140 || 0); stm.finish100 += (pl.finish100 || 0);
        if ((pl.bestTurn || 0) > stm.bestTurn) { stm.bestTurn = pl.bestTurn; }
        if (match.modeType === 'X01' && (pl.bestCheckout || 0) > (stm.bestCheckout || 0)) { stm.bestCheckout = pl.bestCheckout; }
      }
    }
    if (match.status === 'done' && match.championshipId) { recordChampionshipResult(match); }
    if (match.status === 'done' && match.tournamentId) { recordTournamentResult(match); }
  }

  function renderActiveMatch() {
    var m = store.activeMatch;
    if (!m) { return; }
    if (m.status === 'done') { prepareGameResultCard(m); }
    else if (gameResultMatchId === m.id) { gameResultCanvas = null; gameResultMatchId = null; }
    var p = m.players[m.turnIndex];
    var modeLabel = (m.modeType === 'X01') ? ('X01 (' + m.startPoints + ' · ' + (m.checkout === 'Double' ? 'Double Out' : 'Straight Out') + ')') : (OTHER_MODE_LABELS[m.modeType] || m.modeType);
    var legSetInfo = '';
    if (m.modeType === 'X01' && (m.setsToWin > 1 || m.legsToWin > 1)) {
      legSetInfo = (m.setsToWin > 1 ? ' • Set ' + m.setNumber : '') + ' • Manche ' + m.legNumber;
    } else if (m.maxRounds) {
      legSetInfo = ' • Manche ' + Math.min(m.roundNumber, m.maxRounds) + '/' + m.maxRounds + ' (cible ' + roundTargetLabel(m) + ')';
    }
    document.getElementById('gameModeTitle').textContent = modeLabel + legSetInfo + (m.status === 'done' ? ' — Terminée' : '');
    var legSetEl = document.getElementById('matchLegSet');
    if (legSetEl) { legSetEl.textContent = m.modeType === 'X01' ? ('SET ' + (m.setNumber || 1) + ' / ' + (m.sets || 1) + '   ·   MANCHE ' + (m.legNumber || 1) + ' / ' + (m.legs || 1)) : (m.maxRounds ? ('MANCHE ' + Math.min(m.roundNumber, m.maxRounds) + ' / ' + m.maxRounds) : (m.status === 'done' ? 'PARTIE TERMINÉE' : 'MATCH EN COURS')); }
    document.body.classList.toggle('victory-state', m.status === 'done');
    document.body.classList.toggle('dart-180-state', Number(m._celebrate180Until || 0) > Date.now());
    document.body.classList.toggle('bust-state', /\bBust\b/i.test(m.lastTurnText || ''));
    var champReturn = document.getElementById('championshipReturn');
    if (champReturn) { champReturn.style.display = m.championshipId && m.status === 'done' ? '' : 'none'; }
    document.getElementById('gameTurnInfo').textContent = (p ? 'Tour : ' + p.name : '') + ' • ' + (m.lastTurnText || '');
    var replayBox = document.getElementById('gameReplayAction');
    if (replayBox) replayBox.style.display = m.status === 'done' && m.replayConfig ? '' : 'none';
    var shareBox=document.getElementById('gameShareAction'); if(shareBox)shareBox.style.display=m.status==='done'?'':'none';
    renderEveningRanking('eveningRanking');
    renderEveningRanking('gameEveningRanking');
    var dartEl = document.getElementById('turnDarts');
    var historyEl = document.getElementById('x01VolleyHistory');
    if (historyEl) {
      var recentVolleys = Array.isArray(m.recentX01Turns) ? m.recentX01Turns.slice(-3) : [];
      historyEl.style.display = m.modeType === 'X01' && recentVolleys.length ? '' : 'none';
      historyEl.innerHTML = m.modeType === 'X01' && recentVolleys.length
        ? '<span class="volley-history-label">3 dernières volées</span>' + recentVolleys.slice().reverse().map(function (turn) { return '<span class="volley-history-item">' + escapeHtml(turn.name) + ' · ' + (Number(turn.score) === 180 ? '180 !' : Number(turn.score)) + '</span>'; }).join('')
        : '';
    }
    if (dartEl) {
      var darts = Array.isArray(m.turnDarts) ? m.turnDarts : [];
      dartEl.setAttribute('aria-label', darts.length ? 'Fléchettes de la volée : ' + darts.map(function (d, i) { return 'fléchette ' + (i + 1) + ', ' + d.label + ', ' + Number(d.points || 0) + ' points'; }).join('; ') : 'Aucune fléchette jouée dans cette volée');
      dartEl.innerHTML = [0,1,2].map(function (i) {
        var d = darts[i];
        return d ? '<span class="dart-detail" aria-label="Fléchette ' + (i + 1) + ' : ' + escapeHtml(d.label) + ', ' + Number(d.points || 0) + ' points">' + (i + 1) + ': ' + escapeHtml(d.label) + '</span>' : '<span class="dart-detail pending" aria-label="Fléchette ' + (i + 1) + ' en attente">' + (i + 1) + ': —</span>';
      }).join('');
    }

    var board = document.getElementById('gamePlayersBoard');
    board.className = 'players-board layout-' + (store.tv.layout || 'grid');
    board.innerHTML = m.players.map(function (pl, idx) {
      var isAct = idx === m.turnIndex && m.status === 'playing';
      var mainVal = pl.score;
      var subVal = '';
      if (m.modeType === 'KILLER') {
        var sign = pl.killerMeter > 0 ? '+' : '';
        mainVal = sign + pl.killerMeter;
        subVal = 'N° ' + pl.killerNum + (pl.elim ? ' • Éliminé' : (pl.killerMeter >= 3 ? ' • KILLER' : ''));
      } else if (m.modeType === 'AROUND_CLOCK') {
        mainVal = 'Cible ' + Math.min(20, pl.clockTarget);
      } else if (m.modeType === 'X01') {
        var avg3 = Number(pl.dartsThrownTotal) > 0 ? (Number(pl.pointsScoredTotal || 0) / Number(pl.dartsThrownTotal) * 3).toFixed(1) : '—';
        subVal = (m.setsToWin > 1 ? 'Sets ' + pl.setsWon + ' • ' : '') + (m.legsToWin > 1 ? 'Manches ' + pl.legsWon + ' • ' : '') + 'Moy. 3 flèch. ' + avg3;
      }
      return '<div class="player-card ' + (isAct ? 'active' : '') + ' ' + (pl.elim ? 'elim' : '') + '">' +
        '<div class="player-name"><span class="match-player-identity">' + avatarMarkup(pl.name) + '<span>' + escapeHtml(pl.name) + ' <span class="elo-badge">ELO ' + getPlayerElo(pl) + '</span></span></span>' + (pl.rank === 1 ? '<span class="badge">1er</span>' : '') + '</div>' +
        '<div class="player-score score-pop">' + mainVal + '</div>' +
        '<div class="player-meta">' + subVal + '</div>' +
        '</div>';
    }).join('');
    renderCricketBoard(m);
    renderFinishSuggestion();
    maybeScheduleBotTurn();
  }

  function renderCricketBoard(m) {
    var el = document.getElementById('cricketBoard');
    if (!el) { return; }
    if (!m || m.modeType !== 'CRICKET') { el.style.display = 'none'; return; }
    el.style.display = '';
    var markSymbol = function (n) { return n >= 3 ? '⊗' : (n === 2 ? '✕' : (n === 1 ? '／' : '')); };
    var head = '<tr><th>Numéro</th>' + m.players.map(function (pl) { return '<th>' + escapeHtml(pl.name) + '</th>'; }).join('') + '</tr>';
    var rows = CRICKET_NUMS.map(function (num) {
      var label = num === 25 ? 'Bull' : String(num);
      var cells = m.players.map(function (pl) {
        var n = (pl.marks && pl.marks[num]) || 0;
        return '<td class="mark-cell ' + (n >= 3 ? 'closed' : 'open') + '">' + markSymbol(n) + '</td>';
      }).join('');
      return '<tr><td>' + label + '</td>' + cells + '</tr>';
    }).join('');
    el.innerHTML = '<table class="cricket-table"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table>';
  }

  window.toggleCameraPanel = function () {
    var panel = document.getElementById('cameraPanel');
    var show = panel.style.display === 'none';
    panel.style.display = show ? '' : 'none';
    if (!show) { stopLocalCamera(); }
  };

  window.startLocalCamera = function () {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { return; }
      stopLocalCamera();
      navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      }).then(function (stream) {
        camStream = stream;
        var vid = document.getElementById('targetVideo');
        if (vid) { vid.srcObject = stream; }
      }).catch(function () {});
    } catch (e) {}
  };

  window.stopLocalCamera = function () {
    try {
      if (camStream) {
        camStream.getTracks().forEach(function (t) { t.stop(); });
        camStream = null;
      }
      var vid = document.getElementById('targetVideo');
      if (vid) { vid.srcObject = null; }
    } catch (e) {}
  };

  window.setCameraZoom = function (val) {
    var z = parseFloat(val) || 1;
    var vid = document.getElementById('targetVideo');
    if (vid) { vid.style.transform = 'scale(' + z.toFixed(1) + ')'; }
    document.getElementById('camZoomLabel').textContent = z.toFixed(1) + 'x';
  };

  window.addRosterPlayer = function () {
    var inp = document.getElementById('rosterNameInput');
    var val = (inp.value || '').trim();
    if (!val) { return; }
    if (store.roster.some(function (p) { return String(p.name || '').trim().toLocaleLowerCase() === val.toLocaleLowerCase(); })) {
      inp.setCustomValidity('Ce nom existe déjà dans le carnet.'); inp.reportValidity(); return;
    }
    inp.setCustomValidity('');
    store.roster.push({ id: 'pl_' + Date.now(), name: val, elo: 1000 });
    inp.value = '';
    saveStore();
    renderRoster();
  };

  window.deleteRosterPlayer = function (id) {
    store.roster = store.roster.filter(function (p) { return p.id !== id; });
    saveStore();
    renderRoster();
  };

  function renderRoster() {
    var wrap = document.getElementById('rosterList');
    if (!store.roster.length) {
      wrap.innerHTML = '<div class="muted">Aucun joueur enregistré.</div>';
      return;
    }
    wrap.innerHTML = store.roster.map(function (p) {
      return '<div class="selected-item">' +
        '<span>' + escapeHtml(p.name) + ' <span class="elo-badge">ELO ' + getPlayerElo(p) + '</span></span>' +
        '<button type="button" class="btn btn-sm btn-danger" onclick="deleteRosterPlayer(\'' + p.id + '\')">Supprimer</button>' +
        '</div>';
    }).join('');
  }

  window.renderStats = function () {
    var filter = document.getElementById('statsFilterSelect').value;
    var tbody = document.getElementById('statsTableBody');
    var names = Object.keys(store.stats);
    if (!names.length) {
      tbody.innerHTML = '<tr><td colspan="14" class="muted">Aucune statistique enregistrée.</td></tr>'; 
      return;
    }
    var rows = names.map(function (name) {
      var st = store.stats[name];
      var src = st;
      if (filter !== 'ALL') {
        src = (st.byMode && st.byMode[filter]) || { games: 0, wins: 0, dartsThrown: 0, pointsScored: 0, checkoutAttempts: 0, checkoutHits: 0, bestTurn: 0 };
      }
      var g = src.games || 0;
      var w = src.wins || 0;
      var pct = g > 0 ? Math.round((w / g) * 100) : 0;
      var thrown = Number(src.dartsThrown) || 0;
      var scored = Number(src.pointsScored) || 0;
      var avg3 = thrown > 0 ? (scored / thrown * 3).toFixed(1) : '—';
      var finishPct = (src.checkoutAttempts || 0) > 0 ? Math.round((src.checkoutHits || 0) / src.checkoutAttempts * 100) + '%' : '—';
      var bestTurn = (src.bestTurn || 0) > 0 ? src.bestTurn : '—';
      var checkoutSource = filter === 'ALL' ? st : ((st.byMode && st.byMode[filter]) || {});
      var bestCheckout = (checkoutSource.bestCheckout || 0) > 0 ? checkoutSource.bestCheckout : '—';
      var x01src = filter === 'X01' ? src : ((st.byMode && st.byMode.X01) || {});
      var doubles = Number(x01src.doubleAttempts) > 0 ? Math.round((Number(x01src.doubleHits)||0) / Number(x01src.doubleAttempts) * 100) + '%' : '—';
      var recent = store.history.filter(function(h){ return /^X01(?:\s|$)/.test(h.mode||'') && Array.isArray(h.playerStats) && h.playerStats.some(function(q){return q.name===name;}); }).slice(0,5);
      var recentVals = recent.map(function(h){var q=h.playerStats.filter(function(v){return v.name===name;})[0]; var darts=Number(q.dartsThrownTotal)||0; return darts ? (Number(q.pointsScoredTotal)||0)/darts*3 : null;}).filter(function(v){return v!==null;});
      var recentAvg = recentVals.length ? (recentVals.reduce(function(a,b){return a+b;},0)/recentVals.length).toFixed(1) : '—';
      var elo = isFinite(Number(st.elo)) ? Math.round(Number(st.elo)) : getPlayerElo({ name: name });
      return { name: name, elo: elo, bestCheckout: bestCheckout, games: g, wins: w, pct: pct, avg3: avg3, finishPct: finishPct, bestTurn: bestTurn, c180:Number(src.finish180)||0, c140:Number(src.finish140)||0, c100:Number(src.finish100)||0, doubles:doubles, recentAvg:recentAvg };
    }).sort(function (a, b) { return statsEloSortDescending ? b.elo - a.elo || b.wins - a.wins : a.elo - b.elo || b.wins - a.wins; });

    tbody.innerHTML = rows.map(function (r) {
      return '<tr><td>' + escapeHtml(r.name) + '</td><td>' + r.elo + '</td><td>' + r.bestCheckout + '</td><td>' + r.games + '</td><td>' + r.wins + '</td><td>' + r.pct + '%</td>' +
        '<td>' + r.avg3 + '</td><td>' + r.finishPct + '</td><td>' + r.bestTurn + '</td><td>' + r.c180 + '</td><td>' + r.c140 + '</td><td>' + r.c100 + '</td><td>' + r.doubles + '</td><td>' + r.recentAvg + '</td></tr>';
    }).join('');
  };

  window.replayMostRecentGame = function() {
    var h = store.history[0], m = store.activeMatch;
    var cfg = m && m.status === 'done' && m.replayConfig ? m.replayConfig : (h && h.replayConfig);
    var players = m && m.status === 'done' && m.replayPlayers ? m.replayPlayers : (h && h.replayPlayers);
    if (!cfg || !players || !players.length) return;
    store.startConfig = Object.assign({}, store.startConfig, cfg, { selectedPlayers: players.map(function(pl){return {id:pl.id,name:pl.name,isBot:!!pl.isBot};}), randomOrder:false });
    saveStore();
    window.startMatchFromHome();
  };

  function renderHistory() {
    var wrap = document.getElementById('historyList');
    if (!store.history.length) {
      wrap.innerHTML = '<div class="muted">Aucune partie dans l\'historique.</div>';
      return;
    }
    wrap.innerHTML = store.history.map(function (h, index) {
      var dt = new Date(h.date);
      var dateStr = isNaN(dt.getTime()) ? '' : dt.toLocaleDateString('fr-FR') + ' ' + dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      return '<div class="selected-item">' +
        '<div><div>' + escapeHtml(h.mode) + ' <span class="badge">' + h.status.toUpperCase() + '</span></div><div class="muted">' + dateStr + ' • Vainqueur : ' + escapeHtml(h.winnerName) + '</div></div>' +
        (index === 0 && h.replayConfig ? '<button type="button" class="btn btn-sm btn-primary" onclick="replayMostRecentGame()">Rejouer</button>' : '') + '</div>';
    }).join('');
  }

  function syncSettingsForm() {
    document.getElementById('setBrandTitle').value = store.brand.title || '';
    document.getElementById('setBrandSub').value = store.brand.subtitle || '';
    var prev = document.getElementById('setLogoPreview');
    if (store.brand.logoDataUrl) {
      prev.innerHTML = '<img src="' + store.brand.logoDataUrl + '" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">';
    } else {
      prev.textContent = getInitials(store.brand.title);
    }

    document.getElementById('voiceEnabledCheck').checked = !!store.voice.enabled;
    document.getElementById('soundEnabledCheck').checked = !store.sound || store.sound.enabled !== false;
    populateVoiceSelect();
    document.getElementById('killerAutokillCheck').checked = !!(store.killerOpts && store.killerOpts.autokill);

    document.getElementById('customBgColor').value = store.customColors.bg || '#182322';
    document.getElementById('customAccentColor').value = store.customColors.accent || '#70d6a6';
    document.getElementById('customScoreSize').value = store.customColors.scoreSize || 60;
    document.getElementById('customCornerRadius').value = store.customColors.cornerRadius || 14;
    document.getElementById('scoreSizeLabel').textContent = (store.customColors.scoreSize || 60) + ' px';
    document.getElementById('cornerRadiusLabel').textContent = (store.customColors.cornerRadius || 14) + ' px';
    document.querySelectorAll('[data-theme-choice]').forEach(function (el) {
      var active = el.getAttribute('data-theme-choice') === store.ambiance;
      el.classList.toggle('selected', active); el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.getElementById('customThemeEditor').classList.toggle('open', store.ambiance === 'perso');

    document.getElementById('tvFollowThemeCheck').checked = !!store.tv.followPhoneTheme;
    document.getElementById('tvOwnThemeWrap').style.display = store.tv.followPhoneTheme ? 'none' : '';
    document.getElementById('tvThemeSelect').value = AMBIANCES[store.tv.tvTheme] ? store.tv.tvTheme : store.ambiance;
    document.getElementById('tvLayoutSelect').value = store.tv.layout || 'grid';
    document.getElementById('tvShowLogoCheck').checked = store.tv.showLogo !== false;
    document.getElementById('tvShowRulesCheck').checked = store.tv.showRules !== false;
    document.getElementById('tvShowLastTurnCheck').checked = store.tv.showLastTurn !== false;
    document.getElementById('tvShowClockCheck').checked = store.tv.showClock !== false;
  }

  var setLogoEl = document.getElementById('setLogoFile');
  if (setLogoEl) {
    setLogoEl.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      handleLogoUpload(file, function (dataUrl) {
        store.brand.logoDataUrl = dataUrl;
        saveStore();
        renderApp();
        syncSettingsForm();
      });
    });
  }

  window.clearBrandLogo = function () {
    store.brand.logoDataUrl = '';
    saveStore();
    renderApp();
    syncSettingsForm();
  };

  window.saveBrandFromSettings = function () {
    var val = (document.getElementById('setBrandTitle').value || '').trim();
    if (!val) { return; }
    store.brand.title = val;
    store.brand.subtitle = (document.getElementById('setBrandSub').value || '').trim();
    store.brand.onboardingDone = true;
    saveStore();
    renderApp();
  };

  window.updateSoundSettings = function() {
    store.sound = store.sound || {}; store.sound.enabled = !!document.getElementById('soundEnabledCheck').checked; saveStore();
  };

  window.updateVoiceSettings = function () {
    store.voice.enabled = !!document.getElementById('voiceEnabledCheck').checked;
    store.voice.voiceURI = document.getElementById('voiceSelect').value || '';
    saveStore();
  };

  window.updateKillerOpts = function () {
    store.killerOpts.autokill = !!document.getElementById('killerAutokillCheck').checked;
    saveStore();
  };

  window.changeAmbiance = function (ambId) {
    store.ambiance = AMBIANCES[ambId] ? ambId : 'scene';
    if (store.ambiance !== 'perso') { store.customColors.bg = ''; store.customColors.accent = ''; }
    document.documentElement.classList.add('theme-transitioning');
    saveStore(); renderApp(); syncSettingsForm();
    window.setTimeout(function(){ document.documentElement.classList.remove('theme-transitioning'); }, 760);
  };

  window.updateCustomColors = function () {
    store.customColors.bg = document.getElementById('customBgColor').value;
    store.customColors.accent = document.getElementById('customAccentColor').value;
    store.customColors.scoreSize = Number(document.getElementById('customScoreSize').value) || 60;
    store.customColors.cornerRadius = Number(document.getElementById('customCornerRadius').value) || 0;
    document.getElementById('scoreSizeLabel').textContent = store.customColors.scoreSize + ' px';
    document.getElementById('cornerRadiusLabel').textContent = store.customColors.cornerRadius + ' px';
    saveStore(); renderApp();
  };

  window.resetCustomColors = function () {
    store.customColors.bg = '';
    store.customColors.accent = '';
    store.customColors.scoreSize = 60; store.customColors.cornerRadius = 14;
    saveStore(); renderApp(); syncSettingsForm();
  };

  window.updateTvSettings = function () {
    store.tv.followPhoneTheme = !!document.getElementById('tvFollowThemeCheck').checked;
    store.tv.tvTheme = document.getElementById('tvThemeSelect').value;
    store.tv.layout = document.getElementById('tvLayoutSelect').value;
    store.tv.showLogo = !!document.getElementById('tvShowLogoCheck').checked;
    store.tv.showRules = !!document.getElementById('tvShowRulesCheck').checked;
    store.tv.showLastTurn = !!document.getElementById('tvShowLastTurnCheck').checked;
    store.tv.showClock = !!document.getElementById('tvShowClockCheck').checked;
    document.getElementById('tvOwnThemeWrap').style.display = store.tv.followPhoneTheme ? 'none' : '';
    saveStore();
  };

  function renderApp() {
    applyAmbiance(document.documentElement, store.ambiance, store.ambiance === 'perso' ? store.customColors : null);
    renderBrandIntoDom(
      document.getElementById('topBrandLogo'),
      document.getElementById('topBrandTitle'),
      document.getElementById('topBrandSub'),
      true
    );
    renderHomeConfig();
    renderEveningRanking('eveningRanking');
    if (store.activeMatch && store.activeMatch.status === 'playing') {
      document.body.classList.add('game-playing');
      document.querySelectorAll('.tab-panel').forEach(function (panel) { panel.style.display = 'none'; });
      document.getElementById('tab-game').style.display = '';
      renderNumpad();
      renderActiveMatch();
    } else {
      document.body.classList.remove('game-playing');
    }
  }

  function renderTvView() {
    if (window.__tvMode !== true) { return; }
    // Le rendu TV consomme l’état complet reçu sur BroadcastChannel.
    try { var freshTvState=JSON.parse(window.localStorage.getItem(STORAGE_KEY)||'null'); if(freshTvState&&typeof freshTvState==='object')store=freshTvState; } catch(e) {}
    renderEveningRanking('tvEveningRanking');
    // V3 TV look is deliberately fixed and never follows the player's personal theme.
    applyAmbiance(document.documentElement, 'tv_pro', null);
    document.documentElement.style.setProperty('--bg', '#070b12');
    document.documentElement.style.setProperty('--surface', '#111d2c');
    document.documentElement.style.setProperty('--surface-2', '#142235');
    document.documentElement.style.setProperty('--text', '#f5f7fb');
    document.documentElement.style.setProperty('--muted', '#9bb0c7');
    document.documentElement.style.setProperty('--accent', '#5dd7ff');
    document.documentElement.style.setProperty('--border', 'rgba(180,207,235,.18)');

    renderBrandIntoDom(
      document.getElementById('tvBrandLogo'),
      document.getElementById('tvBrandTitle'),
      document.getElementById('tvBrandSub'),
      store.tv.showLogo !== false
    );

    var m = store.activeMatch;
    var rulesEl = document.getElementById('tvRulesBanner');
    var rulesLabel = m ? ((m.modeType === 'X01') ? ('X01 ' + m.startPoints + ' • ' + (m.doubleIn ? 'Double In · ' : '') + (m.checkout === 'Double' ? 'Double Out' : 'Straight Out')) : (OTHER_MODE_LABELS[m.modeType] || m.modeType)) : 'En attente de partie';
    if (m && m.status === 'playing' && m.modeType === 'X01') {
      rulesLabel += ' • Set ' + (m.setNumber || 1) + '/' + (m.sets || 1) + ' • Manche ' + (m.legNumber || 1) + '/' + (m.legs || 1);
    } else if (m && m.maxRounds) { rulesLabel += ' • Manche ' + Math.min(m.roundNumber, m.maxRounds) + '/' + m.maxRounds; }
    rulesEl.textContent = store.tv.showRules === false ? '' : rulesLabel;

    var clockEl = document.getElementById('tvClockLabel');
    clockEl.textContent = store.tv.showClock === false ? '' : new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    var grid = document.getElementById('tvPlayersGrid');
    var tvLayout = ['grid','spotlight','minimal'].indexOf(store.tv.layout) >= 0 ? store.tv.layout : 'grid';
    grid.className = 'tv-grid layout-' + tvLayout;
    var visit = document.getElementById('tvVisitDarts');
    var visitName = document.getElementById('tvVisitPlayer');
    var visitPoints = document.getElementById('tvVisitPoints');
    var checkout = document.getElementById('tvCheckoutBig');
    var checkoutMeta = document.getElementById('tvCheckoutMeta');
    var statsEl = document.getElementById('tvLiveStats');
    var lastEl = document.getElementById('tvLastTurnBox');
    var legSetEl = document.getElementById('tvLegSet');
    var ambient = document.getElementById('tvAmbient');
    var liveBoard = document.getElementById('tvLiveBoard');
    var nowMs = Date.now();
    var title = 'PRÊTS À JOUER';
    var kicker = 'S.L.I.P. · FLÉCHETTES';
    var ambientPlayers = '';
    var format = 'La prochaine rencontre va bientôt commencer';
    var showAmbient = !m;
    var tour=store.tournament;
    if(tour&&tour.status==='done'){title='🏆 '+tour.winnerName+' GAGNE LE TOURNOI';kicker='GAGNANT DU TOURNOI';ambientPlayers=tour.name;format='Félicitations !';showAmbient=true;liveBoard.style.display='none';ambient.style.display='flex';ambient.innerHTML='<div class="tv-ambient-kicker">'+escapeHtml(kicker)+'</div><div class="tv-ambient-title tv-ambient-winner">'+escapeHtml(title)+'</div><div class="tv-ambient-players">'+escapeHtml(ambientPlayers)+'</div><div class="tv-ambient-format">'+escapeHtml(format)+'</div>';return;}
    if(tour&&tour.status==='playing'&&!m){var upcoming=tournamentNextMatch(tour);if(upcoming){var who={};tour.players.forEach(function(p){who[p.id]=p.name;});title='PROCHAIN MATCH';kicker='COMPÉTITION · '+tour.name;ambientPlayers=(who[upcoming.player1Id]||'—')+'  VS  '+(who[upcoming.player2Id]||'—');format=tour.game==='X01'?'X01 '+tour.points:(OTHER_MODE_LABELS[tour.game]||tour.game);showAmbient=true;}}

    if (!m || !m.players || m.players.length === 0) {
      grid.innerHTML = '<div class="card"><div class="muted">Aucune partie en cours.</div></div>';
      legSetEl.textContent = 'EN ATTENTE';
      visitName.textContent = '—'; visit.innerHTML = '<span class="pending">—</span><span class="pending">—</span><span class="pending">—</span>'; visitPoints.innerHTML = '0 <small>points</small>';
      checkout.textContent = '—'; checkoutMeta.textContent = 'En attente d’une partie';
      statsEl.innerHTML = '<div class="tv-stat-row"><span class="tv-stat-name">Aucune statistique live</span></div>';
      lastEl.style.display = 'none';
    } else {
      var isX01 = m.modeType === 'X01';
      var current = m.players[m.turnIndex];
      var vDarts = Array.isArray(m.turnDarts) ? m.turnDarts : [];
      var visitSum = vDarts.reduce(function(sum,d){ return sum + (Number(d.points)||0); },0);
      var matchTitle = isX01 ? ('X01 · ' + m.startPoints) : (OTHER_MODE_LABELS[m.modeType] || m.modeType);
      var playersLine = m.players.map(function(pl){ return pl.name; }).join('  ·  ');
      var formatLine = (m.sets > 1 || m.legs > 1) ? ('AU MEILLEUR DES ' + (m.sets > 1 ? m.sets + ' SETS' : m.legs + ' MANCHES')) : matchTitle;
      if (m.status === 'done') {
        var winner = m.players.filter(function(pl){return pl.rank === 1;})[0] || m.players[0];
        title = winner ? winner.name + ' REMPORTE LA PARTIE' : 'PARTIE TERMINÉE';
        kicker = 'VICTOIRE'; format = formatLine + (winner && isX01 ? ' · ' + (winner.setsWon||0) + ' SET(S) / ' + (winner.legsWon||0) + ' MANCHE(S)' : '');
        ambientPlayers = playersLine; showAmbient = true;
        tvCelebrationKey = m.id + ':' + (winner ? winner.id : 'done');
      } else {
        var transition = (m.lastTurnText === 'Partie démarrée') || /^Manche remportée par |^Set remporté par /.test(m.lastTurnText || '');
        var key = m.id + ':' + (m.legNumber||1) + ':' + (m.setNumber||1) + ':' + (m.lastTurnText||'');
        if (transition && key !== tvAmbientKey) {
          tvAmbientKey = key; tvAmbientUntil = nowMs + 4200;
        }
        if (transition && nowMs < tvAmbientUntil) {
          title = (m.lastTurnText === 'Partie démarrée') ? 'QUE LA PARTIE COMMENCE' : m.lastTurnText.toUpperCase();
          kicker = m.lastTurnText === 'Partie démarrée' ? 'NOUVEAU MATCH' : 'PROCHAINE MANCHE';
          ambientPlayers = playersLine; format = formatLine; showAmbient = true;
        }
      }
      legSetEl.textContent = isX01 ? ('SET ' + (m.setNumber||1) + ' / ' + (m.sets||1) + '   ·   MANCHE ' + (m.legNumber||1) + ' / ' + (m.legs||1)) : (m.maxRounds ? 'MANCHE ' + Math.min(m.roundNumber,m.maxRounds) + ' / ' + m.maxRounds : matchTitle);
      grid.innerHTML = m.players.map(function (pl, idx) {
        var isAct = idx === m.turnIndex && m.status === 'playing';
        var val = m.modeType === 'KILLER' ? ((pl.killerMeter > 0 ? '+' : '') + pl.killerMeter) : (m.modeType === 'AROUND_CLOCK' ? 'Cible ' + Math.min(20, pl.clockTarget) : pl.score);
        var meta = m.modeType === 'KILLER' ? ('N° ' + pl.killerNum + (pl.elim ? ' • Éliminé' : (pl.killerMeter >= 3 ? ' • KILLER' : ''))) : '';
        if (m.modeType === 'CRICKET') {
          var cricketMarks = CRICKET_NUMS.map(function (num) { return (pl.marks && pl.marks[num] >= 3) ? (num === 25 ? 'Bull' : num) : ''; }).filter(Boolean);
          meta = 'Fermés : ' + (cricketMarks.length ? cricketMarks.join(' · ') : 'aucun');
        } else if (isX01) {
          meta = 'Sets ' + (pl.setsWon||0) + '  ·  Manches ' + (pl.legsWon||0) + (pl.rank === 1 ? '  ·  VAINQUEUR' : '');
        }
        return '<div class="player-card ' + (isAct ? 'active' : '') + ' ' + (pl.elim ? 'elim' : '') + '"><div class="player-name"><span>' + escapeHtml(pl.name) + '</span>' + (pl.rank === 1 ? '<span class="badge">VAINQUEUR</span>' : '') + '</div><div class="tv-score">' + escapeHtml(val) + '</div><div class="player-meta">' + escapeHtml(meta) + '</div></div>';
      }).join('');
      visitName.textContent = current ? current.name : '—';
      visit.innerHTML = [0,1,2].map(function(i){var d=vDarts[i];return d?'<span>'+escapeHtml(d.label)+'<br>'+Number(d.points||0)+'</span>':'<span class="pending">—</span>';}).join('');
      visitPoints.innerHTML = visitSum + ' <small>points · ' + vDarts.length + '/3 fléchettes</small>';
      if (isX01 && current && current.score > 0 && current.score <= 170) {
        var route = getFinishSuggestion(current.score, m.checkout, Math.max(1,3-(m.dartsInTurn||0)));
        checkout.textContent = route && route.length ? route.join('  →  ') : '—';
        checkoutMeta.textContent = route && route.length ? ('Sortie de ' + current.score + ' · ' + current.name) : ('Reste ' + current.score + ' · pas de sortie en ' + Math.max(1,3-(m.dartsInTurn||0)) + ' fléchette(s)');
      } else { checkout.textContent = '—'; checkoutMeta.textContent = isX01 ? 'Checkout disponible sous 171' : 'Suggestion disponible en X01'; }
      statsEl.innerHTML = '<div class="tv-stat-row tv-stat-heading"><span></span><span class="tv-stat-value tv-stat-head">MOY / 3</span><span class="tv-stat-value tv-stat-head">MEILLEURE</span><span class="tv-stat-value tv-stat-head">180</span></div>' + m.players.map(function(pl,idx){
        var darts=Number(pl.dartsThrownTotal)||0, points=Number(pl.pointsScoredTotal)||0, avg=darts?points/darts*3:0;
        return '<div class="tv-stat-row '+(idx===m.turnIndex&&m.status==='playing'?'active':'')+'"><span class="tv-stat-name">'+escapeHtml(pl.name)+'</span><span class="tv-stat-value"><b>'+avg.toFixed(1)+'</b></span><span class="tv-stat-value"><b>'+(Number(pl.bestTurn)||0)+'</b></span><span class="tv-stat-value"><b>'+(Number(pl.finish180)||0)+'</b></span></div>';
      }).join('');
      if (store.tv.showLastTurn === false || !m.lastTurnText) { lastEl.style.display='none'; }
      else { lastEl.style.display=''; lastEl.textContent='Dernière fléchette : ' + m.lastTurnText; }
    }
    ambient.style.display = showAmbient ? 'flex' : 'none';
    liveBoard.style.display = showAmbient ? 'none' : 'grid';
    if (showAmbient) {
      ambient.innerHTML = '<div class="tv-ambient-kicker">'+escapeHtml(kicker)+'</div><div class="tv-ambient-title '+(m&&m.status==='done'?'tv-ambient-winner':'')+'">'+escapeHtml(title)+'</div><div class="tv-ambient-players">'+escapeHtml(ambientPlayers)+'</div><div class="tv-ambient-format">'+escapeHtml(format)+'</div>';
    }
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  try {
    if (isTvView) {
      try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen(); } catch (fullscreenError) {}
      document.body.className = 'tv-mode';
      var appEl = document.getElementById('appShell');
      var tvEl = document.getElementById('tvShell');
      if (appEl) appEl.style.display = 'none';
      if (tvEl) tvEl.style.display = 'block';
      renderTvView();
      setInterval(renderTvView, 400);
    } else {
      document.body.className = 'has-bottom-nav';
      var appEl2 = document.getElementById('appShell');
      var tvEl2 = document.getElementById('tvShell');
      if (tvEl2) tvEl2.style.display = 'none';
      if (appEl2) appEl2.style.display = 'block';
      renderApp();
      populateVoiceSelect();
    }
  } catch (e) {
    var safeApp = document.getElementById('appShell');
    if (safeApp && !isTvView) safeApp.style.display = 'block';
  }
  if (isTvView && dartsSync) {
    try { dartsSync.postMessage({ type: 'request-state', version: 26 }); } catch (e) {}
  } else {
    publishGameState();
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      if(window.__slipDartsRefreshing)return;
      navigator.serviceWorker.register('./sw.js?v=26').catch(function () {});
    });
  }
})();
