window.addEventListener('error',e=>{const m='Fehler: '+e.message+' (Zeile '+e.lineno+')';['err','dbg'].forEach(i=>{const x=document.getElementById(i);if(x)x.textContent=m})});
(()=>{
const COARSE=matchMedia('(pointer:coarse)').matches,V3=THREE.Vector3,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},$=id=>document.getElementById(id);
const FOGC=0xcad5dc,FOGD=.000052;
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},mtx=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
function detTex(){const c=cvs(256,256),g=c.getContext('2d');g.fillStyle='#f2f2f2';g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){const v=170+Math.random()*85|0;g.fillStyle='rgba('+v+','+v+','+v+',.55)';const q=1+Math.random()*5;g.fillRect(Math.random()*256,Math.random()*256,q,q)}return mtx(c)}
function winTex(){const c=cvs(64,128),g=c.getContext('2d');g.fillStyle='#ebe8e0';g.fillRect(0,0,64,128);for(let y=0;y<10;y++)for(let x=0;x<4;x++){g.fillStyle=Math.random()<.2?'#9fb4c4':'#3d4d60';g.fillRect(5+x*15,6+y*12,9,7)}const t=mtx(c);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t}
function laneTex(){const c=cvs(64,64),g=c.getContext('2d');g.fillStyle='#3a3b3e';g.fillRect(0,0,64,64);for(let i=0;i<300;i++){const v=40+Math.random()*30|0;g.fillStyle='rgb('+v+','+v+','+(v+3)+')';g.fillRect(Math.random()*64,Math.random()*64,2,2)}
 g.fillStyle='#f1efe6';g.fillRect(3,0,2,64);g.fillRect(59,0,2,64);g.fillStyle='#e7c33a';g.fillRect(30,0,1.5,64);g.fillRect(33,0,1.5,64);g.fillStyle='#f1efe6';[20,43].forEach(x=>g.fillRect(x,8,1.5,24));const t=mtx(c);t.repeat.set(1,2300/14);return t}

// Rauschen und Gelände
const hs=(x,y)=>{const h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return hs(i,j)*(1-u)*(1-v)+hs(i+1,j)*u*(1-v)+hs(i,j+1)*(1-u)*v+hs(i+1,j+1)*u*v};
const fbm=(x,y)=>{let s=0,a=.5;for(let k=0;k<4;k++){s+=a*vn(x,y);x*=2.03;y*=2.03;a*=.5}return s};
const hw=x=>750+Math.max(0,-(x+1500))*1.2+Math.max(0,x-1200)*.9;
const bumps=[[-1500,-13000,4800,760],[3000,-3500,2600,330],[-200,-2200,1600,240],[4200,5200,1500,270],[1500,3600,1200,110],[-800,1700,700,60],[6800,-200,260,95],[3800,-1300,1000,240],[8000,2200,550,110],[7400,1200,750,85],[16800,-2500,2600,380],[17000,4500,3000,300],[15200,-9000,3000,350],[-9000,-4000,2500,200]];
function H(x,z){const w=hw(x),dn=-z-w,ds=z-w,d=Math.max(dn,ds,x-13500-400*Math.sin(z*.0007));let h;
 if(d<=0)h=-Math.min(-d*.12,70);
 else{const n=fbm(x*.0009,z*.0009),k=dn>ds?1.5:1;h=Math.min(d*.08,45)+sstep(500,2500,d)*(1-Math.exp(-d/1800))*(60+90*n)*k}
 for(const b of bumps){const r=Math.hypot(x-b[0],z-b[1])/b[2];if(r<2.6)h+=b[3]*Math.exp(-r*r)}return h}
const urb=(x,z)=>Math.max(sstep(1400,2200,z)*sstep(-700,300,x)*(1-sstep(5800,6600,z))*(1-sstep(5500,6500,x)),sstep(13700,14400,x)*(1-sstep(15800,16600,x))*sstep(-2500,-1500,z)*(1-sstep(3500,4500,z)));
const forest=(x,z,h)=>{const n2=fbm(x*.02,z*.02),pres=sstep(-1500,-1000,x)*(1-sstep(300,700,x))*sstep(750,1000,z)*(1-sstep(1800,2300,z));return Math.max(pres,(h>20&&h<420)?clamp((n2-.55)*12,0,.95):0)*(1-urb(x,z))};
function tcol(x,z,h,C){let r,g,b;
 if(h<=0){const t=clamp(-h/50,0,1);r=.45-.4*t;g=.66-.5*t;b=.6-.33*t;const f=clamp(1+h/2.5,0,1)*.9;r+=(.95-r)*f;g+=(.95-g)*f;b+=(.92-b)*f}
 else if(h<4){const f=clamp(1-h/1.5,0,1)*.6;r=.8+.15*f;g=.72+.23*f;b=.52+.4*f}
 else{const n=fbm(x*.003+9,z*.003),dry=clamp((h-20)/260+(n-.5)*1.1+.35,0,1);r=.33+.36*dry;g=.45+.16*dry;b=.22+.08*dry;const fo=forest(x,z,h);r+=(.12-r)*fo;g+=(.25-g)*fo;b+=(.12-b)*fo;const u=urb(x,z)*.8;r+=(.58-r)*u;g+=(.56-g)*u;b+=(.52-b)*u}
 C.push(Math.pow(r,2.2),Math.pow(g,2.2),Math.pow(b,2.2))}

const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',logarithmicDepthBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,COARSE?1.5:2));renderer.setSize(innerWidth,innerHeight);document.body.insertBefore(renderer.domElement,document.body.firstChild);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.5,120000);scene.add(cam);
// ===== Grafik: Atmosphäre, Oberflächen, Schatten (eigene Shader, kein three.js-Standardmaterial) =====
const UL={uSun:{value:new V3(0,1,0)},uSunCol:{value:new V3(1,1,1)},uZen:{value:new V3()},uHor:{value:new V3()},uGnd:{value:new V3()},uEye:{value:new V3()},uCloud:{value:.3},uNight:{value:0},uHaze:{value:1e-4},uTime:{value:0},uShOn:{value:0},uShTexel:{value:1/2048},uShadow:{value:null},uShadowM:{value:new THREE.Matrix4()}};
const sunDir=UL.uSun.value,lerpv=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let hour=17.4,wxs='clear';
function applyAtmo(){
 const t=(hour-6)/12*Math.PI,e=Math.sin(t),cl={clear:.28,cloudy:.7,fog:.85}[wxs],hz={clear:.000085,cloudy:.00013,fog:.0013}[wxs];
 const day=sm(-.05,.3,e),dusk=sm(-.15,.05,e)*(1-sm(.06,.4,e)),grey=sm(.45,1,cl);
 let zen=lerpv([.003,.006,.016],[.09,.24,.6],day),hor=lerpv([.01,.015,.03],[.5,.64,.82],day),sc=lerpv([1.5,.62,.22],[1.7,1.58,1.38],sm(.05,.5,e)).map(v=>v*sm(-.03,.1,e));
 zen=lerpv(zen,[.16,.19,.4],dusk*.7);hor=lerpv(hor,[.98,.48,.2],dusk*.85);
 const br=.03+.4*day,gr=[br*.93,br,br*1.08];zen=lerpv(zen,gr.map(v=>v*.8),grey);hor=lerpv(hor,gr.map(v=>v*1.15),grey);sc=sc.map(v=>v*(1-grey*.85));
 if(wxs==='fog'){const n=[.02+.5*day,.024+.53*day,.032+.56*day];hor=n;zen=lerpv(zen,n,.6)}
 let d=[Math.cos(t)*.85,e*.85+.04,.32];
 if(e<-.04){d=[-Math.cos(t)*.7,.55,-.45];sc=[.05,.07,.12].map(v=>v*sm(.04,.22,-e))}
 const l=Math.hypot(...d);UL.uSun.value.set(d[0]/l,d[1]/l,d[2]/l);
 UL.uSunCol.value.set(...sc);UL.uZen.value.set(...zen);UL.uHor.value.set(...hor);
 UL.uGnd.value.set(...lerpv([.005,.006,.008],[.12,.115,.09],day).map(v=>v*(1+grey*.25)));
 UL.uCloud.value=cl;UL.uNight.value=1-sm(-.2,.06,e);UL.uHaze.value=hz}
