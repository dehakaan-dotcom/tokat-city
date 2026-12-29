// Night: lamp light worked out per pixel, damp asphalt that mirrors lamps and car lights, night sky reflections, city lights far away.
// Nothing here adds an object to the city: every light sits on a lamp, a car or a window that is already there.
function createNight(o){
const {THREE,S,R,cam,NI,day,lamps,poolMats,ground,life,car}=o,V3=THREE.Vector3,N=lamps.length/7; // x, head y, z, base y, r, g, b
const SZ=440,LM=16,U={uLF:{value:null},uLC:{value:new THREE.Vector4(1e9,1e9,SZ,0)},uLN:{value:0},uLP:{value:Array.from({length:LM},()=>new THREE.Vector4(0,0,0,0))},uLK:{value:Array.from({length:LM},()=>new V3())},uNL:NI,uLive:{value:null},uLiveOn:{value:0}};
// ---- lamps in a grid, so that only the near ones are looked at
const G=new Map(),gk=(x,z)=>Math.floor(x/110)*4096+Math.floor(z/110);for(let i=0;i<N;i++){const k=gk(lamps[i*7],lamps[i*7+2]);G.has(k)?G.get(k).push(i):G.set(k,[i])}
const around=(x,z,n,f)=>{for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)for(const i of G.get(gk(x+a*110,z+b*110))||[])f(i)};
// ---- light field: the light of the street lamps on the ground around the camera, seen from above
const F=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType,depthBuffer:false});U.uLF.value=F.texture;
const FN=960,fg=new THREE.InstancedBufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));fg.setIndex([0,1,2,0,2,3]);const fa=new THREE.InstancedBufferAttribute(new Float32Array(FN*4),4),fb=new THREE.InstancedBufferAttribute(new Float32Array(FN*3),3);fg.setAttribute('a',fa);fg.setAttribute('b',fb);
const fm=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{c:U.uLC},vertexShader:'attribute vec4 a;attribute vec3 b;uniform vec4 c;varying vec2 q;varying vec3 k;varying float y;void main(){q=position.xy*34.;k=b;y=a.w;gl_Position=vec4((a.xz+q-c.xy)/c.z*2.,0.,1.);}',fragmentShader:'varying vec2 q;varying vec3 k;varying float y;void main(){float d=length(q),w=pow(1.+d*d/88.,-1.18)*(1.-smoothstep(20.,34.,d));gl_FragColor=vec4(k*w,k.g*w*y);}'});
const fq=new THREE.Mesh(fg,fm);fq.frustumCulled=false;const fS=new THREE.Scene(),fC=new THREE.Camera();fS.add(fq);let fx=1e9,fz=1e9;
function field(x,z){if(Math.hypot(x-fx,z-fz)<24)return;const p=SZ/512;fx=Math.round(x/p)*p;fz=Math.round(z/p)*p;const by=ground(fx,fz);U.uLC.value.set(fx,fz,SZ,by);let n=0;around(fx,fz,2,i=>{const j=i*7;if(n>=FN||Math.abs(lamps[j]-fx)>SZ/2+34||Math.abs(lamps[j+2]-fz)>SZ/2+34)return;fa.setXYZW(n,lamps[j],0,lamps[j+2],lamps[j+3]-by);fb.setXYZ(n++,lamps[j+4],lamps[j+5],lamps[j+6])});
  fg.instanceCount=n;fa.needsUpdate=fb.needsUpdate=true;const t=R.getRenderTarget(),c=new THREE.Color(),al=R.getClearAlpha(),au=R.shadowMap.autoUpdate;R.getClearColor(c);R.shadowMap.autoUpdate=false;R.setClearColor(0,0);R.setRenderTarget(F);R.clear();if(n)R.render(fS,fC);R.setRenderTarget(t);R.setClearColor(c,al);R.shadowMap.autoUpdate=au}
