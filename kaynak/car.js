// Nissan 350Z: collision grids, driving physics, model, sound, instruments.
// Axes: x east, y up, z south. Heading a: forward = (-sin a, -cos a); positive yaw turns left.
function createCar(o){
const {THREE,S,cam,R,ground,inside,M,roadGeo,wallGeo,lamps,trees,rocks,spawn,toast,streetAt}=o;
const G0=9.81,clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,k)=>a+(b-a)*k;

// ---- drivable surface: every road triangle in an 8 m grid
const CS=8,GW=Math.ceil(2*M.hx/CS),GH=Math.ceil(2*M.hy/CS);
function triGrid(geos){
  let nv=0,nt=0;for(const g of geos){nv+=g.P.length/3;nt+=g.I.length/3}
  const V=new Float32Array(nv*3),T=new Uint32Array(nt*3),cnt=new Uint32Array(GW*GH+1);let vo=0,to=0;
  for(const g of geos){V.set(g.P,vo*3);for(let i=0;i<g.I.length;i++)T[to++]=g.I[i]+vo;vo+=g.P.length/3}
  const each=f=>{for(let t=0;t<nt;t++){const a=T[t*3]*3,b=T[t*3+1]*3,c=T[t*3+2]*3,x0=Math.min(V[a],V[b],V[c]),x1=Math.max(V[a],V[b],V[c]),z0=Math.min(V[a+2],V[b+2],V[c+2]),z1=Math.max(V[a+2],V[b+2],V[c+2]);
    const i0=clamp((x0+M.hx)/CS|0,0,GW-1),i1=clamp((x1+M.hx)/CS|0,0,GW-1),j0=clamp((z0+M.hy)/CS|0,0,GH-1),j1=clamp((z1+M.hy)/CS|0,0,GH-1);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)f(j*GW+i,t)}};
  each(c=>cnt[c+1]++);for(let i=0;i<GW*GH;i++)cnt[i+1]+=cnt[i];
  const L=new Uint32Array(cnt[GW*GH]),at=cnt.slice();each((c,t)=>{L[at[c]++]=t});
  // highest triangle at (x,z) that is not above lim
  let hit=0;const f=(x,z,lim)=>{const i=(x+M.hx)/CS|0,j=(z+M.hy)/CS|0;let best=-1e9;if(i<0||j<0||i>=GW||j>=GH)return best;const c=j*GW+i;
    for(let q=cnt[c];q<cnt[c+1];q++){const t=L[q]*3,a=T[t]*3,b=T[t+1]*3,d=T[t+2]*3,ax=V[a],az=V[a+2],e1=V[b]-ax,f1=V[b+2]-az,e2=V[d]-ax,f2=V[d+2]-az,D=e1*f2-e2*f1;if(D<1e-6&&D>-1e-6)continue;
      const px=x-ax,pz=z-az,u=(px*f2-e2*pz)/D,v=(e1*pz-px*f1)/D;if(u<-.001||v<-.001||u+v>1.002)continue;const y=V[a+1]+(V[b+1]-V[a+1])*u+(V[d+1]-V[a+1])*v;if(y>best&&y<=lim){best=y;hit=T[t*1]}}
    return best};
  if(geos[0]&&geos[0].C){const C=new Uint8Array(nv*3);let k=0;for(const g of geos){C.set(g.C,k);k+=g.C.length}f.col=i=>C[hit*3+i]/255}return f;
}
const roadAt=triGrid(roadGeo);
let onRoad=true;
let noRoof=false;
function floor(x,z,y){const r=roadAt(x,z,y+1.3),g=ground(x,z);onRoad=r>-1e8&&(r>=g-.6||g>y+1.6);const f=onRoad?(g>r&&g<=y+1.6?g:r):g,t=o.roofAt&&!noRoof?o.roofAt(x,z,y+1.3):-1e9;if(t>f+.5){onRoad=true;return t}return f}

// ---- solid things: walls as plan segments with a height range, posts and trunks as circles
const WC=16,wg=new Map(),segs=[],key=(x,z)=>Math.floor(x/WC)*4096+Math.floor(z/WC),put=(k,v)=>{const l=wg.get(k);l?l.push(v):wg.set(k,[v])};
function addSeg(ax,az,bx,bz,y0,y1,edge){
  const n=segs.length/7;segs.push(ax,az,bx,bz,y0,y1,edge?1:0);const L=Math.hypot(bx-ax,bz-az),st=Math.max(1,Math.ceil(L/4)),done=new Set();
  for(let i=0;i<=st;i++){const x=ax+(bx-ax)*i/st,z=az+(bz-az)*i/st;for(const dx of[-2,2])for(const dz of[-2,2]){const k=key(x+dx,z+dz);if(!done.has(k)){done.add(k);put(k,n)}}}
}
for(const {P,I,rock}of wallGeo){let pk='';
  for(let t=0;t<I.length;t+=3){const v=[I[t]*3,I[t+1]*3,I[t+2]*3],[a,b,c]=v,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=Math.hypot(nx,ny,nz);
    if(!l||Math.abs(ny)/l>(rock?.7:.3))continue;const y0=Math.min(P[a+1],P[b+1],P[c+1]),y1=Math.max(P[a+1],P[b+1],P[c+1]);if(y1-y0<.35)continue;
    let m=0,e=null;for(const[p,q]of[[a,b],[b,c],[c,a]]){const d=(P[p]-P[q])**2+(P[p+2]-P[q+2])**2;if(d>m){m=d;e=[p,q]}}if(m<.0025)continue;
    const[p,q]=e,gy=ground(P[p],P[p+2]);if(y0>gy+14)continue;
    const kk=[P[p],P[p+2],P[q],P[q+2]].map(x=>Math.round(x*20)).sort().join();if(kk===pk)continue;pk=kk;addSeg(P[p],P[p+2],P[q],P[q+2],y0,y1)}}
for(let i=0,p=M.area,j=p.length-1;i<p.length;j=i++)addSeg(p[j][0],p[j][1],p[i][0],p[i][1],-1e4,1e4,true);
const posts=[],pg=new Map();
const addPost=(x,z,r,y0,y1)=>{const n=posts.length;posts.push([x,z,r,y0,y1]);const k=key(x,z),l=pg.get(k);l?l.push(n):pg.set(k,[n])};
for(let i=0;i<lamps.length;i+=5)addPost(lamps[i],lamps[i+1],.14,lamps[i+2]-1,lamps[i+2]+8);
for(let i=0;i<trees.length;i+=3){const x=trees[i]/4,z=trees[i+1]/4,g=ground(x,z);addPost(x,z,.26,g-1,g+4)}

for(let i=0;i<rocks.length;i+=4){const r=rocks[i+2];if(r<.45)continue;const x=rocks[i],z=rocks[i+1],g=ground(x,z);addPost(x,z,r*.85,g-1,g+r*.8)}

function wallNear(x,z,y,r){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=key(x+i*WC,z+j*WC);for(const n of wg.get(k)||[]){const q=n*7;if(segs[q+4]>y+1.15||segs[q+5]<y+.38)continue;const dx=segs[q+2]-segs[q],dz=segs[q+3]-segs[q+1],t=clamp(((x-segs[q])*dx+(z-segs[q+1])*dz)/(dx*dx+dz*dz),0,1);if(Math.hypot(segs[q]+dx*t-x,segs[q+1]+dz*t-z)<r)return true}for(const n of pg.get(k)||[]){const p=posts[n];if(Math.hypot(p[0]-x,p[1]-z)<r+p[2])return true}}return false}
// ---- reset points on the right-hand lane
const spG=new Map();for(let i=0;i<spawn.length;i+=3){const k=key(spawn[i]/4,spawn[i+1]/4),l=spG.get(k);l?l.push(i):spG.set(k,[i])}
function lane(x,z,a){let b=-1,bd=1e9;for(let r=1;r<9&&b<0;r+=2)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const s of spG.get(key(x+i*WC,z+j*WC))||[]){const d=Math.hypot(spawn[s]/4-x,spawn[s+1]/4-z)+(a===undefined?0:8*(1-Math.cos(spawn[s+2]/1e4-a)));if(d<bd){bd=d;b=s}}
  if(b<0)b=0;return[spawn[b]/4,spawn[b+1]/4,spawn[b+2]/1e4]}

