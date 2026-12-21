(() => {
    const heartZone = document.getElementById("heartZone");
    const heartCore = document.getElementById("heartCore");
    const bpmValue = document.getElementById("bpmValue");
    const statusText = document.getElementById("statusText");
    const quoteEl = document.getElementById("quote");
    const hintText = document.getElementById("hintText");
    const soundBtn = document.getElementById("soundBtn");

    // Durum değişkenleri
    let isHolding = false;
    let soundOn = false;
    let audioCtx = null;

    const REST_BPM = 72;
    const PEAK_BPM = 122;
    let bpm = REST_BPM;
    let beatPhase = 0;
    let lubPlayed = false;
    let dubPlayed = false;
    let currentStage = -1;

    // Web Audio API ile yumuşak gerçekçi kalp atışı ("güm-güm") sentezi
    function ensureAudio() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume();
      }
    }

    function playThump(isFirst) {
      if (!soundOn || !audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = "sine";
      const startFreq = isFirst ? 86 : 68;
      const endFreq = isFirst ? 36 : 30;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.13);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(140, now);

      const vol = isFirst ? (isHolding ? 0.42 : 0.28) : (isHolding ? 0.28 : 0.18);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.19);
    }

    soundBtn.addEventListener("click", () => {
      soundOn = !soundOn;
      if (soundOn) {
        ensureAudio();
        soundBtn.querySelector("span").textContent = "Kalp sesi açık"; soundBtn.setAttribute("aria-pressed","true");
        soundBtn.classList.add("active");
      } else {
        soundBtn.querySelector("span").textContent = "Kalp sesi kapalı"; soundBtn.setAttribute("aria-pressed","false");
        soundBtn.classList.remove("active");
      }
    });

    // Kalp atışı görsel darbesi + halka + mobil titreşim
    function pulseHeart(scale, emitRipple) {
      if (bahce.still) return;
      heartCore.style.transform = `scale(${scale})`;
      setTimeout(() => {
        heartCore.style.transform = isHolding ? "scale(1.04)" : "scale(1)";
      }, 130);

      if (emitRipple) {
        const r = document.createElement("div");
        r.className = "ripple";
        heartZone.appendChild(r);
        setTimeout(() => r.remove(), 1100);
        if (isHolding && bpm >= 110) {
          const rect=heartZone.getBoundingClientRect();
          bahce.burst(rect.left+rect.width/2, rect.top+rect.height/2,8);
        }
      }
    }

    // Mesajları nabza göre yumuşakça değiştir
    const stages = [
      { status: "Sakin Ritim", quote: "Sensizken sakin, sadece seni bekliyor…" },
      { status: "Yaklaşıyorsun", quote: "Elini uzattığını hissetti…" },
      { status: "Heyecanlandı", quote: "Sesini duyduğum an böyle hızlanıyor…" },
      { status: "Seninleyken ♥", quote: "İşte yanındayken tam olarak böyle atıyor." }
    ];

    function updateNarrative() {
      let idx = 0;
      if (!isHolding && bpm < 84) idx = 0;
      else if (bpm < 94) idx = 1;
      else if (bpm < 110) idx = 2;
      else idx = 3;

      if (idx !== currentStage) {
        currentStage = idx;
        statusText.textContent = stages[idx].status;
        quoteEl.style.opacity = "0";
        setTimeout(() => {
          quoteEl.textContent = stages[idx].quote;
          quoteEl.style.opacity = "1";
        }, 180);
      }
    }

    // Basılı Tutma Kontrolleri (Mobil + Masaüstü)
    function startHold(e) {
      e.preventDefault();
      if(isHolding) return;
      isHolding = true; heartZone.setAttribute("aria-pressed","true");
      document.body.classList.add("holding");
      hintText.textContent = "Bırakma… kalbim seni hissediyor.";
      if (soundOn) ensureAudio();
    }

    function endHold() {
      if (!isHolding) return; heartZone.setAttribute('aria-pressed','false');
      isHolding = false;
      document.body.classList.remove("holding");
      hintText.innerHTML = "Hissetmek için kalbe <b>basılı tut</b>.";
    }

    heartZone.addEventListener("pointerdown", startHold);
    window.addEventListener("pointerup", endHold);
    window.addEventListener("pointercancel", endHold);
    heartZone.addEventListener("contextmenu", (e) => e.preventDefault());

    // Klavye erişilebilirliği (Space / Enter)
    heartZone.addEventListener("keydown", (e) => {
      if (e.code === "Space" || e.code === "Enter") startHold(e);
    });
    heartZone.addEventListener("keyup", endHold);
    heartZone.addEventListener("blur", endHold);
    window.addEventListener("blur", endHold);
    window.addEventListener("pagehide", endHold);
    document.addEventListener("visibilitychange", () => { if (document.hidden) endHold(); });

    // ========= CANLI EKG CANVAS =========
    const ecgCanvas = document.getElementById("ecgCanvas");
    const ecgCtx = ecgCanvas.getContext("2d");
    let ecgData = [];
    let ecgWidth = 300;
    let ecgHeight = 76;

    function resizeEcg() {
      const rect = ecgCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ecgWidth = Math.max(200, Math.floor(rect.width));
      ecgHeight = Math.max(40, Math.floor(rect.height));
      ecgCanvas.width = ecgWidth * dpr;
      ecgCanvas.height = ecgHeight * dpr;
      ecgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ecgData = Array.from({length:ecgWidth}, (_,i)=>getEcgSample((i%96)/96)); drawEcg();
    }

    // Gerçekçi P-QRS-T kalp dalgası fonksiyonu (phase: 0..1)
    function getEcgSample(p) {
      // P dalgası (hafif tepe)
      if (p > 0.04 && p < 0.11) {
        return Math.sin(((p - 0.04) / 0.07) * Math.PI) * 0.16;
      }
      // Q düşüşü
      if (p >= 0.13 && p < 0.155) {
        return -Math.sin(((p - 0.13) / 0.025) * Math.PI) * 0.22;
      }
      // R keskin pik (ana atış)
      if (p >= 0.155 && p < 0.195) {
        return Math.sin(((p - 0.155) / 0.04) * Math.PI) * 1.0;
      }
      // S düşüşü
      if (p >= 0.195 && p < 0.225) {
        return -Math.sin(((p - 0.195) / 0.03) * Math.PI) * 0.34;
      }
      // T dalgası (ikinci yumuşak tepe)
      if (p >= 0.31 && p < 0.43) {
        return Math.sin(((p - 0.31) / 0.12) * Math.PI) * 0.28;
      }
      return 0;
    }

    function drawEcg() {
      ecgCtx.clearRect(0, 0, ecgWidth, ecgHeight);

      // İnce hastane monitörü ızgara çizgileri
      ecgCtx.strokeStyle = "rgba(255, 255, 255, 0.04)";
      ecgCtx.lineWidth = 1;
      for (let x = 0; x < ecgWidth; x += 24) {
        ecgCtx.beginPath();
        ecgCtx.moveTo(x, 0);
        ecgCtx.lineTo(x, ecgHeight);
        ecgCtx.stroke();
      }
      ecgCtx.beginPath();
      ecgCtx.moveTo(0, ecgHeight * 0.62);
      ecgCtx.lineTo(ecgWidth, ecgHeight * 0.62);
      ecgCtx.stroke();

      // Akan EKG çizgisi
      const midY = ecgHeight * 0.62;
      const amp = ecgHeight * (isHolding ? 0.50 : 0.42);
      const grad = ecgCtx.createLinearGradient(0, 0, ecgWidth, 0);
      grad.addColorStop(0, "rgba(192, 132, 252, 0.05)");
      grad.addColorStop(0.55, "rgba(244, 114, 182, 0.65)");
      grad.addColorStop(1, "#fda4af");

      ecgCtx.beginPath();
      for (let i = 0; i < ecgData.length; i++) {
        const y = midY - ecgData[i] * amp;
        if (i === 0) ecgCtx.moveTo(i, y);
        else ecgCtx.lineTo(i, y);
      }
      ecgCtx.strokeStyle = grad;
      ecgCtx.lineWidth = 2.2;
      ecgCtx.lineJoin = "round";
      ecgCtx.shadowColor = isHolding ? "rgba(244, 63, 94, 0.85)" : "rgba(244, 114, 182, 0.55)";
      ecgCtx.shadowBlur = 10;
      ecgCtx.stroke();
      ecgCtx.shadowBlur = 0;

      // Sağ uçtaki parlak nokta
      const lastY = midY - (ecgData[ecgData.length - 1] || 0) * amp;
      ecgCtx.beginPath();
      ecgCtx.arc(ecgWidth - 2, lastY, 3.2, 0, Math.PI * 2);
      ecgCtx.fillStyle = "#fff";
      ecgCtx.fill();
    }

    // ========= ANA ANİMASYON DÖNGÜSÜ =========
    let lastTime = performance.now();
    let sampleAccum = 0;

    function tick(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Nabzı hedef değere yumuşakça yaklaştır
      const targetBpm = isHolding ? PEAK_BPM : REST_BPM;
      const rate = isHolding ? 0.95 : 0.7;
      bpm += (targetBpm - bpm) * Math.min(1, dt * rate);

      // Nabız sayısına hafif gerçekçi mikro dalgalanma
      const displayBpm = Math.round(bpm + Math.sin(now * 0.002) * 1.2);
      bpmValue.textContent = displayBpm;
      updateNarrative();

      // Kalp atışı fazını ilerlet
      beatPhase += (bpm / 60) * dt;
      if (beatPhase >= 1) {
        beatPhase -= 1;
        lubPlayed = false;
        dubPlayed = false;
      }

      // 1. Atış ("Lub" - R pikiyle eş zamanlı)
      if (!lubPlayed && beatPhase >= 0.16) {
        lubPlayed = true;
        pulseHeart(isHolding ? 1.2 : 1.12, true);
        playThump(true);
        if (!bahce.still && isHolding && navigator.vibrate) {
          navigator.vibrate([32, 85, 22]);
        }
      }

      // 2. Atış ("Dub")
      if (!dubPlayed && beatPhase >= 0.32) {
        dubPlayed = true;
        pulseHeart(isHolding ? 1.11 : 1.06, false);
        playThump(false);
      }

      // EKG çizgisini akıcı hızda kaydır
      sampleAccum += dt * 115;
      while (sampleAccum >= 1) {
        sampleAccum -= 1;
        ecgData.shift();
        ecgData.push(getEcgSample(beatPhase));
      }

      if(!bahce.still) drawEcg();
      
      requestAnimationFrame(tick);
    }

    window.addEventListener("resize", () => {
      resizeEcg();
      
    });

    resizeEcg();
    
    requestAnimationFrame(tick);
})();

