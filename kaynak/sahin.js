// Tofas Sahin 1.6 (1996-2002), modelled by hand after photos: 4316 x 1642 x 1437 mm, wheelbase 2490 mm.
// Axes as in car.js: nose at -z. bake() turns the same model into one geometry for traffic and rivals (nose at +z).
function buildSahin(THREE,mt){
const {paint,glass,black,chrome,lampW,lampR,lampB}=mt,G=new THREE.Group(),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const amber=new THREE.MeshStandardMaterial({color:0xd9780f,roughness:.3,emissive:0xff8a10,emissiveIntensity:.08}),plast=new THREE.MeshStandardMaterial({color:0x1b1d1f,roughness:.8}),steel=new THREE.MeshStandardMaterial({color:0xaeb3b7,metalness:.7,roughness:.35}),white=new THREE.MeshStandardMaterial({color:0xd8dcdc,roughness:.3}),line=new THREE.MeshStandardMaterial({color:0x0c0c0d,roughness:.9});
const lin=pts=>z=>{if(z<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(z<=pts[i][0]){const[a,b]=pts[i-1],[c,d]=pts[i];let t=(z-a)/(c-a);t=t*t*(3-2*t)*.35+t*.65;return b+(d-b)*t}return pts[pts.length-1][1]};
const ZF=-1.18,ZR=1.31,AR=.335,Z0=-1.94,Z1=2.27,R=.297;
const wid=lin([[Z0,.775],[-1.7,.8],[ZF,.815],[0,.82],[ZR,.815],[2,.8],[Z1,.785]]),shd=lin([[Z0,.795],[-1.75,.825],[ZF,.86],[-.6,.905],[.4,.915],[ZR,.925],[2,.935],[Z1,.93]]),mid=lin([[Z0,.805],[-1.75,.85],[ZF,.895],[-.6,.94],[.4,.95],[1.4,.945],[2,.955],[Z1,.94]]);
const roof=lin([[-.68,.9],[-.35,1.13],[-.06,1.335],[.06,1.385],[.45,1.41],[.85,1.395],[.98,1.35],[1.3,1.1],[1.53,.935]]);
const low=z=>{for(const c of[ZF,ZR])if(Math.abs(z-c)<AR)return R+Math.sqrt(AR*AR-(z-c)**2);return z<-1.6?.26:z>1.75?.27:.2};
const pt=(z,k,off=0)=>{const W=wid(z),yl=low(z),ys=shd(z),yc=mid(z);let x,y;if(k<=1){y=yl+(ys-yl)*k;const f=(y-.2)/(ys-.2);x=W*(1-.04*(1-f)**2-.035*Math.max(0,f-.62)**1.5/.234)+.007*Math.exp(-(((f-.64)/.03)**2))+off}else{const v=k-1;x=(W*.965)*(1-v)+off*(1-v);y=ys+(yc-ys)*Math.min(1,.35+v*4)*(v>0?1:0)+off}
  const e=z<0?clamp((-1.86-z)/.08,0,1):clamp((z-2.2)/.07,0,1);return[x,y,z+(z<0?1:-1)*e*(.05*Math.abs(y-.5))+(z<0?-off:off)*(e>0?1:0)]};
const add=(g,m,p=G)=>{const q=new THREE.Mesh(g,m);p.add(q);return q};
const sheet=(f,nu,nv,m,flip,shadow)=>{const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(...f(i/nu,j/nv));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;flip?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();m.side=THREE.DoubleSide;const q=add(g,m);q.castShadow=!!shadow;return q};
const mir=(s,f)=>(u,v)=>{const r=f(u,v);r[0]*=s;return r};
const cols=[];for(let i=0;i<=72;i++)cols.push(Z0+(Z1-Z0)*i/72);for(const c of[ZF,ZR])for(const d of[-AR,AR])cols.push(c+d-.002,c+d+.002);cols.sort((a,b)=>a-b);
const ks=[0,.12,.3,.45,.58,.66,.74,.86,.95,1,1.02,1.08,1.25,1.5,1.75,2];
for(const s of[-1,1]){const n=ks.length-1;sheet(mir(s,(u,v)=>pt(cols[Math.round(u*(cols.length-1))],ks[Math.round(v*n)])),cols.length-1,n,paint,s<0,true)}
for(const z of[Z0,Z1])sheet((u,v)=>{const e=pt(z,Math.min(v,1)*1);return[e[0]*(u*2-1),v>=1?mid(z):e[1],e[2]]},4,8,paint,z>0);
const cab=(z,k,off=0)=>{const yb=shd(z)-.02,yr=Math.max(roof(z),yb+.004),h=yr-yb,bw=wid(z)*.945,tw=bw-.185*Math.pow(clamp(h/.47,0,1),1.1);let x,y;if(k<=1){x=bw+(tw-bw)*Math.pow(k,1.15)+off;y=yb+h*k*.965+off*.4}else{const v=k-1;x=tw*(1-v)+off*(1-v);y=yb+h*(.965+.035*Math.min(1,v*5))+.012*v+off}return[x,y,z]};
for(const s of[-1,1]){sheet(mir(s,(u,v)=>cab(-.68+2.21*u,v*2)),52,18,paint,s<0,true);
  const zf=v=>-.6+.56*v,zr=v=>1.32-.36*v,vv=v=>.14+.74*v,win=(a,b,m,o,g=0)=>sheet(mir(s,(u,v)=>{const w=vv(v)+(v-.5)*g*2,x0=(typeof a==='function'?a(w):a)-g,x1=(typeof b==='function'?b(w):b)+g;return cab(x0+(x1-x0)*u,w,o)}),14,6,m,s<0);
  win(zf,.33,plast,.004,.022);win(.41,v=>Math.min(zr(v)-.16,1.02),plast,.004,.022);win(zf,.33,glass,.008);win(.41,v=>Math.min(zr(v)-.16,1.02),glass,.008);
  sheet(mir(s,(u,v)=>cab(-.655+.62*u,1.05+.95*v,.004)),16,6,plast,s<0);sheet(mir(s,(u,v)=>cab(-.63+.57*u,1.09+.91*v,.008)),16,6,glass,s<0);
  sheet(mir(s,(u,v)=>cab(.985+.5*u,1.07+.93*v,.004)),14,6,chrome,s<0);sheet(mir(s,(u,v)=>cab(1.01+.45*u,1.11+.89*v,.008)),14,6,glass,s<0)}
const box=(w,h,d,x,y,z,m,rx=0,ry=0,rz=0)=>{const q=add(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);return q},both=f=>{f(-1);f(1)};
box(1.36,.1,3.7,0,.24,.1,black);both(s=>{for(const z of[ZF,ZR]){const a=add(new THREE.CylinderGeometry(AR-.004,AR-.004,.4,22,1,true),new THREE.MeshStandardMaterial({color:0x060607,roughness:1,side:THREE.BackSide}));a.rotation.z=Math.PI/2;a.position.set(s*.56,R,z)}
  for(const[a,b]of[[-.62,.36],[.36,1.0]])sheet(mir(s,(u,v)=>{const z=a+(b-a)*u;return pt(z,.02+.0*v,.003)}),1,1,line,s<0);
  for(const z of[-.62,.37,1.03])sheet(mir(s,(u,v)=>pt(z+.007*(u-.5)*2,.03+.96*v,.003)),1,10,line,s<0);
  box(.02,.065,1.5,s*.824,.455,.07,plast);box(.02,.065,.38,s*.812,.455,-1.7,plast);box(.02,.065,.46,s*.806,.455,1.86,plast);box(.03,.085,1.78,s*.795,.225,.06,plast);
  for(const z of[.2,.86])box(.022,.03,.15,s*.812,.79,z,plast);box(.13,.105,.05,s*.885,.985,-.47,plast,0,s*.12);box(.06,.03,.04,s*.81,.955,-.47,plast);box(.105,.08,.006,s*.885,.985,-.443,chrome,0,s*.12);
  // front lamps, indicators, rear clusters
  box(.29,.15,.03,s*.545,.68,Z0-.002,plast);box(.262,.125,.03,s*.545,.68,Z0-.012,lampW);box(.075,.13,.05,s*.737,.68,Z0+.012,amber,0,-s*.3);box(.012,.1,.12,s*.778,.68,Z0+.1,amber);
  box(.4,.19,.03,s*.565,.76,Z1-.006,plast);box(.17,.16,.03,s*.665,.76,Z1+.006,lampR);box(.1,.16,.03,s*.525,.76,Z1+.006,amber);box(.09,.075,.03,s*.425,.802,Z1+.006,white);box(.09,.075,.03,s*.425,.72,Z1+.006,lampB);
  box(.13,.075,.02,s*.52,.43,Z0-.125,lampW)});
box(.82,.135,.02,0,.68,Z0-.004,plast);for(let i=0;i<4;i++)box(.8,.008,.02,0,.635+i*.03,Z0-.012,steel);box(.09,.05,.012,0,.68,Z0-.022,chrome);
box(1.66,.2,.17,0,.45,Z0-.045,plast);both(s=>box(.05,.2,.42,s*.81,.45,Z0+.19,plast));box(1.5,.05,.12,0,.31,Z0-.02,plast);box(1.4,.012,.01,0,.545,Z0-.132,steel);
box(1.64,.21,.17,0,.46,Z1+.045,plast);both(s=>box(.05,.21,.42,s*.806,.46,Z1-.19,plast));box(.72,.17,.02,0,.76,Z1-.004,plast);
box(1.3,.006,.012,0,.9,Z1+.004,line);box(.05,.02,.02,0,.87,Z1+.008,chrome);both(s=>{const w=box(.5,.012,.014,s*.26-.08,.965,-.63,plast,0,s*.06)});
{const e=add(new THREE.CylinderGeometry(.027,.027,.16,12,1,true),steel);e.rotation.x=Math.PI/2;e.position.set(-.5,.26,Z1+.08)}
const cv=document.createElement('canvas');cv.width=512;cv.height=112;{const q=cv.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,512,112);q.fillStyle='#0b3d91';q.fillRect(0,0,52,112);q.fillStyle='#fff';q.font='700 30px Arial';q.textAlign='center';q.fillText('TR',26,98);q.fillStyle='#111';q.font='700 92px Arial';q.fillText('60 T 131',282,89,430)}
const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.MeshStandardMaterial({map:tx,roughness:.5});pm.name='plate';
const p1=add(new THREE.PlaneGeometry(.52,.114),pm);p1.position.set(0,.76,Z1+.012);const p2=add(new THREE.PlaneGeometry(.52,.114),pm);p2.position.set(0,.45,Z0-.137);p2.rotation.y=Math.PI;
// one wheel, outside face towards +x
const tyre=new THREE.MeshStandardMaterial({color:0x111213,roughness:.9});
function wheel(k){const g=new THREE.Group(),w=.165,t=add(new THREE.TorusGeometry(.244,.053,8,28),tyre,g);t.rotation.y=Math.PI/2;t.scale.z=w/.106;t.castShadow=true;const c=add(new THREE.CylinderGeometry(R,R,w*.8,28,1,true),tyre,g);c.rotation.z=Math.PI/2;
  const r=add(new THREE.CylinderGeometry(.198,.198,w*.86,26,1,true),steel,g);r.rotation.z=Math.PI/2;r.material.side=THREE.DoubleSide;const d=add(new THREE.CylinderGeometry(.192,.192,.02,26),steel,g);d.rotation.z=Math.PI/2;d.position.x=k*w*.27;
  for(let i=0;i<8;i++){const a=i*Math.PI/4,h=add(new THREE.CylinderGeometry(.026,.026,.006,10),line,g);h.rotation.z=Math.PI/2;h.position.set(k*w*.345,Math.cos(a)*.132,Math.sin(a)*.132)}
  const u=add(new THREE.CylinderGeometry(.058,.066,.03,16),plast,g);u.rotation.z=Math.PI/2;u.position.x=k*w*.38;return g}
const tr=[.693,.664];
function bake(){const P=[],N=[],C=[],K=[],W=[],n3=new THREE.Matrix3(),v=new THREE.Vector3(),root=new THREE.Group();root.add(G.clone());[[ZF,tr[0]],[ZR,tr[1]]].forEach(([z,t])=>{for(const s of[-1,1]){const w=wheel(s);w.position.set(s*t,R,z);w.userData.wc=[R,-z];root.add(w)}});root.rotation.y=Math.PI;root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.userData.flame)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=g.attributes.position,q=g.attributes.normal,m=o.material,wc=o.parent.userData.wc;n3.getNormalMatrix(o.matrixWorld);const kd=wc?5:m===paint?0:m===lampW?2:m===lampR||m===lampB?3:1,c=m===pm?new THREE.Color(0xe8e8e6):m.color;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b);K.push(kd);W.push(wc?wc[0]:0,wc?wc[1]:0)}});return{P,N,C,K,W}}
return{G,wheel,bake,amber,tr}}