// ---- car data (2003 350Z, VQ35DE, 6-speed)
const C={m:1525,Iz:2350,a:1.245,b:1.405,tf:.768,tr:.772,h:.49,r:.326,gear:[3.794,2.324,1.624,1.271,1,.794],rev:3.446,fin:3.538,red:6600,cut:6900,drag:.37,cyl:3,nos:3400,dm:1.3,grip:1.12,turn:10,bump:1.3,id:'z',vmax:69.5,sus:[118,9.2,.0074,.0084]};let WB=C.a+C.b;
let TQ=[[0,150],[900,235],[2000,290],[3000,325],[4000,350],[4800,363],[5600,350],[6200,330],[6600,300],[7200,240]];
const torque=n=>{for(let i=1;i<TQ.length;i++)if(n<TQ[i][0]){const[a,b]=TQ[i-1],[c,d]=TQ[i];return b+(d-b)*(n-a)/(c-a)}return 200};
const s={x:0,z:0,y:0,a:0,vx:0,vz:0,vy:0,r:0,wf:0,wr:0,pitch:0,roll:0,bp:0,br:0,bpv:0,brv:0,ax:0,ay:0,steer:0,inp:0,thr:0,brk:0,hb:0,gear:1,shift:0,rpm:800,air:false,slip:0,slipF:0,spin:0,lim:0,tank:1,nos:false,nt:0,road:true,u:0,w:0,hw:[0,0,0,0],yT:0,dy:0,wrot:[0,0],sl:[0,0,0,0],bh:0,bhv:0,burn:false,touch:0,jam:0};
const cfg={auto:true,drift:false},ctlIn={t:0,b:0,s:0,h:0,n:0};
let hit=0,hitEdge=false,near=[],nearP=[],wet=0;
const WP=[[C.a,C.tf],[C.a,-C.tf],[-C.b,C.tr],[-C.b,-C.tr]]; // forward, left
function gather(){const S1=new Set(),S2=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=key(s.x+i*WC,s.z+j*WC);for(const n of wg.get(k)||[])S1.add(n);for(const n of pg.get(k)||[])S2.push(posts[n])}near=[...S1];nearP=S2}
function place(x,z,a,y){Object.assign(s,{x,z,a,vx:0,vz:0,vy:0,r:0,wf:0,wr:0,bp:0,br:0,bpv:0,brv:0,ax:0,ay:0,steer:0,inp:0,gear:1,shift:0,rpm:800,dy:0,nt:0,nos:false,bh:0,bhv:0,burn:false,touch:0,jam:0});s.sl.fill(0);RAD=.86;
  const g=ground(x,z);s.y=y===undefined?g+9:y+.5;noRoof=y===undefined;s.y=floor(x,z,s.y);noRoof=false;s.yT=s.y;s.pitch=s.roll=0;safe=null;gather();for(let i=0;i<30;i++)sub(1/240);snap=true;combo=0;mult=1}
function reset(){const[x,z,a]=lane(s.x,s.z,s.a);let y=s.y;const r=roadAt(x,z,y+4);place(x,z,a,r>-1e8?r:undefined)}

function tyre(vl,vt,wr,N,mu,fall,out,i,dt){
  const d=Math.max(Math.abs(vl),3),sx=(wr-vl)/d/.11;s.sl[i]+=(-vt/d/.14-s.sl[i])*Math.min(1,dt*Math.max(Math.hypot(vl,vt),7)/.34);const sy=s.sl[i];mu*=1.02-.085*Math.min(1.6,N/(C.m*G0*.25)-1);const q=Math.hypot(sx,sy)||1e-9,m=q<1?1.5*q-.5*q*q*q:fall+(1-fall)*Math.exp((1-q)*.4),F=mu*N*m;
  out[0]=F*sx/q;out[1]=F*sy/q;out[2]=mu*N*(q<1?1.5:m/q)/.11*C.r/d;out[3]=q}
