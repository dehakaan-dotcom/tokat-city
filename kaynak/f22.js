// The Jetta becomes an F-22 Raptor: a real aircraft, not a robot. Outline from the public figures (18.9 m long, 13.56 m span,
// 5.08 m high, wings swept 42 degrees, twin tails leaning 28 degrees), built at 0.6 of its size so that it fits Tokat's streets.
// robot.js runs the change and the effects; the flight model and the camera live here.
const RAPTOR=(()=>{
const K=.6,ZC=10.2,PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,tab=t=>z=>{if(z<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(z<=t[i][0]){const u=(z-t[i-1][0])/(t[i][0]-t[i-1][0]);return lerp(t[i-1][1],t[i][1],u*u*(3-2*u)*.5+u*.5)}return t[t.length-1][1]};
let T3,SK;
// grid surface in metres of the real aircraft; o = the bone's own place, uv from above (or given)
const grid=(f,nu,nv,o=[0,0,0],uvf)=>{const P=[],U=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const p=f(i/nu,j/nv),q=uvf?uvf(p):[p[0],p[2]];P.push((p[0]-o[0])*K,(p[1]-o[1])*K,(p[2]-o[2])*K);U.push(q[0]/14+.5,1-q[1]/19.2)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  // closed rings: join the normals of the seam
  const n=g.attributes.normal,p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e3)).join();const e=m.get(k)||m.set(k,[]).get(k);e.push(i)}for(const e of m.values())if(e.length>1){let x=0,y=0,z=0;const r=e[0];for(const i of e){const s=n.getX(i)*n.getX(r)+n.getY(i)*n.getY(r)+n.getZ(i)*n.getZ(r)<-.2?0:1;x+=n.getX(i)*s;y+=n.getY(i)*s;z+=n.getZ(i)*s}const l=Math.hypot(x,y,z)||1;for(const i of e)if(n.getX(i)*x+n.getY(i)*y+n.getZ(i)*z>.3*l)n.setXYZ(i,x/l,y/l,z/l)}
  const q=g.toNonIndexed();q.userData.uv=true;return q};