const GLC=`uniform vec3 uSun,uSunCol,uZen,uHor,uGnd,uEye;uniform float uCloud,uNight,uHaze,uTime,uShOn,uShTexel;uniform sampler2D uShadow;uniform mat4 uShadowM;
float hash2(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+19.19);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),u.x),mix(hash2(i+vec2(0.,1.)),hash2(i+vec2(1.,1.)),u.x),u.y);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 skyColor(vec3 d){float y=d.y;vec3 c=mix(uHor,uZen,pow(clamp(y,0.,1.),.5));c=mix(uGnd*1.2+uHor*.15,c,smoothstep(-.2,0.,y));float s=max(dot(d,uSun),0.);return c+uSunCol*(pow(s,6.)*.09+pow(s,70.)*.14)*(1.-uCloud*.7);}
vec3 hazeMix(vec3 c,vec3 P){vec3 v=P-uEye;float d=length(v);float f=1.-exp(-pow(d*uHaze,1.3));vec3 r=v/max(d,.001);vec3 far=skyColor(normalize(vec3(r.x,max(r.y,0.)*.4+.02,r.z)));return mix(c,far,f)+uSunCol*pow(max(dot(r,uSun),0.),8.)*f*.1;}
vec3 filmic(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec4 finish(vec3 c,float a){vec3 o=pow(filmic(c),vec3(1./2.2));o+=(hash2(gl_FragCoord.xy)-.5)/255.;return vec4(o,a);}
float shadowAt(vec3 P,float ndl){if(uShOn<.5)return 1.;vec4 q=uShadowM*vec4(P,1.);vec3 s=q.xyz*.5+.5;if(s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 1.;
 float bias=.0003+.0012*(1.-ndl),acc=0.;
 for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(1.,.4):i==2?vec2(-.4,1.):i==3?vec2(-1.,-.3):vec2(.3,-1.);float d=unpackRGBAToDepth(texture2D(uShadow,s.xy+o*uShTexel*1.3));acc+=(s.z-bias>d)?0.:.2;}
 return mix(acc,1.,smoothstep(.4,.5,max(abs(s.x-.5),abs(s.y-.5))));}`;
const VS=`varying vec3 vPos,vNor,vCol;varying vec2 vUV;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){vec3 n=normal;vec4 w;
#ifdef USE_INSTANCING
 mat4 m=modelMatrix*instanceMatrix;w=m*vec4(position,1.);vec3 s2=vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz));n=mat3(m)*(n/s2);
#else
 w=modelMatrix*vec4(position,1.);n=mat3(modelMatrix)*n;
#endif
 vCol=vec3(1.);
#ifdef USE_COLOR
 vCol=color;
#endif
#ifdef USE_INSTANCING_COLOR
 vCol*=instanceColor;
#endif
 vPos=w.xyz;vNor=n;vUV=uv;gl_Position=projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`;