const T4=[0,0,0,0];
function sub(dt){
  const sa=Math.sin(s.a),ca=Math.cos(s.a),fx=-sa,fz=-ca,lx=-ca,lz=sa;
  const u=s.vx*fx+s.vz*fz,w=s.vx*lx+s.vz*lz,sp=Math.hypot(u,w);s.u=u;s.w=w;
  // --- ground under each wheel
  let road=0;for(let i=0;i<4;i++){const[p,q]=WP[i];s.hw[i]=floor(s.x+fx*p+lx*q,s.z+fz*p+lz*q,s.y);if(onRoad)road++}
  s.road=road>1;const h=s.hw,yT=(h[0]+h[1])/2*(C.b/WB)+(h[2]+h[3])/2*(C.a/WB);
  const pT=clamp(Math.atan(((h[0]+h[1])-(h[2]+h[3]))/2/WB),-.8,.8),rT=clamp(Math.atan(((h[1]+h[3])-(h[0]+h[2]))/2/(2*C.tf)),-.7,.7);
  s.dy=sm(s.dy,clamp((yT-s.yT)/dt,-14,14),Math.min(1,dt*28));s.yT=yT;
  if(s.y<yT-.45)s.y=s.vy<-3?yT-.45:Math.min(yT-.45,Math.max(s.y+9*dt,yT-.95));
  const gap=yT-s.y;const rv=s.vy-s.dy;let lift=clamp(G0+gap*230-rv*(rv<0?22:9),gap>-.11?G0*.35:0,45);if(gap<-.16)lift=0;s.air=lift===0;s.vy+=(lift-G0)*dt;s.y+=s.vy*dt;
  if(!s.air){s.pitch=sm(s.pitch,pT,Math.min(1,dt*16));s.roll=sm(s.roll,rT,Math.min(1,dt*16))}
  const load=clamp(lift/G0,0,2.2)*Math.cos(s.pitch);
  // --- steering: keys are smoothed; the lock shrinks with speed and helps to countersteer
  const si=ctlIn.s;s.inp+=clamp(si-s.inp,-dt*(si*s.inp<=0?7:3.6),dt*(si*s.inp<=0?7:3.6));
  const lock=cfg.drift?.92:.6,dm=Math.min(lock,cfg.drift?.24+38/(sp*sp+1):.085+C.turn*WB/(sp*sp*.92+1)),beta=u>3?Math.atan2(w+s.r*C.a,u):0,want=clamp(s.inp*dm+beta*(cfg.drift?.82:.6),-lock,lock);
  {const q=dt*(cfg.drift?4.5:Math.max(2.2,4.2-sp*.045));s.steer+=clamp(want-s.steer,-q,q)}
  // --- pedals and gearbox
  let thr=ctlIn.t,brk=ctlIn.b;if(s.gear<0){if(u<-.6&&thr>0){brk=thr;thr=0}else if(thr>0){s.gear=1;brk=0}else{thr=brk;brk=0}}else if(brk>0&&u<.6&&thr===0){s.gear=-1;thr=brk;brk=0}
  s.thr=sm(s.thr,thr,Math.min(1,dt*14));s.brk=sm(s.brk,brk,Math.min(1,dt*16));s.hb=ctlIn.h;s.burn=!C.awd&&s.gear>0&&s.thr>.5&&s.brk>.4&&Math.abs(u)<4&&!s.air;
  const gr=s.gear<0?-C.rev*C.fin:C.gear[s.gear-1]*C.fin,k=30/Math.PI,wn=Math.abs(s.wr*gr)*k,gn=Math.abs(u/C.r*gr)*k;
  if(s.shift>0)s.shift-=dt;
  const clutch=s.hb>0||s.shift>0,free=850+s.thr*(clutch?C.cut-1500:2700),nT=clutch?Math.max(free,s.shift>0?wn:0):Math.max(wn,free*(wn<2600?1:0),850);s.rpm=clamp(sm(s.rpm,nT,Math.min(1,dt*(clutch?7:22))),700,C.cut+80);
  if(cfg.auto&&s.gear>0&&s.shift<=0&&s.hb===0&&!s.air&&!s.burn){
    const top=s.thr>.75?C.red:C.red*(.5+s.thr*.39),nx=s.gear<C.gear.length?gn*C.gear[s.gear]/C.gear[s.gear-1]:0;
    if(s.gear<C.gear.length&&wn>top&&nx>(s.thr>.75?(cfg.drift?2600:2300):1500)&&s.slip<3.5||s.gear<4&&s.lim>.35&&gn*C.gear[s.gear]/C.gear[s.gear-1]>1500){s.lim=0;shiftTo(s.gear+1)}
    else if(s.gear>1){const dn=gn*C.gear[s.gear-2]/C.gear[s.gear-1];if(dn<C.red/6600*(s.thr>.75?(cfg.drift&&s.slip>1.2?2000:5200):s.thr>.2?3000:2300)&&wn<C.red*C.gear[s.gear-1]/C.gear[s.gear-2])shiftTo(s.gear-1)}}
  s.lim=wn>C.red?s.lim+dt:0;
  { // nitrous: works with the throttle open, empties in about 4 s, refills by itself and faster while sliding
    const can=ctlIn.n>0&&s.thr>.3&&s.gear>0&&!clutch&&s.tank>(s.nos?0:.06);s.nos=can;s.tank=clamp(s.tank+(can?-dt/4:dt/(Math.abs(s.w)>3&&s.u>4?7:16)),0,1);s.nt=sm(s.nt,can?1:0,Math.min(1,dt*(can?9:5)))}
  let Te=clutch||s.rpm>C.cut-20&&wn>C.cut?0:torque(s.rpm)*s.thr*(cfg.drift?C.dm:1)*(1+s.nt*.75);
  if(cfg.drift&&Math.abs(s.inp)<.15&&Math.abs(w)<1.2&&u<30&&s.hb===0&&Math.abs(s.spin)>1.5)Te*=clamp(1-(Math.abs(s.spin)-1.5)*.8,.2,1);
  if(!cfg.drift&&!s.burn&&s.hb===0){const lim=C.awd?.9:1.02+1.35*clamp(1-u/14,0,1)*(1-Math.min(1,Math.abs(s.inp))*.8);if(Math.abs(s.spin)>lim)Te*=clamp(1-(Math.abs(s.spin)-lim)*.95,.2,1)} // traction control: wheels may spin when pulling away
  if(s.gear>0&&s.nt<.05&&u>C.vmax)Te*=clamp(1-(u-C.vmax)*1.2,0,1); // the car's real top speed
  let Tw=Te*gr*.87;if(!clutch)Tw-=Math.sign(s.wr)*Math.min(Math.abs(s.wr)*40,(1-s.thr)*(22+wn*.007)*Math.abs(gr));
  // --- weight on each wheel
  const W=C.m*G0*load,dF=C.m*s.ax*C.h/WB,Nf=Math.max(W*C.b/WB-dF,W*.08),Nr=Math.max(W*C.a/WB+dF,W*.08),dL=C.m*s.ay*C.h/(2*C.tf);
  const cg=1+(cfg.drift?.18:.42)*Math.min(1,Math.abs(s.inp)*1.3)*clamp(u/6,0,1),mu=(s.road?C.grip*(1-.17*(cfg.wet||0)):C.grip*.68)*cg,muR=mu*(cfg.drift?.9/cg:1.05+clamp((u-22)/40,0,1)*.09),fall=cfg.drift?.88:.84,cs=Math.cos(s.steer),sn=Math.sin(s.steer);
  let Fx=0,Fy=0,Mz=0,fr=0,sf=0,kr=0,kf=0,ff=0,mr=0,mf=0;
  for(let i=0;i<4;i++){const f=i<2,[p,q]=WP[i],N0=f?Nf:Nr,sd=q>0?-1:1,N=Math.max(0,N0/2+sd*dL*(f?.56:.44)),vf=u-s.r*q,vl=w+s.r*p;
    if(f){const a=vf*cs+vl*sn,b=-vf*sn+vl*cs;tyre(a,b,s.wf*C.r,N,mu,fall,T4,i,dt);ff+=T4[0];kf+=T4[2];mf=Math.max(mf,T4[3]);const X=T4[0]*cs-T4[1]*sn,Y=T4[0]*sn+T4[1]*cs;Fx+=X;Fy+=Y;Mz+=p*Y-q*X}
    else{tyre(vf,vl,s.wr*C.r,N,muR,fall,T4,i,dt);fr+=T4[0];kr+=T4[2];mr=Math.max(mr,T4[3]);Fx+=T4[0];Fy+=T4[1];Mz+=p*T4[1]-q*T4[0]}}
  s.slip=mr;s.slipF=mf;s.spin=(s.wr*C.r-u)/Math.max(Math.abs(u),3)/.11;
  // --- wheels, implicit so that they stay stable at walking pace
  const If=2.4,Ir=2.6+(clutch?0:.17*gr*gr*.35);
  const Tf=cfg.drift||!C.awd||s.hb>0?0:Tw*C.awd*clamp(1-Math.abs(s.steer)*5,0,1)*clamp(1.7-s.slipF,0,1);s.wf+=dt*(Tf-ff*C.r)/(If+dt*C.r*kf);s.wr+=dt*(Tw-Tf-fr*C.r)/(Ir+dt*C.r*kr);
  const stop=(v,Tb,I,kk)=>{const d=Tb*dt/(I+dt*C.r*kk);return Math.abs(v)<=d?0:v-Math.sign(v)*d};
  const abs=(q)=>q>1.15?.35:1,Bt=C.m*G0*C.r*s.brk;
  s.wf=stop(s.wf,Bt*.66*abs(mf),If,kf);s.wr=stop(s.wr,Bt*(s.burn?0:.36)*abs(mr)+s.hb*4200,Ir,kr);
  if(ctlIn.t===0&&ctlIn.b===0&&sp<.4){s.wf=0;s.wr=0}
  // --- body
  if(!s.air&&s.nt>.02)Fx+=s.nt*(s.road?C.nos:C.nos*.35);
  const dr=C.drag*sp,roll=(s.road?.012:.05)*W;Fx-=dr*u+roll*clamp(u,-1,1);Fy-=dr*w;
  const gF=-G0*Math.sin(s.pitch)*(s.air?0:1),gL=G0*Math.sin(s.roll)*(s.air?0:1),AF=Fx/C.m,AL=Fy/C.m;
  s.ax=sm(s.ax,AF,Math.min(1,dt*12));s.ay=sm(s.ay,AL,Math.min(1,dt*12));
  s.vx+=((AF+gF)*fx+(AL+gL)*lx)*dt;s.vz+=((AF+gF)*fz+(AL+gL)*lz)*dt;
  if(cfg.drift&&!s.air&&u>1.5&&sp>5&&s.hb===0){const b=Math.atan2(w,u),ex=Math.abs(b)-.5;if(ex>0){const b0=Math.sign(b);Mz+=b0*Math.min(ex*2.2,1)*C.Iz*7-(s.r*b0<0?s.r*C.Iz*3.2*Math.min(1,ex*3):0);const ke=s.thr*Math.min(1,ex*2+.3)*2.1;s.vx+=s.vx/sp*ke*dt;s.vz+=s.vz/sp*ke*dt}}
  {const bt=Math.abs(Math.atan2(w,Math.max(u,1))),es=1;if(es>0&&!cfg.drift&&!s.air&&s.hb===0&&u>3){ // stability control: hold the turn rate the steering asks for
    const lim=mu*G0*.97/u,rt=clamp(u*Math.tan(s.steer)/(WB*(1+u*u*.0012)),-lim,lim);Mz+=clamp((rt-s.r)*C.Iz*18,-C.m*G0*1.5,C.m*G0*1.5)*clamp((u-3)/4,0,1)*es}}
  s.r+=(Mz-s.r*(cfg.drift?1900:1500+Math.max(0,u)*30)*(s.air?.1:1))/C.Iz*dt;
  s.x+=s.vx*dt;s.z+=s.vz*dt;s.a+=s.r*dt;s.wrot[0]+=s.wf*dt;s.wrot[1]+=s.wr*dt;
  // body lean on its springs
  {const[k,c,p,r]=C.sus,sh=s.shift>0?1.6:0;s.bpv+=(((s.ax-sh)*p-s.bp)*k-s.bpv*c)*dt;s.bp+=s.bpv*dt;s.brv+=((s.ay*(cfg.drift?1:.78)*r-s.br)*k-s.brv*c)*dt;s.br+=s.brv*dt;
    s.bhv+=(-s.bh*k*1.25-s.bhv*c-clamp(s.air?-G0*.5:lift-G0,-16,22)*.55)*dt;s.bh=clamp(s.bh+s.bhv*dt,-.075,.085);if(s.bh<=-.075&&s.bhv<0)s.bhv*=-.2}
  collide();
}
function shiftTo(g){if(g<1||g>C.gear.length||g===s.gear)return;s.gear=g;s.shift=C.sh||.17}
const CB=[1.28,.42,-.42,-1.3],HALF=1;let RAD=.86;
function push(cx,cz,nx,nz,pen,edge){ // contact at the edge of a circle, impulse with some scraping friction
  s.x+=nx*pen;s.z+=nz*pen;s.touch=.25;const px=cx-nx*RAD-s.x,pz=cz-nz*RAD-s.z,vx=s.vx+s.r*pz,vz=s.vz-s.r*px,vn=vx*nx+vz*nz;if(vn>=0)return;
  const rn=pz*nx-px*nz,j=-(1.07)*vn/(1/C.m+rn*rn/C.Iz);s.vx+=j*nx/C.m;s.vz+=j*nz/C.m;s.r+=rn*j/C.Iz;
  const tx=-nz,tz=nx,vt=vx*tx+vz*tz,rt=pz*tx-px*tz,jt=clamp(-vt/(1/C.m+rt*rt/C.Iz),-.1*j,.1*j);s.vx+=jt*tx/C.m;s.vz+=jt*tz/C.m;s.r+=rt*jt/C.Iz;s.r=clamp(s.r,-4,4);
  if(-vn>hit){hit=-vn;hitEdge=edge;hitP=[cx-nx*RAD,cz-nz*RAD]}}
