// Bağlantılar aynı belgede açılır. Şarkı sayfa değişirken yeniden yüklenmez.
(() => {
  'use strict';
  const pages = window.Bahcem = Object.create(null);
  const routes = {
    'index.html':['giris'],
    'ana.html':['giris','biz','buket','oda'],
    '1.html':['giris'],
    '3.html':['album'],
    'kalp.html':['giris','ritim'],
    'kar.html':['kis'],
    'kar2.html':['kis']
  };
  const local = location.protocol==='file:';
  const initial=location.pathname.split('/').pop()||'index.html';
  const valid=key=>Object.hasOwn(routes,key);
  let active=initial, version=0, clear, localPages;
  function scope(){
    const controller=new AbortController();
    const signal=controller.signal;
    const timers=new Set(),frames=new Set(),cleanup=[];
    const on=(obj,type,cb,options)=>obj.addEventListener(type,cb,{...options,signal});
    function dispose(){
      if(signal.aborted)return;
      controller.abort();
      for(const fn of cleanup)fn();
      timers.forEach(clearTimeout);
      frames.forEach(cancelAnimationFrame);
    }
    return {
      signal, on, cleanup:fn=>cleanup.push(fn), navigate, dispose, child:scope,
      timeout(fn,ms){
        const timer=setTimeout(()=>{timers.delete(timer);if(!signal.aborted)fn();},ms);
        timers.add(timer);return timer;
      },
      interval(fn,ms){
        const timer=setInterval(fn,ms);timers.add(timer);return timer;
      },
      animate(fn){
        const frame=requestAnimationFrame(t=>{frames.delete(frame);if(!signal.aborted)fn(t);});
        frames.add(frame);return frame;
      }
    };
  }
  function mount(name) {
    active=name;
    for(const link of document.querySelectorAll('link[data-screens]')){
      link.media=link.dataset.screens.split(' ').includes(name)?'all':'not all';
    }
    const current=scope();
    clear=current.dispose;
    pages.bahce(current);
    bahceMusic.install();
    for(const module of routes[name])pages[module](current);
  }
  function localMarkup(){
    // file:// üzerinde tarayıcılar fetch ile kardeş dosya okumayı engelleyebilir.
    return localPages ||= new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='bahce/yerel.js';
      script.onload=()=>resolve(window.yerelSayfalar);
      script.onerror=reject;
      document.head.append(script);
    });
  }
  async function markup(name){
    if(local)return (await localMarkup())[name];
    const result=await fetch(name,{mode:'same-origin',redirect:'error'});
    if(!result.ok)throw Error(name);
    const doc=new DOMParser().parseFromString(await result.text(),'text/html');
    if(!doc.body.dataset.scene)throw Error(name);
    return {scene:doc.body.dataset.scene,title:doc.title,html:doc.body.innerHTML};
  }
  async function navigate(name,replace=false,fromHistory=false){
    if(!valid(name))return;
    const token=++version;
    try{
      const next=await markup(name);
      if(token!==version)return;
      if(!fromHistory){
        const path=local ? (name===initial?location.href.split('#')[0]:'#'+name) : name;
        history[replace?'replaceState':'pushState']({screen:name},'',path);
      }
      clear();
      document.body.className='';
      document.body.dataset.scene=next.scene;
      document.title=next.title;
      const template=document.createElement('template');
      template.innerHTML=next.html;
      for (const child of [...document.body.childNodes]) {
        if(child.id!=='sarki')child.remove();
      }
      document.body.append(template.content);
      window.scrollTo(0,0);
      mount(name);
    }catch(error){
      // Eski bağlantılar ve normal sayfa yükleme de çalışmaya devam eder.
      if(token===version)location.replace(name);
    }
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0||a.hasAttribute('download')||a.target)return;
    const name=a.getAttribute('href');
    if(valid(name)){
      e.preventDefault();
      navigate(name);
    }
  });
  window.addEventListener('popstate',event=>{
    const name=event.state?.screen||initial;
    if(name!==active)navigate(name,false,true);
  });
  document.addEventListener('DOMContentLoaded',()=>{
    const desired=local?location.hash.slice(1):'';
    const initialPage=valid(initial)?initial:'index.html';
    history.replaceState({screen:initialPage},'');
    if(valid(desired)&&desired!==initialPage) {
      clear=()=>{};
      navigate(desired,true);
    } else mount(initialPage);
  },{once:true});
})();