// body section: upper and lower halves meet in the sharp chine
const ring=(w,yc,yt,yb,nt,nb,v)=>{const a=v*2*PI,c=Math.cos(a),s=Math.sin(a),u=s>=0,n=u?nt:nb,h=u?yt-yc:yc-yb;return[w*Math.sign(c)*Math.abs(c)**(2/n),yc+Math.sign(s)*h*Math.abs(s)**(2/n)]};
const loft=(t,z0,z1,nu,nv,o,zf)=>grid((u,v)=>{const z=lerp(z0,z1,u),[x,y]=ring(t.w(z),t.yc(z),t.yt(z),t.yb(z),t.nt(z),t.nb(z),v);return[x,y,zf?zf(x,y,z,u):z]},nu,nv,o);
const NO={w:tab([[0,.02],[.3,.2],[1,.46],[2,.72],[3,.88],[4,1.02],[5,1.13],[6,1.22],[7.6,1.28],[8.6,1.2]]),yc:tab([[0,-.16],[2,-.1],[5,.02],[9,.1]]),yt:tab([[0,-.14],[.4,.04],[1,.2],[2,.41],[3,.53],[4,.66],[5.5,.8],[7,.9],[8.6,.9]]),yb:tab([[0,-.18],[.5,-.32],[1,-.42],[2,-.6],[3,-.73],[5,-.88],[8.6,-.92]]),nt:tab([[0,1.8],[2,1.55],[5,1.6],[8,2]]),nb:tab([[0,2],[3,1.9],[6,2.4]])};
const BO={w:tab([[6,1.98],[8,2.08],[12,2.12],[14,2.06],[15.5,1.86],[16.3,1.72]]),yc:tab([[6,.1],[16.3,.04]]),yt:tab([[6,.86],[8,.96],[11,.92],[14,.72],[16.3,.46]]),yb:tab([[6,-.96],[9,-1.02],[13,-.92],[15,-.66],[16.3,-.42]]),nt:tab([[6,1.5],[9,1.75],[13,2.2],[16.3,3]]),nb:tab([[6,4.5],[13,4],[16.3,4]])};
// flying surfaces: thin, with rounded front and sharp back; span coordinate s, chord 0..1
const plate=(le,te,s0,s1,th,o,at,ns=10,nc=12,uvf)=>grid((u,v)=>{const s=lerp(s0,s1,u),a=v*2,up=a<=1?1:-1,c=a<=1?a:2-a,L=le(s),E=te(s),h=th(s)*Math.sqrt(c)*(1-c)*2.6*(1-Math.max(0,(u-.94)/.06));return at(s,up*h,lerp(L,E,c))},ns,nc*2,o,uvf);
const hor=k=>(s,y,z)=>[k*s,y,z],LE=s=>7.3+(s-1.9)*.9,TE=s=>14.6-(s-1.9)*.306,HI=s=>TE(s)-(s<4.35?1.25:1.0);
const fL=h=>12.55+h*.42,fE=h=>h<.9?16.7+h*.45:17.1-(h-.9)*.52,fH=h=>lerp(fL(h),fE(h),.7),fuv=k=>p=>p[0]*k<-.002?[k*(3.2+(p[2]-12.5)*.05),.55+p[1]*.03]:[k*(3.1+(p[2]-12.5)*.72),.4+p[1]*1.1];
const sL=s=>14.9+(s-1.95)*.88,sE=s=>s<3.3?18.0+(s-1.95)*.62:18.84-(s-3.3)*.85;
function skin(THREE){ // two greys, panel lines with sawtooth edges, seen from above; the fins are drawn in the empty front corners
  const c=document.createElement('canvas'),W=1400,H=1920;c.width=W;c.height=H;const q=c.getContext('2d'),X=x=>(x/14+.5)*W,Z=z=>z/19.2*H;
  q.fillStyle='#8d949b';q.fillRect(0,0,W,H);
  const blob=(pts,f)=>{q.fillStyle=f;for(const m of[1,-1]){q.beginPath();pts.forEach(([x,z],i)=>i?q.lineTo(X(x*m),Z(z)):q.moveTo(X(x*m),Z(z)));q.closePath();q.fill()}};
  q.filter='blur(5px)';blob([[0,2.2],[.5,3],[.7,6],[1.3,7.4],[2.2,8.2],[4.4,10.2],[4.6,12],[3.4,12.4],[2.4,11.4],[1.5,12],[1.2,14],[0,14.6]],'#646b72');blob([[5.2,10.8],[6.9,12],[6.9,13.6],[5.3,13.4]],'#646b72');blob([[1.9,14.6],[3.2,15.6],[3.6,17],[2.6,18.6],[1.9,18]],'#6a7178');blob([[0,0],[1,0],[.8,1.5],[0,1.9]],'#757c83');q.filter='none';
  for(let i=0;i<2600;i++){q.fillStyle=Math.random()<.5?'#ffffff0a':'#0000000c';const r=Math.random()*26;q.fillRect(Math.random()*W,Math.random()*H,r,2+Math.random()*8)}
  q.strokeStyle='#30363cb0';q.lineWidth=1.7;const line=(...p)=>{for(const m of[1,-1]){q.beginPath();p.forEach(([x,z],i)=>i?q.lineTo(X(x*m),Z(z)):q.moveTo(X(x*m),Z(z)));q.stroke()}},saw=(x0,x1,z,n)=>{const p=[];for(let i=0;i<=n*2;i++)p.push([lerp(x0,x1,i/n/2),z+(i%2?.16:0)]);line(...p)};
  saw(0,.7,1.9,3);saw(0,1,2.9,4);line([.55,3],[.62,6.6],[0,7.2]);saw(0,2,7.6,7);line([.9,7.6],[1,12.2]);saw(0,2,9.4,7);saw(0,2.1,11.2,7);saw(0,2,13.2,6);line([1.95,7.4],[2.02,14.5]);line([.06,7.4],[.06,15.8]);line([1.35,13.2],[1.35,16]);line([1.2,9.4],[1.7,11.2]);
  line([2.4,8.2],[2.7,14]);line([3.4,9.1],[3.6,13.9]);line([4.36,10],[4.36,13.7]);line([5.4,10.9],[5.4,13.4]);line([2.1,8.3],[6.4,12.1]);line([2.1,12.3],[4.35,11.9],[6.5,12.4]);line([2.2,16],[4.3,17.2]);line([3,15.8],[3,18.4]);
  q.fillStyle='#4a5056';for(const m of[1,-1]){q.fillRect(X(m*1.55)-9,Z(9.9),18,30);q.fillRect(X(m*.6)-7,Z(12.4),14,44)}
  q.strokeStyle='#4d545acc';q.lineWidth=2;q.strokeRect(X(-.3),Z(9.7),X(.3)-X(-.3),Z(10.9)-Z(9.7));
  // fins: rudder line and the letters of the city
  for(const k of[1,-1]){const F=(z,h)=>[X(k*(3.1+(z-12.5)*.72)),Z(.4+h*1.1)];q.fillStyle='#747b82';q.fillRect(...F(k>0?12.3:17.6,0),X(k*3.1+3.82*1)-X(k*3.1),Z(3.7));q.strokeStyle='#30363cb0';q.beginPath();q.moveTo(...F(fH(0),0));q.lineTo(...F(fH(3),3));q.stroke();q.beginPath();q.moveTo(...F(13,.35));q.lineTo(...F(16.6,.35));q.stroke();
    q.save();const[x,y]=F(15.05,1.35);q.translate(x,y);q.scale(-1,-1);q.fillStyle='#2b3035';q.font='800 92px Arial';q.textAlign='center';q.fillText('TC',0,8);q.font='700 34px Arial';q.fillText('60 022',4,46);q.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const A={
kind:'jet',HIP:1.24,rear:[1.411,.325,.1,1.05],top:430,cruise:170,core:1.6,eye:2.2,camR:5.5,coreBone:'bod',coreScale:.3,gone:true,TO:3.3,BACK:2.6,hello:'F-22 hazır. Boşluk: kalkış',
trail:{bone:'wi',p:[4.85*K,.02,2.4*K]},
theme:{c1:[.15,.75,1.9],c2:[2.6,3.1,3.6],glow:[0x101418,0x8fd8ff],hot:'vec3(7.,3.,.8)',cold:'vec3(1.6,3.6,8.)',arc:[2,4.6,9],wave:'vec3(.9,1.25,1.7)',trail:[.42,.46,.5],light:0xff9a4a},
planes:[[2,-1.9],[2,-.84],[2,.41],[2,1.2],[2,2.2],[0,0],[0,.62],[0,-.62],[1,.8],[1,1.01]],
which(x,y,z){const k=x<0?'L':'R',X=Math.abs(x);if(z<-1.9)return'nose'+k;if(z<-.84)return(X<.62&&y>.8?'hood':'fend')+k;if(z>2.2)return'tail'+k;if(y>1.01&&z<1.2)return(z<.41?'wind':'roof')+k;if(z<.41)return'door'+k;if(z<1.2)return'rdor'+k;return(X<.62&&y>.8||y>1.01?'boot':'quar')+k},
mats(THREE,env){T3=THREE;const S=(o,e=1)=>{const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,...o});m.envMap=env;m.envMapIntensity=e;return m};SK=skin(THREE);
  return this.M=[S({map:SK,roughness:.4,metalness:.5}),S({color:0x2c2f33,roughness:.36,metalness:.9}),S({color:0x6b4a12,roughness:.06,metalness:.85,transparent:true,opacity:.82},1.6),S({color:0x050608,roughness:1,metalness:0},0),S({color:0x22262a,roughness:.7,metalness:.2})]},
skeleton(bone,{bn}){bone('bod',0,0,0,0);const B=(n,p,x,y,z,o=[0,0,0])=>bone(n,p,(x-o[0])*K,(y-o[1])*K,(z-o[2])*K);const C=[0,0,ZC];B('nos','bod',0,0,7.6,C);B('can','nos',0,.9,6.9,[0,0,7.6]);B('gN','bod',0,-.62,4.3,C);
  for(const[n,k]of[['L',-1],['R',1]]){const w=[k*1.9,.08,11];B('wi'+n,'bod',...w,C);B('fl'+n,'wi'+n,k*3.1,.08,HI(3.1),w);B('ai'+n,'wi'+n,k*5.3,.08,HI(5.3),w);const t=[k*1.72,.42,15];B('ta'+n,'bod',...t,C);bone('ru'+n,'ta'+n,0,1.5*K,(fH(1.5)-15)*K);B('st'+n,'bod',k*1.95,0,16.4,C);B('nz'+n,'bod',k*.72,.02,16.2,C);B('gM'+n,'bod',k*1.45,-.75,11.5,C)}
  for(const n in bn)bn[n].rotation.order='XYZ'},
home({basis,qe}){const S=k=>k<0?'L':'R',I=qe(0,0,0),f=(b,p,t0,tw=.5,amp=.9,s=.42)=>[b,p,I,s,t0,tw,amp];return{
  hood:k=>f('nos',[k*.2,0,-1.2],.1),nose:k=>f('nos',[k*.16,-.1,-2.2],.05,.5,.6,.34),fend:k=>f('bod',[k*.75,-.1,-1.6],.16,.5,1.1),wind:k=>f('can',[k*.12,-.15,-1.4],.2,.46,1,.3),roof:k=>f('bod',[k*.4,.1,-.6],.26,.5,1.2),
  door:k=>f('wi'+S(k),[k*.4,0,.1],.22,.52,1.5,.3),rdor:k=>f('wi'+S(k),[k*.3,0,.9],.28,.52,1.6,.3),quar:k=>f('bod',[k*.8,-.1,1.2],.14,.5,1),boot:k=>f('bod',[k*.4,0,1.6],.1,.5,1),tail:k=>f('nz'+S(k),[0,0,-.4],.05,.5,.8,.3)}},
// the car's own wheels are the landing gear: the front pair on the nose leg, one each on the main legs
wheel(i,k,qe){return i<2?['gN',[k*.13,-.62,0],qe(0,0,0),.62,.12,.5,.7]:['gM'+(k<0?'L':'R'),[k*.1,-.52,0],qe(0,0,0),.84,.06,.5,.8]},
frame({piece,ob,cy}){const Z=(x,y,z)=>[x,y,z],C=[0,0,ZC];
  piece('nos',[[loft(NO,0,8.6,44,40,[0,0,7.6]),5]],[0,.6,-1.2],.1,.5,.2);
  piece('nos',[[ob(.4,.02,.02,.004),6,0,.2*K,-5.6*K]],[0,.6,-1.4],.2,.4,.3);
  // canopy: one piece, gold tint, with the seat and a dark sill inside
  piece('can',[[grid((u,v)=>{const z=lerp(2.75,6.95,u),b=Math.sin(PI*Math.min(1,u<.42?u/.84:.5+(u-.42)/1.16))**.8,w=.56*b**.7+.01,a=PI*v,y0=NO.yt(z)-.12;return[Math.cos(a)*w,y0+(.1+.68*b)*Math.sin(a)**.9,z]},30,20,[0,.9,6.9]),7]],[0,1.1,0],.34,.42,.6);
  piece('can',[[ob(.5*K,1.0*K,.18*K,.03),9,0,-.3*K,-1.75*K,.28],[ob(.34*K,.3*K,.26*K,.05),9,0,.2*K,-1.95*K],[ob(.5*K,.1*K,.4*K,.04),9,0,-.33*K,-3.2*K]],[0,1,.1],.3,.42,.4);
  // body with the two raked intakes at its front
  const rk=(x,y,z,u)=>z+Math.max(0,1-u*5)*(.55*Math.max(0,Math.abs(x)-1.1)+.75*(.5-y*.55));
  piece('bod',[[loft(BO,6,16.3,46,52,C,rk),5]],[0,.55,.3],.06,.52,.1);
  piece('bod',[[grid((u,v)=>{const[x,y]=ring(BO.w(7.6)*.97,.1,.8,-.95,1.5,4.5,v);return[x*u,.0+y*u,7.75]},3,40,C),8],[grid((u,v)=>{const[x,y]=ring(BO.w(15),.05,.5,-.6,3,4,v);return[x*u*.9,y*u*.9,16.05]},3,30,C),8]],[0,.5,.2],.1);
  piece('bod',[[ob(.5*K,.42*K,1.5*K,.06,.8,.5),6,0,.02*K,(16.6-ZC)*K]],[0,.5,1.8],.1);
  for(const[n,k]of[['L',-1],['R',1]]){const w=[k*1.9,.08,11],at=(s,y,z)=>[k*s,.08+y,z];
    piece('wi'+n,[[plate(LE,s=>s>6.45?lerp(HI(6.45),TE(s),1):HI(s),1.7,6.78,s=>lerp(.17,.05,(s-1.7)/5.1),w,at,16,12),5]],[k*.7,.6,.2],.2,.5,.5);
    piece('wi'+n,[[plate(s=>LE(s)-.03,s=>LE(s)+.42,2.1,6.6,s=>lerp(.07,.035,(s-2)/4.8),w,at,10,6),6]],[k*.7,.6,-.4],.3,.45,.7);
    piece('fl'+n,[[plate(HI,TE,2.05,4.28,()=>.055,[k*3.1,.08,HI(3.1)],at,6,8),5]],[k*.7,.6,.8],.3,.45,.7);
    piece('ai'+n,[[plate(HI,TE,4.42,6.4,()=>.04,[k*5.3,.08,HI(5.3)],at,6,8),5]],[k*.7,.6,1],.36,.45,.9);
    const up=(h,x,z)=>[x,h,z];
    piece('ta'+n,[[plate(fL,h=>h>2.75?fE(h):fH(h),0,3.05,h=>.1-.02*h,[0,0,15],up,12,10,fuv(k)),5]],[k*.5,.8,1.5],.24,.5,.6);
    piece('ta'+n,[[plate(h=>fL(h)-.012,h=>fE(h)+.012,2.72,3.07,()=>.05,[0,0,15],up,4,10,fuv(k)),2]],[k*.5,.9,1.5],.3,.48,.7);
    piece('ru'+n,[[plate(fH,fE,.36,2.7,()=>.05,[0,1.5,fH(1.5)],up,8,8,fuv(k)),5]],[k*.5,.8,1.8],.3,.48,.7);
    piece('st'+n,[[plate(sL,sE,1.9,4.45,s=>.075,[k*1.95,0,16.4],(s,y,z)=>[k*s,y,z],12,10),5]],[k*.6,.5,2],.16,.5,.7);
    piece('bod',[[ob(.36*K,.4*K,3*K,.05,.8,.75),5,k*1.72*K,.0,(15.7-ZC)*K]],[k*.6,.5,1.8],.12,.5,.3);
    // two-dimensional nozzle: side walls and the two ramps that steer the thrust
    piece('nz'+n,[[ob(.07*K,.62*K,1.3*K,.02,1,1),6,-.5*K,0,.45*K],[ob(.07*K,.62*K,1.3*K,.02,1,1),6,.5*K,0,.45*K],[grid((u,v)=>[lerp(-.5,.5,v),lerp(.4,.2,u*u),lerp(-.3,1.35-.35*Math.abs(v*2-1),u)],6,6),6],[grid((u,v)=>[lerp(-.5,.5,v),-lerp(.4,.2,u*u),lerp(-.3,1.35-.35*Math.abs(v*2-1),u)],6,6),6],[ob(.96*K,.7*K,.04,.01),8,0,0,-.2*K]],[k*.4,.45,2],.08,.5,.5);
    piece('gM'+n,[[cy(.05,.66*K*1.5,'y'),1,0,-.26,0],[cy(.03,.5,'y'),1,0,-.2,.16,.55],[ob(.03,.5,.34,.01),5,k*.13,-.12,0]],[k*.5,.4,1.2],.05)}
  piece('gN',[[cy(.045,.74,'y'),1,0,-.28,0],[cy(.026,.6,'y'),1,0,-.2,.2,.62],[cy(.03,.2,'x'),1,0,-.62,0],[ob(.1,.05,.05,.01),3,0,-.3,-.07]],[0,.4,-1],.08);
  return[]},
pose(X){const{b,bn,root,tilt,dt,st,k,ss,sm}=X,d=b.d||(b.d=A.fresh());b.t+=dt;A.X=X;const mor=st!=='bot',u=mor?k:1;
  const g=mor?(b.fk>.5&&b.air?0:ss(.4,.72,k)):d.gear;d.gs=mor?Math.max(g,st==='back'?0:g):sm(d.gs,g,dt*2.6);
  if(mor){d.p=sm(d.p,0,dt*5);d.r=sm(d.r,0,dt*5);d.cv=0;d.rv=0}
  root.position.set(b.x,b.y,b.z);root.rotation.y=b.a;const bob=b.fly?Math.sin(b.t*1.3)*.05:0;tilt.position.set(0,A.HIP+bob-(mor?0:d.sq),0);tilt.rotation.set(d.p+d.cv-(b.fly?0:d.nod),0,d.r+d.rv);
  const un=ss(.42,.86,u),nz=ss(.22,.7,u);bn.nos.position.z=(7.6-ZC)*K+(1-nz)*1.9;bn.can.rotation.x=(1-ss(.72,.95,u))*.75;
  const pc=cl(d.ps,-1,1),rc=cl(d.rs,-1,1);
  for(const[n,s]of[['L',-1],['R',1]]){bn['wi'+n].rotation.set(0,-s*(1-un)*.95,s*(1-un)*1.35);bn['wi'+n].position.x=s*lerp(.55,1.9,ss(.3,.75,u))*K;
    bn['fl'+n].rotation.x=-(d.gs*b.fk*.45+pc*-.16+rc*s*.3+d.brk*(.5))*1;bn['ai'+n].rotation.x=-(rc*s*.42-d.brk*.5);
    bn['ta'+n].rotation.set(0,0,-s*lerp(-1.25,.489,ss(.5,.9,u)));bn['ru'+n].rotation.y=-b.tn*.22+s*d.brk*.45;
    bn['st'+n].rotation.set(pc*.42+rc*s*.24,0,s*(1-un)*.8);bn['nz'+n].rotation.x=-cl(d.vt*.75+pc*.36+rc*s*.12,-.8,.8);
    const G=Math.max(.001,d.gs),q=bn['gM'+n];q.scale.setScalar(G<.03?.001:lerp(.5,1,G));q.rotation.set(0,0,s*(1-G)*1.5)}
  const G=Math.max(.001,d.gs);bn.gN.scale.setScalar(G<.03?.001:lerp(.5,1,G));bn.gN.rotation.set(-(1-G)*1.5,b.fly?0:b.tn*.4,0);
  root.updateMatrixWorld(true)},
fresh:()=>({p:0,r:0,cv:0,rv:0,gear:1,gs:1,ps:0,rs:0,brk:0,vt:0,sq:0,nod:0,ab:0,g:1,cob:0,rol:0,rs0:0,auto:0,hot:0,vw:0,boom:0,sm:false,fl:0,snd:0,msg:0,land:0}),
// ---------------------------------------------------------------- effects of its own
init(C){const{THREE,S,bn}=C;A.C=C;C.b.d=A.fresh();
  const base='varying vec2 u;varying vec3 vN,vE;void main(){u=uv;vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vE=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',tail='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',ns='float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
  // afterburner: flat plume with standing shock diamonds
  A.uF={k:{value:0},t:{value:0}};const fm=(o,i)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:A.uF,vertexShader:base,fragmentShader:'varying vec2 u;varying vec3 vN,vE;uniform float k,t;'+ns+'void main(){float l=u.y,f=pow(abs(dot(normalize(vN),vE)),1.3);float d=pow(.5+.5*cos(l*31.-1.2),5.)*exp(-l*2.2);float n=.75+.5*n2(vec2(u.x*9.,l*7.-t*26.));float a=pow(1.-l,1.5)*n*k*f;vec3 c='+(i?'mix(vec3(2.4,2.1,3.2),vec3(3.4,1.5,.35),smoothstep(.0,.5,l))*(1.+3.5*d)':'mix(vec3(.5,.55,2.4),vec3(1.9,.55,.12),smoothstep(.05,.55,l))')+';gl_FragColor=vec4(c*a*'+o+',1.);'+tail});
  A.fl=[];for(const n of['L','R'])for(const[r,l,m]of[[.36,5.4,fm('.85',0)],[.2,4.3,fm('1.25',1)]]){const g=new THREE.CylinderGeometry(1,1,1,20,24,true);g.rotateX(PI/2);g.translate(0,0,.5);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const z=p.getZ(i),w=(1-z*.72)*(1+.12*Math.sin(z*30)*(1-z));p.setXYZ(i,p.getX(i)*r*1.12*w,p.getY(i)*r*.62*w,z);uv.setY(i,z)}const q=new THREE.Mesh(g,m);q.position.set(0,0,1.2*K);q.frustumCulled=false;q.renderOrder=4;q.visible=false;q.userData.l=l;bn['nz'+n].add(q);A.fl.push(q)}
  // glow at the nozzle mouth
  A.gl=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});for(const n of['L','R']){const q=new THREE.Mesh(new THREE.PlaneGeometry(.9*K,.5*K),A.gl);q.position.set(0,0,.3*K);bn['nz'+n].add(q)}
  // condensation over the wings in hard turns, and the cone at the speed of sound
  A.uV={k:{value:0},t:{value:0}};const vm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...A.uV,c:A.uC={value:.9}},vertexShader:base,fragmentShader:'varying vec2 u;uniform float k,t,c;'+ns+'void main(){float n=n2(vec2(u.x*9.,u.y*5.-t*9.))*.6+n2(vec2(u.x*23.,u.y*11.-t*17.))*.4;float a=smoothstep(.0,.25,u.y)*smoothstep(1.,.45,u.y)*smoothstep(0.,.12,u.x)*smoothstep(1.,.7,u.x);gl_FragColor=vec4(vec3(c),clamp(a*(n*1.5-.25)*k,0.,.85));'+tail});
  A.vp=[];for(const[n,k]of[['L',-1],['R',1]])for(const h of[.22,.42]){const g=grid((a,v)=>{const s=lerp(1.75,6.2,a);return[k*s,.08+h*Math.sin(PI*Math.min(1,v*1.2+.1))+.05,lerp(LE(s)+.2,TE(s)+1.6,v)]},12,10,[k*1.9,.08,11]);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i))/K+1.9,z=p.getZ(i)/K+11;uv.setXY(i,(x-1.75)/4.45,cl((z-LE(x)-.2)/(TE(x)+1.4-LE(x)),0,1))}const q=new THREE.Mesh(g,vm);q.frustumCulled=false;q.renderOrder=6;q.visible=false;bn['wi'+n].add(q);A.vp.push(q)}
  A.uM={k:{value:0},t:A.uV.t,c:A.uC};const cg=new THREE.CylinderGeometry(1,1,1,48,20,true);cg.rotateX(PI/2);{const p=cg.attributes.position,uv=cg.attributes.uv;for(let i=0;i<p.count;i++){const z=p.getZ(i)+.5,r=.25+3.3*Math.pow(z,.62);p.setXYZ(i,p.getX(i)*r,p.getY(i)*r,z*3.1-1.2);uv.setY(i,z)}cg.computeVertexNormals()}
  A.cone=new THREE.Mesh(cg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:A.uM,vertexShader:base,fragmentShader:'varying vec2 u;varying vec3 vN,vE;uniform float k,t,c;'+ns+'void main(){float n=n2(vec2(u.x*40.,u.y*4.-t*14.))*.5+n2(vec2(u.x*14.,u.y*9.-t*20.))*.5;float e=pow(1.-abs(dot(normalize(vN),vE)),1.2);float a=smoothstep(.0,.5,u.y)*smoothstep(1.,.86,u.y)*(.25+.9*e)*(.45+n);gl_FragColor=vec4(vec3(c),clamp(a*k,0.,.9));'+tail}));A.cone.frustumCulled=false;A.cone.renderOrder=6;A.cone.visible=false;bn.bod.add(A.cone);
  // navigation lights and strobes
  A.nav=[[0xff2a1a,-1],[0x1aff5a,1]].map(([c,k])=>{const m=new THREE.MeshBasicMaterial({color:c,fog:false}),q=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),m);q.position.set(k*4.86*K,0,1.4*K);bn[k<0?'wiL':'wiR'].add(q);return m});
  A.strobe=new THREE.MeshBasicMaterial({color:0xffffff,fog:false});{const q=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),A.strobe);q.position.set(0,.98*K,-.6*K);bn.bod.add(q)}
  // coloured smoke: puffs left standing in the air
  const N=A.N=2400,P=new Float32Array(N*3),Q=new Float32Array(N*4),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('q',new THREE.BufferAttribute(Q,4).setUsage(THREE.DynamicDrawUsage));
  A.S={P,Q,g,n:0,m:new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800},T:{value:0},c:A.uC},vertexShader:'attribute vec4 q;varying vec3 a;varying float s;uniform float h,T;void main(){float t=(T-q.x)/q.y;vec3 w=position;float n=fract(float(gl_VertexID)*.618);w+=vec3(sin(n*40.),.35,cos(n*70.))*t*q.y*.22;vec4 p=modelViewMatrix*vec4(w,1.);bool on=t>=0.&&t<1.&&q.y>0.;a=vec3(q.w,on?pow(1.-t,1.25):0.,0.);s=n;gl_PointSize=on?min(260.,q.z*(1.+3.6*pow(t,.6))*h/max(1.,-p.z)):0.;gl_Position=on?projectionMatrix*p:vec4(2.,2.,2.,1.);}',fragmentShader:'varying vec3 a;varying float s;uniform float c;'+ns+'void main(){vec2 v=gl_PointCoord-.5;float d=length(v)*2.,n=n2(v*5.+s*90.);float k=smoothstep(1.,.2,d+(n-.5)*.6)*a.y*.62;if(k<.01)discard;vec3 l=a.x<.5?vec3(.93):a.x<1.5?vec3(.86,.03,.05):vec3(.8,.8,.78);gl_FragColor=vec4(l*c*(.82+.35*n)*(1.1-.3*gl_PointCoord.y),k);'+tail})};
  A.S.mesh=new THREE.Points(g,A.S.m);A.S.mesh.frustumCulled=false;A.S.mesh.renderOrder=5;A.S.mesh.visible=false;S.add(A.S.mesh);
  // flares
  A.FL=Array.from({length:16},()=>({t:9,x:0,y:0,z:0,vx:0,vy:0,vz:0,e:0}));const fp=new Float32Array(48),fq=new Float32Array(16),fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fp,3));fg.setAttribute('q',new THREE.BufferAttribute(fq,1));
  A.fm=new THREE.Points(fg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{h:A.S.m.uniforms.h},vertexShader:'attribute float q;varying float a;uniform float h;void main(){a=q;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=q<=0.?0.:clamp(2.6*h/max(1.,-p.z),3.,190.);gl_Position=projectionMatrix*p;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4((vec3(9.,7.5,5.)*pow(max(0.,1.-d*3.2),2.)+vec3(2.6,1.1,.3)*pow(max(0.,1.-d),3.))*a,1.);'+tail}));A.fm.frustumCulled=false;A.fm.visible=false;A.fm.renderOrder=6;S.add(A.fm);A.fp=fp;A.fq=fq;},