let hitP=[0,0];
function collide(){
  const fx=-Math.sin(s.a),fz=-Math.cos(s.a);
  for(const c of CB){let cx=s.x+fx*c,cz=s.z+fz*c;
    if(api.dyn)for(const p of api.dyn){if(p[3]>s.y+1||p[4]<s.y+.1)continue;const ex=cx-p[0],ez=cz-p[1],d=Math.hypot(ex,ez),r=RAD+p[2];if(d<r&&d>1e-5){const bx=s.vx,bz=s.vz;s.vx-=p[5];s.vz-=p[6];push(cx,cz,ex/d,ez/d,r-d);s.vx+=p[5];s.vz+=p[6];const jx=s.vx-bx,jz=s.vz-bz;s.vx=bx+jx*.5;s.vz=bz+jz*.5;if(jx||jz){api.struck(p[7],-jx*.6,-jz*.6,p[8]);p[5]-=jx*.6;p[6]-=jz*.6}cx=s.x+fx*c;cz=s.z+fz*c}}
    for(const n of near){const i=n*7;if(segs[i+4]>s.y+1.15||segs[i+5]<s.y+.38)continue;const ax=segs[i],az=segs[i+1],dx=segs[i+2]-ax,dz=segs[i+3]-az,t=clamp(((cx-ax)*dx+(cz-az)*dz)/(dx*dx+dz*dz),0,1),ex=cx-ax-dx*t,ez=cz-az-dz*t,d=Math.hypot(ex,ez);
      if(d<RAD&&d>1e-5){push(cx,cz,ex/d,ez/d,RAD-d,segs[i+6]);cx=s.x+fx*c;cz=s.z+fz*c}}
    for(const[x,z,r,y0,y1]of nearP){if(y0>s.y+1||y1<s.y+.3)continue;const ex=cx-x,ez=cz-z,d=Math.hypot(ex,ez);if(d<RAD+r&&d>1e-5){push(cx,cz,ex/d,ez/d,RAD+r-d);cx=s.x+fx*c;cz=s.z+fz*c}}}
}

// ---- model
const car=new THREE.Group(),body=new THREE.Group();car.add(body);car.rotation.order='YXZ';S.add(car);car.visible=false;
const paint=new THREE.MeshPhysicalMaterial({color:0xc9500a,metalness:.42,roughness:.36,clearcoat:1,clearcoatRoughness:.03,side:THREE.DoubleSide}),glass=new THREE.MeshPhysicalMaterial({color:0x07090b,metalness:.1,roughness:.05,clearcoat:1,side:THREE.DoubleSide}),black=new THREE.MeshStandardMaterial({color:0x101214,roughness:.75}),chrome=new THREE.MeshStandardMaterial({color:0xc9ced2,metalness:.95,roughness:.22}),lampW=new THREE.MeshStandardMaterial({color:0xdfe7ee,metalness:.3,roughness:.12,emissive:0xf4f8ff,emissiveIntensity:.12}),lampR=new THREE.MeshStandardMaterial({color:0x8a0a0c,roughness:.2,emissive:0xff1a10,emissiveIntensity:.12}),lampB=lampR.clone(),lampRev=new THREE.MeshStandardMaterial({color:0xd8d8d8,emissive:0xffffff,emissiveIntensity:0});
for(const m of[paint,glass,chrome,black,lampW,lampR,lampB]){m.envMap=o.env;m.envMapIntensity=m===paint?.8:1}
paint.userData.flake=true;
const curve=(pts)=>z=>{if(z<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(z<=pts[i][0]){const p0=pts[Math.max(i-2,0)],p1=pts[i-1],p2=pts[i],p3=pts[Math.min(i+1,pts.length-1)],h=p2[0]-p1[0],t=(z-p1[0])/h,m1=(p2[1]-p0[1])/(p2[0]-p0[0])*h,m2=(p3[1]-p1[1])/(p3[0]-p1[0])*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p1[1]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[1]+(t3-t2)*m2}return pts[pts.length-1][1]};
const ZF=-C.a,ZR=C.b,AR=.385,Z0=-2.105,Z1=2.205,lift0=.02;
const wid=curve([[Z0,.6],[-2,.74],[-1.8,.845],[ZF,.905],[-.55,.878],[.4,.872],[ZR,.908],[1.8,.875],[2.05,.8],[Z1,.7]]);
const shd=curve([[Z0,.55],[-1.85,.655],[ZF,.76],[-.6,.845],[.4,.87],[ZR,.945],[1.9,.95],[Z1,.93]]);
const mid=curve([[Z0,.585],[-1.85,.7],[ZF,.835],[-.75,.925],[.4,.95],[ZR,1],[1.9,1.0],[Z1,.965]]);
const roof=curve([[-.86,.9],[-.55,1.03],[-.15,1.215],[.15,1.29],[.45,1.312],[.8,1.275],[1.25,1.13],[1.72,.97]]);
{
  // one point of the skin: k 0..1 runs up the side, 1..2 from the shoulder to the centre line; off pushes it outwards
  const low=z=>{for(const c of[ZF,ZR])if(Math.abs(z-c)<AR)return .326+Math.sqrt(AR*AR-(z-c)**2);return z<-1.6?.17:z>1.8?.26:.165};
  const pt3=(z,k,off=0,lo)=>{const W=wid(z),yl=lo===undefined?low(z):lo,ys=shd(z),yc=mid(z);let x,y;if(k<=1){y=yl+(ys-yl)*k;const f=(y-.17)/(ys-.17);x=W*(1-.055*Math.max(0,1-f)**2.2-.075*Math.max(0,f-.45)**2/.3)-.012*Math.exp(-(((f-.38)/.09)**2))*(z>ZF+.45&&z<ZR-.45?1.6:0)+off}else{const v=k-1;x=W*(1-.075*.3025/.3)*(1-v)+off*(1-v);y=ys+(yc-ys)*Math.sin(v*Math.PI/2)**.85+off}
    const e=z<0?clamp((-1.75-z)/.355,0,1):clamp((z-1.95)/.255,0,1);return[x,y+lift0,z+(z<0?1:-1)*e*(.16*((y-.36)/.35)**2)+(z<0?-off:off)*(e>0?1:0)]};
  const sheet=(pts,nu,nv,mt,flip)=>{const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(...pts(i/nu,j/nv));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;flip?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();mt.side=THREE.DoubleSide;const m=new THREE.Mesh(q,mt);body.add(m);return m};
  const cols=[];for(let i=0;i<=110;i++)cols.push(Z0+(Z1-Z0)*i/110);for(const c of[ZF,ZR])for(const d of[-AR,AR])cols.push(c+d-.002,c+d+.002);cols.sort((a,b)=>a-b);
  const nS=9,nT=8,row=nS+nT;
  for(const sg of[-1,1]){const P=[],I=[];for(const z of cols)for(let k=0;k<row;k++){const v=pt3(z,k<nS?k/(nS-1):1+(k-nS+1)/nT);P.push(sg*v[0],v[1],v[2])}
    for(let i=0;i<cols.length-1;i++)for(let k=0;k<row-1;k++){const a=i*row+k,b=a+row;sg>0?I.push(a,a+1,b,b,a+1,b+1):I.push(a,b,a+1,b,b+1,a+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<cols.length;i++){const k=i*row+row-1;n.setX(k,0)}
    const m=new THREE.Mesh(g,paint);m.castShadow=true;body.add(m)}
  for(const z of[Z0,Z1])sheet((u,v)=>{const k=v*2,e=pt3(z,Math.min(k,1.999));return[e[0]*(u*2-1),e[1],e[2]]},8,14,paint,z>0);
  // cabin: glass and painted pillars come from the same sheet
  const cab=(z,k,off=0)=>{const yb=shd(z)-.03,yr=Math.max(roof(z),yb+.005),h=yr-yb,bw=wid(z)*.925,tw=bw-.34*Math.pow(clamp(h/.42,0,1),1.15);let x,y;if(k<=1){x=bw+(tw-bw)*Math.pow(k,1.25)+off;y=yb+h*k*.955+off*.4}else{const v=k-1;x=tw*(1-v)+off*(1-v);y=yb+h*(.955+.045*Math.sin(v*Math.PI/2))+.012*v+off}return[x,y+lift0,z]};
  const mir=(sg,f)=>(u,v)=>{const r=f(u,v);r[0]*=sg;return r};
  for(const sg of[-1,1]){const m=sheet(mir(sg,(u,v)=>cab(-.86+2.58*u,v*2)),74,18,paint,sg<0);m.castShadow=true;const n=m.geometry.attributes.normal;for(let i=0;i<=74;i++)n.setX(i*19+18,0);
    const zf=v=>-.42+.5*v,zr=v=>1.1-.42*v,vv=v=>.16+.74*v;
    sheet(mir(sg,(u,v)=>{const w=vv(v);return cab(zf(w)+(.5-zf(w))*u,w,.006)}),16,8,glass,sg<0);sheet(mir(sg,(u,v)=>{const w=vv(v);return cab(.56+(zr(w)-.56)*u,w,.006)}),12,8,glass,sg<0);
    sheet(mir(sg,(u,v)=>cab(-.8+.76*u,1.07+.93*v,.006)),20,8,glass,sg<0);sheet(mir(sg,(u,v)=>cab(.82+.76*u,1.14+.86*v,.006)),20,8,glass,sg<0)}
  const box=(w,h,d,x,y,z,mt,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);body.add(q);return q},both=f=>{f(-1);f(1)};
  box(1.5,.1,3.9,0,.2,.05,black);both(k=>{for(const z of[ZF,ZR]){const a=new THREE.Mesh(new THREE.CylinderGeometry(AR-.004,AR-.004,.42,28,1,true),new THREE.MeshStandardMaterial({color:0x08090a,roughness:1,side:THREE.BackSide}));a.rotation.z=Math.PI/2;a.position.set(k*.6,.34,z);body.add(a)}});
  const line=new THREE.MeshStandardMaterial({color:0x1a0c06,roughness:.9});
  both(k=>{const sk=(z0,z1,k0,k1,mt,off,nu=14,nv=6)=>sheet(mir(k,(u,v)=>{const z=(typeof z0==='function'?z0(v):z0)*(1-u)+(typeof z1==='function'?z1(v):z1)*u,a=typeof k0==='function'?k0(u):k0,b=typeof k1==='function'?k1(u):k1;return pt3(z,a+(b-a)*v,off)}),nu,nv,mt,k<0);
    sk(-1.99,v=>-1.6+.1*v,u=>.8-.02*u,u=>1.1+.12*u,black,.004);sk(-1.97,v=>-1.63+.1*v,u=>.83-.02*u,u=>1.07+.12*u,lampW,.009);
    sk(v=>1.96-.03*v,2.2,.6,.97,lampR,.016);
    sk(-.52,-.508,.03,1,line,.003,1,10);sk(.8,.812,.03,1,line,.003,1,10);sk(-.52,.8,.03,.045,line,.003,20,1);
    const h=box(.02,.2,.05,k*.862,.8,.7,chrome);h.rotation.z=k*.12; // upright door handle
    box(.09,.012,.012,k*.88,.93,-.4,black);const mr=new THREE.Mesh(new THREE.SphereGeometry(.1,14,10),paint);mr.scale.set(1.05,.68,.62);mr.position.set(k*.965,.985,-.42);body.add(mr);
    box(.13,.09,.01,k*.965,.985,-.355,chrome);
    const ex=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.16,16,1,true),chrome);ex.material.side=THREE.DoubleSide;ex.rotation.x=Math.PI/2;ex.position.set(k*.5,.27,2.17);body.add(ex)});
  // front opening, bars, badge, plates, rear diffuser, boot lip
  const front=(w,h,y,z,mt)=>{const n=16,p=[],ix=[];for(let i=0;i<=n;i++){const x=-w+2*w*i/n,zz=z+.2*(x/w)**4*(w>.4?1:.2);p.push(x*(1),y,zz,x*.94,y+h,zz+.012)}for(let i=0;i<n;i++)ix.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();mt.side=THREE.DoubleSide;body.add(new THREE.Mesh(q,mt))};
  front(.56,.24,.24,-2.112,black);front(.5,.02,.35,-2.122,chrome);
  const bd=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.012,20),chrome);bd.rotation.x=1.25;bd.position.set(0,.59,-2.07);body.add(bd);
  box(1.02,.15,.06,0,.27,2.17,black);box(.6,.17,.012,0,.7,2.196,line);box(1.3,.008,.01,0,.545,2.2,line);box(1.22,.022,.13,0,1.0,2.05,paint,.12);box(.34,.03,.02,0,.985,2.13,lampB);both(k=>box(.1,.05,.02,k*.36,.6,2.2,lampRev));
  const cv=document.createElement('canvas');cv.width=512;cv.height=112;const q=cv.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,512,112);q.fillStyle='#0b3d91';q.fillRect(0,0,52,112);q.fillStyle='#fff';q.font='700 30px Arial';q.textAlign='center';q.fillText('TR',26,98);q.fillStyle='#111';q.font='700 92px Arial';q.fillText('60 T 060',282,89,430);
  const pt=new THREE.CanvasTexture(cv);pt.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.MeshStandardMaterial({map:pt,roughness:.5});
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(.52,.114),pm);pl.position.set(0,.7,2.213);body.add(pl);const p2=pl.clone();p2.position.set(0,.42,-2.135);p2.rotation.y=Math.PI;body.add(p2);
}
const wheels=WP.map(([p,q],i)=>{const st=new THREE.Group(),sp=new THREE.Group();st.add(sp);const w=i<2?.225:.245,k=q>0?-1:1;
  const ty=new THREE.Mesh(new THREE.TorusGeometry(.272,.058,10,36),black);ty.rotation.y=Math.PI/2;ty.scale.z=w/.116;ty.castShadow=true;const cy=new THREE.Mesh(new THREE.CylinderGeometry(C.r,C.r,w*.82,36,1,true),black);cy.rotation.z=Math.PI/2;
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.235,.235,w*.9,32,1,true),chrome),lip=new THREE.Mesh(new THREE.TorusGeometry(.234,.012,8,36),chrome);rim.rotation.z=Math.PI/2;rim.material.side=THREE.DoubleSide;lip.rotation.y=Math.PI/2;lip.position.x=k*w*.46;
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.02,24),new THREE.MeshStandardMaterial({color:0x777b7e,metalness:.8,roughness:.4}));disc.rotation.z=Math.PI/2;
  sp.add(ty,cy,rim,lip,disc);for(let j=0;j<5;j++){const a=j*Math.PI*2/5,b=new THREE.Mesh(new THREE.BoxGeometry(.03,.215,.058),chrome);b.position.set(k*w*.4,Math.cos(a)*.125,Math.sin(a)*.125);b.rotation.x=a;sp.add(b)}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.04,16),chrome);hub.rotation.z=Math.PI/2;hub.position.x=k*w*.42;sp.add(hub);
  const cal=new THREE.Mesh(new THREE.BoxGeometry(.07,.11,.07),new THREE.MeshStandardMaterial({color:0xc9a227,roughness:.5}));cal.position.set(k*.02,.04,.15);st.add(cal);
  st.position.set(-q-(-k)*.02,C.r,-p);car.add(st);return{st,sp}});
