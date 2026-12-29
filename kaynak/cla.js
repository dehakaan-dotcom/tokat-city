// Mercedes-AMG CLA 45 S (C118): 4701 x 1857 x 1407 mm, wheelbase 2729 mm, tracks 1616/1596 mm, tyres 255/35 R19.
// Modelled by hand from the data sheet; no maker's badge. Axes as in car.js: nose at -z.
function buildCla(THREE,mt){
const {paint,glass,black,chrome,lampW,lampR,lampB}=mt,G=new THREE.Group(),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const gloss=new THREE.MeshStandardMaterial({color:0x08090a,roughness:.22,metalness:.2}),plast=new THREE.MeshStandardMaterial({color:0x15171a,roughness:.7}),line=new THREE.MeshStandardMaterial({color:0x08080a,roughness:.9}),steel=new THREE.MeshStandardMaterial({color:0xb9bec3,metalness:.9,roughness:.25}),red=new THREE.MeshStandardMaterial({color:0xa80f14,roughness:.4}),rimM=new THREE.MeshStandardMaterial({color:0x7d848b,metalness:.85,roughness:.28,side:THREE.DoubleSide});
const curve=pts=>z=>{if(z<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(z<=pts[i][0]){const p0=pts[Math.max(i-2,0)],p1=pts[i-1],p2=pts[i],p3=pts[Math.min(i+1,pts.length-1)],h=p2[0]-p1[0],t=(z-p1[0])/h,m1=(p2[1]-p0[1])/(p2[0]-p0[0])*h,m2=(p3[1]-p1[1])/(p3[0]-p1[0])*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p1[1]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[1]+(t3-t2)*m2}return pts[pts.length-1][1]};
const ZF=-1.3,ZR=1.43,AR=.375,Z0=-2.235,Z1=2.465,R=.33;
const wid=curve([[Z0,.6],[-2.13,.735],[-1.95,.83],[-1.7,.885],[ZF,.925],[-.6,.9],[.4,.9],[ZR,.928],[1.9,.895],[2.25,.815],[Z1,.68]]);
const shd=curve([[Z0,.63],[-2.05,.7],[-1.7,.765],[ZF,.82],[-.6,.885],[.4,.92],[ZR,.955],[2,.975],[2.3,.985],[Z1,.965]]);
const mid=curve([[Z0,.665],[-2.05,.765],[-1.7,.845],[ZF,.915],[-.82,.985],[.4,1],[1.6,1.015],[2.1,1.03],[2.38,1.055],[Z1,1.04]]);
const roof=curve([[-.88,.97],[-.6,1.105],[-.2,1.285],[.12,1.372],[.45,1.405],[.8,1.392],[1.15,1.325],[1.55,1.195],[1.9,1.07],[2.02,1.02]]);
const low=z=>{for(const c of[ZF,ZR])if(Math.abs(z-c)<AR)return R+Math.sqrt(AR*AR-(z-c)**2);return z<-1.7?.17:z>1.83?.24:.17};
const pt=(z,k,off=0)=>{const W=wid(z),yl=low(z),ys=shd(z),yc=mid(z);let x,y;if(k<=1){y=yl+(ys-yl)*k;const f=(y-.17)/(ys-.17);x=W*(1-.075*(1-f)**2-.05*Math.max(0,f-.7)**1.4/.185)+.011*Math.exp(-(((f-.7)/.05)**2))-.012*Math.exp(-(((f-.42)/.14)**2))*(Math.abs(z-.06)<1?1-Math.abs(z-.06)**4:0)+off}
  else{const v=k-1;x=W*.95*(1-v)+off*(1-v);y=ys+(yc-ys)*Math.sin(Math.min(1,v)*Math.PI/2)**.8+.012*Math.exp(-(((v-.38)/.08)**2))*(z<-.9?1:0)+off}
  const e=z<0?clamp((-2.08-z)/.155,0,1):clamp((z-2.3)/.165,0,1);return[x,y,z+(z<0?1:-1)*e*(.09*Math.abs(y-.42))+(z<0?-off:off)*(e>0?1:0)]};
const add=(g,m,p=G)=>{const q=new THREE.Mesh(g,m);p.add(q);return q};
const sheet=(f,nu,nv,m,flip,shadow)=>{const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(...f(i/nu,j/nv));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;flip?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();m.side=THREE.DoubleSide;const q=add(g,m);q.castShadow=!!shadow;return q};
const mir=(s,f)=>(u,v)=>{const r=f(u,v);r[0]*=s;return r},both=f=>{f(-1);f(1)};
const cols=[];for(let i=0;i<=88;i++)cols.push(Z0+(Z1-Z0)*i/88);for(const c of[ZF,ZR])for(const d of[-AR,AR])cols.push(c+d-.002,c+d+.002);cols.sort((a,b)=>a-b);
const ks=[0,.1,.25,.4,.52,.62,.68,.72,.76,.84,.92,1,1.03,1.1,1.22,1.32,1.38,1.44,1.6,1.8,2];
both(s=>{const n=ks.length-1;sheet(mir(s,(u,v)=>pt(cols[Math.round(u*(cols.length-1))],ks[Math.round(v*n)])),cols.length-1,n,paint,s<0,true)});
for(const z of[Z0,Z1])sheet((u,v)=>{const e=pt(z,Math.min(v*1.0001,1)),t=u*2-1;return[e[0]*t,v>=1?shd(z)+(mid(z)-shd(z))*Math.sin((1-Math.abs(t))*Math.PI/2)**.8:e[1],e[2]]},12,10,paint,z>0);
// cabin: frameless side glass under one long arch, falling into the short tail
const cab=(z,k,off=0)=>{const yb=shd(z)-.02,yr=Math.max(roof(z),yb+.004),h=yr-yb,bw=wid(z)*.94,tw=bw-.27*Math.pow(clamp(h/.5,0,1),1.15);let x,y;if(k<=1){x=bw+(tw-bw)*Math.pow(k,1.25)+off;y=yb+h*k*.94+off*.4}else{const v=k-1;x=tw*(1-v)+off*(1-v);y=yb+h*(.94+.06*Math.sin(Math.min(1,v*1.4)*Math.PI/2))+off}return[x,y,z]};
both(s=>{sheet(mir(s,(u,v)=>cab(-.88+2.9*u,v*2)),70,22,paint,s<0,true);
  const vv=v=>.13+.74*v,zf=w=>-.74+.62*w,zr=w=>1.72-.5*w,win=(a,b,m,o,g=0)=>sheet(mir(s,(u,v)=>{const w=vv(v)+(v-.5)*g*2,x0=a(w)-g,x1=b(w)+g;return cab(x0+(x1-x0)*u,w,o)}),20,8,m,s<0),B=()=>.36,B2=()=>.43;
  win(zf,zr,gloss,.004,.02);win(zf,B,glass,.008);win(B2,w=>1.28-.16*w,glass,.008);win(w=>1.32-.16*w,w=>zr(w)-.02,glass,.008);
  sheet(mir(s,(u,v)=>cab(-.8+2.6*u,.075+.03*v,.007)),40,1,steel,s<0);
  sheet(mir(s,(u,v)=>cab(-.86+.9*u,1.04+.96*v,.004)),18,8,gloss,s<0);sheet(mir(s,(u,v)=>cab(-.84+.85*u,1.08+.92*v,.008)),18,8,glass,s<0);
  sheet(mir(s,(u,v)=>cab(.12+.86*u,1.12+.88*v,.006)),12,6,glass,s<0);
  sheet(mir(s,(u,v)=>cab(1.1+.86*u,1.05+.95*v,.004)),18,8,gloss,s<0);sheet(mir(s,(u,v)=>cab(1.13+.79*u,1.09+.91*v,.008)),18,8,glass,s<0)});
const box=(w,h,d,x,y,z,m,rx=0,ry=0,rz=0)=>{const q=add(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);return q};
const patch=(s,z0,z1,k0,k1,m,o,nu=10,nv=4)=>sheet(mir(s,(u,v)=>{const a=typeof k0==='function'?k0(u):k0,b=typeof k1==='function'?k1(u):k1;return pt(z0+(z1-z0)*u,a+(b-a)*v,o)}),nu,nv,m,s<0);
box(1.45,.1,3.9,0,.2,.1,black);
both(s=>{for(const z of[ZF,ZR]){const a=add(new THREE.CylinderGeometry(AR-.004,AR-.004,.44,24,1,true),new THREE.MeshStandardMaterial({color:0x050506,roughness:1,side:THREE.BackSide}));a.rotation.z=Math.PI/2;a.position.set(s*.64,R,z)}
  for(const z of[-.8,.395,1.17])patch(s,z,z+.009,.02,.985,line,.002,1,12);
  patch(s,ZF+AR+.02,ZR-AR-.02,-.12,.02,gloss,.03,20,3);
  for(const z of[.2,1.02])box(.02,.028,.19,s*(wid(z)-.012),.815,z,paint);
  box(.17,.115,.075,s*.985,1.03,-.52,gloss,0,s*.14);box(.18,.035,.08,s*.985,1.09,-.52,paint,0,s*.14);box(.11,.025,.05,s*.875,.985,-.52,gloss);box(.13,.09,.006,s*.985,1.028,-.478,chrome,0,s*.14);
  // swept headlamps with a light brow, side air intakes
  patch(s,Z0+.006,-1.79,u=>.7+.06*u,u=>.985-.1*u*u,gloss,.004,16,5);patch(s,Z0+.02,-1.83,u=>.9+.0*u,u=>.965-.075*u*u,lampW,.009,14,2);
  for(const z of[-2.17,-2.06])patch(s,z-.045,z+.045,.745,.865,lampW,.009,4,3);
  patch(s,Z0+.004,-1.86,.1,u=>.5-.12*u,gloss,.005,12,4);for(const k of[.2,.33])patch(s,Z0,-1.88,k,k+.035,plast,.016,10,1);
  // slim tail lamps that run round the corner
  patch(s,2.13,Z1-.004,u=>.86-.1*u,.95,gloss,.004,12,4);patch(s,2.16,Z1-.004,u=>.875-.09*u,.935,lampR,.009,12,3);
  box(.3,.075,.03,s*.51,.862,Z1-.028,gloss);box(.285,.055,.03,s*.505,.862,Z1-.018,lampR);box(.1,.02,.03,s*.42,.84,Z1-.01,lampB);
  for(const x of[.44,.56]){const e=add(new THREE.CylinderGeometry(.046,.046,.14,20,1,true),chrome),f=add(new THREE.CylinderGeometry(.041,.041,.01,20),line);for(const q of[e,f]){q.rotation.x=Math.PI/2;q.position.set(s*x,.3,Z1+.005)}f.position.z=Z1+.02;e.material.side=THREE.DoubleSide}
  box(.06,.16,.05,s*.615,.52,Z1-.03,gloss,0,s*.5);box(.016,.1,.1,s*.21,.27,Z1+.0,plast);box(.016,.1,.1,s*.07,.27,Z1+.0,plast)});
// grille with upright bars, wide lower intake, splitter
{const sh=new THREE.Shape();sh.moveTo(-.4,.12);sh.lineTo(.4,.12);sh.quadraticCurveTo(.47,.04,.5,-.12);sh.lineTo(-.5,-.12);sh.quadraticCurveTo(-.47,.04,-.4,.12);const g=add(new THREE.ShapeGeometry(sh),line);g.rotation.set(-.06,Math.PI,0);g.position.set(0,.51,Z0-.004);for(let i=-7;i<=7;i++)box(.012,.235-.006*Math.abs(i)*.4,.02,i*.06,.51,Z0-.012,steel,.06)}
box(1.06,.13,.02,0,.27,Z0+.006,line);box(1.0,.012,.02,0,.27,Z0-.004,plast);box(1.34,.022,.2,0,.172,Z0+.09,gloss);
box(1.2,.15,.05,0,.3,Z1-.012,gloss);box(1.02,.01,.02,0,.38,Z1+.012,chrome);box(1.24,.022,.15,0,1.062,Z1-.09,paint,.16);box(.3,.018,.02,0,1.03,Z1-.004,lampB);box(1.0,.008,.012,0,.93,Z1-.028,line);
const cv=document.createElement('canvas');cv.width=512;cv.height=112;{const q=cv.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,512,112);q.fillStyle='#0b3d91';q.fillRect(0,0,52,112);q.fillStyle='#fff';q.font='700 30px Arial';q.textAlign='center';q.fillText('TR',26,98);q.fillStyle='#111';q.font='700 92px Arial';q.fillText('60 T 045',282,89,430)}
const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.MeshStandardMaterial({map:tx,roughness:.5});pm.name='plate';
const p1=add(new THREE.PlaneGeometry(.52,.114),pm);p1.position.set(0,.56,Z1+.004);const p2=add(new THREE.PlaneGeometry(.52,.114),pm);p2.position.set(0,.345,Z0-.02);p2.rotation.y=Math.PI;
// one wheel, outside face towards +x (k=1): thin twin spokes, red callipers
const tyre=new THREE.MeshStandardMaterial({color:0x101112,roughness:.9});
function wheel(k){const g=new THREE.Group(),w=.25,t=add(new THREE.TorusGeometry(.286,.044,10,40),tyre,g);t.rotation.y=Math.PI/2;t.scale.z=w/.088;t.castShadow=true;const c=add(new THREE.CylinderGeometry(R,R,w*.82,40,1,true),tyre,g);c.rotation.z=Math.PI/2;
  const r=add(new THREE.CylinderGeometry(.25,.25,w*.9,36,1,true),rimM,g);r.rotation.z=Math.PI/2;const lip=add(new THREE.TorusGeometry(.25,.01,8,40),steel,g);lip.rotation.y=Math.PI/2;lip.position.x=k*w*.46;
  const d=add(new THREE.CylinderGeometry(.178,.178,.024,28),steel,g);d.rotation.z=Math.PI/2;
  for(let i=0;i<10;i++){const a=i*Math.PI/5+(i%2?.12:-.12)*1.2,b=add(new THREE.BoxGeometry(.03,.225,.022),rimM,g);b.position.set(k*w*.4,Math.cos(a)*.135,Math.sin(a)*.135);b.rotation.x=a}
  const h=add(new THREE.CylinderGeometry(.045,.05,.05,18),rimM,g);h.rotation.z=Math.PI/2;h.position.x=k*w*.4;return g}
return{G,wheel,red}}