smoke(x,y,z,l,s,c){const S=A.S,i=S.n++%A.N;S.P.set([x,y,z],i*3);S.Q.set([A.T,l,s,c],i*4);S.dirty=true;S.last=A.T+l},
fx(dt){const C=A.C,b=C.b,d=b.d,st=C.st,on=st!=='car',nk=C.dark();A.T=(A.T||0)+dt;A.uF.t.value=A.T%60;A.uV.t.value=A.T%60;A.uC.value=lerp(.92,.13,nk);A.S.m.uniforms.T.value=A.T;A.S.m.uniforms.h.value=innerHeight*C.o.R.getPixelRatio()/(2*Math.tan(C.cam.fov*PI/360));
  const mor=st==='to'||st==='back',ig=mor?C.ss(.78,.92,C.k)*(st==='to'?1.6-.9*C.ss(.92,1,C.k):.5):0,dry=mor?ig*.7:lerp(.16,.42,cl(d.thr||0,0,1)),k=on?Math.max(dry,d.ab*1.0,d.vt*.8):0;A.uF.k.value=k*lerp(1.25,1,nk);
  for(const f of A.fl){f.visible=k>.03;const l=f.userData.l*K*lerp(.18,1,cl(Math.max(d.ab,d.vt*.6,ig>1?.8:0),0,1))*(.93+.07*Math.sin(A.T*77));f.scale.set(1,1,l)}A.gl.color.setRGB(3.4*k,1.3*k,.4*k);
  const v=on&&st==='bot'?cl((d.g-4.6)/3.4,0,1)*(b.fly?1:0):0;d.vw=C.sm(d.vw,v,dt*5);A.uV.k.value=d.vw*1.05;for(const p of A.vp)p.visible=d.vw>.02;
  const ma=b.w/340,cn=on&&b.fly?Math.exp(-(((ma-1.0)/.045)**2)):0;d.cn=Math.max(d.boom===1&&b.fly?Math.max(0,1-(d.bt=(d.bt||0)+dt)/1.3):(d.bt=0),C.sm(d.cn||0,cn,dt*7));A.uM.k.value=d.cn*.95;A.cone.visible=d.cn>.02;
  const bl=(A.T*1.05)%1<.07;A.strobe.color.setScalar(on?bl?9:.25:0);A.nav[0].color.setRGB(3,.12,.06);A.nav[1].color.setRGB(.08,3,.4);
  // smoke lines are laid by distance so that they stay even at any speed
  if(d.sm&&st==='bot'){const V=C.v3;V.set(0,0,0).applyMatrix4(C.bn.bod.matrixWorld);const L=d.lp;A.px=V.x;A.py=V.y;A.pz=V.z;if(L){const s=Math.hypot(V.x-L[0],V.y-L[1],V.z-L[2]);d.ds=(d.ds||0)+s;const gap=Math.max(1.6,s/5);while(d.ds>gap){d.ds-=gap;const u=1-Math.min(1,d.ds/Math.max(s,.001));for(const[n,c]of[['wiL',1],['wiR',1],['bod',0]]){V.set(n==='bod'?0:(n==='wiL'?-1:1)*2.6*K,0,n==='bod'?6.5*K:3.4*K).applyMatrix4(C.bn[n].matrixWorld);A.smoke(V.x+(L[0]-A.px)*(1-u),V.y+(L[1]-A.py)*(1-u),V.z+(L[2]-A.pz)*(1-u),11,1.5,c)}}}d.lp=[A.px,A.py,A.pz]}else d.lp=null;
  let any=false;for(let i=0;i<16;i++){const f=A.FL[i];if(f.t>3.4){A.fq[i]=0;continue}any=true;f.t+=dt;f.vy-=9*dt;const q=Math.exp(-dt*.9);f.vx*=q;f.vz*=q;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;A.fp.set([f.x,f.y,f.z],i*3);A.fq[i]=(f.t<.05?.3:1)*Math.min(1,(3.4-f.t)*1.4)*(.8+.2*Math.random());f.e+=dt;if(f.e>.035){f.e=0;A.smoke(f.x,f.y,f.z,4.5,.8,2)}}
  A.fm.visible=any;if(any){A.fm.geometry.attributes.position.needsUpdate=A.fm.geometry.attributes.q.needsUpdate=true}
  if(A.S.dirty){A.S.dirty=false;A.S.g.attributes.position.needsUpdate=A.S.g.attributes.q.needsUpdate=true}A.S.mesh.visible=A.T<(A.S.last||0);
  A.sound(on&&st==='bot'?1:mor?C.ss(.7,.95,C.k)*.8:0,d,b);A.hud(st==='bot')},