const mats={paint,glass,black,chrome,lampW,lampR,lampB},paint2=paint.clone();paint2.color.setHex(0xe6e6e1);paint2.metalness=.05;const sah=buildSahin(THREE,{...mats,paint:paint2}),bodyS=sah.G;bodyS.visible=false;car.add(bodyS);
const paint3=paint.clone();paint3.color.setHex(0xaab1b8);paint3.metalness=.55;paint3.roughness=.34;const cla=buildCla(THREE,{...mats,paint:paint3}),bodyC=cla.G;bodyC.visible=false;car.add(bodyC);const paint4=paint.clone();paint4.color.setHex(0x0b2f8a);paint4.metalness=.55;paint4.roughness=.28;const jet=buildJetta(THREE,{...mats,paint:paint4}),bodyJ=jet.G;bodyJ.visible=false;car.add(bodyJ);const bodies={z:body,s:bodyS,c:bodyC,j:bodyJ},paints={z:paint,s:paint2,c:paint3,j:paint4};
const wheelS=wheels.map((w,i)=>{const g=sah.wheel(i%2?1:-1);g.visible=false;w.st.add(g);return g}),wheelC=wheels.map((w,i)=>{const g=cla.wheel(i%2?1:-1);g.visible=false;w.st.add(g);return g}),wheelJ=wheels.map((w,i)=>{const g=jet.wheel(i%2?1:-1);g.visible=false;w.st.add(g);return g});
const head=new THREE.SpotLight(0xfff0d4,1500,120,.5,.75,1.6);head.position.set(0,.72,-2.1);head.target.position.set(0,-.6,-20);head.visible=false;car.add(head,head.target);
// ---- garage: the figures of each car; the Sahin's gear ratios and torque curve are estimates around its data sheet (80 hp, 122 Nm, 945 kg)
const CARS={z:{...C,awd:0,sh:.17,name:'Nissan 350Z',tq:TQ,w:[C.tf,C.tr]},s:{awd:0,sh:.17,m:1025,Iz:1500,a:1.18,b:1.31,tf:.693,tr:.664,h:.52,r:.297,gear:[3.667,2.1,1.361,1,.881],rev:3.526,fin:3.9,turn:9.5,red:5900,cut:6200,drag:.42,cyl:2,nos:2300,dm:2.5,grip:.99,bump:1.25,vmax:45.9,sus:[62,5.6,.0125,.0145],id:'s',name:'Tofaş Şahin',tq:[[0,60],[900,86],[2000,112],[3250,122],[4500,115],[5500,102],[6000,88],[6600,60]]},
// CLA 45 S: 421 hp, 500 Nm, four-wheel drive, 1645 kg; the eight gear ratios are estimates that fit 270 km/h and 0-100 in about 4 s
c:{m:1720,Iz:2750,a:1.3,b:1.43,tf:.808,tr:.798,h:.5,r:.33,gear:[3.8,2.45,1.75,1.34,1.06,.86,.71,.6],rev:3.4,fin:4.1,turn:10.5,red:6900,cut:7200,drag:.42,cyl:2,nos:4200,dm:1.15,grip:1.16,bump:1,awd:.42,sh:.09,vmax:75,sus:[150,12.5,.0052,.0062],id:'c',name:'Mercedes CLA 45 S',tq:[[0,120],[1200,200],[2500,410],[4000,480],[5000,500],[5250,500],[6000,470],[6750,444],[7200,380]]},
// Jetta GLI, the game's top car: size and body from the data sheet; the engine is a tuned 620 hp / 720 Nm with four-wheel drive (the real one: 228 hp, 350 Nm, front drive)
j:{m:1480,Iz:2150,a:1.27,b:1.411,tf:.785,tr:.79,h:.46,r:.325,gear:[3.3,2.28,1.68,1.29,1.03,.85,.72],rev:3.2,fin:3.9,turn:8.6,red:7400,cut:7700,drag:.39,cyl:2,nos:6200,dm:1.0,grip:1.38,bump:.85,awd:.45,sh:.055,vmax:94.5,sus:[210,16,.0036,.0046],id:'j',name:'VW Jetta GLI',tq:[[0,140],[1200,260],[2400,560],[3200,700],[4000,720],[5500,718],[6100,705],[6800,630],[7400,560],[7700,470]]}};
function setCar(id){const d=CARS[id];Object.assign(C,d);TQ=d.tq;WB=C.a+C.b;[[C.a,C.tf],[C.a,-C.tf],[-C.b,C.tr],[-C.b,-C.tr]].forEach((v,i)=>{WP[i][0]=v[0];WP[i][1]=v[1];const w=wheels[i];w.st.position.set(-v[1],C.r,-v[0]);for(const c of w.st.children)c.visible=c===wheelS[i]?id==='s':c===wheelC[i]?id==='c':c===wheelJ[i]?id==='j':id==='z'});for(const k in bodies)bodies[k].visible=k===id;s.wf=s.wr=0;s.gear=1;s.tank=1;snap=true}
const colorsS=[['Beyaz',0xe6e6e1],['Bordo',0x5a0f1c],['Kırmızı',0xa81018],['Lacivert',0x14264f],['Siyah',0x0d0e10],['Taksi sarısı',0xf0b000]];
const colors=[['Turuncu',0xc9500a],['Gümüş',0x9aa1a6],['Siyah',0x0b0c0e],['Kırmızı',0x8f0a10],['Mavi',0x0f3f9c],['Beyaz',0xd9dbd8]];

