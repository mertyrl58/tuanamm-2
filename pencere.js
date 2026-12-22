// Pencereden görünen iki manzara. Dilekler ve ziyaret sayısı bu tarayıcıda kalır.
window.Pencere = (() => {
  'use strict';
  const flowersKey = 'tuana_lilyum_sayisi';
  const wishesKey = 'tuana_dilek_yildizlari';
  const temporary = new Map();
  let visited = false;
  function read(key) {
    if (temporary.has(key)) return temporary.get(key);
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      temporary.delete(key);
    } catch { temporary.set(key, value); }
  }
  function total() {
    const n = read(flowersKey);
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  }
  function visit() {
    if (visited) return;
    visited = true;
    save(flowersKey, total() + 1);
  }

  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5l-7 7 7 7"/></svg>';
  const spark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3q1 9 8 10-7 1-8 9-1-8-8-9 7-1 8-10ZM19 2v6m-3-3h6"/></svg>';
  const nav = (noun) => `
    <button type="button" class="pc-prev" aria-label="Önceki ${noun}">${arrow}</button>
    <span class="pc-count"></span>
    <button type="button" class="pc-next" aria-label="Sonraki ${noun}">${arrow}</button>`;
  const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
  // Sabit tohum, sahne yeniden açılınca yıldızların ve bitkilerin yerini korur.
  function random(seed) {
    return () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296);
  }
  function stars() {
    const r = random(17);
    return `<svg class="pc-dust" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">
      ${repeat(134, () => `<circle cx="${r()*600}" cy="${r()*285}" r="${r()*.92+.25}" opacity="${.35+r()*.65}"/>`)}
      ${repeat(17, () => `<path transform="translate(${r()*600} ${r()*270}) scale(${.4+r()*.62})" style="animation-delay:-${r()*4}s" d="M0 -6Q.4 -.6 4 0Q.4 .6 0 6Q-.4 .6 -4 0Q-.4 -.6 0 -6"/>`)}
    </svg>`;
  }
  function landscape() {
    const r = random(2025);
    const pines = (n, x, y) => repeat(n, i =>
      `<path transform="translate(${x+i*6} ${y}) scale(${.24+r()*.55})" d="M0 -70L8 -44L5 -45L13 -25L8 -27L17 -6L2 -9V0H-2V-9L-16 -6L-8 -27L-13 -25L-4 -45L-8 -44Z"/>`);
    return `<svg aria-hidden="true" class="pc-luna" viewBox="-50 -50 100 100">
      <path fill="#fff2bd" d="M14 -40A42 42 0 1 0 41 10A36 36 0 0 1 14 -40Z"/>
      <path fill="#ffecd0" d="M23 -22Q24 -12 31 -12Q24 -12 23 -2Q22 -12 15 -12Q22 -12 23 -22"/>
    </svg>
    <svg class="pc-lake" viewBox="0 0 850 245" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="pc-reflection" x2="0" y2="1">
          <stop stop-color="#e89aaf"/><stop offset=".28" stop-color="#94699e"/><stop offset="1" stop-color="#302255"/>
        </linearGradient>
        <radialGradient id="pc-light"><stop stop-color="#ffebaa"/><stop offset=".24" stop-color="#ffbb69" stop-opacity=".52"/><stop offset="1" stop-color="#ffae68" stop-opacity="0"/></radialGradient>
      </defs>
      <path fill="#885389" d="M0 11L110 0L290 72L382 40L441 66L594 11L850 87V170H0Z"/>
      <path fill="#593f78" d="M0 0L214 70L245 63L350 107L425 95L551 112L701 35L850 0V170H0Z"/>
      <path fill="#392956" d="M0 46L112 124L166 111L376 117L459 130L587 74L724 86L850 41V149H0Z"/>
      <path fill="url(#pc-reflection)" d="M0 140H850V245H0Z"/>
      <g fill="#fff0cc" class="pc-ripples">
        ${repeat(80, () => `<ellipse cx="${r()*850}" cy="${143+r()*101}" rx="${2+r()*21}" ry="${.35+r()*.64}" opacity="${.17+r()*.39}"/>`)}
        ${repeat(34, i => `<ellipse cx="${540+(r()-.5)*(i*2+34)}" cy="${143+i*2.9}" rx="${3+r()*16}" ry="${.4+r()*.84}" opacity="${.15+r()*.67}"/>`)}
      </g>
      <g fill="#201838">${pines(28,532,147)}${pines(35,100,144)}
        <path d="M0 86Q212 129 304 126T424 156Q312 170 136 158L0 201ZM850 83L576 120L470 149Q667 166 850 190Z"/>
      </g>
      <g transform="translate(313 82)">
        <rect x="37" y="1" width="7" height="21" fill="#402540"/>
        <path d="M0 54V21L21 4L38 23H64V54Z" fill="#713852"/>
        <path d="M-9 25L20 -3H45L73 24H37L20 8L0 26Z" fill="#201838"/>
        <path d="M-9 25L20 -3H45L73 24" fill="none" stroke="#fcaa99" stroke-width="2"/>
        <path fill="#ffe9a1" d="M10 28H26V46H10ZM44 30H56V44H44Z"/>
        <path stroke="#7e483c" stroke-width="2" d="M18 28V46M10 36H26M50 30V44M44 37H56"/>
        <circle cx="21" cy="34" r="46" fill="url(#pc-light)"/>
        <circle cx="51" cy="34" r="24" fill="url(#pc-light)"/>
      </g>
      <g fill="#180f30">${pines(52,-45,194)}${pines(43,580,193)}
        <path d="M0 100Q236 151 318 190L180 208L364 245H0ZM850 110L610 158L552 195Q716 199 500 245H850Z"/>
      </g>
      <g class="pc-boat" transform="translate(427 202)">
        <path fill="#241535" d="M-32 -6Q-10 0 31 -6L19 5H-20Z"/>
        <path stroke="#251437" stroke-width="2" d="M14 -5V-25M-19 -11L2 13"/>
        <rect x="11" y="-23" width="6" height="9" rx="1" fill="#fff2bb"/>
        <circle cx="14" cy="-18" r="19" fill="url(#pc-light)"/>
        <path fill="#ffddad" d="M0 8Q13 7 30 9L11 10L14 12L5 11L12 10Z"/>
      </g>
    </svg>`;
  }
  // Her dokuz dilekte yeni bir kalp takımyıldızı başlar.
  const points = [[50,26],[34,13],[18,23],[24,42],[37,53],[50,62],[69,48],[80,31],[65,14]];
  const first = {text:'Bir akşam göl kenarında, ikimiz aynı yıldızı gösterip “İşte bu!” diyelim. Sen o an ne dilersen, benim dileğim de o olsun, Tuana’m.', id:'mert'};
  const date = new Intl.DateTimeFormat('tr-TR', {day:'numeric',month:'long',year:'numeric'});
  function list() {
    const all = read(wishesKey);
    return [first, ...(Array.isArray(all) ? all.filter(w => typeof w?.text === 'string' && typeof w.id === 'string' && Number.isFinite(new Date(w.time).getTime())) : [])];
  }
  function wishes(host,ctx) {
    host.innerHTML = `<div class="pc-window">
      <div class="pc-picture pc-night">
        ${stars()}${landscape()}
        <svg class="pc-lines" viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none"><polyline/></svg>
        <div class="pc-constellation" role="group" aria-label="Dilek yıldızların"></div>
      </div>
      <div class="pc-pages">${nav('takımyıldız')}</div>
      <div class="pc-hint"></div>
      <div class="pc-letter" hidden>
        <div class="pc-signature"></div>
        <p dir="auto"></p>
        <div class="pc-row"><button class="pc-delete" type="button">Dileği sil</button><button class="pc-dismiss" type="button">Kapat</button></div>
      </div>
      <form class="pc-wish">
        <input aria-label="Dileğin" maxlength="200" name="dilek" placeholder="Bir dilek yaz…" required pattern=".*\\S.*" autocomplete="off">
        <button type="submit">${spark}Dilek tut</button>
      </form>
      <span class="pc-status" role="status"></span>
    </div>`;
    const $ = s => host.querySelector(s);
    const field = $('.pc-wish input'), sky = $('.pc-constellation'), letter = $('.pc-letter');
    const erase = $('.pc-delete'), dismiss = $('.pc-dismiss');
    const size = points.length;
    let all = list(), page = Math.floor((all.length-1)/size), selected = null, confirming = false;
    function message(text='') {
      $('.pc-status').textContent = text + (temporary.has(wishesKey) ? ' Dileklerin yalnızca bu sekmede kalacak.' : ' Dileklerin bu tarayıcıda saklanır.');
    }
    function choose(index) {
      confirming = false;
      selected = all[index] || null;
      [...sky.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(index===page*size+i)));
      letter.hidden = !selected;
      $('.pc-hint').hidden = !!selected;
      if (!selected) return;
      $('.pc-signature').textContent = selected===first ? 'Mert’in dileği' : date.format(selected.time);
      $('.pc-letter p').textContent = selected.text;
      erase.hidden = selected===first;
      erase.textContent = 'Dileği sil';
      dismiss.textContent = 'Kapat';
    }
    function draw(launch=false) {
      const pages = Math.ceil(all.length/size);
      page = Math.max(0, Math.min(page,pages-1));
      const start = page*size, current = all.slice(start,start+size);
      $('.pc-pages').hidden = pages===1;
      $('.pc-count').textContent = `${page+1} / ${pages}`;
      $('.pc-prev').disabled = page===0;
      $('.pc-next').disabled = page===pages-1;
      const path = points.slice(0,current.length);
      if (current.length===size) path.push(points[0]);
      $('.pc-lines polyline').setAttribute('points',path.join(' '));
      sky.innerHTML = current.map((wish,i) => {
        const [x,y] = points[i];
        const name = wish===first ? 'Mert’in dileği' : `${start+i}. dileğin`;
        return `<button type="button" class="pc-star" aria-label="${name}" data-index="${start+i}" style="left:${x}%;top:${y}%;--pc-delay:-${i*.9}s">
          <svg aria-hidden="true" viewBox="-20 -20 40 40">
            <path d="M0 -18Q1 -4 6 -6Q4 -1 16 0Q4 1 6 6Q1 4 0 18Q-1 4 -6 6Q-4 1 -16 0Q-4 -1 -6 -6Q-1 -4 0 -18Z"/>
            <circle r="2.5" fill="white"/>
          </svg>
          ${all.length===1 ? '<span>Mert’in dileği</span>' : ''}
        </button>`;
      }).join('');
      $('.pc-hint').textContent = all.length===1 ? 'İlk dileği ben tuttum. Yıldıza dokun, sıra sende.' : 'Dileğini tekrar okumak için yıldızına dokun.';
      choose(null);
      if (launch && !bahce.still) {
        const star = sky.lastElementChild;
        const a = star.getBoundingClientRect(), b = field.getBoundingClientRect();
        const x = b.left+b.width/2-a.left-a.width/2, y=b.top-a.top;
        star.animate?.([
          {transform:`translate(${x}px,${y}px) scale(.1) rotate(-180deg)`,opacity:0},
          {opacity:1,offset:.22},
          {transform:'scale(1.6) rotate(15deg)',offset:.8},
          {transform:'scale(1)'}
        ], {duration:920,easing:'cubic-bezier(.22,.61,.36,1)'});
        ctx.timeout(()=>{
          if (!star.isConnected) return;
          const box = star.getBoundingClientRect();
          ctx.burst(box.left+box.width/2,box.top+box.height/2);
        },740);
      }
    }
    ctx.on(sky,'click',e=>{
      const star=e.target.closest('.pc-star');
      if (!star) return;
      const index=Number(star.dataset.index);
      choose(all[index]===selected ? null : index);
      if (selected) letter.scrollIntoView({block:'nearest'});
    });
    ctx.on($('.pc-prev'),'click',()=>{page--;draw();});
    ctx.on($('.pc-next'),'click',()=>{page++;draw();});
    ctx.on($('.pc-wish'),'submit',e=>{
      e.preventDefault();
      const text = field.value.trim();
      if (!text) return;
      const time = Date.now();
      all = [...list(), {text,time,id:time+'-'+Math.random()}];
      save(wishesKey,all.slice(1));
      field.value='';
      field.blur();
      page = Math.floor((all.length-1)/size);
      draw(true);
      sky.scrollIntoView({block:'nearest'});
      message('Yeni bir yıldızın oldu.');
    });
    ctx.on(erase,'click',()=>{
      if (!selected || selected===first) return;
      if (!confirming) {
        confirming=true;
        erase.textContent='Evet, sil';
        dismiss.textContent='Vazgeç';
        return;
      }
      all = list().filter(w=>w.id!==selected.id);
      save(wishesKey,all.slice(1));
      draw();
      message('Dileğin silindi.');
    });
    ctx.on(dismiss,'click',()=>choose(confirming ? all.indexOf(selected) : null));
    ctx.on(window,'storage',e=>{
      if(e.key===wishesKey || e.key===null){all=list();draw();message();}
    });
    draw();
    message();
  }

  const notes = [
    'İlkini ben diktim. Geri kalanını sen her geldiğinde birlikte büyütelim, Tuana’m.',
    'Bak, iki tane olduk. Biri sana doğru eğilmiş, tahmin et hangisi benim.',
    'Sen kapıdan girince çiçekçiye uğramışım gibi olsun istedim.',
    'Bu sabah pencereyi açtım, seni özledim. Bu da o sabahın çiçeği.',
    'Bir gün bunları saymayı bırakıp aralarında kaybolacağız.',
    'Bir lilyum daha açtı, ben sana bir kere daha tutuldum.',
    'Kokusu buraya kadar geliyor mu? Biraz da yağmur kokuyor sanki.',
    'Kalabalığın içinde gözlerim seni nasıl buluyorsa, bu da öyle dönüyor sana.',
    'Uyandığında yastığının yanına bırakmak istediğim çiçek tam olarak buydu.',
    'İstersen bugün burada biraz oturalım. Bütün işler beş dakika beklesin.',
    'Bir gün seninle çiçek pazarında kaybolalım mı?',
    'Bir avuç güneş, iki damla su, bir de senin sesin. Daha ne olsun?',
    'Sen uyurken de büyür mü diye merak ettim. Büyümüş, tıpkı sana sevgim gibi.',
    'En güzel vazoyu ayırdım buna. Hani şu hayalini kurduğum evimizdeki.',
    'Ellerim boş gelmedim yine, güzelim. Bu da seni güldürmek için.',
    'Bunu saçına taksam, sen de fotoğrafımızı çeksen.',
    'Aklım hâlâ bir haziran gününde. İyi ki o gün, iyi ki sen.',
    'Bunun bir yaprağını kitabımın arasına saklamak isterdim.',
    'Bu çiçeği sana uzatırken yüzünde belirecek o gülümsemeyi düşündüm.',
    'Dünyanın neresinde olursan ol, bu bahçede seni bekleyen biri var.'
  ];
  function botanicalDefs() {
    const r=random(41);
    return `<defs>
      <linearGradient id="pc-green" x1=".1" y1="0" x2=".8" y2=".9">
        <stop stop-color="#cde58b"/><stop offset=".35" stop-color="#90b383"/>
        <stop offset=".52" stop-color="#3e897c"/><stop offset="1" stop-color="#143d48"/>
      </linearGradient>
      <linearGradient id="pc-petal" x1=".5" y1="0" x2=".5" y2="1">
        <stop stop-color="#fff8ec"/><stop offset=".36" stop-color="#ffe0dc"/>
        <stop offset=".7" stop-color="#ff97b8"/><stop offset=".91" stop-color="#fc6487"/>
        <stop offset="1" stop-color="#ffda82"/>
      </linearGradient>
      <linearGradient id="pc-tint" x1="0" y1=".5" x2="1" y2=".4">
        <stop stop-color="#fffbf5"/><stop offset=".33" stop-color="#fffaef" stop-opacity=".25"/>
        <stop offset=".53" stop-color="#cf234d" stop-opacity=".23"/>
        <stop offset=".76" stop-color="#f44b79" stop-opacity=".32"/><stop offset="1" stop-color="#fffde6"/>
      </linearGradient>
      <radialGradient id="pc-dew" cx=".32" cy=".22" r=".76">
        <stop stop-color="white"/><stop offset=".21" stop-color="#fff" stop-opacity=".43"/>
        <stop offset=".71" stop-color="#dd366f" stop-opacity=".34"/><stop offset="1" stop-color="#fff5ef"/>
      </radialGradient>
      <linearGradient id="pc-bud" x2="1" y2=".3">
        <stop stop-color="#abc984"/><stop offset=".45" stop-color="#fffbd7"/>
        <stop offset=".74" stop-color="#ffc3bc"/><stop offset="1" stop-color="#df6e86"/>
      </linearGradient>
      <g id="pc-leaf">
        <path fill="url(#pc-green)" d="M0 0C5 -34 14 -57 57 -76Q80 -85 92 -112C99 -55 61 -53 37 -34Q16 -21 0 0Z"/>
        <path fill="#224e4b" opacity=".35" d="M0 0C37 -67 71 -47 92 -112C71 -51 28 -66 0 0Z"/>
        <path fill="none" stroke="#c0e1a5" stroke-width="1.6" opacity=".72" d="M3 -5Q18 -42 56 -62T90 -105"/>
      </g>
      <path id="pc-blade" d="M0 4C-13 -8 -17 -21 -25 -39S-31 -60 -22 -77Q-15 -92 6 -106C0 -93 23 -96 29 -71Q34 -57 25 -44Q19 -28 16 -18Q14 -9 0 4Z"/>
      <g id="pc-lily-petal">
        <use href="#pc-blade" fill="url(#pc-petal)" stroke="#ffeade" stroke-width="1.1"/>
        <use href="#pc-blade" fill="url(#pc-tint)"/>
        <path fill="#c33a60" opacity=".25" d="M-2 -7Q-17 -48 2 -86Q-9 -58 3 -15Z"/>
        <g fill="none" stroke-linecap="round">
          <path stroke="#fffee0" stroke-width="1.6" d="M0 -1Q-9 -57 4 -96"/>
          <path stroke="#fff6ea" stroke-width=".84" opacity=".87" d="M-6 -8Q-36 -69 -6 -88M-4 -14Q-21 -41 -11 -72M4 -10Q25 -66 6 -86M6 -14Q31 -60 16 -77"/>
          <path stroke="#f39aab" stroke-width="1.3" opacity=".48" d="M4 -16Q23 -69 7 -88M-21 -50Q-27 -71 -12 -85"/>
        </g>
        <path fill="#fff6e6" d="M6 -106Q4 -94 -10 -85Q-8 -92 -22 -77Q-15 -92 6 -106Z"/>
        <g fill="#ad1b4b" opacity=".72">
          ${repeat(35,()=>{const y=12+r()*41,x=(.22+r()*.65)*y*.46*(r()>.5?1:-1);
            return `<ellipse cx="${x}" cy="-${y}" rx="${.33+r()*.58}" ry="${.43+r()*1.18}"/>`;})}
        </g>
      </g>
      <g id="pc-bud-stem">
        <path fill="none" stroke="#456f61" stroke-width="6" d="M-15 326Q40 72 0 -1"/>
        <use href="#pc-leaf" transform="translate(8 35) rotate(-27) scale(-.6 .68)"/>
        <use href="#pc-leaf" transform="translate(15 74) rotate(-24) scale(.67 .9)"/>
        <g transform="rotate(-26)">
          <path fill="url(#pc-bud)" d="M0 4Q-26 -21 -7 -68L0 -89Q27 -53 17 -20Q10 -5 0 4Z"/>
          <path fill="#719560" opacity=".67" d="M0 4Q-24 -20 -8 -69Q-13 -44 0 4M1 2Q20 -10 19 -44Q7 -7 1 2"/>
          <path fill="none" stroke="#fff9df" stroke-width="2" d="M1 -8Q12 -46 0 -81"/>
        </g>
      </g>
    </defs>`;
  }
  function meadow() {
    const r=random(18);
    return `<svg aria-hidden="true" class="pc-meadow" viewBox="0 0 700 390" preserveAspectRatio="xMidYMax slice">
      ${botanicalDefs()}
      <path d="M0 184Q84 135 172 190T367 195Q575 115 700 142V390H0Z" fill="#ad748b" opacity=".52"/>
      <path d="M0 172Q185 144 282 227T500 220Q644 152 700 173V390H0Z" fill="#735b76" opacity=".7"/>
      <path d="M0 241Q180 204 350 270T700 206V390H0Z" fill="#425462"/>
      ${repeat(150,()=>{
        const x=r()*700, y=276+r()*115, h=18+r()*117, dx=42-r()*84;
        return `<g transform="translate(${x} ${y})" opacity="${.24+r()*.63}">
          <path d="M0 0Q2 -36 ${dx} -${h}Q-5 -36 -3 0Z" fill="${r()>.5?'#bbcf87':'#284c53'}"/>
          <circle cx="${dx}" cy="-${h}" r="${.52+r()*2.5}" fill="${r()>.36?'#fff7c4':'#ff9cb3'}"/>
        </g>`;})}
      ${repeat(64,()=>`<use href="#pc-leaf" transform="translate(${r()*700} ${340+r()*91}) rotate(${r()*30-22}) scale(${(r()>.5?1:-1)*(.48+r()*.82)} ${.55+r()*.86})"/>`)}
    </svg>
    <svg aria-hidden="true" class="pc-buds" viewBox="0 0 700 390" preserveAspectRatio="none">
      <use href="#pc-bud-stem" transform="translate(156 175) rotate(-6)"/>
      <use href="#pc-bud-stem" transform="translate(560 213) scale(-.89 .89)"/>
      <use href="#pc-bud-stem" transform="translate(519 252) rotate(-2) scale(-.62 .62)"/>
    </svg>
    ${repeat(20,i=>`<i class="pc-mote" style="left:${r()*100}%;bottom:${r()*64}%;animation-delay:-${i*.83}s"></i>`)}`;
  }
  // Arkadaki üç taç yaprak biraz daha ince ve uzun.
  function bloom() {
    return `<svg class="pc-plant" viewBox="-120 -120 240 240" aria-hidden="true">
      <g class="pc-stem">
        <path fill="none" stroke="#306150" stroke-width="9" d="M0 0C24 79 -12 128 0 500"/>
        <path fill="none" stroke="#aec77c" stroke-width="2.7" d="M-2 3C18 79 -14 128 -3 500"/>
        <use href="#pc-leaf" transform="translate(1 151) rotate(9) scale(-1.17 1.15)"/>
        <use href="#pc-leaf" transform="translate(5 118) scale(1.09 1)"/>
        <use href="#pc-leaf" transform="translate(8 101) rotate(15) scale(-.6 .84)"/>
        <use href="#pc-leaf" transform="translate(-3 203) rotate(21) scale(.95 1.19)"/>
      </g>
      <g class="pc-open">
        ${[0,122,235,61,180,302].map((a,i)=>`<g transform="rotate(${a}) scale(${i<3?'.84 1.04':'1.22 .96'})">
          <g class="pc-flap" style="animation-delay:${.1+i*.055}s">
            <use href="#pc-lily-petal"/>
            ${i<3 ? '<use href="#pc-blade" fill="#b33a65" opacity=".13"/>' : ''}
            ${i===3||i===2?'<circle fill="url(#pc-dew)" cx="9" cy="-64" r="4.1"/><circle fill="url(#pc-dew)" cx="7" cy="-72" r="1.85"/>':''}
          </g>
        </g>`).join('')}
        <circle fill="#ffdb56" r="8"/>
        ${repeat(6,i=>`<g transform="rotate(${i*60+18})">
          <path d="M0 2Q-6 -13 2 -${i%2?37:31}" fill="none" stroke="#fff09d" stroke-width="2"/>
          <ellipse rx="7.2" ry="2.65" fill="#9b3b1a" transform="translate(2 -${i%2?37:31}) rotate(-10)"/>
        </g>`)}
        <path d="M0 5Q0 -15 -14 -36" fill="none" stroke="#dddc64" stroke-width="3"/>
        <ellipse cx="-15" cy="-37" rx="4" ry="3" fill="#909449"/>
      </g>
    </svg>`;
  }
  // Büyük çiçek seçilen ziyaret, çevresindekiler komşu ziyaretler.
  const positions = [
    [50,38,1,-8], [21,61,.65,12], [78,57,.69,21], [19,31,.55,-24],
    [79,26,.47,11], [64,78,.56,-17], [36,81,.46,16], [6,82,.48,-11], [93,75,.42,-18]
  ];
  function garden(host,ctx) {
    visit();
    const count = total();
    let current = count;
    host.innerHTML = `<div class="pc-window">
      <div class="pc-picture pc-dawn">
        ${stars()}${meadow()}
        <div class="pc-plants" role="group" aria-label="Lilyumlar"></div>
      </div>
      <div class="pc-pages pc-history">${nav('lilyum')}</div>
      <p class="pc-note" role="status"></p>
      <div class="pc-status">${temporary.has(flowersKey)?'Tarayıcın kayda izin vermediği için bu bahçe yalnızca bu sekmede.':'Bahçeye her gelişinde bir lilyum daha açacak.'}</div>
    </div>`;
    const $ = s=>host.querySelector(s);
    const flowers = $('.pc-plants');
    function show() {
      const visible = Math.min(count,positions.length);
      flowers.innerHTML = repeat(visible,i=>{
        const number = (current-i-1+count)%count+1;
        const [x,y,k,a] = positions[i];
        const hue=[0,-19,9,15,-9][(number-1)%5];
        return `<button type="button" aria-label="${number}. lilyum${i?'':'u tekrar açtır'}" class="pc-flower${i?'':' pc-main'}" data-visit="${number}" style="left:${x}%;top:${y}%;--pc-scale:${k};--pc-turn:${a}deg;--pc-tint:${hue}deg;--pc-delay:-${i*.8}s">${bloom()}</button>`;
      });
      $('.pc-count').textContent = count===1 ? 'İlk lilyumun' : `${current}. lilyum  /  ${count}`;
      $('.pc-note').textContent = notes[(current-1)%notes.length];
      $('.pc-prev').disabled = current<=1;
      $('.pc-next').disabled = current>=count;
      $('.pc-prev').hidden = $('.pc-next').hidden = count===1;
    }
    ctx.on($('.pc-prev'),'click',()=>{current--;show();});
    ctx.on($('.pc-next'),'click',()=>{current++;show();});
    ctx.on(flowers,'click',e=>{
      const button = e.target.closest('[data-visit]');
      if (!button) return;
      current = Number(button.dataset.visit);
      show();
      const main = $('.pc-main');
      if (!e.detail) main.focus({preventScroll:true});
      if (!bahce.still) {
        const box = main.getBoundingClientRect();
        ctx.burst(box.left+box.width/2,box.top+box.height/2);
      }
    });
    show();
  }
  function open(kind,host,ctx) {
    if (kind==='dilek') wishes(host,ctx);
    if (kind==='lilyum') garden(host,ctx);
  }
  return {open,visit};
})();
