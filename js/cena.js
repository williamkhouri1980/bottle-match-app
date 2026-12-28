'use strict';
/* ---------- cena 3D ---------- */
const S=1.06,V=2.86;let R,scene,cam,stage,ok3=false,need=2,tws=[],slots=[],domes=[],secretM=[],pos=[],ring,conf,confV=[],home=true,W=1,H=1;
const tw=(ms,fn,delay=0)=>new Promise(r=>{ms=calm?Math.min(ms,80):ms;tws.push({t0:performance.now()+(calm?0:delay),ms,fn,r})});
const ease=t=>1-(1-t)**3,back=t=>1+2.2*(t-1)**3+1.2*(t-1)**2;
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let M={},protos=[],hi=true,post=null,camB=null;
function curve(p,scale=1,cut=9){const c=new T.SplineCurve(p.map(q=>new T.Vector2(...q))).getPoints(46).filter(q=>q.y<=cut);return c.map(q=>new T.Vector2(Math.max(.005,q.x*scale),q.y))}
/* ruído para as pedras: faixas deformadas, como ônix e mármore de verdade */
function stone(w,h,seed,paint,F1=7){const r=rngOf(seed),N=64,g=Array.from({length:N*N},r),sm=t=>t*t*(3-2*t),
 n=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=sm(x-a),v=sm(y-b),q=(i,j)=>g[(j&63)*N+(i&63)];return(q(a,b)*(1-u)+q(a+1,b)*u)*(1-v)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*v},
 f=(x,y)=>{let s=0,k=.5;for(let i=0;i<5;i++){s+=n(x,y)*k;x=x*2.03+7;y=y*2.03+3;k*=.5}return s};
 return cvs(w,h,x=>{const im=x.createImageData(w,h),d=im.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w*F1,v=j/h*F1/2,p=f(u,v),q=f(u+4*p+3,v+4*p),c=paint(p,q,f(u*2+5*q,v*2+3*q),j/h),o=(j*w+i)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}x.putImageData(im,0,0)})}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),cl=t=>Math.max(0,Math.min(1,t));
/* vidro lapidado: caneluras ou losangos em relevo; a emenda fica atrás */
function lathe(pts,seg,cut){const g=new T.LatheGeometry(pts,seg,Math.PI);if(!cut)return g;const[k,amp,y0,y1,tw]=cut,p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),w=cl((y-y0)*9)*cl((y1-y)*9),m=tw?Math.abs(Math.cos(k*a/2+tw*y)*Math.cos(k*a/2-tw*y)):Math.abs(Math.cos(k*a/2)),e=1-amp*w*(1-m);p.setX(i,x*e);p.setZ(i,z*e)}
 g.computeVertexNormals();const n=g.attributes.normal,L=pts.length;for(let j=0;j<L;j++){const A=j,Z=seg*L+j,v=new T.Vector3(n.getX(A)+n.getX(Z),n.getY(A)+n.getY(Z),n.getZ(A)+n.getZ(Z)).normalize();n.setXYZ(A,v.x,v.y,v.z);n.setXYZ(Z,v.x,v.y,v.z)}return g}