// ---- nitrous flames: bright core for the bloom, blue shell around it
const flM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{k:{value:0},t:{value:0}},vertexShader:'varying vec2 u;uniform float k,t;void main(){u=uv;vec3 p=position;float l=1.-uv.y;p.xy*=1.+.25*sin(t*90.+l*14.)*l;p.z*=k*(.82+.18*sin(t*61.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 u;uniform float k,t;void main(){float l=1.-u.y;vec3 c=mix(vec3(1.3,2.,4.2),vec3(.06,.2,2.6),smoothstep(0.,.35,l));c=mix(c,vec3(.9,.16,.5),smoothstep(.6,1.,l));float a=pow(1.-l,1.3)*k*(.8+.2*sin(l*40.-t*120.));gl_FragColor=vec4(c*a,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}),fl=[];
for(const k of[-1,1])for(const[r,l]of[[.045,.75],[.075,1.15]]){const g=new THREE.CylinderGeometry(.004,r,l,14,8,true);g.rotateX(Math.PI/2);g.translate(0,0,l/2);const p=g.attributes.position;{let far=0;for(let i=0;i<p.count;i++)far=Math.max(far,p.getZ(i));const uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setY(i,1-p.getZ(i)/far)}const m=new THREE.Mesh(g,flM);m.position.set(k*.5,.27,2.24);m.visible=false;m.frustumCulled=false;m.userData.flame=true;body.add(m);fl.push(m)}
for(const f of fl.slice(0,2)){const m=new THREE.Mesh(f.geometry,flM);m.position.set(-.5,.26,2.38);m.visible=false;m.frustumCulled=false;m.userData.flame=true;bodyS.add(m);fl.push(m)}
for(const k of[-1,1])for(const x of[.44,.56])for(const f of fl.slice(0,2)){const m=new THREE.Mesh(f.geometry,flM);m.position.set(k*x,.3,2.5);m.visible=false;m.frustumCulled=false;m.userData.flame=true;bodyC.add(m);fl.push(m)}
for(const k of[-1,1])for(const f of fl.slice(0,2)){const m=new THREE.Mesh(f.geometry,flM);m.position.set(k*.5,.29,2.66);m.scale.setScalar(1.25);m.visible=false;m.frustumCulled=false;m.userData.flame=true;bodyJ.add(m);fl.push(m)}
const flL=new THREE.PointLight(0x5aa0ff,0,14,2);flL.position.set(0,.35,3.5);car.add(flL);
function flames(dt){flL.color.setHex(0x5aa0ff);flM.uniforms.t.value=(flM.uniforms.t.value+dt)%50;flM.uniforms.k.value=s.nt;for(const m of fl)m.visible=s.nt>.04;flL.intensity=s.nt*(3+Math.random()*2)}

// ---- skid marks and tyre smoke
const SK=1400,skP=new Float32Array(SK*12),skC=new Float32Array(SK*16),skG=new THREE.BufferGeometry();{const I=[];for(let i=0;i<SK;i++)I.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3);skG.setIndex(I);skG.setAttribute('position',new THREE.BufferAttribute(skP,3));skG.setAttribute('color',new THREE.BufferAttribute(skC,4))}
const skM=new THREE.Mesh(skG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-12}));skM.frustumCulled=false;skM.renderOrder=1;S.add(skM);let skN=0;const skL=[null,null,null,null];
function skid(i,x,y,z,al){const L=skL[i];if(al<=0){skL[i]=null;return}if(!L){skL[i]={x,y,z,l:null,al};return}const dx=x-L.x,dz=z-L.z,d=Math.hypot(dx,dz);if(d<.35)return;if(d>6){skL[i]=null;return}
  const w=.105,nx=-dz/d*w,nz=dx/d*w,e=[x+nx,y+.025,z+nz,x-nx,y+.025,z-nz],b=L.l||[L.x+nx,L.y+.025,L.z+nz,L.x-nx,L.y+.025,L.z-nz],k=skN%SK;skP.set(b,k*12);skP.set(e,k*12+6);for(let j=0;j<4;j++)skC.set([.02,.02,.022,j<2?L.al:al],k*16+j*4);skN++;skG.attributes.position.needsUpdate=skG.attributes.color.needsUpdate=true;skL[i]={x,y,z,l:e,al}}
const SN=420,smP=new Float32Array(SN*3),smA=new Float32Array(SN*2),smD=Array.from({length:SN},()=>({t:9,vx:0,vy:0,vz:0,k:0})),smG=new THREE.BufferGeometry();smG.setAttribute('position',new THREE.BufferAttribute(smP,3));smG.setAttribute('q',new THREE.BufferAttribute(smA,2));let smN=0;
const smM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800},c:{value:new THREE.Color(.62,.63,.64)}},vertexShader:'attribute vec2 q;varying float a;varying float sd;uniform float h;void main(){sd=fract(float(gl_VertexID)*.6180339);vec4 p=modelViewMatrix*vec4(position,1.);a=q.y;gl_PointSize=min(420.,q.x*h/max(.5,-p.z));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float a;varying float sd;uniform vec3 c;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}void main(){vec2 u=gl_PointCoord-.5;float an=sd*6.283,d=length(u)*2.;vec2 w=mat2(cos(an),sin(an),-sin(an),cos(an))*u*5.+sd*91.;float n=ns(w)*.6+ns(w*2.3)*.4,k=smoothstep(1.,.15,d+(n-.5)*.75)*(.55+.75*n);if(k*a<.004)discard;gl_FragColor=vec4(c*(.86+.3*n)*(1.08-.22*gl_PointCoord.y),k*a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
const smoke=new THREE.Points(smG,smM);smoke.frustumCulled=false;smoke.renderOrder=3;S.add(smoke);
function puff(x,y,z,k){const i=smN++%SN,p=smD[i];p.t=0;p.k=k;p.vx=s.vx*.12+(Math.random()-.5)*1.4;p.vz=s.vz*.12+(Math.random()-.5)*1.4;p.vy=.5+Math.random()*.6;smP.set([x,y,z],i*3)}

// ---- sound: firing order harmonics through a filter that opens with the throttle
let au=null,mute=false;
function sound(){if(au||mute)return;try{const A=new(window.AudioContext||window.webkitAudioContext)(),m=A.createGain();m.gain.value=0;const cp=A.createDynamicsCompressor();m.connect(cp).connect(A.destination);
  const lp=A.createBiquadFilter();lp.type='lowpass';lp.Q.value=1.2;const eg=A.createGain();const dv=A.createGain(),ws=A.createWaveShaper(),cu=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cu[i]=Math.tanh(x*2.4+.22)-.2165}ws.curve=cu;ws.oversample='2x';const pk=[[95,1.1,7],[310,1.6,6],[1150,1.2,3]].map(([f,q,g])=>{const b=A.createBiquadFilter();b.type='peaking';b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b}),hp=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=42;
  lp.connect(dv).connect(ws).connect(pk[0]).connect(pk[1]).connect(pk[2]).connect(hp).connect(eg).connect(m);const am=A.createOscillator(),ag=A.createGain();am.type='triangle';ag.gain.value=0;am.connect(ag).connect(eg.gain);am.start();const tb=A.createOscillator(),tg=A.createGain();tg.gain.value=0;tb.connect(tg).connect(m);tb.start();const os=[[.5,'sawtooth',.34],[1,'sawtooth',.42],[1.5,'triangle',.3],[2,'square',.08]].map(([k,t,g])=>{const q=A.createOscillator(),v=A.createGain();q.type=t;q.detune.value=(k*7)%5;v.gain.value=g;q.connect(v).connect(lp);q.start();return[q,k]});
  const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ns=(f,Q)=>{const q=A.createBufferSource();q.buffer=nb;q.loop=true;const b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=Q;const g=A.createGain();g.gain.value=0;q.connect(b).connect(g).connect(m);q.start();return[b,g]};
  au={A,m,nb,lp,eg,os,dv,pk,am,ag,tb,tg,intake:ns(520,1.1),pop:ns(240,.9),sq:ns(950,5),wind:ns(420,.5),bang:ns(160,.8),hiss:ns(3400,.7)}}catch(e){mute=true}}