get busy(){return A.T<(A.S?.last||0)||A.FL.some(f=>f.t<3.4)||A.snOn},
sound(v,d,b){A.C.snd((A1,m,t,au)=>{let j=A.j;if(!j||j.au!==au){const lp=(ty,f,q)=>{const s=A1.createBufferSource(),b=A1.createBiquadFilter(),g=A1.createGain();s.buffer=au.nb;s.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(m);s.start();return[b,g]},w=[1,1.503].map(r=>{const o=A1.createOscillator(),g=A1.createGain();o.type='sawtooth';g.gain.value=0;o.connect(g);const f=A1.createBiquadFilter();f.type='bandpass';f.Q.value=6;f.frequency.value=3000;g.connect(f).connect(m);o.start();return[o,g,f,r]});j=A.j={au,ro:lp('lowpass',300,.7),hs:lp('bandpass',2400,.5),ab:lp('lowpass',140,1.4),w}}
  const S=(p,x,k=.08)=>p.setTargetAtTime(x,t,k),th=d.thr||0,ab=Math.max(d.ab,d.vt*.8);A.snOn=v>.01;S(j.ro[1].gain,v*(.28+th*.3+ab*.3));S(j.ro[0].frequency,260+th*620+ab*500+b.w*1.2);S(j.hs[1].gain,v*(.05+th*.07+cl(b.w/430,0,1)*.13));S(j.hs[0].frequency,1500+b.w*6);S(j.ab[1].gain,v*ab*1.5);for(const[o,g,f,r]of j.w){S(o.frequency,(900+th*1500)*r,.3);S(f.frequency,(1400+th*1900)*r,.3);S(g.gain,v*(.05-ab*.03)*(r>1?.6:1))}})},
