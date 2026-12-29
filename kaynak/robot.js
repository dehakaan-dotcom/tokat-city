// The 350Z that stands up: the car's own body panels fly to the bones of an original robot, which walks, runs and flies.
// Same axes as car.js: x east, y up, z south, heading a: forward = (-sin a, -cos a).
function createRobot(o){
const {THREE,S,cam,ground,inside,car,toast,waterAt,roofAt,env}=o,V3=THREE.Vector3,Qt=THREE.Quaternion;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,k)=>a+(b-a)*Math.min(1,k),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*x*(x*(x*6-15)+10)},rnd=(a,b)=>a+Math.random()*(b-a);
const X=o.bird,KT=o.kit?car.kit[o.kit]:X?car.kit.s:car.kit,TH=X&&X.theme||(X?{c1:[2.2,.8,.1],c2:[3.4,2.5,1.4],glow:[0x3a2208,0xff9a22],hot:'vec3(6.,2.4,.6)',cold:'vec3(8.,5.,1.6)',arc:[8,4,1.2],wave:'vec3(2.6,1.35,.4)',trail:[1.5,.8,.28],light:0x5aa0ff}:{c1:[.08,.75,2.2],c2:[1.7,2.6,3.4],glow:null,hot:'vec3(6.,2.4,.6)',cold:'vec3(1.4,4.2,8.)',arc:[1.6,4.5,9],wave:'vec3(.35,1.5,3.2)',trail:[.25,.95,2.2],light:0x5aa0ff}),TRL=X&&(X.trail||{bone:'w3',p:[2.1,0,.9]}),SOFT=X&&X.soft||1,{body,wheels,group}=KT,mats=KT.mats,{paint,glass,black,chrome,lampW,lampR,lampB,lampRev}=mats;

// ---- materials: a band of energy runs outward from the core over every surface while the car changes
const U=createRobot.U||(createRobot.U={uC:{value:new V3()},uW:{value:0},uA:{value:0},u1:{value:new V3()},u2:{value:new V3()},uDk:o.NI});
const patch=m=>{if(m.userData.en)return;m.userData.en=1;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;uniform vec3 uC;uniform vec3 u1,u2;uniform float uW,uA,uDk;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(uA>.001){float d=distance(vB,uC)-uW,b=exp(-d*d*16.)+.14*exp(-abs(d+.4)*5.);vec2 g=abs(fract(vec2(vB.x+vB.z,vB.y)*5.)-.5);b*=.45+1.6*smoothstep(.44,.49,max(g.x,g.y));totalEmissiveRadiance+=mix(u1,u2,b)*b*uA*(1.-.62*uDk);}')};m.customProgramCacheKey=()=>'enerji'};
const dark=new THREE.MeshStandardMaterial({color:0x33383f,metalness:.75,roughness:.42}),steel=new THREE.MeshStandardMaterial({color:0x8e969d,metalness:.9,roughness:.3}),glow=new THREE.MeshStandardMaterial({color:0x0a2a38,emissive:0x39c6ff,emissiveIntensity:4}),gold=new THREE.MeshStandardMaterial({color:0xc98a1c,metalness:.7,roughness:.35});if(TH.glow){glow.color.set(TH.glow[0]);glow.emissive.set(TH.glow[1])}const xm=X&&X.mats?X.mats(THREE,env):[];
for(const m of[dark,steel,gold]){m.envMap=env;m.envMapIntensity=1;m.flatShading=true}
for(const m of[paint,glass,black,chrome,lampW,lampR,lampB,lampRev,dark,steel,gold,...xm])patch(m);if(X)body.traverse(q=>{if(q.isMesh&&q.material.isMeshStandardMaterial)patch(q.material)});

// ---- skeleton
const root=new THREE.Group(),tilt=new THREE.Group(),bn={};root.add(tilt);const L1=1.1,L2=1.15,HIP=X?X.HIP:2.38;
const bone=(n,p,x,y,z)=>{const b=new THREE.Group();b.position.set(x,y,z);(p?bn[p]:tilt).add(b);return bn[n]=b};
if(X)X.skeleton(bone,{THREE,bn});else{bone('pel',0,0,0,0);bone('spi','pel',0,.3,0);bone('che','spi',0,.72,0);bone('head','che',0,.72,-.06);
for(const[n,k]of[['L',-1],['R',1]]){bone('up'+n,'che',k*.98,.3,.02);bone('fo'+n,'up'+n,k*.04,-.88,0);bone('ha'+n,'fo'+n,0,-.92,0);bone('wi'+n,'che',k*.42,.3,.52);bone('th'+n,'pel',k*.42,0,0);bone('sh'+n,'th'+n,0,-L1,0);bone('ft'+n,'sh'+n,0,-L2,0)}}

// ---- pieces: every piece knows its place on the car and its place on a bone
const W=new THREE.Group();W.visible=false;S.add(W);const parts=[];
const cen=g=>{g.computeBoundingBox();const c=g.boundingBox.getCenter(new V3());g.translate(-c.x,-c.y,-c.z);return c};
const add=(mesh,b,cp,cq,cs,rp,rq,rs,t0,tw,amp,spin)=>{mesh.matrixAutoUpdate=false;mesh.traverse(m=>{m.castShadow=true;m.frustumCulled=false});W.add(mesh);const P={mesh,b:bn[b],cp,cq,cs,rp,rq,rs,t0,tw,amp,spin:spin||0,ax:new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),out:new V3(cp.x*1.1,cp.y-.55,cp.z*.35).normalize(),pos:new V3(),e:0};parts.push(P);return P};
const basis=(y,z)=>{const Y=new V3(...y),Z=new V3(...z);return new Qt().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Y.clone().cross(Z),Y,Z))},qe=(x,y,z)=>new Qt().setFromEuler(new THREE.Euler(x,y,z)),ID=new Qt();