function hear(on){if(!au)return;const t=au.A.currentTime,g=(p,v,k=.03)=>p.setTargetAtTime(v,t,k);g(au.m.gain,on&&!mute?.5:0,.08);if(!on)return;const f=s.rpm/60*C.cyl;for(const[q,k]of au.os)g(q.frequency,f*k,.02);g(au.lp.frequency,260+s.thr*1900+s.rpm*.16,.05);const rn=s.rpm/C.cut,TN={z:[88,265,1050],s:[125,430,1500],c:[78,215,820],j:[92,300,1250]}[C.id];au.pk.forEach((b,i)=>g(b.frequency,TN[i]*(1+rn*.25),.1));g(au.dv.gain,.55+s.thr*1.15,.04);g(au.eg.gain,(C.id==='s'?.15:.19)+s.thr*.2+rn*.09,.04);
  g(au.am.frequency,s.rpm/120,.03);g(au.ag.gain,.07*(1-rn)*(C.id==='s'?1.5:1),.05);g(au.intake[1].gain,s.thr*rn*.13,.05);g(au.intake[0].frequency,300+s.rpm*.13,.05);
  spool=sm(spool,s.thr*clamp(rn*1.9-.25,0,1),.06);g(au.tb.frequency,2600+spool*5200,.05);g(au.tg.gain,C.id==='c'?spool*.014:C.id==='j'?spool*.022:0,.05);
  if(lastThr>.6&&s.thr<.35&&rn>.45){if(C.id==='c'||C.id==='j')hush(C.id==='j'?.32:.2);crackle=C.id==='s'?0:3+Math.random()*4|0}lastThr=s.thr>.6?s.thr:s.thr<.35?0:lastThr;
  if(crackle>0&&Math.random()<.16&&s.thr<.4){crackle--;const p=au.pop[1].gain;p.cancelScheduledValues(t);p.setValueAtTime(.35+Math.random()*.65,t);p.setTargetAtTime(0,t+.012,.018)}
  g(au.hiss[1].gain,s.nt*.34,.04);const sl=s.air||!s.road?0:clamp((Math.max(s.slip,s.slipF*.8)-1.05)*.5,0,1)*clamp(Math.max(Math.hypot(s.u,s.w),Math.abs(s.wr*C.r))/8,0,1);g(au.sq[1].gain,sl*.42);g(au.sq[0].frequency,820+Math.min(500,Math.hypot(s.u,s.w)*14));g(au.wind[1].gain,Math.min(.3,(Math.hypot(s.u,s.w)/70)**2*.2+(s.road?0:Math.min(.2,Math.abs(s.u)*.02))))}
let spool=0,lastThr=0,crackle=0;function hush(v){const p=au.hiss[1].gain,t=au.A.currentTime;p.setValueAtTime(v,t);p.setTargetAtTime(0,t+.03,.09)}
function bang(v){if(!au)return;const g=au.bang[1].gain,t=au.A.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(Math.min(2.4,v*.25),t);g.setTargetAtTime(0,t,.07)}

// ---- drift score
let combo=0,mult=1,total=0,best=0,calm=0,shake=0,lastT=0;try{best=+localStorage.getItem('tokat350z')||0}catch(e){}
function score(dt){const v=Math.hypot(s.u,s.w),an=v>6&&s.u>1?Math.abs(Math.atan2(s.w,s.u)):0,deg=an*57.3;
  if(hit>2.5&&combo>0){combo=0;mult=1;calm=0;toast('Çarptın, seri bozuldu')}
  if(deg>13&&deg<110&&!s.air&&s.road){calm=0;combo+=deg*v*dt*.32;mult=Math.min(5,1+Math.floor(combo/900))}else if(combo>0){calm+=dt;if(calm>1.4){const p=Math.round(combo*mult);if(p>=60){total+=p;lastT=p;if(p>best){best=p;try{localStorage.setItem('tokat350z',best)}catch(e){}toast('Yeni rekor: '+p.toLocaleString('tr-TR')+' puan')}else toast('+'+p.toLocaleString('tr-TR')+' puan')}combo=0;mult=1;calm=0}}
  return deg}

// ---- cameras
let cdA=0,view=0,snap=true,cy=0,cd=5.4,ox=0,oy=0,oT=0,cyy=0,fov=62;const cp=new THREE.Vector3(),look=new THREE.Vector3();
function blocked(x0,z0,x1,z1,y){let m=1;for(const n of near){const i=n*7;if(segs[i+6]||segs[i+4]>y||segs[i+5]<y)continue;const ax=segs[i],az=segs[i+1],bx=segs[i+2]-ax,bz=segs[i+3]-az,dx=x1-x0,dz=z1-z0,D=dx*bz-dz*bx;if(Math.abs(D)<1e-6)continue;const t=((ax-x0)*bz-(az-z0)*bx)/D,q=((ax-x0)*dz-(az-z0)*dx)/D;if(t>0&&t<m&&q>=0&&q<=1)m=t}return m}
function nearPlane(){const q=cam.position,h=q.y-ground(q.x,q.z);return h<1.25||wallNear(q.x,q.z,q.y-1.1,1.9)||wallNear(q.x,q.z,q.y-.3,1.9)?.25:h>30?1.8:1.15}
function camera(dt){
  const v=Math.hypot(s.vx,s.vz),fw=view===2?1:0;shake=Math.max(shake*Math.exp(-dt*6),s.nt*.22);const j=()=>(Math.random()-.5)*shake;oT-=dt;if(oT<0&&v>2){ox*=Math.exp(-dt*3);oy*=Math.exp(-dt*3)}
  fov=sm(snap?62:fov,(fw?68:60)+Math.min(20,v*.32)+s.nt*9,Math.min(1,dt*3));cam.fov=fov;cam.near=view===2||cd<3.4?.12:nearPlane();cam.far=20500;
  if(fw){body.updateWorldMatrix(true,false);cp.set(0,1.16,-.62).applyMatrix4(body.matrixWorld);cam.position.copy(cp);cam.rotation.set(s.pitch+s.bp*.5-.03+j()*.02+oy,s.a+ox,s.roll*.8,'YXZ');snap=false;return}
  let dir=s.a;if(v>4&&s.u>0)dir+=clamp(Math.atan2(s.w,s.u),-1.2,1.2)*.62;if(snap){cy=dir;cyy=s.y}
  let e=Math.atan2(Math.sin(dir-cy),Math.cos(dir-cy));cy+=e*Math.min(1,dt*(3.2+v*.09));cyy=sm(cyy,s.y,Math.min(1,dt*9));if(Math.abs(cyy-s.y)>2)cyy=s.y;
  const D0=(view===1?8.2:5.3)*(cam.aspect<1?1.45:1)+Math.min(1.6,v*.028)+(cdA=sm(cdA,clamp(s.ax*.075,-.55,.6),Math.min(1,dt*3.5))),H=(view===1?2.9:1.65)+oy*4,a=cy+ox,bx=Math.sin(a),bz=Math.cos(a),t=blocked(s.x,s.z,s.x+bx*(D0+.5),s.z+bz*(D0+.5),s.y+1.4),D=Math.max(1.6,Math.min(D0,t*(D0+.5)-.5));cd=snap||D<cd?D:sm(cd,D,Math.min(1,dt*3));
  cp.set(s.x+bx*cd,cyy+H,s.z+bz*cd);const g=floor(cp.x,cp.z,s.y+.6)+.45;if(cp.y<g)cp.y=g;cam.position.set(cp.x+j()*.12,cp.y+j()*.12,cp.z+j()*.12);look.set(s.x-bx*1.2,cyy+.95,s.z-bz*1.2);cam.up.set(0,1,0);cam.lookAt(look);snap=false}

