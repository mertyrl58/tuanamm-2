// İki hatıra köşesi aynı oda ziyareti boyunca açık kalır.
(() => {
  'use strict';
  const pin = '1725';
  const memories = [
    ['İyi ki sen', '17 Haziran. Artık takvimde en sevdiğim gün.', 'O güne dönsem yine senin elini tutardım.'],
    ['Huzurum', 'Yanında zaman biraz daha yavaş aksın istiyorum.', 'Dünya sesini kısıyor, bir tek seni duyuyorum.'],
    ['Bir tanem', 'Bir gülüşünle koca bir gün güzelleşiyor.', 'Gülüşünü bir fotoğrafa sığdırmak ne zor.'],
    ['İyi ki biz', 'Gelecek kareleri de seninle dolduralım, Tuana’m.', 'Bir gün bu fotoğraflara yan yana bakalım.']
  ];
  const path = i => 'fotolar/' + (i + 1) + '.jpg';
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const heart = icon('M12 21C8 18 2 14 2 8.6C2 3.2 8.6 1.1 12 6.3C15.4 1.1 22 3.2 22 8.6C22 14 16 18 12 21Z');
  const lockButton = `<button type="button" class="ht-lock">${icon('M4 10h16v11H4zM7 10V7a5 5 0 0 1 10 0v3m-5 4v3')}Kilitle</button>`;
  let unlocked = false, active;

  function lock() {
    unlocked = false;
    active?.reset();
  }
  window.addEventListener('pagehide', lock);

  function open(kind, host, ctx) {
    active?.destroy();
    const root = document.createElement('div');
    root.className = 'ht-memory';
    host.replaceChildren(root);
    let code = '', keys, stop;
    const session = active = { reset, destroy };
    function destroy() {
      stop?.();
      stop = keys = null;
      if (active === session) active = null;
      root.remove();
    }
    ctx.cleanup(destroy);
    ctx.on(window, 'keydown', e => {
      if (session !== active || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      if (unlocked) return keys?.(e);
      if (!/^[0-9]$/.test(e.key) && !['Backspace', 'Delete'].includes(e.key)) return;
      e.preventDefault();
      if (!e.repeat || e.key === 'Backspace') enter(e.key);
    });
    function reset() {
      stop?.();
      stop = keys = null;
      code = '';
      root.innerHTML = `<div class="ht-safe">
        <div class="ht-medal" aria-hidden="true">${heart}</div>
        <strong>Albümümüzün şifresi</strong>
        <div>Başladığımız günü ve yılın son iki rakamını gir.</div>
        <div class="ht-digits" aria-hidden="true">${heart.repeat(4)}</div>
        <div class="ht-keys" role="group" aria-label="Albüm şifresi">
          ${[1,2,3,4,5,6,7,8,9,'Backspace',0,'Delete'].map(d => {
            const label = d === 'Backspace' ? 'Son rakamı sil' : d === 'Delete' ? 'Temizle' : d;
            const face = d === 'Backspace' ? icon('M9 5h13v14H9l-7-7zM12 9l6 6m0-6-6 6') :
              d === 'Delete' ? icon('M3 5v6h6M4 10a8 8 0 1 1 2 8') : d;
            return `<button type="button" data-digit="${d}" aria-label="${label}">${face}</button>`;
          }).join('')}
        </div>
        <div class="ht-state" role="status"></div>
      </div>`;
      for (const key of root.querySelectorAll('[data-digit]')) key.onclick = () => enter(key.dataset.digit);
      root.querySelector('button').focus({preventScroll:true});
    }
    function enter(key) {
      if (unlocked) return;
      code = key === 'Backspace' ? code.slice(0,-1) : key === 'Delete' ? '' : code + key;
      if (code === pin) {
        unlocked = true;
        show();
        root.querySelector('.ht-play,.ht-photo').focus({preventScroll:true});
        return;
      }
      const error = code.length === pin.length;
      if (error) code = '';
      root.querySelectorAll('.ht-digits svg').forEach((s, i) => s.classList.toggle('ht-lit', i < code.length));
      root.querySelector('.ht-state').textContent = error ? 'Ayı yazmadan bir daha dene.' : code.length + ' / 4';
    }
    function show() {
      if (kind === 'film') {
        const film = cinema(root, ctx);
        keys = film.keys;
        stop = film.stop;
      } else table(root);
      root.querySelector('.ht-lock').onclick = lock;
    }
    if (unlocked) show();
    else reset();
  }

  function cinema(root, ctx) {
    const song = document.getElementById('sarki');
    const dock = document.querySelector('.sound-dock .song-toggle');
    const still = document.documentElement.hasAttribute('data-still');
    root.innerHTML = `<div class="ht-film">
      <div class="ht-view">
        ${memories.map(([name], i) => `<div class="ht-shot" style="--shot:url('${path(i)}')" aria-hidden="true">
          <img src="${path(i)}" alt="${name}" draggable="false"></div>`).join('')}
      </div>
      <div class="ht-caption"><span></span><b></b></div>
      <div class="ht-progress" aria-hidden="true">${'<i></i>'.repeat(memories.length)}</div>
    </div>
    <div class="ht-bar">
      <button type="button" class="ht-audio song-toggle" ${dock ? '' : 'hidden'}></button>
      <div class="ht-transport">
        <button type="button" aria-label="Önceki kare" class="ht-prev">${icon('M15 5l-7 7 7 7')}</button>
        <button type="button" class="ht-play"></button>
        <button type="button" aria-label="Sonraki kare" class="ht-next">${icon('M9 5l7 7-7 7')}</button>
      </div>${lockButton}
    </div>`;
    const find = sel => root.querySelector(sel);
    const screen = find('.ht-view'), caption = find('.ht-caption'), play = find('.ht-play'), audio = find('.ht-audio');
    const shots = [...screen.children], bars = [...find('.ht-progress').children];
    let running = !still, pos = 0, current = -1, frame, previousTime, previousSong;
    function render() {
      const i = Math.floor(pos), phase = pos - i;
      if (current !== i) {
        current = i;
        shots.forEach((el, j) => el.setAttribute('aria-hidden', String(j !== i)));
        bars.forEach((bar, j) => bar.style.setProperty('--part', j < i ? 1 : 0));
        caption.firstElementChild.textContent = '0' + (i+1) + '  /  0' + shots.length + '   ·   ' + memories[i][0];
        caption.lastElementChild.textContent = memories[i][1];
      }
      if (!still) shots[i].firstElementChild.style.transform = 'scale(' + (1 + .045 * (i % 2 ? 1-phase : phase)) + ')';
      bars[i].style.setProperty('--part', phase);
    }
    // Görüntü şarkının zamanını izler. Sessiz bir girişte saat olarak ekranı kullanır.
    function tick(now) {
      if (!running) return;
      const time = song && !song.paused && !song.error ? song.currentTime : null;
      const length = song?.duration;
      let delta = previousTime == null ? 0 : (now - previousTime) / 1000;
      if (time != null && previousSong != null) {
        delta = time - previousSong;
        if (delta < -1 && Number.isFinite(length)) delta += length;
      }
      previousSong = time;
      previousTime = now;
      const seconds = Number.isFinite(length) && length > 0 ?
        length / (Math.max(1, Math.round(length / (5.6 * shots.length))) * shots.length) : 5.6;
      pos = (pos + Math.max(0, delta) / seconds) % shots.length;
      render();
      frame = ctx.animate(tick);
    }
    function pauseFilm() {
      running = false;
      cancelAnimationFrame(frame);
      previousTime = previousSong = null;
    }
    function toggle(auto) {
      pauseFilm();
      running = auto;
      const label = running ? 'Filmi duraklat' : 'Filmi oynat';
      play.title = label;
      play.setAttribute('aria-label', label);
      play.innerHTML = icon(running ? 'M8 5v14M16 5v14' : 'M7 4v16l12-8Z');
      caption.setAttribute('aria-live', running ? 'off' : 'polite');
      if (running) frame = ctx.animate(tick);
    }
    function step(by) {
      toggle(false);
      pos = (current + by + shots.length) % shots.length;
      render();
    }
    function syncAudio() {
      const silent = song?.paused || song?.muted || !song?.volume;
      const label = silent ? 'Müziği aç' : 'Müziği sessize al';
      if (audio.title === label) return;
      audio.setAttribute('aria-label', label);
      audio.title = label;
      audio.innerHTML = icon('M3 9h4l5-4v14l-5-4H3Z ' + (silent ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8m3-11q7 7 0 14'));
    }
    audio.onclick = () => { dock?.click(); syncAudio(); };
    const volumeEvents = ['pause','playing','volumechange'];
    if (song) for (const ev of volumeEvents) song.addEventListener(ev,syncAudio);
    syncAudio();
    render();
    toggle(running);
    play.onclick = () => toggle(!running);
    find('.ht-prev').onclick = () => step(-1);
    find('.ht-next').onclick = () => step(1);
    let touch;
    screen.onpointerdown = e => { touch = e.clientX; screen.setPointerCapture(e.pointerId); };
    screen.onpointerup = e => {
      if (Math.abs(e.clientX - touch) > 40) step(e.clientX < touch ? 1 : -1);
    };
    function keys(e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    return {keys,stop() {
      pauseFilm();
      if (song) for (const ev of volumeEvents) song.removeEventListener(ev,syncAudio);
    }};
  }

  function table(root) {
    root.innerHTML = `<div class="ht-table">
      ${memories.map(([name,,note], i) => `<button class="ht-photo" type="button" aria-pressed="false"
          aria-label="${name}, arkasını çevir">
          <span class="ht-print">
            <span class="ht-front"><span class="ht-window" style="--shot:url('${path(i)}')"><img src="${path(i)}" draggable="false" alt=""></span><b>${name}</b></span>
            <span class="ht-back">${heart}<span>${note}</span><b>Mert</b></span>
          </span>
        </button>`).join('')}
      </div>
      <div class="ht-bar ht-arrange">
        <button type="button" class="ht-reset">${icon('M3 5v6h6M4 10a8 8 0 1 1 2 8')}Diz</button>
        <span>Sürükle, notumu okumak için dokun.</span>${lockButton}
      </div>`;
    const desk = root.querySelector('.ht-table'), cards = [...desk.children];
    let top = 1;
    function flip(card, i, back) {
      card.setAttribute('aria-pressed', String(back));
      card.setAttribute('aria-label', back ? memories[i][2] + ' Fotoğrafa dön' : memories[i][0] + ', arkasını çevir');
    }
    root.querySelector('.ht-reset').onclick = () => {
      cards.forEach((card, i) => { card.removeAttribute('style'); flip(card, i, false); });
      top = 1;
    };
    cards.forEach((card, i) => {
      let start, dragged;
      const raise = () => { card.style.zIndex = ++top; };
      function move(x,y) {
        // Yön değiştiğinde de kartın merkezi masanın içinde kalır.
        card.style.setProperty('--dx', 100*x/desk.clientWidth + '%');
        card.style.setProperty('--dy', 100*y/desk.clientHeight + '%');
      }
      card.onfocus = raise;
      card.onpointerdown = e => {
        if (!e.isPrimary || e.button !== 0) return;
        dragged = false;
        raise();
        card.setPointerCapture(e.pointerId);
        start = { id:e.pointerId, x:e.clientX, y:e.clientY, left:card.offsetLeft, top:card.offsetTop };
      };
      card.onpointermove = e => {
        if (start?.id !== e.pointerId) return;
        const dx = e.clientX-start.x, dy = e.clientY-start.y;
        if (!dragged && Math.hypot(dx, dy) < 5) return;
        dragged = true;
        card.classList.add('ht-moving');
        move(start.left + dx, start.top + dy);
      };
      card.onlostpointercapture = () => {
        start = null;
        card.classList.remove('ht-moving');
      };
      card.onclick = e => {
        if (dragged && e.detail) return;
        raise();
        flip(card, i, card.getAttribute('aria-pressed') !== 'true');
      };
      card.onkeydown = e => {
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
        e.preventDefault();
        raise();
        const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        const dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        move(card.offsetLeft + dx*12, card.offsetTop + dy*12);
      };
    });
  }
  window.Hatira = { open, lock, unlocked: () => unlocked };
})();