{ // cut the body into panels along its real shut lines
  const pan={},put=(n,mt,a,uv)=>{const p=pan[n]||(pan[n]=new Map()),l=p.get(mt)||p.set(mt,{p:[],n:[],u:[]}).get(mt);for(const v of a){l.p.push(v[0],v[1],v[2]);l.n.push(v[3],v[4],v[5]);l.u.push(v[6],v[7])}};
  const which=X?X.which:(x,y,z)=>{const k=x<0?'L':'R',X=Math.abs(x);if(z<-1.74)return'nose'+k;if(z<-.52&&(z<-.84||y<.9))return(X<.64&&y>.6?'hood':'fend')+k;if(z<-.52||y>.93||z>-.6&&X<.6&&y>.8)return(z<.12?'wind':'hatc')+k;if(z<.8)return'door'+k;return(z>1.88?'tail':X<.5&&y>.7?'hatc':'quar')+k};
  // straight cuts: every triangle is split along the planes that bound the panels
  const PL=X?X.planes:[[2,-1.74],[2,-.84],[2,-.6],[2,-.52],[2,.12],[2,.8],[2,1.88],[0,0],[0,.5],[0,-.5],[0,.6],[0,-.6],[0,.64],[0,-.64],[1,.6],[1,.7],[1,.8],[1,.9],[1,.93]];
  const cutTri=(T,i,f)=>{for(;i<PL.length;i++){const[ax,v]=PL[i],d=T.map(p=>p[ax]-v),pos=d.some(x=>x>1e-5),neg=d.some(x=>x<-1e-5);if(!pos||!neg)continue;const A=[],B=[];for(let j=0;j<3;j++){const p=T[j],r=T[(j+1)%3],a=d[j],b=d[(j+1)%3];if(a>=0)A.push(p);if(a<=0)B.push(p);if(a>0&&b<0||a<0&&b>0){const t=a/(a-b),m=p.map((x,c)=>x+(r[c]-x)*t);A.push(m);B.push(m)}}
    for(const P of[A,B])for(let j=1;j<P.length-1;j++)cutTri([P[0],P[j],P[j+1]],i+1,f);return}f(T)};
  const a=new V3(),n=new V3(),nm=new THREE.Matrix3();body.updateMatrixWorld(true);
  for(const m of body.children){if(!m.isMesh||m.userData.flame)continue;m.updateMatrix();const g=m.geometry,P=g.attributes.position,N=g.attributes.normal,T=g.attributes.uv,I=g.index,cnt=I?I.count:P.count;nm.getNormalMatrix(m.matrix);
    g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(m.matrix),sz=bb.getSize(new V3()),c=bb.getCenter(new V3());let whole=null;if(m.material.side===THREE.BackSide)whole='core';else if(sz.length()<.75)whole=which(c.x,c.y,c.z);if(Math.abs(c.x)<.05&&g.type==='BoxGeometry'&&sz.x>.3)whole='core';if(Math.abs(c.x)<.05&&whole&&whole!=='core'&&sz.x>.2)whole='core';
    for(let t=0;t<cnt;t+=3){const v=[0,1,2].map(j=>{const i=I?I.getX(t+j):t+j;a.fromBufferAttribute(P,i).applyMatrix4(m.matrix);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();return[a.x,a.y,a.z,n.x,n.y,n.z,T?T.getX(i):0,T?T.getY(i):0]});
      if(whole)put(whole,m.material,v);else cutTri(v,0,v=>put(which((v[0][0]+v[1][0]+v[2][0])/3,(v[0][1]+v[1][1]+v[2][1])/3,(v[0][2]+v[1][2]+v[2][2])/3),m.material,v))}}
  const F=[0,0,-1],B=[0,0,1],Up=[0,1,0],Dn=[0,-1,0],home=X?X.home({basis,qe}):{ // bone, place, turn, size, start, duration, how far it swings out
    hood:k=>['che',[k*.4,.14,-.55],basis(F,Up).premultiply(qe(-.12,-k*.2,0)),.92,.2,.5,.55],
    nose:k=>['che',[k*.4,-.42,-.5],qe(.12,-k*.12,0),.8,.14,.5,.5],
    fend:k=>['up'+(k<0?'L':'R'),[k*.3,-.02,0],basis(F,Up).premultiply(qe(0,0,k*.28)),.84,.24,.52,1],
    door:k=>['wi'+(k<0?'L':'R'),[k*.72,.34,.12],basis(Up,[-k,0,0]).premultiply(qe(0,0,k*.42)),.95,.3,.55,1.3],
    wind:k=>['che',[k*.34,.12,.62],basis(B,Dn).premultiply(qe(.1,k*.1,0)),.78,.34,.48,1],
    hatc:k=>['fo'+(k<0?'L':'R'),[k*.3,-.42,0],basis([k,0,0],Dn),.6,.36,.5,1.2],
    quar:k=>['sh'+(k<0?'L':'R'),[k*.3,-.5,.04],basis(B,Dn),.84,.08,.5,.7],
    tail:k=>['ft'+(k<0?'L':'R'),[0,.02,-.52],basis(Up,F),.56,.04,.48,.6]};
  for(const nme in pan){const mp=pan[nme],g=new THREE.BufferGeometry(),A={p:[],n:[],u:[]},ms=[];for(const[mt,l]of mp){g.addGroup(A.p.length/3,l.p.length/3,ms.length);ms.push(mt);for(const q in A)for(const v of l[q])A[q].push(v)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(A.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(A.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(A.u,2));const c=cen(g),mesh=new THREE.Mesh(g,ms);
    if(nme==='core'){add(mesh,X?X.coreBone||'bod':'pel',c,ID,1,new V3(0,X?0:.1,.1),X?ID:basis(B,Dn),X&&X.coreScale||.16,.1,.4,0).gone=X&&X.gone;continue}
    const k=nme.endsWith('L')?-1:1,[b,p,q,s,t0,tw,amp]=home[nme.slice(0,4)](k);const P=add(mesh,b,c,ID,1,new V3(...p),q,s,t0+(k>0?.03:0),tw,amp);P.name=nme;P.panel=true;P.gone=X&&X.gone}
  wheels.forEach((w,i)=>{const k=w.st.position.x<0?-1:1,f=i<2,m=X?new THREE.Group():w.st.clone(),c=w.st.position.clone();const n=k<0?'L':'R';m.position.set(0,0,0);m.rotation.set(0,0,0);m.updateMatrix();if(X){const sp=new THREE.Group(),q=w.s.clone();q.visible=true;sp.add(q);m.add(sp)}const h=new THREE.Group();h.add(m);const H=X&&X.wheel(i,k,qe);
    const P=H?add(h,H[0],c,ID,1,new V3(...H[1]),H[2],H[3],H[4],H[5],H[6],1):f?add(h,'che',c,ID,1,new V3(k*.5,.02,.86),basis(Up,[-k,0,0]),.86,.22,.54,1.3,1):add(h,'sh'+n,c,ID,1,new V3(k*.42,-.74,.1),ID,.86,.06,.48,.9,1);P.wheel=i;P.fan=f?m.children[0]:null});
}
{ // the frame that was folded inside: tapered, chamfered blocks, joints, pistons
  const M=[dark,steel,paint,glow,black,...(X&&X.kind==='jet'?[]:[gold]),...xm];
  const ob=(w,h,d,c,tx=1,tz=1)=>{const x=w/2,z=d/2,r=[[x-c,-z],[x,-z+c],[x,z-c],[x-c,z],[-x+c,z],[-x,z-c],[-x,-z+c],[-x+c,-z]],P=[],q=(i,y,s=1)=>[r[i][0]*(y>0?tx:1)*s,y*h/2,r[i][1]*(y>0?tz:1)*s],e=1-Math.min(.3,c/Math.min(w,d)*1.2),k=c/h*1.2,Y=1-Math.min(.5,k*2);
    for(let i=0;i<8;i++){const j=(i+1)%8,Q=(a,b,c,d)=>P.push(...a,...c,...b,...b,...c,...d);Q(q(i,-Y),q(j,-Y),q(i,Y),q(j,Y));Q(q(i,Y),q(j,Y),q(i,1,e),q(j,1,e));Q(q(i,-1,e),q(j,-1,e),q(i,-Y),q(j,-Y));P.push(0,h/2,0,...q(j,1,e),...q(i,1,e),0,-h/2,0,...q(i,-1,e),...q(j,-1,e))}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g};
  const cy=(r,l,ax='x',n=18,r2=r)=>{const g=new THREE.CylinderGeometry(r2,r,l,n).toNonIndexed();if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);return g};
  // t: list of [geometry, material number, x,y,z, rx,ry,rz]
  const piece=(b,t,cp,t0,tw=.5,amp=.25)=>{t.sort((a,b)=>a[1]-b[1]);const g=new THREE.BufferGeometry(),P=[],N=[],UU=[],ms=[];let lm=-1,st=0;const m4=new THREE.Matrix4();
    for(const[q,mi,x=0,y=0,z=0,rx=0,ry=0,rz=0]of t){if(mi!==lm){if(lm>=0)g.addGroup(st,P.length/3-st,ms.length-1);st=P.length/3;ms.push(M[mi]);lm=mi}q.applyMatrix4(m4.makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z));for(const v of q.attributes.position.array)P.push(v);for(const v of q.attributes.normal.array)N.push(v);if(q.userData.uv)for(const v of q.attributes.uv.array)UU.push(v);else for(let i=0;i<q.attributes.position.count*2;i++)UU.push(0)}
    g.addGroup(st,P.length/3-st,ms.length-1);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UU,2));const c=cen(g);return add(new THREE.Mesh(g,ms),b,new V3(...cp),qe(rnd(-1,1),rnd(-1,1),0),.22,c,ID,1,t0,tw,amp)};
  if(X)o.fe=X.frame({piece,ob,cy,THREE});else{piece('pel',[[ob(.72,.4,.5,.08,1.1,1),0],[ob(.3,.52,.16,.05,1.3,1),2,0,-.12,-.28,.12],[cy(.19,1.06),1,0,0,0],[ob(.2,.42,.44,.05),2,.5,.02,.02,0,0,.2],[ob(.2,.42,.44,.05),2,-.5,.02,.02,0,0,-.2],[ob(.12,.05,.03,.01),3,0,.02,-.37]],[0,.5,.6],.02);
  piece('spi',[[ob(.5,.2,.4,.06),0,0,.02],[ob(.56,.2,.44,.06),1,0,.22],[ob(.62,.2,.46,.06),0,0,.42],[cy(.045,.62,'y'),1,.26,.24,-.2,-.12],[cy(.045,.62,'y'),1,-.26,.24,-.2,-.12],[cy(.06,.4,'y'),4,.3,.2,.16],[cy(.06,.4,'y'),4,-.3,.2,.16]],[0,.5,.35],.06);
  piece('che',[[ob(1.2,.86,.62,.12,1.12,.92),0,0,.02,.02],[ob(.9,.18,.5,.06),2,0,.5,.02],[ob(.62,.72,.34,.08),0,0,.08,.46],[cy(.17,.16,'z',28),1,0,.12,-.63],[cy(.125,.19,'z',28),3,0,.12,-.64],[ob(.34,.3,.3,.07),1,.72,.3,.02],[ob(.34,.3,.3,.07),1,-.72,.3,.02],[cy(.05,.7,'y'),1,.5,-.18,.32,.2],[cy(.05,.7,'y'),1,-.5,-.18,.32,.2]],[0,.5,-.2],.1);
  piece('head',[[cy(.13,.24,'y'),1,0,-.02,.02],[ob(.4,.46,.46,.08,.86,.86),0,0,.3],[ob(.45,.2,.52,.07,.72,.8),2,0,.5,.01],[ob(.1,.34,.46,.03,.7,.7),2,0,.56,.02,-.1],[ob(.09,.34,.36,.03),2,.225,.24,.0,.05,0,.06],[ob(.09,.34,.36,.03),2,-.225,.24,.0,.05,0,-.06],[ob(.13,.05,.05,.012),3,.095,.345,-.225,0,.1,.2],[ob(.13,.05,.05,.012),3,-.095,.345,-.225,0,-.1,-.2],[ob(.17,.17,.12,.04,1.25,1),1,0,.13,-.2],[ob(.05,.42,.12,.02,.4,.5),2,.29,.52,.08,-.35,0,-.12],[ob(.05,.42,.12,.02,.4,.5),2,-.29,.52,.08,-.35,0,.12]],[0,.7,0],.42,.42,.3);
  for(const[n,k]of[['L',-1],['R',1]]){
    piece('up'+n,[[cy(.23,.44,'x',20),1,k*.02,0,0],[ob(.34,.68,.36,.08,1.15,1.1),0,k*.04,-.44],[ob(.3,.3,.07,.03),2,k*.04,-.5,-.2],[cy(.045,.5,'y'),1,k*.04,-.45,.22]],[k*.5,.55,-1],.16);
    piece('fo'+n,[[cy(.17,.42,'x',18),1],[ob(.4,.72,.42,.09,.82,.85),0,0,-.46],[ob(.1,.5,.05,.02),3,0,-.46,-.215],[ob(.3,.22,.1,.03),2,0,-.72,-.2],[ob(.3,.16,.1,.03),2,0,-.2,-.2,.2],[cy(.045,.5,'y'),1,-k*.17,-.36,.2]],[k*.45,.5,-.4],.22);
    const f=[[ob(.3,.24,.16,.04),0,0,-.13,0]];for(let i=0;i<4;i++){const x=(i-1.5)*.078;f.push([ob(.064,.17,.075,.015),1,x,-.32,-.03,.35],[ob(.056,.15,.066,.014),0,x,-.45,-.11,.85])}f.push([ob(.07,.18,.08,.015),1,-k*.2,-.2,-.04,.3,0,-k*.6]);piece('ha'+n,f,[k*.4,.45,-.1],.3,.45);
    piece('th'+n,[[ob(.42,.86,.46,.09,1.12,1.1),0,0,-.54],[ob(.36,.66,.12,.04,1.1,1),2,0,-.52,-.27],[ob(.08,.6,.3,.03),1,k*.25,-.52],[cy(.05,.7,'y'),1,0,-.55,.26],[ob(.2,.04,.03,.01),3,0,-.3,-.335]],[k*.4,.5,.9],.04);
    piece('sh'+n,[[cy(.2,.46,'x',20),1],[ob(.36,.32,.14,.05),2,0,.02,-.24,-.1],[ob(.46,.94,.5,.1,.86,.86),0,0,-.58],[ob(.34,.76,.12,.04,1.1,1),2,0,-.6,-.28],[ob(.05,.5,.04,.012),3,0,-.6,-.345],[cy(.06,.6,'y'),1,-k*.18,-.5,.27]],[k*.45,.45,1.2],.08);
    piece('ft'+n,[[cy(.13,.44,'x',16),1],[ob(.46,.2,.62,.06,.8,.8),0,0,-.04,-.1],[ob(.36,.2,.3,.05),1,0,-.03,.3],[ob(.5,.06,1.05,.02),4,0,-.12,-.18]],[k*.45,.35,1.6],.02,.42);
  }}
}
const panels=parts.filter(p=>p.panel);

