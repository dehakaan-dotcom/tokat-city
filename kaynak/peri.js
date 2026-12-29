// The CLA becomes a winged fairy: its panels turn into the petals of her dress, the wheels into wing hubs and flowers.
// An original figure; robot.js runs the change, the flight physics, the effects and the camera, as for the other two.
const FAIRY={
kind:'fairy',HIP:2.3,rear:[1.43,.33],top:125,cruise:46,core:2.4,eye:2.7,camD:2.2,soft:.28,coreBone:'pel',coreScale:.08,hello:'Peri uyandı. Boşluk: havalan',
trail:{bone:'wa',p:[2.35,1.05,.1]},
theme:{c1:[1.5,.35,2.3],c2:[3.3,1.9,3.6],glow:[0x3a1440,0xff7ae0],hot:'vec3(6.,1.6,5.2)',cold:'vec3(4.6,3.4,8.)',arc:[5,2.2,8],wave:'vec3(1.9,.6,2.6)',trail:[1.3,.55,1.9],light:0xe08cff},
planes:[[2,-1.95],[2,-.85],[2,.395],[2,1.17],[2,2.2],[0,0],[0,.62],[0,-.62],[1,.76],[1,.99]],
which(x,y,z){const k=x<0?'L':'R',X=Math.abs(x);if(z<-1.95)return'nose'+k;if(z<-.85)return(X<.62&&y>.76?'hood':'fend')+k;if(z>2.2)return'tail'+k;if(y>.99&&z<1.17)return(z<.395?'wind':'roof')+k;if(z<.395)return'door'+k;if(z<1.17)return'rdor'+k;return(X<.62&&y>.76||y>.99?'boot':'quar')+k},
mats(THREE,env){const S=(c,r,m,e=0,i=0)=>{const q=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:i,side:THREE.DoubleSide});q.envMap=env;q.envMapIntensity=.8;return q};
  return[S(0xe9bfa8,.5,0,0x6a3a30,.16),S(0x7a4fb0,.42,.25,0x40208a,.22),S(0xf6f4f4,.25,0,0xffffff,.1),S(0x6a35c8,.2,0,0x9a4cff,.9),S(0xc2475f,.4,0,0x701828,.2),S(0x56257e,.45,.1,0x9a3ad0,.25),S(0xd58ae0,.35,.15,0xa040c0,.3)]},