boomSnd(low){const C=A.C;C.snd((a,m,t)=>{for(const o of[0,.13]){C.tone(a,m,t+o,.8,62,20,2.4);C.noise(a,m,t+o,.9,700,.6,1.9,'lowpass',60)}if(low){ // parked cars below answer with their alarms
  for(let c=0;c<3;c++){const f=[820,1040,660][c],t0=t+.7+c*.55;for(let i=0;i<9;i++){C.tone(a,m,t0+i*.42,.18,f,f*1.02,.055/(1+c*.5),'square');C.tone(a,m,t0+i*.42+.2,.16,f*.76,f*.77,.05/(1+c*.5),'square')}}}})},
// ---------------------------------------------------------------- flight
trick(n){const C=A.C,b=C.b,d=b.d;if(C.st!=='bot')return;if(n==='smoke'){d.sm=!d.sm;C.toast(d.sm?'Kırmızı beyaz duman açık':'Duman kapalı');return}
  if(n==='flare'){if(!b.fly)return C.toast('Işık fişekleri havada atılır');if(d.fl<=0)d.fl=8;return}
  if(!b.fly)return C.toast('Önce havalan');if(n==='left'||n==='right'){if(!d.rol&&!d.cob){d.rol=n==='left'?1:-1;d.rt=0;C.snd((a,m,t)=>C.noise(a,m,t,.8,500,.7,.8,'bandpass',1600))}return}
  if(n==='cobra'&&!d.cob&&!d.rol){if(b.alt<25)return C.toast('Kobra için biraz yüksel');if(b.w>260)return C.toast('Kobra için yavaşla: S');d.cob=.001;d.p=cl(d.p,-.1,.1)}},