// ---- jets, wing-tip trails
const jets=[],jet=(b,x,y,z,rx,size)=>{const f=car.kit.flame(size);f.position.set(x,y,z);f.rotation.x=rx;bn[b].add(f);jets.push(f);return f};S.add(root);root.visible=false;
const jF=X?[]:[jet('ftL',0,-.12,.02,Math.PI/2,2.2),jet('ftR',0,-.12,.02,Math.PI/2,2.2)],jB=X&&(X.kind==='fairy'||X.kind==='jet')?[]:X?[-1,1].map(k=>jet('bod',k*.52,-.2,.92,0,2.5)):[jet('che',-.5,.02,.98,Math.PI/2-.95,2.9),jet('che',.5,.02,.98,Math.PI/2-.95,2.9)];
const TN=46,trails=[-1,1].map(k=>{const g=new THREE.BufferGeometry(),p=new Float32Array(TN*6),c=new Float32Array(TN*6),I=[];for(let i=0;i<TN-1;i++)I.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;m.visible=false;S.add(m);return{m,p,c,k,h:[]}});
function trail(t,pt,al){t.h.unshift([pt.x,pt.y,pt.z,al]);if(t.h.length>TN)t.h.pop();let any=false;for(let i=0;i<TN;i++){const q=t.h[Math.min(i,t.h.length-1)],f=q[3]*Math.pow(1-i/TN,1.6),w=.05+i*.004;if(f>.01)any=true;t.p.set([q[0],q[1]+w,q[2],q[0],q[1]-w,q[2]],i*6);for(const o of[0,3]){t.c[i*6+o]=TH.trail[0]*f;t.c[i*6+o+1]=TH.trail[1]*f;t.c[i*6+o+2]=TH.trail[2]*f}}t.m.visible=any;t.m.geometry.attributes.position.needsUpdate=t.m.geometry.attributes.color.needsUpdate=true}

