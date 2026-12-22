Bahcem.buket = function(scope) {
  'use strict';
  const $ = id => document.getElementById(id);
  let library;
  function three() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (library) return library;
    library = new Promise((resolve,reject) => {
      let cdn=$('threeCDN');
      if(!cdn && location.protocol!=='file:'){
        cdn=document.createElement('script');
        cdn.id='threeCDN';
        cdn.src='https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js';
        cdn.integrity='sha384-qOkzR5Ke/XkQxuGVJ9hpFEpDlcoLtWwVYhnJf06cLIZa2vaIptSqaubivErzmD5O';
        cdn.crossOrigin='anonymous';cdn.referrerPolicy='no-referrer';
        document.head.append(cdn);
      }
      let timer,loadedLocal=false;
      function ready(){clearTimeout(timer);resolve(window.THREE);}
      function local() {
        if (loadedLocal) return;
        if (window.THREE) return ready();
        loadedLocal=true;
        const tag=document.createElement('script');
        tag.src='bahce/three.min.js';
        tag.onload=ready;
        tag.onerror=()=>{library=null;reject(new Error('Three.js yüklenemedi.'));};
        document.head.append(tag);
      }
      cdn?.addEventListener('load',ready,{once:true});
      cdn?.addEventListener('error',local,{once:true});
      timer=scope.timeout(local,cdn && location.protocol!=='file:' ? 850 : 0);
    });
    return library;
  }

  scope.three=three;
  function makeGarden(T,host) {
    const {PI,sin,cos,pow,abs,min,max,exp,sqrt}=Math, pi=PI, tau=PI*2;
    const clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v));
    function smooth(x){const u=clamp(x);return u*u*(3-2*u);}
    const V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c);
    let seed=1745;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const range=(a,b)=>a+(b-a)*rand();
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
      ||canvas.getContext('webgl',{alpha:true,antialias:true});
    const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):null;
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(23,1,.1,100);
    const bouquet=new T.Group(),pivot=new T.Group();
    scene.add(pivot);pivot.add(bouquet);
    const up=V(0,1,0);
    const group=parent=>{const obj=new T.Group();parent.add(obj);return obj;};
    const mesh=(parent,geometry,material)=>{
      const m=new T.Mesh(geometry,material);parent.add(m);return m;
    };
    // Tüm çiçekler aynı dokuyu ve az sayıda malzemeyi paylaşır.
    function texture(w,h,paint){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      paint(c.getContext('2d'),w,h);
      const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
    }
    const spots=texture(256,384,(ctx,w,h)=>{
      ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
      for(let i=0;i<100;i++){
        const u=range(0,1);
        ctx.beginPath();ctx.moveTo(u*w,h);
        ctx.bezierCurveTo(u*w+4,h*.62,u*w-6,h*.35,u*w,h*range(.01,.36));
        ctx.strokeStyle='rgba(140,52,64,'+range(.02,.14)+')';ctx.lineWidth=range(.5,1.8);ctx.stroke();
      }
      for(let i=0;i<86;i++){
        const x=range(.09,.91),y=range(.35,.88);
        if(abs(x-.5)<.042 || y<.48 && rand()<.6)continue;
        ctx.fillStyle='rgba(126,14,48,'+range(.32,.91)+')';
        const size=range(.9,3.6);
        ctx.beginPath();ctx.ellipse(x*w,y*h,size,size*1.72,(x-.5)*.5,0,tau);ctx.fill();
      }
    });
    const phong=(opts={})=>new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:14,specular:0x11080b,...opts});
    const petalMat=phong({map:spots,specular:0x220d14,shininess:26});
    const green=phong({specular:0x0c1d17,shininess:32});
    const tissue=phong({shininess:9});
    const satin=phong({specular:0x77333a,shininess:27});
    const gold=phong({specular:0x99753a,shininess:40});
    const bare=phong({vertexColors:false,color:0x4a734a});
    const light=(tint,strength,x,y,z)=>{
      const sun=new T.DirectionalLight(tint,strength);sun.position.set(x,y,z);scene.add(sun);
    };
    scene.add(new T.HemisphereLight(0xfff6fa,0xffc4d6,1.42));
    light(0xffe8cf,1.85,3,5,4);
    light(0xffb3d2,2.1,-3,2,-4);
    light(0xc1d2ff,.64,-4,2,2);

    // Parametrik yüzeyler. Aynı gruptaki parçalar tek çizim çağrısında birleşir.
    class Surface {
      constructor(){this.p=[];this.idx=[];this.uv=[];this.tint=[];this.closed=[];}
      add(n,m,point){
        const base=this.p.length/3;
        for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
          const t=i/n,u=j/m;
          const [v,col,start]=point(t,u);
          this.p.push(v.x,v.y,v.z);this.tint.push(col.r,col.g,col.b);
          this.uv.push(u,t);
          if(start)this.closed.push(start.x,start.y,start.z);
          if(i<n&&j<m){
            const a=base+i*(m+1)+j,b=a+m+1;
            this.idx.push(a,b,a+1,a+1,b,b+1);
          }
        }
        return this;
      }
      finish(parent,mat){
        const geo=new T.BufferGeometry();
        const attr=(values,n=3)=>new T.Float32BufferAttribute(values,n);
        geo.setIndex(this.idx); geo.setAttribute('position',attr(this.p));
        geo.setAttribute('color',attr(this.tint)); geo.setAttribute('uv',attr(this.uv,2));
        geo.computeVertexNormals();
        if(this.closed.length){
          const folded=attr(this.closed), temp=new T.BufferGeometry();
          temp.setIndex(geo.index);temp.setAttribute('position',folded);temp.computeVertexNormals();
          geo.morphAttributes.position=[folded];geo.morphAttributes.normal=[temp.getAttribute('normal')];
          temp.dispose();
        }
        return mesh(parent,geo,mat);
      }
    }
    const move=[];
    const schedule=(obj,start,duration,fn)=>{
      let last=-1;
      move.push(s=>{
        const k=smooth((s-start)/duration);
        if(last===k)return;
        last=k;obj.visible=k>0;
        if(k)fn(k);
      });
    };
    const appear=(obj,start,duration)=>schedule(obj,start,duration,k=>obj.scale.setScalar(k));
    function ellipsoid(batch,origin,radii,tint,orientation,seg=9){
      batch.add(seg,seg,(t,u)=>{
        const a=t*pi,b=u*tau;
        const v=V(sin(a)*cos(b),cos(a),sin(a)*sin(b)).multiply(radii);
        if(orientation)v.applyQuaternion(orientation);
        return [v.add(origin),C(tint).multiplyScalar(.77+.23*sin(a))];
      });
    }

    function wire(batch,curve,radius,color,count=9,sides=5) {
      const f=curve.computeFrenetFrames(count,false);
      batch.add(count,sides,(t,u)=>{
        const i=Math.round(t*count);
        return [curve.getPointAt(t).addScaledVector(f.normals[i],cos(u*tau)*radius)
          .addScaledVector(f.binormals[i],sin(u*tau)*radius),C(color)];
      });
    }
    function sprout(end,delay,duration,radius=.043){
      const root=V(-end.x*.16,-3.17+range(-.16,.15),-end.z*.16);
      const curve=new T.CatmullRomCurve3([root,V(end.x*.054,-1.94,end.z*.054),V(end.x*.53,-.34,end.z*.53),end]);
      const g=new T.TubeGeometry(curve,44,radius,6,false);
      const stem=mesh(bouquet,g,bare);
      schedule(stem,delay,duration,k=>g.setDrawRange(0,Math.ceil(k*44)*36));
      return curve;
    }
    function leaf(base,az,len,w,reach,delay,shade){
      const parent=group(bouquet);parent.position.copy(base);parent.rotation.y=az;
      const bend=range(-.38,.38);
      const geo=new Surface().add(19,8,(t,v)=>{
        const u=v*2-1, wide=w*pow(sin(pi*t),.83);
        const x=wide*u+bend*t*t;
        const edge=abs(u);
        const y=len*(t*1.21-.37*t**3-.21*t**8)+wide*(.42*edge*edge+.19*exp(-12*edge));
        const z=reach*(t**1.38)+wide*u*t*.25;
        const col=C(0x113a3b).lerp(C(shade),.35+.64*sin(1.7*t));
        col.multiplyScalar(.62+.3*edge+(u>0 ? .18:0)+.72*exp(-28*edge));
        return [V(x,y,z),col];
      });
      const blade=geo.finish(parent,green);
      schedule(blade,delay,.82,k=>{blade.scale.set(k,k,k*k);blade.rotation.x=-.42*(1-k);});
    }
    function lily(end,axis,r,roll,blush,delay) {
      const head=group(bouquet);head.position.copy(end);
      head.quaternion.setFromUnitVectors(up,axis.normalize());head.rotateY(roll);
      const petals=new Surface();
      for(let j=0;j<6;j++){
        const a=j*pi/3+range(-.055,.055),outside=j%2===0;
        const len=range(.94,1.09),w=outside ? .31:.375;
        const curl=range(.23,.42),bend=range(-.14,.14),twist=range(-.27,.27);
        petals.add(gl?28:14,gl?14:6,(t,v)=>{
          const u=v*2-1,edge=abs(u),f=pow(max(.00001,sin(pi*t**1.13)),.83);
          const width=w*f*(1+.033*sin(t*29+j));
          const reach=len*(.06+t**1.29-.135*t**10);
          const lift=.59*sin(t*2.36)+.055*t-curl*t**7+(outside?-.067:.063)*sin(pi*t);
          const h=lift+width*(.41*u*u+.135*exp(-14*edge)+twist*u*(2*t-.45)+.09*sin(t*36+j)*u**4);
          const offset=u*width+bend*t*t;
          const open=V(reach*cos(a)-offset*sin(a),h,reach*sin(a)+offset*cos(a));
          const closedRad=.04+.175*f+.025*edge;
          const folded=V(closedRad*cos(a+u*.56),t*1.18,closedRad*sin(a+u*.56));
          const stripe=clamp((1-edge**1.5)*(1-t*t)*blush*1.32);
          const tint=C(0xfff6e9).lerp(C(0xff81ac),stripe)
              .lerp(C(0xc6205b),stripe*stripe*.56)
              .lerp(C(0xfff1ad),clamp(1.14-5.6*t));
          tint.lerp(C(0xffe4df),.38*exp(-edge*20)+.32*edge**8);
          tint.multiplyScalar((outside ? .85:1)*(.74+.26*smooth(t*2.2)+.042*cos(u*17)));
          return [open,tint,folded];
        });
      }
      const blossom=petals.finish(head,petalMat);
      schedule(blossom,delay,1.75,k=>{
        blossom.scale.setScalar(r*(.22+.78*sqrt(k)));
        blossom.morphTargetInfluences[0]=1-smooth((k-.18)/.82);
        blossom.position.y=-.14*(1-k);
      });
      const stamens=new Surface();
      for(let i=0;i<7;i++){
        const a=tau*i/6,center=i===6;
        const d=center ? .057:range(.255,.346);
        const tip=V(cos(a)*d,center ? .824:range(.61,.75),sin(a)*d);
        const curve=new T.QuadraticBezierCurve3(V(),V(.035*cos(a),.5,.035*sin(a)),tip);
        wire(stamens,curve,center ? .018:.011,center?0xd3bf68:0xffdd90);
        const tang=V(-sin(a),.4,cos(a)).normalize();
        const orient=new T.Quaternion().setFromUnitVectors(up,tang);
        ellipsoid(stamens,tip,center?V(.044,.036,.046):V(.031,.094,.033),center?0xcaa543:0xa74715,orient,7);
      }
      const stam=stamens.finish(head,gold);
      schedule(stam,delay+.67,.88,k=>stam.scale.setScalar(k*r));
    }
    // Farklı yönlere bakan üç sıra lilyum
    const heads=[
      [0,2.12,0,.19,1,.59,1.1,.27],
      [-.98,1.62,.24,-.69,.69,.54,1.22,.97],
      [.96,1.65,.16,.71,.66,.6,1.13,.84],
      [0,1.7,-1.05,0,.74,-.86,1.14,.96]
    ];
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      heads.push([1.53*sin(a),i ? .71:.87,1.49*cos(a),sin(a),.36,cos(a),i===0?1.23:1.1,[.96,.32,.88,.34,.27][i]]);
    }
    heads.forEach(([x,y,z,dx,dy,dz,r,blush],i)=>{
      const end=V(x,y,z);
      const delay=i*.095;
      sprout(end,delay,1.42);
      lily(end,V(dx,dy,dz),r,range(-.42,.42),blush,1.92+i*.255);
    });
    for(let i=0;i<19;i++){
      const a=(i+.5)*tau/19;
      const h=i%3===1;
      leaf(V(sin(a)*.66,-.57+range(-.16,.2),cos(a)*.66),a,
        h?range(2.82,3.28):range(1.64,2.35),h? .233:.34,range(1.28,2.03),.84+i*.051,[0x538957,0x529373,0x749b54][i%3]);
    }
    for(let i=0;i<6;i++){
      const a=(i+.57)*tau/6;
      const end=V(sin(a)*1.87,range(1.27,1.82),cos(a)*1.87);
      sprout(end,.44+i*.111,1.21,.028);
      const bud=group(bouquet);bud.position.copy(end);bud.rotation.y=a;bud.rotateX(.68);
      const shell=new Surface().add(18,12,(t,u)=>{
        const v=tau*u,rad=.009+.161*sin(t*pi)**.83*(1+.08*cos(v*3));
        const color=C(0xfc93aa).lerp(C(0xffe1d9),.43+.3*cos(v*3)).lerp(C(0x517b4a),clamp(1.2-t*3.4));
        return [V(rad*cos(v),t,rad*sin(v)+.136*t*t),color];
      });
      shell.finish(bud,tissue);appear(bud,1.72+.18*i,.95);
    }
    // İnce dallardaki minik kır çiçekleri
    for(let i=0;i<10;i++){
      const a=(i+.29)*tau/10;
      const pos=V(sin(a)*1.06,-.28,cos(a)*1.06);
      const spray=group(bouquet);spray.position.copy(pos);spray.rotation.y=a;
      const small=new Surface();
      for(let j=0;j<5;j++){
        const tip=V(range(-.38,.38),range(.78,1.61),range(1.02,1.49));
        const mid=V(tip.x*.22,.94,.76);
        wire(small,new T.QuadraticBezierCurve3(V(),mid,tip),.009,0x919658,6,4);
        for(let k=0;k<3;k++){
          const flower=tip.clone().add(V(range(-.085,.085),range(-.08,.08),range(-.078,.08)));
          const d=range(.035,.067);
          ellipsoid(small,flower,V(d,d,d),k===0?0xffdf98:0xfff2e1,null,4);
        }
      }
      small.finish(spray,tissue);
      appear(spray,1.76+.16*i,1.22);
    }


    // İki kat katlanmış kâğıt, kenarda fildişi ve altın şeritler.
    const knotY=-1.91;
    for(let layer=0;layer<2;layer++){
      const wrap=group(bouquet);wrap.position.y=knotY;
      const paper=new Surface(), trim=new Surface();
      const folds=layer?7:8;
      for(let j=0;j<folds;j++){
        const baseAngle=(j+(layer ? .47:0))*tau/folds;
        const hue=layer?0xf39bad:0xffead7;
        const fabric=(t,u)=>{
          const s=u*2-1, a=baseAngle+s*pi*1.18/folds+.22*t;
          const ridge=abs(s+.18);
          const top=layer?1.88:2.16;
          const crease=(.8-ridge)*.18;
          const y=t*(top-.53*ridge+.09*sin(j*3.3));
          const rad=.286+(layer ? .096 : 0)+t*((layer ? 1.305 : 1.045)+crease+.102*s)+.025*cos(3*a+1)*t;
          const point=V(sin(a)*rad,y,cos(a)*rad);
          const color=C(hue).lerp(C(layer?0xffc9ce:0xfff2dc),u*.67)
            .multiplyScalar((.66+.52*t)*(.96-.22*ridge-.13*(s<-.18)));
          return [point,color];
        };
        paper.add(8,10,fabric);
        trim.add(1,10,(t,u)=>{
          const [v]=fabric(.986+.014*t,u);v.x*=1.005;v.z*=1.005;v.y+=.004;
          return [v,C(0xf6c677)];
        });
      }
      if(layer){
        paper.add(8,56,(t,u)=>{
          const a=u*tau;
          const rad=.33+.39*t+.069*cos(7*a)*t;
          return [V(rad*sin(a),-t*(1.32+.146*cos(7*a)),rad*cos(a)),
            C(0xffafba).multiplyScalar(.75+.16*sin(7*a)+.18*t)];
        });
      }
      paper.finish(wrap,tissue);trim.finish(wrap,gold);
      schedule(wrap,1.15+layer*.27,.98,k=>{
        wrap.scale.set(.45+.55*k,k,.45+.55*k);
        wrap.position.y=knotY-.99*(1-k);
      });
    }
    const ribbon=group(bouquet);ribbon.position.y=knotY;
    const silk=new Surface();
    silk.add(9,40,(t,u)=>{
      const a=tau*u, rad=.44+.085*abs(2*t-1)+.021*cos(a*6);
      return [V(rad*sin(a),t*.36-.18,rad*cos(a)),C(t===0||t===1?0xffc88e:0xac1b51)];
    });
    for(const sign of [-1,1]){
      silk.add(32,8,(t,u)=>{
        const a=tau*t, s=u-.5;
        const x=.12+1.2*sin(a/2)+.1*s*sin(a),y=.38*sin(a/2)+.3*sin(a)+s*.4*(.73-.27*cos(a));
        const z=.48+.27*sin(a)+.095*cos(s*PI);
        return [V(sign*x,y,z),C(u===0||u===1?0xffc693:0xd6255f).multiplyScalar(.66+.32*sin(a)+.24*sin(PI*u))];
      });
      silk.add(24,8,(t,u)=>{
        const s=u*2-1;
        const x=.13+.74*t+.19*sin(5.7*t)+s*.188;
        const y=-.06-1.45*t+.18*(1-abs(s))*t**9;
        const z=.54+.39*t+.11*sin(t*9)+.095*s*sin(t*7);
        return [V(sign*x,y,z),C(abs(s)>.97?0xffc483:0xc41b58).multiplyScalar(.9+.18*sin(t*11)+.14*cos(s*pi))];
      });
    }
    ellipsoid(silk,V(0,0,.59),V(.273,.23,.173),0xf34576,null,16);
    silk.finish(ribbon,satin);
    const heart=new T.Shape();
    heart.moveTo(0,-.139);heart.bezierCurveTo(-.24,.026,-.1,.184,0,.081);
    heart.bezierCurveTo(.1,.184,.24,.026,0,-.139);
    const pin=mesh(ribbon,new T.ExtrudeGeometry(heart,{depth:.035,bevelSize:.012,bevelThickness:.013,bevelSegments:2}),
      phong({vertexColors:false,color:0xffbc64,specular:0xffd886}));
    pin.position.set(0,0,.736);
    appear(ribbon,2.21,.84);

    const pollenGeometry=new T.BufferGeometry(),seeds=[];
    for(let i=0;i<108;i++)seeds.push(range(-3.75,3.75),range(-4,4),range(-2.3,2.3));
    pollenGeometry.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
    const glow=texture(64,64,ctx=>{
      const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
      for(const [at,col] of [[0,'#fff'],[.15,'#ffedbd'],[.24,'#ffd675ab'],[.55,'#ffbb5649'],[1,'#ff935000']])gradient.addColorStop(at,col);
      ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
    });
    const pollen=new T.Points(pollenGeometry,new T.PointsMaterial({map:glow,transparent:true,opacity:.88,
      size:.135,blending:T.AdditiveBlending,depthWrite:false}));
    scene.add(pollen);

    let width,height,distance,t=0,yaw=-.64,tilt=.065,zoom=1,wanted=1,auto=!bahce.still,hold=0;
    let frame,last=0,active=false,dirty=true,graphicsLost=false;
    const pointers=new Map();
    const listeners=new AbortController();
    const on=(target,type,fn,options={})=>target.addEventListener(type,fn,{...options,signal:listeners.signal});
    const software=renderer?null:softwareView(T,canvas,bouquet,camera);
    host.append(canvas);
    function resize(){
      width=host.clientWidth;height=host.clientHeight;
      if(!width||!height)return;
      const dpr=min(window.devicePixelRatio||1,renderer ? 1.65 : 1.1,Math.sqrt((renderer ? 1850000 : 510000)/(width*height)));
      if(renderer){renderer.setPixelRatio(dpr);renderer.setSize(width,height,false);}
      else{canvas.width=width*dpr;canvas.height=height*dpr;}
      camera.aspect=width/height;
      distance=max(3.79,3.17/camera.aspect)/Math.tan(camera.fov*pi/360);
      camera.position.set(0,.12,distance);camera.lookAt(0,.12,0);
      camera.updateProjectionMatrix();
      dirty=true;
    }
    function update(){
      for(const fn of move)fn(t);
      bouquet.rotation.y=yaw; pivot.rotation.x=tilt;
      camera.zoom=zoom;camera.updateProjectionMatrix();
      const attr=pollenGeometry.attributes.position;
      for(let i=0;i<seeds.length;i+=3){
        attr.array[i]=seeds[i]+.22*sin(t*.83+i);
        attr.array[i+1]=(seeds[i+1]+4+t*(.19+.05*(i%7)))%8-4;
      }
      attr.needsUpdate=true;pollen.material.opacity=.85*smooth(t/2.6);
      if(renderer)renderer.render(scene,camera);
      else software();
    }
    function animate(ms) {
      if(!active||graphicsLost)return;
      frame=scope.animate(animate);
      const dt=last?min(.1,(ms-last)/1000):0;
      if(!dirty && dt < (renderer ? .015 : .04))return;
      last=ms;
      const forming=t<5.86, spinning=auto&&!pointers.size&&ms>=hold;
      if(!dirty&&!forming&&!spinning&&Math.abs(wanted-zoom)<.0005&&(bahce.still||!renderer))return;
      if(!bahce.still||forming)t+=dt;
      if(spinning)yaw+=dt*(forming ? .127:.108);
      zoom+= (wanted-zoom)*(bahce.still?1:1-exp(-dt*13));
      update();dirty=false;
    }
    function showSpin(){
      const b=$('spin'),title=auto?'Dönüşü duraklat':'Dönüşü başlat';
      b.querySelector('path').setAttribute('d',auto?'M9 5v14m6-14v14':'M7 4L20 12L7 20Z');
      b.title=title;b.setAttribute('aria-label',title);
    }
    function rotate(dx,dy){
      yaw+=dx;tilt=clamp(tilt+dy,-.71,1.04);hold=performance.now()+1800;dirty=true;
    }
    function magnify(factor){
      wanted=clamp(wanted*factor,.68,2.35);
      $('more').disabled=wanted>=2.35;$('less').disabled=wanted<=.68;dirty=true;
    }
    function reset(){
      wanted=zoom=1;magnify(1);tilt=.065;yaw=0;hold=performance.now()+1200;
    }
    function start(replay=false){
      reset();
      t=bahce.still&&!replay?6:0;
      yaw=t?0:-.66;hold=0;
      auto=!bahce.still;showSpin();
      $('gardenGlow').style.opacity=1;
      last=0;active=true;resize();
      cancelAnimationFrame(frame);
      frame=scope.animate(animate);
    }
    function stop(){
      active=false;cancelAnimationFrame(frame);pointers.clear();$('gardenGlow').style.opacity=0;
    }
    const pinch=()=>{
      const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y);
    };
    on(host,'pointerdown',e=>{
      if(e.button>0)return;
      host.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    });
    on(host,'pointermove',e=>{
      const prev=pointers.get(e.pointerId);
      if(!prev)return;
      const separation=pointers.size===2?pinch():0;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(separation>5)magnify(pinch()/separation);
      else if(pointers.size===1)rotate((e.clientX-prev.x)*.011,(e.clientY-prev.y)*.007);
    });
    for(const evt of ['pointerup','pointercancel','lostpointercapture'])on(host,evt,e=>{
      pointers.delete(e.pointerId);hold=performance.now()+1700;
    });
    on(host,'wheel',e=>{e.preventDefault();magnify(exp(-clamp(e.deltaY,-140,140)*.00165));},{passive:false});
    on(host,'keydown',e=>{
      const key={ArrowLeft:()=>rotate(-.17,0),ArrowRight:()=>rotate(.17,0),ArrowUp:()=>rotate(0,.12),
        ArrowDown:()=>rotate(0,-.12),'+':()=>magnify(1.13),'=':()=>magnify(1.13),'-':()=>magnify(1/1.13),'0':reset}[e.key];
      if(key){e.preventDefault();key();}
    });
    on($('more'),'click',()=>magnify(1.18));on($('less'),'click',()=>magnify(1/1.18));
    on($('centerFlowers'),'click',reset);
    on($('growAgain'),'click',()=>start(true));
    on($('spin'),'click',()=>{auto=!auto;hold=0;showSpin();});
    on(window,'resize',resize);
    const layout=new ResizeObserver(resize); layout.observe(host);
    const motion=new MutationObserver(()=>{
      auto=!bahce.still;if(!auto)t=max(t,6);showSpin();dirty=true;
    });
    motion.observe(document.documentElement,{attributes:true,attributeFilter:['data-still']});
    on(canvas,'webglcontextlost',e=>{e.preventDefault();graphicsLost=true;cancelAnimationFrame(frame);});
    on(canvas,'webglcontextrestored',()=>{graphicsLost=false;resize();if(active)frame=scope.animate(animate);});
    return {start,stop,dispose(){
      stop();layout.disconnect();motion.disconnect();listeners.abort();
      scene.traverse(node=>{node.geometry?.dispose();node.material?.dispose();});
      spots.dispose();glow.dispose();renderer?.dispose();canvas.remove();
    }};
  }

  // WebGL bulunmadığında aynı üç boyutlu yüzeyleri derinlik tamponuyla tuvale çiz.
  function softwareView(T,canvas,bouquet,camera) {
    const ctx=canvas.getContext('2d'),vp=new T.Matrix4(),m=new T.Matrix4(),p=new T.Vector3(),q=p.clone();
    const table=new WeakMap();
    let picture,zbuf,w,h;
    return ()=>{
      if(w!==canvas.width||h!==canvas.height){
        w=canvas.width;h=canvas.height;
        picture=ctx.createImageData(w,h);zbuf=new Float32Array(w*h);
      }
      const pixels=picture.data;
      pixels.fill(0);zbuf.fill(2);
      camera.updateMatrixWorld();bouquet.updateWorldMatrix(true,true);
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      bouquet.traverseVisible(obj=>{
        if(!obj.isMesh)return;
        const g=obj.geometry,idx=g.index?.array,positions=g.attributes.position;
        const n=positions.count, morph=g.morphAttributes.position?.[0],weight=obj.morphTargetInfluences?.[0]||0;
        if(!table.has(obj)){
          const rgb=new Float32Array(n*3),colors=g.attributes.color?.array,base=obj.material.color;
          for(let i=0;i<rgb.length;i+=3){
            rgb[i]=Math.sqrt(colors?colors[i]:base.r)*260;
            rgb[i+1]=Math.sqrt(colors?colors[i+1]:base.g)*250;
            rgb[i+2]=Math.sqrt(colors?colors[i+2]:base.b)*255;
          }
          table.set(obj,{a:new Float32Array(n*3),rgb});
        }
        const {a,rgb}=table.get(obj);
        m.multiplyMatrices(vp,obj.matrixWorld);
        for(let i=0;i<n;i++){
          p.fromBufferAttribute(positions,i);
          if(morph&&weight)p.lerp(q.fromBufferAttribute(morph,i),weight);
          p.applyMatrix4(m);
          a[3*i]=w*(p.x+1)*.5;a[3*i+1]=h*(1-p.y)*.5;a[3*i+2]=p.z;
        }
        const count=Math.min(g.drawRange.count,idx?idx.length:n);
        for(let i=0;i<count;i+=3){
          const j=(idx?idx[i]:i)*3,k=(idx?idx[i+1]:i+1)*3,l=(idx?idx[i+2]:i+2)*3;
          const x=a[j],y=a[j+1],z=a[j+2];
          const dx=a[k]-x,dy=a[k+1]-y,dz=a[k+2]-z,ex=a[l]-x,ey=a[l+1]-y,ez=a[l+2]-z;
          const det=dx*ey-dy*ex;
          if(Math.abs(det)<.00001)continue;
          const xl=Math.max(0,Math.ceil(Math.min(x,a[k],a[l]))),xr=Math.min(w-1,Math.floor(Math.max(x,a[k],a[l])));
          const yl=Math.max(0,Math.ceil(Math.min(y,a[k+1],a[l+1]))),yr=Math.min(h-1,Math.floor(Math.max(y,a[k+1],a[l+1])));
          const light=.78+.24/Math.hypot(1,(dy*ez-dz*ey)*w*7/det,(dz*ex-dx*ez)*w*7/det);
          const r=rgb[j],green=rgb[j+1],b=rgb[j+2];
          const ru=rgb[k]-r,gu=rgb[k+1]-green,bu=rgb[k+2]-b;
          const rv=rgb[l]-r,gv=rgb[l+1]-green,bv=rgb[l+2]-b;
          for(let Y=yl;Y<=yr;Y++)for(let X=xl;X<=xr;X++){
            const u=((X-x)*ey-(Y-y)*ex)/det,v=((Y-y)*dx-(X-x)*dy)/det;
            if(u<0||v<0||u+v>1)continue;
            const d=z+u*dz+v*ez,I=X+Y*w;
            if(d>=zbuf[I])continue;
            zbuf[I]=d;
            pixels[I*4]=(r+u*ru+v*rv)*light;
            pixels[I*4+1]=(green+u*gu+v*gv)*light;
            pixels[I*4+2]=(b+u*bu+v*bv)*light;
            pixels[I*4+3]=255;
          }
        }
      });
      ctx.putImageData(picture,0,0);
    };
  }

  const page=$('bouquet'), garden=document.querySelector('main.home'), host=$('vase');
  const open=$('openBouquet'), back=$('backGarden');
  let stage,prevY=0;
  async function show() {
    if(!page.hidden)return;
    prevY=window.scrollY;
    document.body.classList.add('flowers');
    garden.hidden=true;page.hidden=false;open.setAttribute('aria-expanded','true');
    host.focus({preventScroll:true});
    try{
      const lib=await three();
      if(page.hidden||!page.isConnected)return;
      if(!stage)stage=makeGarden(lib,host);
      $('bouquetStatus').textContent='';
      stage.start();
    }catch(err){
      console.error(err);$('bouquetStatus').textContent='Buket açılamadı. Bahçeye dönüp tekrar deneyebilirsin.';
    }
  }
  function hide() {
    if(page.hidden)return;
    stage?.stop();page.hidden=true;garden.hidden=false;
    document.body.classList.remove('flowers');open.setAttribute('aria-expanded','false');
    open.focus({preventScroll:true});window.scrollTo(0,prevY);
  }
  document.querySelector('.tabby').onclick=e=>{
    const box=e.currentTarget.getBoundingClientRect();
    const pal=$('secretBtn').getBoundingClientRect();
    bahce.burst(box.left+box.width*.6,box.top+12,12);
    scope.timeout(()=>bahce.burst(pal.left+pal.width*.34,pal.top+12,11),220);
  };
  scope.cleanup(()=>stage?.dispose());
  open.onclick=show;back.onclick=hide;
  const escape=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))hide();};
  scope.on(document,'keydown',escape);
};

