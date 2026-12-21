(() => {
  'use strict';

  const el = id => document.getElementById(id);
  const game = !!el('gameCanvas');
  const sky = el('winterCanvas');
  const ctx = sky.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || document.documentElement.hasAttribute('data-still');
  const flakes = [];
  const sparks = [];
  const colors = ['#fff0b8', '#ffb4c6', '#d2bdff', '#a8e6ff', '#fff8f3'];
  const crystal = new Path2D('M0 0V-8M-2.4-6 0-4l2.4-2');
  let w, h, frame, lastSky;
  let heavy = false;

  function resizeSky() {
    w = window.innerWidth;
    h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sky.width = w * dpr;
    sky.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(155, Math.max(36, Math.round(w * h / 8400)));
    flakes.length = 0;
    for (let i = 0; i < count; i++) {
      const depth = Math.random();
      flakes.push({
        x: Math.random() * w, y: Math.random() * h, depth,
        drift: Math.random() * Math.PI * 2, radius: 0.8 + depth * 2
      });
    }
    restartSky();
  }

  function burst(x, y, heart = false) {
    const hue = colors[Math.floor(Math.random() * colors.length)];
    const count = heart ? 82 : 54;
    const distance = Math.min(120, w * .2);
    const fixed = still();
    for (let i = 0; i < count; i++) {
      const t = i * 2 * Math.PI / count;
      const r = (.55 + Math.random() * .45) * distance;
      const vx = heart ? distance * (Math.sin(t) ** 3) : Math.cos(t) * r;
      const vy = heart ? distance * (-13 * Math.cos(t) + 5 * Math.cos(2 * t) + 2 * Math.cos(3 * t) + Math.cos(4 * t)) / 16 : Math.sin(t) * r;
      sparks.push({
        x: fixed ? x + vx : x, y: fixed ? y + vy : y,
        vx: vx * 2.25, vy: vy * 2.25, life: 1, decay: .78 + Math.random() * .37,
        tint: i % 3 ? hue : '#fff', radius: 1 + Math.random() * 1.55
      });
    }
    if (sparks.length > 420) sparks.splice(0, sparks.length - 420);
    if (fixed) {
      drawSky(0);
      clearTimeout(burst.hide);
      burst.hide = setTimeout(() => {
        sparks.length = 0;
        drawSky(0);
      }, 950);
    }
  }

  function drawSky(dt) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#f0f8ff';
    ctx.lineCap = 'round';
    const speed = heavy ? 2.5 : 1;
    for (const f of flakes) {
      f.drift += dt * .85;
      f.y += (16 + f.depth * 35) * dt * speed;
      f.x += Math.sin(f.drift) * dt * 19 * speed;
      if (f.y > h + 9) { f.y = -9; f.x = Math.random() * w; }
      if (f.x < -9) f.x = w + 9;
      if (f.x > w + 9) f.x = -9;
      ctx.globalAlpha = .22 + f.depth * .41;
      if (f.depth > .93) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.drift);
        ctx.lineWidth = 1.3;
        for (let i = 0; i < 6; i++) {
          ctx.stroke(crystal);
          ctx.rotate(Math.PI / 3);
        }
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt * s.decay;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      const drag = Math.exp(-1.9 * dt);
      s.vx *= drag;
      s.vy = s.vy * drag + 70 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      ctx.fillStyle = ctx.strokeStyle = s.tint;
      ctx.globalAlpha = s.life;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = s.life * .45;
      ctx.lineWidth = s.radius;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * dt * 4, s.y - s.vy * dt * 4);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function skyLoop(now) {
    if (now - lastSky > 1000 / 45) {
      drawSky(Math.min((now - lastSky) / 1000, .05));
      lastSky = now;
    }
    frame = requestAnimationFrame(skyLoop);
  }

  function restartSky() {
    cancelAnimationFrame(frame);
    sparks.length = 0;
    drawSky(0);
    const toggle = el('snowToggle');
    if (toggle) toggle.hidden = still();
    if (!still() && !document.hidden) {
      lastSky = performance.now();
      frame = requestAnimationFrame(skyLoop);
    }
  }

  addEventListener('resize', resizeSky);
  document.addEventListener('visibilitychange', restartSky);
  reduced.addEventListener('change', restartSky);
  new MutationObserver(restartSky).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-still']
  });
  resizeSky();
  if (game) setupGame();
  else setupNewYear();

  function setupNewYear() {
    function celebrate() {
      burst(w * .22, h * .22);
      setTimeout(() => burst(w * .76, h * .27), 240);
      setTimeout(() => burst(w * .5, h * .19, true), 520);
    }

    const pad = n => String(n).padStart(2, '0');
    let previousYear;
    function updateTime() {
      const now = new Date();
      el('clock').textContent = [now.getHours(), now.getMinutes(), now.getSeconds()].map(pad).join(':');
      const year = now.getFullYear();
      const newYear = now.getMonth() === 0 && now.getDate() === 1;
      // 1 Ocak'ta kutlamayı göster, yeni geri sayıma ertesi gün geç.
      el('countdown').hidden = newYear;
      el('celebration').hidden = !newYear;
      el('targetLabel').textContent = newYear ? `Hoş geldin ${year}` : `${year + 1} yılına kalan zaman`;
      const seconds = newYear ? 0 : Math.ceil((new Date(year + 1, 0, 1) - now) / 1000);
      el('cdDays').textContent = pad(Math.floor(seconds / 86400));
      el('cdHours').textContent = pad(Math.floor(seconds / 3600) % 24);
      el('cdMins').textContent = pad(Math.floor(seconds / 60) % 60);
      el('cdSecs').textContent = pad(seconds % 60);
      if (newYear && year !== previousYear && !still()) celebrate();
      previousYear = year;
    }
    updateTime();
    setInterval(updateTime, 1000);
    document.addEventListener('visibilitychange', updateTime);

    const wishes = [
      'Yeni yılda en çok senin gülüşünü görmek, elini hiç bırakmadan güzel anılar biriktirmek istiyorum.',
      'Kış ne kadar soğuk olursa olsun, yan yanayken içimizin hep sıcacık olduğu bir yıl olsun.',
      'Gözlerinin hep mutluluktan parladığı, bütün dertlerin geride kaldığı tertemiz bir başlangıç olsun.',
      'Yeni yıl sana en sevdiğin lilyumlar kadar zarif, huzurlu ve sürprizlerle dolu günler getirsin.',
      'Takvimler değişse de sana olan sevgim her geçen gün biraz daha büyüyerek devam edecek.',
      'Bu yeni yılda tek dileğim, hangi ay, hangi gün olursa olsun yine seninle olmak.'
    ];
    let wish = 0;
    const note = el('wishText');
    function showWish() {
      note.textContent = wishes[wish];
      el('wishCount').textContent = `${wish + 1} / ${wishes.length}`;
      if (!still()) note.animate([{ opacity: 0, transform: 'translateY(5px)' }, {opacity: 1, transform: 'none'}], 360);
    }
    showWish();
    el('nextWish').addEventListener('click', () => {
      wish = (wish + 1) % wishes.length;
      showWish();
      burst(w * .5, h * .25, true);
    });
    el('fireworkBtn').addEventListener('click', celebrate);
    el('snowToggle').addEventListener('click', e => {
      heavy = !heavy;
      e.currentTarget.setAttribute('aria-pressed', String(heavy));
      e.currentTarget.querySelector('span').textContent = heavy ? 'Karı yavaşlat' : 'Karı hızlandır';
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('button, a, .winter-wish')) burst(e.clientX, e.clientY);
    });

    // Kar taneleri çizimin cam sınırında kalır.
    const globe = el('snowglobe');
    const snow = el('flurry');
    for (let i = 0; i < 98; i++) {
      const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      point.setAttribute('cx', 35 + Math.random() * 330);
      point.setAttribute('cy', 16 + Math.random() * 330);
      point.setAttribute('r', .75 + Math.random() * 1.48);
      point.setAttribute('opacity', .4 + Math.random() * .54);
      snow.appendChild(point);
    }
    let shake;
    globe.addEventListener('click', () => {
      const box = globe.getBoundingClientRect();
      burst(box.left + box.width / 2, box.top + box.height * .35, true);
      if (still()) return;
      shake?.cancel();
      shake = globe.animate([
        { transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' },
        { transform: 'rotate(6deg)' }, { transform: 'rotate(-4deg)' },
        { transform: 'rotate(2deg)' }, { transform: 'rotate(0)' }
      ], { duration: 680, easing: 'ease-in-out' });
      for (const point of snow.children) {
        const offset = (Math.random() - .5) * 156;
        point.getAnimations().forEach(a => a.cancel());
        point.animate([
          { transform: 'translate(0,0)' },
          { transform: `translate(${offset}px,-${40 + Math.random() * 99}px)`, offset: .22 },
          { transform: `translate(${-offset * .35}px,-30px)`, offset: .68 },
          { transform: 'translate(0,0)' }
        ], { duration: 1200 + Math.random() * 2200, easing: 'ease-out' });
      }
    });
    if (!still()) setTimeout(() => burst(w * .18, h * .2), 460);
  }

  function setupGame() {
    // Ses ancak ziyaretçi oyuna dokunduğunda açılır.
    let soundOn = true;
    let audioCtx = null;
    const soundBtn = document.getElementById("soundBtn");

    function ensureAudio() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        try { if (Ctx) audioCtx = new Ctx(); } catch { return; }
      }
      if (audioCtx?.state === "suspended") audioCtx.resume().catch(() => {});
    }

    function playTone(freq, dur = 0.12, type = "sine", vol = 0.14, delay = 0) {
      if (!soundOn || !audioCtx) return;
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + dur);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    function playCatchSound(itemType) {
      if (!soundOn) return;
      ensureAudio();
      if (itemType === "lily") {
        playTone(587, 0.14, "triangle", 0.16, 0);
        playTone(784, 0.16, "triangle", 0.16, 0.06);
        playTone(1046, 0.22, "sine", 0.16, 0.12);
      } else if (itemType === "ice") {
        playTone(880, 0.18, "sine", 0.13, 0);
        playTone(660, 0.22, "sine", 0.12, 0.07);
      } else {
        playTone(520 + Math.random() * 140, 0.11, "sine", 0.13, 0);
      }
    }

    soundBtn.addEventListener("click", () => {
      soundOn = !soundOn;
      soundBtn.querySelector("span").textContent = soundOn ? "Ses açık" : "Ses kapalı";
      soundBtn.setAttribute("aria-pressed", String(soundOn));
      if (soundOn) ensureAudio();
    });

    // Kalp yakalamaca
    const stageWrap = document.getElementById("stageWrap");
    const gCanvas = document.getElementById("gameCanvas");
    const gCtx = gCanvas.getContext("2d");

    const timeEl = document.getElementById("time");
    const scoreEl = document.getElementById("score");
    const bestEl = document.getElementById("best");
    const timeBar = document.getElementById("timeBar");
    const slowBadge = document.getElementById("slowBadge");
    const overlay = document.getElementById("overlay");
    const ovTitle = document.getElementById("ovTitle");
    const ovDesc = document.getElementById("ovDesc");
    const ovLegend = document.getElementById("ovLegend");
    const startBtn = document.getElementById("startBtn");
    const pauseBtn = el('pauseBtn');
    const hintText = document.getElementById("hintText");

    const GAME_DURATION = 30;
    let gw = 400, gh = 340;
    let score = 0;
    let bestScore = 0;
    try { bestScore = Number(localStorage.getItem("tuana_heart_best")) || 0; } catch {}
    bestEl.textContent = bestScore;

    let timeLeft = GAME_DURATION;
    let gameActive = false;
    let paused = false;
    let keyboard = false;
    let gameFrame, lastTime;
    const keys = [...'1234567890'];
    let items = [];
    let bursts = [];
    let floats = [];
    let spawnTimer = 0;
    let slowTimer = 0;
    let combo = 0;

    function resizeGame() {
      const rect = stageWrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const item of items) {
        item.x *= rect.width / gw;
        item.y *= rect.height / gh;
      }
      gw = rect.width;
      gh = rect.height;
      gCanvas.width = gw * dpr;
      gCanvas.height = gh * dpr;
      gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnItem() {
      const roll = Math.random();
      let type = "heart";
      if (roll > 0.88) type = "lily";
      else if (roll > 0.79) type = "ice";

      const size = type === "lily" ? 36 : (type === "ice" ? 32 : 28 + Math.random() * 12);
      const pad = size + 16;
      const baseSpeed = type === "lily"
        ? 115 + Math.random() * 45
        : (type === "ice" ? 95 + Math.random() * 40 : 75 + Math.random() * 65);

      items.push({
        type,
        key: keys.find(key => !items.some(item => item.key === key)),
        x: pad + Math.random() * Math.max(20, gw - pad * 2),
        y: -size,
        size,
        speed: baseSpeed,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 16 + Math.random() * 20,
        rot: (Math.random() - 0.5) * 0.4,
        color: type === "heart"
          ? `hsl(${325 + Math.random() * 32}, 90%, 66%)`
          : (type === "lily" ? "#fbcfe8" : "#38bdf8")
      });
    }

    // Kalp, lilyum ve kar tanesi
    function drawHeartShape(cx, cy, size, color) {
      gCtx.save();
      gCtx.translate(cx, cy);
      const s = size / 2;
      const grad = gCtx.createLinearGradient(0, -s, 0, s);
      grad.addColorStop(0, '#ffd3de');
      grad.addColorStop(.6, color);
      grad.addColorStop(1, '#ce315b');
      gCtx.fillStyle = grad;
      gCtx.shadowBlur = 14;
      gCtx.shadowColor = color;
      gCtx.beginPath();
      gCtx.moveTo(0, s * 0.85);
      gCtx.bezierCurveTo(-s * 2, -s * .44, -s * .53, -s * 1.35, 0, -s * 0.4);
      gCtx.bezierCurveTo(s * .53, -s * 1.35, s * 2, -s * .44, 0, s * .85);
      gCtx.fill();

      // Üst parıltı
      gCtx.shadowBlur = 0;
      gCtx.fillStyle = "rgba(255,255,255,0.4)";
      gCtx.beginPath();
      gCtx.ellipse(-s * 0.36, -s * 0.25, s * 0.18, s * 0.1, -0.5, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.restore();
    }

    // Özel Lilyum Çiçeği Çizimi (merkezli)
    function drawLilyShape(cx, cy, size, rot) {
      gCtx.save();
      gCtx.translate(cx, cy);
      gCtx.rotate(rot);
      gCtx.shadowBlur = 16;
      gCtx.shadowColor = "#f472b6";

      for (let i = 0; i < 6; i++) {
        gCtx.save();
        gCtx.rotate((Math.PI * 2 * i) / 6);
        gCtx.fillStyle = i % 2 === 0 ? "#fbcfe8" : "#ffffff";
        gCtx.beginPath();
        gCtx.moveTo(0, 0);
        gCtx.quadraticCurveTo(-size * .3, -size * .23, 0, -size * .65);
        gCtx.quadraticCurveTo(size * .3, -size * .23, 0, 0);
        gCtx.fill();
        gCtx.restore();
      }
      gCtx.fillStyle = "#fde047";
      gCtx.beginPath();
      gCtx.arc(0, 0, size * 0.14, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.restore();
    }

    // Özel Buz Kristali Çizimi
    function drawIceShape(cx, cy, size, rot) {
      gCtx.save();
      gCtx.translate(cx, cy);
      gCtx.rotate(rot);
      gCtx.strokeStyle = "#7dd3fc";
      gCtx.lineWidth = 2.6;
      gCtx.lineCap = "round";
      gCtx.shadowBlur = 14;
      gCtx.shadowColor = "#38bdf8";

      const r = size * 0.48;
      for (let i = 0; i < 6; i++) {
        gCtx.save();
        gCtx.rotate((Math.PI * i) / 3);
        gCtx.beginPath();
        gCtx.moveTo(0, 0);
        gCtx.lineTo(0, -r);
        gCtx.moveTo(0, -r * 0.62);
        gCtx.lineTo(-r * 0.24, -r * 0.8);
        gCtx.moveTo(0, -r * 0.62);
        gCtx.lineTo(r * 0.24, -r * 0.8);
        gCtx.stroke();
        gCtx.restore();
      }
      gCtx.restore();
    }

    function createBurst(x, y, color, count = 14) {
      if (still()) return;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
        const spd = 65 + Math.random() * 140;
        bursts.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2 + Math.random() * 2.5,
          color,
          alpha: 1
        });
      }
    }

    function addFloatText(x, y, text, color) {
      floats.push({ x, y, text, color, alpha: 1 });
    }

    function checkHit(px, py, key) {
      if (!gameActive) return;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        const hitRadius = it.size * 0.72 + 16; // Mobilde rahat yakalama payı
        const dx = px - it.x;
        const dy = py - it.y;
        if (key ? it.key === key && it.y >= 0 && it.y <= gh : dx * dx + dy * dy <= hitRadius * hitRadius) {
          items.splice(i, 1);
          combo++;
          playCatchSound(it.type);

          if (it.type === "lily") {
            score += 3;
            timeLeft = Math.min(GAME_DURATION + 5, timeLeft + 2);
            createBurst(it.x, it.y, "#fde047", 20);
            addFloatText(it.x, it.y, "+3 · +2 sn", "#ffe0b4");
          } else if (it.type === "ice") {
            score += 2;
            slowTimer = 3.2;
            slowBadge.classList.add("show");
            createBurst(it.x, it.y, "#38bdf8", 18);
            addFloatText(it.x, it.y, "+2 · Ağır çekim", "#acebff");
          } else {
            score += 1;
            createBurst(it.x, it.y, it.color, 12);
            const label = combo >= 5 && combo % 5 === 0 ? `+1 · ${combo} seri` : "+1";
            addFloatText(it.x, it.y, label, "#fbcfe8");
          }

          scoreEl.textContent = score;
          if (score > bestScore) {
            bestScore = score;
            bestEl.textContent = bestScore;
            try { localStorage.setItem("tuana_heart_best", String(bestScore)); } catch {}
          }
          return;
        }
      }
    }

    gCanvas.addEventListener('pointerdown', e => {
      if (!gameActive) return;
      e.preventDefault();
      const rect = gCanvas.getBoundingClientRect();
      checkHit((e.clientX - rect.left) * gw / rect.width, (e.clientY - rect.top) * gh / rect.height);
    });

    document.addEventListener('keydown', e => {
      if (!gameActive || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Escape') pauseGame();
      if (keys.includes(e.key)) {
        keyboard = true;
        checkHit(0, 0, e.key);
      }
    });

    function pauseGame() {
      if (!gameActive) return;
      paused = true;
      gameActive = false;
      cancelAnimationFrame(gameFrame);
      pauseBtn.disabled = true;
      ovTitle.textContent = 'Kısa bir mola';
      ovDesc.textContent = `Kalan süren ${Math.ceil(timeLeft)} saniye.`;
      ovLegend.hidden = true;
      startBtn.textContent = 'Devam et';
      overlay.classList.remove('hidden');
      startBtn.focus({ preventScroll: true });
    }
    pauseBtn.addEventListener('click', pauseGame);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
    addEventListener('pagehide', pauseGame);

    function startGame(event) {
      if (soundOn) ensureAudio();
      if (!paused) {
        score = 0;
        timeLeft = GAME_DURATION;
        combo = 0;
        items = [];
        bursts = [];
        floats = [];
        slowTimer = 0;
        spawnTimer = 0.2;
        scoreEl.textContent = "0";
        timeEl.textContent = GAME_DURATION + "s";
        timeBar.style.transform = 'scaleX(1)';
        slowBadge.classList.remove("show");
      }
      paused = false;
      gameActive = true;
      keyboard = event.detail === 0 || matchMedia('(pointer: fine)').matches;
      pauseBtn.disabled = false;
      overlay.classList.add("hidden");
      hintText.textContent = keyboard ? 'Şekillere tıkla ya da yanlarındaki rakama bas.' : 'Lilyumları kaçırma, her biri 3 puan ve 2 saniye kazandırır.';
      gCanvas.focus({preventScroll:true});
      lastTime = performance.now();
      gameFrame = requestAnimationFrame(loop);
    }

    function endGame() {
      gameActive = false;
      slowBadge.classList.remove("show");

      let note = "Harikasın Tuana, kalbim zaten hep sende.";
      if (score >= 40) note = "İnanılmaz hız! Kalbimin tek sahibi sensin.";
      else if (score >= 25) note = "Süpersin! Lilyumlar kadar güzelsin.";
      else if (score >= 12) note = "Çok tatlı oynadın Tuana, bir tur daha deneyelim mi?";

      ovTitle.textContent = `${score} puan topladın`;
      ovDesc.textContent = note;
      ovLegend.hidden = false;
      ovLegend.textContent = `Rekorun ${bestScore} puan`;
      pauseBtn.disabled = true;
      startBtn.textContent = "Tekrar oyna";
      overlay.classList.remove("hidden");
      startBtn.focus({preventScroll:true});
      hintText.textContent = "İstediğin zaman yeniden oynayabilirsin.";
    }

    startBtn.addEventListener("click", startGame);

    function loop(now) {
      const elapsed = Math.max(0, (now - lastTime) / 1000);
      const dt = Math.min(0.05, elapsed);
      lastTime = now;

      gCtx.clearRect(0, 0, gw, gh);

      if (gameActive) {
        // Süre akışı
        timeLeft -= elapsed;
        if (timeLeft <= 0) {
          timeLeft = 0;
          timeEl.textContent = "0s";
          timeBar.style.transform = "scaleX(0)";
          endGame();
          return;
        } else {
          timeEl.textContent = Math.ceil(timeLeft) + "s";
          timeBar.style.transform = `scaleX(${Math.min(1, timeLeft / GAME_DURATION)})`;
        }

        // Ağır çekim süresi
        let speedFactor = 1;
        if (slowTimer > 0) {
          slowTimer -= elapsed;
          speedFactor = 0.48;
          if (slowTimer <= 0) slowBadge.classList.remove("show");
        }

        // Yeni öğe üretimi
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnItem();
          // Süre ilerledikçe tatlı bir tempo artışı
          const pace = Math.max(0.42, 0.78 - (GAME_DURATION - timeLeft) * 0.01);
          spawnTimer = pace * (0.75 + Math.random() * 0.5);
        }

        // Öğeleri güncelle ve çiz
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.swayPhase += dt * 2.2;
          it.y += it.speed * speedFactor * dt;
          it.x += Math.sin(it.swayPhase) * it.swayAmp * dt * speedFactor;
          it.x = Math.max(it.size, Math.min(gw - it.size, it.x));
          it.rot += dt * (it.type === "heart" ? 0 : 1.1);

          if (it.type === "heart") drawHeartShape(it.x, it.y, it.size, it.color);
          else if (it.type === "lily") drawLilyShape(it.x, it.y, it.size, it.rot);
          else drawIceShape(it.x, it.y, it.size, it.rot);
          if (keyboard && it.key) {
            gCtx.font = '700 15px sans-serif';
            gCtx.fillStyle = '#fff';
            gCtx.fillText(it.key, Math.min(gw-12, it.x + it.size * .65), it.y+5);
          }

          if (it.y > gh + it.size) {
            items.splice(i, 1);
            combo = 0;
          }
        }
      }

      // Patlama kıvılcımları
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += 120 * dt;
        b.alpha -= dt * 1.8;
        if (b.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        gCtx.save();
        gCtx.globalAlpha = b.alpha;
        gCtx.fillStyle = b.color;
        gCtx.beginPath();
        gCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        gCtx.fill();
        gCtx.restore();
      }

      // Uçuşan puan yazıları
      for (let i = floats.length - 1; i >= 0; i--) {
        const f = floats[i];
        f.y -= 52 * dt;
        f.alpha -= dt * 1.25;
        if (f.alpha <= 0) {
          floats.splice(i, 1);
          continue;
        }
        gCtx.save();
        gCtx.globalAlpha = f.alpha;
        gCtx.font = "700 15px 'Nunito Sans', sans-serif";
        gCtx.textAlign = "center";
        gCtx.fillStyle = f.color;
        gCtx.shadowColor = "rgba(0,0,0,0.6)";
        gCtx.shadowBlur = 6;
        gCtx.fillText(f.text, f.x, f.y);
        gCtx.restore();
      }

      gameFrame = requestAnimationFrame(loop);
    }
    addEventListener('resize', resizeGame);
    resizeGame();
  }
})();