// ---- sparks, lightning, shock waves
const PN=620,pP=new Float32Array(PN*3),pQ=new Float32Array(PN*2),pD=Array.from({length:PN},()=>({t:9,l:1,x:0,y:0,z:0,g:1})),pG=new THREE.BufferGeometry();pG.setAttribute('position',new THREE.BufferAttribute(pP,3));pG.setAttribute('q',new THREE.BufferAttribute(pQ,2));let pN=0,live=0;
const pM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{h:{value:800}},vertexShader:'attribute vec2 q;varying vec2 a;uniform float h;void main(){vec4 p=modelViewMatrix*vec4(position,1.);a=q;gl_PointSize=q.x<=0.?0.:clamp(.075*h/max(.5,-p.z),1.5,26.);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-d),2.)*a.x;vec3 c=mix('+TH.hot+','+TH.cold+',a.y);gl_FragColor=vec4(c*k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
const pts=new THREE.Points(pG,pM);pts.frustumCulled=false;pts.visible=false;pts.renderOrder=4;S.add(pts);
function spark(p,n,v,cold,bx=0,by=0,bz=0){for(let i=0;i<n;i++){const j=pN++%PN,d=pD[j];d.t=0;d.l=rnd(.35,1);d.x=bx+rnd(-v,v);d.y=by+rnd(-.3*v,v);d.z=bz+rnd(-v,v);d.g=cold?.25:1;pP.set([p.x,p.y,p.z],j*3);pQ[j*2+1]=cold?1:0}live=1.2}
const AN=7,AS=9,aP=new Float32Array(AN*AS*6),aG=new THREE.BufferGeometry();aG.setAttribute('position',new THREE.BufferAttribute(aP,3));const arcs=new THREE.LineSegments(aG,new THREE.LineBasicMaterial({color:new THREE.Color(...TH.arc),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));arcs.frustumCulled=false;arcs.visible=false;S.add(arcs);
let arcT=0;function lightning(dt,k){arcs.visible=k>.02;if(!arcs.visible)return;arcT-=dt;if(arcT>0)return;arcT=.045;const a=new V3(),b=new V3(),c=new V3(),d=new V3();for(let i=0;i<AN;i++){const A=parts[Math.random()*parts.length|0],B=parts[Math.random()*parts.length|0],on=Math.random()<k&&A.pos.distanceTo(B.pos)<3;a.copy(A.pos);b.copy(B.pos);c.copy(a);for(let j=0;j<AS;j++){d.lerpVectors(a,b,(j+1)/AS);if(j<AS-1){d.x+=rnd(-.14,.14);d.y+=rnd(-.14,.14);d.z+=rnd(-.14,.14)}const q=(i*AS+j)*6;on?aP.set([c.x,c.y,c.z,d.x,d.y,d.z],q):aP.fill(0,q,q+6);c.copy(d)}}aG.attributes.position.needsUpdate=true}
const wave=[0,1,2].map(()=>{const mk=(f,s)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{k:{value:1},s:{value:1}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv*2.-1.;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform float k,s;void main(){'+f+'gl_FragColor=vec4('+TH.wave+'*a*s,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const r=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),mk('float d=length(u);float a=smoothstep(.72,.97,d)*(1.-smoothstep(.97,1.,d))*pow(1.-k,1.6)*1.4;')),b=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),mk('float a=pow(1.-abs(dot(n,v)),3.5)*pow(1.-k,2.);'));for(const m of[r,b]){m.visible=false;m.frustumCulled=false;m.renderOrder=5;S.add(m)}return{r,b,t:9,T:1,R:1}});let wN=0;
function shock(x,y,z,R,T,s=1,ball=true,rx=0,ry=0){const w=wave[wN++%3];w.t=0;w.T=T;w.R=R;w.r.position.set(x,y,z);w.r.rotation.set(rx,ry,0,'YXZ');w.b.position.set(x,y,z);w.r.material.uniforms.s.value=w.b.material.uniforms.s.value=s;w.ball=ball}
function fx(dt){for(const w of wave){w.t+=dt;const k=Math.min(1,w.t/w.T),v=k<1;w.r.visible=v;w.b.visible=v&&w.ball;if(!v)continue;const R=w.R*(1-Math.pow(1-k,3))+.01;w.r.scale.setScalar(R);w.b.scale.setScalar(R*.62);w.r.material.uniforms.k.value=w.b.material.uniforms.k.value=k}
  live-=dt;pts.visible=live>0;if(live>0){pM.uniforms.h.value=innerHeight*o.R.getPixelRatio()/(2*Math.tan(cam.fov*Math.PI/360));for(let i=0;i<PN;i++){const d=pD[i];if(d.t>d.l){pQ[i*2]=0;continue}d.t+=dt;d.y-=11*d.g*dt;const q=Math.exp(-dt*1.4);d.x*=q;d.z*=q;pP[i*3]+=d.x*dt;pP[i*3+1]+=d.y*dt;pP[i*3+2]+=d.z*dt;pQ[i*2]=Math.max(0,1-d.t/d.l)}pG.attributes.position.needsUpdate=pG.attributes.q.needsUpdate=true}}

// ---- sound, all synthesised
let jn=null;
const snd=(f)=>{const au=car.kit.audio();if(au)try{f(au.A,au.m,au.A.currentTime,au)}catch(e){}};
const noise=(A,m,t,l,f,Q,v,type='bandpass',f1)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=car.kit.audio().nb;b.type=type;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+l);b.Q.value=Q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(b).connect(g).connect(m);s.start(t,Math.random());s.stop(t+l+.02)};
const tone=(A,m,t,l,f0,f1,v,type='sine',at=.004)=>{const s=A.createOscillator(),g=A.createGain();s.type=type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+l);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+l);s.connect(g).connect(m);s.start(t);s.stop(t+l+.02);return[s,g]};
const clank=(v=1)=>XS?XS.tick(v):snd((A,m,t)=>{const f=rnd(520,1150);noise(A,m,t,.07,rnd(1800,3600),2,.7*v);for(const k of[1,2.76,5.4])tone(A,m,t,.16/k**.4,f*k,f*k*.985,.12*v/k)});
const thump=(v0=1)=>snd((A,m,t)=>{const v=v0*SOFT;tone(A,m,t,.32,95,34,1.3*v);noise(A,m,t,.2,240,.7,.9*v,'lowpass')});
const XS=X&&X.snd?X.snd({snd,tone,noise,clamp}):null;
function morphSound(T,up){if(XS)return XS.morph(T,up);snd((A,m,t)=>{ // servo sweeps chopped by a quickening ratchet, over a rising bed
  for(const[a,l,f0,f1]of[[0,.5,180,720],[.36,.55,640,240],[.8,.6,260,980],[1.3,.7,900,320]]){const s=A.createOscillator(),q=A.createOscillator(),qg=A.createGain(),b=A.createBiquadFilter(),g=A.createGain(),t0=t+a*T/2.6,L=l*T/2.6;s.type='sawtooth';s.frequency.setValueAtTime(up?f0:f1,t0);s.frequency.exponentialRampToValueAtTime(up?f1:f0,t0+L);q.type='square';q.frequency.setValueAtTime(17,t0);q.frequency.linearRampToValueAtTime(46,t0+L);qg.gain.value=.09;b.type='bandpass';b.frequency.setValueAtTime(900,t0);b.frequency.linearRampToValueAtTime(2300,t0+L);b.Q.value=2.4;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.11,t0+.05);g.gain.setValueAtTime(.11,t0+L*.8);g.gain.linearRampToValueAtTime(0,t0+L);q.connect(qg).connect(g.gain);s.connect(b).connect(g).connect(m);for(const n of[s,q]){n.start(t0);n.stop(t0+L+.02)}}
  tone(A,m,t,T,up?48:130,up?130:48,.55,'sine',.3);noise(A,m,t,T*.9,300,1.2,.16,'bandpass',up?2600:200)})}
