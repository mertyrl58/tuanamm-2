(() => {
  'use strict';
  const root = document.documentElement;
  const scene = document.createElement('div');
  scene.id = 'scenery';
  scene.setAttribute('aria-hidden', 'true');
  scene.innerHTML = `
    <div class="lake"></div>
    <div class="flare"></div>
    <svg class="moon" viewBox="0 0 110 110">
      <defs><linearGradient id="moonlight" x2=".7" y2="1">
        <stop stop-color="#fff7ce"/><stop offset=".62" stop-color="#fff2c3"/><stop offset="1" stop-color="#ffc88d"/>
      </linearGradient></defs>
      <path d="M69 5 A50 50 0 1 0 103 76 A44 44 0 0 1 69 5Z" fill="url(#moonlight)"/>
      <g fill="#fff4cc">
        <path d="M74 21Q75 35 84 36Q75 37 74 51Q73 37 64 36Q73 35 74 21"/>
        <path d="M92 43Q93 50 98 51Q93 52 92 59Q91 52 86 51Q91 50 92 43"/>
      </g>
    </svg>
    <div class="comet"></div><div class="comet far"></div>
    <img class="lilies west" src="bahce/sol.webp" alt="" width="1100" height="1180">
    <img class="lilies east" src="bahce/sag.webp" alt="" width="1100" height="1180">
    <div class="mist"></div>
    <canvas class="sky-motes"></canvas>`;
  document.body.prepend(scene);
  if (!document.querySelector('link[rel=icon]')) {
    const link = document.createElement('link');
    link.rel = 'icon'; link.href = 'bahce/kalp.svg';
    document.head.append(link);
  }

  // Depolama kapalıysa sayfa, o sekmedeki seçimle çalışmaya devam eder.
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {}
  };
  const motionBtn = document.getElementById('motion');
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
  let motion = read('tuana_motion');
  let still = false;
  function applyMotion() {
    still = motion ? motion === 'off' : prefersStill.matches;
    root.toggleAttribute('data-still', still);
    root.toggleAttribute('data-motion', !still);
    if (motionBtn) {
      motionBtn.setAttribute('aria-pressed', String(!still));
      motionBtn.title = still ? 'Animasyonları oynat' : 'Animasyonları duraklat';
      motionBtn.setAttribute('aria-label', motionBtn.title);
    }
  }
  applyMotion();
  function changeMotion() {
    applyMotion();
    cancelAnimationFrame(frame);
    draw(performance.now(), true);
  }
  motionBtn?.addEventListener('click', () => {
    motion = still ? 'on' : 'off';
    write('tuana_motion', motion);
    changeMotion();
  });
  prefersStill.addEventListener?.('change', changeMotion);

  const canvas = scene.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let width, height, stars, lights, petals, frame, last = 0;
  const ran = (lo, hi) => lo + Math.random() * (hi - lo);
  function resize() {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    width = scene.clientWidth; height = scene.clientHeight;
    canvas.width = width*dpr; canvas.height = height*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const n = Math.min(110, Math.ceil(width * height / 12300));
    stars = Array.from({length:n}, () => ({
      x: Math.random()*width, y: ran(0, height*.66), phase: ran(0,6.28),
      size: Math.random() < .15 ? ran(3,7) : ran(.4,1.6)
    }));
    lights = Array.from({length:Math.max(12, n*.64)}, (_,i) => ({
      x: i%2 ? ran(0, .34) : ran(.66, 1), y:ran(.47,1), size:ran(1,3), phase:ran(0,9)
    }));
    petals = Array.from({length: Math.min(23, Math.max(8, width / 68))}, (_,i) => ({
      x: i%2 ? ran(-.03,.33) : ran(.67,1.03), y:ran(0,1),
      v:ran(12,36), phase:ran(0,6.28), size:ran(.43,1.16)
    }));
    cancelAnimationFrame(frame);
    draw(performance.now(),true);
  }
  const star = new Path2D('M0 -1.4 Q.06 -.08 .9 0 Q.06 .08 0 1.4 Q-.06 .08 -.9 0 Q-.06 -.08 0 -1.4');
  const petal = new Path2D('M-10 0Q-3 -9 11 -1 Q5 6 -3 4 Z');
  const petalLight = ctx.createLinearGradient(-7,-4,6,5);
  petalLight.addColorStop(0,'#ff90bf');petalLight.addColorStop(.58,'#ffcede');petalLight.addColorStop(1,'#e57aaa');
  function draw(ms,force=false) {
    if (!still) frame = requestAnimationFrame(draw);
    if (!force && ms-last < 32) return;
    last=ms;
    const t = ms/1000;
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle = '#fff7c8';
    for(const p of stars) {
      if (Math.abs(p.x-width/2)<Math.min(239,width*.38) && p.y>height*.17) continue;
      ctx.globalAlpha = .55+.44*Math.sin(t*1.4+p.phase);
      if (p.size > 2) {
        ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.size,p.size);ctx.fill(star);ctx.restore();
      } else {
        ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.shadowColor='#ffbb54'; ctx.shadowBlur=9;
    for(const p of lights) {
      const q = p.phase+t*.48;
      ctx.globalAlpha = .56+.4*Math.sin(q*3);
      ctx.beginPath();
      ctx.arc(p.x*width+Math.cos(q)*16,p.y*height+Math.sin(q*1.7)*26,p.size,0,2*Math.PI);
      ctx.fill();
    }
    ctx.shadowBlur=0;
    if (document.body.dataset.scene !== 'winter') {
      ctx.fillStyle=petalLight;
      for(const p of petals) {
        const y=(p.y*(height+60)+t*p.v)%(height+60)-30;
        const x=width*p.x+Math.sin(t*.62+p.phase)*42;
        const shade=Math.abs(x-width/2)<Math.min(215,width*.38) && y>height*.16 && y<height*.76;
        ctx.save();ctx.globalAlpha=shade ? .1 : .37+.35*p.size;ctx.translate(x,y);
        ctx.rotate(-.65+.68*Math.sin(t*.95+p.phase));
        ctx.scale(p.size,p.size*Math.cos(t*1.25+p.phase));ctx.fill(petal);
        ctx.restore();
      }
    }
    ctx.globalAlpha=1;
  }
  window.addEventListener('resize',resize);
  resize();

  function burst(x, y, count=13) {
    if(still || !document.body.animate) return;
    const host = document.querySelector('dialog[open]') || document.body;
    for(let i=0;i<count;i++) {
      const spark = document.createElement('i');
      const a = i/count*Math.PI*2, len = ran(42,139);
      spark.textContent = i%3 ? '✦' : '♥';
      spark.style.cssText = `position:fixed;pointer-events:none;z-index:99;top:${y}px;left:${x}px;color:${i%2 ? '#ffabc7':'#ffe7a8'};font:normal ${ran(10,23)}px Georgia;`;
      host.append(spark);
      const animation = spark.animate([
        {transform:'scale(.5)',opacity:0},
        {opacity:1,offset:.14},
        {transform:`translate(${Math.sin(a)*len}px,${Math.cos(a)*len-40}px) rotate(${ran(-60,60)}deg)`, opacity:0}
      ],{duration:ran(680,1200),easing:'ease-out'});
      animation.onfinish=()=>spark.remove();
    }
  }
  window.bahce = {read,write,burst,get still(){return still;}};
  const music = document.getElementById('music');
  if (!window.AudioContext && !window.webkitAudioContext) {
    music?.remove();
    document.getElementById('soundBtn')?.setAttribute('hidden','');
    return;
  }
  if (!music) return;
  // Yumuşak müzik kutusu. Ses yalnızca dinleyenin seçiminden sonra başlar.
  let audio, bus, echo, timer, index=0, next=0;
  const bars = [
    [50,57,62,66,69,76,74,69], [45,52,61,64,69,73,76,73],
    [47,54,62,66,71,74,73,69], [43,50,59,62,66,71,69,66],
    [50,57,62,69,74,78,76,74], [42,49,61,66,69,73,69,66],
    [43,50,59,62,67,71,69,67], [45,52,61,64,69,73,71,69],
    [47,54,62,66,71,78,81,78], [45,52,61,64,69,76,78,73],
    [43,50,59,62,67,74,71,69], [50,57,62,66,69,76,74,66],
    [40,47,59,64,67,71,74,71], [42,49,57,62,66,69,73,69],
    [43,50,59,62,67,71,69,64], [45,52,61,64,69,73,76,69]
  ];
  function bell(midi, at, volume) {
    const hz=440*2**((midi-69)/12);
    for(const [factor,mix,tail] of [[1,1,3.4],[2,.22,1.15],[3.002,.075,.7]]) {
      const tone=audio.createOscillator(), env=audio.createGain();
      tone.frequency.value=hz*factor;
      env.gain.setValueAtTime(.0001,at);
      env.gain.exponentialRampToValueAtTime(volume*mix,at+.028);
      env.gain.exponentialRampToValueAtTime(.0001,at+tail);
      tone.connect(env).connect(bus);tone.start(at);tone.stop(at+tail+.02);
    }
  }
  function schedule(){
    if (audio.state !== 'running') return;
    if(next<audio.currentTime) next=audio.currentTime+.035;
    while(next < audio.currentTime+.55) {
      const row = bars[Math.floor(index / 8) % bars.length], pos = index % 8;
      if(pos===0) bell(row[4],next+.018,.039);
      bell(row[pos],next,pos<4?.054:.073);
      next += pos%2 ? .305 : .36;index++;
    }
  }
  function label(active) {
    music.setAttribute('aria-pressed',String(active));
    music.querySelector('span').textContent=active?'Müziği kapat':'Müziği aç';
  }
  async function play() {
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        bus=audio.createGain(); bus.gain.value=.66;
        echo=audio.createDelay(); echo.delayTime.value=.335;
        const low=audio.createGain(); low.gain.value=.19;
        bus.connect(audio.destination); bus.connect(echo).connect(low).connect(audio.destination);
      }
      await audio.resume();
      if (audio.state !== 'running') return;
      label(true);schedule();clearInterval(timer);timer=setInterval(schedule,200);
    } catch { music.querySelector('span').textContent='Ses açılamadı'; }
  }
  function stop() {
    clearInterval(timer); if (audio?.state==='running') audio.suspend().catch(()=>{}); label(false);
  }
  music.addEventListener('click', () => {
    if (music.getAttribute('aria-pressed')==='true') stop(); else play();
  });
  document.addEventListener('visibilitychange',()=>{
    if(!audio || music.getAttribute('aria-pressed')!=='true') return;
    if(document.hidden) audio.suspend().catch(()=>{}); else audio.resume().catch(()=>{});
  });
  window.addEventListener('pagehide',stop);
})();


