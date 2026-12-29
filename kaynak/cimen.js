// Grass: tufts on a ring buffer of cells around the player, only on ground that is green; bushes among them. One draw call each.
function createGrass(o){
const {THREE,S,wp,cam,ground,roadTri,tex,M,cutAt,waterAt,UT}=o,CZ=6;
let N=0,K=0,KB=0,mesh=null,bush=null,slots=null,on=true;const own={value:new THREE.Vector4()},RD={value:40};
// ground colour, half size
const W=1560,H=1440,cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d',{willReadFrequently:true});q.drawImage(tex.image,0,0,W,H);const PX=q.getImageData(0,0,W,H).data,lin=v=>Math.pow(v/255,2.2);
const sat=(x,z)=>{const i=Math.min(W-1,Math.max(0,(x+M.hx)/(2*M.hx)*W|0)),j=Math.min(H-1,Math.max(0,(z+M.hy)/(2*M.hy)*H|0)),k=(j*W+i)*4;return[PX[k],PX[k+1],PX[k+2]]};
const rnd=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)},t3=[0,0,0,0];
// what grows at (x,z): y and colour, or false
function soil(x,z){const g=ground(x,z);if(cutAt(x,z)>0)return false;const r=roadTri(x,z,g+3);
  if(r&&r[0]>g-.6){const a=r[1],b=r[2],c=r[3];if(!(b>a*1.06&&b>c*1.2&&b<.7))return false;t3[0]=r[0];t3[1]=a;t3[2]=b;t3[3]=c;return true}
  const[a,b,c]=sat(x,z);if(!(b>a*1.015&&b>c*1.1&&b>45))return false;const w=waterAt(x,z);if(w>g-.1)return false;t3[0]=g;t3[1]=lin(a);t3[2]=lin(b);t3[3]=lin(c);return true}
function tuft(){ // seven bent blades
  const p=[],h=[],ix=[];let n=0;for(let i=0;i<12;i++){const a=i*2.4+.3,r=.05+.36*Math.sqrt(i/12),l=.62+.5*((i*7%12)/12),w=.048,cx=Math.cos(a)*r*2.1,cz=Math.sin(a)*r*2.1,dx=Math.cos(a),dz=Math.sin(a),b=.18+.34*((i*5%12)/12);
    for(const[t,f]of[[0,1],[.55,.8],[1,0]]){const x=cx+dx*b*t*t,z=cz+dz*b*t*t;if(f){p.push(x-dz*w*f,t*l,z+dx*w*f,x+dz*w*f,t*l,z-dx*w*f);h.push(t,t)}else{p.push(x,t*l,z);h.push(1)}}
    ix.push(n,n+1,n+3,n,n+3,n+2,n+2,n+3,n+4);n+=5}
  return[p,h,ix]}
function shrub(){ // leaves on three overlapping blobs
  const p=[],h=[],ix=[];let n=0;const B=[[0,.42,0,.5],[.34,.32,.12,.36],[-.24,.34,-.24,.38]];
  for(let i=0;i<190;i++){const b=B[i%3],u=rnd(i,1,2)*2-1,f=i*2.399,q=Math.sqrt(1-u*u),nx=q*Math.cos(f),ny=u,nz=q*Math.sin(f),R=b[3]*(.72+.34*rnd(i,3,4)),x=b[0]+nx*R,y=b[1]+ny*R*.86,z=b[2]+nz*R;if(y<.03)continue;
    const a=rnd(i,5,6)*6.28,l=.085+.05*rnd(i,7,8);let tx=-nz,tz=nx,tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;const bx=ny*tz,by=nz*tx-nx*tz,bz=-ny*tx,c=Math.cos(a),e=Math.sin(a),U=[tx*c+bx*e+nx*.3,by*e+ny*.3,tz*c+bz*e+nz*.3],V=[-tx*e+bx*c,by*c,-tz*e+bz*c];
    for(const[k,m]of[[-1,0],[.1,.62],[1.25,0],[.1,-.62]]){p.push(x+(U[0]*k+V[0]*m)*l*1.25,y+(U[1]*k+V[1]*m)*l*1.25,z+(U[2]*k+V[2]*m)*l*1.25);h.push(Math.min(1,.12+.88*Math.max(0,(R/b[3]-.72)/.34*.55+y*.6)))}ix.push(n,n+1,n+2,n,n+2,n+3);n+=4}
  return[p,h,ix]}