const flapS=v=>XS?XS.flap(v):snd((A,m,t)=>{noise(A,m,t,.34,520,.8,.55*v,'lowpass',130);tone(A,m,t,.22,70,40,.35*v)});
const scream=(v=1)=>{if(XS)return XS.hello(v);if(X&&b.d)b.d.jaw=.9;snd((A,m,t)=>{for(const[f,g]of[[1,.2],[2.01,.1],[3.02,.045]]){const s=A.createOscillator(),l=A.createOscillator(),lg=A.createGain(),q=A.createGain();s.type=f>1?'sine':'sawtooth';s.frequency.setValueAtTime(1500*f,t);s.frequency.exponentialRampToValueAtTime(2750*f,t+.09);s.frequency.exponentialRampToValueAtTime(1650*f,t+.95);l.frequency.value=38;lg.gain.value=90*f;l.connect(lg).connect(s.frequency);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(g*v,t+.05);q.gain.setValueAtTime(g*v,t+.5);q.gain.exponentialRampToValueAtTime(.0001,t+1);s.connect(q).connect(m);for(const n of[s,l]){n.start(t);n.stop(t+1.02)}}noise(A,m,t,.9,2600,3,.22*v,'bandpass',1700)})};
function jetSound(v,sp){snd((A,m,t,au)=>{if(!jn){const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=au.nb;s.loop=true;b.type='lowpass';b.Q.value=.8;g.gain.value=0;s.connect(b).connect(g).connect(m);s.start();jn=[b,g]}jn[1].gain.setTargetAtTime(v*.55*SOFT,t,.07);jn[0].frequency.setTargetAtTime(380+v*900+sp*14,t,.1)})}

// ---- state
const b={x:0,y:0,z:0,a:0,vx:0,vy:0,vz:0,fly:false,air:false,fk:0,ph:0,w:0,tn:0,lean:0,pit:0,cr:0,sup:0,run:0,boost:0,hold:0,t:0,alt:0};
let st='car',k=0,T=2.7,safe=null,q0=0,warm=2,shake=0,done=new Set(),aim=null,pit0=0,rol0=0,trY=0,armed=false,wasH=0,sonic=false;
const TO=X&&X.TO||2.7,BACK=X&&X.BACK||2.3;
const flo=(x,z,y)=>{let f=car.floor(x,z,y);const r=roofAt(x,z,y+1.6);if(r>f)f=r;const w=waterAt(x,z);if(w-1.1>f&&w<y+6)f=w-1.1;return f};
const wallsAt=(x,z,f)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const n of car.kit.wg.get(car.kit.key(x+i*16,z+j*16))||[])f(n*7)};
function push(r){let hit=0;const G=car.segs;for(let it=0;it<2;it++)wallsAt(b.x,b.z,i=>{if(G[i+4]>b.y+4.4||G[i+5]<b.y+1.3)return;const ax=G[i],az=G[i+1],dx=G[i+2]-ax,dz=G[i+3]-az,t=clamp(((b.x-ax)*dx+(b.z-az)*dz)/(dx*dx+dz*dz||1),0,1),ex=b.x-ax-dx*t,ez=b.z-az-dz*t,d=Math.hypot(ex,ez);if(d>=r||d<1e-5)return;const nx=ex/d,nz=ez/d,v=b.vx*nx+b.vz*nz;b.x+=nx*(r-d);b.z+=nz*(r-d);if(v<0){hit=Math.max(hit,-v);b.vx-=nx*v*1.1;b.vz-=nz*v*1.1}});return hit}
function move(dt,r){const n=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vz)*dt/.55));let hit=0;for(let i=0;i<n;i++){b.x+=b.vx*dt/n;b.z+=b.vz*dt/n;hit=Math.max(hit,push(r))}
  if(inside(b.x,b.z))safe=[b.x,b.z];else if(safe){[b.x,b.z]=safe;b.vx*=-.3;b.vz*=-.3;toast('Haritanın sınırı burası')}return hit}

function toggle(){const s=car.s;
  if(st==='car'){Object.assign(b,{x:s.x,y:s.y,z:s.z,a:s.a,vx:s.vx,vz:s.vz,vy:s.air?s.vy:0,fly:false,air:s.air,fk:0,tn:0,cr:1,sup:0,boost:0,run:0,lean:0,pit:0,t:0});U.u1.value.set(...TH.c1);U.u2.value.set(...TH.c2);if(X&&X.fresh){b.d=X.fresh();b.al=0}else if(b.d)Object.assign(b.d,{op:0,sw:0,ld:0,show:0,fa:0});safe=inside(b.x,b.z)?[b.x,b.z]:null;pit0=s.pitch;rol0=s.roll;st='to';T=TO;k=0;done.clear();car.kit.hide(true);car.kit.quiet();morphSound(T,true);shock(b.x,b.y+.5,b.z,9,.8,.7);thump(.7);cut(false);return true}
  if(st==='bot'){let f=flo(b.x,b.z,b.y);aim=null;
    if(b.y-f<3){const near=car.wallNear(b.x,b.z,f,2.4),l=car.lane(b.x,b.z,b.a);const d=Math.hypot(l[0]-b.x,l[1]-b.z);if((near||!car.kit.on())&&d<22&&Math.abs(car.floor(l[0],l[1],f+1)-f)<4){aim={x:l[0],z:l[1],a:b.a+Math.atan2(Math.sin(l[2]-b.a),Math.cos(l[2]-b.a)),x0:b.x,z0:b.z,a0:b.a};b.vx=b.vz=0}}
    if(X&&X.live){const v=Math.hypot(b.vx,b.vz),q=v>55?55/v:1;b.vx*=q;b.vz*=q;b.vy=clamp(b.vy,-20,12);cam.up.set(0,1,0)}st='back';T=BACK;k=1;done.clear();b.fly=false;morphSound(T,false);shock(b.x,b.y+2,b.z,8,.7,.6);cut(false);return true}
  return false}

