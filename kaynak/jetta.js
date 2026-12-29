// VW Jetta GLI (Mk7 facelift): 4747 x 1799 x 1455 mm, wheelbase 2681 mm, tracks 1539/1548 mm; here lowered, on wider wheels.
// Modelled by hand from the data sheet; no maker's badge. Axes as in car.js: nose at -z.
function buildJetta(THREE,mt){
const {paint,glass,black,chrome,lampW,lampR,lampB}=mt,G=new THREE.Group(),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const gloss=new THREE.MeshStandardMaterial({color:0x08090a,roughness:.22,metalness:.2}),plast=new THREE.MeshStandardMaterial({color:0x15171a,roughness:.7}),line=new THREE.MeshStandardMaterial({color:0x08080a,roughness:.9}),steel=new THREE.MeshStandardMaterial({color:0xb9bec3,metalness:.9,roughness:.25}),red=new THREE.MeshStandardMaterial({color:0xc8101a,roughness:.35,emissive:0x300204}),rimM=new THREE.MeshStandardMaterial({color:0x1b1d20,metalness:.8,roughness:.3,side:THREE.DoubleSide});
const curve=pts=>z=>{if(z<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(z<=pts[i][0]){const p0=pts[Math.max(i-2,0)],p1=pts[i-1],p2=pts[i],p3=pts[Math.min(i+1,pts.length-1)],h=p2[0]-p1[0],t=(z-p1[0])/h,m1=(p2[1]-p0[1])/(p2[0]-p0[0])*h,m2=(p3[1]-p1[1])/(p3[0]-p1[0])*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p1[1]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[1]+(t3-t2)*m2}return pts[pts.length-1][1]};
const ZF=-1.27,ZR=1.411,AR=.37,Z0=-2.155,Z1=2.592,R=.325;
const wid=curve([[Z0,.66],[-2.06,.775],[-1.9,.845],[-1.65,.89],[ZF,.922],[-.62,.893],[.4,.893],[ZR,.926],[1.95,.888],[2.38,.835],[Z1,.74]]);
const shd=curve([[Z0,.7],[-2.0,.765],[-1.65,.81],[ZF,.85],[-.6,.9],[.4,.93],[ZR,.955],[2.1,.968],[2.45,.965],[Z1,.95]]);
const mid=curve([[Z0,.735],[-2.0,.83],[-1.65,.89],[ZF,.945],[-.84,1.0],[.4,1.02],[1.7,1.055],[2.1,1.075],[2.45,1.09],[Z1,1.085]]);
const roof=curve([[-.88,.985],[-.6,1.125],[-.25,1.295],[.05,1.385],[.4,1.425],[.8,1.418],[1.15,1.37],[1.5,1.255],[1.85,1.11],[1.97,1.055]]);
const low=z=>{for(const c of[ZF,ZR])if(Math.abs(z-c)<AR)return R+Math.sqrt(AR*AR-(z-c)**2);return z<-1.66?.16:z>1.8?.22:.17};
const pt=(z,k,off=0)=>{const W=wid(z),yl=low(z),ys=shd(z),yc=mid(z);let x,y;if(k<=1){y=yl+(ys-yl)*k;const f=(y-.17)/(ys-.17);x=W*(1-.075*(1-f)**2-.05*Math.max(0,f-.7)**1.4/.185)+.011*Math.exp(-(((f-.7)/.05)**2))-.012*Math.exp(-(((f-.42)/.14)**2))*(Math.abs(z-.07)<1?1-Math.abs(z-.07)**4:0)+off}
  else{const v=k-1;x=W*.95*(1-v)+off*(1-v);y=ys+(yc-ys)*Math.sin(Math.min(1,v)*Math.PI/2)**.8+.012*Math.exp(-(((v-.38)/.08)**2))*(z<-.9?1:0)+off}
  const e=z<0?clamp((-2.0-z)/.155,0,1):clamp((z-2.43)/.162,0,1);return[x,y,z+(z<0?1:-1)*e*(.09*Math.abs(y-.42))+(z<0?-off:off)*(e>0?1:0)]};
const add=(g,m,p=G)=>{const q=new THREE.Mesh(g,m);p.add(q);return q};
const sheet=(f,nu,nv,m,flip,shadow)=>{const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(...f(i/nu,j/nv));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;flip?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();m.side=THREE.DoubleSide;const q=add(g,m);q.castShadow=!!shadow;return q};
const mir=(s,f)=>(u,v)=>{const r=f(u,v);r[0]*=s;return r},both=f=>{f(-1);f(1)};
const cols=[];for(let i=0;i<=88;i++)cols.push(Z0+(Z1-Z0)*i/88);for(const c of[ZF,ZR])for(const d of[-AR,AR])cols.push(c+d-.002,c+d+.002);cols.sort((a,b)=>a-b);
const ks=[0,.1,.25,.4,.52,.62,.68,.72,.76,.84,.92,1,1.03,1.1,1.22,1.32,1.38,1.44,1.6,1.8,2];
both(s=>{const n=ks.length-1;sheet(mir(s,(u,v)=>pt(cols[Math.round(u*(cols.length-1))],ks[Math.round(v*n)])),cols.length-1,n,paint,s<0,true)});
for(const z of[Z0,Z1])sheet((u,v)=>{const e=pt(z,Math.min(v*1.0001,1)),t=u*2-1;return[e[0]*t,v>=1?shd(z)+(mid(z)-shd(z))*Math.sin((1-Math.abs(t))*Math.PI/2)**.8:e[1],e[2]]},12,10,paint,z>0);
// cabin: frameless side glass under one long arch, falling into the short tail
const cab=(z,k,off=0)=>{const yb=shd(z)-.02,yr=Math.max(roof(z),yb+.004),h=yr-yb,bw=wid(z)*.94,tw=bw-.27*Math.pow(clamp(h/.5,0,1),1.15);let x,y;if(k<=1){x=bw+(tw-bw)*Math.pow(k,1.25)+off;y=yb+h*k*.94+off*.4}else{const v=k-1;x=tw*(1-v)+off*(1-v);y=yb+h*(.94+.06*Math.sin(Math.min(1,v*1.4)*Math.PI/2))+off}return[x,y,z]};
both(s=>{sheet(mir(s,(u,v)=>cab(-.88+2.85*u,v*2)),70,22,paint,s<0,true);
  const vv=v=>.13+.74*v,zf=w=>-.72+.66*w,zr=w=>1.55-.36*w,win=(a,b,m,o,g=0)=>sheet(mir(s,(u,v)=>{const w=vv(v)+(v-.5)*g*2,x0=a(w)-g,x1=b(w)+g;return cab(x0+(x1-x0)*u,w,o)}),20,8,m,s<0),B=()=>.36,B2=()=>.43;
  win(zf,zr,gloss,.004,.02);win(zf,B,glass,.008);win(B2,w=>1.28-.16*w,glass,.008);win(w=>1.325-.16*w,w=>zr(w)-.015,glass,.008);
  sheet(mir(s,(u,v)=>cab(-.76+2.38*u,.075+.03*v,.007)),40,1,steel,s<0);
  sheet(mir(s,(u,v)=>cab(-.86+.9*u,1.04+.96*v,.004)),18,8,gloss,s<0);sheet(mir(s,(u,v)=>cab(-.84+.85*u,1.08+.92*v,.008)),18,8,glass,s<0);
  sheet(mir(s,(u,v)=>cab(.06+1.0*u,1.03+.97*v,.005)),14,8,gloss,s<0);sheet(mir(s,(u,v)=>cab(.14+.8*u,1.2+.8*v,.009)),12,6,glass,s<0);
  sheet(mir(s,(u,v)=>cab(1.08+.84*u,1.05+.95*v,.004)),18,8,gloss,s<0);sheet(mir(s,(u,v)=>cab(1.11+.77*u,1.09+.91*v,.008)),18,8,glass,s<0)});
const box=(w,h,d,x,y,z,m,rx=0,ry=0,rz=0)=>{const q=add(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);return q};
const patch=(s,z0,z1,k0,k1,m,o,nu=10,nv=4)=>sheet(mir(s,(u,v)=>{const a=typeof k0==='function'?k0(u):k0,b=typeof k1==='function'?k1(u):k1;return pt(z0+(z1-z0)*u,a+(b-a)*v,o)}),nu,nv,m,s<0);
box(1.42,.1,3.95,0,.2,.12,black);
both(s=>{for(const z of[ZF,ZR]){const a=add(new THREE.CylinderGeometry(AR-.004,AR-.004,.44,24,1,true),new THREE.MeshStandardMaterial({color:0x050506,roughness:1,side:THREE.BackSide}));a.rotation.z=Math.PI/2;a.position.set(s*.63,R,z)}
  for(const z of[-.78,.41,1.2])patch(s,z,z+.009,.02,.985,line,.002,1,12);
  patch(s,ZF+AR+.02,ZR-AR-.02,-.15,.03,gloss,.045,20,3);patch(s,ZF+AR+.02,ZR-AR-.02,.03,.045,red,.047,20,1);
  // the long crease under the windows
  patch(s,-1.7,2.2,.905,.918,line,.0025,50,1);
  for(const z of[.22,1.04])box(.02,.03,.2,s*(wid(z)-.01),.845,z,paint);
  box(.17,.12,.08,s*.98,1.055,-.5,gloss,0,s*.14);box(.18,.035,.085,s*.98,1.118,-.5,paint,0,s*.14);box(.11,.025,.05,s*.87,1.0,-.5,gloss);box(.13,.09,.006,s*.98,1.055,-.455,chrome,0,s*.14);
  // slim lamps in line with the grille, a light line above, big corner intakes
  patch(s,Z0+.004,-1.66,u=>.7+.05*u,u=>.99-.12*u*u,gloss,.004,18,5);patch(s,Z0+.012,-1.7,u=>.92+.0*u,u=>.965-.07*u*u,lampW,.009,16,2);
  for(const z of[-2.075,-1.965,-1.86])patch(s,z-.038,z+.038,.755,.875,lampW,.009,4,3);
  patch(s,Z0+.004,-1.8,.1,u=>.52-.1*u,gloss,.005,12,4);for(const k of[.2,.33])patch(s,Z0,-1.83,k,k+.03,plast,.018,10,1);patch(s,Z0,-1.86,u=>.52-.08*u,u=>.535-.08*u,red,.012,10,1);
  // wedge tail lamps reaching into the boot lid
  patch(s,2.12,Z1-.004,u=>.8-.1*u,u=>.86+.12*u,gloss,.004,14,4);patch(s,2.17,Z1-.004,u=>.825-.09*u,u=>.85+.105*u,lampR,.009,14,3);
  box(.33,.1,.03,s*.56,.885,Z1-.02,gloss,0,0,s*.06);box(.315,.026,.03,s*.555,.91,Z1-.01,lampR,0,0,s*.06);box(.03,.075,.03,s*.7,.885,Z1-.01,lampR);box(.16,.02,.03,s*.6,.865,Z1-.01,lampB);
  for(const x of[.5]){const e=add(new THREE.CylinderGeometry(.056,.056,.15,24,1,true),chrome),f=add(new THREE.CylinderGeometry(.05,.05,.01,20),line);for(const q of[e,f]){q.rotation.x=Math.PI/2;q.position.set(s*x,.29,Z1+.0)}f.position.z=Z1+.02;e.material.side=THREE.DoubleSide}
  box(.05,.17,.05,s*.7,.5,Z1-.05,gloss,0,s*.4);for(const x of[.1,.26,.4])box(.014,.12,.16,s*x,.24,Z1-.03,plast);
  box(.012,.09,.26,s*.7,.2,Z0+.13,gloss)});
// slim grille between the lamps with its red line, honeycomb intake, splitter
box(1.1,.115,.02,0,.632,Z0-.001,line);for(const y of[.6,.632,.664])box(1.08,.007,.02,0,y,Z0-.008,steel);box(1.24,.013,.024,0,.575,Z0-.009,red);box(1.2,.014,.024,0,.7,Z0-.007,lampW);
box(1.06,.24,.02,0,.35,Z0+.001,line);for(let i=-9;i<=9;i++)for(let j=0;j<4;j++)if(Math.abs(i*.056+(j%2)*.028)<.51)box(.034,.034,.014,i*.056+(j%2)*.028,.265+j*.056,Z0-.008,plast,0,0,Math.PI/4);
box(1.32,.02,.24,0,.15,Z0+.08,gloss);box(1.26,.012,.02,0,.168,Z0-.035,red);
// diffuser, boot lid, duck tail
box(1.26,.17,.05,0,.29,Z1-.012,gloss);box(.9,.008,.012,0,.79,Z1-.012,line);box(1.36,.02,.16,0,1.105,Z1-.09,gloss,.24);box(1.2,.012,.02,0,1.124,Z1-.014,gloss);box(.3,.016,.02,0,1.06,Z1-.004,lampB);
const cv=document.createElement('canvas');cv.width=512;cv.height=112;{const q=cv.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,512,112);q.fillStyle='#0b3d91';q.fillRect(0,0,52,112);q.fillStyle='#fff';q.font='700 30px Arial';q.textAlign='center';q.fillText('TR',26,98);q.fillStyle='#111';q.font='700 92px Arial';q.fillText('60 T 022',282,89,430)}
const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.MeshStandardMaterial({map:tx,roughness:.5});pm.name='plate';
const p1=add(new THREE.PlaneGeometry(.52,.114),pm);p1.position.set(0,.62,Z1+.006);const p2=add(new THREE.PlaneGeometry(.52,.114),pm);p2.position.set(0,.47,Z0-.022);p2.rotation.y=Math.PI;
// one wheel, outside face towards +x (k=1): five split spokes in black with a red rim line, big discs
const tyre=new THREE.MeshStandardMaterial({color:0x101112,roughness:.9});
function wheel(k){const g=new THREE.Group(),w=.25,t=add(new THREE.TorusGeometry(.283,.042,10,40),tyre,g);t.rotation.y=Math.PI/2;t.scale.z=w/.084;t.castShadow=true;const c=add(new THREE.CylinderGeometry(R,R,w*.82,40,1,true),tyre,g);c.rotation.z=Math.PI/2;
  const r=add(new THREE.CylinderGeometry(.249,.249,w*.9,36,1,true),rimM,g);r.rotation.z=Math.PI/2;const lip=add(new THREE.TorusGeometry(.249,.008,8,40),red,g);lip.rotation.y=Math.PI/2;lip.position.x=k*w*.47;
  const d=add(new THREE.CylinderGeometry(.17,.17,.026,28),steel,g);d.rotation.z=Math.PI/2;
  for(let i=0;i<5;i++)for(const o of[-.17,.17]){const a=i*Math.PI*.4+o,b=add(new THREE.BoxGeometry(.034,.215,.03),rimM,g);b.position.set(k*w*.41,Math.cos(a)*.137,Math.sin(a)*.137);b.rotation.x=a-o*.35}
  const h=add(new THREE.CylinderGeometry(.05,.056,.05,18),rimM,g);h.rotation.z=Math.PI/2;h.position.x=k*w*.41;return g}
return{G,wheel,red}}
