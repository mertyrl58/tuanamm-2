Bahcem.oda=function(scope){
  'use strict';
  if(bahce.read('tuana_auth')!=='1'||bahce.read('tuana_user')!=='tuana')return;
  Pencere.visit();
  const id=k=>document.getElementById(k),home=document.querySelector('main.home'),room=id('oda'),host=id('odaSahne'),
    modal=id('odaDialog'),content=modal.querySelector('.oda-content'),menu=id('odaMenu'),launcher=id('openRoom');
  const icon=d=>'<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="'+d+'"/></svg>';
  const paths={
    hediye:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 9 5 -4 12 8C19 -4 23 9 12 8',
    posta:'M2 6Q2 4 4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2zM2 6l10 7L22 6',
    kedi:'M4 10L3 3l6 4q3-1 6 0l6-4-1 7c6 15-22 15-16 0ZM8 12v1m8-1v1m-5 2h2l-1 1z',
    neden:'M5 3h14v18H5q-2 0-2-2V5q0-2 2-2ZM3 18h16M12 14c-9-5-2-10 0-6 2-4 9 1 0 6Z',
    masa:'M3 3h18v18H3zM4 15l5-5 5 5 3-3 3 3M3 17h18M15 7a1 1 0 1 1 0 .1Z',
    film:'M3 4h18v16H3zM7 4v16m10-16v16M3 9h4m10 0h4M3 15h4m10 0h4M10 9l4 3-4 3z',
    dilek:'M12 2l2.9 6.1 6.8 1-4.9 4.8 1.2 6.8-6-3.2-6 3.2 1.2-6.8-4.9-4.8 6.8-1Z',
    lilyum:'M12 16C4 16 3 11 2 6q6 1 10 5 4-4 10-5c-1 5-2 10-10 10ZM8 8l4-6 4 6m-4 8v6q-1-4-7-4',
    saril:'M12 21C9 18 2 14 2 8a5.4 5.4 0 0110-2 5.4 5.4 0 0110 2c0 6-7 10-10 13Z',
    gece:'M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z M18 3v6m-3-3h6',
    gunduz:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0ZM12 2v2m10 8h-2m-8 10v-2m-10-8h2M5 5l1 1m13-1-1 1m1 13-1-1M5 19l1-1',
    aksam:'M2 16h20M6 16a6 6 0 0 1 12 0M12 3v3M4 8l2 2m14-2-2 2M5 20h14',
    lock:'M4 10h16v11H4zM7 10V7a5 5 0 0 1 10 0v3m-5 4v3'
  };
  const titles={
    hediye:['Hediyen','Bugünkü sürprizin'],posta:['Mektuplar','Gizli mektuplar'],kedi:['Minik','Kedimiz Minik'],
    neden:['100 neden','Seni sevmemin 100 nedeni'],masa:['Polaroidler','Polaroid masası'],film:['Filmimiz','Bizim filmimiz'],
    dilek:['Dilek tut','Dilek gökyüzü'],lilyum:['Lilyumlar','Sonsuz lilyum bahçesi'],saril:['Sarıl','Sana sarılayım']
  };
  const pins={},items={};
  let stage,group,panel,prev=0,preview=null,chosen;
  function addButton(parent,label,html){
    const btn=document.createElement('button');
    btn.type='button';btn.setAttribute('aria-label',label);btn.innerHTML=html;
    parent.append(btn);return btn;
  }
  for(const [kind,[short,title]] of Object.entries(titles)){
    const btn=items[kind]=addButton(menu,title,icon(paths[kind])+'<span>'+short+'</span>');
    const pin=pins[kind]=addButton(host,title,'<i></i><span>'+short+'</span>');
    btn.dataset.oda=kind;pin.className='oda-pin';pin.tabIndex=-1;pin.hidden=true;
    for(const el of [btn,pin]){
      el.onclick=()=>showPanel(kind);
      el.onblur=el.onpointerleave=()=>{btn.classList.remove('hot');pin.classList.remove('hot');};
      el.onfocus=el.onpointerenter=()=>{btn.classList.add('hot');pin.classList.add('hot');};
    }
  }
  const tools=id('odaArac');
  const lock=addButton(tools,'Fotoğrafları kilitle',icon(paths.lock));
  lock.hidden=true;
  lock.onclick=()=>{Hatira.lock();refresh();};
  for(const [name,path,k,v] of [
    ['Uzaklaştır','M5 12h14','zoom',.84],
    ['Görünümü sıfırla','M4 9V5h5M15 5h5v4m0 6v4h-5M9 19H4v-4M12 9v6m-3-3h6','reset'],
    ['Yakınlaştır','M5 12h14m-7-7v14','zoom',1.19]
  ]){
    const b=addButton(tools,name,icon(path));b.title=name;b.onclick=()=>stage?.controls(k,v);
  }
  const phases={sabah:'Sabah',gunduz:'Gündüz',aksam:'Gün batımı',gece:'Gece'};
  const phase=()=>preview||bahce.skyTime();
  function refresh(){
    const p=phase(),clock=id('odaSaat');
    clock.innerHTML=icon(paths[p]||paths.aksam)+'<span>'+(preview?phases[p]+' · Önizleme':new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+' · '+phases[p])+'</span>'+icon('M6 8h13l-4-4m3 12H5l4 4');
    clock.title=clock.ariaLabel='Gökyüzünü değiştir, '+clock.textContent;
    room.dataset.sky=p;
    lock.hidden=!Hatira.unlocked();
    stage?.refresh();
  }
  id('odaSaat').onclick=()=>{
    const list=[null,...Object.keys(phases).filter(x=>x!==bahce.skyTime())];
    preview=list[(list.indexOf(preview)+1)%list.length];refresh();
  };
  function pin(kind,x,y){
    const el=pins[kind];
    el.hidden=false;el.style.left=x+'px';el.style.top=y+'px';
  }
  function dragControls(ctx){
    const fingers=new Map();let distance,dragged=false;
    const space=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
    ctx.on(host,'pointerdown',e=>{
      if(e.button!==0)return;
      if(!fingers.size)dragged=false;
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      e.target.setPointerCapture(e.pointerId);
      if(fingers.size===2)distance=space();
    });
    ctx.on(host,'pointermove',e=>{
      const p=fingers.get(e.pointerId);if(!p)return;
      const dx=e.clientX-p.x,dy=e.clientY-p.y;
      if(fingers.size===1&&!dragged&&Math.hypot(dx,dy)<5)return;
      dragged=true;p.x=e.clientX;p.y=e.clientY;
      if(fingers.size===2){
        const next=space();if(distance)stage?.controls('zoom',next/distance);distance=next;
      }else stage?.controls('turn',[-dx*.006,dy*.005]);
    });
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])ctx.on(host,ev,e=>fingers.delete(e.pointerId));
    ctx.on(host,'click',e=>{
      if(dragged&&e.detail){e.stopPropagation();dragged=false;return;}
      if(e.target.closest('button')||!e.detail||!stage)return;
      const box=host.getBoundingClientRect();
      const distanceTo=el=>Math.hypot(e.clientX-box.left-parseFloat(el.style.left),e.clientY-box.top-parseFloat(el.style.top));
      const nearest=Object.keys(pins).sort((a,b)=>distanceTo(pins[a])-distanceTo(pins[b]))[0];
      if(distanceTo(pins[nearest])<Math.min(box.width,box.height)*.091)showPanel(nearest);
    },{capture:true});
    ctx.on(host,'wheel',e=>{e.preventDefault();stage?.controls('zoom',Math.exp(-e.deltaY*.001));},{passive:false});
    ctx.on(host,'keydown',e=>{
      const a={ArrowLeft:[.08,0],ArrowRight:[-.08,0],ArrowDown:[0,.06],ArrowUp:[0,-.06]}[e.key];
      if(a){e.preventDefault();stage?.controls('turn',a);}
      if(['+','-','='].includes(e.key))stage?.controls('zoom',e.key==='-'?.9:1.1);
      if(e.key==='Home')stage?.controls('reset');
    });
  }
  const sleep=()=>bahce.read('minik_uyku')!=='hayir';
  function cat(ctx){
    let asleep=sleep(),loves=+bahce.read('minik_sevgi')||0,ate=+bahce.read('minik_mama')||0;
    content.innerHTML=`<div class="minik">
      <div class="minik-yard">
        <div class="minik-bed"></div>
        <button class="minik-cat" aria-label="Minik’i okşa"><img src="bahce/minik.svg" draggable="false" alt="Turuncu, çiçekli Minik">
          <svg viewBox="0 0 130 112" aria-hidden="true"><ellipse fill="#f8b372" cx="48" cy="49" rx="7.3" ry="9"/><ellipse fill="#f6a766" cx="86" cy="49" rx="7.3" ry="9"/><path d="M42 48q6 8 12 0m26 0q6 8 12 0" fill="none" stroke="#472739" stroke-width="3.3" stroke-linecap="round"/></svg>
          <i>Z z z</i>
        </button>
        <svg class="minik-bowl" aria-hidden="true" viewBox="0 0 110 60"><ellipse fill="#431434" cx="55" cy="47" rx="53" ry="8"/><path fill="#db637a" d="M4 48L16 19h78l12 29Q55 58 4 48"/><ellipse fill="#ffe6c5" cx="55" cy="20" rx="40" ry="10"/><ellipse fill="#5d2934" cx="55" cy="20" rx="32" ry="7"/><g fill="#b96b43">${Array.from({length:12},(_,i)=>'<circle r="6" cx="'+(28+i*13%54)+'" cy="'+(10+i*7%12)+'"/>').join('')}</g><path fill="#fff2d8" d="M55 47C35 33 51 30 55 36C59 30 75 33 55 47"/></svg>
      </div><p role="status"></p><div class="minik-actions">
      <button>Okşa</button><button>Mama ver</button><button></button></div><small></small></div>`;
    const root=content.firstElementChild,kit=root.querySelector('.minik-cat'),buttons=root.querySelectorAll('.minik-actions button');
    function update(msg){
      root.classList.toggle('sleep',asleep);root.classList.toggle('full',Date.now()-ate<60000);
      root.querySelector('p').textContent=msg;
      root.querySelector('small').textContent=loves?'Minik’i '+loves+' kez sevdin.':'Başını okşamak için parmağını gezdir.';
      buttons[2].textContent=asleep?'Uyandır':'Uyut';
      bahce.write('minik_uyku',asleep?'evet':'hayir');
    }
    function love(){
      loves++;bahce.write('minik_sevgi',loves);asleep=false;
      update(['Mırrr… Elini çekme.','Biraz da kulağımın arkasını…','En çok senin kucağını seviyorum.'][loves%3]);
      const b=kit.getBoundingClientRect();bahce.burst(b.x+b.width*.52,b.y+33);
      if(!bahce.still)kit.animate([{rotate:'0deg'},{rotate:'-11deg',translate:'0 -9%'},{rotate:'0deg'}],440);
    }
    let stroke=0;
    kit.onpointermove=e=>{if(e.buttons&&Date.now()-stroke>520){stroke=Date.now();love();}};
    kit.onclick=()=>{if(Date.now()-stroke>520)love();};
    buttons[0].onclick=love;
    buttons[1].onclick=()=>{
      asleep=false;
      if(Date.now()-ate<60000)return update('Karnım tok, şimdi oyun zamanı!');
      ate=Date.now();bahce.write('minik_mama',ate);update('Nefisti, Tuana! Mırr…');
      if(!bahce.still)kit.animate([{translate:'0 0'},{translate:'23% 9%',rotate:'16deg'},{translate:'22% 3%'},{translate:'23% 9%',rotate:'16deg'},{translate:'0 0'}],1400);
    };
    buttons[2].onclick=()=>{asleep=!asleep;update(asleep?'Rüyamda ikinizi gördüm…':'Günaydın! Özledim seni.');};
    update(asleep?'Şşş… Minik uyuyor.':'Mırr… Yanıma gelir misin?');
  }
  function closePanel(){
    if(!panel)return;
    panel.dispose();panel=null;chosen=null;
    modal.close();content.replaceChildren();refresh();
  }
  function showPanel(kind,push=true){
    if(panel)closePanel();
    panel=scope.child();chosen=kind;panel.close=back;panel.burst=bahce.burst;
    modal.dataset.kind=kind;id('odaTitle').textContent=titles[kind][1];
    modal.showModal();modal.scrollTop=0;
    if(push)history.pushState({screen:'ana.html',room:true,kind},'');
    if(kind==='kedi')cat(panel);
    else if(['film','masa'].includes(kind))Hatira.open(kind,content,panel);
    else if(['lilyum','dilek'].includes(kind))Pencere.open(kind,content,panel);
    else Mektuplar.open(kind,content,panel);
  }
  async function enter(push=true){
    if(group)return;
    if(push)history.pushState({screen:'ana.html',room:true},'');
    prev=scrollY;home.hidden=true;room.hidden=false;
    document.body.classList.add('in-room');
    launcher.setAttribute('aria-expanded','true');window.scrollTo(0,0);
    const ctx=group=scope.child();
    tools.hidden=false;refresh();dragControls(ctx);
    ctx.interval(refresh,15000);
    host.focus({preventScroll:true});
    try{
      const T=await scope.three();
      if(ctx.signal.aborted)return;
      stage=OdaSahne(T,host,ctx,{pin,sleep,phase,paused:()=>modal.open});
    }catch(err){console.warn(err);}
    if(ctx.signal.aborted)return;
    id('odaDurum').hidden=true;
    if(!stage){
      tools.hidden=true;
      // WebGL kapalıysa aynı sahnenin dört ışıkta alınmış görünümlerini kullan.
      const img=document.createElement('img');img.className='oda-still';img.alt='Bizim odamız';
      host.prepend(img);ctx.cleanup(()=>img.remove());
      const coords=[[.6656,.7138],[.6255,.4641],[.3531,.5484],[.5375,.6657],[.1782,.3598],[.7621,.4943],[.6368,.279],[.5148,.3091],[.2728,.5244]];
      function size(){
        const w=host.clientWidth,h=host.clientHeight,scale=Math.min(w/1066,h/892);
        Object.keys(pins).forEach((k,i)=>pin(k,w/2+(coords[i][0]-.5)*1066*scale,h/2+(coords[i][1]-.5)*892*scale));
      }
      const observer=new ResizeObserver(size);observer.observe(host);ctx.cleanup(()=>observer.disconnect());
      stage={controls(){},refresh(){
        const path='bahce/oda-'+phase()+'.webp';
        if(img.getAttribute('src')!==path)img.src=path;
      }};
      stage.refresh();
    }
  }
  function leave(){
    if(!group)return;
    closePanel();Hatira.lock();group.dispose();group=stage=preview=null;
    for(const pin of Object.values(pins))pin.hidden=true;
    room.hidden=true;home.hidden=false;id('odaDurum').hidden=false;
    document.body.classList.remove('in-room');launcher.setAttribute('aria-expanded','false');
    window.scrollTo(0,prev);launcher.focus({preventScroll:true});
  }
  function back(){if(history.state?.room)history.back();else if(panel)closePanel();else leave();}
  scope.on(window,'popstate',e=>{
    if(!e.state?.room){leave();return;}
    if(!group)enter(false);
    if(e.state.kind&&e.state.kind!==chosen)showPanel(e.state.kind,false);
    if(!e.state.kind)closePanel();
  });
  scope.on(window,'pagehide',()=>{if(group){Hatira.lock();refresh();}});
  scope.on(id('motion'),'click',()=>stage?.refresh());
  scope.on(document,'keydown',e=>{
    if(e.key==='Escape'&&group&&!modal.open&&!e.repeat){e.preventDefault();back();}
  });
  modal.oncancel=e=>{e.preventDefault();back();};
  modal.onclick=e=>{
    if(e.target!==modal)return;
    const b=modal.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)back();
  };
  id('odaKapat').onclick=id('odaDon').onclick=back;
  launcher.onclick=()=>enter();
  scope.cleanup(leave);
};