// ---- pose of the skeleton
const e3=new THREE.Euler(),setR=(n,x,y=0,z=0)=>bn[n].rotation.set(x,y,z);
function leg(n,f,y,fp,H,fl){const dn=H-y-.16,d=clamp(Math.hypot(f,dn),.6,L1+L2-.012),a=Math.atan2(f,dn),A=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),K=Math.PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));const s=n==='L'?-1:1,tx=mix(a+A,s>0?-.05:.28,fl),kx=mix(-K,s>0?-.35:-.75,fl);bn['th'+n].rotation.set(tx,0,s*.05);bn['sh'+n].rotation.set(kx,0,0);bn['ft'+n].rotation.set(mix(-(tx+kx)+fp,-.75,fl),0,-s*.05)}
function pose(dt){if(X)return X.pose({b,bn,root,tilt,dt,st,k,mix,clamp,sm,ss,thump,flap:flapS,puff:v=>car.puff(b.x+rnd(-1,1),b.y+.15,b.z+rnd(-1,1),v),shake:v=>{shake=Math.max(shake,v)},Fe:o.fe,V3,spark,dark:U.uDk.value});b.t+=dt;const v=b.w,av=Math.abs(v),r=clamp(av/19,0,1),mv=clamp(av/1.6+Math.abs(b.tn)*.5,0,1)*(1-b.fk),D=mix(.62,.38,r),St=clamp(.45+av*.15,.5,2.5),ph0=b.ph;
  b.ph+=Math.max(av*D/St,Math.abs(b.tn)*.7*(1-b.fk))*Math.sign(v||1)*dt*(b.air?.3:1);
  const f=[0,.5].map(o2=>{const p=((b.ph+o2)%1+1)%1,S2=St*clamp(av/1.5,0,1);if(p<D)return[S2*(.5-p/D),0,0];const u=(p-D)/(1-D);return[S2*(-.5+u*u*(3-2*u)),Math.sin(Math.PI*u)*(.22+r*.5)*mv,-Math.sin(Math.PI*u)*.5*r]});
  const step=i=>{const a=((ph0+i)%1+1)%1,c=((b.ph+i)%1+1)%1;return v>=0?c<a:c>a};if(!b.air&&!b.fly&&mv>.35&&(step(0)||step(.5))&&st==='bot'){thump(.25+r*.45);shake=Math.max(shake,.12+r*.5);car.puff(b.x,b.y+.15,b.z,.25+r*.3)}
  const cr=clamp(b.cr,0,1),fl=b.fk,sw=Math.sin(b.ph*Math.PI*2)*mv,br=Math.sin(b.t*1.7),af=b.air&&!b.fly?1:0,H=mix(HIP-.02-cr*.95-r*.16+Math.abs(Math.cos(b.ph*Math.PI*2))*.09*mv*(1+r)+br*.012,HIP,fl);
  const sup=b.sup*(1-fl);
  tilt.position.set(0,H,0);tilt.rotation.set(-b.pit*fl-r*.12*Math.sign(v||1)*(1-fl),0,b.lean);root.position.set(b.x,b.y+(fl>0?Math.sin(b.t*1.9)*.14*fl*(1-clamp(av/20,0,1)):0),b.z);root.rotation.y=b.a;
  leg('L',f[0][0]+cr*.55+af*.3,f[0][1]+af*.5,f[0][2],H,fl);leg('R',f[1][0]-cr*.35-af*.2,f[1][1]+af*.2,f[1][2],H,fl);
  setR('pel',0,sw*.1);setR('spi',-cr*.4-r*.14*(1-fl)+br*.01,-sw*.12);setR('che',-cr*.18+br*.014-fl*.08,-sw*.16);setR('head',cr*.42+b.pit*fl*.82+r*.18*(1-fl),b.tn*.35+(mv<.1&&fl<.1?Math.sin(b.t*.55)*.35:0));
  const fw=clamp(b.boost,0,1)*fl;
  for(const[n,s]of[['L',-1],['R',1]]){const q=s*sw,one=s>0?fw:0;setR('up'+n,mix(q*(.35+r*.65)+cr*(s>0?.95-.1*sup:-.3-sup*.7)+af*.35,mix(-.42+Math.sin(b.t*1.9+s)*.06,2.85,one),fl),0,s*mix(.17+cr*.12+sup*(s<0?.7:0)+af*.4,mix(.5-clamp(av/60,0,.32),.1,one),fl));setR('fo'+n,mix(.3+r*1.1+cr*(s>0?-.05:.3)+Math.max(0,q)*.3,mix(.3,.08,one),fl));setR('ha'+n,0,0,0);
    const sp=mix(.18+br*.02+cr*.3,-.06-clamp(av/70,0,.55),fl);bn['wi'+n].rotation.set(0,-s*mix(.55,.1+clamp(av/70,0,.5),fl),s*sp)}
  root.updateMatrixWorld(true)}

// ---- the change itself
const CF=new THREE.Matrix4(),cQ=new Qt(),cP=new V3(),rQ=new Qt(),rP=new V3(),tQ=new Qt(),tP=new V3(),tS=new V3(),mm=new THREE.Matrix4(),AX=new V3(),core=new V3();
function carFrame(e){ // the car rears up around its back axle while the robot stands up under it
  const th=ss(.03,.66,e)*(X&&X.rear[2]||1.28),RZ=X?X.rear[0]:1.38,RR=X?X.rear[1]:.33,pz=RZ*(X&&X.rear[3]?1:1-ss(.02,.6,e)),py=mix(RR,X&&X.rear[3]||1.15,ss(.05,.6,e));CF.makeRotationFromEuler(e3.set(pit0*(1-ss(0,.3,e)),b.a,rol0*(1-ss(0,.3,e)),'YXZ')).setPosition(b.x,b.y,b.z);mm.makeRotationX(th).setPosition(0,py,pz);CF.multiply(mm);mm.makeTranslation(0,-RR,-RZ);CF.multiply(mm)}
function lay(e){const full=e>=1;if(!full){carFrame(e);cQ.setFromRotationMatrix(CF)}core.set(b.x,b.y+mix(.6,X?X.core:3.4,ss(0,.8,e)),b.z);
  for(const p of parts){const l=full?1:ss(p.t0,p.t0+p.tw,e);p.e=l;if(p.gone){p.mesh.visible=l<.995;if(full)continue}
    if(l>=1){mm.compose(p.rp,p.rq,tS.setScalar(p.rs));p.mesh.matrix.multiplyMatrices(p.b.matrixWorld,mm)}
    else{cP.copy(p.cp).applyMatrix4(CF);tQ.copy(cQ).multiply(p.cq);rP.copy(p.rp).applyMatrix4(p.b.matrixWorld);p.b.getWorldQuaternion(rQ).multiply(p.rq);
      const s=Math.sin(Math.PI*l),o2=AX.copy(p.out).applyQuaternion(cQ);tP.lerpVectors(cP,rP,l).addScaledVector(o2,s*s*p.amp);tQ.slerp(rQ,l);if(p.spin){rQ.setFromAxisAngle(AX.set(1,0,0),l*Math.PI*4);tQ.multiply(rQ)}else{rQ.setFromAxisAngle(p.ax,s*.35);tQ.multiply(rQ)}
      p.mesh.matrix.compose(tP,tQ,tS.setScalar(mix(p.cs,p.rs,l)))}
    p.pos.setFromMatrixPosition(p.mesh.matrix);p.mesh.matrixWorldNeedsUpdate=true}}

function morph(dt){const slow=1-.62*Math.sin(Math.PI*clamp(k,0,1)),d=dt*slow,to=st==='to';k=clamp(k+(to?dt:-dt)/T,0,1);
  const dr=Math.exp(-d*.35);b.vx*=dr;b.vz*=dr;
  if(aim){const e=ss(0,.75,1-k);b.x=mix(aim.x0,aim.x,e);b.z=mix(aim.z0,aim.z,e);b.a=mix(aim.a0,aim.a,e)}else move(d,1);
  const f=flo(b.x,b.z,b.y);if(b.y-f>.5||b.vy>0){b.air=true;b.vy-=(b.fk>.5&&!to?9:12)*d;b.y+=b.vy*d;if(b.y<f){b.y=f;b.vy=0;b.air=false}}else{b.y=sm(b.y,f,1-Math.exp(-dt*14));b.vy=0;b.air=false}
  b.fk=sm(b.fk,0,dt*4);b.pit=sm(b.pit,0,dt*4);b.lean=sm(b.lean,0,dt*5);b.tn=0;b.boost=sm(b.boost,0,dt*5);b.w=to?mix(0,b.run=Math.hypot(b.vx,b.vz),ss(.75,1,k)):sm(b.w,0,dt*4);
  { // slope under the wheels
    const s=Math.sin(b.a),c=Math.cos(b.a),h=(p,q)=>car.floor(b.x-s*p-c*q,b.z-c*p+s*q,b.y+.4),on=!b.air;const P=on?clamp(Math.atan((h(1.25,0)-h(-1.4,0))/2.65),-.5,.5):0,R=on?clamp(Math.atan((h(0,-.77)-h(0,.77))/1.54),-.4,.4):0;pit0=sm(pit0,P,dt*8);rol0=sm(rol0,R,dt*8)}
  const lp=to?ss(.18,.5,k)*(1-ss(.62,.9,k)):ss(.1,.4,k)*(1-ss(.55,.9,k)),y0=b.y;b.y+=lp*(to?1.1:.8);b.cr=to?1-ss(.55,.86,k)+.75*ss(.84,.92,k)*(1-ss(.93,1,k)):ss(0,1,1-k);
  pose(d);lay(k);b.y=y0;
  U.uC.value.copy(core);U.uA.value=1.5*Math.sin(Math.PI*k)**.7;U.uW.value=((to?k:1-k)*2.4%1)*4.4;lightning(dt,Math.sin(Math.PI*k)*.8);light(Math.sin(Math.PI*k)*46,core);
  for(const p of parts){const lk=to?p.e>=1:p.e<=0;if(lk&&!done.has(p)){done.add(p);if(p.panel||p.wheel!==undefined){clank(.75);spark(p.pos,9,3.4,false,b.vx*.3,1,b.vz*.3)}else if(Math.random()<.5)spark(p.pos,4,2.4,true)}else if(p.e>.02&&p.e<.98&&Math.random()<dt*2.2)spark(p.pos,1,1.6,true,0,.6,0)}
  if(to&&k>=.9&&!done.has('land')){done.add('land');if(!b.air){thump(1.5);shock(b.x,b.y+.35,b.z,13,.9,1);shake=1.6*SOFT;for(let i=0;i<16;i++)car.puff(b.x+rnd(-1.6,1.6),b.y+.2,b.z+rnd(-1.6,1.6),.6)}}
  if(k>=1&&to){st='bot';U.uA.value=0;b.w=Math.hypot(b.vx,b.vz);cut(true);toast(b.air?'Boşluk: uç':X?X.hello||'Şahin uyandı. Boşluk: havalan':'Robot hazır. Boşluk: havalan');if(X&&!X.live)scream(1)}
  if(k<=0&&!to){st='car';U.uA.value=0;W.visible=false;arcs.visible=false;const sp=Math.hypot(b.vx,b.vz),y=b.y,vy=b.vy,air=b.air;car.place(b.x,b.z,b.a,y);car.kit.launch(b.vx,b.vz,air?y:null,air?vy:0);car.kit.hide(false);light(0,core);if(!air)thump(1);shock(b.x,b.y+.3,b.z,8,.6,.7);cut(true)}}