const CUT=[[18,.09,.06,.92,5],[16,.07,.05,.4],null,[22,.07,.05,.96],[14,.09,.06,1.36],[20,.08,.05,1.0],[16,.09,.34,1.26,4],[24,.05,.05,.26],[20,.08,.05,1.1,6]];
/* pós-produção: brilho das luzes, tons de cinema, vinheta e grão */
function buildPost(){const gl=R.getContext();if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
 const o={type:T.HalfFloatType,depthBuffer:false},rt=(s)=>new T.WebGLRenderTarget(4,4,{...o,...s}),main=rt({samples:4,depthBuffer:true}),b=[rt(),rt(),rt(),rt()],q=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene(),oc=new T.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;sc.add(q);
 const mt=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
 const br=mt({t:{value:null},p:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);c+=min(texture2D(t,v+o*p).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.9,l),1.);}');
 const bl=mt({t:{value:null},d:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.196;c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.297;c+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0945;c+=(texture2D(t,v+d*5.2).rgb+texture2D(t,v-d*5.2).rgb)*.0105;gl_FragColor=vec4(c,1.);}');
 const fin=mt({t:{value:null},a:{value:null},b:{value:null},s:{value:new T.Vector2()}},`uniform sampler2D t,a,b;uniform vec2 s;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec3 c=texture2D(t,v).rgb+texture2D(a,v).rgb*.35+texture2D(b,v).rgb*.55;vec2 q=v-.5;c*=1.-dot(q,q)*.75;c=aces(c*.82);float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5;gl_FragColor=vec4(c+g*.012,1.);
 #include <colorspace_fragment>
 }`);
 const pass=(m,to)=>{q.material=m;R.setRenderTarget(to);R.render(sc,oc)};
 return{size(w,h){main.setSize(w,h);b.forEach((x,i)=>x.setSize(Math.max(1,w>>(i<2?2:4)),Math.max(1,h>>(i<2?2:4))));fin.uniforms.s.value.set(w,h);br.uniforms.p.value.set(1/w,1/h)},
 draw(){R.setRenderTarget(main);R.render(scene,cam);const A=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;br.uniforms.t.value=main.texture;pass(br,b[0]);
  for(const[i,j]of[[0,1],[2,3]]){const w=b[i].width,h=b[i].height;if(i){bl.uniforms.t.value=b[0].texture;bl.uniforms.d.value.set(1/w,0);pass(bl,b[2])}
   for(let k=0;k<2;k++){bl.uniforms.t.value=b[i].texture;bl.uniforms.d.value.set(1/w,0);pass(bl,b[j]);bl.uniforms.t.value=b[j].texture;bl.uniforms.d.value.set(0,1/h);pass(bl,b[i])}}
  fin.uniforms.t.value=main.texture;fin.uniforms.a.value=b[0].texture;fin.uniforms.b.value=b[2].texture;pass(fin,null);R.shadowMap.autoUpdate=A}}}
