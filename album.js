Bahcem.album = function(scope) {
      'use strict';

      // Numaralı fotoğrafları fotolar klasörüne ekleyince FOTO_SAYISI değerini artır.
      // Farklı adlar için OTOMATIK_MOD değerini false yap ve yolları customPhotos'a yaz.
      const OTOMATIK_MOD = true;
      const FOTO_KLASORU = 'fotolar/';
      const FOTO_SAYISI = 4;
      const customPhotos = [ /* 'fotolar/biz.jpg', 'fotolar/yaz.webp' */ ];
      const captions = ['İyi ki sen', 'Huzurum', 'Bir tanem', 'İyi ki biz'];
      const correctPin = '1725';
      const byId = id => document.getElementById(id);
      const auth = byId('auth-screen');
      const card = byId('vaultCard');
      const dots = card.querySelectorAll('.pin-dot');
      const content = byId('main-content');
      const gallery = byId('gallery');
      const status = byId('galleryStatus');
      const slideButton = byId('slideshowBtn');
      const viewer = byId('lightbox');
      const image = byId('lbImg');
      const play = byId('lbPlayBtn');
      const stage = byId('lbStage');
      const counter = byId('lbCounter');
      let pin = '';
      let opening;
      let galleryVersion = 0;
      let photos = [];
      let current = 0;
      let timer;

      function displayPin(value) {
        pin = value;
        dots.forEach((dot, i) => dot.classList.toggle('filled', i < pin.length));
        byId('pinError').textContent = '';
        byId('pinProgress').textContent = pin.length + ' / 4 hane girildi.';
        card.classList.remove('shake');
      }

      function enterKey(key) {
        if (opening || auth.hidden) return;
        if (key === 'Backspace') return displayPin(pin.slice(0, -1));
        if (key === 'Escape' || key === 'Delete') return displayPin('');
        if (!/^[0-9]$/.test(key)) return;
        displayPin(pin + key);
        if (pin.length < 4) return;
        if (pin !== correctPin) {
          displayPin('');
          card.classList.add('shake');
          byId('pinError').textContent = 'Bir daha dene, ayı yazmana gerek yok.';
          return;
        }
        card.classList.add('unlocked');
        opening = scope.timeout(() => {
          opening = undefined;
          auth.hidden = true;
          content.hidden = false;
          byId('albumTitle').focus({ preventScroll: true });
          window.scrollTo(0, 0);
          loadGallery();
        }, 290);
      }

      card.querySelectorAll('.key:not(.action)').forEach(button => {
        button.onclick = () => enterKey(button.textContent);
      });
      byId('backspace').onclick = () => enterKey('Backspace');
      byId('clearPin').onclick = () => enterKey('Escape');

      function lockVault() {
        clearTimeout(opening);
        opening = undefined;
        ++galleryVersion;
        if (viewer.open) viewer.close();
        setPlaying(false);
        image.removeAttribute('src');
        photos = [];
        gallery.replaceChildren();
        content.hidden = true;
        auth.hidden = false;
        card.classList.remove('unlocked');
        displayPin('');
      }
      byId('lockBtn').onclick = () => {
        lockVault();
        byId('vaultTitle').focus({ preventScroll: true });
        window.scrollTo(0, 0);
      };
      scope.on(window,'pagehide', lockVault);

      // İlk doğru uzantıda dur. Eksik fotoğrafları albüme veya slayta ekleme.
      function readPhoto(sources, index) {
        return new Promise(resolve => {
          const photo = new Image();
          let attempt = 0;
          photo.onload = () => resolve({ photo, caption: captions[index] || 'Anı ' + (index + 1) });
          photo.onerror = () => {
            if (attempt < sources.length) photo.src = sources[attempt++];
            else resolve(null);
          };
          photo.src = sources[attempt++];
        });
      }

      function printPhoto({ photo, caption }, index) {
        const print = document.createElement('button');
        print.className = 'photo-card';
        print.setAttribute('aria-label', (index + 1) + '. kareyi büyüt, ' + caption);
        print.style.setProperty('--delay', Math.min(index, 8) * 90 + 'ms');
        photo.alt = caption;
        const text = document.createElement('span');
        text.className = 'print-caption';
        text.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#doodle"/></svg>';
        text.prepend(caption);
        print.append(photo, text);
        print.onclick = () => openViewer(index);
        return print;
      }

      async function loadGallery() {
        const version = ++galleryVersion;
        status.hidden = false;
        status.textContent = 'Albüm açılıyor…';
        byId('photoCount').textContent = 'MERT & TUANA';
        slideButton.hidden = gallery.hidden = true;
        const list = OTOMATIK_MOD
          ? Array.from({ length: FOTO_SAYISI }, (_, i) =>
              ['.jpg', '.jpeg', '.png', '.webp'].map(ext => FOTO_KLASORU + (i + 1) + ext))
          : customPhotos.map(src => [src]);
        const result = await Promise.all(list.map(readPhoto));
        if (version !== galleryVersion) return;
        photos = result.filter(Boolean);
        if (!photos.length) {
          status.textContent = 'Fotoğraflar yüklenemedi. Albümü yeniden açmayı dene.';
          return;
        }
        status.hidden = true;
        byId('photoCount').textContent = 'MERT & TUANA · ' + photos.length + ' KARE';
        gallery.replaceChildren(...photos.map(printPhoto));
        gallery.hidden = false;
        slideButton.hidden = photos.length < 2;
      }

      function showPhoto(index) {
        if (!photos.length) return;
        current = (index + photos.length) % photos.length;
        const { photo, caption } = photos[current];
        image.src = photo.src;
        image.alt = caption;
        counter.textContent = (current + 1) + ' / ' + photos.length;
        if (!document.documentElement.hasAttribute('data-still') &&
            !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          image.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 230 });
        }
      }

      function setPlaying(run) {
        clearInterval(timer);
        timer = run ? scope.interval(() => showPhoto(current + 1), 3000) : undefined;
        play.querySelector('use').setAttribute('href', run ? '#pause' : '#play');
        play.querySelector('span').textContent = run ? 'Durdur' : 'Slayt';
        counter.setAttribute('aria-live', run ? 'off' : 'polite');
      }

      function openViewer(index, autoPlay = false) {
        if (!photos.length) return;
        for (const button of [play, byId('lbPrev'), byId('lbNext')]) {
          button.hidden = photos.length === 1;
        }
        viewer.showModal();
        showPhoto(index);
        setPlaying(autoPlay);
      }
      function step(change) {
        setPlaying(false);
        showPhoto(current + change);
      }
      byId('lbPrev').onclick = () => step(-1);
      byId('lbNext').onclick = () => step(1);
      byId('lbCloseBtn').onclick = () => viewer.close();
      slideButton.onclick = () => openViewer(0, true);
      play.onclick = () => setPlaying(!timer);
      viewer.onclose = () => {
        if (viewer.open) return;
        setPlaying(false);
        image.removeAttribute('src');
      };
      scope.on(document,'visibilitychange', () => {
        if (document.hidden) setPlaying(false);
      });

      scope.on(window,'keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
        const key = event.key;
        if (!auth.hidden && (/^[0-9]$/.test(key) || ['Escape', 'Backspace', 'Delete'].includes(key))) {
          event.preventDefault();
          if (!event.repeat || key === 'Backspace') enterKey(key);
        } else if (viewer.open && (key === 'ArrowLeft' || key === 'ArrowRight')) {
          event.preventDefault();
          step(key === 'ArrowLeft' ? -1 : 1);
        }
        // Açık dialog, Escape ile tarayıcı tarafından kapatılır.
      });

      let touch;
      let ignoreTapUntil = 0;
      stage.addEventListener('touchstart', event => {
        touch = event.touches.length === 1 ? event.touches[0] : null;
      }, { passive: true });
      stage.addEventListener('touchcancel', () => { touch = null; });
      stage.addEventListener('touchend', event => {
        if (!touch) return;
        const dx = event.changedTouches[0].clientX - touch.clientX;
        const dy = event.changedTouches[0].clientY - touch.clientY;
        touch = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > 1.3 * Math.abs(dy)) {
          ignoreTapUntil = performance.now() + 400;
          step(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
      viewer.onclick = event => {
        if (performance.now() < ignoreTapUntil) return;
        if (event.target === viewer || event.target === stage) viewer.close();
      };
    };