function light(v,p){car.kit.light(v,p,TH.light)}

// ---- walking and flying
function live_(dt,i){if(X&&X.live)return X.live(dt,i);const fwd=[-Math.sin(b.a),-Math.cos(b.a)],h=i.h>0,edge=h&&!wasH;wasH=h;
  b.tn=sm(b.tn,i.s,dt*(b.fly?3.2:7));b.a+=b.tn*(b.fly?mix(1.9,.95,clamp(Math.abs(b.w)/80,0,1)):2.7)*dt;
  if(!b.fly){if(edge&&!b.air){b.vy=9.5;b.air=true;b.hold=0;b.cr=.3;thump(.6);car.puff(b.x,b.y+.2,b.z,.5)}else if(b.air){b.hold=h?b.hold+dt:0;if(edge||b.hold>.24){b.fly=true;b.vy=Math.max(b.vy,8);shock(b.x,b.y+.2,b.z,10,.8,.9);snd((A,m,t)=>noise(A,m,t,.7,200,.7,1.1,'lowpass',1800))}}}
  const f=b.fly,tv=f?i.t?(i.n?(X?X.top:112):X?X.cruise:44):i.b?-14:0:i.t?(i.n?19:8.5):i.b?-4:0;b.w=sm(b.w,tv,1-Math.exp(-dt*(f?(tv?1.15:1.6):b.air?.6:5)));if(!f&&!b.air&&Math.abs(tv)<.1&&Math.abs(b.w)<.15)b.w=0;
  const gr=1-Math.exp(-dt*(f?2.6:b.air?1.5:14));b.vx=sm(b.vx,fwd[0]*b.w,gr);b.vz=sm(b.vz,fwd[1]*b.w,gr);
  b.boost=sm(b.boost,f&&i.n&&i.t?1:0,dt*3);if(X){if(b.boost>.25&&!b.scr){b.scr=true;scream(.8)}else if(b.boost<.05)b.scr=false}
  if(f){b.vy=sm(b.vy,h?(i.n?34:17):i.x?(i.n?-46:-20):0,1-Math.exp(-dt*3));if(b.y>ground(b.x,b.z)+460&&b.vy>0)b.vy=0}else b.vy-=22*dt;
  const hit=move(dt,f?1.25:.95);if(hit>6){b.w*=.35;shake=Math.max(shake,Math.min(2.5,hit*.08));thump(1);spark(new V3(b.x,b.y+3,b.z),30,6,false)}else if(hit>1&&!f)b.w=Math.min(b.w,Math.hypot(b.vx,b.vz)+1);
  const y1=b.y+b.vy*dt,g=flo(b.x,b.z,Math.max(b.y,y1)+(f?1.2:.2));
  if(f&&!i.x){b.y=y1;if(b.y<g+1.5){b.y=sm(b.y,g+1.5,dt*9);if(b.y<g)b.y=g;b.vy=Math.max(0,b.vy)}}
  else if(y1<=g){const v=-b.vy,was=b.air||b.fly;b.y=was||g-b.y>.5?g:sm(b.y,g,1-Math.exp(-dt*22));if(was&&v>4){const p=clamp(v/26,.25,1);b.cr=.45+p*.55;b.sup=p>.5?1:0;thump(.8+p);shake=(1+p*2)*SOFT;shock(b.x,g+.35,b.z,6+p*14,.7+p*.4,.6+p*.6);for(let j=0;j<8+p*18;j++)car.puff(b.x+rnd(-2,2),g+.2,b.z+rnd(-2,2),.5+p*.4);spark(new V3(b.x,g+.3,b.z),20*p|0,8,false,0,3,0);b.w*=1-p*.6}b.vy=0;b.air=false;b.fly=false}
  else if(!f&&!b.air&&b.y-g<.75){b.y=sm(b.y,g,1-Math.exp(-dt*22));b.vy=0}else{b.y=y1;if(!f)b.air=true}
  if(f)b.air=true;b.fk=sm(b.fk,b.fly?1:0,dt*(b.fly?4.5:9));b.cr=Math.max(0,b.cr-dt*(b.sup?.95:2.2));if(b.cr<=0)b.sup=0;
  const sp=Math.hypot(b.vx,b.vz,b.vy);b.pit=sm(b.pit,clamp(b.w/44,-.25,1.28)-clamp(b.vy/60,-.3,.35)*clamp(Math.abs(b.w)/20,0,1),dt*3.4);b.lean=sm(b.lean,b.tn*(b.fly?.62*clamp(Math.abs(b.w)/25,.15,1):.1*clamp(Math.abs(b.w)/12,0,1)),dt*4);
  if(sp>88&&!sonic){sonic=true;shock(b.x,b.y+2.6,b.z,22,.9,1.3,false,Math.PI/2,b.a);snd((A,m,t)=>{tone(A,m,t,.7,70,24,2);noise(A,m,t,.8,900,.6,1.6,'lowpass',90)});shake=2}else if(sp<60)sonic=false;
  pose(dt);lay(1);b.alt=b.y-ground(b.x,b.z);
  bn.head.getWorldPosition(core);const j=b.fk*(.45+.55*clamp((sp+Math.abs(b.vy))/45,0,1));light(j*26,tP.set(b.x,b.y+1.2,b.z));
  for(const p of parts)if(p.fan)p.fan.rotation.x-=dt*(2+j*46);
  if(j>.3&&b.y-g<9&&Math.random()<dt*30)car.puff(b.x+rnd(-1,1),g+.2,b.z+rnd(-1,1),.35)}

