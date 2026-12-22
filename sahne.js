// Küçük ev. Tüm ölçüler aynı dünya koordinatlarında, y yukarı bakıyor.
window.OdaSahne = function(T, host, ctx, room) {
  'use strict';
  const {PI,abs,cos,sin,min,max,sqrt,round}=Math, tau=PI*2;
  const V=(...v)=>new T.Vector3(...v), C=c=>new T.Color(c);
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})||canvas.getContext('webgl',{alpha:true,antialias:true});
  if(!gl)return null;
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene(), cam=new T.OrthographicCamera(-7,7,5,-5,.2,80);
  const stat=new T.Group();scene.add(stat);
  const cleanup=new Set();
  const keep=v=>{cleanup.add(v);return v;};
  let seed=1917;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const place=(obj,x,y,z,parent=stat)=>{obj.position.set(x,y,z);parent.add(obj);return obj;};
  const group=(x,y,z,parent)=>place(new T.Group(),x,y,z,parent);
  const materials=new Map();
  function paint(color){
    if(color.isMaterial)return color;
    if(!materials.has(color))materials.set(color,keep(new T.MeshStandardMaterial({color,roughness:.78})));
    return materials.get(color);
  }
  const lit=c=>keep(new T.MeshBasicMaterial({color:c}));
  function mesh(geo,col,x,y,z,parent){
    const m=new T.Mesh(keep(geo),paint(col));
    m.castShadow=m.receiveShadow=!m.material.isMeshBasicMaterial;
    return place(m,x,y,z,parent);
  }
  // Subdivided edges let the light roll around corners of the woodwork.
  const shapes=new Map();
  function cushion(w,h,d,r){
    const key=[w,h,d,r].join();
    if(shapes.has(key))return shapes.get(key);
    if(!r)return new T.BoxGeometry(w,h,d);
    r=min(r,w/2,h/2,d/2)*.998;
    const g=new T.BoxGeometry(1,1,1,5,5,5),p=g.attributes.position,n=g.attributes.normal;
    const v=V(),center=V(),extent=V(w,h,d).multiplyScalar(.5).addScalar(-r);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      center.copy(v).set(Math.sign(v.x),Math.sign(v.y),Math.sign(v.z)).multiply(extent);
      v.set(v.x-Math.sign(v.x)*.1,v.y-Math.sign(v.y)*.1,v.z-Math.sign(v.z)*.1).normalize();
      n.setXYZ(i,v.x,v.y,v.z);
      v.multiplyScalar(r).add(center);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    shapes.set(key,g);return g;
  }
  const box=(x,y,z,w,h,d,c,r=0,parent)=>mesh(cushion(w,h,d,r),c,x,y,z,parent);
  const ballG=new T.SphereGeometry(1,20,14),tinyG=new T.SphereGeometry(1,10,8);
  function ball(x,y,z,w,h,d,c,parent){
    const obj=mesh(max(w,h,d)<.14?tinyG:ballG,c,x,y,z,parent);
    obj.scale.set(w,h,d);return obj;
  }
  const cyl=(x,y,z,top,bot,h,c,parent,n=28)=>mesh(new T.CylinderGeometry(top,bot,h,n),c,x,y,z,parent);
  function cord(pts,r,c,parent,steps){
    return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),steps||max(8,pts.length*3),r,7,false),c,0,0,0,parent);
  }
  function decal(x,y,z,w,h,mat,parent,side=0) {
    const pl=mesh(new T.PlaneGeometry(w,h),mat,x,y,z,parent);
    pl.rotation.y=side;pl.castShadow=false;return pl;
  }
  function texture(w,h,draw){
    const paper=document.createElement('canvas');paper.width=w;paper.height=h;
    draw(paper.getContext('2d'),w,h);
    const t=keep(new T.CanvasTexture(paper));t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  function surface(map,unlit=false,transparent=false){
    const M=unlit?T.MeshBasicMaterial:T.MeshStandardMaterial;
    return keep(new M({map,transparent,depthWrite:!transparent}));
  }
  const haze=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    for(const [i,a] of [[0,1],[.17,.57],[.42,.23],[.7,.07],[1,0]])g.addColorStop(i,'rgba(255,255,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const shadows=keep(new T.MeshBasicMaterial({map:haze,transparent:true,color:0x381128,opacity:.64,depthWrite:false}));
  function shadow(x,y,z,w,d){
    const obj=decal(x,y,z,w,d,shadows);obj.rotation.x=-PI/2;return obj;
  }
  const glowMat=keep(new T.SpriteMaterial({map:haze,transparent:true,blending:T.AdditiveBlending,color:0xff9d41,opacity:.75,depthWrite:false}));
  function glow(x,y,z,s,parent=scene){
    const obj=place(new T.Sprite(glowMat),x,y,z,parent);obj.scale.setScalar(s);return obj;
  }
  const ivory=0xffe0b8,cream=0xffefda,walnut=0x793c46,wood=0xb76053,honey=0xe29368,gold=0xffba5b,berry=0xb62654,
        pink=0xf16e91,peach=0xffa093,rose=0xffb5c3,plum=0x532039,green=0x36856b,sage=0x75b875,light=lit(0xffefa9);
  const hemi=place(new T.HemisphereLight(0xffe3e9,0xeb839a,1.63),0,6,0,scene);
  const key=place(new T.DirectionalLight(0xffe1b9,2.05),4,9,4,scene);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.3,far:22});
  key.shadow.mapSize.set(1536,1536);key.shadow.normalBias=.022;key.shadow.bias=-.00035;
  keep(key.shadow);
  place(new T.DirectionalLight(0xffb1c8,.54),-7,4,5,scene);
  place(new T.PointLight(0xff873b,7,5,1.55),-3.34,2.2,-1.35,scene);
  const skyLight=place(new T.PointLight(0x987aff,9,6,1.5),-.4,3.05,-2.65,scene);
  const anchors={},frames=[];
  function mark(id,x,y,z){anchors[id]=V(x,y,z);}
  function heart(x,y,z,size,c,parent){
    const path=new T.Shape();
    path.moveTo(0,-.48);path.bezierCurveTo(-1,.13,-.28,.69,0,.28);
    path.bezierCurveTo(.28,.69,1,.13,0,-.48);
    const obj=mesh(new T.ExtrudeGeometry(path,{depth:.14,bevelThickness:.07,bevelSize:.055,bevelSegments:3,curveSegments:14}),c,x,y,z,parent);
    obj.scale.setScalar(size);return obj;
  }
  // Plinth, floorboards and wallpaper
  box(0,-.36,0,9.94,.48,7.94,walnut,.21);
  box(0,-.22,0,9.95,.09,7.95,gold,.04);
  box(0,-.12,0,9.92,.19,7.92,wood,.08);
  const floorMap=texture(1536,1216,(c,w,h)=>{
    c.fillStyle='#874152';c.fillRect(0,0,w,h);
    for(let i=0;i<16;i++)for(let j=-1;j<4;j++){
      let x=j*512+((i*211)%512),y=i*76;
      c.fillStyle=['#d28363','#d8896e','#cf785e','#eb9773'][round(rand()*3)];c.fillRect(x+1,y+1,510,74);
      for(let k=0;k<26;k++){
        const b=y+rand()*74;
        c.strokeStyle=k%2?'#ffdbaf29':'#97403419';c.lineWidth=rand()*2;
        c.beginPath();c.moveTo(x,b);c.bezierCurveTo(x+250,b+rand()*13-7,x+400,b+rand()*9-5,x+511,b);c.stroke();
      }
    }
    for(const dir of [true,false]){
      const g=c.createLinearGradient(0,0,dir?0:230,dir?230:0);
      g.addColorStop(0,'#421028cc');g.addColorStop(1,'#42102800');c.fillStyle=g;c.fillRect(0,0,w,h);
    }
  });
  decal(0,0,0,9.61,7.61,surface(floorMap)).rotation.x=-PI/2;
  const wall=(left)=>{
    const width=left?7.76:9.76;
    const wall=group(left?-4.8:0,0,left?0:-3.8);
    if(left)wall.rotation.y=PI/2;
    const wb=(x,y,z,w,h,d,c,r=0)=>box(x,y,z,w,h,d,c,r,wall);
    wb(0,2.5,-.06,width,5,.2,wood,.065);
    const wallMap=texture(left?1248:1560,800,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b46473');g.addColorStop(.16,'#ed9391');g.addColorStop(1,'#b65064');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      for(let x=0;x<w;x+=104){
        c.fillStyle='#ffe5b319';c.fillRect(x,0,52,h);
        for(let y=0;y<h;y+=94){
          c.fillStyle='#ffcdad88';c.beginPath();c.moveTo(x+26,y-10);
          c.lineTo(x+32,y);c.lineTo(x+26,y+10);c.lineTo(x+20,y);c.fill();
        }
      }
      const shade=c.createLinearGradient(left?w:0,0,left?w-290:290,0);
      shade.addColorStop(0,'#491535bb');shade.addColorStop(1,'#62243a00');
      c.fillStyle=shade;c.fillRect(0,0,w,h);
    });
    decal(0,2.5,.046,width-.07,4.95,surface(wallMap),wall);
    wb(0,.58,.07,width,1.16,.09,walnut);
    for(let x=-width/2+.23;x<width/2;x+=.47)wb(x,.6,.12,.455,1.1,.042,0xa24c52,.02);
    wb(0,.11,.17,width,.22,.17,wood,.045);
    wb(0,1.12,.16,width,.14,.12,honey,.05);
    wb(0,1.21,.137,width,.038,.08,gold);
    wb(0,5,.01,width+.1,.2,.35,walnut,.075);
    wb(0,4.86,.07,width,.085,.19,honey,.035);
    wb(left?-width/2:width/2,2.46,0,.22,5.07,.32,wood,.08);
    wb(left?-width/2:width/2,2.48,.16,.058,4.93,.025,gold);
    return wall;
  };
  const leftWall=wall(true),backWall=wall(false);
  box(-4.68,2.46,-3.68,.22,5.04,.22,walnut,.06);
  // The sky, distant houses and rain share one dynamic window texture.
  let rainCtx,phase;
  const skyline=document.createElement('canvas');skyline.width=768;skyline.height=480;
  const windowTex=texture(768,480,c=>{rainCtx=c;});
  const streaks=Array.from({length:105},()=>[rand()*830,rand()*520,rand()*260+260,1+rand()*2]);
  function sky(){
    phase=room.phase();
    const night=phase==='gece',day=phase==='gunduz';
    const c=skyline.getContext('2d'),g=c.createLinearGradient(0,0,0,430);
    const colors={gece:['#170e44','#6142a8','#ff93ab'],sabah:['#526bb5','#ed91b2','#ffe198'],aksam:['#4e3385','#fa7278','#ffd480'],gunduz:['#287bd4','#79d7ff','#ffe4ce']}[phase];
    colors.forEach((v,i)=>g.addColorStop(i/2,v));c.fillStyle=g;c.fillRect(0,0,768,480);
    skyLight.color.set(night?0x9c84ff:day?0xb1dfff:0xff9956);
    hemi.intensity=day?2.24:night?1.48:1.76;
    const x=501,y=phase==='aksam'?258:125;
    c.fillStyle='#fff7cc';c.shadowBlur=35;c.shadowColor='#ffcf7d';
    c.beginPath();c.arc(x,y,57,.0,tau);c.fill();c.shadowBlur=0;
    if(night){
      c.fillStyle=g;c.beginPath();c.arc(x+21,y-18,52,0,tau);c.fill();
      c.fillStyle='#fff2ce';
      for(let i=0;i<90;i++)c.fillRect(i*233%768,i*i*17%327,2+i%3,2+i%3);
    }else{
      c.fillStyle='#ffebda5c';
      for(let i=0;i<16;i++){c.beginPath();c.ellipse(i*215%790,i*i*17%240+50,80,11,0,0,tau);c.fill();}
    }
    for(let j=0;j<3;j++)for(let i=0;i<20;i++){
      const x=i*48-10*j,y=380+j*48-(i*i*57+j*13)%109;
      c.fillStyle=['#48336465','#392658a8','#2e1f4a'][j];c.fillRect(x,y,51,220);
      for(let a=0;a<3;a++)for(let b=0;b<9;b++)if((a+5*b+i)%4===0){
        c.fillStyle=day?'#bdb4da80':'#ffd888';c.fillRect(x+8+a*12,y+8+b*16,6,9);
      }
    }
  }
  function rain(t){
    rainCtx.drawImage(skyline,0,0);
    rainCtx.strokeStyle='#f6efff70';
    for(const [x,y,v,s] of streaks){
      const b=(y+t*v)%540-30,a=x-b*.15;
      rainCtx.lineWidth=s;rainCtx.beginPath();rainCtx.moveTo(a,b);rainCtx.lineTo(a-s*1.1,b+s*8);rainCtx.stroke();
    }
    windowTex.needsUpdate=true;
  }
  const wx=-.57;
  box(wx,2.96,-3.61,4.52,3.03,.2,walnut,.08);
  decal(wx,2.96,-3.5,4.32,2.87,surface(windowTex,true));
  for(const dir of [-1,1]){
    box(wx+dir*2.16,2.94,-3.42,.14,2.94,.17,ivory,.03);
    box(wx,2.94+dir*1.45,-3.42,4.5,.13,.2,ivory,.03);
  }
  box(wx,2.94,-3.4,.08,2.87,.13,ivory,.02);
  box(wx,2.85,-3.4,4.26,.08,.12,ivory,.02);
  box(wx,1.44,-3.33,4.85,.16,.57,honey,.06);
  box(wx,4.61,-3.25,5.27,.07,.07,gold,.03);
  mark('dilek',-.03,3.63,-3.35);
  // Draped curtains pulled back by gold cords
  for(const dir of [-1,1]){
    const geo=new T.PlaneGeometry(1,1,56,38),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)+.5,t=.5-p.getY(i),pin=sin(min(1,t/.73)*PI*.5)**2;
      const width=1.16-.84*pin+.62*(max(0,t-.73)/.27)**2;
      p.setXYZ(i,wx+dir*(2.49-u*width+.04*sin(7*t)),4.58-3.54*t-.06*sin(PI*u)*t,-3.13+(.115-.05*pin)*cos(u*tau*4)+.12*sin(t*PI*1.4));
    }
    geo.computeVertexNormals();
    const fabric=keep(new T.MeshStandardMaterial({color:0xc33160,side:T.DoubleSide}));
    mesh(geo,fabric,0,0,0);
    ball(wx+dir*2.32,2.01,-3.12,.265,.093,.2,gold);
    ball(wx+dir*2.63,4.61,-3.25,.118,.118,.118,gold);
  }
  // Wool rug with embroidered scallops and tiny daisies
  const rugMap=texture(960,960,c=>{
    c.translate(480,480);
    function ring(r,col,thick){
      c.strokeStyle=col;c.lineWidth=thick;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    }
    c.fillStyle='#c03960';c.beginPath();c.arc(0,0,456,0,tau);c.fill();
    ring(422,'#ef6b83',54);ring(454,'#69283e',7);ring(391,'#ffa997',9);
    ring(369,'#ffbf93',3);ring(306,'#f77788',6);ring(260,'#e55573',56);
    for(let i=0;i<96;i++){
      c.rotate(tau/96);
      c.fillStyle='#ffe0ac';c.fillRect(-5,450,10,23);
      if(i%4===0){
        c.save();c.translate(0,337);
        for(let j=0;j<6;j++){c.rotate(tau/6);c.beginPath();c.ellipse(0,15,6,11,0,0,tau);c.fill();}
        c.restore();
      }
      c.beginPath();c.arc(0,421,5,0,tau);c.fill();
    }
    for(let i=0;i<19000;i++){c.fillStyle=i%2?'#7a293519':'#fff1ce22';c.fillRect(rand()*900-450,rand()*900-450,3,2);}
  });
  const rug=decal(.85,.028,.98,5.2,4.86,surface(rugMap,false,true));
  rug.rotation.x=-PI/2;
  // Tufted headboard, duvet, cushions
  const bz=1.34;
  shadow(-2.4,.04,bz,6.6,4.8);
  for(const x of [-4.14,-.39])for(const z of [bz-1.39,bz+1.39])cyl(x,.23,z,.102,.079,.46,walnut);
  box(-2.29,.45,bz,4.53,.42,3.32,wood,.16);
  box(-2.29,.54,bz,4.57,.083,3.34,honey,.04);
  box(-4.41,1.25,bz,.31,2.19,3.57,walnut,.15);
  for(let j=0;j<6;j++)box(-4.21,1.61,bz-1.404+j*.561,.35,1.47-.115*abs(j-2.5),.563,0xcf5278,.167);
  box(-2.25,.8,bz,4.4,.56,3.29,cream,.25);
  box(-1.58,1,bz,3.22,.59,3.48,0xff96aa,.277);
  for(let i=0;i<7;i++)box(-1.54,1.18,bz+(i-3)*.487,3.17,.31,.508,0xffa5b4,.15);
  box(-2.96,1.26,bz,.48,.31,3.54,0xffe1cd,.148);
  box(-.65,1.3,bz,.96,.17,3.56,berry,.083);
  for(const side of [-1,1]){
    box(-.65,.967,bz+side*1.73,.96,.82,.12,berry,.06);
    for(let j=0;j<13;j++)box(-1.09+j*.073,.5,bz+side*1.742,.037,.18,.049,peach,.017);
    for(const x of [-.985,-.899,-.391,-.306])box(x,1.39,bz,.025,.013,3.47,peach);
    const a=box(-3.71,1.38,bz+.77*side,1.1,.51,1.43,cream,.25);a.rotation.z=-.44;
    const b=box(-3.33,1.5,bz+.71*side,.43,.86,1.08,side<0?rose:0xed789b,.208);b.rotation.z=.36;
  }
  heart(-3.06,1.68,bz,.76,berry).rotation.y=PI/2;
  mark('saril',-2.86,1.65,bz);
  // A sleepy ginger kitten with its paws tucked under its chin
  const cat=group(-1.56,1.35,1.56,scene);cat.rotation.y=.63;
  const fur=0xf99040,tabby=0xb34122;
  ball(-.15,.273,-.08,.685,.352,.447,fur,cat);
  cord([[-.58,.22,-.18],[-.8,.19,.13],[-.67,.113,.36],[-.23,.11,.48]],.108,fur,cat);
  ball(-.22,.11,.48,.121,.113,.111,cream,cat);
  const head=group(.245,.51,.23,cat);
  ball(0,0,0,.467,.38,.356,fur,head);
  for(const dir of [-1,1]){
    const ear=cyl(.295*dir,.299,0,.028,.183,.396,fur,head,12);ear.rotation.z=-dir*.41;
    cyl(.289*dir,.321,.077,.005,.105,.238,pink,head,10).rotation.z=-dir*.41;
    ball(.16*dir,-.35,.137,.151,.104,.16,cream,head);
    ball(.09*dir,-.115,.309,.142,.105,.066,cream,head);
    ball(.29*dir,-.096,.272,.059,.032,.03,peach,head);
    for(let j=0;j<2;j++)ball(.412*dir,.065-j*.096,.13,.044,.032,.074,tabby,head);
  }
  ball(0,-.073,.38,.043,.03,.025,plum,head);
  for(let j=-1;j<=1;j++)ball(.097*j,.26,.235,.03,.091,.039,tabby,head).rotation.x=-.75;
  const eyes=group(0,0,0,head),closed=group(0,0,0,head);
  for(const d of [-1,1]){
    ball(.18*d,.027,.33,.045,.065,.036,plum,eyes);ball(.18*d+.008,.05,.36,.014,.015,.009,cream,eyes);
    cord([[d*.107,.024,.35],[d*.18,-.006,.34],[d*.244,.031,.305]],.015,plum,closed,8);
  }
  mark('kedi',-1.34,1.92,1.61);
  // Nightstand, pleated warm lamp, and a potted monstera
  shadow(-3.75,.015,-1.17,2,2.2);
  box(-3.83,.58,-1.22,1.29,1.08,1.3,wood,.086);
  for(let j=0;j<2;j++){
    box(-3.15,.38+.49*j,-1.22,.12,.44,1.15,honey,.058);
    ball(-3.05,.38+.49*j,-1.22,.075,.072,.072,gold);
  }
  box(-3.83,1.16,-1.22,1.42,.135,1.41,ivory,.055);
  function lamp(x,y,z,s){
    const g=group(x,y,z);g.scale.setScalar(s);
    cyl(0,.05,0,.305,.34,.09,gold,g);
    ball(0,.26,0,.245,.273,.245,0xee5371,g);
    cyl(0,.58,0,.05,.045,.54,gold,g);
    const shade=new T.CylinderGeometry(.36,.58,.69,64,1,true);
    const p=shade.attributes.position;
    for(let i=1;i<p.count;i+=2){
      if(i===65)continue;
      const j=i<65?i:i-1;
      p.setXYZ(j,p.getX(j)*.924,p.getY(j),p.getZ(j)*.924);
    }
    shade.computeVertexNormals();
    mesh(shade,keep(new T.MeshStandardMaterial({color:ivory,emissive:0xff812b,emissiveIntensity:1.34,side:T.DoubleSide})),0,1.02,0,g);
    cyl(0,.68,0,.58,.58,.046,light,g,48);cyl(0,1.36,0,.36,.36,.045,light,g,48);
    ball(0,1.426,0,.095,.084,.095,gold,g);glow(x,y+s,z+.22*s,3.7*s);
  }
  lamp(-3.79,1.23,-1.25,1.04);
  function plant(x,y,z,s){
    const g=group(x,y,z);g.scale.setScalar(s);
    cyl(0,.3,0,.41,.288,.61,ivory,g);
    cyl(0,.57,0,.442,.435,.105,honey,g);
    cyl(0,.63,0,.37,.37,.02,plum,g);
    for(let i=0;i<15;i++){
      const a=i*2.4,h=1.62-.06*i,d=.16+.032*i;
      const stem=group(0,0,0,g);stem.rotation.y=a;
      cord([[0,.6,0],[d*.32,h*.8,0],[d,h,0]],.016,green,stem,6);
      const leaf=ball(d,h,0,.162,.418,.093,i%3?sage:green,stem);
      leaf.rotation.z=-.6-i*.09;
    }
  }
  plant(-3.74,0,-2.83,1.58);
  // Keepsake frames. Photographs only appear once the album is unlocked.
  for(let i=0;i<4;i++){
    const z=2.88-i*1.24,y=3.28+sin(i*1.94)*.145;
    box(-4.69,y,z,.15,1.16,.97,i%2?walnut:honey,.04);
    box(-4.605,y,z,.04,1.018,.845,cream);
    const c=texture(180,200,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,['#69388a','#e67264','#274993','#c15f88'][i]);grad.addColorStop(1,'#ffb983');
      c.fillStyle=grad;c.fillRect(0,0,w,h);c.fillStyle='#ffe3b2';c.beginPath();c.arc(53+23*i,69-i*6,31,0,tau);c.fill();
      for(let j=0;j<3;j++){
        c.fillStyle=['#bd6284','#983e66','#532144'][j];c.beginPath();c.moveTo(0,h);
        for(let x=0;x<=w;x+=2)c.lineTo(x,121+j*28+20*cos(x*.036+i+j*2.3));c.lineTo(w,h);c.fill();
      }
    });
    decal(-4.58,y,z,.72,.854,surface(c,true),stat,PI/2);
    frames.push([V(-4.575,y+.427,z+.36),V(-4.575,y+.427,z-.36),V(-4.575,y-.427,z+.36)]);
  }
  mark('masa',-4.46,3.29,1.3);
  // Writing desk
  shadow(-.51,.01,-2.61,4.97,2.77);
  for(const x of [-2.01,1.04])for(const z of [-3.25,-2.11])cyl(x,.694,z,.102,.071,1.35,walnut);
  box(-.5,1.23,-2.65,3.29,.37,1.24,wood,.05);
  for(let i=-1;i<=1;i++){
    box(-.5+i*1.064,1.24,-2.004,1.026,.298,.09,honey,.035);
    ball(-.5+i*1.064,1.24,-1.924,.058,.058,.049,gold);
  }
  box(-.5,1.502,-2.65,3.62,.198,1.63,honey,.079);
  box(-.5,1.49,-2.65,3.63,.05,1.644,gold,.025);
  cyl(-.08,.82,-1.14,.575,.6,.236,pink);
  cyl(-.08,.94,-1.14,.548,.582,.034,ivory);
  for(let i=0;i<4;i++){const n=i*PI/2+.4;cyl(-.08+.36*cos(n),.37,-1.14+.36*sin(n),.069,.055,.74,wood);}
  shadow(-.08,.014,-1.14,1.72,1.72);
  // Lily bouquet
  const vase=group(-1.64,1.61,-2.84);
  ball(0,.325,0,.315,.373,.315,0x99dfcb,vase);
  cyl(0,.6,0,.158,.21,.38,0xa4ded2,vase);cyl(0,.797,0,.184,.185,.052,gold,vase);
  for(let i=0;i<7;i++){
    const a=i*2.4,r=i?.49:.024,x=cos(a)*r,z=sin(a)*r,y=1.64-r*(.76+.35*sin(a));
    cord([[0,.68,0],[x*.4,.93,z*.4],[x,y,z]],.022,green,vase);
    const flower=group(x,y,z,vase);flower.rotation.order='YXZ';flower.rotation.y=PI/2-a;flower.rotation.x=1.41*r+.39;
    ball(0,-.225,.015,.075,.31,.064,sage,flower).rotation.x=-1.26;
    for(let k=0;k<6;k++){
      const petal=group(0,0,0,flower);petal.rotation.y=k*PI/3;
      ball(.154,.068,0,.205,.051,.087,k%2?cream:rose,petal).rotation.z=.39;
      ball(.085,.077,0,.103,.019,.032,pink,petal).rotation.z=.53;
      ball(.047,.152,0,.023,.033,.021,wood,petal);
    }
    ball(0,.056,0,.078,.078,.078,gold,flower);
  }
  mark('lilyum',-1.68,2.98,-2.8);
  const letter=group(.36,1.63,-2.5);letter.rotation.y=-.24;
  for(let i=0;i<3;i++)box(.038*i,i*.043,0,1.14,.04,.75,i===1?rose:cream,.018,letter).rotation.y=i*.108;
  heart(.065,.119,0,.31,berry,letter).rotation.x=-PI/2;
  cord([[.89,1.64,-2.19],[1.12,1.64,-2.83]],.034,plum);
  mark('posta',.38,1.73,-2.48);
  // Retro cinema cabinet
  shadow(3.19,.012,-2.65,4.2,2.75);
  for(const x of [2.26,4.08])for(const z of [-3.17,-2.04])cyl(x,.19,z,.11,.074,.38,walnut);
  box(3.15,.81,-2.61,2.5,1.08,1.43,walnut,.109);
  box(3.15,.816,-1.896,2.29,.834,.04,plum);
  for(let i=0;i<10;i++){
    const h=.54+rand()*.23;
    box(2.16+i*.169,.408+h/2,-2.177,.155,h,.52,[pink,honey,ivory,green,berry][i%5],.024);
    box(2.16+i*.169,.515,-1.911,.134,.041,.012,gold);
  }
  box(4,.817,-1.83,.63,.826,.092,wood,.04);
  ball(3.84,.8,-1.752,.067,.067,.042,gold);
  box(3.15,1.38,-2.61,2.69,.197,1.51,honey,.068);
  const tv=group(3.13,2.23,-2.56);tv.rotation.y=-.22;
  for(const dir of [-1,1]){
    box(dir*.72,-.633,0,.14,.247,.54,walnut,.044,tv);
    cord([[0,.5,0],[dir*.375,1.08,0]],.021,plum,tv);
    ball(dir*.375,1.08,0,.063,.063,.063,gold,tv);
  }
  box(0,0,0,2.15,1.288,.825,0xd65653,.17,tv);
  box(0,0,.39,2.01,1.17,.12,ivory,.055,tv);
  box(-.18,0,.469,1.51,.987,.132,plum,.064,tv);
  const title=texture(512,320,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#352350');g.addColorStop(1,'#c75678');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#fff1c9';for(let i=0;i<62;i++)c.fillRect(rand()*w,rand()*h,3,3);
    c.textAlign='center';c.font='104px Georgia';c.fillText('M     T',256,193);
    c.fillStyle='#ffbbbf';c.font='86px Georgia';c.fillText('♥',256,190);
  });
  decal(-.18,0,.54,1.39,.856,surface(title,true),tv);
  for(let i=0;i<2;i++)ball(.777,.32-.274*i,.472,.122,.122,.075,wood,tv);
  for(let i=0;i<5;i++)box(.777,-.16-.065*i,.464,.218,.028,.037,walnut,.012,tv);
  mark('film',2.98,2.34,-2);
  // Gold clock
  for(const [z,r,col] of [[-3.58,.627,wood],[-3.47,.561,gold],[-3.407,.516,cream]]){
    cyl(3.24,3.855,z,r,r,.123,col,stat,48).rotation.x=PI/2;
  }
  const hands=group(3.24,3.855,-3.327,scene);
  for(let i=0;i<12;i++)ball(3.24+.435*sin(i*PI/6),3.855+.435*cos(i*PI/6),-3.338,.026,.026,.019,walnut);
  const hour=group(0,0,0,hands),minute=group(0,0,.02,hands);
  box(0,.128,0,.047,.29,.033,plum,.015,hour);box(0,.18,0,.032,.41,.03,plum,.012,minute);
  ball(0,0,.04,.06,.06,.03,berry,hands);
  function clock(){
    const d=new Date();
    minute.rotation.z=-d.getMinutes()*PI/30;hour.rotation.z=-d.getHours()*PI/6+minute.rotation.z/12;
  }
  clock();
  plant(3.95,.02,-.822,1.34);shadow(3.95,.015,-.822,1.675,1.64);
  // Coffee table with a little book of reasons
  const tx=1.593,tz=1.09;
  shadow(tx,.049,tz,3.04,2.8);
  for(let i=0;i<3;i++)cyl(tx+.65*sin(i*tau/3),.342,tz+.65*cos(i*tau/3),.097,.069,.673,wood);
  cyl(tx,.652,tz,1.135,1.135,.16,walnut,stat,60);cyl(tx,.738,tz,1.15,1.15,.089,honey,stat,60);
  const book=group(tx-.1,.816,tz+.162);book.rotation.y=.29;
  box(0,.08,0,1.01,.132,1.21,ivory,.034,book);
  for(const y of [0,.169])box(0,y,0,1.08,.055,1.28,berry,.026,book);
  box(-.517,.08,0,.081,.194,1.28,berry,.04,book);
  const cover=texture(256,320,c=>{
    c.fillStyle='#b62252';c.fillRect(0,0,256,320);
    c.strokeStyle='#ffcf85';c.lineWidth=6;c.strokeRect(9,9,238,302);
    c.fillStyle='#ffe2a9';c.textAlign='center';c.font='bold 114px Georgia';c.fillText('100',128,157);c.font='78px Georgia';c.fillText('♥',128,249);
  });
  decal(0,.199,0,.96,1.19,surface(cover,true),book).rotation.x=-PI/2;
  mark('neden',tx-.12,1.084,tz+.15);
  function candle(x,y,z,s){
    cyl(x,y+.2*s,z,.14*s,.14*s,.4*s,ivory);
    ball(x,y+.462*s,z,.042*s,.122*s,.042*s,light);glow(x,y+.45*s,z,1.25*s);
  }
  candle(2.18,.78,.71,.98);candle(1.8,.78,.414,.69);
  // Present with satin bows
  function gift(x,z,s,color,ribbon){
    const g=group(x,.012,z);g.rotation.y=.225;g.scale.setScalar(s);
    shadow(x,.02,z,2.1*s,2.1*s);
    box(0,.427,0,1.08,.842,1.08,color,.068,g);
    box(0,.82,0,1.19,.24,1.19,color,.06,g);
    box(0,.48,0,1.206,.94,.157,ribbon,.025,g);box(0,.48,0,.157,.96,1.206,ribbon,.025,g);
    for(const d of [-1,1])cord([[0,.99,0],[.32*d,1.25,0],[.447*d,1.052,0],[0,.98,0]],.064,ribbon,g,18);
    ball(0,1.036,0,.124,.121,.118,ribbon,g);
  }
  gift(3.745,1.47,1.162,berry,gold);gift(3.296,2.53,.67,peach,cream);
  mark('hediye',3.76,1.256,1.47);
  // Fairy lights across the cornices
  function fairy(w,parent,n){
    const at=u=>[w*(u-.5),4.899-.33*abs(sin(PI*u*3)),.36];
    cord(Array.from({length:73},(_,i)=>at(i/72)),.016,walnut,parent,96);
    for(let i=0;i<n;i++){
      const [x,y,z]=at((i+.5)/n);
      cyl(x,y-.024,z,.035,.04,.108,walnut,parent,9);
      ball(x,y-.128,z,.072,.091,.071,light,parent);glow(x,y-.13,z+.05,.81,parent);
    }
  }
  fairy(7.43,leftWall,17);fairy(9.43,backWall,21);
  // Combine stationary meshes by material type, so the little details cost few draw calls.
  function bake(){
    stat.updateWorldMatrix(true,true);
    const batches=[[],[]],remove=[];
    stat.traverse(o=>{
      if(o.material?.emissive?.getHex())return;
      if(!o.isMesh||o.material.map||o.material.side!==T.FrontSide)return;
      batches[+!!o.material.isMeshBasicMaterial].push(o);
    });
    for(const [idx,items] of batches.entries()){
      const n=items.reduce((s,o)=>s+o.geometry.attributes.position.count,0);
      const pos=new Float32Array(n*3),norm=new Float32Array(n*3),color=new Float32Array(n*3),indices=[];
      let offset=0;
      for(const obj of items){
        const geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld),points=geo.attributes.position.count;
        pos.set(geo.attributes.position.array,3*offset);norm.set(geo.attributes.normal.array,3*offset);
        for(let i=0;i<points;i++)obj.material.color.toArray(color,3*(offset+i));
        if(geo.index)for(const i of geo.index.array)indices.push(offset+i);
        else for(let i=0;i<points;i++)indices.push(offset+i);
        offset+=points;remove.push(obj);geo.dispose();
      }
      const geo=new T.BufferGeometry();
      for(const [k,data] of [['position',pos],['normal',norm],['color',color]])geo.setAttribute(k,new T.BufferAttribute(data,3));
      geo.setIndex(indices);
      const Mat=idx?T.MeshBasicMaterial:T.MeshStandardMaterial;
      mesh(geo,keep(new Mat({vertexColors:true})),0,0,0,scene);
    }
    for(const obj of remove)obj.removeFromParent();
  }
  bake();
  let w,h,yaw=.602,pitch=.493,zoom=1,dirty=true,last=0,lastRain=0,lost=false,interval=48;
  const pictures=frames.map((_,i)=>{
    const img=document.createElement('img');img.alt='';img.className='oda-photo';img.hidden=true;
    host.append(img);return img;
  });
  function photos(){
    pictures.forEach((img,i)=>{
      img.hidden=!Hatira.unlocked();
      if(img.hidden)img.removeAttribute('src');else if(!img.src)img.src='fotolar/'+(i+1)+'.jpg';
    });
  }
  function angle(){
    const target=V(0,2.2,0);
    cam.position.copy(V(cos(pitch)*sin(yaw),sin(pitch),cos(pitch)*cos(yaw)).multiplyScalar(24).add(target));
    cam.lookAt(target);cam.updateMatrixWorld();
    const bounds=new T.Box3();
    for(const x of [-5,5])for(const z of [-4,4]){
      for(const y of [-.64,x>0&&z>0?0:5.13])bounds.expandByPoint(V(x,y,z).applyMatrix4(cam.matrixWorldInverse));
    }
    const center=bounds.getCenter(V()),size=bounds.getSize(V());
    const unit=max(size.x/w,size.y/h)*.527/zoom;
    cam.left=center.x-w*unit;cam.right=center.x+w*unit;
    cam.top=center.y+h*unit;cam.bottom=center.y-h*unit;
    cam.updateProjectionMatrix();
    const screen=p=>{const q=p.clone().project(cam);return [(q.x+1)*w*.5,(1-q.y)*h*.5];};
    for(const [id,p] of Object.entries(anchors))room.pin(id,...screen(p));
    frames.forEach((f,i)=>{
      const [[x,y],[a,b],[u,v]]=f.map(screen);
      pictures[i].style.transform='matrix('+[(a-x)/100,(b-y)/100,(u-x)/100,(v-y)/100,x,y].join(',')+')';
    });
    dirty=true;
  }
  function resize(){
    w=host.clientWidth;h=host.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(min(2,devicePixelRatio||1,sqrt(1650000/(w*h))));
    renderer.setSize(w,h,false);angle();
  }
  function controls(action,value){
    if(action==='reset'){yaw=.602;pitch=.493;zoom=1;}
    if(action==='zoom')zoom=max(.74,min(1.63,zoom*value));
    if(action==='turn'){yaw=max(.19,min(1.26,yaw+value[0]));pitch=max(.23,min(.91,pitch+value[1]));}
    angle();
  }
  function draw(ms){
    ctx.animate(draw);
    if(lost||room.paused()||!w||!h)return;
    const t=bahce.still?0:ms/1000;
    if(!dirty&&(bahce.still||ms-last<interval))return;
    if(!dirty&&ms-last>interval*2&&ms-last<1000)interval=min(240,interval*1.5);
    else if(ms-last<interval+20)interval=max(48,interval-3);
    last=ms;
    if(dirty||ms-lastRain>85){rain(t);lastRain=ms;}
    const sleep=room.sleep();
    head.rotation.z=sleep?-.24:.105*sin(t*1.7);head.position.y=(sleep?.412:.506)+.017*cos(t*2.3);
    closed.visible=sleep||(!bahce.still&&t%4<.132);eyes.visible=!closed.visible;
    cat.scale.y=1+.024*sin(t*2.7);
    renderer.render(scene,cam);dirty=false;
  }
  ctx.on(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true;});
  ctx.on(canvas,'webglcontextrestored',()=>{lost=false;dirty=true;renderer.shadowMap.needsUpdate=true;});
  const obs=new ResizeObserver(resize);obs.observe(host);
  ctx.cleanup(()=>{
    obs.disconnect();pictures.forEach(p=>p.remove());canvas.remove();
    for(const obj of cleanup)obj.dispose();
    renderer.dispose();
  });
  host.prepend(canvas);
  sky();resize();photos();ctx.animate(draw);
  return {controls,refresh(){
    clock();if(phase!==room.phase())sky();photos();dirty=true;
  }};
};
