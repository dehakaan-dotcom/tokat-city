// The Şahin becomes what its name says: a mechanical falcon. Skeleton, panel map, inner frame and movement;
// robot.js runs the change, the flight physics, the effects and the camera for both machines.
const FALCON={
HIP:1.66,rear:[1.31,.297],top:140,cruise:52,core:2.2,eye:2.5,
planes:[[2,-1.72],[2,-.66],[2,.02],[2,.37],[2,1.03],[2,1.95],[0,0],[0,.66],[0,-.66],[1,.8],[1,.94]],
which(x,y,z){const k=x<0?'L':'R',X=Math.abs(x);if(z<-1.72)return'nose'+k;if(z<-.66)return(X<.66&&y>.8?'hood':'fend')+k;if(z>1.95)return'tail'+k;if(y>.94&&z<1.03)return(z<.37?'wind':'roof')+k;if(z<.37)return'door'+k;if(z<1.03)return'rdor'+k;return(X<.66&&y>.8||y>.94?'boot':'quar')+k},
skeleton(bone){bone('bod',0,0,.12,0);bone('nec','bod',0,.12,-1.12);bone('head','nec',0,.1,-.52);bone('jaw','head',0,-.13,-.3);bone('tai','bod',0,.06,1.12);
  for(const[n,k]of[['L',-1],['R',1]]){bone('ro'+n,'bod',k*.5,.26,-.58);bone('w1'+n,'ro'+n,0,0,0);bone('w2'+n,'w1'+n,k*1.02,0,0);bone('w3'+n,'w2'+n,k*1.32,0,0);bone('th'+n,0,k*.4,-.02,.12);bone('sh'+n,'th'+n,0,-.82,0);bone('ft'+n,'sh'+n,0,-.86,0);bone('to'+n,'ft'+n,0,-.03,-.06);bone('tb'+n,'ft'+n,0,-.03,.08)}},
home({basis,qe}){const F=[0,0,-1],B=[0,0,1],Dn=[0,-1,0],S=k=>k<0?'L':'R',flat=(k,y=0)=>qe(0,k*Math.PI/2+y,0).multiply(qe(0,0,k*Math.PI/2));return{
  hood:k=>['bod',[k*.27,.5,-.62],qe(.1,0,-k*.16),.8,.2,.5,.6],
  wind:k=>['bod',[k*.25,.5,.18],qe(-.02,0,-k*.14),.74,.3,.5,1],
  roof:k=>['bod',[k*.22,.42,.78],qe(-.16,0,-k*.14),.64,.34,.5,1.1],
  boot:k=>['tai',[k*.2,.16,.2],qe(-.1,0,-k*.12),.62,.1,.5,.8],
  nose:k=>['bod',[k*.3,-.2,-1.16],qe(-.5,k*.16,0),.72,.14,.5,.5],
  fend:k=>['ro'+S(k),[k*.12,.13,.04],flat(k),.72,.22,.5,1],
  door:k=>['w1'+S(k),[k*.56,.09,.12],flat(k),.9,.3,.52,1.4],
  rdor:k=>['w2'+S(k),[k*.6,.08,.1],flat(k),1,.36,.52,1.6],
  quar:k=>['th'+S(k),[k*.2,-.36,.02],basis(B,Dn),.62,.08,.5,.7],
  tail:k=>['tai',[k*.27,-.02,.42],qe(.1,k*.1,0),.62,.05,.5,.6]}},
wheel(i,k,qe){const n=k<0?'L':'R';return i<2?['bod',[k*.52,-.2,.72],qe(0,Math.PI/2,0),.98,.2,.55,1.2]:['th'+n,[k*.24,0,0],qe(0,0,0),.82,.06,.48,.8]},
// feathers: quill at (0,0,0), pointing along +z, turned around the quill every frame
frame({piece,ob,cy}){const R=Math.PI/2,Fe=[];
  const feather=(b,k,q,L,w,u,set,t0)=>{const P=piece(b,[[ob(w,L*.66,.03,.012,1.12),2,0,0,L*.33,R],[ob(w*1.1,L*.4,.026,.012,.3),0,0,0,L*.8,R],[ob(w*1.14,.07,.036,.01),4,0,0,L*.42,R],[ob(w*1.16,.07,.036,.01),4,0,0,L*.6,R],[ob(.045,L*.92,.055,.012,.4),1,0,.004,L*.46,R]],[k*.3,.55,.6-u*1.2],t0,.42,.5+u*.5);P.rq=P.rq.clone();P.f={k,q,c:P.rp.clone(),u,set};Fe.push(P)};
  piece('bod',[[ob(1.04,2.35,.86,.22,.62,.62),0,0,0,.02,R],[ob(.62,1.5,.3,.1,.5,.7),2,0,-.42,-.42,R+.12],[ob(.3,1.2,.2,.05,.7,.7),1,0,.44,-.1,R],[ob(.2,1.5,.6,.06,.8,.6),2,.48,-.06,-.16,R,0,-.1],[ob(.2,1.5,.6,.06,.8,.6),2,-.48,-.06,-.16,R,0,.1],[ob(.9,.5,.8,.14,.7,.7),2,0,-.02,-1.2,-R],[ob(.22,.05,.62,.015),4,.52,-.06,-.5,R,0,-.1],[ob(.22,.05,.62,.015),4,-.52,-.06,-.5,R,0,.1],[ob(.22,.05,.58,.015),4,.5,-.06,0,R,0,-.1],[ob(.22,.05,.58,.015),4,-.5,-.06,0,R,0,.1],[cy(.12,1.3),1,0,.2,-.58],[ob(.05,1.2,.03,.01),3,0,-.6,-.45,R+.12],[cy(.09,.9,'z'),4,.42,-.3,.1],[cy(.09,.9,'z'),4,-.42,-.3,.1]],[0,.5,.2],.04,.5,.1);
  piece('nec',[[ob(.62,.66,.6,.14,.78,.78),2,0,.02,-.18,-R],[ob(.42,.56,.1,.04,.8,.8),0,0,.32,-.16,-R],[ob(.34,.44,.16,.04),1,0,-.24,-.18,R]],[0,.6,-.6],.34,.44,.2);
  // head: flat crown, frowning brow, amber eyes, the dark stripe below the eye, hooked beak
  piece('head',[[ob(.52,.74,.42,.12,.72,.72),2,0,.06,-.12,-R],[ob(.42,.5,.1,.04,.6),4,0,.28,-.1,-R+.1],[ob(.1,.44,.09,.03),0,.23,.17,-.24,-R-.22,0,-.2],[ob(.1,.44,.09,.03),0,-.23,.17,-.24,-R-.22,0,.2],[cy(.062,.05,'x',16),3,.232,.085,-.27],[cy(.062,.05,'x',16),3,-.232,.085,-.27],[ob(.05,.34,.13,.02,1,.5),4,.225,-.1,-.2,.15],[ob(.05,.34,.13,.02,1,.5),4,-.225,-.1,-.2,.15],[ob(.26,.16,.24,.05,.85,.85),5,0,.05,-.5,-R],[ob(.2,.26,.19,.05,.55,.7),1,0,.02,-.65,-R-.35],[ob(.1,.24,.11,.03,1.3,1.4),1,0,-.13,-.765,.25]],[0,.7,-.6],.44,.42,.3);
  piece('jaw',[[ob(.17,.32,.08,.03,.6,.8),1,0,-.02,-.16,-R+.08],[ob(.3,.3,.16,.05,.6),0,0,-.02,.04,-R]],[0,.5,-.7],.46,.4,.3);
  piece('tai',[[ob(.6,.6,.3,.08,.7,.7),0,0,0,.16,R],[cy(.1,.66),1]],[0,.5,1.2],.04,.5,.2);
  for(let i=0;i<7;i++){const u=i/3-1;feather('tai',u<0?-1:1,[u*.2,.02+.012*(3-Math.abs(i-3)),.3],1.75-.16*Math.abs(u),.3,u,'t',.1+.02*i)}
  for(const[n,k]of[['L',-1],['R',1]]){
    piece('ro'+n,[[cy(.24,.4,'x',20),1],[cy(.13,.46,'x',18),5]],[k*.5,.5,-.6],.16);
    piece('w1'+n,[[ob(.26,1.04,.17,.06,.85,.9),0,k*.5,0,0,0,0,-k*R],[cy(.17,.24,'y'),1,k*1.02],[cy(.04,.8),1,k*.5,-.1,.1]],[k*.5,.5,-.2],.22);
    piece('w2'+n,[[ob(.22,1.34,.14,.05,.8,.9),0,k*.66,0,0,0,0,-k*R],[ob(.1,1.2,.17,.03),2,k*.66,.0,-.12,0,0,-k*R],[cy(.14,.2,'y'),1,k*1.32],[cy(.035,1.1),5,k*.62,-.07,.09]],[k*.5,.5,.2],.28);
    piece('w3'+n,[[ob(.18,.8,.11,.04,.5,.8),0,k*.38,0,0,0,0,-k*R],[ob(.09,.7,.14,.03,.5),2,k*.36,0,-.09,0,0,-k*R],[ob(.05,.5,.03,.01),3,k*.38,.075,0,0,0,-k*R]],[k*.5,.5,.5],.34);
    for(let i=0;i<4;i++)feather('w1'+n,k,[k*(.16+i*.25),-.02+.009*i,.05],1.15+.06*i,.33,i/3,'a',.26+.02*i);
    for(let i=0;i<6;i++)feather('w2'+n,k,[k*(.08+i*.235),-.02+.009*i,.05],1.4+.05*i,.31,i/5,'b',.34+.02*i);
    for(let i=0;i<8;i++)feather('w3'+n,k,[k*(.05+i*.092),-.02+.009*i,.03],1.62+.42*Math.sin(i/7*2.6),.27-.008*i,i/7,'c',.42+.018*i);
    piece('th'+n,[[cy(.2,.34),1],[ob(.34,.86,.42,.1,1.25,1.3),0,0,-.4]],[k*.4,.4,1],.04);
    piece('sh'+n,[[cy(.12,.26),5],[ob(.15,.84,.17,.04,1.1,1.1),1,0,-.43],[ob(.17,.5,.05,.02),2,0,-.34,-.1],[cy(.03,.6,'y'),0,0,-.42,.12]],[k*.45,.35,1.3],.06);
    piece('ft'+n,[[cy(.11,.24),0],[ob(.22,.16,.24,.05),5,0,-.05]],[k*.45,.3,1.6],.04,.42);
    const toe=(x,ry,len,zs)=>[[ob(.085,len,.09,.02,.8),5,x,-.06,zs*len*.5,zs*R,ry],[ob(.07,.22,.08,.02,1.3,1.5),4,x+Math.sin(ry)*zs*len*.5,-.1,zs*(len+.05),-zs*.55,ry]];
    piece('to'+n,[...toe(0,0,.44,-1),...toe(.1,-.42,.38,-1),...toe(-.1,.42,.38,-1)],[k*.45,.3,1.7],.02,.42);piece('tb'+n,toe(0,0,.26,1),[k*.45,.3,1.8],.02,.42)}
  return Fe},
// ---- movement
pose(X){const{b,bn,root,tilt,dt,st,k,mix,clamp,sm,ss,thump,flap,puff,shake,Fe,V3}=X,d=b.d||(b.d={op:0,sw:0,fp:0,fa:0,ld:0,show:0,jaw:0,last:0,hd:0});
  b.t+=dt;const v=b.w,av=Math.abs(v),r=clamp(av/19,0,1),fl=b.fk,mv=clamp(av/1.4+Math.abs(b.tn)*.5,0,1)*(1-fl),D=mix(.62,.4,r),St=clamp(.4+av*.13,.4,2),ph0=b.ph;
  b.ph+=Math.max(av*D/St,Math.abs(b.tn)*.7*(1-fl))*Math.sign(v||1)*dt*(b.air?.3:1);
  const f=[0,.5].map(o=>{const p=((b.ph+o)%1+1)%1,S=St*clamp(av/1.4,0,1);if(p<D)return[S*(.5-p/D),0];const u=(p-D)/(1-D);return[S*(-.5+u*u*(3-2*u)),Math.sin(Math.PI*u)*(.2+r*.35)*mv]});
  const hop=i=>{const a=((ph0+i)%1+1)%1,c=((b.ph+i)%1+1)%1;return v>=0?c<a:c>a};if(!b.air&&!b.fly&&mv>.35&&(hop(0)||hop(.5))&&st==='bot'){thump(.14+r*.3);shake(.06+r*.25);puff(.2+r*.25)}
  // wings: spread at the end of the change, in the air and on landing; swept back like a stoop at full speed
  const mor=st!=='bot',dive=clamp((-b.vy-14)/26,0,1),tuck=Math.max(b.boost,dive);d.show=mor?(st==='to'?1.5:0):Math.max(0,d.show-dt);
  const op=mor?(st==='to'?ss(.62,.98,k):0):b.air||b.fly?1:d.show>0||b.cr>.25?1:r>.45?.42*r:0;d.op=mor?mix(d.op,op,Math.min(1,dt*4.5)):sm(d.op,op,dt*(op>d.op?5:3.2));d.sw=sm(d.sw,fl*tuck*(1-d.ld),dt*3);
  const near=b.fly&&b.alt<9&&b.vy<-3||b.air&&!b.fly&&b.vy<0;d.ld=sm(d.ld,near?1:0,dt*5);
  const lift=clamp(b.vy/16,0,1),fa=b.air||b.fly?clamp(.16+lift*.95+(1-clamp(av/26,0,1))*.62+(Math.sin(b.t*.55)>.55?.4:0)+d.ld*.4,0,1)*(1-tuck):d.show>0?.22:0;d.fa=sm(d.fa,fa,dt*4);
  const p0=d.fp;d.fp+=dt*Math.PI*2*mix(.95,1.75,d.fa);const s0=Math.sin(d.fp),dn=Math.cos(d.fp);if(d.fa>.3&&Math.cos(p0)>=0&&dn<0&&!mor){flap(d.fa);if(b.alt<7)puff(.4*d.fa)}
  const amp=.72*d.fa,fg=s0*amp+mix(.13,.02,d.sw)+(d.show>0&&!b.fly?.32:0),up=Math.max(0,dn)*d.fa,o=d.op,w=d.sw,cr=clamp(b.cr,0,1)*(1-fl),br=Math.sin(b.t*1.9);
  const H=mix(1.6-cr*.5-r*.12+Math.abs(Math.cos(b.ph*Math.PI*2))*.05*mv+br*.008,1.7,fl);
  tilt.position.set(0,H-s0*amp*.22*fl,0);tilt.rotation.set(-b.pit*.34*fl,0,b.lean*1.25);root.position.set(b.x,b.y,b.z);root.rotation.y=b.a;
  const up0=mix(.78-r*.45+cr*.1,mix(.06,-.02,w)+d.ld*.55+(1-clamp(av/22,0,1))*.34,fl);bn.bod.rotation.set(up0,0,0);
  const bob=Math.sin(b.ph*Math.PI*4)*.13*mv;d.hd=sm(d.hd,mv<.1&&fl<.1?Math.sign(Math.sin(b.t*.7))*.55*(Math.abs(Math.sin(b.t*.7))>.45?1:0):b.tn*.4,dt*7);
  const nk=mix(.32,-.02,fl);bn.nec.rotation.set(nk+bob,d.hd*.45,0);bn.head.rotation.set(-(up0+nk)*mix(1,.96,fl)-bob+b.pit*.2*fl,d.hd*.65,d.hd*.2);d.jaw=Math.max(0,d.jaw-dt*1.3);bn.jaw.rotation.x=-Math.min(.55,d.jaw*1.1);
  bn.tai.rotation.set(mix(-.14,.04,fl)-d.ld*.5-s0*amp*.12*fl,0,-b.tn*.35*fl);
  const T=[mix(1.28,mix(-.34,.12,w),o),0,0];T[1]=T[0]+mix(-2.42,mix(.42,.3,w)+up*.18,o);T[2]=T[1]+mix(2.42,mix(.2,.62,w)+up*.4,o);
  for(const[n,s]of[['L',-1],['R',1]]){const tw=b.tn*s*.1*fl;bn['ro'+n].rotation.set(mix(0,dn*.16*d.fa,o),0,s*mix(-1.22,fg+tw,o));bn['w1'+n].rotation.y=-s*T[0];bn['w2'+n].rotation.set(0,-s*(T[1]-T[0]),s*(Math.sin(d.fp-.55)*amp*.38-.05)*o);bn['w3'+n].rotation.set(0,-s*(T[2]-T[1]),s*(Math.sin(d.fp-1.05)*amp*.5+mix(.06,-.05,w))*o);
    const q=f[n==='L'?0:1],L1=.82,L2=.86,dy=H-.02-q[1]-.17,dd=clamp(Math.hypot(q[0],dy),.5,L1+L2-.012),a=Math.atan2(q[0],dy),A=Math.acos(clamp((L1*L1+dd*dd-L2*L2)/(2*L1*dd),-1,1)),K=Math.PI-Math.acos(clamp((L1*L1+L2*L2-dd*dd)/(2*L1*L2),-1,1));
    const tx=mix(a-A,mix(-1.28,.1,d.ld),fl),kx=mix(K,mix(.12,.75,d.ld),fl);bn['th'+n].rotation.set(tx,0,s*.05);bn['sh'+n].rotation.set(kx,0,0);bn['ft'+n].rotation.set(mix(-(tx+kx),mix(-.5,-.5,d.ld),fl),0,-s*.05);const g=fl*(1-d.ld);bn['to'+n].rotation.x=-1.15*g+.25*d.ld*fl;bn['tb'+n].rotation.x=1.1*g-.2*d.ld*fl}
  const tl=clamp(fl*(.42+d.ld*.6+Math.abs(b.tn)*.25)*(1-w*.75)+(1-fl)*.12+(d.show>0?.4:0),0,.95);
  for(const P of Fe){const F=P.f;let y;if(F.set==='t')y=F.u*tl*.72;else{const O=F.set==='a'?1.5:F.set==='b'?mix(1.52,1.3,F.u):mix(1.3,.22,Math.pow(F.u,1.15))+up*.12,B=T[F.set==='a'?0:F.set==='b'?1:2],W=mix(1.5+.02*F.u,Math.min(1.5,O+w*.62),o);y=F.k*(Math.PI/2-(W-B))}
    P.rq.set(0,Math.sin(y/2),0,Math.cos(y/2));P.rp.copy(F.c).applyQuaternion(P.rq);P.rp.x+=F.q[0];P.rp.y+=F.q[1];P.rp.z+=F.q[2]}
  root.updateMatrixWorld(true)}
};