// ---- camera
let ox=0,oy=0,oT=0,cy=0,cd=9,far=0,fov=62,cf=null,off=new V3(),oQ=new Qt(),bl=1,cy2=0,fhc=1,jc=false;const F=new V3(),want=new V3();
function cut(){if(!cf){cy2=b.y;fhc=1}F.set(b.x,st==='car'?car.s.y+1:cy2+fhc,b.z);off.copy(cam.position).sub(F);oQ.copy(cam.quaternion);bl=0;if(!cf){cy=Math.atan2(cam.position.x-b.x,cam.position.z-b.z);cf=1;fov=cam.fov}}
function ray(x0,z0,x1,z1,y){let m=1;const G=car.segs,dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),seen=new Set();for(let s=0;s<=L;s+=8)wallsAt(x0+dx*s/L,z0+dz*s/L,i=>{if(seen.has(i)||G[i+6]||G[i+4]>y||G[i+5]<y)return;seen.add(i);const ax=G[i],az=G[i+1],bx=G[i+2]-ax,bz=G[i+3]-az,D=dx*bz-dz*bx;if(Math.abs(D)<1e-6)return;const t=((ax-x0)*bz-(az-z0)*bx)/D,q=((ax-x0)*dz-(az-z0)*dx)/D;if(t>0&&t<m&&q>=0&&q<=1)m=t});return m}
function blendCam(dt,base){if(bl>=1)return;bl=Math.min(1,bl+dt/.7);const e=ss(0,1,bl);want.copy(base).add(off);cam.position.lerpVectors(want,cam.position,e);tQ.copy(oQ).slerp(cam.quaternion,e);cam.quaternion.copy(tQ)}
function camera(dt){if(X&&X.camera&&st==='bot'){oT-=dt;if(oT<0){const q=Math.exp(-dt*2.2);ox*=q;oy*=q}shake*=Math.exp(-dt*5);const o2={far,ox,oy,shake,fov,fresh:!jc};jc=true;X.camera(dt,o2);fov=o2.fov;cy=b.a;cy2=b.y;cd=15;F.set(b.x,b.y+X.eye,b.z);fhc=X.eye;blendCam(dt,F);return}jc=false;const tr=st!=='bot',sp=Math.hypot(b.vx,b.vz,b.vy),pr=tr?ss(0,1,k):1;oT-=dt;if(oT<0&&(Math.abs(b.w)>1||tr)){const q=Math.exp(-dt*2.2);ox*=q;oy*=q}
  shake*=Math.exp(-dt*5);let d=b.a-cy;d=Math.atan2(Math.sin(d),Math.cos(d));cy+=d*(1-Math.exp(-dt*(b.fly?2.6:3.4)));cy2=sm(cy2,b.y,1-Math.exp(-dt*(b.fly?9:7)));if(Math.abs(cy2-b.y)>5)cy2=b.y+5*Math.sign(cy2-b.y);
  const sw=tr?Math.sin(Math.PI*k)*(st==='to'?1.15:-.95):0,a=cy+ox+sw,near=cam.aspect<1?1.35:1,D0=((far?14:9.2)+(X&&X.camR||0)*pr+b.fk*(X?X.camD||4.2:.8)+Math.min(4,sp*.03))*near*(tr?mix(.62,1,pr)+Math.sin(Math.PI*k)*.1:1),fh=mix(1,X?X.eye:b.fly?3:3.1,pr),H=(fhc=fh,mix(1.5,1.9,pr))-(tr?Math.sin(Math.PI*k)*1.1:0)+oy*7+b.fk*1.2+(far?1.6:0),bx=Math.sin(a),bz=Math.cos(a);
  const t=ray(b.x,b.z,b.x+bx*(D0+.6),b.z+bz*(D0+.6),cy2+fh+1),D=Math.max(2.6,Math.min(D0,t*(D0+.6)-.6));cd=D<cd?sm(cd,D,1-Math.exp(-dt*22)):sm(cd,D,1-Math.exp(-dt*3));
  F.set(b.x,cy2+fh,b.z);cam.position.set(b.x+bx*cd,cy2+fh+H,b.z+bz*cd);const g=flo(cam.position.x,cam.position.z,cam.position.y)+.6;if(cam.position.y<g)cam.position.y=g;
  want.set(b.x-bx*1.5,cy2+fh+.35,b.z-bz*1.5);cam.up.set(0,1,0);cam.lookAt(want);blendCam(dt,F);const j=(shake+b.boost*.35)*.09;cam.position.x+=rnd(-j,j);cam.position.y+=rnd(-j,j);cam.position.z+=rnd(-j,j);
  fov=sm(fov,(tr?58:62)+Math.min(26,sp*.24),1-Math.exp(-dt*3));cam.fov=fov;cam.near=cd<4.5||!car.nearPlane?.15:car.nearPlane();cam.far=20500}

function step(dt,inp){W.visible=true;root.visible=true;if(st==='bot')live_(dt,inp);else morph(dt);
  const s=car.s;Object.assign(s,{x:b.x,y:b.y,z:b.z,a:b.a,vx:b.vx,vz:b.vz});if(st!=='car')car.kit.carry(b.x,b.y+2.3*k,b.z,b.a);
  const J=st==='bot'?b.fk*(.5+.5*clamp(Math.hypot(b.w,b.vy)/40,0,1)):0,un=(m,v)=>{m.visible=v>.03;m.userData.set(v,b.t)};for(const m of jF)un(m,J);for(const m of jB)un(m,J*(.45+.75*b.boost+.2));if(!(X&&X.live))jetSound(J*(.6+.5*b.boost),Math.abs(b.w));
  const al=X&&X.live?st==='bot'?b.al||0:0:st==='bot'?clamp((Math.abs(b.w)-30)/50,0,1)*b.fk:0;for(const t of trails){if(al>0||t.m.visible||t.h.length){const p=(X?tP.set(t.k*TRL.p[0],TRL.p[1],TRL.p[2]):tP.set(t.k*1.5,.55,.15)).applyMatrix4(bn[(X?TRL.bone:'wi')+(t.k<0?'L':'R')].matrixWorld);trail(t,p,al);if(!al&&!t.m.visible)t.h.length=0}}
  fx(dt);if(X&&X.fx)X.fx(dt);car.smoke(dt);if(st==='car'){root.visible=false;car.kit.wheelsNow();car.camera(1e-4);blendCam(dt,F.set(car.s.x,car.s.y+1,car.s.z))}else camera(dt)}
// after the change back: finish the camera move and let the sparks die
function rest(dt){if(X&&X.fx&&X.busy)X.fx(dt);if(warm>0){warm--;W.visible=warm>0;if(warm>0){b.x=car.s.x;b.y=car.s.y;b.z=car.s.z;b.a=car.s.a;pose(0);lay(0)}}if(live>0||wave.some(w=>w.t<w.T))fx(dt);if(bl<1)blendCam(dt,F.set(car.s.x,car.s.y+1,car.s.z));else cf=null}
function quit(){if(st==='car')return;st='car';if(X&&X.fx){X.fx(0);cam.up.set(0,1,0)}U.uA.value=0;W.visible=root.visible=arcs.visible=false;for(const t of trails){t.m.visible=false;t.h.length=0}jetSound(0,0);light(0,core);car.kit.hide(false);bl=1;cf=null}
if(X&&X.init)X.init({o,b,bn,root,tilt,cam,S,THREE,flo,move,ground,inside,shock,spark,snd,noise,tone,thump,car,toast,light,lay,pose,parts,clamp,mix,sm,ss,rnd,v3:new V3(),dark:()=>U.uDk.value,get k(){return k},get st(){return st},sh(v){shake=Math.max(shake,v)},safe(){safe=[b.x,b.z]},turned(){}});
return{b,bird:!!X,trick:X&&X.trick?n=>X.trick(n):null,kind:X?X.kind||'falcon':'robot',scream,step,toggle,rest,quit,parts,get on(){return st!=='car'},get state(){return st},get k(){return k},set k(v){k=v},get blur(){return st==='bot'?b.boost*.9:0},orbit(x,y){ox-=x*.005;oy=clamp(oy+y*.003,-.45,.9);oT=2},view(){far=(far+1)%(X&&X.camera?3:2)},pose,lay,morph}
}