/* aparelhos mais simples: mesma cena, sem refração nem brilho */
function lowQ(){if(!hi)return;hi=false;post=null;ls('low',Date.now());M.glass.transmission=0;M.glass.transparent=true;M.glass.depthWrite=false;M.glass.needsUpdate=true;R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));fit()}
const draw=()=>{for(const m of slots){const u=m.userData,dy=m.position.y-u.by;u.mir.visible=Math.abs(dy)<1.3;u.mir.position.y=-u.k.position.y-2*dy;u.sp.visible=dy<.2}post?post.draw():R.render(scene,cam)};
function build3(){
 R=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});hi=!(Date.now()-ls('low')<864e5);
 R.setPixelRatio(Math.min(devicePixelRatio||1,hi?2:1.5));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 scene=new T.Scene();scene.background=new T.Color('#2a0613');cam=new T.PerspectiveCamera(27,1,.5,90);
 /* estúdio: faixas estreitas de luz desenham as bordas do vidro e do ouro */
 const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:'#5a1a2c',side:T.BackSide})));
 const soft=(x,y,z,w,h,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 soft(-10,4,5,2.6,13,'#fff4e4',15);soft(-7,5,10,.7,9,'#ffe6cc',12);soft(10,3,3,1.5,13,'#ffd2b8',15);soft(5,1,13,1,6,'#fff',5);soft(0,13,1,13,3,'#fff6ea',9);soft(0,2,-13,16,9,'#ff9f7c',1.6);soft(0,-12,0,26,26,'#1c040c',1);
 scene.environment=new T.PMREMGenerator(R).fromScene(e,.008).texture;
 const sun=new T.DirectionalLight('#ffe6c8',1.7);sun.position.set(-5,12,11);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=7;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:11,bottom:-8,near:1,far:40});scene.add(sun,sun.target,new T.HemisphereLight('#ffd9c4','#5a1024',.5));
 const onyx=stone(640,320,'onix',(p,q,z,y)=>{const t=cl(Math.abs(Math.sin((q*2.2+p)*7))*.9),vein=cl(1-Math.abs(z-.5)*26);let c=lerp([255,226,190],[236,140,104],t*.75);c=lerp(c,[255,246,228],cl((p-.5)*4));c=lerp(c,[196,84,64],vein*.34);const k=cl(.12+.95*Math.pow(y,1.25));return lerp([118,34,38],c,k)},4.5);
 const dark=stone(1024,512,'mosto',(p,q,z)=>{const v=cl(1-Math.abs(q-.5)*42),w=cl(1-Math.abs(z-.48)*34);let c=lerp([44,8,20],[98,22,42],cl(q*1.5-.25));c=lerp(c,[242,190,170],v*.7);return lerp(c,[200,120,112],w*.35)});dark.wrapS=dark.wrapT=T.RepeatWrapping;
 const flat={map:dark,roughness:.13,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.75};
 M={marble:new T.MeshPhysicalMaterial(flat),top:new T.MeshPhysicalMaterial({...flat,transparent:true,opacity:.7}),
  onyx:new T.MeshStandardMaterial({color:'#6b4038',map:onyx,emissive:'#fff',emissiveMap:onyx,emissiveIntensity:.8,roughness:.3,envMapIntensity:.35}),
  brass:new T.MeshStandardMaterial({color:'#f0b878',metalness:1,roughness:.17,envMapIntensity:1.15}),satin:new T.MeshStandardMaterial({color:'#e9a868',metalness:1,roughness:.27,envMapIntensity:1.05}),
  wall:new T.MeshStandardMaterial({color:'#8a2b3c',roughness:.85,envMapIntensity:.5}),niche:new T.MeshStandardMaterial({color:'#5e1027',roughness:.9,envMapIntensity:.5}),
  cork:new T.MeshStandardMaterial({color:'#b98556',roughness:.9}),
  glass:new T.MeshPhysicalMaterial({color:'#fff',roughness:.02,transmission:hi?1:0,thickness:.22,ior:1.45,transparent:!hi,depthWrite:hi,envMapIntensity:1.15,specularIntensity:1})};
 M.glass.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4);
  #ifndef USE_TRANSMISSION
  float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.34));diffuseColor.a=clamp(.07+fr*.5+sp,0.,.96);outgoingLight=mix(vec3(1.,.86,.78)*(1.-fr*.5),outgoingLight,.6);
  #else
  outgoingLight=mix(outgoingLight,outgoingLight*vec3(.62,.5,.52),fr*.6);
  #endif
  #include <opaque_fragment>`)};
 const spill=cvs(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
 M.rim=M.brass.clone();M.rim.transparent=true;
 M.halo=new T.MeshBasicMaterial({map:spill,color:'#ff8f5c',transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 protos=B.map((b,i)=>{const top=b.p[b.p.length-1],col=new T.Color(i===8?'#6e2206':b.c),pts=curve(b.p),my=(b.l[0]+b.l[1])/2,near=pts.filter(q=>Math.abs(q.y-my)<.17),mr=Math.max(...near.map(q=>q.x))+.02;
  const lab=cvs(256,256,(x,w)=>{const g=x.createRadialGradient(100,90,10,128,128,130);g.addColorStop(0,'#fffdf8');g.addColorStop(1,'#f6dfca');x.fillStyle=g;x.fillRect(0,0,w,w);x.fillStyle=i===7?'#7a1736':i===8?'#4a1c0c':i===2?'#c98200':b.c;x.translate(w/2-74,w/2-74);x.scale(148/24,148/24);x.fill(new Path2D(b.y))});
  /* líquido iluminado por trás: miolo aceso, bordas profundas e um risco de luz refratada */
  const mkL=col=>{const mL=new T.MeshPhysicalMaterial({color:col.clone().multiplyScalar(.35),roughness:.08,clearcoat:.6,envMapIntensity:.45,side:T.DoubleSide});mL.userData.c=col;
  mL.onBeforeCompile=s=>{s.uniforms.lc={value:col};s.uniforms.lf={value:b.fill};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;uniform vec3 lc;uniform float lf;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   vec3 ln=normalize(normal);float nv=abs(dot(ln,normalize(vViewPosition))),h=clamp(vH/lf,0.,1.);
   float core=.16+1.05*pow(nv,1.7)*(1.18-.62*h);float streak=smoothstep(.13,.0,abs(ln.x-.62))*.75+smoothstep(.07,.0,abs(ln.x+.74))*.5;
   vec3 lit=lc*core+mix(lc,vec3(1.,.93,.82),.35)*(streak*.7+pow(1.-h,4.)*nv*.55)+smoothstep(.965,1.,h)*lc*.5;totalEmissiveRadiance+=lit*${i===7?'.62':i===2?'.8':'.95'};`)};return mL},mL=mkL(col);
  const cr=i%3===0,st=cr?new T.IcosahedronGeometry(.2,1):i%3===1?new T.CylinderGeometry(.125,.1,.26,28):lathe([[.05,0],[.07,.05],[.05,.09],[.16,.2],[.13,.33],[.001,.42]].map(q=>new T.Vector2(...q)),28);if(cr)st.scale(1,1.1,1);
  const labD=cvs(256,256,(x,w)=>{x.fillStyle='#efe4da';x.fillRect(0,0,w,w);x.fillStyle='#3a2430';x.translate(w/2-74,w/2-74);x.scale(148/24,148/24);x.fill(new Path2D(b.y))});
  return{h:top[1],my,mr,mLd:mkL(new T.Color('#8a8098')),mPd:new T.MeshPhysicalMaterial({map:labD,roughness:.25,clearcoat:1,transparent:true,envMapIntensity:.6,emissive:'#fff',emissiveMap:labD,emissiveIntensity:.35}),sy:cr?.19:i%3===1?.08:0,
   liq:lathe([new T.Vector2(.001,.05),...curve(b.p,.88,b.fill).filter(q=>q.y>.04),new T.Vector2(.001,b.fill)],48),
   gl:lathe([new T.Vector2(.001,0),...pts],CUT[i]?144:64,CUT[i]),lip:new T.TorusGeometry(top[0]*.92,.032,12,32),
   col:new T.TorusGeometry(b.p[b.p.length-3][0]+.02,.026,12,40),cy:b.p[b.p.length-3][1]+.02,
   disc:new T.CircleGeometry(.185,40),rim:new T.TorusGeometry(.188,.02,12,44),st,mL,mP:new T.MeshPhysicalMaterial({map:lab,roughness:.25,clearcoat:1,transparent:true,envMapIntensity:.6,emissive:'#fff',emissiveMap:lab,emissiveIntensity:.28}),
   mS:i%3===1?M.cork:cr?new T.MeshPhysicalMaterial({color:col,metalness:.1,roughness:.04,flatShading:true,clearcoat:1,emissive:col,emissiveIntensity:.35,envMapIntensity:1.5}):M.brass,
   sp:new T.MeshBasicMaterial({map:spill,color:col,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})}});
 ring=new T.Mesh(new T.TorusGeometry(.5,.03,12,56),new T.MeshBasicMaterial({color:new T.Color('#ffce94').multiplyScalar(2.2)}));ring.rotation.x=Math.PI/2;ring.visible=false;scene.add(ring);
 conf=new T.InstancedMesh(new T.PlaneGeometry(.13,.2),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.25,metalness:.6,envMapIntensity:1.5}),130);conf.visible=false;conf.frustumCulled=false;scene.add(conf);
 for(let i=0;i<130;i++)conf.setColorAt(i,new T.Color(i%2?B[i%9].c:'#ffc987'));
 stage=new T.Group();scene.add(stage);ok3=true;if(hi)post=buildPost();
 $('gl').addEventListener('webglcontextrestored',()=>need=2);
}
function bottle(i,dk){const q0=protos[i],p=dk?{...q0,mL:q0.mLd,mP:q0.mPd,mS:M.brass}:q0,g=new T.Group(),k=new T.Group(),mir=new T.Group();
 const add=(to,geo,m,y=0,s=false,z=0)=>{const q=new T.Mesh(geo,m);q.position.set(0,y,z);q.castShadow=s;to.add(q);return q};
 const body=(to,real)=>{add(to,p.liq,p.mL,0,real);add(to,p.disc,p.mP,p.my,false,p.mr).renderOrder=real?4:0;add(to,p.rim,M.rim,p.my,false,p.mr).renderOrder=real?4:0;add(to,p.st,p.mS,p.h+p.sy,real);const c=add(to,p.col,M.brass,p.cy);c.rotation.x=Math.PI/2;
  if(real){add(to,p.gl,M.glass).renderOrder=2;const l=add(to,p.lip,M.glass,p.h);l.rotation.x=Math.PI/2}};
 body(k,true);body(mir,false);mir.scale.y=-1;
 const sp=new T.Mesh(new T.PlaneGeometry(1.7,1.25),p.sp);sp.rotation.x=-Math.PI/2;sp.position.set(.1,.014,.32);sp.renderOrder=3;
 if(dk)sp.scale.setScalar(.001);g.add(k,mir,sp);g.userData={i,k,sp,mir,by:0};return g}
let lockG;
function padlock(p){lockG=lockG||{b:new T.BoxGeometry(.42,.33,.12),s:new T.TorusGeometry(.135,.042,12,28,Math.PI),h:new T.CylinderGeometry(.035,.035,.13,20),c:new T.TorusGeometry(.4,.035,10,48)};
 const g=new T.Group(),a=(geo,m,x,y,z)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.renderOrder=5;g.add(q);return q},y=Math.max(.95,p.my+.5),z=p.mr+.08;M.dk=M.dk||new T.MeshBasicMaterial({color:'#2a0613',transparent:true});
 M.lk=M.lk||new T.MeshStandardMaterial({color:'#ffc97a',metalness:.75,roughness:.3,emissive:'#d98a35',emissiveIntensity:.75,transparent:true});g.position.z=.02;
 a(lockG.b,M.lk,0,y-.1,z);a(lockG.s,M.lk,0,y+.03,z);a(lockG.h,M.dk,0,y-.1,z+.005).rotation.x=Math.PI/2;const c=a(lockG.c,M.brass,0,y-.02,0);c.rotation.x=Math.PI/2;c.scale.setScalar(Math.max(.8,p.mr/.4));return g}
let domeG;
function dome(mirror){domeG=domeG||{b:lathe(curve([[.47,0],[.47,.08],[.445,.14],[.445,.7],[.445,1.45],[.42,1.82],[.33,2.08],[.17,2.22],[.05,2.26]]),168,[26,.075,.2,1.98]),r:new T.TorusGeometry(.462,.038,14,64),t:new T.TorusGeometry(.17,.024,12,40),k:lathe(curve([[.05,0],[.09,.04],[.045,.1],[.12,.2],[.12,.27],[.06,.36],[.001,.4]]),36)};
 const g=new T.Group(),b=new T.Mesh(domeG.b,M.satin),r=new T.Mesh(domeG.r,M.brass),t=new T.Mesh(domeG.t,M.brass),k=new T.Mesh(domeG.k,M.brass);r.rotation.x=t.rotation.x=Math.PI/2;r.position.y=.06;t.position.y=2.21;k.position.y=2.23;b.castShadow=k.castShadow=!mirror;g.add(b,r,t,k);if(mirror)g.scale.y=-1;return g}
/* prateleira: tampo de mármore polido (vê-se o reflexo por dentro), friso dourado e frente de ônix aceso */
function shelf(w,h,d,y,z,lit=true){const g=new T.Group(),add=(geo,m,x,yy,zz,ry=0,rx=0)=>{const q=new T.Mesh(geo,m);q.position.set(x,yy,zz);q.rotation.set(rx,ry,0);q.receiveShadow=true;q.userData.own=1;g.add(q);return q};
 const uv=(geo,a,b)=>{const u=geo.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*a+.13*w,u.getY(i)*b);return geo},T0=.3;
 add(uv(new T.PlaneGeometry(w,d),w/7,d/5),M.top,0,0,0,0,-Math.PI/2).renderOrder=1;
 add(uv(new T.PlaneGeometry(w,T0),w/7,.08),M.marble,0,-T0/2,d/2);for(const s of[-1,1])add(uv(new T.PlaneGeometry(d,h),.3,h/4),M.marble,s*w/2,-h/2,0,s*Math.PI/2);
 const bar=(yy,r)=>{const q=add(new T.CylinderGeometry(r,r,w+.02,14),M.brass,0,yy,d/2+.005);q.rotation.z=Math.PI/2};bar(-.012,.022);bar(-T0,.034);
 add(new T.PlaneGeometry(w-.24,h-T0),lit?M.onyx:M.marble,0,-T0-(h-T0)/2,d/2-.07);
 for(const s of[-1,1]){const q=add(new T.BoxGeometry(.13,h-T0,.1),M.brass,s*(w/2-.065),-T0-(h-T0)/2,d/2-.05);q.material=M.satin}
 g.position.set(0,y,z);return g}
let box=null;
function setStage(s,t,cur,sec,covered){
 if(!ok3)return;for(const o of[...stage.children]){stage.remove(o);o.traverse(q=>{if(q.userData.own)q.geometry.dispose()})}
 slots=[];domes=[];secretM=[];pos=[];conf.visible=false;ring.visible=false;tws=[];
 const x=(i,n)=>(i-(n-1)/2)*S,sw=Math.max(s,3)*S+.7,ex=t-s;
 for(let i=0;i<s;i++)pos.push(new T.Vector3(x(i,s),0,0));for(let i=0;i<ex;i++)pos.push(new T.Vector3(x(i,ex),-V+.35,1.9));
 stage.add(shelf(sw,V,1.5,V,-1.6),shelf(sw+.5,ex?8:3.2,1.9,0,.1));
 stage.add(ex?shelf(ex*S+.7,8,1.5,-V+.35,1.95):shelf(sw+1.5,8,2.4,-1.5,1));
 /* arcos com moldura dupla, filete dourado e halo de luz */
 const hw=home?7.5:sw/2+.75,spr=home?V+6:V+1.7,rise=Math.min(hw,3.1);
 const arch=(P2,cx,w,y,r)=>{const h=new P2();h.moveTo(cx-w,-13);h.lineTo(cx-w,y);h.absellipse(cx,y,w,r,Math.PI,0,true);h.lineTo(cx+w,-13);h.closePath();return h};
 const list=[[0,hw,spr,rise]];for(let k=1;k<5;k++)for(const d of[-1,1])list.push([d*(hw+1+(k-1)*4.6+1.7),1.7,Math.min(spr,V+2),1.7]);
 const layer=(gap,z,dep,m)=>{const sh=new T.Shape([[-40,-14],[40,-14],[40,26],[-40,26]].map(q=>new T.Vector2(...q)));list.forEach(([x,w,y,r])=>sh.holes.push(arch(T.Path,x,w-gap,y,r-gap)));
  const q=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:dep,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3,curveSegments:40}),m);q.position.z=z;q.receiveShadow=q.castShadow=true;q.userData.own=1;stage.add(q)};
 layer(0,-3,.7,M.wall);layer(.24,-3.6,.4,M.wall);
 list.forEach(([x,w,y,r])=>{const pts=[];w-=.05;r-=.05;for(let i=0;i<=48;i++){const a=Math.PI-i/48*Math.PI;pts.push(new T.Vector3(x+Math.cos(a)*w,y+Math.sin(a)*r,-2.72))}pts.unshift(new T.Vector3(x-w,-13,-2.72));pts.push(new T.Vector3(x+w,-13,-2.72));
  const path=new T.CurvePath();for(let i=1;i<pts.length;i++)path.add(new T.LineCurve3(pts[i-1],pts[i]));const q=new T.Mesh(new T.TubeGeometry(path,220,.035,8),M.brass);q.userData.own=1;stage.add(q)});
 const bk=new T.Mesh(new T.PlaneGeometry(90,60),M.niche);bk.position.z=-3.9;bk.receiveShadow=true;bk.userData.own=1;stage.add(bk);
 list.forEach(([x,w,y],i)=>{const q=new T.Mesh(new T.PlaneGeometry((i?3.6:Math.min(sw,9)*1.7),i?7:8),M.halo);q.position.set(x,i?y-1.5:V+.7,-3.85);q.userData.own=1;stage.add(q)});
 cur.forEach((b,i)=>{const m=bottle(b,G&&G.dark);if(G&&G.lk&&G.lk.includes(i)){const l=padlock(protos[b]);m.userData.lk=l;m.userData.k.add(l)}m.position.copy(pos[i]);m.userData.by=pos[i].y;stage.add(m);slots.push(m)});
 sec.forEach((b,i)=>{const m=bottle(b,G&&G.dark);m.position.set(x(i,s),V,-1.5);m.userData.by=V;m.visible=!covered;stage.add(m);secretM.push(m);if(covered){const d=dome();d.position.copy(m.position);stage.add(d);domes.push(d);const z=dome(true);z.position.copy(m.position);stage.add(z);d.userData.z=z}});
 box={w:Math.max(sw,ex*S+.7)/2-.12,top:V+2.62,bot:ex?-V+.2:-.45,zf:ex?2.4:1};fit();intro()}
/* a câmera se aproxima ao abrir cada fase */
function intro(){if(calm||!camB)return;const p=camB.clone();tw(home?1600:900,k=>{const e=(1-k)**3;cam.position.set(p.x+e*1.6,p.y+e*1.5,p.z*(1+e*.1));cam.updateMatrixWorld()})}
function fit(){
 if(!ok3||!box)return;W=innerWidth;H=innerHeight;R.setSize(W,H,false);post&&post.size($('gl').width,$('gl').height);cam.aspect=W/H;
 const top=home?$('home').firstElementChild.getBoundingClientRect().bottom+10:$('play').firstElementChild.getBoundingClientRect().bottom+6,bot=home?$('menu').getBoundingClientRect().top-14:$('foot').getBoundingClientRect().top-10;
 const uh=Math.max(160,bot-top),cy=(box.top+box.bot)/2,pts=[];for(const sx of[-1,1]){pts.push([sx*box.w,box.top,-1.5],[sx*box.w,box.bot,box.zf])}
 cam.clearViewOffset();let d=6;const v=new T.Vector3();let mn,mx;
 for(;d<70;d*=1.02){cam.position.set(0,cy+d*.16,d);cam.lookAt(0,cy,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();mn=9;mx=-9;let wide=0;
  for(const p of pts){v.set(...p).project(cam);mn=Math.min(mn,v.y);mx=Math.max(mx,v.y);wide=Math.max(wide,Math.abs(v.x))}
  if(wide<=.985&&(mx-mn)/2*H<=uh)break}
 const mid=(1-(mx+mn)/2)/2*H;cam.setViewOffset(W,H,0,mid-(top+bot)/2,W,H);cam.updateMatrixWorld();camB=cam.position.clone();need=2;place()}
const px=v=>{v=v.clone().project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
function place(){const bs=$('hits').children;if(!G)return;pos.forEach((p,i)=>{const b=bs[i];if(!b)return;const[x,y]=px(p),[x2,y2]=px(p.clone().add(new T.Vector3(S/2,2.25,0))),w=(x2-x)*2;b.style.cssText=`left:${x-w/2}px;top:${y2}px;width:${w}px;height:${y-y2+8}px`})}
let lastF=0,slow=0,fr=0;
function loop(){requestAnimationFrame(loop);if(!ok3||document.hidden)return;const n=performance.now(),dt=n-lastF;if(home&&!tws.length&&dt<30)return;lastF=n;
 if(tws.length){need=2;for(const t of tws.slice()){if(n<t.t0)continue;const k=Math.min(1,(n-t.t0)/t.ms);t.fn(k);if(k===1){tws.splice(tws.indexOf(t),1);t.r()}}}
 if(home&&!calm&&!$('dlg').open){const a=n/1000;slots.forEach((m,i)=>{m.position.y=pos[i].y+Math.max(0,Math.sin(a*1.1-i*.75))**6*.22;m.rotation.y=Math.sin(a*.6+i)*.3});need=1}
 if(need>0){need--;draw();if(hi&&dt<400&&++fr>12){slow=slow*.92+dt*.08;if(fr>50&&slow>(home?52:44)&&!window.__q)lowQ()}}}