live(dt,i){const C=A.C,{b,THREE}=C,d=b.d,h=i.h>0,edge=h&&!d.wh;d.wh=h;const gr=C.flo(b.x,b.z,b.y+1);
  if(!d.on){d.on=1;b.w=Math.hypot(b.vx,b.vz);d.sm=false;if(b.air){b.fly=true;d.vt=1}}
  const f0=[-Math.sin(b.a),-Math.cos(b.a)];b.tn=C.sm(b.tn,i.s,dt*(b.fly?4:6));d.ab=C.sm(d.ab,i.n&&(i.t||b.fly)?1:0,dt*4);d.thr=C.sm(d.thr||0,i.t?1:i.b?.05:b.fly?.45:.1,dt*2.5);d.brk=C.sm(d.brk,i.b&&b.w>20?1:0,dt*4);d.vt=Math.max(0,d.vt-dt*.75);b.boost=C.sm(b.boost,d.ab*cl(b.w/120,.15,1),dt*3);
  if(!b.fly){ // on its wheels: taxi, take-off run, or straight up on vectored thrust when there is no room
    const tv=i.t?i.n?115:88:i.b?(b.w>1?0:-5):0;b.w+=cl(tv-b.w,-(i.b?26:5)*dt,(i.n?34:19)*dt);b.a+=b.tn*cl(b.w/7,-1,1)*(1.15/(1+Math.abs(b.w)/38))*dt;b.vx=C.sm(b.vx,-Math.sin(b.a)*b.w,1-Math.exp(-dt*9));b.vz=C.sm(b.vz,-Math.cos(b.a)*b.w,1-Math.exp(-dt*9));
    const hit=C.move(dt,1.5);if(hit>3){b.w*=.4;C.sh(Math.min(2,hit*.06));C.thump(.8)}else if(hit>.5)b.w=Math.min(b.w,Math.hypot(b.vx,b.vz)+1);
    const g=C.flo(b.x,b.z,b.y+.4);if(b.y-g>1.2){b.vy-=20*dt;b.y+=b.vy*dt;if(b.w>30){b.fly=true}if(b.y<=g){b.y=g;C.thump(1);b.vy=0}}else{b.y=C.sm(b.y,g,1-Math.exp(-dt*16));b.vy=0}
    const s=Math.sin(b.a),c=Math.cos(b.a),H=q=>C.flo(b.x-s*q,b.z-c*q,b.y+.6);d.p=C.sm(d.p,cl(Math.atan((H(3.2)-H(-1.2))/4.4),-.3,.3),dt*7);d.r=C.sm(d.r,0,dt*6);d.nod=C.sm(d.nod,cl((tv-b.w)*-.0006,-.02,.03),dt*3);d.gear=1;d.ps=C.sm(d.ps,b.w>50?.5:0,dt*3);d.rs=b.tn*.5;d.g=1;b.air=false;
    if(edge||b.w>84){const v=b.w;b.fly=b.air=true;d.vt=v<45?1.35:.25;b.vy=v<45?9:5;d.p=.1;d.up=v<45?1.5:.9;C.shock(b.x,b.y+.25,b.z,v<45?16:9,1,1);C.sh(1.4);for(let j=0;j<22;j++)C.car.puff(b.x+C.rnd(-4,4),b.y+.2,b.z+C.rnd(-4,4),.8);C.snd((a,m,t)=>C.noise(a,m,t,1.4,160,.8,1.5,'lowpass',1500));C.toast(v<45?'Dikey kalkış':'Kalkış')}
  }else{
    if(!d.auto&&!C.inside(b.x+b.vx*3.2+f0[0]*60,b.z+b.vz*3.2+f0[1]*60)){let q=Math.atan2(b.x-0,b.z+0)-b.a;q=Math.atan2(Math.sin(q),Math.cos(q));d.auto=q>0?1:-1;C.toast('Haritanın sınırı, uçak geri dönüyor')}else if(d.auto){let q=Math.atan2(b.x,b.z)-b.a;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<.25)d.auto=0}
    const au=d.auto,tn=au||b.tn,tv=au?150:d.up>0?130:i.t?i.n?430:175:i.b?48:i.n?300:110;let ac=(i.n&&!au?64:30);b.w+=cl(tv-b.w,-(i.b||au?46:20)*dt,(d.up>0?46:ac)*dt);d.up=Math.max(0,(d.up||0)-dt);
    // attitude: the stick asks for a rate, letting go levels the wings and the nose, and a half loop rolls out by itself
    const rt=Math.min(1.35,(d.ab>.5?150:130)/Math.max(60,b.w)),pr=Math.min(1.5,190/Math.max(80,b.w)),hz=Math.cos(d.p);
    if(d.cob){const t=d.cob+=dt,c=t<.75?C.ss(0,.75,t):t<1.35?1:1-C.ss(1.35,2.5,t);d.cv=c*2.0;b.w+=cl(46-b.w,-75*dt,0)*c;if(t>2.5){d.cob=0;d.cv=0}}
    if(d.rol){d.rt+=dt/.95;d.rv=d.rol*2*PI*C.ss(0,1,d.rt);if(d.rt>=1){d.rol=0;d.rv=0}}
    let want=0;if(d.up>0)want=.36;const x=i.x>0;
    if(h&&!(d.up>.3)&&!au){d.p+=pr*dt;d.ps=C.sm(d.ps,1,dt*6)}else if(x&&!au){const lo=-Math.min(1.1,.12+b.alt/110);d.p=d.p>lo?Math.max(lo,d.p-pr*dt):C.sm(d.p,lo,dt*4);d.ps=C.sm(d.ps,-.8,dt*6)}
    else{if(d.p>PI/2){d.p=PI-d.p;b.a+=PI;d.r+=PI;C.turned()}d.p=C.sm(d.p,want,1-Math.exp(-dt*1.5));d.ps=C.sm(d.ps,Math.abs(b.tn)*.35,dt*4)}
    if(d.p>1.5*PI)d.p-=2*PI;b.a+=tn*rt*(hz>=0?1:-1)*Math.max(.35,Math.abs(hz))*dt;
    d.r=Math.atan2(Math.sin(d.r),Math.cos(d.r));d.r=C.sm(d.r,tn*(au?.9:1.22)*(Math.abs(d.p)>PI/2?.4:1),1-Math.exp(-dt*3.4));d.rs=C.sm(d.rs,cl(tn*1.22-d.r,-1,1)+(d.rol||0),dt*8);
    // the ground: look ahead and lift the nose, or settle on the wheels when X is held at landing speed
    const gn=C.flo(b.x,b.z,b.y+1),ld=x&&b.w<128&&b.y-gn<70,mg=ld?0:x?3.5:7;d.land=ld;let need=-9;for(const q of[.35,.8,1.4,2.1]){const X2=b.x+b.vx*q,Z2=b.z+b.vz*q,D=Math.max(8,Math.hypot(b.vx,b.vz)*q),g2=C.flo(X2,Z2,b.y+30);need=Math.max(need,Math.atan2(g2+mg-b.y,D))}
    if(!ld&&d.p<need&&d.p>-1.4)d.p=Math.min(need,d.p+dt*3.2);if(b.y>gr+2600&&d.p>0&&d.p<PI/2)d.p=C.sm(d.p,0,dt*3);
    if(ld){const a=b.y-gn;d.p=C.sm(d.p,a<14?.07:-.12,dt*4);b.w+=cl(58-b.w,-30*dt,0)}
    const cp=Math.cos(d.p),w=b.w,kk=1-Math.exp(-dt*(d.cob?.8:5.5)),vy=ld?-Math.max(1.3,Math.min(15,(b.y-gn)*.65)):Math.sin(d.p)*w+(d.vt>0?d.vt*7:0);const ox=b.vx,oy=b.vy,oz=b.vz;b.vx=C.sm(b.vx,-Math.sin(b.a)*cp*w,kk);b.vz=C.sm(b.vz,-Math.cos(b.a)*cp*w,kk);b.vy=C.sm(b.vy,vy,kk);
    const G=Math.hypot(b.vx-ox,b.vy-oy+9.81*dt,b.vz-oz)/dt/9.81;d.g=C.sm(d.g,Math.min(9.5,d.cob?6.5:G*.72+.28),dt*5);
    if(b.y-C.ground(b.x,b.z)>150&&C.inside(b.x+b.vx*dt,b.z+b.vz*dt)){b.x+=b.vx*dt;b.z+=b.vz*dt;C.safe()}else{const hit=C.move(dt,1.5);if(hit>8){b.w=Math.max(45,b.w*.55);d.p=Math.max(d.p,.6);b.vy=Math.max(b.vy,14);C.sh(2.4);C.thump(1.2);C.spark(C.v3.set(b.x,b.y+1.2,b.z).clone(),40,9,false,b.vx*.2,3,b.vz*.2);C.snd((a,m,t)=>C.noise(a,m,t,.5,900,1,1.4,'bandpass',200))}}
    b.y+=b.vy*dt;const g=C.flo(b.x,b.z,b.y+1.5);if(b.y<=g+.02){b.y=g;if(ld){b.fly=b.air=false;d.p=Math.max(0,d.p);C.thump(.7);C.sh(.7);for(let j=0;j<14;j++)C.car.puff(b.x+C.rnd(-1.4,1.4),g+.2,b.z+C.rnd(-1.4,1.4),.8);C.snd((a,m,t)=>C.noise(a,m,t,.35,1500,2,.8));C.toast('İniş tamam');b.vy=0;d.vt=0}else{b.vy=Math.max(b.vy,6);d.p=Math.max(d.p,.12)}}
    d.gear=ld||d.vt>.9||x&&b.w<150&&b.y-gn<60?1:0;
    const ma=b.w/340;if(ma>1&&!d.boom){d.boom=1;const low=b.alt<260;C.shock(b.x,b.y+1.2,b.z,34,1,1.6,false,PI/2+d.p,b.a);C.shock(b.x,b.y+1.2,b.z,20,.7,1.2,false,PI/2+d.p,b.a);C.sh(2.6);A.boomSnd(low);C.toast(low?'Ses duvarı aşıldı, alarmlar çalıyor':'Ses duvarı aşıldı')}else if(ma<.93)d.boom=0;
    if(d.fl>0){d.ft=(d.ft||0)-dt;if(d.ft<=0){d.ft=.13;d.fl--;const f=A.FL[A.fn=((A.fn||0)+1)%16],s=d.fl%2?1:-1,rx=Math.cos(b.a)*s,rz=-Math.sin(b.a)*s;Object.assign(f,{t:0,e:0,x:b.x,y:b.y+.8,z:b.z,vx:b.vx*.72+rx*24,vy:b.vy*.6-5,vz:b.vz*.72+rz*24});C.snd((a,m,t)=>C.noise(a,m,t,.22,1800,1,.7,'bandpass',500))}}
    if(b.y-g<11&&b.w>40&&Math.random()<dt*45)C.car.puff(b.x+C.rnd(-2,2),g+.2,b.z+C.rnd(-2,2),.55)}
  b.fk=C.sm(b.fk,b.fly?1:0,dt*4);b.lean=d.r+d.rv;b.pit=d.p;b.alt=b.y-C.ground(b.x,b.z);b.al=b.fly?cl(Math.max((d.g-3.2)/3,(b.w-300)/120),0,.9):0;
  C.pose(dt);C.lay(1);C.light(8+34*Math.max(d.ab,d.vt*.8)+C.dark()*4,C.v3.set(0,.1,4.6).applyMatrix4(C.bn.bod.matrixWorld))},
