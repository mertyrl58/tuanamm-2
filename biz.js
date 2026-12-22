Bahcem.biz = function(scope) {
  'use strict';
  const id = key=>document.getElementById(key);
  const pad = n => String(n).padStart(2, '0');
  const start = Date.parse('2025-06-17T00:00:00+03:00');
  const stamp = new Intl.DateTimeFormat('tr-TR', { day:'numeric', month:'long', timeZone:'Europe/Istanbul' });
  const today = () => Math.floor((Date.now()+10800000) / 86400000);
  // Mesajlar Türkiye saatiyle her gece sıradaki nota geçer.
  const dailyMessages = [
      `Tuana,\nBen “haklı çıkmayı” değil, “yanında kalmayı” seçiyorum.\nKısa: Özür + emek + devam.`,
      `Bir lilyum çiçeği kadar zarif, baktıkça içimi ısıtan en güzel detaysın.`,
      `Gün ne kadar yorucu geçerse geçsin, aklıma sen gelince her şey hafifliyor.`,
      `Senin gülüşün, benim günümün en güzel haberi. Hep gül olur mu?`,
      `Bazı insanlar sadece gelir geçer, bazıları ise ev olur. Sen benim evimsin.`,
      `Yanında susmak bile başka herkesle konuşmaktan daha huzurlu.`,
      `Her sabah yeniden sevecek bir sebep aramama gerek yok, adın yetiyor.`,
      `Dünya biraz fazla gürültülü ama senin sesin bütün gürültüyü susturuyor.`,
      `Ellerini tuttuğumda zaman biraz yavaşlasın istiyorum.`,
      `Çiçekleri ne kadar sevdiğini biliyorum ama benim bahçemin en güzel çiçeği sensin.`,
      `Bazen tek bir mesajın bile bütün günümü güzelleştirmeye yetiyor.`,
      `Sana bakarken içimden hep aynı cümle geçiyor:\n“İyi ki benimlesin.”`,
      `Kusursuz değiliz ama yan yanayken her şeyin en güzel haliyiz.`,
      `Gözlerinin içine bakınca bütün endişelerim anlamını yitiriyor.`,
      `Seninle geçen sıradan bir dakika bile en özel anımdan daha değerli.`,
      `Aklımdan çıkmadığın bir gün bile yok, kalbimden zaten hiç çıkmadın.`,
      `Ne zaman zorlansam, yanında olmanın verdiği o sakinliği hatırlıyorum.`,
      `Bana sadece sevmeyi değil, birini gerçekten önemsemeyi öğrettin.`,
      `Bir buket lilyum kadar taze, ilk günkü kadar heyecanlı sevgim sana.`,
      `Gece ne kadar karanlık olursa olsun, sen benim en parlak yıldızımsın.`,
      `Seni sevmek bu hayatta yaptığım en kolay ve en doğru şey.`,
      `Birlikte büyüyeceğimiz, güleceğimiz daha çok güzel günümüz var.`,
      `Adını duyunca bile yüzümde istemsiz bir gülümseme beliriyor.`,
      `Sana her baktığımda kendimi dünyanın en şanslı insanı gibi hissediyorum.`,
      `Kalbimin ritmi ne zaman değişse sebebi hep sensin.`,
      `Yarım kalan her cümlemin en güzel tamamlayıcısısın.`,
      `Bugün de seni dün olduğundan bir tık daha fazla seviyorum.`,
      `En sevdiğim şarkı, en güzel manzara, en huzurlu an… Hepsi sende saklı.`,
      `Sana söz, elini bırakmamak için hep emek vereceğim.`,
      `Bu sayfayı ne zaman açarsan aç, bil ki şu an bile aklımdasın.\nSeni çok seviyorum.`
    ];

  // Her ayın 17’sinde normal sırayı bozmadan ek bir mektup açılır.
  function specialLetter(day) {
    const date = new Date(day * 86400000);
    const months = (date.getUTCFullYear() - 2025) * 12 + date.getUTCMonth() - 5;
    if (date.getUTCDate() !== 17 || months < 1) return '';
    if (months % 12 === 0) {
      return `Bugün tam ${months / 12} yıl oldu, Tuana’m. O ilk 17 Haziran’a dönebilsem yine elini tutardım. Yıl dönümümüz kutlu olsun, yavrumm.`;
    }
    return `Bugün ayın 17’si. Tam ${months} aydır bir takvim yaprağına bakıp gülümsüyorum. İyi ki o gün, iyi ki sen, Tuana’m.`;
  }
  let day = today(), current = day % dailyMessages.length;
  let special = specialLetter(day);
  const message = () => special || dailyMessages[current];
  let typing, noticeTimer;
  const toast = text => {
    id('toast').textContent=text;
    clearTimeout(noticeTimer);
    noticeTimer=scope.timeout(()=>{ id('toast').textContent=''; },2100);
  };
  function letter() {
    const text=message();
    const p=id('typeBox');
    id('noteBadge').textContent=special ? '♥ '+stamp.format(new Date()) : current===day%dailyMessages.length ? stamp.format(new Date()) : (current+1)+' / '+dailyMessages.length;
    clearInterval(typing);
    // Metin yazılırken düğmelerin yeri değişmez.
    p.textContent=text;
    p.style.minHeight='';
    p.style.minHeight=p.offsetHeight+'px';
    if (bahce.still) return;
    const parts=Array.from(text);
    let i=0;
    p.textContent='';
    typing=scope.interval(()=>{
      p.textContent+=parts[i++];
      if(i===parts.length)clearInterval(typing);
    },18);
  }
  function tick() {
    const diff = Math.max(0, Math.floor((Date.now()-start)/1000));
    id('cDays').textContent = Math.floor(diff/86400);
    id('cHours').textContent = pad(Math.floor(diff/3600)%24);
    id('cMins').textContent = pad(Math.floor(diff/60)%60);
    id('cSecs').textContent = pad(diff%60);
    if(day!==today()) {
      day=today(); current=day%dailyMessages.length; special=specialLetter(day);
      letter();
    }
  }
  tick();scope.interval(tick,1000);
  document.fonts.ready.then(()=>{
    if(scope.signal.aborted)return;
    letter();
    if (special) {
      const rect = id('noteBadge').getBoundingClientRect();
      bahce.burst(rect.left, rect.bottom, 22);
    }
  });
  id('replay').onclick=letter;
  id('nextNote').onclick=()=>{
    if (special) special='';
    else {
      current=(current+1)%dailyMessages.length;
      if(current===day%dailyMessages.length) special=specialLetter(day);
    }
    letter();
  };
  id('copy').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(message());
      toast('Mektup kopyalandı ♥');
    } catch {
      clearInterval(typing);
      id('typeBox').textContent=message();
      const range=document.createRange();
      range.selectNodeContents(id('typeBox'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      toast('Notu seçtim, şimdi kopyalayabilirsin.');
    }
  };
  scope.on(document,'click', e=>{
    if(!document.body.classList.contains('flowers') && !e.target.closest('button,a,dialog,.paper') && !window.getSelection().toString()) bahce.burst(e.clientX,e.clientY,6);
  });
  const games=id('playroom'), area=id('gameArea'), tabs=games.querySelectorAll('.game-tabs button');
  let timer,flip;
  const reset=()=>{
    clearInterval(timer);
    clearTimeout(flip);
    area.replaceChildren();
  };
  games.querySelector('.close-note').onclick=()=>games.close();
  games.addEventListener('close',reset);
  games.addEventListener('click',e=>{
    if(e.target===games){
      const b=games.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) games.close();
    }
  });
  const shine = el=>{
    const box=el.getBoundingClientRect();
    bahce.burst(box.left+box.width/2,box.top+box.height/2,16);
  };
  function pairs() {
    area.innerHTML='<p id="pairMsg" role="status">Birbirinin eşi olan dört çifti bul.</p><div class="pairs"></div>';
    const symbols=['♥','☾','✿','✦'];
    const names=['Kalp','Ay','Çiçek','Yıldız'];
    const deck=[0,1,2,3,0,1,2,3];
    for(let i=deck.length-1;i>0;i--){
      const k=Math.floor(Math.random()*(i+1));[deck[i],deck[k]]=[deck[k],deck[i]];
    }
    let open=null, busy=false, found=0, turns=0;
    deck.forEach((kind,i)=>{
      const card=document.createElement('button');
      card.textContent='?';
      const back=()=>{
        card.textContent='?';
        card.setAttribute('aria-label',(i+1)+'. kapalı kart');
        card.className='';
      };
      back();
      area.querySelector('.pairs').append(card);
      card.onclick=()=>{
        if(busy||card.disabled||card===open)return;
        card.textContent=symbols[kind];card.className='face';
        card.setAttribute('aria-label',names[kind]);
        if(!open){open=card;return;}
        const prev=open;open=null;turns++;
        if(prev.textContent===card.textContent){
          prev.disabled=card.disabled=true; found++;
          id('pairMsg').textContent=found===4?'Bütün çiftler kavuştu! '+turns+' hamlede buldun.':'Bulduğun çiftler  '+found+' / 4';
          if(found===4){
            shine(card);
            const again=document.createElement('button');
            again.className='small-btn';again.textContent='Yeniden oyna';again.onclick=pairs;
            area.append(again);
          }
        } else {
          busy=true;
          flip=scope.timeout(()=>{
            back();
            prev.className='';prev.textContent='?';prev.setAttribute('aria-label','Kapalı kart');busy=false;
          },710);
        }
      };
    });
  }
  function catchHeart(){
    area.innerHTML='<p id="catchMsg" role="status">Bakalım kalbimi yakalayabilecek misin?</p><div id="catchStage"><button aria-label="Kalbi yakala" id="movingHeart">♥</button></div>';
    const stage=id('catchStage'), heart=id('movingHeart');
    function move(){
      const dx=(Math.random()-.5)*(stage.clientWidth-60);
      const dy=(Math.random()-.5)*(stage.clientHeight-62);
      heart.style.transform='translate('+dx+'px,'+dy+'px)';
    }
    if(!bahce.still) timer=scope.interval(move,720);
    heart.onclick=()=>{
      clearInterval(timer);shine(heart);
      heart.style.transform='scale(1.25)';
      id('catchMsg').textContent='Zaten hep sende. ♥';
    };
  }
  function quiz(personal){
    area.innerHTML='<p>'+(personal?'Bu sayfa kimin?':'Yanımda olunca her şey…')+'</p><div class="picks"></div><p id="quizRes" role="status"></p>';
    const answers=personal?['Tuana Yerli','Başka biri']:['daha güzel','daha zor'];
    answers.forEach((text,index)=>{
      const btn=document.createElement('button');
      btn.textContent=text;
      btn.onclick=()=>{
        area.querySelectorAll('button').forEach(b=>b.className='');
        btn.className=index?'wrong':'correct';
        id('quizRes').textContent=(personal?['Aynen öyle. Hep senin. ♥','Olmaz, sadece senin.']:['Doğru cevap! ♥','Bir daha düşün bakalım.'])[index];
        if(!index)shine(btn);
      };
      area.querySelector('.picks').append(btn);
    });
  }
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>{
      reset(); tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
      [pairs,catchHeart,()=>quiz(false),()=>quiz(true)][i]();
    };
  });
  id('games').onclick=()=>{
    games.showModal();
    id('btnPairs').click();
  };
};
