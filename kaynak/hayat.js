// Life in the city: river bank furniture and light show, boats, fountains, traffic, people on foot.
// Cars: kayquer/rally-cars-low-poly-3d-models (CC0). People and walk cycles: Quaternius Universal Animation Library (CC0).
function createLife(o){
const {THREE,S,M,arr,ground,car,bot,cam,A,env}=o,K=M.kiyi,F=k=>arr(Float32Array,K[k]),TAU=Math.PI*2;
const V3=THREE.Vector3,X=new THREE.Matrix4(),Q=new THREE.Quaternion(),UP=new V3(0,1,0),one=new V3(1,1,1),E=new THREE.Euler(0,0,0,'YXZ');
const UT={value:0},UN={value:0},nightShow=[];
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,pick=l=>l[Math.random()*l.length|0];
// ---- small modelling kit: coloured pieces merged into one geometry
function build(list){const P=[],N=[],C=[],c=new THREE.Color();for(const[g0,col,x=0,y=0,z=0,rx=0,ry=0,rz=0]of list){const g=g0.index?g0.toNonIndexed():g0.clone();g.applyMatrix4(X.compose(new V3(x,y,z),Q.setFromEuler(new THREE.Euler(rx,ry,rz)),one));g.computeVertexNormals();c.set(col);const p=g.attributes.position;P.push(...p.array);N.push(...g.attributes.normal.array);for(let i=0;i<p.count;i++)C.push(c.r,c.g,c.b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),VC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,envMap:env,envMapIntensity:.4,side:THREE.DoubleSide});
function many(g,m,n,at,shadow=true){const I=new THREE.InstancedMesh(g,m,n);for(let i=0;i<n;i++)I.setMatrixAt(i,at(i));I.castShadow=shadow;I.receiveShadow=true;I.computeBoundingSphere();S.add(I);return I}
const at4=(D,s=1)=>i=>X.compose(new V3(D[i*4],D[i*4+2],D[i*4+1]),Q.setFromAxisAngle(UP,D[i*4+3]),new V3(s,s,s));

// ---- railing: blue lattice along the canal, dark green further down
{
  const tex=(blue)=>{const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d'),col=blue?'#2f7fc4':'#1f4a36';q.strokeStyle=q.fillStyle=col;q.fillRect(0,0,512,18);q.fillRect(0,216,512,14);
    if(blue){q.fillRect(0,46,512,8);q.lineWidth=9;for(let i=0;i<4;i++){const x=64+i*128;q.beginPath();q.moveTo(x-56,218);q.lineTo(x-56,130);q.quadraticCurveTo(x-50,70,x,58);q.quadraticCurveTo(x+50,70,x+56,130);q.lineTo(x+56,218);q.stroke();q.lineWidth=6;for(const r of[14,30]){q.beginPath();q.arc(x,140,r,0,7);q.stroke()}for(let k=0;k<8;k++){const a=k*Math.PI/4;q.beginPath();q.moveTo(x+Math.cos(a)*14,140+Math.sin(a)*14);q.lineTo(x+Math.cos(a)*46,140+Math.sin(a)*46);q.stroke()}q.lineWidth=9}}
    else for(let i=0;i<16;i++)q.fillRect(i*32+11,14,9,206);
    const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  const D=F('rail'),run=[[[],[],[]],[[],[],[]]],post=[[],[]];let L=0;
  for(let i=0;i<D.length;i+=4){const k=D[i+3];if(k<0){L=0;continue}post[k].push(i);const j=i+4;if(j>=D.length||D[j+3]<0)continue;const l=Math.hypot(D[j]-D[i],D[j+1]-D[i+1]),[P,U,I]=run[k],n=P.length/3;
    P.push(D[i],D[i+2]+.02,D[i+1],D[j],D[j+2]+.02,D[j+1],D[i],D[i+2]+1.12,D[i+1],D[j],D[j+2]+1.12,D[j+1]);U.push(L/2,0,(L+l)/2,0,L/2,1,(L+l)/2,1);I.push(n,n+1,n+2,n+1,n+3,n+2);L+=l;car.addSeg(D[i],D[i+1],D[j],D[j+1],Math.min(D[i+2],D[j+2])-.4,Math.max(D[i+2],D[j+2])+1.1)}
  run.forEach(([P,U,I],k)=>{if(!I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex(k),alphaTest:.45,side:THREE.DoubleSide,roughness:.5,metalness:.3,envMap:env,envMapIntensity:.6}));m.castShadow=true;S.add(m);
    const c=k?0x2a74b6:0x1c4432;many(build([[cyl(.055,.07,1.2),c,0,.6,0],[new THREE.SphereGeometry(.09,8,6),c,0,1.26,0],[cyl(.1,.1,.06),c,0,.05,0]]),VC,post[k].length,j=>{const i=post[k][j];return X.compose(new V3(D[i],D[i+2],D[i+1]),Q.identity(),one)})})
}
// ---- lanterns on the promenade
const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,150,1)');g.addColorStop(.35,'rgba(255,188,112,.45)');g.addColorStop(1,'rgba(255,170,90,0)');q.fillStyle=g;q.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const flat=new THREE.PlaneGeometry(1,1);flat.rotateX(-Math.PI/2);
const addM=op=>new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-40}),bulb=new THREE.MeshBasicMaterial({color:0xe9e4d6});
{
  const D=F('lamp'),n=D.length/4,ir=0x20262a,arms=[];for(const s of[-1,1])arms.push([cyl(.03,.03,.75,6),ir,s*.36,3.62,0,0,0,Math.PI/2],[cyl(.17,.1,.05,6),ir,s*.7,3.6,0],[new THREE.ConeGeometry(.24,.2,6),ir,s*.7,4.1,0]);
  many(build([[cyl(.05,.08,3.7),ir,0,1.85,0],[cyl(.16,.2,.5),ir,0,.25,0],[new THREE.SphereGeometry(.08,8,6),ir,0,3.75,0],...arms]),VC,n,at4(D));
  const h=[];for(const s of[-1,1])h.push([cyl(.19,.13,.38,6),0xffffff,s*.7,3.82,0]);const b=many(build(h),bulb,n,at4(D),false);b.receiveShadow=false;
  const p=many(flat,addM(.62),n,i=>X.compose(new V3(D[i*4],D[i*4+2]+.1,D[i*4+1]),Q.identity(),new V3(15,1,15)),false);p.renderOrder=2;p.visible=false;nightShow.push(p);
  for(let i=0;i<n;i++)car.addPost(D[i*4],D[i*4+1],.12,D[i*4+2]-1,D[i*4+2]+4);
}
// ---- benches under red canopies, gazebos with green roofs
{
  const w=0x6a4a30,w2=0x8a6742,B=F('bench'),n=B.length/4,b=[];for(const x of[-1.1,1.1])b.push([box(.1,2.3,.1),w,x,1.15,-.45]);
  b.push([box(2.7,.07,1.5),0xb3282d,0,2.36,0,.16],[box(2.7,.16,.04),0x8c1c22,0,2.42,.76],[box(2.2,.06,.5),w2,0,.46,0],[box(2.2,.5,.05),w2,0,.78,-.27,-.15],[box(.08,.46,.45),0x2b2f31,-.95,.23,0],[box(.08,.46,.45),0x2b2f31,.95,.23,0]);many(build(b),VC,n,at4(B));
  for(let i=0;i<n;i++)car.addPost(B[i*4],B[i*4+1],.9,B[i*4+2]-1,B[i*4+2]+2.3);
  const D=F('kam'),m=D.length/4,k=[[box(4.4,.14,4.4),0xb9a88c,0,.03,0]],gr=0x2f6b4a;for(const x of[-1.8,1.8])for(const z of[-1.8,1.8])k.push([box(.16,2.5,.16),w,x,1.25,z]);
  for(const s of[-1,1])k.push([box(3.9,.16,.12),w,0,2.45,s*1.8],[box(.12,.16,3.9),w,s*1.8,2.45,0],[box(3.2,.07,.5),w2,0,.5,s*1.25],[box(3.2,.4,.06),w2,0,.8,s*1.5]);k.push([box(3,.07,.8),w2,0,.82,0],[box(.5,.8,.5),w,0,.4,0]);
  const r=new THREE.ConeGeometry(3.55,1.25,4);r.rotateY(Math.PI/4);k.push([r,gr,0,3.12,0],[box(.3,.3,.3),gr,0,3.75,0]);many(build(k),VC,m,at4(D));
  for(let i=0;i<m;i++)for(const x of[-1.4,1.4])for(const z of[-1.4,1.4])car.addPost(D[i*4]+x,D[i*4+1]+z,.6,D[i*4+2]-1,D[i*4+2]+2.5);
}
// ---- wall washers: fans of light on the stone bank, colours travel slowly along the river; a light line under the edge
{
  const D=F('wash'),P=[],U=[],H=[],I=[];let n=0;
  for(let i=0;i<D.length;i+=6){const[x0,z0,y0,x1,z1,y1]=D.subarray(i,i+6),dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,tx=-dz/l*4,tz=dx/l*4,nx=-dx/l*.12,nz=-dz/l*.12;
    P.push(x0-tx+nx,y0+.05,z0-tz+nz,x0+tx+nx,y0+.05,z0+tz+nz,x1-tx+nx,y1+.12,z1-tz+nz,x1+tx+nx,y1+.12,z1+tz+nz);U.push(0,0,1,0,0,1,1,1);for(let k=0;k<4;k++)H.push(x0*.011-z0*.013);I.push(n,n+1,n+2,n+1,n+3,n+2);n+=4}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('ph',new THREE.Float32BufferAttribute(H,1));g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{t:UT},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,vertexShader:'attribute float ph;varying vec2 u;varying float h;void main(){u=uv;h=ph;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t;varying vec2 u;varying float h;void main(){float a=fract(h*.5+t*.018)*6.;vec3 c=clamp(abs(mod(a+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);c=mix(vec3(.5,.6,1.),c*c*vec3(1.,.55,1.1)+vec3(.05,.02,.1),.86);float x=(u.x-.5)*8.,w=.16+u.y*1.5,f=exp(-x*x/(w*w))*exp(-u.y*1.7)*smoothstep(0.,.05,u.y);gl_FragColor=vec4(c*(f*1.25+smoothstep(.93,.97,u.y)*.9*(1.-step(.995,u.y))),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));m.visible=false;m.renderOrder=2;S.add(m);nightShow.push(m);
}
// ---- fountains in the river: each drop flies its own arc
{
  const D=F('jet'),n=D.length/4,PN=240,P=[],J=[];for(let i=0;i<n;i++)for(let k=0;k<PN;k++){P.push(D[i*4],D[i*4+2],D[i*4+1]);J.push(rnd(),rnd()*TAU,rnd(),D[i*4+3])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('j',new THREE.Float32BufferAttribute(J,4));g.boundingSphere=new THREE.Sphere(new V3(-220,595,-400),900);
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{t:UT,n:UN},transparent:true,depthWrite:false,vertexShader:`uniform float t,n;attribute vec4 j;varying vec4 c;void main(){float hh=3.2+1.9*sin(t*.55+j.w*.9),v=sqrt(19.6*hh)*(.9+.1*j.z),T=v/4.9,a=fract(t/T+j.x)*T;vec3 p=position;float s=.28+.35*j.z;p.x+=cos(j.y)*s*a;p.z+=sin(j.y)*s*a;p.y+=v*a-4.9*a*a;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp((26.+a*34.)*projectionMatrix[1][1]/max(1.,-q.z)*1.6,1.,11.);
    float h=fract(j.w*.09+t*.03)*6.;vec3 k=clamp(abs(mod(h+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);c=vec4(mix(vec3(.86,.92,.96),(k*.8+.25)*1.5,n),.42*(1.-a/T*.5));}`,
    fragmentShader:`varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*(1.-smoothstep(.3,1.,d)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));m.renderOrder=3;S.add(m);
  const w=F('weir'),a=new V3(w[0],w[2],w[1]),b=new V3(w[3],w[5],w[4]),L=a.distanceTo(b),fm=new THREE.Mesh(new THREE.PlaneGeometry(L,3.4,1,1).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{t:UT,n:UN},transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*vec2('+(L/1.2).toFixed(1)+',3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t,n;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float a=v(u*vec2(1.5,1.2)+vec2(0.,t*2.6))*.6+v(u*3.+vec2(0.,t*4.))*.4;float e=smoothstep(0.,.5,u.y)*smoothstep(3.,2.2,u.y);gl_FragColor=vec4(vec3(.9,.95,.96)*mix(1.,.35,n),smoothstep(.35,.7,a)*e*.85);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));fm.position.copy(a).add(b).multiplyScalar(.5);fm.position.y+=.33;fm.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);S.add(fm);
}
// ---- Ottoman style rowing boats with red canopies
const BT=F('boat'),MO=F('moor'),boats=[];let boatM;
{
  const P=[],I=[],n=14,sec=[[-1,.0],[-.72,.34],[-.25,.66],[.25,1.]];for(let i=0;i<=n;i++){const t=i/n*2-1,w=.82*Math.pow(1-Math.abs(t)**2.4,.7)+.02,sh=.62+.5*Math.abs(t)**3,L=t*3.1;for(const s of[-1,1])for(const[k,y]of[[.05,0],[.7,.25],[.95,.62],[1,1]])P.push(s*w*k,y*sh-.12,L)}
  for(let i=0;i<n;i++)for(let k=0;k<8;k++){if(k===3||k===7)continue;const a=i*8+k,b=a+8;I.push(a,b,a+1,b,b+1,a+1)}for(let i=0;i<n;i++){const a=i*8,b=a+8;I.push(a,b,a+4,b,b+4,a+4)}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));h.setIndex(I);const l=[[h,0x7a3f1f]],rd=0xb51f2a,gd=0xd9b25a;
  for(const z of[-1.1,.9])for(const x of[-.62,.62])l.push([cyl(.03,.03,1.5,6),gd,x,1.2,z]);l.push([box(1.6,.07,2.5),rd,0,1.98,-.1],[box(1.64,.2,.03),gd,0,1.88,1.16],[box(1.64,.2,.03),gd,0,1.88,-1.36],[box(.03,.2,2.5),gd,.81,1.88,-.1],[box(.03,.2,2.5),gd,-.81,1.88,-.1],[box(1.2,.07,.4),rd,0,.42,-.9],[box(1.2,.07,.4),rd,0,.42,.6],[box(1.1,.05,3.6),0x9a6a3c,0,.14,0]);
  const n0=5,n1=MO.length/4;boatM=new THREE.InstancedMesh(build(l),VC,n0+n1);boatM.castShadow=true;boatM.frustumCulled=false;S.add(boatM);const c=BT.length/3;for(let i=0;i<n0;i++)boats.push({s:(i+.5)/n0*(c-1),d:i%2?1:-1,o:i%2?3.2:-3.2,p:i*1.7});for(let i=0;i<n1;i++)boats.push({x:MO[i*4],z:MO[i*4+1],y:MO[i*4+2],a:MO[i*4+3],p:i*2.1});
}
function boatStep(dt,t){const n=BT.length/3-1;boats.forEach((b,i)=>{let x=b.x,y=b.y,z=b.z,a=b.a;if(b.d){b.s+=b.d*dt*1.5/8;if(b.s<1||b.s>n-1){b.d*=-1;b.s=Math.max(1,Math.min(n-1,b.s))}const k=Math.floor(b.s),f=b.s-k,g=j=>BT[k*3+j]+(BT[k*3+3+j]-BT[k*3+j])*f,dx=BT[k*3+3]-BT[k*3],dz=BT[k*3+4]-BT[k*3+1],l=Math.hypot(dx,dz)||1;b.off=(b.off??b.o*b.d)+(b.o*b.d-(b.off??0))*Math.min(1,dt*.3);x=g(0)-dz/l*b.off;z=g(1)+dx/l*b.off;y=g(2);const h=Math.atan2(dx*b.d,dz*b.d);b.h=b.h===undefined?h:b.h+Math.atan2(Math.sin(h-b.h),Math.cos(h-b.h))*Math.min(1,dt*.7);a=b.h}
  E.set(Math.sin(t*.9+b.p)*.02,a,Math.sin(t*1.2+b.p*2)*.035);X.compose(new V3(x,y-.12+Math.sin(t*1.1+b.p)*.03,z),Q.setFromEuler(E),one);boatM.setMatrixAt(i,X)});boatM.instanceMatrix.needsUpdate=true}

// ---- traffic: lane graph of the main streets
const TN=arr(Float32Array,M.tnode),TE=arr(Int32Array,M.tedge),nN=TN.length/3,first=new Int32Array(nN+1),CG=new Map(),gk=(x,z,c)=>Math.floor(x/c)*8192+Math.floor(z/c);
for(let e=0;e<TE.length;e+=4){first[TE[e]+1]++;if(TE[e+3]<0)first[TE[e+1]+1]++}for(let i=0;i<nN;i++)first[i+1]+=first[i];const outL=new Int32Array(first[nN]);{const c=first.slice();for(let e=0;e<TE.length;e+=4){outL[c[TE[e]]++]=e;if(TE[e+3]<0)outL[c[TE[e+1]]++]=e+1}}
for(let i=0;i<nN;i++)if(first[i+1]>first[i]){const k=gk(TN[i*3],TN[i*3+1],60),l=CG.get(k);l?l.push(i):CG.set(k,[i])}
const ends=e=>e&1?[TE[e],TE[e-1]]:[TE[e],TE[e+1]];
const spots=(map,x,z,r,c)=>{const q=[];for(let i=Math.floor((x-r)/c);i<=Math.floor((x+r)/c);i++)for(let j=Math.floor((z-r)/c);j<=Math.floor((z+r)/c);j++){const l=map.get(i*8192+j);if(l)q.push(l)}return q};
const COL=[0xf1f1ee,0xf1f1ee,0xd9dbdd,0x9ea3a8,0x5b6066,0x1d1f22,0x1d1f22,0x7d1a1e,0x1f3f73,0x3f6f9e,0x6b5a45,0xf2b705];
const cars=[],MAXC=[6,11,16];let QL=2,models=[];
{
  const A8=A.arr,img=new Blob([A8(Uint8Array,A.m.sheet)],{type:'image/png'}),t=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;createImageBitmap(img,{colorSpaceConversion:'none'}).then(b=>{t.image=b;t.needsUpdate=true});
  A.m.cars.forEach((m,mi)=>{const CAP=5,g=new THREE.BufferGeometry(),p=Float32Array.from(A8(Int16Array,m.p),v=>v/1000),c=Float32Array.from(A8(Int16Array,m.c),v=>v/1000);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(A8(Int8Array,m.n),3,true));g.setAttribute('uv',new THREE.BufferAttribute(A8(Uint16Array,m.u),2,true));g.setAttribute('kd',new THREE.BufferAttribute(Float32Array.from(A8(Uint8Array,m.k)),1));g.setAttribute('wc',new THREE.BufferAttribute(c,2));g.setIndex(new THREE.BufferAttribute(A8(Uint16Array,m.i),1));
    const st=new THREE.InstancedBufferAttribute(new Float32Array(CAP*2),2),co=new THREE.InstancedBufferAttribute(new Float32Array(CAP*3),3);st.setUsage(THREE.DynamicDrawUsage);g.setAttribute('st',st);g.setAttribute('co',co);
    const mt=new THREE.MeshStandardMaterial({map:t,roughness:.38,metalness:.15,envMap:env,envMapIntensity:.7,side:THREE.DoubleSide});mt.onBeforeCompile=s=>{Object.assign(s.uniforms,{uN:UN,bs:{value:new THREE.Color().setRGB(...m.base,THREE.SRGBColorSpace)}});s.vertexShader='attribute float kd;attribute vec2 wc,st;attribute vec3 co;varying float vK;varying vec3 vC;varying float vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kd;vC=co;vB=st.y;if(kd>4.5){float a=st.x,c=cos(a),n=sin(a);vec2 q=transformed.yz-wc;transformed.yz=wc+vec2(q.x*c-q.y*n,q.x*n+q.y*c);}');
      s.fragmentShader='varying float vK,vB;varying vec3 vC;uniform float uN;uniform vec3 bs;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(vK<.5){float l=dot(diffuseColor.rgb,vec3(.33))/max(dot(bs,vec3(.33)),.001),d=distance(normalize(diffuseColor.rgb+.002),normalize(bs+.002));diffuseColor.rgb=mix(diffuseColor.rgb,vC*clamp(l,0.,1.5),1.-smoothstep(.12,.3,d));}').replace('#include <emissivemap_fragment>','if(vK>1.5&&vK<2.5)totalEmissiveRadiance+=vec3(1.,.93,.78)*(.05+uN*4.5);if(vK>2.5&&vK<3.5)totalEmissiveRadiance+=vec3(1.,.04,.02)*(uN*.9+vB*2.2);')};
    const I=new THREE.InstancedMesh(g,mt,CAP);I.count=0;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;S.add(I);models.push({I,st,co,cap:CAP,half:m.half})});
}
// the Sahin: same lights, wheels and paint logic, colours in the vertices instead of a texture
{const B=o.sahin,CAP=6,g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',B.P,3],['normal',B.N,3],['bc',B.C,3],['kd',B.K,1],['wc',B.W,2]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));const st=new THREE.InstancedBufferAttribute(new Float32Array(CAP*2),2),co=new THREE.InstancedBufferAttribute(new Float32Array(CAP*3),3);st.setUsage(THREE.DynamicDrawUsage);g.setAttribute('st',st);g.setAttribute('co',co);
  const mt=new THREE.MeshStandardMaterial({roughness:.4,metalness:.1,envMap:env,envMapIntensity:.7,side:THREE.DoubleSide});mt.onBeforeCompile=s=>{s.uniforms.uN=UN;s.vertexShader='attribute float kd;attribute vec2 wc,st;attribute vec3 co,bc;varying float vK,vB;varying vec3 vC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kd;vC=kd<.5?co:bc;vB=st.y;if(kd>4.5){float a=st.x,c=cos(a),n=sin(a);vec2 q=transformed.yz-wc;transformed.yz=wc+vec2(q.x*c-q.y*n,q.x*n+q.y*c);}');
    s.fragmentShader='varying float vK,vB;varying vec3 vC;uniform float uN;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vC;').replace('#include <emissivemap_fragment>','if(vK>1.5&&vK<2.5)totalEmissiveRadiance+=vec3(1.,.93,.78)*(.05+uN*4.5);if(vK>2.5&&vK<3.5)totalEmissiveRadiance+=vec3(1.,.04,.02)*(uN*.9+vB*2.2);')};
  const I=new THREE.InstancedMesh(g,mt,CAP);I.count=0;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;S.add(I);models.push({I,st,co,cap:CAP,half:[.82,2.16],sahin:true})}
// ---- municipal buses: turquoise and yellow, dark glass band, white roof
const BUS=[];for(const[pc,lo]of[[0x1ba3b4,0x14808e],[0xf2b20c,0xd39206]]){
  const P=[],N=[],C=[],K=[],W=[],put=(l,k,w=[0,0])=>{const g=build(l),p=g.attributes.position;P.push(...p.array);N.push(...g.attributes.normal.array);C.push(...g.attributes.color.array);for(let i=0;i<p.count;i++){K.push(k);W.push(...w)}};
  const L=5.3,w=1.25,wh=0xeceeee,gl=0x141a20,dk=0x23272b;
  put([[box(2*w,.95,2*L),pc,0,.83,0],[box(2*w+.02,.16,2*L-.1),lo,0,.42,0],[box(2*w-.03,1.02,2*L-.06),gl,0,1.8,0],[box(2*w,.28,2*L),wh,0,2.44,0],[box(2*w-.3,.16,2*L-.4),wh,0,2.64,0],[box(1.7,.24,2.6),0xd6d9da,0,2.8,-1.6],[box(1.5,.2,1.3),0xd6d9da,0,2.78,2.6],
    [box(2.3,.5,.08),pc,0,.95,L+.02],[box(2.1,.3,.08),dk,0,.5,L+.03],[box(2.2,.9,.06),pc,0,.95,-L-.02],[box(1.2,.4,.05),dk,0,.95,-L-.06],...[-1,1].map(s=>[box(.16,.42,.1),dk,s*1.42,2.0,L+.12]),...[-1,1].map(s=>[box(.3,.05,.05),dk,s*1.3,2.25,L+.08]),
    ...[-3.6,-2.3,-1,.3,1.6,2.9].flatMap(z=>[-1,1].map(s=>[box(.03,1.02,.09),pc,s*(w-.005),1.8,z]))],1);
  put([[box(.03,1.95,1.15),0x2c353c,w+.005,1.3,4.15],[box(.03,1.95,1.25),0x2c353c,w+.005,1.3,.35],[box(.035,1.95,.06),wh,w+.01,1.3,4.15],[box(.035,1.95,.06),wh,w+.01,1.3,.35]].map(q=>[q[0],q[1],-q[2],...q.slice(3)]),1);
  put([[box(1.7,.24,.04),0xffa020,0,2.42,L+.03],[box(.04,.2,1),0xffa020,-w-.015,2.42,3]],4);
  put([[box(2.2,.5,.02),0xffe2a8,0,2.0,-L+.02],...[-1,1].flatMap(s=>[-2.95,-1.65,-.35,.95,2.25].map(z=>[box(.02,.72,1.02),0x5b5546,s*(w+.001),1.88,z]))],6.5-2); // lit windows
  put([-1,1].map(s=>[box(.42,.2,.05),0xf4f4ee,s*.95,.72,L+.07]),2);put([-1,1].map(s=>[box(.18,.5,.05),0xa01414,s*1.08,1.05,-L-.06]),3);
  for(const z of[3.35,-2.9])for(const s of[-1,1]){const r=new THREE.CylinderGeometry(.48,.48,.3,14);r.rotateZ(Math.PI/2);const h=new THREE.CylinderGeometry(.27,.27,.32,8);h.rotateZ(Math.PI/2);put([[r,0x141416,s*1.12,.48,z],[h,0x9a9ea2,s*1.12,.48,z]],5,[.48,z])}
  const CAP=2,g=new THREE.BufferGeometry();for(const[n,a,k]of[['position',P,3],['normal',N,3],['bc',C,3],['kd',K,1],['wc',W,2]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));const st=new THREE.InstancedBufferAttribute(new Float32Array(CAP*2),2),co=new THREE.InstancedBufferAttribute(new Float32Array(CAP*3),3);g.setAttribute('st',st);g.setAttribute('co',co);
  const mt=new THREE.MeshStandardMaterial({roughness:.35,metalness:.1,envMap:env,envMapIntensity:.7});mt.onBeforeCompile=q=>{q.uniforms.uN=UN;q.vertexShader='attribute float kd;attribute vec2 wc,st;attribute vec3 bc;varying float vK,vB;varying vec3 vC;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kd;vC=bc;vB=st.y;if(kd>4.8){float a=st.x,c=cos(a),n=sin(a);vec2 q=transformed.yz-wc;transformed.yz=wc+vec2(q.x*c-q.y*n,q.x*n+q.y*c);}');
    q.fragmentShader='varying float vK,vB;varying vec3 vC;uniform float uN;\n'+q.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vC;').replace('#include <emissivemap_fragment>','if(vK>1.5&&vK<2.5)totalEmissiveRadiance+=vec3(1.,.93,.78)*(.05+uN*4.);if(vK>2.5&&vK<3.5)totalEmissiveRadiance+=vec3(1.,.04,.02)*(uN*.9+vB*2.2);if(vK>3.8&&vK<4.2)totalEmissiveRadiance+=vec3(1.,.5,.08)*(.5+uN);if(vK>4.3&&vK<4.7)totalEmissiveRadiance+=vec3(1.,.8,.5)*uN*.55;')};
  const I=new THREE.InstancedMesh(g,mt,CAP);I.count=0;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;S.add(I);BUS.push(models.length);models.push({I,st,co,cap:CAP,half:[1.25,5.4],bus:true,wr:.48});
}
const SCOL=[0xe6e6e1,0xe6e6e1,0x5a0f1c,0xa81018,0x14264f,0x0d0e10,0xf0b000];
const beam=new THREE.InstancedMesh(flat,addM(.7),MAXC[2]+8);beam.count=0;beam.frustumCulled=false;beam.renderOrder=2;S.add(beam);
const clearOf=(x,z,r,me)=>cars.every(c=>c===me||(c.x-x)**2+(c.z-z)**2>r*r);
function laneAt(e,k,t){const[a,b]=ends(e),i=e&~3,n=TE[i+3],w=TE[i+2]/10,x0=TN[a*3],z0=TN[a*3+1],dx=TN[b*3]-x0,dz=TN[b*3+1]-z0,L=Math.hypot(dx,dz)||1,m=Math.abs(n),q=Math.min(k,m-1),of=n>0?(q-(m-1)/2)*w/m:(q+.5)*w/2/m;return{x:x0+dx/L*t-dz/L*of,z:z0+dz/L*t+dx/L*of,L,dx:dx/L,dz:dz/L,y:TN[a*3+2]+(TN[b*3+2]-TN[a*3+2])*Math.min(1,t/L),b}}
function next(e){const p=laneAt(e,0,0),l=[];let W=0;for(let q=first[p.b];q<first[p.b+1];q++){const f=outL[q];if((f&~3)===(e&~3))continue;const n=laneAt(f,0,0),c=n.dx*p.dx+n.dz*p.dz;if(c<-.35)continue;const w=(c>.85?6:1)*(.2+Math.max(0,c));l.push([f,w]);W+=w}let r=Math.random()*W;for(const[f,w]of l)if((r-=w)<=0)return f;return l.length?l[0][0]:-1}
function spawnCar(px,pz,near){
  const q=spots(CG,px,pz,300,60);if(!q.length)return;for(let k=0;k<10;k++){const l=pick(q),n=pick(l),x=TN[n*3],z=TN[n*3+1],d=Math.hypot(x-px,z-pz);if(d<(near?28:110)||d>320||!clearOf(x,z,17))continue;
    if(!near&&d<190){cam.getWorldDirection(v0);if((x-px)*v0.x+(z-pz)*v0.z>d*.55)continue}
    const e=outL[first[n]+(Math.random()*(first[n+1]-first[n])|0)],m=models.map((m,i)=>[m,i]).filter(([m,i])=>cars.filter(c=>c.m===i).length<m.cap);if(!m.length)return;const la=0+(Math.random()*3|0),p=laneAt(e,la,0),bl=m.filter(([m])=>m.bus),nb=cars.filter(c=>models[c.m].bus).length,ol=m.filter(([m])=>!m.bus),wb=bl.length&&nb<[1,2,4][QL]&&(!ol.length||Math.random()<.34),mi=pick(wb?bl:ol.length?[...ol,...ol.filter(([m])=>m.sahin)]:m)[1];
    const c=new THREE.Color(pick(models[mi].sahin?SCOL:COL));cars.push({m:mi,c,e,la,t:0,x:p.x,z:p.z,y:p.y,a:Math.atan2(p.dx,p.dz),v:9,vt:wb?9+Math.random()*2:11+Math.random()*5,sp:0,pt:0,br:0,loose:0,vx:0,vz:0,w:0,L:models[mi].half[1]});return}
}
const v0=new V3(),dyn=[];
// ---- police checkpoint: roof bars that flash red and blue in turn
const PO=M.yol.pol?arr(Float32Array,M.yol.pol):[],nP=PO.length>3?PO.length/4|0:0;let polT=0,polM=null;
if(nP){const wg=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
  const at=(i,s,y)=>X.compose(new V3(PO[i*4]+Math.cos(PO[i*4+3])*s,PO[i*4+2]+y,PO[i*4+1]-Math.sin(PO[i*4+3])*s),Q.setFromAxisAngle(UP,PO[i*4+3]),one);
  many(build([[box(1.24,.05,.3),0x1a1c20,0,.03,0],[box(.16,.13,.26),0xd8dade,0,.1,0]]),VC,nP,i=>at(i,0,0),false);
  const lens=many(box(.5,.14,.25),new THREE.MeshBasicMaterial(),nP*2,j=>at(j>>1,j%2?.35:-.35,.12),false),am=y=>new THREE.MeshBasicMaterial({map:wg,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,...(y?{polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-40}:{})});
  const pool=many(flat,am(1),nP*2,j=>{const i=j>>1,s=j%2?3.2:-3.2;return X.compose(new V3(PO[i*4]+Math.cos(PO[i*4+3])*s,ground(PO[i*4],PO[i*4+1])+.24,PO[i*4+1]-Math.sin(PO[i*4+3])*s),Q.identity(),new V3(15,1,15))},false);pool.renderOrder=3;
  const hal=[];for(let j=0;j<nP*2;j++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:wg,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:j%2?0x2050ff:0xff1808,toneMapped:false})),i=j>>1,s=j%2?.35:-.35;m.position.set(PO[i*4]+Math.cos(PO[i*4+3])*s,PO[i*4+2]+.14,PO[i*4+1]-Math.sin(PO[i*4+3])*s);m.renderOrder=4;S.add(m);hal.push(m)}
  polM={lens,pool,hal}}
const pcol=new THREE.Color();
function policeStep(dt,P){if(!polM)return;polT+=dt;const near=Math.hypot(PO[0]-P.x,PO[1]-P.z)<900;polM.pool.visible=near;for(const h of polM.hal)h.visible=near;if(!near)return;
  for(let j=0;j<nP*2;j++){const t=(polT*1.55+(j>>1)*.23)%1,h=(t+(j%2?.5:0))%1,on=h<.42&&(h*14%2)<1.25?1:0,b=j%2,n=UN.value;pcol.setRGB(b?.08:2.6,b?.3:.07,b?3.4:.05).multiplyScalar(on?1.2:.13);polM.lens.setColorAt(j,pcol);pcol.setRGB(b?.02:.75,b?.09:.02,b?.95:.01).multiplyScalar(on*(n?.75:.12));polM.pool.setColorAt(j,pcol);polM.hal[j].material.opacity=on*(n?.95:.6);polM.hal[j].scale.setScalar(on?(n?3.4:1.7):.01)}
  polM.lens.instanceColor.needsUpdate=polM.pool.instanceColor.needsUpdate=true}
// ---- fun fair rides
const PK=M.yol.park?arr(Float32Array,M.yol.park):[],rides=[];let fairT=0,fairC=0;
const bulbM=new THREE.MeshBasicMaterial(),FC=[[2.2,.25,.2],[2.2,1.3,.25],[.25,1.1,2.3],[.35,2,.5],[2,.35,1.5]];
for(let i=0;i+4<PK.length;i+=5){const G=new THREE.Group(),k=PK[i],wt=0xe8eaec,st=0x3d6fb0,rd=0xc8323a;G.position.set(PK[i+1],PK[i+3],PK[i+2]);G.rotation.y=PK[i+4];S.add(G);
  const mesh=(l,p=G)=>{const m=new THREE.Mesh(build(l),VC);m.castShadow=m.receiveShadow=true;p.add(m);return m},lights=(q,p,r=.13)=>{const I=new THREE.InstancedMesh(new THREE.OctahedronGeometry(r),bulbM,q.length);q.forEach((v,j)=>I.setMatrixAt(j,X.makeTranslation(...v)));I.computeBoundingSphere();p.add(I);return I},rod=(a,b,r,c)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=new THREE.CylinderGeometry(r,r,d.length(),6);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()));const m=A.add(B).multiplyScalar(.5);return[g,c,m.x,m.y,m.z]};
  const R={k,G,x:PK[i+1],z:PK[i+2],L:[]};rides.push(R);
  if(k===0){const Rr=13.5,H=15.6,n=20;const l=[];for(const s of[-1,1]){for(const u of[-1,1])l.push(rod([u*5.4,0,s*2.6],[0,H,s*1.35],.2,wt));l.push(rod([-3.4,6,s*2.12],[3.4,6,s*2.12],.12,wt))}l.push(rod([0,H,-1.7],[0,H,1.7],.42,rd));mesh(l);
    const W=new THREE.Group();W.position.y=H;G.add(W);const w=[],b=[];for(let j=0;j<n;j++){const a=j/n*TAU,a2=(j+1)/n*TAU,c=Math.cos(a),q=Math.sin(a),c2=Math.cos(a2),q2=Math.sin(a2);for(const s of[-.95,.95]){w.push(rod([c*Rr,q*Rr,s],[c2*Rr,q2*Rr,s],.09,wt),rod([0,0,s*1.2],[c*Rr,q*Rr,s],.05,wt),rod([c*Rr*.62,q*Rr*.62,s],[c2*Rr*.62,q2*Rr*.62,s],.05,wt))}w.push(rod([c*Rr,q*Rr,-.95],[c*Rr,q*Rr,.95],.07,wt));for(let m=1;m<9;m++)for(const s of[-1.12,1.12])b.push([c*Rr*m/9,q*Rr*m/9,s*(1.2-.02*m)]);for(let m=0;m<4;m++)for(const s of[-1.1,1.1])b.push([(c*(1-m/4)+c2*m/4)*Rr*1.01,(q*(1-m/4)+q2*m/4)*Rr*1.01,s])}
    mesh(w,W);R.L.push([lights(b,W,.12),j=>j%24>=16?0:1+(j/24|0)%4,'wheel']);R.W=W;R.n=n;R.Rr=Rr;R.H=H;
    const cg=build([[cyl(.95,.6,.85,10),0xffffff,0,-1.35,0],[cyl(1,.95,.08,10),0xffffff,0,-.92,0],[cyl(.03,.03,1.5,5),0xd0d0d0,0,-.45,0],[new THREE.ConeGeometry(1.15,.5,10),0xffffff,0,.32,0]]);R.C=new THREE.InstancedMesh(cg,VC,n);for(let j=0;j<n;j++)R.C.setColorAt(j,pcol.set([0xe0483c,0xf4c02c,0x2f8fd8,0x4fae4a,0xe87fb0][j%5]));R.C.castShadow=true;R.C.frustumCulled=false;G.add(R.C);
  }else if(k===1){const H=9.4,l=[];for(const s of[-1,1])for(const u of[-1,1])l.push(rod([u*4.6,0,s*2],[0,H,s*1.8],.2,u>0?st:rd));l.push(rod([0,H,-2],[0,H,2],.24,wt));mesh(l);const W=new THREE.Group();W.position.y=H;G.add(W);const b=[],w=[rod([-2.4,-6.6,0],[0,0,0],.12,wt),rod([2.4,-6.6,0],[0,0,0],.12,wt)];for(let j=-6;j<6;j++){const a=j/6*.62,a2=(j+1)/6*.62,h=.5+Math.abs(j+.5)**2*.035;const g=box(1.32,.5+h,2.2);w.push([g,j%2?0x8a4a26:0xa05a30,Math.sin((a+a2)/2)*7.2,-Math.cos((a+a2)/2)*7.2+h/2+.05,0,0,0,(a+a2)/2])}w.push([new THREE.ConeGeometry(.4,1.6,6),0xf0c040,-4.75,-5.1,0,0,0,.6],[new THREE.ConeGeometry(.4,1.6,6),0xf0c040,4.75,-5.1,0,0,0,-.6]);for(let j=-12;j<=12;j++)for(const s of[-1.15,1.15]){const a=j/12*.62;b.push([Math.sin(a)*7,-Math.cos(a)*7+.2+Math.abs(j)*.04,s])}mesh(w,W);R.L.push([lights(b,W),j=>(j>>1)%5,'chase']);const b2=[];for(const u of[-1,1])for(let j=1;j<14;j++)b2.push([u*4.6*(1-j/14),H*j/14,2.25]);R.L.push([lights(b2,G),j=>j<13?0:2,'chase']);R.W=W;
  }else if(k===2){const H=9;mesh([[cyl(.45,.7,H,10),wt,0,H/2,0]]);const W=new THREE.Group();W.position.y=H;G.add(W);const b=[],w=[[cyl(3.6,2.6,.5,20),rd,0,0,0],[new THREE.ConeGeometry(3.8,1.5,20),0xf0c040,0,1,0],[cyl(1.1,.7,1.2,12),st,0,-.8,0]];for(let j=0;j<40;j++){const a=j/40*TAU;b.push([Math.cos(a)*3.7,.15,Math.sin(a)*3.7])}mesh(w,W);R.L.push([lights(b,W),j=>j%5,'chase']);R.W=W;R.S=[];for(let j=0;j<14;j++){const a=j/14*TAU,p=new THREE.Group();p.position.set(Math.cos(a)*3.3,-.1,Math.sin(a)*3.3);p.rotation.y=-a;W.add(p);const q=new THREE.Group();p.add(q);mesh([[cyl(.015,.015,4.8,4),0x9a9ea2,0,-2.4,.25],[cyl(.015,.015,4.8,4),0x9a9ea2,0,-2.4,-.25],[box(.5,.08,.5),[0xd8443c,0x2f7fd0,0xf0b830][j%3],0,-4.85,0],[box(.08,.5,.5),[0xd8443c,0x2f7fd0,0xf0b830][j%3],-.25,-4.6,0]],q);R.S.push(q)}
  }else{const l=[[cyl(.5,.5,4.2,10),0xf0d9a0,0,2.1,0]],b=[],W=new THREE.Group();G.add(W);l.push([cyl(5.3,5.3,.55,24),0xb8324a,0,4.3,0]);const cn=new THREE.ConeGeometry(5.5,2,12);l.push([cn,0xf4ead2,0,5.55,0],[new THREE.SphereGeometry(.35,8,6),0xf0c040,0,6.7,0],[cyl(5.1,5.1,.1,24),0xc9a26a,0,.05,0]);for(let j=0;j<12;j++){const a=j/12*TAU,r=j%2?4.3:3.1,x=Math.cos(a)*r,z=Math.sin(a)*r,c=[0xf2f0ea,0x7a4a2c,0xd8c090,0x3a3a40][j%4],y=1.05+(j%3)*.18;l.push([cyl(.03,.03,4.1,5),0xe8c060,x,2.1,z],[box(.34,.42,1.1),c,x,y,z,0,-a],[box(.2,.62,.24),c,x-Math.sin(a)*-.0+Math.cos(a+Math.PI/2)*.55,y+.42,z+Math.sin(a+Math.PI/2)*.55,0,-a],[box(.36,.1,.4),rd,x,y+.25,z,0,-a]);for(const s of[-.4,.4])l.push([box(.24,.6,.1),c,x+Math.cos(a+Math.PI/2)*s,y-.4,z+Math.sin(a+Math.PI/2)*s,0,-a])}mesh(l,W);for(let j=0;j<48;j++){const a=j/48*TAU;b.push([Math.cos(a)*5.4,4.3+(j%2?.2:-.2),Math.sin(a)*5.4])}R.L.push([lights(b,W),j=>j%5,'chase']);R.W=W}
}
function fairStep(dt,P){if(!rides.length)return;const d=Math.hypot(rides[0].x-P.x,rides[0].z-P.z);for(const r of rides)r.G.visible=d<1900;if(d>1900)return;fairT+=dt;const t=fairT;
  for(const r of rides){if(r.k===0){const a=t*.16;r.W.rotation.z=a;for(let j=0;j<r.n;j++){const b=a+j/r.n*TAU;r.C.setMatrixAt(j,X.makeTranslation(Math.cos(b)*r.Rr,r.H+Math.sin(b)*r.Rr-.1,0))}r.C.instanceMatrix.needsUpdate=true}else if(r.k===1)r.W.rotation.z=Math.sin(t*.95)*(.35+.6*Math.min(1,.5+.5*Math.sin(t*.09)));else if(r.k===2){const s=.5+.5*Math.sin(t*.12);r.a=(r.a||0)+dt*(.25+s*1.25);r.W.rotation.y=r.a;for(const q of r.S)q.rotation.z=.08+s*.75}else r.W.rotation.y=t*.42}
  fairC-=dt;if(fairC<0&&d<900){fairC=.14;const n=UN.value,q=Math.floor(t*6);for(const r of rides)for(const[I,f,m]of r.L){for(let j=0;j<I.count;j++){const c=FC[f(j)],on=m==='wheel'?(j%24>=16?.55+.45*((j+q)%3?0:1):((j%24>>1)+q)%8<5?1:.12):(j+q)%4<3?1:.12,b=on*(n?1:.42);I.setColorAt(j,pcol.setRGB(c[0]*b,c[1]*b,c[2]*b))}I.instanceColor.needsUpdate=true}}}
// ---- traffic lights: the ways into a junction get green one after the other; cars stop at red
const SG=M.yol.sig?arr(Float32Array,M.yol.sig):[],nS=SG.length>11?SG.length/11|0:0,sigG=new Map(),sigS=new Uint8Array(nS).fill(9),GR=8,YL=2,AR=1.4;let sigT=0;
const sigAt=i=>{const n=SG[i*11+6],per=GR+YL+AR,t=(sigT+SG[i*11+4]*7.3)%(n*per)-SG[i*11+5]*per;return t>=0&&t<GR?2:t>=GR&&t<GR+YL?1:t<0&&t>-1.2||t>n*per-1.2?3:0}; // 0 red 1 yellow 2 green 3 red and yellow
let sigL=null;if(nS){
  const pole=0x2b3135,hd=0x14171a,wide=[],all=[];for(let i=0;i<nS;i++){all.push(i);if(SG[i*11+7]>3.6)wide.push(i);const k=gk(SG[i*11],SG[i*11+1],60),l=sigG.get(k);l?l.push(i):sigG.set(k,[i]);car.addPost(SG[i*11+8],SG[i*11+9],.13,SG[i*11+10]-1,SG[i*11+10]+5)}
  const at=i=>X.compose(new V3(SG[i*11+8],SG[i*11+10],SG[i*11+9]),Q.setFromAxisAngle(UP,SG[i*11+3]),one),head=(x,y)=>[[box(.34,1,.2),hd,x,y,.02],...[.31,0,-.31].map(d=>[box(.3,.03,.2),hd,x,y+d+.15,.2])];
  /* local +z looks back at the driver who comes in */many(build([[cyl(.07,.09,3.5),pole,0,1.75,0],...head(0,3.2)]),VC,nS,i=>at(i));
  if(wide.length)many(build([[cyl(.07,.08,2.6),pole,0,4.6,0],[box(4.2,.1,.1),pole,-2.05,5.8,0],...head(-3.9,5.45)]),VC,wide.length,j=>at(wide[j]),false);
  const spots3=[];for(const i of all)for(let c=0;c<3;c++)spots3.push([i,c,0,3.2+.31-.31*c]);for(const i of wide)for(let c=0;c<3;c++)spots3.push([i,c,-3.9,5.45+.31-.31*c]);
  sigL=many(new THREE.CircleGeometry(.115,12),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),spots3.length,j=>{const[i,,x,y]=spots3[j];return at(i).multiply(new THREE.Matrix4().makeTranslation(x,y,.135))},false);sigL.receiveShadow=false;sigL.userData.l=spots3;
}
const SC=[[2.6,.12,.06],[2.4,1.25,.08],[.1,2.2,.75]],sc=new THREE.Color();
function signals(dt){sigT+=dt;if(!sigL)return;let ch=false;for(let i=0;i<nS;i++){const v=sigAt(i);if(v!==sigS[i]){sigS[i]=v;ch=true}}if(!ch)return;const l=sigL.userData.l;for(let j=0;j<l.length;j++){const v=sigS[l[j][0]],c=l[j][1],on=c===0&&(v===0||v===3)||c===1&&(v===1||v===3)||c===2&&v===2;sc.setRGB(...SC[c]).multiplyScalar(on?1:.045);sigL.setColorAt(j,sc)}sigL.instanceColor.needsUpdate=true}
function redAhead(c,fx,fz){let d=1e9;for(const l of spots(sigG,c.x,c.z,45,60))for(const i of l){const v=sigS[i];if(v===2)continue;const k=i*11,a=SG[k+3],hx=-Math.sin(a),hz=-Math.cos(a);if(hx*fx+hz*fz<.7)continue;const dx=SG[k]-c.x,dz=SG[k+1]-c.z,f=dx*fx+dz*fz,s=dx*fz-dz*fx;if(f>-.5&&f<d&&Math.abs(s)<SG[k+7]+1.2&&(v!==1||f>c.v*c.v/11))d=f}return d}
function traffic(dt,P){
  signals(dt);
  for(let i=cars.length;i--;){const c=cars[i];if(c.dead||!c.ai&&Math.hypot(c.x-P.x,c.z-P.z)>400)cars.splice(i,1)}
  if(!api.racing&&cars.length<MAXC[QL])spawnCar(P.x,P.z,false);
  for(const c of cars){
    if(c.loose>0){ // knocked by the player: slides, spins, stops, then drives on
      const v=Math.hypot(c.vx,c.vz),k=Math.max(0,1-7.5*dt/Math.max(v,.01));c.vx*=k;c.vz*=k;c.w*=Math.exp(-dt*2.2);const nx=c.x+c.vx*dt,nz=c.z+c.vz*dt;if(v>.4&&car.wallNear(nx,nz,c.y,1.1)){c.vx*=-.35;c.vz*=-.35}else{c.x=nx;c.z=nz}c.a+=c.w*dt;c.v=0;c.br=1;if(v<.5)c.loose-=dt;
      if(c.loose<=0&&c.ai)c.back(c);else if(c.loose<=0){let b=-1,bd=1e9;for(const l of spots(CG,c.x,c.z,60,60))for(const n of l){const f=outL[first[n]],p=laneAt(f,0,0),d=(TN[n*3]-c.x)**2+(TN[n*3+1]-c.z)**2,fr=(TN[n*3]-c.x)*Math.sin(c.a)+(TN[n*3+1]-c.z)*Math.cos(c.a);const s=d-(p.dx*Math.sin(c.a)+p.dz*Math.cos(c.a))*150+(fr<3?300:0);if(s<bd){bd=s;b=f}}if(b<0)c.dead=true;else{c.e=b;c.t=0}}
    }else if(c.ai)c.ai(c,dt);else{
      const look=5+c.v*.45;let p=laneAt(c.e,c.la,c.t);for(let g=0;g<12&&Math.hypot(p.x-c.x,p.z-c.z)<look;g++){c.t+=1.2;if(c.t>=p.L){const n=next(c.e);if(n<0){c.dead=true;break}c.t-=p.L;c.e=n}p=laneAt(c.e,c.la,c.t)}
      const h=Math.atan2(p.x-c.x,p.z-c.z);let da=Math.atan2(Math.sin(h-c.a),Math.cos(h-c.a)),want=c.vt/(1+Math.abs(da)*3.2);
      const fx=Math.sin(c.a),fz=Math.cos(c.a),see=(x,z,vx,vz,len,pl)=>{const dx=x-c.x,dz=z-c.z,f=dx*fx+dz*fz,s=dx*fz-dz*fx;if(f>0&&f<9+c.v*1.7&&Math.abs(s)<2.1){const g=f-c.L-len-1.6,va=Math.max(0,vx*fx+vz*fz);want=Math.min(want,Math.max(0,va+g*.7));if(c.v<2&&(c.wait=(c.wait||0)+dt)>1.8){c.la=(c.la+1+(Math.random()*2|0))%3;c.wait=0}}};
      see(P.x,P.z,P.vx,P.vz,2.1,1);for(const q of cars)if(q!==c)see(q.x,q.z,Math.sin(q.a)*q.v,Math.cos(q.a)*q.v,q.L);for(const q of folk)if(q.esc>0||q.cross)see(q.x,q.z,0,0,.4);
      const rd=redAhead(c,fx,fz);if(rd<14+c.v*2.2){want=Math.min(want,Math.max(0,(rd-c.L-.6)*.75));c.wait=0}for(let k=0;k<nP;k++){const x=PO[k*4]-c.x,z=PO[k*4+1]-c.z;if(x*x+z*z<55*55&&x*fz-z*fx<0&&x*fz-z*fx>-22)want=Math.min(want,6.5)}const acc=want>c.v?(models[c.m].bus?1.5:2.6):-8;c.br=want<c.v-.6?1:Math.max(0,c.br-dt*5);const dv=want-c.v;c.v=Math.max(0,c.v+Math.sign(dv)*Math.min(Math.abs(dv),Math.abs(acc)*dt));c.a+=Math.max(-c.v*.22,Math.min(c.v*.22,da*2.6*Math.min(1,c.v/3)))*dt;c.x+=Math.sin(c.a)*c.v*dt;c.z+=Math.cos(c.a)*c.v*dt;c.vx=Math.sin(c.a)*c.v;c.vz=Math.cos(c.a)*c.v}
    const near=(c.x-P.x)**2+(c.z-P.z)**2<200*200;if(!near&&c.n&&!(c.loose>0))c.ty=c.ai?c.ry:laneAt(c.e,c.la,c.t).y;else{const sx=Math.sin(c.a)*1.2,sz=Math.cos(c.a)*1.2,H=(x,z)=>{const r=car.roadAt(x,z,c.y+1.6);return r>-1e8?Math.max(r,ground(x,z)):ground(x,z)},f=H(c.x+sx,c.z+sz),r=H(c.x-sx,c.z-sz);c.ty=(f+r)/2;c.pt+=(Math.atan2(r-f,2.4)-c.pt)*Math.min(1,dt*10);c.n=1}c.y+=(c.ty-c.y)*Math.min(1,dt*(c.ai?30:14));c.sp+=c.v*dt/(models[c.m].wr||.29)}
  // meshes, headlight pools, and circles the player's car can hit
  for(const m of models)m.I.count=0;let b=0;dyn.length=0;
  for(const c of cars){const m=models[c.m],i=m.I.count++;E.set(c.pt,c.a,0);X.compose(v0.set(c.x,c.y,c.z),Q.setFromEuler(E),one);m.I.setMatrixAt(i,X);m.st.setXY(i,c.sp%TAU,c.br);m.co.setXYZ(i,c.c.r,c.c.g,c.c.b);
    if(UN.value){X.compose(v0.set(c.x+Math.sin(c.a)*9,c.y+.16,c.z+Math.cos(c.a)*9),Q.setFromEuler(E),new V3(7,1,16));beam.setMatrixAt(b++,X)}
    if((c.x-P.x)**2+(c.z-P.z)**2<144)for(const k of m.bus?[-4.5,-3,-1.5,0,1.5,3,4.5]:[-1.15,0,1.15])dyn.push([c.x+Math.sin(c.a)*k,c.z+Math.cos(c.a)*k,m.bus?1.2:.88,c.y-.4,c.y+(m.bus?2.6:1.4),c.vx,c.vz,c,k])}
  for(const m of models){m.I.instanceMatrix.needsUpdate=true;m.st.needsUpdate=m.co.needsUpdate=true}beam.count=b;beam.instanceMatrix.needsUpdate=true;
}
car.dyn=dyn;car.struck=(c,ix,iz,k)=>{if(models[c.m].bus){ix*=.16;iz*=.16;k*=.3}if(!(c.loose>0)){c.vx=Math.sin(c.a)*c.v;c.vz=Math.cos(c.a)*c.v}c.vx+=ix;c.vz+=iz;c.w+=(ix*Math.cos(c.a)-iz*Math.sin(c.a))*k*.22;c.w=Math.max(-4,Math.min(4,c.w));c.loose=c.ai?.7:1.6};

// ---- people
const WP=arr(Float32Array,M.ways),WO=[0],WG=[new Map(),new Map(),new Map()];for(const n of M.wayn)WO.push(WO[WO.length-1]+n);
M.wayn.forEach((n,w)=>{for(let i=1;i<n-1;i++){const k=(WO[w]+i)*3,g=gk(WP[k],WP[k+1],40),m=WG[M.wayk[w]],l=m.get(g);l?l.push([w,i]):m.set(g,[[w,i]])}});
const folk=[],MAXF=[10,26,44],body=[];
const SKIN=[0xe8b898,0xd9a47f,0xc98f68,0xefc7a8],HAIR=[0x1c1512,0x2b1d14,0x4a3020,0x6e6a66,0x120e0c],SCARF=[0xc9b9a0,0x7a2b3a,0x2f4a6b,0xd8c4c8,0x4a5a48],TOP=[0x2b3a55,0x6b2e2e,0x3d4a3a,0x8a8d90,0x1e2023,0xb7a27e,0xd8d6d0,0x4a6a86,0x7c5a3c],BOT=[0x23293a,0x2f3136,0x4b4a46,0x1a1c20,0x5b4f40],COAT=[0x3b2f45,0x6a5a48,0x24313f,0x7a3040,0x4a4d42,0x9a8b74];
A.m.people.forEach((m,mi)=>{const CAP=30,A8=A.arr,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A8(Float32Array,m.p),3));g.setAttribute('normal',new THREE.BufferAttribute(A8(Int8Array,m.n),3,true));g.setAttribute('rg',new THREE.BufferAttribute(Float32Array.from(A8(Uint8Array,m.r)),1));g.setAttribute('bj',new THREE.BufferAttribute(Float32Array.from(A8(Uint8Array,m.j)),4));g.setAttribute('bw',new THREE.BufferAttribute(A8(Uint8Array,m.w),4,true));g.setIndex(new THREE.BufferAttribute(A8(Uint16Array,m.i),1));
  const src=A8(Float32Array,m.f),T=new THREE.DataTexture(src,m.b*3,m.nf,THREE.RGBAFormat,THREE.FloatType);T.needsUpdate=true;const at={};for(const[n,s]of[['an',4],['c1',3],['c2',3],['c3',3],['c4',3]]){at[n]=new THREE.InstancedBufferAttribute(new Float32Array(CAP*s),s);at[n].setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,at[n])}
  const head='attribute float rg;attribute vec4 bj,bw,an;uniform sampler2D bt;mat4 bm(float j,float f){int x=int(j+.5)*3,y=int(f+.5);return transpose(mat4(texelFetch(bt,ivec2(x,y),0),texelFetch(bt,ivec2(x+1,y),0),texelFetch(bt,ivec2(x+2,y),0),vec4(0.,0.,0.,1.)));}mat4 bs(float j){return bm(j,an.x)*(1.-an.z)+bm(j,an.y)*an.z;}\n',calc='mat4 sk=bs(bj.x)*bw.x+bs(bj.y)*bw.y+bs(bj.z)*bw.z+bs(bj.w)*bw.w;',posn='transformed=(sk*vec4(rg>4.5&&rg<5.5&&an.w<.5?vec3(0.,.95,0.):position,1.)).xyz;';
  const mt=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});mt.onBeforeCompile=s=>{s.uniforms.bt={value:T};s.vertexShader=head+'attribute vec3 c1,c2,c3,c4;varying vec3 vC;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',calc+'vec3 objectNormal=mat3(sk)*normal;').replace('#include <begin_vertex>','vec3 '+posn+'vC=rg<.5?c1:rg>6.5?c1*vec3(.6,.35,.33):rg<1.5||rg>4.5&&(rg<5.5||an.w>.5)?c2:rg<2.5||rg>5.5?c3:rg<3.5?vec3(.025,.02,.018):c4;');s.fragmentShader='varying vec3 vC;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vC;')};
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});dm.onBeforeCompile=s=>{s.uniforms.bt={value:T};s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',calc+'vec3 '+posn)};
  const I=new THREE.InstancedMesh(g,mt,CAP);I.customDepthMaterial=dm;I.count=0;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;S.add(I);body.push({I,at,cap:CAP,cl:m.clips})});
const lin=h=>new THREE.Color(h);
function wayPos(f){const o=WO[f.w],n=M.wayn[f.w],k=Math.max(0,Math.min(n-2,Math.floor(f.s))),t=f.s-k,i=(o+k)*3,dx=WP[i+3]-WP[i],dz=WP[i+4]-WP[i+1],l=Math.hypot(dx,dz)||1;return{x:WP[i]+dx*t-dz/l*f.off,z:WP[i+1]+dz*t+dx/l*f.off,y:WP[i+2]+(WP[i+5]-WP[i+2])*t,dx:dx/l,dz:dz/l,l}}
function spawnMan(P,near){
  const kind=(()=>{const a=spots(WG[1],P.x,P.z,130,40).length,r=Math.random();return a&&r<.5?1:a&&r<.62?2:0})(),q=spots(WG[kind],P.x,P.z,130,40);if(!q.length)return;
  for(let k=0;k<8;k++){const[w,i]=pick(pick(q)),j=(WO[w]+i)*3,d=Math.hypot(WP[j]-P.x,WP[j+1]-P.z);if(d<(near?7:38)||d>150)continue;if(!near&&d<95){cam.getWorldDirection(v0);if((WP[j]-P.x)*v0.x+(WP[j+1]-P.z)*v0.z>d*.6)continue}
    const g=Math.random()<.5?0:1;if(folk.filter(f=>f.g===g).length>=body[g].cap)return;const run=kind===2,coat=!run&&(g?Math.random()<.65:Math.random()<.3),scarf=g&&Math.random()<.45;
    const f={g,w,s:i,d:Math.random()<.5?1:-1,off:run?(Math.random()-.5)*1.2:(Math.random()-.5)*(kind?2:.5),k:kind,run,v:run?2.5+Math.random()*.9:1.05+Math.random()*.45,ph:Math.random()*10,ex:0,ez:0,esc:0,stop:!run&&Math.random()<.14?6+Math.random()*30:0,h:.93+Math.random()*.1,coat,col:[lin(pick(SKIN)),lin(pick(coat?COAT:TOP)),lin(pick(BOT)),lin(scarf?pick(SCARF):pick(HAIR))],cl:0,cb:1,a:undefined};
    folk.push(f);
    if(f.stop&&folk.filter(q=>q.g===1-g).length<body[1-g].cap&&Math.random()<.8){f.face=1;folk.push({...f,g:1-g,s:i+.22*f.d,face:-1,coat:g===0&&Math.random()<.6,col:[lin(pick(SKIN)),lin(pick(TOP)),lin(pick(BOT)),lin(pick(HAIR))],ph:Math.random()*10,h:.93+Math.random()*.1,ex:0,ez:0})}
    return}
}
const dirOk=(x,z,y)=>{const r=car.roadAt(x,z,y+1.2),g=Math.max(r>-1e8?r:-1e9,ground(x,z));return Math.abs(g-y)<1&&!car.wallNear(x,z,g,.3)};
function people(dt,P){
  for(let i=folk.length;i--;){const f=folk[i];if(f.x!==undefined&&Math.hypot(f.x-P.x,f.z-P.z)>185)folk.splice(i,1)}
  if(folk.length<MAXF[QL])spawnMan(P,false);
  const sp=Math.hypot(P.vx,P.vz);
  for(const f of folk){const w=wayPos(f),n=M.wayn[f.w];let run=f.run,mv=0,h;
    if(f.stop>0){f.stop-=dt;h=Math.atan2(w.dx*f.d*(f.face||1),w.dz*f.d*(f.face||1))}else{mv=f.v;f.s+=f.d*mv*dt/w.l;if(f.s<.05||f.s>n-1.05){f.s=Math.max(.05,Math.min(n-1.05,f.s));f.d*=-1}h=Math.atan2(w.dx*f.d,w.dz*f.d)}
    let x=w.x+f.ex,z=w.z+f.ez;const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);
    // everybody jumps clear of a car that comes their way
    if(P.solid&&Math.abs(P.y-w.y)<4&&d<4+sp*1.15){const u=sp>1?[P.vx/sp,P.vz/sp]:[0,0],al=dx*u[0]+dz*u[1],s=dx*-u[1]+dz*u[0];if(d<3.2||sp>2.5&&al>-2.5&&Math.abs(s)<2.8+sp*.03){if(!(f.esc>0)||!f.sg){f.sg=s>=0?1:-1;const r=dirOk(x-(sp>1?u[1]:0)*f.sg*2.4,z+(sp>1?u[0]:0)*f.sg*2.4,w.y);if(!r&&dirOk(x+(sp>1?u[1]:0)*f.sg*2.4,z-(sp>1?u[0]:0)*f.sg*2.4,w.y))f.sg*=-1}f.esc=.9;const g=f.sg;f.gx=sp>1?-u[1]*g:dx/(d||1);f.gz=sp>1?u[0]*g:dz/(d||1);const ls=Math.abs(s);if(sp>1?Math.abs(al)<2.9+sp*.05&&s*g<1.45:d<2.1){const k=sp>1?1.5-s*g:2.12-d;f.ex+=f.gx*k;f.ez+=f.gz*k}}}
    if(f.esc>0){f.esc-=dt;f.stop=0;if(dirOk(w.x+f.ex+f.gx*.5,w.z+f.ez+f.gz*.5,w.y)){f.ex+=f.gx*6*dt;f.ez+=f.gz*6*dt}h=Math.atan2(f.gx,f.gz);run=true;mv=5}else{const l=Math.hypot(f.ex,f.ez);if(l>.02){const k=Math.min(l,1.5*dt)/l;if(l>.4){h=Math.atan2(-f.ex,-f.ez);mv=1.5}f.ex-=f.ex*k;f.ez-=f.ez*k}}
    f.x=w.x+f.ex;f.z=w.z+f.ez;let y=w.y;if(Math.hypot(f.ex,f.ez)>.5){const r=car.roadAt(f.x,f.z,w.y+1.4);y=Math.max(r>-1e8?r:-1e9,ground(f.x,f.z))}f.y=f.y===undefined?y:f.y+(y-f.y)*Math.min(1,dt*12);f.a=f.a===undefined?h:f.a+Math.atan2(Math.sin(h-f.a),Math.cos(h-f.a))*Math.min(1,dt*(f.esc>0?16:5));
    const cl=mv<.2?3:run?2:f.ph>5?0:1,c=body[f.g].cl[cl];if(cl!==f.cl){f.cl=cl}f.ph+=dt*(c.v?Math.max(.5,mv/c.v/f.h):1)}
  for(const b of body)b.I.count=0;
  for(const f of folk){const b=body[f.g],i=b.I.count++,c=b.cl[f.cl],q=(f.ph/c.t%1)*c.n,k=Math.floor(q);X.compose(v0.set(f.x,f.y,f.z),Q.setFromAxisAngle(UP,f.a),new V3(f.h,f.h,f.h));b.I.setMatrixAt(i,X);b.at.an.setXYZW(i,c.s+k%c.n,c.s+(k+1)%c.n,q-k,f.coat?1:0);['c1','c2','c3','c4'].forEach((n,j)=>b.at[n].setXYZ(i,f.col[j].r,f.col[j].g,f.col[j].b))}
  for(const b of body){b.I.instanceMatrix.needsUpdate=true;for(const n in b.at)b.at[n].needsUpdate=true}
}
let T=0,pop=null;
const api={racing:false,rides,BUS,models,sig:{S:SG,at:i=>sigS[i],n:nS},rival(i,sahin,col){const l=models.map((m,k)=>k).filter(k=>!models[k].bus&&!!models[k].sahin===sahin&&cars.filter(c=>c.m===k).length<models[k].cap),mi=l[(i*3+1)%l.length],c={m:mi,c:new THREE.Color(col),sp:0,pt:0,br:0,loose:0,vx:0,vz:0,w:0,n:0,L:models[mi].half[1]};cars.push(c);return c},cars,folk,boats,setNight(on){UN.value=on?1:0;for(const m of nightShow)m.visible=on;bulb.color.set(on?0xffd9a0:0xe9e4d6).multiplyScalar(on?3.2:1);if(!on)beam.count=0},quality(q){QL=q;if(!api.racing)cars.length=Math.min(cars.length,MAXC[q]);folk.length=Math.min(folk.length,MAXF[q])},
  step(dt,P){T+=dt;UT.value=T%3600;boatStep(dt,T);if(!P.far){if(!pop||Math.hypot(P.x-pop[0],P.z-pop[1])>260){for(let i=0;i<60;i++)spawnMan(P,true);for(let i=0;i<30;i++)if(!api.racing&&cars.length<MAXC[QL])spawnCar(P.x,P.z,true);while(folk.length>MAXF[QL])folk.pop()}pop=[P.x,P.z];people(dt,P);traffic(dt,P)}policeStep(dt,P);fairStep(dt,P)}};
return api;
}