// ---------------------------------------------------------------- camera: behind, far behind, cockpit
camera(dt,o){const C=A.C,{b,cam,THREE}=C,d=b.d,c=A.cam||(A.cam={q:new THREE.Quaternion(),e:new THREE.Euler(),v:new THREE.Vector3(),t:new THREE.Vector3(),q2:new THREE.Quaternion(),q3:new THREE.Quaternion(),m:new THREE.Matrix4(),u:new THREE.Vector3(),w:0,d:0}),V=o.far%3,ck=V===2,sp=b.w;
  if(o.fresh)c.q.setFromEuler(c.e.set(0,b.a,0,'YXZ'));c.q2.setFromEuler(c.e.set(d.p*(b.fly?1:.4),b.a,d.r*(b.fly?.42:0),'YXZ'));c.q.slerp(c.q2,1-Math.exp(-dt*(4.6+(d.cob?-2.6:0))));
  c.w=C.sm(c.w,b.w-(c.ow??b.w),1);c.ow=b.w;c.d=C.sm(c.d,cl(c.w/Math.max(dt,.004)*.045,-1.6,3),dt*2.5);
  if(ck){C.bn.bod.getWorldQuaternion(c.q2);c.v.set(0,1.12*K,(4.62-ZC)*K).applyMatrix4(C.bn.bod.matrixWorld);cam.position.copy(c.v);cam.quaternion.copy(c.q2).multiply(c.q3.setFromEuler(c.e.set(-.05-o.oy*.8,-o.ox*-1,0,'YXZ')))}
  else{const near=cam.aspect<1?1.3:1,D=((V?21:13.2)+c.d+cl(sp/110,0,3))*near,H=V?6:4.1;c.v.set(0,H+o.oy*8,D).applyQuaternion(c.q3.setFromEuler(c.e.set(0,o.ox,0)));c.v.applyQuaternion(c.q);cam.position.set(b.x+c.v.x,b.y+1.5+c.v.y,b.z+c.v.z);const g=C.flo(cam.position.x,cam.position.z,cam.position.y+2)+1;if(cam.position.y<g)cam.position.y=g;
    c.u.set(0,1,0).applyQuaternion(c.q);c.t.set(0,1.6,-14*Math.cos(o.ox)).applyQuaternion(c.q);c.t.x+=b.x;c.t.y+=b.y+1.4;c.t.z+=b.z;if(Math.abs(o.ox)>.3)c.t.lerp(c.v.set(b.x,b.y+1.6,b.z),cl(Math.abs(o.ox)-.3,0,1));c.m.lookAt(cam.position,c.t,c.u);cam.quaternion.setFromRotationMatrix(c.m)}
  A.glass(!ck);const j=(o.shake*.09+d.ab*.012+cl((sp-250)/2600,0,.05)+cl((d.g-6)*.008,0,.03))*(ck?.35:1);cam.position.x+=C.rnd(-j,j);cam.position.y+=C.rnd(-j,j);cam.position.z+=C.rnd(-j,j);
  o.fov=C.sm(o.fov,(ck?70:60)+Math.min(24,sp*.055)+d.ab*5,1-Math.exp(-dt*3));cam.fov=o.fov;cam.near=ck?.1:.3;cam.far=20500},
glass(v){if(A.gv===v)return;A.gv=v;A.M[2].visible=v},
hud(on){if(!on&&A.hv)A.glass(true);A.hv=on}
};return A})();