// ---- every lit material receives the lamps
const done=new WeakSet();
function dress(root){root.traverse(q=>{for(const m of q.material?Array.isArray(q.material)?q.material:[q.material]:[]){if(done.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))continue;done.add(m);const f=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=(s,r)=>{f.call(m,s,r);Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vWL;\n'+(m.clearcoat>0?'varying vec3 vOB;\n':'')+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+(m.clearcoat>0?'vOB=position;':'')+'{vec4 q9=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq9=instanceMatrix*q9;\n#endif\nvWL=(modelMatrix*q9).xyz;}');
    if(m.clearcoat>0)s.fragmentShader='varying vec3 vOB;uniform samplerCube uLive;uniform float uLiveOn;\n'+s.fragmentShader.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
{vec3 r9=inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix);if(uLiveOn>.5){vec4 t9=textureCube(uLive,r9);clearcoatRadiance=mix(clearcoatRadiance,min(t9.rgb/max(t9.a,.001),vec3(9.)),clamp(t9.a,0.,1.));}
 material.clearcoatF0=vec3(${m.userData.flake?'.1':'.07'});clearcoatRadiance*=1.25;
 ${m.userData.flake?`float w9=length(fwidth(vOB))*260.;if(w9<1.6){vec3 i9=floor(vOB*260.),k9=fract(sin(vec3(dot(i9,vec3(12.9,78.2,37.7)),dot(i9,vec3(39.3,11.1,83.1)),dot(i9,vec3(73.1,52.2,9.1))))*43758.5);vec3 n9=normalize(normal+(k9-.5)*.55);float s9=pow(max(dot(reflect(-geometryViewDir,n9),normalize(vec3(.3,.8,.5))),0.),18.);radiance+=diffuseColor.rgb*s9*(1.-w9/1.6)*(uNL>.5?.5:2.2);}`:''}}`);
    s.fragmentShader=`varying vec3 vWL;uniform sampler2D uLF;uniform vec4 uLC,uLP[${LM}];uniform vec3 uLK[${LM}];uniform int uLN;uniform float uNL;\n`+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
if(uNL>.01){vec3 wn=inverseTransformDirection(normal,viewMatrix);vec2 q9=(vWL.xz+wn.xz*2.2-uLC.xy)/uLC.z;float e9=1.-smoothstep(.4,.49,max(abs(q9.x),abs(q9.y)));
 if(e9>0.){vec4 f9=texture2D(uLF,q9+.5);float h9=vWL.y-uLC.w-f9.a/max(f9.g,1e-4);
  reflectedLight.directDiffuse+=f9.rgb*diffuseColor.rgb*e9*uNL*(wn.y>0.?mix(.62,1.,wn.y):mix(.62,.2,-wn.y))*(1.-smoothstep(4.5,17.,h9)*.93)*smoothstep(-14.,-5.,h9)*1.45;}
 #ifdef STANDARD
 if(uLN>0){vec3 v9=normalize(cameraPosition-vWL);vec3 dw=fwidth(wn);float a9=min(1.,max(material.roughness*material.roughness,.012)+dot(dw,dw)*2.),a2=a9*a9,nv=max(dot(wn,v9),.02);vec3 s9=vec3(0.);
  for(int i=0;i<${LM};i++){if(i>=uLN)break;vec3 l=uLP[i].xyz-vWL;float d2=dot(l,l);l*=inversesqrt(d2);float nl=dot(wn,l);if(nl<=0.)continue;vec3 h=normalize(l+v9);float nh=max(dot(wn,h),0.),b=nh*nh*(a2-1.)+1.,g=.5/max(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2),.001);
   s9+=uLK[i]*(uLP[i].w/(d2+30.))*nl*a2/(3.1416*b*b)*g*(material.specularColor+(1.-material.specularColor)*pow(1.-max(dot(l,h),0.),5.));}
  #ifdef USE_CLEARCOAT
  s9*=1.6;
  #endif
  reflectedLight.directSpecular+=min(s9,vec3(6.))*uNL;}
 #endif
}`)};
  m.customProgramCacheKey=()=>key+'|gece';m.needsUpdate=true}})}
