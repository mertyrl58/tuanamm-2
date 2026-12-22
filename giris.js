Bahcem.giris = function(scope) {
  const { read, write, burst } = window.bahce;
  const id = name => document.getElementById(name);
  const gate = document.body.dataset.scene === 'gate';
  const targets = ['ana.html', '1.html'];
  const signedIn = () => read('tuana_auth') === '1' && read('tuana_user') === 'tuana';
  function checkSession() {
    const target = read('tuana_target');
    if (gate && signedIn() && targets.includes(target)) scope.navigate(target,true);
    if (!gate && !signedIn()) scope.navigate('index.html',true);
  }
  checkSession();
  scope.on(window,'pageshow', event => {
    if (event.persisted) checkSession();
  });
  scope.on(window,'storage', event => {
    if(event.key==='tuana_auth' && event.newValue===null && !gate) checkSession();
  });
  id('logout')?.addEventListener('click', () => {
    ['tuana_auth','tuana_user','tuana_target'].forEach(key=>write(key,null));
    scope.navigate('index.html',true);
  });
  const note = id('secretModal');
  if (note) {
    id('secretBtn').onclick=()=>{
      note.showModal();
      const rect=note.querySelector('img').getBoundingClientRect();
      burst(rect.left+rect.width/2,rect.bottom,12);
    };
    id('closeModal').onclick=()=>note.close();
    note.addEventListener('click',e=>{
      const rect=note.getBoundingClientRect();
      if(e.target===note && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)) note.close();
    });
  }
  if (id('retry')) id('retry').onclick=()=>id('logout').click();
  if (!gate) return;

  // Bu iki anahtar eski sürümdeki sürprizleri açar. Statik sitede erişim koruması sağlamaz.
  const doors = new Map([['yerli','ana.html'],['şahin','1.html']]);
  const form=id('loginForm'), user=id('u'), pass=id('p'), error=id('err'), submit=id('submitBtn');
  id('togglePass').onclick=()=>{
    const hidden=pass.type==='password';
    pass.type=hidden?'text':'password';
    id('togglePass').setAttribute('aria-label',hidden?'Şifreyi gizle':'Şifreyi göster');
    pass.focus();
  };
  id('clear').onclick=()=>{
    form.reset();id('clear').disabled=true;error.textContent='';user.focus();
  };
  form.oninput=()=>{id('clear').disabled=!user.value && !pass.value;error.textContent='';};
  form.onsubmit=e=>{
    e.preventDefault();
    if(submit.disabled) return;
    const name=user.value.trim().toLocaleLowerCase('tr-TR');
    const target=doors.get(pass.value.trim().normalize('NFC'));
    if(name!=='tuana' || !target) {
      error.textContent='Bir harf karışmış olabilir. Tekrar dener misin?';
      pass.value='';pass.focus();
      if(!bahce.still) form.animate([0,-6,5,-4,3,0].map(x=>({transform:'translateX('+x+'px)'})),310);
      return;
    }
    write('tuana_target',target);write('tuana_user',name);write('tuana_auth','1');
    if (!signedIn()) {
      error.textContent='Bahçeye girmek için tarayıcıda site verilerine izin ver.';
      return;
    }
    submit.disabled=true;submit.querySelector('span').textContent='Hoş geldin';
    const rect=submit.getBoundingClientRect();
    burst(rect.x+rect.width/2,rect.y+rect.height/2,26);
    document.body.classList.add('entering');
    scope.timeout(()=>scope.navigate(target,true), bahce.still?0:700);
  };
};