skeleton(bone,{THREE,bn}){bone('pel',0,0,0,0);bone('spi','pel',0,.22,0);bone('che','spi',0,.36,0);bone('nek','che',0,.47,.01);bone('head','nek',0,.12,0);
  const A={sa:.36,sb:1.13,sc:1.93,sd:2.74};
  for(const[n,k]of[['L',-1],['R',1]]){bone('up'+n,'che',k*.27,.34,0);bone('fo'+n,'up'+n,0,-.6,0);bone('ha'+n,'fo'+n,0,-.56,0);bone('th'+n,'pel',k*.15,-.08,0);bone('sh'+n,'th'+n,0,-1.04,0);bone('ft'+n,'sh'+n,0,-1.02,0);
    bone('wa'+n,'che',k*.1,.26,.24);bone('wb'+n,'che',k*.1,.04,.24);for(const s in A){const q=bone(s+n,'pel',0,.08,0);q.rotation.order='YXZ';q.rotation.y=-k*A[s]}}
  // wings of light: a fan of points around the root, veins drawn by the shader
  const U=this.U={t:{value:0},g:{value:0},dk:{value:0}},wing=(b,k,a0,a1,L,sk)=>{const nu=36,nv=14,P=[],T=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const t=i/nu,v=j/nv,a=a0+(a1-a0)*t,r=L*Math.pow(Math.sin(Math.PI*Math.pow(t,sk)),.6)*(1+.035*Math.sin(t*34))*v;P.push(k*Math.cos(a)*r,Math.sin(a)*r,.16*v*v*L*.3);T.push(t,v)}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=i*(nv+1)+j;I.push(q,q+1,q+nv+1,q+nv+1,q+1,q+nv+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();
    const m=new THREE.Mesh(g,WM);m.frustumCulled=false;m.renderOrder=6;bn[b].add(m)};
  const WM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U,vertexShader:'varying vec2 u;varying vec3 n,e;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:`varying vec2 u;varying vec3 n,e;uniform float t,g,dk;
void main(){float v=u.y,k=smoothstep(g*1.25,g*1.25-.22,v);if(k<.004)discard;float w=fwidth(u.x)*1.2+.004,q=u.x*9.+.35*sin(v*5.+u.x*6.),f=abs(fract(q)-.5),vein=smoothstep(.5-w*9.-.03,.5,f)*smoothstep(1.,.25,v*.8);
float c=v*7.+.6*sin(floor(q+.5)*2.4+u.x*9.),cr=smoothstep(.46-fwidth(c),.5,abs(fract(c)-.5))*.45*smoothstep(.25,.6,v);
float rim=smoothstep(.93,.99,v)+smoothstep(.035,.0,min(u.x,1.-u.x))*.7,fr=1.-abs(dot(n,e)),h=fr*1.3+v*.9+u.x*.8+t*.06;
vec3 ir=.5+.5*cos(6.283*(h+vec3(.0,.36,.62)));vec3 a=mix(vec3(1.,.42,.86),vec3(.45,.62,1.),smoothstep(.1,.95,v));a=mix(a,ir,.38);
float tw=pow(max(0.,sin(u.x*83.+v*57.+t*3.)*sin(u.x*41.-v*97.+t*2.1)),14.);
float L=vein*.9+cr+rim*1.2;vec3 o=a*(.55+L*1.5)+vec3(2.2,1.8,2.6)*tw;float al=clamp(.26+.2*fr+L*.55+tw,0.,.94)*k;
gl_FragColor=vec4(o*mix(1.25,.62,dk),al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  for(const[n,k]of[['L',-1],['R',1]]){wing('wa'+n,k,-.12,1.32,2.75,.82);wing('wb'+n,k,-1.25,.02,1.85,1.15)}
  // long hair: ribbons that follow gravity and the wind of her own flight
  const H=this.H={t:U.t,g:U.g,G:{value:new THREE.Vector3(0,-1,0)},dk:U.dk},P=[],Q=[],D=[],I=[],N=64,M=12;
  for(let i=0;i<N;i++){const a=(i/(N-1)-.5)*3.7,row=i%3,y=.3+.2*Math.cos(a*.5)-row*.09,r=.295,x=Math.sin(a)*r,z=.05+Math.cos(a)*r*.95,L=(1.25+.35*Math.cos(a)+(i*7%5)*.05)*(Math.abs(a)>1.5?.82:1),w=.05+(i*3%4)*.008;
    for(let j=0;j<=M;j++)for(const s of[-1,1]){P.push(x,y,z);Q.push(j/M,s*w,i*1.7%6.28,L);D.push(Math.cos(a),.0,-Math.sin(a))}const b=i*(M+1)*2;for(let j=0;j<M;j++){const q=b+j*2;I.push(q,q+1,q+2,q+2,q+1,q+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('q',new THREE.Float32BufferAttribute(Q,4));g.setAttribute('d',new THREE.Float32BufferAttribute(D,3));g.setIndex(I);
  const h=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:H,vertexShader:`attribute vec4 q;attribute vec3 d;varying vec3 c;uniform float t,g;uniform vec3 G;
void main(){float s=q.x*g,b=length(G.xz);vec3 o=normalize(vec3(position.x,0.,position.z));float L=q.w;vec3 p=position+o*(.1*sin(min(s*2.4,1.)*1.57)+.05*sin(s*3.1))+G*L*s+d*q.y*(1.-pow(q.x,3.)*.85)*(1.+s*.5);
p+=(d*sin(t*2.3+s*5.+q.z)+o*sin(t*1.9+s*4.+q.z*1.7))*.07*s*(1.+b);c=vec3(s,q.z/6.28,sign(q.y));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 c;uniform float dk;void main(){vec3 a=mix(vec3(.13,.035,.26),vec3(.85,.22,.72),smoothstep(.15,1.05,c.x));a*=.75+.5*c.y;a*=1.-.35*abs(c.z);a+=vec3(.35,.2,.5)*pow(max(0.,1.-abs(c.x-.16)*6.),2.);gl_FragColor=vec4(a*mix(1.15,.62,dk),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));h.frustumCulled=false;bn.head.add(h)},
home({basis,qe}){const F=[0,0,-1],B=[0,0,1],Dn=[0,-1,0],S=k=>k<0?'L':'R';return{ // bone, place, turn, size, start, duration, swing
  hood:k=>['sa'+S(k),[0,-.34,-.24],basis(F,Dn),.5,.2,.52,.7],
  door:k=>['sb'+S(k),[0,-.36,-.26],basis([k,0,0],Dn),.45,.26,.54,1.4],
  rdor:k=>['sc'+S(k),[0,-.34,-.25],basis([k,0,0],Dn),.52,.3,.54,1.5],
  boot:k=>['sd'+S(k),[0,-.36,-.26],basis(F,Dn),.52,.22,.54,1],
  fend:k=>['up'+S(k),[k*.075,-.05,0],basis([k,0,0],Dn).premultiply(qe(0,0,k*.45)),.24,.34,.5,1.1],
  nose:k=>['spi',[k*.1,-.02,-.17],qe(.08,k*.0,0),.2,.12,.5,.6],
  wind:k=>['che',[k*.11,.14,.2],basis(B,Dn),.24,.36,.48,1.1],
  roof:k=>['pel',[k*.17,-.02,.27],basis(B,Dn).premultiply(qe(-.35,k*.4,0)),.34,.34,.5,1.2],
  quar:k=>['sh'+S(k),[k*.06,-.28,0],basis([k,0,0],Dn),.24,.1,.5,.8],
  tail:k=>['pel',[k*.2,.1,.3],qe(-.25,k*.35,k*.55),.34,.06,.5,.7]}},
wheel(i,k,qe){return i<2?['che',[k*.15,.15,.25],qe(0,Math.PI/2,0),.3,.2,.55,1.4]:['pel',[k*.31,.1,-.02],qe(0,-k*.0,k*.2),.27,.08,.52,1.1]},
frame({piece,cy,THREE}){const V=THREE.Vector2,lt=(p,sx=1,sz=1,n=28)=>{const g=new THREE.LatheGeometry(p.map(q=>new V(...q)),n);g.scale(sx,1,sz);return g.toNonIndexed()},el=(x,y,z,n=22)=>{const g=new THREE.SphereGeometry(1,n,Math.round(n*.7));g.scale(x,y,z);return g.toNonIndexed()},to=(r,t,a=6.2832,y=1,n=32)=>{const g=new THREE.TorusGeometry(r,t,8,n,a);g.scale(1,y,1);return g.toNonIndexed()},co=(r,h,n=12)=>new THREE.ConeGeometry(r,h,n).toNonIndexed(),R=Math.PI/2;
  const leaf=(w,L,c)=>{const nu=12,nv=8,P=[],f=(u,v)=>{const W=w*Math.pow(Math.sin(Math.PI*(.12+.88*(1-u))),.7)*(u<.12?.7+2.5*u:1),x=(v*2-1);return[x*W,-u*L,-c*u*u+x*x*W*.45+.02*Math.sin(u*9)*x]};for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=f(i/nu,j/nv),b=f((i+1)/nu,j/nv),d=f(i/nu,(j+1)/nv),e=f((i+1)/nu,(j+1)/nv);P.push(...a,...b,...d,...d,...b,...e)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g};
  piece('pel',[[lt([[.02,-.22],[.17,-.18],[.255,-.07],[.26,.02],[.215,.14],[.185,.24]],1,.8),7],[to(.2,.022),5,0,.2,0,R],[to(.27,.012),3,0,.06,0,R]],[0,.5,.6],.03,.45);
  piece('spi',[[lt([[.182,-.02],[.175,.08],[.185,.2],[.215,.36]],1,.78),2],[to(.185,.01),5,0,.16,0,R]],[0,.5,.35],.07,.45);
  piece('che',[[lt([[.212,-.02],[.24,.1],[.262,.2],[.255,.3],[.215,.39],[.12,.45],[.075,.48]],1,.72),2],[to(.1,.02),5,0,.46,.005,R],[el(.036,.046,.026),3,0,.37,-.165],[to(.045,.009),5,0,.37,-.16],[to(.225,.009,6.2832),5,0,.04,0,R]],[0,.5,-.2],.1,.45);
  const face=()=>{const g=new THREE.SphereGeometry(1,40,34),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=Math.max(0,-y),q=t*t*(3-2*t);x*=.25*(1-.22*q);if(z<0)z*=.275+.03*Math.sin(Math.min(1,t*1.25)*Math.PI);else z*=.275*(1-.3*q);z-=.035*q;y*=.315;p.setXYZ(i,x,y,z)}g.computeVertexNormals();return g.toNonIndexed()};
  const head=[[lt([[.066,-.1],[.058,0],[.066,.1]]),6],[face(),6,0,.3,.01],[el(.017,.028,.026),6,0,.23,-.262],[el(.285,.33,.292,30),11,0,.375,.055],[to(.036,.0095,2.2,.8),10,0,.152,-.27,.12,0,Math.PI+.47],[to(.268,.013,2.6,1.05,30),5,0,.44,.015,R-.5,0,Math.PI+.27],[el(.036,.05,.024),3,0,.575,-.222],[co(.03,.12),5,0,.655,-.205,-.15],[co(.02,.075),5,.075,.62,-.2,-.15,0,-.25],[co(.02,.075),5,-.075,.62,-.2,-.15,0,.25]];
  for(const s of[-1,1]){const X=s*.094;head.push([el(.056,.05,.022),8,X,.297,-.243,0,-s*.3],[el(.034,.041,.014),9,X*.98,.295,-.262,0,-s*.25],[el(.016,.021,.01),4,X*.98,.295,-.273,0,-s*.25],[el(.009,.011,.006,10),8,X*.98-.011,.31,-.282],[to(.058,.0085,2.5,.86),4,X,.297,-.257,0,-s*.3,.32],[to(.062,.0065,1.7,.6),11,X,.352,-.255,.1,-s*.35,.72],[co(.045,.2),6,s*.275,.31,.03,.15,0,-s*1.05],
    [el(.075,.2,.05),11,s*.2,.44,-.17,.1,s*.75,s*.42],[el(.05,.19,.04),11,s*.262,.26,-.06,0,s*.9,s*.06])}
  head.push([el(.15,.05,.05),11,.085,.515,-.205,.3,-.35,-.5],[el(.12,.045,.045),11,-.1,.51,-.205,.3,.4,.6]);piece('head',head,[0,.7,-.1],.4,.45,.3);
  for(const[n,k]of[['L',-1],['R',1]]){
    piece('up'+n,[[lt([[.048,-.61],[.058,-.4],[.066,-.15],[.06,0]]),6],[el(.115,.13,.115),7,0,-.03],[to(.075,.012),5,0,-.13,0,R]],[k*.5,.55,-1],.18,.45);
    piece('fo'+n,[[el(.05,.05,.05),6],[lt([[.034,-.56],[.044,-.4],[.056,-.18],[.049,0]]),6],[lt([[.041,-.55],[.056,-.4],[.064,-.27]]),7],[to(.07,.009),5,0,-.27,0,R],[to(.042,.012),5,0,-.53,0,R]],[k*.45,.5,-.4],.24,.45);
    const f=[[el(.02,.06,.042),6,0,-.05]];for(let i=0;i<4;i++)f.push([el(.0115,.05-.004*Math.abs(i-1.5),.0125,10),6,-k*.004,-.13,(i-1.5)*.022,.0,0,-k*.12]);f.push([el(.0125,.042,.013,10),6,-k*.012,-.065,-.05,.6]);
    if(k>0){const s=[];for(let i=0;i<5;i++){const a=i*Math.PI*.4;s.push([co(.042,.16,4),5,-.02+Math.sin(a)*.1,-.095+Math.cos(a)*.1,-.78,0,0,-a])}f.push([cy(.011,.95,'z',10),5,-.02,-.095,-.27],[el(.062,.062,.05),3,-.02,-.095,-.78],[to(.032,.008),3,-.02,-.095,-.62],...s)}
    piece('ha'+n,f,[k*.4,.45,-.1],.32,.45);
    piece('th'+n,[[lt([[.074,-1.04],[.08,-.92],[.106,-.55],[.13,-.2],[.135,-.02],[.1,.06]]),7]],[k*.4,.5,.9],.05,.45);
    piece('sh'+n,[[el(.076,.08,.08),7],[lt([[.04,-1],[.046,-.86],[.076,-.5],[.083,-.3],[.074,-.08]]),2],[to(.08,.013),5,0,-.09,0,R],[to(.047,.01),5,0,-.9,0,R]],[k*.45,.45,1.2],.09,.45);
    piece('ft'+n,[[el(.05,.055,.075),2,0,-.01],[el(.052,.04,.15),2,0,-.095,-.1,.25],[co(.03,.13),2,0,-.12,-.265,-R+.05],[cy(.014,.13,'y',10,.026),5,0,-.095,.05],[el(.018,.018,.018,10),3,0,-.05,-.16]],[k*.45,.35,1.6],.03,.42);
    for(const[s,w,L]of[['sa',.27,1.45],['sb',.3,1.6],['sc',.3,1.72],['sd',.29,1.8]])piece(s+n,[[leaf(w*1.12,L,.12),7,0,0,-.15],[leaf(w*.8,L*.62,.16),12,0,.02,-.2],[leaf(w*.7,L*1.08,.1),7,0,0,-.12,0,.4]],[k*.5,.5,s==='sa'?-1:s==='sb'?-.2:s==='sc'?.7:1.6],.24,.5,.5)}
  return[]},
snd(S){const{snd,tone,noise,clamp}=S,P=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5,1567.98,1760,2093],bell=(A,m,t,f,v,l=.9)=>{tone(A,m,t,l,f,f*.999,v,'sine',.003);tone(A,m,t,l*.55,f*2.76,f*2.755,v*.28,'sine',.002);if(f<3600)tone(A,m,t,l*.3,f*5.4,f*5.39,v*.1,'sine',.002)};return{
  morph(T,up){snd((A,m,t)=>{for(let i=0;i<22;i++){const u=i/21,j=up?Math.floor(u*10.9):10-Math.floor(u*10.9);bell(A,m,t+T*(.04+.86*u),P[j]*(i%3===2?1.5:1),.13+.07*u,1.1)}for(const f of[261.63,329.63,392,493.88])tone(A,m,t,T+.7,f*(up?.5:1),f*(up?1:.5),.085,'triangle',T*.6);noise(A,m,t,T,up?900:5200,1.4,.1,'bandpass',up?6800:700)})},
  tick(v=1){snd((A,m,t)=>bell(A,m,t,P[4+Math.random()*7|0]*2,.075*v,.5))},
  hello(v=1){snd((A,m,t)=>{[0,2,4,5,7,9,10].forEach((j,i)=>bell(A,m,t+i*.055,P[j],.2*v,1.5));noise(A,m,t+.3,.9,7000,1,.1*v,'bandpass',3500)})},
  flap(v){snd((A,m,t)=>noise(A,m,t,.16,900,.8,.11*v,'bandpass',420))}}},
pose(X){const{b,bn,root,tilt,dt,st,k,mix,clamp,sm,ss,thump,flap,puff,shake,V3,spark,dark}=X,d=b.d||(b.d={op:0,sw:0,ld:0,show:0,fa:0,fp:0,jaw:0,sp:0,wx:0,wy:-1,wz:0,v:new V3(),w:new V3()});b.t+=dt;
  const v=b.w,av=Math.abs(v),r=clamp(av/19,0,1),fl=b.fk,mor=st!=='bot',mv=clamp(av/1.5+Math.abs(b.tn)*.5,0,1)*(1-fl),D=mix(.62,.38,r),St=clamp(.42+av*.14,.45,2.35),ph0=b.ph;
  b.ph+=Math.max(av*D/St,Math.abs(b.tn)*.7*(1-fl))*Math.sign(v||1)*dt*(b.air?.3:1);
  const f=[0,.5].map(o=>{const p=((b.ph+o)%1+1)%1,S=St*clamp(av/1.5,0,1);if(p<D)return[S*(.5-p/D),0,-.25*Math.max(0,p/D-.6)*2.5*mv];const u=(p-D)/(1-D);return[S*(-.5+u*u*(3-2*u)),Math.sin(Math.PI*u)*(.16+r*.42)*mv,-Math.sin(Math.PI*u)*.6]});
  const step=i=>{const a=((ph0+i)%1+1)%1,c=((b.ph+i)%1+1)%1;return v>=0?c<a:c>a};if(!b.air&&!b.fly&&mv>.35&&!mor&&(step(0)||step(.5))){thump(.05+r*.08);puff(.1)}
  d.show=mor?(st==='to'?1.7:0):Math.max(0,d.show-dt);const gs=ss(0,.35,d.show/1.7)*(mor?ss(.72,1,k):1)*(1-fl*.0);
  const op=mor?(st==='to'?ss(.6,.99,k):Math.min(d.op,ss(.45,1,k))):1;d.op=mor?op:sm(d.op,1,dt*5);this.U.g.value=d.op;this.U.t.value=b.t%1000;this.U.dk.value=dark;
  // one slow turn as the change ends, the dress flies out
  const sp=mor&&st==='to'?ss(.62,1,k):0,spin=sp>0&&sp<1?Math.sin(Math.PI*sp):0;
  const near=b.fly&&b.alt<8&&b.vy<-3||b.air&&!b.fly&&b.vy<0;d.ld=sm(d.ld,near?1:0,dt*5);d.sw=sm(d.sw,fl*Math.max(b.boost,clamp((-b.vy-16)/26,0,1))*(1-d.ld),dt*3);
  const air=b.air||b.fly?1:0;d.fa=sm(d.fa,air?mix(.75+clamp(b.vy/18,0,.5),.3,d.sw):d.show>0?.45:.12,dt*4);const p0=d.fp;d.fp+=dt*Math.PI*2*mix(1.1,mix(3.4,5.2,d.sw),clamp(d.fa*1.3,0,1));if(d.fa>.4&&Math.cos(p0)>=0&&Math.cos(d.fp)<0&&!mor)flap(d.fa);
  const cr=clamp(b.cr,0,1)*(1-fl)*(mor?.5:1),af=b.air&&!b.fly?1:0,br=Math.sin(b.t*1.6),sw=Math.sin(b.ph*Math.PI*2)*mv,H=mix(2.29-cr*.62-r*.1+Math.abs(Math.cos(b.ph*Math.PI*2))*.05*mv+br*.006,2.3,fl),hv=1-clamp(av/20,0,1);
  tilt.position.set(0,H,0);tilt.rotation.set(-b.pit*.92*fl-r*.1*Math.sign(v||1)*(1-fl),mor&&st==='to'?(sp-1)*Math.PI*2*(sp>0?1:0):0,b.lean);root.position.set(b.x,b.y+fl*Math.sin(b.t*1.8)*.16*hv,b.z);root.rotation.y=b.a;
  const T=[];for(const[n,i]of[['L',0],['R',1]]){const s=i?1:-1,q=f[i],fw=q[0]+(i?-cr*.5:cr*.3)+af*(i?-.2:.3),dn=H-.08-(q[1]+af*(i?.15:.4))-.155,dd=clamp(Math.hypot(fw,dn),.6,2.05),a=Math.atan2(fw,dn),A=Math.acos(clamp((1.04*1.04+dd*dd-1.02*1.02)/(2*1.04*dd),-1,1)),K=Math.PI-Math.acos(clamp((1.04*1.04+1.02*1.02-dd*dd)/(2*1.04*1.02),-1,1)),kick=Math.sin(b.t*2.1+i*2.6)*.09*(1-d.sw);
    const tx=mix(a+A,mix(i?.05:.34,.02,d.sw)+kick+d.ld*.25,fl),kx=mix(-K,mix(i?-.4:-1.05,i?-.08:-.3,d.sw)+kick-d.ld*.2,fl);T.push(tx);bn['th'+n].rotation.set(tx,0,s*mix(.03,-.02,fl));bn['sh'+n].rotation.set(kx,0,0);bn['ft'+n].rotation.set(mix(-(tx+kx)+q[2],-.85+d.ld*.6,fl),0,0)}
  bn.pel.rotation.set(0,sw*.1,(1-mv)*(1-fl)*.03);bn.spi.rotation.set(-cr*.22-r*.08*(1-fl)+fl*.06,-sw*.12,-(1-mv)*(1-fl)*.03);bn.che.rotation.set(br*.012+fl*.1,-sw*.1,0);
  const look=mv<.1&&fl<.1&&!mor&&d.show<=0?Math.sin(b.t*.5)*.4:b.tn*.35;bn.nek.rotation.set(b.pit*fl*.4,look*.4,0);bn.head.rotation.set(cr*.3+b.pit*fl*.42+gs*.18+r*.08*(1-fl),look*.6,Math.sin(b.t*.8)*.05*(1-r));
  // arms: right holds the wand; it rises in greeting and points the way in fast flight
  const fast=clamp(b.boost,0,1)*fl;for(const[n,s]of[['L',-1],['R',1]]){const q=s*sw,R=s>0;let ux=mix(q*(.4+r*.5)+(R?.35:.08)+cr*.2+af*.3,(R?.55:.15)+Math.sin(b.t*1.7+s)*.1,fl),uz=mix(.2+cr*.5+af*.5+r*.08,.62+Math.sin(b.t*1.9+s)*.08-clamp(av/70,0,.3),fl),fx=mix((R?.85:.35)+r*.7,R?.7:.35,fl);
    ux=mix(ux,R?2.95:-.25,fast);uz=mix(uz,R?.06:.3,fast);fx=mix(fx,R?.1:.15,fast);const g=Math.max(gs,spin*.8);ux=mix(ux,R?2.55:.5,g*(1-fl));uz=mix(uz,R?.25:1.05,g*(1-fl));fx=mix(fx,R?.35:.3,g*(1-fl));
    bn['up'+n].rotation.set(ux,0,s*uz);bn['fo'+n].rotation.set(fx,0,0);bn['ha'+n].rotation.set(R?mix(mix(.1,-.2,fl),-1.25,Math.max(fast,g*(1-fl)*.6)):-.25,0,R?0:-s*-.25)}
  const F=Math.sin(d.fp)*d.fa,sweep=mix(.42,1.05,d.sw)+(1-d.fa)*.25*(1-fl);for(const[n,s]of[['L',-1],['R',1]]){bn['wa'+n].rotation.set(-.1,-s*(sweep-F*.55),s*(.06-d.sw*.35+(1-d.op)*.9));bn['wb'+n].rotation.set(.1,-s*(sweep*.85-Math.sin(d.fp-.6)*d.fa*.5),s*(-.06+d.sw*.15-(1-d.op)*.7));bn['wa'+n].scale.setScalar(.2+.8*d.op);bn['wb'+n].scale.setScalar(.2+.8*d.op)}
  // dress: flares when she turns, lands or sinks, trails in fast flight, gives way to the leading leg
  const up=clamp(-b.vy/22,0,1)*air*(1-d.sw),base=mix(.27+spin*.75+gs*.1*(1-spin)+cr*.35+r*.06,mix(.3+up*.6,.1,clamp(av/50,0,1)),fl),wv=mix(.03+mv*.05,.07,fl);d.sp+=dt*mix(2.4,7,clamp(av/50,0,1));
  let j=0;for(const s of['sa','sb','sc','sd'])for(const n of['L','R']){const t=T[n==='L'?0:1],lead=s==='sa'?Math.max(0,t*.92-base+.05):s==='sb'?Math.max(0,t*.4-base):s==='sd'?Math.max(0,-t*.8-base+.1):0;bn[s+n].rotation.x=base+lead+Math.sin(d.sp+j++*1.3)*wv}
  root.updateMatrixWorld(true);
  // hair follows gravity and the wind, seen from the head
  d.w.set(-b.vx*.05,-1-b.vy*.03,-b.vz*.05);const wl=d.w.length();if(wl>1)d.w.multiplyScalar(1/wl);bn.head.getWorldQuaternion(this.q||(this.q=bn.head.quaternion.clone()));d.v.copy(d.w).applyQuaternion(this.q.invert());d.v.x+=spin*.5;d.v.z+=spin*.4;const h=1-Math.exp(-dt*7),G=this.H.G.value;G.lerp(d.v,dt?h:1);if(G.z<.05&&G.y<0)G.z=.05;
  if(!mor&&dt){d.w.set(-.02,-.095,-.78).applyMatrix4(bn.haR.matrixWorld);if(gs>.3&&Math.random()<dt*60)spark(d.w,2,1.6,true,0,.8,0);else if(Math.random()<dt*14)spark(d.w,1,.35,true,b.vx*.3,.1,b.vz*.3);
    if(fl>.3&&Math.random()<dt*(18+av*.5)){const s=Math.random()<.5?'L':'R';d.w.set((s==='L'?-1:1)*(.8+Math.random()*1.5),Math.random()*1.4,.1).applyMatrix4(bn['wa'+s].matrixWorld);spark(d.w,1,.4,Math.random()<.6,b.vx*.25,0,b.vz*.25)}}}
};