const FS=`varying vec3 vPos,vNor,vCol;varying vec2 vUV;uniform vec3 uTint,uPbr;
#include <common>
#include <packing>
#include <logdepthbuf_pars_fragment>
${GLC}
void main(){
#include <logdepthbuf_fragment>
 vec3 V=normalize(uEye-vPos),N=normalize(vNor);if(dot(N,V)<0.)N=-N;
 vec3 base=vCol*uTint,emit=vec3(0.);float metal=uPbr.x,rough=uPbr.y,alpha=1.;
 float dist=length(uEye-vPos),near=1.-smoothstep(80.,1600.,dist);vec2 xz=vPos.xz;
#if SURF==0
 float big=vnoise(xz*.006),mid=vnoise(xz*.05),fine=vnoise(xz*.4);
 base*=.8+.4*big+(mid-.5)*.28*near+(fine-.5)*.2*near;
 base=mix(base,vec3(.16,.14,.12)*(.8+.5*vnoise(xz*.15)),smoothstep(.3,.55,1.-N.y)*step(4.,vPos.y)*.85);rough=.92;
 float gray=1.-clamp((max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b)))/max(base.g,.002)*3.,0.,1.);
 emit=vec3(1.,.74,.4)*step(.88,hash2(floor(xz*.16)))*uNight*gray*step(5.,vPos.y)*1.6;
#elif SURF==1
 if(N.y>.6){base*=.5+.3*vnoise(xz*.4);rough=.9;}
 else{vec2 g=vec2(abs(N.x)>abs(N.z)?vPos.z:vPos.x,vPos.y)/vec2(4.,3.2);vec2 f=fract(g);
  float win=step(.2,f.x)*step(f.x,.8)*step(.28,f.y)*step(f.y,.78),lit=step(.6,hash2(floor(g)+floor(xz*.02)));
  base=mix(base*(.88+.2*vnoise(g*2.7)),vec3(.04,.06,.09),win);metal=mix(0.,.85,win);rough=mix(.85,.1,win);emit=vec3(1.,.78,.46)*win*lit*uNight*1.5;}
#elif SURF==3
 rough=.04;
#elif SURF==4
 base*=.7+.55*vnoise(xz*2.+vPos.y*1.3);rough=.95;
#elif SURF==5
 if(N.y>.9){float u=vUV.x,v=vUV.y*2300./14.;base=vec3(.045,.047,.05)*(.85+.3*vnoise(vUV*vec2(40.,2300.)));
  float edge=step(abs(u-.07),.012)+step(abs(u-.93),.012),cen=step(abs(abs(u-.5)-.012),.006),dash=(step(abs(u-.3),.008)+step(abs(u-.7),.008))*step(fract(v),.45);
  base=mix(base,vec3(.8),clamp(edge+dash,0.,1.));base=mix(base,vec3(.85,.65,.1),cen);rough=.85;}
#endif
 float nl=dot(N,uSun);
#if SURF==4
 float diff=max(nl*.7+.3,0.);
#else
 float diff=max(nl,0.);
#endif
 float sh=shadowAt(vPos+N*.25,max(nl,0.));
 vec3 hemi=mix(uGnd,uHor*.45+uZen*.75,clamp(N.y*.5+.5,0.,1.))*1.05,R=reflect(-V,N);
 vec3 env=R.y>0.?skyColor(R):mix(uGnd*.9,skyColor(vec3(R.x,.01,R.z)),smoothstep(-.15,0.,R.y));
 float fr=pow(1.-max(dot(N,V),0.),5.);
 vec3 f0=mix(vec3(.04),base,metal),F=f0+(max(vec3(1.-rough),f0)-f0)*fr;
 vec3 col=base*(1.-metal)*(hemi+uSunCol*diff*sh)*(1.-F*.5)+env*F;
 float sp=pow(max(dot(N,normalize(uSun+V)),0.),mix(400.,8.,rough))*(1.-rough*.8);
 col+=uSunCol*sp*sh*mix(vec3(1.),base,metal)*1.5+emit;
#if SURF==3
 alpha=clamp(.3+.6*fr,0.,1.);
#endif
 gl_FragColor=finish(hazeMix(col,vPos),alpha);
}`;
function surf(k,o){o=o||{};return new THREE.ShaderMaterial({defines:{SURF:k},uniforms:Object.assign({uTint:{value:new THREE.Color(o.color===undefined?0xffffff:o.color).convertSRGBToLinear()},uPbr:{value:new V3(o.m||0,o.r===undefined?.8:o.r,0)}},UL),vertexShader:VS,fragmentShader:FS,vertexColors:!!o.vc,side:o.side||THREE.FrontSide,transparent:!!o.tr,depthWrite:!o.tr})}
const noCast=[];
// Himmel
const sky=new THREE.Mesh(new THREE.SphereGeometry(40000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:UL,
vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 vD;\n#include <common>\n#include <packing>\n'+GLC+`
void main(){vec3 r=normalize(vD);vec3 c=skyColor(r);float s=dot(r,uSun);c+=uSunCol*smoothstep(.9996,.99985,s)*10.*(1.-uCloud*.9);
 if(r.y>0.){vec2 p=r.xz/(r.y+.15)*1.3+vec2(uTime*.004,uTime*.0015);float w=fbm2(p)*.7+fbm2(p*3.)*.3,m=smoothstep(.75-uCloud*.5,1.-uCloud*.25,w);
  vec3 lit=mix(uHor*.8+uZen*.2,uSunCol*.4+uHor*.7,1.-fbm2(p*1.6+3.))+uSunCol*pow(max(s,0.),12.)*.2*(1.-uCloud);c=mix(c,lit,m*smoothstep(0.,.12,r.y)*.95);
  if(uNight>.01){vec3 q=r*220.,g=floor(q);float st=step(.994,hash2(g.xy+g.z*17.3))*smoothstep(.5,.1,length(fract(q)-.5))*(.4+hash2(g.yz+3.1));c+=vec3(.9,.93,1.)*st*uNight*(1.-m)*(1.-uCloud)*smoothstep(.04,.25,r.y);
   c+=vec3(.8,.85,.95)*smoothstep(.99965,.9998,s)*uNight*(1.-m)*(1.-uCloud);}}
 gl_FragColor=finish(c,1.);}`}));
sky.renderOrder=-10;scene.add(sky);
// Wasser
const water=new THREE.Mesh(new THREE.PlaneGeometry(100000,100000),new THREE.ShaderMaterial({transparent:true,uniforms:UL,
vertexShader:'varying vec3 wp;\n#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}',
fragmentShader:'varying vec3 wp;\n#include <common>\n#include <packing>\n#include <logdepthbuf_pars_fragment>\n'+GLC+`
void main(){
#include <logdepthbuf_fragment>
 vec2 p=wp.xz;float t=uTime,dist=length(uEye-wp),w1=1./(1.+dist*.0006),w2=1./(1.+dist*.003),w3=1./(1.+dist*.01);
 float x=cos(p.x*.05+t*1.1)*.05+cos(p.x*.13+p.y*.09+t*1.7)*.03*w1+cos(p.x*.31-p.y*.27+t*2.3)*.015*w2+cos(p.x*.7+p.y*.5+t*3.1)*.006*w3;
 float z=cos(p.y*.045+t*.9)*.05+cos(p.y*.12-p.x*.1+t*1.5)*.03*w1+cos(p.y*.29+p.x*.25+t*2.1)*.015*w2+cos(p.y*.6-p.x*.4+t*2.9)*.006*w3;
 vec3 n=normalize(vec3(-x,1.,-z)),v=normalize(uEye-wp),r=reflect(-v,n);r.y=max(r.y,.02);
 float fr=pow(1.-max(dot(n,v),0.),4.);
 vec3 body=vec3(.03,.16,.2)*(.2+(uHor+uZen)*.7+uSunCol*max(uSun.y,0.)*.25);
 vec3 c=mix(body,skyColor(r),.1+.8*fr);
 c+=uSunCol*pow(max(dot(n,normalize(uSun+v)),0.),200.)*1.8*w2;
 float f=1.-exp(-pow(dist*uHaze,1.3));
 gl_FragColor=finish(hazeMix(c,wp),mix(.5+.4*fr,1.,f));}`}));
water.rotation.x=-Math.PI/2;scene.add(water);
// Schattenkarte (Sonnenansicht, eigene Tiefenstufe)
const SHN=COARSE?1536:2048,shRT=new THREE.WebGLRenderTarget(SHN,SHN,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,generateMipmaps:false}),
 shCam=new THREE.OrthographicCamera(-330,330,330,-330,50,2600),depthMat=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
UL.uShadow.value=shRT.texture;UL.uShTexel.value=1/SHN;noCast.push(sky,water);
function shadowPass(focus,extra){
 if(UL.uSun.value.y<.07){UL.uShOn.value=0;return}
 {const vt=Math.abs(UL.uSun.value.y)>.97;shCam.up.set(0,vt?0:1,vt?1:0)}
 shCam.position.copy(focus).addScaledVector(UL.uSun.value,1300);shCam.lookAt(focus);shCam.updateMatrixWorld();
 UL.uShadowM.value.multiplyMatrices(shCam.projectionMatrix,shCam.matrixWorldInverse);UL.uShOn.value=1;
 const list=noCast.concat(extra),vis=list.map(o=>o.visible);list.forEach(o=>o.visible=false);
 const cc0=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();renderer.setClearColor(0xffffff,1);
 scene.overrideMaterial=depthMat;renderer.setRenderTarget(shRT);renderer.clear();renderer.render(scene,shCam);renderer.setRenderTarget(null);scene.overrideMaterial=null;
 renderer.setClearColor(cc0,ca);list.forEach((o,i)=>o.visible=vis[i])}
applyAtmo();

// Gelände
const tmat=surf(0,{vc:true,side:THREE.DoubleSide});
function terrain(x0,x1,z0,z1,nx,nz,drop,skirt){const dx=(x1-x0)/nx,dz=(z1-z0)/nz,P=[],C=[],I=[],UV=[],vi=(i,j)=>j*(nx+1)+i;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*dx,z=z0+j*dz,h=H(x,z);P.push(x,(!skirt&&x>-4990&&x<17990&&z>-6490&&z<7990)?-300:h-drop,z);UV.push(x/90,z/90);tcol(x,z,h,C)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=vi(i,j),b=vi(i+1,j),c=vi(i,j+1),d=vi(i+1,j+1);I.push(a,c,b,b,c,d)}
 if(skirt){const edge=[];for(let i=0;i<=nx;i++){edge.push(vi(i,0));edge.push(vi(i,nz))}for(let j=0;j<=nz;j++){edge.push(vi(0,j));edge.push(vi(nx,j))}
  const m=new Map();for(const e of edge){if(m.has(e))continue;m.set(e,P.length/3);P.push(P[e*3],P[e*3+1]-90,P[e*3+2]);UV.push(UV[e*2],UV[e*2+1]);C.push(C[e*3],C[e*3+1],C[e*3+2])}
  const q=(a,b)=>{I.push(a,m.get(a),b,b,m.get(a),m.get(b))};
  for(let i=0;i<nx;i++){q(vi(i,0),vi(i+1,0));q(vi(i,nz),vi(i+1,nz))}for(let j=0;j<nz;j++){q(vi(0,j),vi(0,j+1));q(vi(nx,j),vi(nx,j+1))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
 const m=new THREE.Mesh(g,tmat);m.receiveShadow=true;scene.add(m);noCast.push(m)}
terrain(-32000,32000,-32000,32000,132,132,8,false);
terrain(-4500,17500,-6000,7500,COARSE?350:520,COARSE?225:322,0,true);

// Stadt
const bl=[],rn=(()=>{let s=5;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
for(let gx=-300;gx<16200;gx+=92)for(let gz=-2600;gz<6300;gz+=92){const x=gx+rn()*14,z=gz+rn()*14,h=H(x,z),u=urb(x,z);if(h<8||h>150||u<.5||rn()<.12)continue;
 const dt=Math.hypot(x-2600,z-3600),ht=12+rn()*22+(rn()<.5?260*Math.exp(-dt*dt/(650*650))*rn():0)+(rn()<.4?120*Math.exp(-((x-14300)**2+(z-600)**2)/(500*500))*rn():0);bl.push([x,h-4,z,46+rn()*26,ht,46+rn()*26])}
const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),surf(1,{}),bl.length),dm=new THREE.Object3D(),cc=new THREE.Color();
bl.forEach((b,i)=>{dm.position.set(b[0],b[1],b[2]);dm.scale.set(b[3],b[4]+4,b[5]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);const v=.62+rn()*.3;cc.setRGB(v,v*.97,v*.92).convertSRGBToLinear();im.setColorAt(i,cc)});
im.frustumCulled=false;scene.add(im);
{const tr=[],mx=COARSE?4000:7000;for(let i=0;i<70000&&tr.length<mx;i++){const x=-3200+rn()*6400,z=-3400+rn()*6200,h=H(x,z);if(h<6||h>330)continue;const f=forest(x,z,h);if(f<.45||rn()>f)continue;tr.push([x,h,z,rn()])}
 const tm=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,6).translate(0,.5,0),surf(4,{}),tr.length);
 tr.forEach((t,i)=>{const q=7+t[3]*7;dm.position.set(t[0],t[1]-.5,t[2]);dm.scale.set(q*.45,q*2.1,q*.45);dm.rotation.y=t[3]*6;dm.updateMatrix();tm.setMatrixAt(i,dm.matrix);cc.setRGB(.08+t[3]*.06,.2+t[3]*.12,.08).convertSRGBToLinear();tm.setColorAt(i,cc)});dm.rotation.y=0;tm.frustumCulled=false;scene.add(tm)}

// Golden Gate Bridge
const mk=(h,r=.5,m=.2)=>surf(2,{color:h,r:r,m:m}),orM=mk(0xc0392b),asM=mk(0x2b2b2e),coM=mk(0x9c9a94),colB=[];
function bx(m,w,h,d,x,y,z,col){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);if(col)colB.push([x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2]);return o}
const lampM=new THREE.MeshBasicMaterial({color:0xff2a1a});
for(const s of[-1,1]){const z=640*s;
 for(const lx of[-13.5,13.5]){[[-25,67,9,10],[67,140,8,9],[140,200,7,8],[200,228,6,7]].forEach(([a,b,w,d])=>bx(orM,w,b-a,d,lx,(a+b)/2,z,false));colB.push([lx-4.5,lx+4.5,-25,228,z-5,z+5]);
  const l=new THREE.Mesh(new THREE.SphereGeometry(1.1,8,6),lampM);l.position.set(lx,230,z);scene.add(l)}
 [100,135,170,205,222].forEach(y=>bx(orM,18,6,6,0,y,z,true))}
bx(orM,27,5,2300,0,63.5,0,false);{const r=bx(asM,22,.4,2300,0,66.2,0,false);r.material=surf(5,{})}colB.push([-14,14,59,68,-1150,1150]);
bx(coM,29,12,10,0,50,1150,false);bx(coM,29,12,10,0,50,-1150,false);
for(const s of[-1,1])for(let z=1010;z<1150;z+=55)for(const px of[-9,9]){const g=H(px,z*s)-3;bx(coM,5,61-g,16,px,(61+g)/2,z*s,false)}
const cy=z=>{const a=Math.abs(z);if(a<=640)return 70+157*(z/640)*(z/640);const t=(a-640)/343;return 69+158*(1-t)*(1-t)};
const sp=[];
for(const x of[-13.5,13.5]){const pts=[];for(let z=-983;z<=983;z+=14)pts.push(new V3(x,cy(z),z));
 const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),140,.55,6),orM);t.castShadow=true;scene.add(t);
 for(let z=-975;z<=975;z+=14){if(Math.abs(Math.abs(z)-640)<9)continue;sp.push(x,cy(z),z,x,67,z)}}
{const n=sp.length/6,sh=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.14,1,4).translate(0,.5,0),orM,n);for(let i=0;i<n;i++){dm.position.set(sp[i*6],67,sp[i*6+2]);dm.scale.set(1,sp[i*6+1]-67,1);dm.updateMatrix();sh.setMatrixAt(i,dm.matrix)}sh.frustumCulled=false;scene.add(sh)}
// Alcatraz
{const g=H(6800,-200);bx(coM,70,16,26,6810,g+8,-195,false);bx(coM,22,14,22,6770,g+7,-215,false);bx(mk(0xe8e4da),5,24,5,6845,g+12,-180,false)}

// Bay Bridge und Boote
{const sm2=mk(0xa4adb7,.45,.5),rd=mk(0x2b2b2e,.9,0);
 function span(A,B,w,hg,m,dy){const a=new V3(A[0],A[1]+(dy||0),A[2]),b=new V3(B[0],B[1]+(dy||0),B[2]),d=b.clone().sub(a),o=new THREE.Mesh(new THREE.BoxGeometry(w,hg,d.length()),m);o.position.copy(a).addScaledVector(d,.5);o.lookAt(b);o.castShadow=true;scene.add(o)}
 const BP=[[4500,58,3750],[8000,58,2200],[13700,50,800]];
 for(let i=0;i<2;i++){span(BP[i],BP[i+1],24,5,sm2);span(BP[i],BP[i+1],22,.3,rd,2.7);
  const a=BP[i],b=BP[i+1],L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.round(L/330),ry=Math.atan2(b[0]-a[0],b[2]-a[2]);
  for(let j=1;j<n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t,y=a[1]+(b[1]-a[1])*t,h=H(x,z);if(h>y-6)continue;const lo=h-10,hi=y-2.5;bx(coM,7,hi-lo,10,x,(hi+lo)/2,z,false).rotation.y=ry}}
 {const a=BP[0],b=BP[1],dir=new V3(b[0]-a[0],0,b[2]-a[2]).normalize(),pp=new V3(dir.z,0,-dir.x),ry=Math.atan2(dir.x,dir.z),tops=[.2,.5,.8].map(t=>({x:a[0]+(b[0]-a[0])*t,z:a[2]+(b[2]-a[2])*t}));
  for(const T of tops){const h=H(T.x,T.z);for(const k of[-1,1])bx(coM,3,143-h+10,3,T.x+pp.x*11*k,(143+h-10)/2,T.z+pp.z*11*k,false);bx(coM,22,3,3,T.x,141,T.z,false).rotation.y=ry}
  for(const k of[-1,1]){const E=[[a[0]+pp.x*11*k,63,a[2]+pp.z*11*k],...tops.map(T=>[T.x+pp.x*11*k,143,T.z+pp.z*11*k]),[b[0]+pp.x*11*k,63,b[2]+pp.z*11*k]],pts=[];
   for(let i=0;i<E.length-1;i++)for(let u=i?1:0;u<=8;u++){const t=u/8,p=E[i],q=E[i+1];pts.push(new V3(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-30*4*t*(1-t),p[2]+(q[2]-p[2])*t))}
   scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.4,5),sm2))}}
 const nb=COARSE?160:260,bo=new THREE.InstancedMesh(new THREE.BoxGeometry(2.4,1.2,7.5).translate(0,.6,0),surf(2,{r:.45}),nb);let c=0;
 for(let i=0;i<4000&&c<nb;i++){const x=-2800+rn()*14800,z=-3800+rn()*7600;if(H(x,z)>-12||(Math.abs(x)<80&&Math.abs(z)<1300))continue;dm.position.set(x,.1,z);dm.rotation.y=rn()*6.3;dm.scale.set(1,1,1);dm.updateMatrix();bo.setMatrixAt(c,dm.matrix);cc.setRGB(.85+rn()*.15,.85+rn()*.1,.85).convertSRGBToLinear();bo.setColorAt(c++,cc)}
 dm.rotation.y=0;bo.count=c;bo.frustumCulled=false;scene.add(bo)}
// Flugzeug
let plane=new THREE.Group();const wm=mk(0xf2f1ea,.3,.1),rm=mk(0xb3202a,.35,.15),bm=mk(0x1f4e8c,.35,.15),dk=mk(0x23282e,.6,.2),ch=mk(0xc9ccd0,.2,.9),gl=surf(3,{color:0x10202e,m:.9,r:.05,tr:true}),nav=[new THREE.MeshBasicMaterial({color:0xff2a1a}),new THREE.MeshBasicMaterial({color:0x22ff66})];
const add=(m,g,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;plane.add(o);return o};
const ext=(pts,d,rot)=>{const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.025,bevelSegments:1});rot(g);return g};
const wingG=k=>ext([[0,.95],[5.3,.6],[5.62,.45],[5.7,.15],[5.6,-.2],[5.3,-.5],[0,-.85]].map(p=>[p[0]*k,p[1]]),.12,g=>g.rotateX(-Math.PI/2));
const stabG=k=>ext([[0,.55],[1.9,.3],[1.95,-.2],[0,-.5]].map(p=>[p[0]*k,p[1]]),.08,g=>g.rotateX(-Math.PI/2));
const prof=[[0,-3.3],[.3,-3.25],[.5,-2.9],[.6,-2],[.66,-1],[.66,0],[.58,1.2],[.42,2.4],[.26,3.4],[.1,3.8],[0,3.85]].map(p=>new THREE.Vector2(p[0],p[1]));
add(wm,new THREE.LatheGeometry(prof,28),0,0,0,Math.PI/2);
add(bm,new THREE.CylinderGeometry(.672,.672,.3,28,1,true),0,0,.15,Math.PI/2);add(rm,new THREE.CylinderGeometry(.635,.635,.15,28,1,true),0,0,.6,Math.PI/2);
add(gl,new THREE.SphereGeometry(.62,20,12,0,Math.PI*2,0,Math.PI/2),0,.36,-.35).scale.set(.95,.8,1.8);
add(ch,new THREE.ConeGeometry(.22,.6,18),0,0,-3.5,-Math.PI/2);
add(wm,wingG(1),0,.76,-.5);add(wm,wingG(-1),0,.76,-.5);add(nav[0],new THREE.SphereGeometry(.07,6,4),-5.7,.82,-.3);add(nav[1],new THREE.SphereGeometry(.07,6,4),5.7,.82,-.3);
add(wm,stabG(1),0,.3,3.1);add(wm,stabG(-1),0,.3,3.1);
add(bm,ext([[-.3,0],[.9,0],[1,1.35],[.55,1.45]],.1,g=>{g.rotateY(-Math.PI/2);g.translate(.05,0,0)}),0,.4,2.9);
for(const k of[-1,1]){add(ch,new THREE.BoxGeometry(3.3,.07,.1),k*1.65,.15,-.45,0,0,k*.36);add(ch,new THREE.BoxGeometry(.08,.8,.1),k*.8,-.6,-.45,0,0,k*.3);add(dk,new THREE.CylinderGeometry(.3,.3,.18,16),k*1.05,-1,-.45,0,0,Math.PI/2)}
add(ch,new THREE.BoxGeometry(.07,.8,.08),0,-.65,-2.2);add(dk,new THREE.CylinderGeometry(.24,.24,.14,14),0,-1,-2.2,0,0,Math.PI/2);
add(dk,new THREE.BoxGeometry(1,.22,.5),0,.3,-1.2);add(dk,new THREE.TorusGeometry(.12,.015,6,16),0,.3,-.75,-.3);add(dk,new THREE.CylinderGeometry(.02,.02,.45,6),0,.2,-.95,Math.PI/2);add(dk,new THREE.BoxGeometry(.9,.12,.5),0,-.2,0);add(dk,new THREE.BoxGeometry(.9,.5,.1),0,.05,.3);
let prop=add(dk,new THREE.BoxGeometry(.12,2.2,.05),0,0,-3.72),disc=add(new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.1,side:THREE.DoubleSide}),new THREE.CircleGeometry(1.1,24),0,0,-3.74);disc.castShadow=false;scene.add(plane);
let flame=add(new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}),new THREE.ConeGeometry(.35,2.6,10),0,0,5.15,Math.PI/2);flame.castShadow=false;
const models=[{g:plane,prop,disc,flame}];
function grp(){const g=new THREE.Group();g.visible=false;scene.add(g);return[g,(m,geo,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;g.add(o);return o}]}
const lathe=(p,sg)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),sg||28),flip=(p,k)=>p.map(q=>[q[0]*k,q[1]]),rx9=g=>g.rotateX(-Math.PI/2),finR=g=>{g.rotateY(-Math.PI/2);g.translate(.05,0,0)},tm=()=>new THREE.MeshBasicMaterial({transparent:true,opacity:0}),dummy=g=>{const a=new THREE.Object3D(),b=new THREE.Mesh(new THREE.CircleGeometry(.01,3),tm());g.add(a,b);return[a,b]};
{const jm=mk(0x8a93a0,.3,.75),jd=mk(0x30353c,.5,.4),[jg,ja]=grp();
 ja(jm,lathe([[0,-7.4],[.18,-7.1],[.45,-6.2],[.75,-4.6],[.92,-2.5],[.98,0],[.92,2.6],[.78,5],[.62,6.7],[.58,7.1]]),0,0,0,Math.PI/2);
 ja(gl,new THREE.SphereGeometry(.6,16,10,0,Math.PI*2,0,Math.PI/2),0,.62,-3).scale.set(.8,.7,2.6);
 const wp=[[.8,3],[6.2,-1.6],[6.2,-2.8],[.8,-3.3]],sp=[[.6,1.3],[3,-.7],[3,-1.4],[.6,-1.4]];
 for(const k of[-1,1]){ja(jm,ext(flip(wp,k),.14,rx9),0,-.1,1.2);ja(jm,ext(flip(sp,k),.1,rx9),0,0,5.6);ja(jm,ext([[-.5,0],[1.9,0],[1.6,2.4],[.4,2.6]],.1,finR),k*.8,.5,4.3,0,0,-k*.22);ja(jd,new THREE.BoxGeometry(.55,.8,2.2),k*.95,-.15,-1.2)}
 ja(jd,new THREE.CylinderGeometry(.55,.42,1.2,16),0,0,7.3,Math.PI/2);
 const jf=ja(new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}),new THREE.ConeGeometry(.5,6,12),0,0,10.3,Math.PI/2);jf.castShadow=false;
 const[a,b]=dummy(jg);models.push({g:jg,prop:a,disc:b,flame:jf})}
{const lm=mk(0xf4f4f0,.35,.1),lg=mk(0xa9afb7,.3,.6),[lg2,la]=grp();
 la(lm,lathe([[0,-20],[.8,-19.7],[1.5,-18.3],[1.95,-15],[2.05,-10],[2.05,9],[1.9,14],[1.35,18],[.65,20.5],[.2,21.5],[0,21.7]],32),0,0,0,Math.PI/2);
 la(bm,new THREE.CylinderGeometry(2.08,2.08,.8,32,1,true),0,0,-9,Math.PI/2);la(dk,new THREE.BoxGeometry(1.5,.5,.9),0,.95,-17.7,-.35);
 const wp=[[1.9,3.6],[17,-3.5],[17,-5.6],[1.9,-3.4]],sp=[[0,1.8],[6.5,-1.5],[6.5,-2.8],[0,-2.2]];
 for(const k of[-1,1]){la(dk,new THREE.BoxGeometry(.05,.4,28),k*2,.6,-1);la(lm,ext(flip(wp,k),.35,rx9),0,-1.1,1.5);la(lm,ext(flip(sp,k),.2,rx9),0,1,19.2);
  la(lg,new THREE.CylinderGeometry(.9,.8,4,18),k*5.8,-2.1,-2.5,Math.PI/2);la(dk,new THREE.CylinderGeometry(.7,.7,.2,16),k*5.8,-2.1,-4.55,Math.PI/2);la(lm,new THREE.BoxGeometry(.4,1.2,3),k*5.8,-1.4,-1.5);
  la(dk,new THREE.CylinderGeometry(.6,.6,.5,16),k*1.5,-2.6,2,0,0,Math.PI/2);la(dk,new THREE.BoxGeometry(.2,1.6,.2),k*1.3,-1.8,2)}
 la(bm,ext([[-3,0],[3.8,0],[3.2,7.5],[.6,7.8]],.35,g=>{g.rotateY(-Math.PI/2);g.translate(.17,0,0)}),0,1.4,16.3);
 la(dk,new THREE.CylinderGeometry(.45,.45,.35,14),0,-2.6,-14,0,0,Math.PI/2);la(dk,new THREE.BoxGeometry(.2,1.9,.2),0,-1.9,-14);
 const[a,b]=dummy(lg2),f=la(tm(),new THREE.CircleGeometry(.01,3),0,0,0);models.push({g:lg2,prop:a,disc:b,flame:f})}
const ACS=[{kS:16/1100,cd:.032,th:3.45,vt:100,tb:22,vb:260,vs:28,ag:1,rr:1,bm:1,v0:65,y0:380,ch:17,up:5.5,eu:.58,ef:.1,gh:1.8,rad:2.5},
 {kS:.003,cd:.02,th:20,vt:600,tb:35,vb:900,vs:55,ag:1.3,rr:1.5,bm:1.15,v0:250,y0:900,ch:25,up:6,eu:.85,ef:3,gh:2.2,rad:6},
 {kS:.0019,cd:.025,th:4.5,vt:260,tb:6,vb:300,vs:60,ag:.5,rr:.4,bm:.6,v0:110,y0:500,ch:56,up:15,eu:3.4,ef:17,gh:4.5,rad:13}];
let AC=ACS[0],curAc=0,selAc=0;
function setAc(i){curAc=i;AC=ACS[i];models.forEach(m=>m.g.visible=false);const m=models[i];plane=m.g;prop=m.prop;disc=m.disc;flame=m.flame;plane.visible=true}
setAc(0);

// Zustand und Flugmodell
const st={p:new V3(),v:new V3(),q:new THREE.Quaternion(),thr:.6,tp:0,tb:0,hp:0,hb:0,pi:0,ri:0,yi:0,nit:100,bst:0,elev:0,ail:0,rud:0,alpha:0,crashed:false,view:0};
const F=new V3(),U=new V3(),Rv=new V3(),tv=new V3(),dq=new THREE.Quaternion(),ax=new V3();let playing=false,ctl={elev:0,ail:0,rud:0},thrRate=0,tur=false;
function reset(){st.p.set(-3200,AC.y0,250);st.q.setFromEuler(new THREE.Euler(0,-Math.PI/2,0));st.v.set(AC.v0,0,0);st.thr=.6;st.tp=0;st.tb=0;st.nit=100;st.bst=0;st.crashed=false;$('crash').style.display='none'}
function die(m){if(st.crashed)return;st.crashed=true;$('crash').innerHTML=m+'<br><small>Neustart: N oder Taste „Neustart“</small>';$('crash').style.display='block'}
function sim(dt){
 F.set(0,0,-1).applyQuaternion(st.q);U.set(0,1,0).applyQuaternion(st.q);Rv.set(1,0,0).applyQuaternion(st.q);
 const V=Math.max(st.v.length(),.1),vh=tv.copy(st.v).multiplyScalar(1/V),alpha=Math.atan2(-vh.dot(U),vh.dot(F)),beta=Math.asin(clamp(vh.dot(Rv),-1,1));st.alpha=alpha;
 let CL=.25+5.2*alpha;if(alpha>.3)CL=1.78-(alpha-.3)*5;CL=clamp(CL,-1.2,1.9);
 const q=.6*V*V,k=q*AC.kS,aT=st.thr*AC.th*Math.max(0,1-V/AC.vt)+st.bst*AC.tb*Math.max(0,1-V/AC.vb);
 st.v.addScaledVector(F,aT*dt).addScaledVector(U,k*CL*dt).addScaledVector(vh,-k*(AC.cd+.07*CL*CL+.5*beta*beta)*dt).addScaledVector(Rv,-k*1.1*beta*dt);st.v.y-=9.81*dt;
 st.p.addScaledVector(st.v,dt);
 const au=clamp(V/AC.vs,0,1),bank=Math.atan2(-Rv.y,U.y),pitch=Math.asin(clamp(F.y,-1,1)),sgn=clamp(U.y*4,-1,1),cb=Math.max(.45,Math.cos(Math.min(Math.abs(bank),1.1))),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)),
 trim=clamp((9.81/k-.25)/5.2,-.1,.25)+(U.y>0?.06*(1/cb-1):0);let wx,wz;
 if(st.pi){wx=st.pi*clamp(.3+st.hp,.3,1.5)*AC.ag*au;st.tp=clamp(pitch-trim,-1.5,1.5)}
 else wx=clamp((st.tp+trim-(alpha>.24&&U.y>0?(alpha-.24)*2:0)-pitch)*2.2,-AC.ag,AC.ag)*sgn*au;
 if(st.ri){wz=-st.ri*3.4*AC.rr*au;st.tb=bank}else wz=-clamp(wrapA(st.tb+st.yi*AC.bm-bank)*3*AC.rr,-2.4*AC.rr,2.4*AC.rr)*au;
 ax.set(wx,(-2*beta-st.yi*.8*AC.ag)*au,wz);
 const ang=ax.length()*dt;if(ang>1e-7){ax.normalize();dq.setFromAxisAngle(ax,ang);st.q.multiply(dq).normalize()}
 const g=Math.max(0,H(st.p.x,st.p.z));if(st.p.y-g<AC.gh)die(g>0?'Absturz am Boden':'Absturz im Wasser');
 for(const b of colB)if(st.p.x>b[0]-AC.rad&&st.p.x<b[1]+AC.rad&&st.p.y>b[2]-AC.gh&&st.p.y<b[3]+AC.rad*.6&&st.p.z>b[4]-AC.rad&&st.p.z<b[5]+AC.rad){die('Kollision mit der Brücke');break}}

// Ton
let actx,osc,og;
function audio(){if(actx)return;try{actx=new(window.AudioContext||window.webkitAudioContext)();osc=actx.createOscillator();osc.type='sawtooth';og=actx.createGain();og.gain.value=0;const f=actx.createBiquadFilter();f.frequency.value=500;osc.connect(f);f.connect(og);og.connect(actx.destination);osc.start()}catch(e){}}

// Eingabe
const keys={};let touchMode=false;
document.querySelectorAll('.ac').forEach(b=>b.onclick=()=>{selAc=+b.dataset.i;document.querySelectorAll('.ac').forEach(x=>x.classList.toggle('sel',x===b))});
document.querySelectorAll('.tod,.wx').forEach(b=>b.onclick=()=>{if(b.dataset.h)hour=+b.dataset.h;else wxs=b.dataset.w;document.querySelectorAll(b.dataset.h?'.tod':'.wx').forEach(x=>x.classList.toggle('sel',x===b));applyAtmo()});
function begin(pad){if(selAc!==curAc){setAc(selAc);reset()}audio();if(actx&&actx.state==='suspended')actx.resume();touchMode=pad;document.body.classList.toggle('touch',pad);$('hint').textContent=pad?'':'W/S Nick · A/D lenken · Q/E rollen · Leertaste gerade · Shift Turbo · R/F Gas · C Kamera';
 if(st.crashed)reset();playing=true;$('start').style.display='none'}
$('pc').onclick=()=>begin(false);$('pad').onclick=()=>begin(true);$(COARSE?'pad':'pc').classList.add('rec');
const menu=()=>{playing=false;$('start').style.display='flex'};
addEventListener('keydown',e=>{keys[e.code]=1;if(playing&&/^Digit\d$/.test(e.code))st.thr=(+e.code[5])/9;if(e.code==='KeyC')st.view^=1;if(e.code==='KeyN'||e.code==='Enter')reset();if(e.code==='Escape')menu();if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
const stick=$('stick'),knob=$('knob'),thr=$('thr');let sId=null,tId=null,so={x:0,y:0},sv={x:0,y:0};
function setThr(e){const r=thr.getBoundingClientRect();st.thr=clamp(1-(e.clientY-r.top)/r.height,0,1)}
addEventListener('pointerdown',e=>{if(!touchMode||!playing||e.pointerType==='mouse')return;const t=e.target;if(t.closest&&t.closest('#thr')){tId=e.pointerId;setThr(e);return}
 if(t.closest&&t.closest('.btn'))return;if(e.clientX>=innerWidth*.4&&sId===null){sId=e.pointerId;so={x:e.clientX,y:e.clientY};stick.style.cssText='display:block;left:'+(so.x-65)+'px;top:'+(so.y-65)+'px';knob.style.transform='translate(0,0)'}});
addEventListener('pointermove',e=>{if(e.pointerId===tId)setThr(e);else if(e.pointerId===sId){let dx=(e.clientX-so.x)/70,dy=(e.clientY-so.y)/70;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}sv={x:dx,y:dy};knob.style.transform='translate('+dx*45+'px,'+dy*45+'px)'}});
const pup=e=>{if(e.pointerId===sId){sId=null;sv={x:0,y:0};stick.style.display='none'}if(e.pointerId===tId)tId=null};addEventListener('pointerup',pup);addEventListener('pointercancel',pup);
function btn(id,d,u){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();d()});const x=()=>{if(u)u()};b.addEventListener('pointerup',x);b.addEventListener('pointercancel',x)}
btn('rl',()=>keys.KeyQ=1,()=>keys.KeyQ=0);btn('rr',()=>keys.KeyE=1,()=>keys.KeyE=0);btn('cam',()=>st.view^=1);btn('mn',menu);btn('rs',reset);btn('lv',()=>{st.tb=0});btn('tu',()=>{tur=true},()=>{tur=false});

// Adaptive Auflösung: senkt die Renderauflösung bei Ruckeln, erhöht sie wieder bei Reserve
let arCur=Math.min(devicePixelRatio,COARSE?1.5:2),arMax=arCur,arSlow=0,arFast=0;
function adaptRes(ms){const set=v=>{arCur=v;renderer.setPixelRatio(v);renderer.setSize(innerWidth,innerHeight)};
 if(ms>28){arFast=0;if(++arSlow>=12){arSlow=0;if(arCur>.7)set(Math.max(.7,arCur-.15))}}else if(ms<15){arSlow=0;if(++arFast>=240){arFast=0;if(arCur<arMax)set(Math.min(arMax,arCur+.1))}}else{arSlow=0;arFast=0}}
// Windstreifen
const NS=200,sgp=new Float32Array(NS*6),sp0=new Float32Array(NS*3);for(let i=0;i<sp0.length;i++)sp0[i]=(Math.random()-.5)*160;
const stG=new THREE.BufferGeometry();stG.setAttribute('position',new THREE.BufferAttribute(sgp,3));const stM=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0,fog:false}),stL=new THREE.LineSegments(stG,stM);stL.frustumCulled=false;scene.add(stL);
const wr=a=>((a+80)%160+160)%160-80;
function streaks(V){stM.opacity=clamp((V-75)/90,0,.55);if(stM.opacity<=0)return;const len=clamp(V*.12,0,22);tv.copy(st.v).normalize();for(let i=0;i<NS;i++){const x=cam.position.x+wr(sp0[i*3]-cam.position.x),y=cam.position.y+wr(sp0[i*3+1]-cam.position.y),z=cam.position.z+wr(sp0[i*3+2]-cam.position.z);sgp.set([x,y,z,x-tv.x*len,y-tv.y*len,z-tv.z*len],i*6)}stG.attributes.position.needsUpdate=true}
// Karte
const mapC=$('map'),mx=mapC.getContext('2d'),MW=200,MH=115,MX0=-6000,MX1=17500,MZ0=-6500,MZ1=7000,mapBg=cvs(MW,MH);
{const g=mapBg.getContext('2d');for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const x=MX0+(i+.5)/MW*(MX1-MX0),z=MZ0+(j+.5)/MH*(MZ1-MZ0),h=H(x,z);g.fillStyle=h<=0?'#3f6f8f':h<60?'#8aa05a':h<250?'#6f8a48':'#8a7d5a';g.fillRect(i,j,1,1)}}
const mp=(x,z)=>[(x-MX0)/(MX1-MX0)*MW,(z-MZ0)/(MZ1-MZ0)*MH];
function drawMap(){mx.drawImage(mapBg,0,0);const a=mp(0,-1150),b=mp(0,1150),al=mp(6800,-200),p=mp(st.p.x,st.p.z);mx.strokeStyle='#e0452f';mx.lineWidth=2;mx.beginPath();mx.moveTo(a[0],a[1]);mx.lineTo(b[0],b[1]);mx.stroke();{const q1=mp(4500,3750),q2=mp(8000,2200),q3=mp(13700,800);mx.strokeStyle='#d5d9de';mx.lineWidth=1.5;mx.beginPath();mx.moveTo(q1[0],q1[1]);mx.lineTo(q2[0],q2[1]);mx.lineTo(q3[0],q3[1]);mx.stroke();mx.lineWidth=2}
 mx.fillStyle='#fff';mx.fillRect(al[0]-2,al[1]-2,4,4);mx.font='10px sans-serif';mx.fillText('Golden Gate',a[0]+5,a[1]+10);mx.fillText('Alcatraz',al[0]-18,al[1]-5);mx.fillText('N',MW-12,12);
 mx.save();mx.translate(p[0],p[1]);mx.rotate(Math.atan2(F.x,-F.z));mx.fillStyle='#ffd54a';mx.strokeStyle='#000';mx.lineWidth=1;mx.beginPath();mx.moveTo(0,-7);mx.lineTo(5,6);mx.lineTo(0,3);mx.lineTo(-5,6);mx.closePath();mx.fill();mx.stroke();mx.restore()}

// Schleife
const plan=[...document.querySelectorAll('#spd,#alt,#hdg,#vs,#thv')],[eS,eA,eH,eV,eT]=plan,warn=$('warn'),dbgEl=$('dbg'),cpos=new V3(),look=new V3();let last=performance.now(),fc=0,hudT=0;reset();
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.033);last=now;
 if(playing&&!st.crashed){
  const k=(a,b)=>(keys[a]||0)-(keys[b]||0),pi=clamp(k('KeyW','KeyS')+k('ArrowUp','ArrowDown')-sv.y,-1,1),yt=clamp(k('KeyD','KeyA')+k('ArrowRight','ArrowLeft')+sv.x,-1,1);
  st.pi=pi;st.hp=pi?st.hp+dt:0;st.ri=clamp(k('KeyE','KeyQ'),-1,1);st.yi+=(yt-st.yi)*(1-Math.exp(-6*dt));if(keys.Space||keys.KeyX)st.tb*=Math.exp(-4*dt);
  st.thr=clamp(st.thr+((keys.KeyR||keys.PageUp?1:0)-(keys.KeyF||keys.PageDown?1:0))*.5*dt,0,1);
  const wb=(keys.ShiftLeft||keys.ShiftRight||keys.KeyT||tur)&&st.nit>(st.bst>.05?0:12);st.bst+=((wb?1:0)-st.bst)*(1-Math.exp(-(wb?6:3)*dt));st.nit=clamp(st.nit+(wb?-20:10)*dt,0,100);
  sim(dt/2);sim(dt/2)}
 F.set(0,0,-1).applyQuaternion(st.q);U.set(0,1,0).applyQuaternion(st.q);
 plane.position.copy(st.p);plane.quaternion.copy(st.q);prop.rotation.z+=(8+st.thr*60)*dt;prop.visible=st.thr<.7;disc.material.opacity=clamp(.03+st.thr*.2,0,.2);flame.visible=st.bst>.03;flame.material.opacity=st.bst*.85;flame.scale.set(1,.6+st.bst*.8+Math.random()*.25,1);
 let fp=st.p;
 if(!playing){const a=now*.00007;cam.position.set(Math.cos(a)*1300,230+Math.sin(a*3)*40,Math.sin(a)*1300);cam.lookAt(0,110,0);plane.visible=false;fp=cam.position;cam.fov=62;cam.near=1}
 else if(st.view===1){plane.visible=true;cam.near=.25;cam.position.copy(st.p).addScaledVector(U,AC.eu).addScaledVector(F,AC.ef);cam.quaternion.copy(st.q);cam.fov=78+st.bst*14}
 else{plane.visible=true;cam.near=1;cpos.copy(st.p).addScaledVector(F,-AC.ch-st.bst*5);cpos.y+=AC.up;cam.position.lerp(cpos,1-Math.exp(-(5+st.v.length()*.08)*dt));look.copy(st.p).addScaledVector(F,AC.ch*1.6);cam.lookAt(look);cam.fov=68+st.bst*16}
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sky.position.copy(cam.position);UL.uTime.value=now*.001;UL.uEye.value.copy(cam.position);shadowPass(fp,[stL,flame,disc]);
 if(og)og.gain.value=playing?.05+st.thr*.05:0,osc.frequency.value=55+st.thr*90+st.bst*80;$('vig').style.opacity=clamp(st.bst*.9,0,.9);
 if((hudT+=dt)>.1){hudT=0;const V=st.v.length();eS.textContent=Math.round(V*3.6);eA.textContent=Math.round(st.p.y);eH.textContent=Math.round((Math.atan2(F.x,-F.z)*180/Math.PI+360)%360);eV.textContent=(st.v.y>=0?'+':'')+st.v.y.toFixed(1);eT.textContent=Math.round(st.thr*100);Rv.set(1,0,0).applyQuaternion(st.q);$('pit').textContent=Math.round(Math.asin(clamp(F.y,-1,1))*57.3);$('bnk').textContent=Math.round(Math.atan2(-Rv.y,U.y)*57.3);$('brg').textContent=(Math.hypot(st.p.x,st.p.z)/1000).toFixed(1);$('nit').textContent=Math.round(st.nit);drawMap();
  warn.style.display=playing&&!st.crashed&&st.alpha>.27&&V<AC.vs*2.2?'block':'none';$('thf').style.height=st.thr*100+'%';if(++fc%5===0&&!dbgEl.textContent.startsWith('Fehler'))dbgEl.textContent=(fc*5)+' Bilder, '+(playing?(touchMode?'Touch':'PC'):'Menü')}
 streaks(st.v.length());renderer.render(scene,cam);adaptRes(dt*1000)}
requestAnimationFrame(frame);
})();