// ---- what cars, windows and wet asphalt mirror at night: a navy sky above a warm, uneven line of city light
const eS=new THREE.Scene();eS.add(new THREE.Mesh(new THREE.SphereGeometry(10,64,32),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}void main(){vec3 n=normalize(d);float h=n.y,a=atan(n.z,n.x)*3.8197;vec3 c=mix(vec3(.05,.075,.17),vec3(.012,.022,.07),smoothstep(0.,.7,h));
 float b=exp(-pow((h-.05)/.1,2.));c+=vec3(1.,.55,.22)*b*(.1+.22*h1(vec2(floor(a),1.)));vec2 g=vec2(a*3.,h*26.),i=floor(g);if(h>.0&&h<.34)c+=vec3(1.,.7,.38)*step(.8,h1(i))*step(.2,fract(g.x))*step(.25,fract(g.y))*1.5*(1.-h*2.6);
 for(int k=0;k<7;k++){float q=float(k)*.8976;vec3 l=normalize(vec3(cos(q),.42,sin(q)));c+=vec3(1.,.66,.32)*smoothstep(.988,.996,dot(n,l))*9.;}
 if(h<0.)c=mix(vec3(.055,.045,.04),vec3(.02),min(1.,-h*2.));gl_FragColor=vec4(c,1.);}`})));
const pg=new THREE.PMREMGenerator(R),NE=pg.fromScene(eS,.004).texture;pg.dispose();
let envs=null;const swapEnv=on=>{if(!envs){envs=new Set();S.traverse(q=>{for(const m of q.material?[].concat(q.material):[])if(m.envMap===day)envs.add(m)})}last9=on;for(const m of envs)m.envMap=on?NE:day9||day},dayEnv=t=>{day9=t;if(!envs){swapEnv(last9);return}if(!last9)swapEnv(false)};let day9=null,last9=false;
// ---- halo round each lamp near by, a point of light far away
const halo=(n,size)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('c',new THREE.BufferAttribute(new Float32Array(n*3),3));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{h:{value:800},n:NI},vertexShader:`attribute vec3 c;varying vec3 k;varying float f;uniform float h,n;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=max(.5,-p.z),s=${size.toFixed(2)}*h/d;gl_PointSize=clamp(s,2.4,170.);float a=smoothstep(180.,900.,d);k=c*n*mix(.34,1.15,a)*exp(-d/5200.)*step(.01,dot(c,c));f=a;p.xyz*=1.-min(.4,.7/d);gl_Position=projectionMatrix*p;}`,fragmentShader:'varying vec3 k;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=mix(exp(-d*d*9.)+.22*pow(1.-d,2.),1.-d*d*.7,f);gl_FragColor=vec4(k*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}),p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=3;p.visible=false;S.add(p);return p};
const hl=halo(N,3.1);{const p=hl.geometry.attributes.position,c=hl.geometry.attributes.c;for(let i=0;i<N;i++){const j=i*7;p.setXYZ(i,lamps[j],lamps[j+1]-.08,lamps[j+2]);c.setXYZ(i,lamps[j+4],lamps[j+5],lamps[j+6])}}
const HC=140,hc=halo(HC,1.15);
// ---- car light on the road and the shadows that street lamps throw under cars
const tx=f=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),d=q.createImageData(64,64);for(let i=0;i<4096;i++){const x=(i%64-31.5)/32,y=((i>>6)-31.5)/32;d.data.set([255,255,255,255*f(x,y)],i*4)}q.putImageData(d,0,0);return new THREE.CanvasTexture(c)},ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const QN=48,flat=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),quad=(t,col,op,bl)=>{const m=new THREE.InstancedMesh(flat,new THREE.MeshBasicMaterial({map:t,color:col,transparent:true,opacity:op,blending:bl,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-50}),QN);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(QN*3).fill(1),3);m.count=0;m.frustumCulled=false;m.renderOrder=2;S.add(m);return m};
const tail=quad(tx((x,y)=>Math.pow(Math.max(0,1-Math.hypot(x,y)),1.7)),0xff1408,.26,THREE.AdditiveBlending),shd=[.55,.3].map(k=>quad(tx((x,y)=>(1-ss(.45,1,Math.abs(x)))*(1-ss(.5,1,Math.abs(y)))),0,k,THREE.NormalBlending));
const X=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),v=new V3(),s1=new V3(),fw=new V3(),cl=new THREE.Color();
let lmax=10,on=false,near=[];
const put=(m,x,y,z,p,a,sx,sz)=>{if(m.count<QN)m.setMatrixAt(m.count++,X.compose(v.set(x,y,z),Q.setFromEuler(E.set(p,a,0)),s1.set(sx,1,sz)))};
function step(robot){
  const active=NI.value>.01;hl.visible=hc.visible=active;tail.count=shd[0].count=shd[1].count=0;if(!active)return;
  const c=cam.position;hl.material.uniforms.h.value=hc.material.uniforms.h.value=innerHeight*R.getPixelRatio()/(2*Math.tan(cam.fov*Math.PI/360));
  if(c.y-ground(c.x,c.z)<900){cam.getWorldDirection(fw);const l=Math.hypot(fw.x,fw.z)||1;field(c.x+fw.x/l*120,c.z+fw.z/l*120)}
  // the lamps that glint on wet asphalt and paint: near the camera, those ahead first; they fade in and out
  const L=[];if(lmax)around(c.x,c.z,2,i=>{const j=i*7,dx=lamps[j]-c.x,dz=lamps[j+2]-c.z,d=Math.hypot(dx,dz),q=d-(dx*fw.x+dz*fw.z)*.62;if(q<120&&d<300)L.push([q,i])});L.sort((a,b)=>a[0]-b[0]);const nl=Math.min(lmax,L.length),far=L.length>lmax?L[lmax][0]:120;let n=0;
  for(let i=0;i<nl;i++){const j=L[i][1]*7,k=1-ss(.72,1,(L[i][0]+20)/(far+20));U.uLP.value[n].set(lamps[j],lamps[j+1],lamps[j+2],k*170);U.uLK.value[n++].set(lamps[j+4],lamps[j+5],lamps[j+6])}
  // cars
  const P=hc.geometry.attributes.position,C=hc.geometry.attributes.c;let h=0;const dot=(x,y,z,r,g,b)=>{if(h<HC){P.setXYZ(h,x,y,z);C.setXYZ(h++,r,g,b)}};
  const s=car.s,me={x:s.x,y:s.y,z:s.z,a:s.a+Math.PI,pt:-s.pitch,br:s.brk>.05||s.hb>0?1:0,L:2.1,me:1};near=[...(robot||!car.car.visible?[]:[me]),...life.cars.filter(q=>(q.x-c.x)**2+(q.z-c.z)**2<4e5)];
  near.sort((a,b)=>(a.x-c.x)**2+(a.z-c.z)**2-(b.x-c.x)**2-(b.z-c.z)**2);
  for(const q of near){const sx=Math.sin(q.a),sz=Math.cos(q.a),d2=(q.x-c.x)**2+(q.z-c.z)**2,fr=((c.x-q.x)*sx+(c.z-q.z)*sz)/Math.sqrt(d2+.1);
    if(q.me&&s.air&&s.y-ground(s.x,s.z)>2)continue;
    if(!q.me)for(const k of[-.62,.62]){const f=Math.max(0,fr);if(f>.05)dot(q.x+sx*(q.L+.05)+sz*k,q.y+.68,q.z+sz*(q.L+.05)-sx*k,1.5*f,1.38*f,1.12*f);const b=Math.max(0,-fr)*(q.br?1:.42);if(b>.03)dot(q.x-sx*(q.L+.05)+sz*k,q.y+.75,q.z-sz*(q.L+.05)-sx*k,1.7*b,.07*b,.03*b)}
    if(d2<2e4){tail.setColorAt(Math.min(tail.count,QN-1),cl.setScalar(q.br?1:.36));put(tail,q.x-sx*(q.L+1.1),q.y+.09,q.z-sz*(q.L+1.1),q.pt||0,q.a,1.7,2.2);
      // the two strongest lamps each throw a soft shadow away from themselves
      let a=null,b=null;around(q.x,q.z,1,i=>{const j=i*7,d=Math.hypot(lamps[j]-q.x,lamps[j+2]-q.z);if(d<34)if(!a||d<a[0]){b=a;a=[d,j]}else if(!b||d<b[0])b=[d,j]});[a,b].forEach((t,i)=>{if(!t)return;const j=t[1],d=Math.max(.01,t[0]),hh=lamps[j+1]-q.y,r=Math.min(2.4,d/hh*1.25),ux=(q.x-lamps[j])/d,uz=(q.z-lamps[j+2])/d,al=Math.abs(ux*sx+uz*sz),cr=Math.abs(ux*sz-uz*sx),k=1-ss(16,34,d);if(k>.02)put(shd[i],q.x+ux*r*.5,q.y+.07,q.z+uz*r*.5,q.pt||0,q.a,(1.05+r*.5*cr)*Math.sqrt(k),(q.L+.2+r*.5*al)*Math.sqrt(k))})}
    if(!q.me&&n<LM&&lmax&&d2<14400){const f=fr>0,k=Math.abs(fr);U.uLP.value[n].set(q.x+sx*q.L*(f?1:-1),q.y+.7,q.z+sz*q.L*(f?1:-1),f?42*k:(q.br?30:13)*k);U.uLK.value[n++].set(1,f?.9:.05,f?.72:.02)}}
  U.uLN.value=n;P.array.fill(0,h*3);C.array.fill(0,h*3);P.needsUpdate=C.needsUpdate=true;hc.geometry.setDrawRange(0,h);
  for(const m of[tail,...shd]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
// the old flat pools stay only beyond the reach of the light field
for(const m of poolMats)m.onBeforeCompile=s=>{s.uniforms.uLC=U.uLC;s.vertexShader='varying vec2 vPX;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvPX=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xz;');s.fragmentShader='varying vec2 vPX;uniform vec4 uLC;\n'+s.fragmentShader.replace('#include <opaque_fragment>','{vec2 q=abs(vPX-uLC.xy)/uLC.z;diffuseColor.a*=smoothstep(.4,.49,max(q.x,q.y));}\n#include <opaque_fragment>')};
return{dayEnv,dress,swapEnv,step,quality(q){lmax=[0,6,10][q]},U,NE,field}}