function make(shape,n,soft){const[p,h,ix]=shape(),g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const nn=new Float32Array(p.length);
  if(soft){const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute(p,3));for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1]-.35,z=p[i+2],l=Math.hypot(x,y,z)||1;nn[i]=x/l;nn[i+1]=y/l;nn[i+2]=z/l}}else for(let i=1;i<nn.length;i+=3)nn[i]=1;
  g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('aH',new THREE.Float32BufferAttribute(h,1));g.setIndex(ix);const A=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),C=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);A.setUsage(THREE.DynamicDrawUsage);C.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aP',A);g.setAttribute('aC',C);g.instanceCount=n;
  const m=wp(new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),'diffuseColor.rgb=vG*mix('+(soft?'.42,1.12':'.38,1.3')+',vH)*(1.-.2*uWE);'+(soft?'diffuseColor.rgb*=.8+.4*n3(mod(vW,64.)*9.);':''),
   'vH=aH;vG=aC.rgb;{float c=cos(aC.w),s=sin(aC.w),d=distance(aP.xyz,uOwn.xyz),k=aP.w*(1.-smoothstep(uRD*.72,uRD,d));vec3 q=vec3(position.x*c-position.z*s,position.y,position.x*s+position.z*c)*k;float g=vnv(aP.xz*.09-vec2(uT*.55,uT*.3)),b=aH*aH*k;vec2 w=vec2(.8,.45)*((g-.25)*'+(soft?'.10':'.34')+'*(1.+uWE)+sin(uT*2.7+aP.x*1.9+aP.z*1.3)*'+(soft?'.02':'.045')+');q.xz+=w*b;q.y-=dot(w,w)*b*.6;vec2 a=aP.xz-uOwn.xz;float r=length(a);if(uOwn.w>.5){float f=1.-smoothstep(.9,2.3,r);q.xz+=a/max(r,.1)*f*aH*.3;q.y*=1.-.72*f;}transformed=q+aP.xyz;}\nvW=transformed;','varying float vH;varying vec3 vG;');
  const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.uniforms.uOwn=own;s.uniforms.uRD=RD;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aH;attribute vec4 aP,aC;uniform vec4 uOwn;uniform float uT,uWE,uRD;float hv(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}float vnv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hv(i),hv(i+vec2(1,0)),f.x),mix(hv(i+vec2(0,1)),hv(i+vec2(1,1)),f.x),f.y);}');
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
  m.customProgramCacheKey=()=>'grass'+(soft?1:0);const x=new THREE.Mesh(g,m);x.frustumCulled=false;x.receiveShadow=true;x.visible=false;return x}
mesh=make(tuft,13*13*110,false);bush=make(shrub,13*13*2,true);S.add(mesh,bush);
function fill(s,cx,cz){const A=mesh.geometry.attributes.aP,C=mesh.geometry.attributes.aC,B=bush.geometry.attributes.aP,D=bush.geometry.attributes.aC;let any=0;
  // empty paved cells are found out with five looks
  const x0=cx*CZ,z0=cz*CZ;for(let i=0;i<K;i++){const k=(s*K+i)*4;A.array[k+3]=0;const x=x0+rnd(cx,cz,i)*CZ,z=z0+rnd(cz,cx,i+.5)*CZ;if(i===12&&!any)i=K; if(i<K&&soil(x,z)){any=1;const v=rnd(x,z,3),p=.75+.5*rnd(Math.floor(x/5),Math.floor(z/5),9);A.array[k]=x;A.array[k+1]=t3[0]-.02;A.array[k+2]=z;A.array[k+3]=(.25+.2*v)*p;
      const l=.8+.45*rnd(x,z,5);C.array[k]=(t3[1]*.72+.05)*l;C.array[k+1]=(t3[2]*.8+.075)*l;C.array[k+2]=(t3[3]*.6+.015)*l;C.array[k+3]=v*40}
    else if(i>=K)for(let j=12;j<K;j++)A.array[(s*K+j)*4+3]=0}
  for(let i=0;i<KB;i++){const k=(s*KB+i)*4;B.array[k+3]=0;const x=x0+rnd(cx,cz,i+200)*CZ,z=z0+rnd(cz,cx,i+300)*CZ;if(!any||rnd(cx,cz,i+400)>.12||!soil(x,z))continue;const y=t3[0];if(roadTri(x,z,y+3)&&t3[2]>t3[1]*1.3)continue;/* no bushes in tended beds */B.array[k]=x;B.array[k+1]=y-.05;B.array[k+2]=z;B.array[k+3]=.7+.7*rnd(x,z,1);const l=.7+.5*rnd(x,z,2);D.array[k]=.10*l;D.array[k+1]=.165*l;D.array[k+2]=.045*l;D.array[k+3]=rnd(x,z,4)*6}
  A.addUpdateRange(s*K*4,K*4);C.addUpdateRange(s*K*4,K*4);if(KB){B.addUpdateRange(s*KB*4,KB*4);D.addUpdateRange(s*KB*4,KB*4)}}
const NQ=[[0,0,0],[9,64,1],[13,110,2]];
function quality(n){[N,K,KB]=NQ[n];slots=new Array(N*N).fill(null);RD.value=(N/2-.6)*CZ;mesh.geometry.instanceCount=N*N*K;bush.geometry.instanceCount=N*N*KB;for(const m of[mesh,bush]){m.geometry.attributes.aP.array.fill(0);m.geometry.attributes.aP.needsUpdate=m.geometry.attributes.aC.needsUpdate=true}}
let order=[];
function step(c,drive,far,all){const v=N>0&&!far;mesh.visible=bush.visible=v;if(!v)return;own.value.set(c.x,c.y,c.z,drive?1:0);
  const cx=Math.floor(c.x/CZ),cz=Math.floor(c.z/CZ),h=N>>1;let todo=[];for(let j=-h;j<=h;j++)for(let i=-h;i<=h;i++){const x=cx+i,z=cz+j,s=((z%N+N)%N)*N+((x%N+N)%N),k=x+','+z;if(slots[s]!==k)todo.push([i*i+j*j,s,x,z,k])}
  if(!todo.length)return;todo.sort((a,b)=>a[0]-b[0]);const m=all?todo.length:Math.min(todo.length,todo.length>N*N/2?30:9);const at=[mesh,bush].flatMap(m=>[m.geometry.attributes.aP,m.geometry.attributes.aC]);for(const a of at)a.clearUpdateRanges();
  for(let i=0;i<m;i++){const t=todo[i];slots[t[1]]=t[4];fill(t[1],t[2],t[3])}for(const a of at)a.needsUpdate=true}
return{quality,step,soil:(x,z)=>soil(x,z)&&t3.slice(),mesh,bush,count(){const a=mesh.geometry.attributes.aP.array;let n=0;for(let i=3;i<N*N*K*4;i+=4)if(a[i]>0)n++;return n}};
}
