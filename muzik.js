(() => {
  'use strict';
  const song = document.createElement('audio');
  song.id='sarki';
  song.loop=true;
  song.preload='auto';
  song.setAttribute('playsinline','');
  const read = (key, fallback) => {
    try { return localStorage.getItem('tuana_'+key) ?? fallback; } catch { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem('tuana_'+key,String(value)); } catch {}
  };
  let volume = Math.min(1,Math.max(0,Number(read('volume',0.42))||0));
  let muted = read('muted','0')==='1' || volume===0;
  let blocked = false;
  let audioContext, gain;
  song.volume=volume;
  song.muted=muted;
  // iOS'ta bazı tarayıcılar HTMLMediaElement.volume değerini sabit tutar.
  function volumeGraph(){
    if(gain || location.protocol==='file:' || Math.abs(song.volume-volume)<.001)return;
    const Audio=window.AudioContext || window.webkitAudioContext;
    if(!Audio)return;
    try {
      audioContext=new Audio();
      gain=audioContext.createGain();gain.gain.value=volume;
      audioContext.createMediaElementSource(song).connect(gain).connect(audioContext.destination);
    }catch{ gain=null; }
  }
  const svg = path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
  function sync() {
    const state = song.error ? 'Şarkıyı yeniden yükle' : muted||blocked||song.paused ? 'Müziği aç' : 'Müziği sessize al';
    for(const box of document.querySelectorAll('.sound-dock')){
      const toggle=box.querySelector('.song-toggle');
      if (!toggle)continue;
      toggle.title=state;
      toggle.setAttribute('aria-label',state);
      toggle.setAttribute('aria-pressed',String(!muted&&!song.paused&&!blocked));
      const level=Math.round(volume*100);
      box.querySelector('input').value=level;
      box.querySelector('output').textContent='%'+level;
    }
  }
  function play(){
    if(muted)return;
    if(audioContext?.state==='suspended')audioContext.resume().catch(()=>{});
    if(!song.paused&&!blocked)return;
    song.play()?.catch(()=>{
      if(song.paused){blocked=true;sync();}
    });
  }
  song.onplaying=()=>{blocked=false;sync();};
  song.onpause=sync;
  song.onerror=sync;
  song.src='sarki.mp3';
  document.body.prepend(song);
  play();
  function setLevel(level){
    volume=level;
    song.volume=volume;
    volumeGraph();
    if(gain)gain.gain.value=volume;
    muted=!volume;
    song.muted=muted;
    save('volume',volume);save('muted',muted?1:0);
    if(!muted)play();
    sync();
  }
  function dismiss(except){
    document.querySelectorAll('.sound-dock').forEach(box=>{
      if(box===except)return;
      const panel=box.querySelector('.level');
      if(panel){panel.hidden=true;box.querySelector('.level-toggle').setAttribute('aria-expanded','false');}
    });
  }
  function install() {
    for(const box of document.querySelectorAll('.sound-dock')){
      box.innerHTML=`
        <button type="button" class="song-toggle">
          ${svg('M9 18V6l12-3v12M9 10l12-3M9 18a3.4 2.8 0 1 1-6.8 0 3.4 2.8 0 1 1 6.8 0M21 15a3.4 2.8 0 1 1-6.8 0 3.4 2.8 0 1 1 6.8 0')}
          ${svg('M3 9h4l5-4v14L7 15H3Z M16 9l6 6m0-6-6 6')}
        </button>
        <button class="level-toggle" type="button" aria-label="Ses seviyesini ayarla" title="Ses seviyesi" aria-expanded="false">${svg('M5 18v-3M10 18v-7M15 18V7M20 18V3')}</button>
        <div class="level" hidden>
          <label>Ses seviyesi <output></output></label>
          <input type="range" min="0" max="100" aria-label="Müzik ses seviyesi">
        </div>`;
      const panel=box.querySelector('.level'),slider=box.querySelector('input');
      const toggle=box.querySelector('.level-toggle');
      toggle.onclick=()=>{
        panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));
        if(!panel.hidden)slider.focus({preventScroll:true});
      };
      slider.oninput=()=>setLevel(Number(slider.value)/100);
      box.querySelector('.song-toggle').onclick=()=>{
        if(song.error)song.load();
        if(!volume){setLevel(.42);return;}
        muted=!muted&&!blocked&&!song.paused;
        song.muted=muted;save('muted',muted?1:0);
        if(!muted){volumeGraph();play();}
        sync();
      };
    }
    sync();
  }
  function gesture(e){
    const box=e.target.closest?.('.sound-dock');
    if(e.type==='pointerdown')dismiss(box);
    if(e.key==='Escape')dismiss();
    if(!e.target.closest?.('.song-toggle')){
      volumeGraph();play();
    }
  }
  for(const event of ['pointerdown','touchstart','keydown','click','submit']){
    document.addEventListener(event,gesture,{capture:true,passive:true});
  }
  window.addEventListener('pageshow',play);
  window.addEventListener('pagehide',()=>song.pause());
  window.bahceMusic={install,dismiss};
})();