// ---- per frame
function smokeStep(dt){for(let i=0;i<SN;i++){const p=smD[i];if(p.t>2.7){smA[i*2+1]=0;continue}p.t+=dt;const k=p.t/2.7,dr=Math.exp(-dt*.9);p.vx*=dr;p.vz*=dr;smP[i*3]+=p.vx*dt;smP[i*3+1]+=p.vy*dt;smP[i*3+2]+=p.vz*dt;smA[i*2]=.6+4.4*Math.sqrt(k);smA[i*2+1]=p.k*.5*(1-k)*(1-k)*Math.min(1,p.t*7)}smG.attributes.position.needsUpdate=smG.attributes.q.needsUpdate=true;smM.uniforms.h.value=innerHeight*R.getPixelRatio()/(2*Math.tan(cam.fov*Math.PI/360));}
let night=false,safe=null;
function step(dt){
  if(inside(s.x,s.z))safe=[s.x,s.z];else if(safe){[s.x,s.z]=safe;s.vx*=-.2;s.vz*=-.2;toast('Haritanın sınırı burası')}
  gather();hit=0;hitEdge=false;const n=Math.max(1,Math.ceil(dt*240-1e-6));for(let i=0;i<n;i++)sub(dt/n);
  car.position.set(s.x,s.y,s.z);car.rotation.set(s.pitch,s.a,s.roll);body.rotation.set(s.bp,0,-s.br);body.position.y=s.bh;for(const b of[bodyS,bodyC,bodyJ]){b.rotation.copy(body.rotation);b.position.y=s.bh}car.updateMatrixWorld();
  wheels.forEach((w,i)=>{const[p,q]=WP[i],pl=s.yT+Math.tan(s.pitch)*(p)-Math.tan(s.roll)*q;w.st.position.y=C.r+(s.air?-.05:clamp(s.hw[i]-pl,-.07,.07));w.st.rotation.y=i<2?s.steer:0;w.sp.rotation.x=wheelS[i].rotation.x=wheelC[i].rotation.x=wheelJ[i].rotation.x=-s.wrot[i<2?0:1]});
  const fx=-Math.sin(s.a),fz=-Math.cos(s.a),lx=-Math.cos(s.a),lz=Math.sin(s.a);
  for(let i=0;i<4;i++){const[p,q]=WP[i],sl=i<2?s.slipF:s.slip,v=Math.max(Math.hypot(s.u,s.w),Math.abs(s.wr*C.r)*(i<2?0:1)),al=!s.air&&v>2.5?clamp((sl-1.3)*.4,0,.72):0,x=s.x+fx*p+lx*q,z=s.z+fz*p+lz*q;skid(i,x,s.hw[i],z,s.road?al:0);if(i>1&&al>.18&&Math.random()<dt*62*(s.road?1:.5))puff(x,s.hw[i]+.12,z,al*(s.road?1:.6)*(1-.78*(cfg.wet||0)))}
  smokeStep(dt);
  {const go=(ctlIn.t>.3||ctlIn.b>.3)&&!ctlIn.h&&!s.burn&&!api.hold,v=Math.hypot(s.vx,s.vz);s.touch-=dt;s.jam=go&&v<1.1?s.jam+dt:Math.max(0,s.jam-dt*3);
    RAD+=clamp((s.jam>.7&&s.touch>0?.5:.86)-RAD,-dt*2,dt*.5);
    if(s.jam>1&&s.touch>0){const d=ctlIn.t>.3?1:-1;s.vx-=Math.sin(s.a)*d*dt*7;s.vz-=Math.cos(s.a)*d*dt*7}
    if(s.jam>2.6){s.jam=0;if(!api.unstick||!api.unstick())reset();toast('Araba sıkıştı, yola koydum')}}
  if(hit>1){shake=Math.min(3,hit*.3);bang(hit);if(hitEdge)toast('Haritanın sınırı burası')}
  const wy=o.waterAt(s.x,s.z);wet=!s.road&&wy>s.y+.45?wet+dt:0;if(wet>1.2){wet=0;reset();toast('Irmağa düştün, yola koydum')}
  const br=s.brk>.05||(s.hb>0);lampR.emissiveIntensity=night?(br?7:2):(br?5:.12);lampB.emissiveIntensity=br?7:.05;lampRev.emissiveIntensity=s.gear<0?2:0;flames(dt);
  const deg=score(dt);camera(dt);hear(true);return deg}
function setNight(on){night=on;head.visible=on&&car.visible;lampW.emissiveIntensity=on?6:.12;for(const m of[paint,paint2,paint3,paint4,glass,chrome,black,lampW,lampR,lampB])m.envMapIntensity=on?m===glass?1.5:1.25:m===paint||m===paint2||m===paint3||m===paint4?.95:1.1;smM.uniforms.c.value.setScalar(on?.16:.63)}
function show(v){car.visible=v;head.visible=v&&night;if(!v)hear(false);snap=true}

// what the robot borrows from the car
const kit={body,wheels,group:car,mats:{paint,glass,black,chrome,lampW,lampR,lampB,lampRev},wg,key,audio:()=>mute?null:au,on:()=>onRoad,
  flame(k){const g=new THREE.Group(),m=flM.clone();for(const f of fl.slice(0,2)){const q=new THREE.Mesh(f.geometry,m);q.frustumCulled=false;g.add(q)}g.scale.set(k,k,k);g.visible=false;g.userData.set=(v,t)=>{m.uniforms.k.value=v;m.uniforms.t.value=t%50};return g},
  hide(v){bodies[C.id].visible=!v;for(const w of wheels)w.st.visible=!v;if(v){s.nt=0;s.nos=false;combo=0}},
  quiet(){if(!au)return;const t=au.A.currentTime,g=(p,v)=>p.setTargetAtTime(v,t,.05);g(au.m.gain,mute?0:.5);for(const p of[au.eg.gain,au.hiss[1].gain,au.sq[1].gain,au.wind[1].gain])g(p,0)},
  light(v,p,c=0x5aa0ff){flL.color.setHex(c);flL.intensity=v;car.worldToLocal(flL.position.copy(p))},
  carry(x,y,z,a){car.position.set(x,y,z);car.rotation.set(0,a,0);car.updateMatrixWorld()},
  launch(vx,vz,y,vy){s.vx=vx;s.vz=vz;const u=-vx*Math.sin(s.a)-vz*Math.cos(s.a);s.wf=s.wr=u/C.r;s.gear=1;while(s.gear<C.gear.length&&u>[13,22,31,40,51][s.gear-1])s.gear++;if(y!==null){s.y=y;s.vy=vy;s.air=true;s.pitch=s.roll=0}flL.position.set(0,.35,3.5)},
  wheelsNow(){car.position.set(s.x,s.y,s.z);car.rotation.set(s.pitch,s.a,s.roll);car.updateMatrixWorld()}};
kit.s={body:bodyS,group:car,mats:{...mats,paint:paint2,lampRev},wheels:wheels.map((w,i)=>({st:w.st,s:wheelS[i],x:0}))};
kit.c={body:bodyC,group:car,mats:{...mats,paint:paint3,lampRev},wheels:wheels.map((w,i)=>({st:w.st,s:wheelC[i],x:0}))};
kit.j={body:bodyJ,group:car,mats:{...mats,paint:paint4,lampRev},wheels:wheels.map((w,i)=>({st:w.st,s:wheelJ[i],x:0}))};
const colorsJ=[['Lacivert',0x0b2f8a],['Kırmızı',0xa50d14],['Beyaz',0xe2e4e4],['Siyah',0x0a0b0d],['Gri',0x5a6068],['Yeşil',0x0d5a34]];
const colorsC=[['Gümüş',0xaab1b8],['Beyaz',0xdfe1e0],['Kırmızı',0x9a0c14],['Mavi',0x123a78],['Siyah',0x0a0b0d],['Mor',0x4a2470]];
const api={nearPlane,spawnA:spawn,hold:false,unstick:null,addSeg,addPost,roadAt,dyn:null,struck:null,street(x,z){noRoof=true;const y=floor(x,z,ground(x,z)+9);noRoof=false;return y},kit,puff,smoke:smokeStep,s,cfg,in:ctlIn,C,car,step,sub,place,reset,lane,floor,roadAt,segs,wallNear,show,setNight,sound,colors,shiftTo,gather,camera,
  // a still copy of one of the cars, in its own paint, for the showrooms
  showCar(id,hex){const g=bodies[id].clone(true),P=paints[id],p=P.clone();p.color.setHex(hex);g.visible=true;const G=new THREE.Group();G.add(g);const d=CARS[id];[[d.a,d.tf],[d.a,-d.tf],[-d.b,d.tr],[-d.b,-d.tr]].forEach((v,i)=>{const w=wheels[i].st.clone(true);w.position.set(-v[1],d.r,-v[0]);w.rotation.set(0,0,0);const o=wheels[i].st.children;w.children.forEach((c,j)=>{c.visible=o[j]===wheelS[i]?id==='s':o[j]===wheelC[i]?id==='c':o[j]===wheelJ[i]?id==='j':id==='z'});G.add(w)});G.traverse(m=>{if(m.isMesh){if(m.material===P)m.material=p;m.castShadow=m.receiveShadow=true}});return G},
  setCar,get id(){return C.id},sahin:()=>sah.bake(),get palette(){return C.id==='s'?colorsS:C.id==='c'?colorsC:C.id==='j'?colorsJ:colors},get name(){return C.name},paint(c){paints[C.id].color.setHex(c)},view(){view=(view+1)%3;snap=true;return view},orbit(x,y){ox-=x*.005;oy=clamp(oy+y*.003,-.3,.9);oT=1.6},mute(){mute=!mute;if(!mute)sound();if(au)au.m.gain.setTargetAtTime(mute?0:.5,au.A.currentTime,.05);return mute},blur(){hear(false)},
  get boost(){return s.nt},get hit(){return hit},get score(){return{combo,mult,total,best}}};
return api;
}
