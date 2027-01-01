// Blood. Marks are drawn once into a sheet of shapes, then stamped on floors and walls. Wet and shiny when it's new, brown and flat when it isn't.
const Blood={on:true,soft:true},SPLATS=900,bU={uT:{value:0},uOn:{value:1}};try{Blood.on=localStorage.getItem('bountybay-blood')!=='0'}catch(e){}bU.uOn.value=Blood.on?1:0;
const SHAPES={pool:[0,1],burst:[2,3],spray:[4,5],cast:[6],run:[7,8],mist:[9],smear:[10],drop:[11,12],shoe:[13],hole:[14],scorch:[15]},shapeOf=k=>{const c=SHAPES[k];return c[Math.floor(Math.random()*c.length)]};
const splatTex=(()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S*4;const x=c.getContext('2d');let sd=7;const r=(a=1,b)=>{sd=(sd*16807)%2147483647;const u=sd/2147483647;return b===undefined?u*a:a+(b-a)*u},gs=()=>(r()+r()+r()-1.5)/1.5;x.fillStyle='#000';x.fillRect(0,0,S*4,S*4);x.globalCompositeOperation='lighter';
  // soft blobs that melt into each other; the shader cuts them off at a hard edge
  const blob=(X,Y,R0,st=1,an=0,k=1)=>{x.save();x.translate(X,Y);x.rotate(an);x.scale(st,1);const q=R0*1.7,g=x.createRadialGradient(0,0,0,0,0,q);g.addColorStop(0,`rgba(255,255,255,${.95*k})`);g.addColorStop(.35,`rgba(255,255,255,${.78*k})`);g.addColorStop(.59,`rgba(255,255,255,${.46*k})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,q,0,7);x.fill();x.restore()};
  const cell=(n,f)=>{x.save();x.beginPath();x.rect(n%4*S+2,Math.floor(n/4)*S+2,S-4,S-4);x.clip();x.translate(n%4*S+S/2,Math.floor(n/4)*S+S/2);f();x.restore()};
  for(const n of[0,1])cell(n,()=>{blob(0,0,56,1.1,r(3));for(let i=0;i<15;i++){const a=i/15*6.283+r(-.2,.2),d=r(44,68);blob(Math.cos(a)*d,Math.sin(a)*d,r(14,27),r(1,1.5),a,.8)}for(let i=0;i<7;i++){const a=r(6.28),d=r(92,108);blob(Math.cos(a)*d,Math.sin(a)*d,r(2.5,6))}});
  for(const n of[2,3])cell(n,()=>{blob(0,0,30,1.2,r(3));for(let i=0;i<9;i++){const a=r(6.28),d=r(18,38);blob(Math.cos(a)*d,Math.sin(a)*d,r(8,16),r(1,1.7),a)}for(let i=0;i<46;i++){const a=r(6.28),u=r(),d=40+u*76;blob(Math.cos(a)*d,Math.sin(a)*d,(1-u)*7+r(1.2,3),1+u*r(.5,3),a)}});
  for(const n of[4,5])cell(n,()=>{blob(-86,0,15,1.5);for(let i=0;i<90;i++){const u=r()**.8,a=gs()*.42,d=u*200;blob(-92+Math.cos(a)*d,Math.sin(a)*d*.9,Math.max(1.3,(1-u)*8+r(1,3)),1.4+u*3.4,a)}});
  cell(6,()=>{for(let i=0;i<26;i++){const u=i/25+r(-.02,.02);blob(-112+u*224,Math.sin(u*2.6+.3)*26-14+gs()*9,r(1.8,6.5)*(1-.45*u),r(1.3,2.8),(.5-u)*.5)}});
  for(const n of[7,8])cell(n,()=>{blob(0,-84,24,1.5);for(let i=0;i<14;i++)blob(gs()*62,-86+gs()*26,r(3,11));for(let k=0;k<(n===7?4:3);k++){const X=(k-1.4)*20+gs()*7,l=r(70,185);let w=r(5,7.5);for(let y=0;y<l;y+=4)blob(X+Math.sin(y*.05+k)*1.8,-84+y,w*(1-y/l*.45),1,0,.62);blob(X,-84+l,w*1.15,.85,0)}});
  cell(9,()=>{for(let i=0;i<150;i++)blob(gs()*104,gs()*104,r(.9,2.8),r(1,1.6),r(3))});
  cell(10,()=>{for(let k=0;k<17;k++){const y=gs()*62,l=r(120,220),x0=-l/2+gs()*18;for(let q=0;q<l;q+=5)if(r()<.93)blob(x0+q,y+Math.sin(q*.03+k)*3,r(3,7)*(1-Math.abs(q/l-.45)*1.1),1.6,0,.6)}});
  for(const n of[11,12])cell(n,()=>{blob(0,0,n===11?62:52,r(1.05,1.3),r(3));for(let i=0;i<8;i++){const a=r(6.28),d=r(40,64);blob(Math.cos(a)*d,Math.sin(a)*d,r(9,19))}for(let i=0;i<5;i++){const a=r(6.28),d=r(92,112);blob(Math.cos(a)*d,Math.sin(a)*d,r(4,9))}});
  // a shoe sole, toe up
  cell(13,()=>{for(let i=0;i<5;i++)for(let k=0;k<4;k++)if(r()<.86)blob((k-1.5)*17,-88+i*20,7.5,1.15,0,.95);for(let i=0;i<3;i++)for(let k=0;k<3;k++)if(r()<.86)blob((k-1)*16,42+i*19,7.5,1.1,0,.95);for(let k=0;k<2;k++)blob((k-.5)*17,14,6,1,0,.7)});
  cell(14,()=>{blob(0,0,34);for(let i=0;i<9;i++){const a=r(6.28),d=r(30,52);blob(Math.cos(a)*d,Math.sin(a)*d,r(6,13),1.6,a)}});
  cell(15,()=>{blob(0,0,70);for(let i=0;i<30;i++){const a=i/30*6.283,d=r(66,96);blob(Math.cos(a)*d,Math.sin(a)*d,r(8,20),r(1.2,2.4),a,.7)}});
  const t=new T3.CanvasTexture(c);t.flipY=false;t.anisotropy=8;t.colorSpace=T3.NoColorSpace;return t})();
const splatM=(()=>{const g=new T3.PlaneGeometry(2,2);g.setAttribute('aI',new T3.InstancedBufferAttribute(new Float32Array(SPLATS*4),4));const m=new T3.MeshPhongMaterial({color:0xffffff,specular:0xffffff,shininess:90,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,bU,{uS:{value:splatTex}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aI;varying vec4 vI;varying vec2 vC;').replace('#include <begin_vertex>','#include <begin_vertex>\nvI=aI;vC=vec2((mod(aI.x+.5,4.)-.5+uv.x)/4.,(floor((aI.x+.5)/4.)+1.-uv.y)/4.);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vI;varying vec2 vC;uniform float uT;uniform float uOn;uniform sampler2D uS;float bH,bW;').replace('#include <map_fragment>',`bH=texture2D(uS,vC).r;float th=vI.z,bk=step(.5,vI.w);if(bk>.5&&uOn<.5)discard;float aa=clamp(fwidth(bH)*1.2,.015,.25);float cv=smoothstep(th-aa,th+aa,bH);if(cv<.02)discard;
      float age=clamp((uT-vI.y)/75.,0.,1.),thk=smoothstep(th,th+.42,bH);bW=bk*(1.-age*.85)*(.35+.65*thk);
      vec3 fr=mix(vec3(.36,.006,.012),vec3(.13,.0015,.004),thk),dr=mix(vec3(.10,.018,.012),vec3(.035,.006,.005),thk);diffuseColor.rgb=bk>.5?mix(fr,dr,age*age*(3.-2.*age)):diffuseColor.rgb;diffuseColor.a=cv*(bk>.5?mix(.8,.97,thk):.92);`)
      .replace('#include <specularmap_fragment>','float specularStrength=bW*.03*(1.-smoothstep(.06,.22,fwidth(bH)));').replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 gr=sign(dt)*(dFdx(bH)*R1+dFdy(bH)*R2);float hs=.012*step(.5,vI.w)*(1.-smoothstep(.04,.16,fwidth(bH)));normal=normalize(abs(dt)*normal-hs*gr);}`)};
  const q=new T3.InstancedMesh(g,m,SPLATS);q.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(SPLATS*3).fill(1),3);q.frustumCulled=false;q.receiveShadow=true;q.renderOrder=1;q.count=0;return q})();
let splatN=0;const pools=[],UP=new T3.Vector3(0,0,1),sp=new T3.Vector3(),ss=new T3.Vector3(),sn=new T3.Vector3(),sc=new T3.Color(),sY=new T3.Vector3(0,1,0);
// s: where, which way the surface faces, r size, e how stretched, a turn, c which shape, th how much of the shape shows, bl blood or not
function putSplat(i,s){if(Math.abs(s.ny)>.7)q1.setFromUnitVectors(UP,sn.set(s.nx,s.ny,s.nz));else q1.setFromAxisAngle(sY,Math.atan2(s.nx,s.nz));q1.multiply(q2.setFromAxisAngle(UP,s.a));const l=.012+(i%9)*.0012;m4.compose(sp.set(s.x+s.nx*l,s.y+s.ny*l,s.z+s.nz*l),q1,ss.set(s.r,s.r*s.e,1));splatM.setMatrixAt(i,m4);splatM.setColorAt(i,sc.set(s.col===undefined?s.bl?0xffffff:0:s.col));splatM.geometry.attributes.aI.setXYZW(i,s.c,s.b,s.th,s.bl?1:0);splatM.instanceColor.needsUpdate=splatM.instanceMatrix.needsUpdate=splatM.geometry.attributes.aI.needsUpdate=true}
function stamp(s){if(s.bl&&!Blood.on)return -1;const i=splatN++%SPLATS;splatM.count=Math.min(splatN,SPLATS);Object.assign(s,Object.assign({a:Math.random()*6.283,e:1,nx:0,ny:1,nz:0,b:bU.uT.value,th:.46},s));putSplat(i,s);s.i=i;s.n=splatN;return i}
// blood on the floor, or on a wall if you give it which way the wall faces
function splat(x,z,r,grow=0,y,n){const s={x,z,y:y===undefined?groundY(x,z):y,r,e:R(.8,1),bl:1,c:shapeOf(grow?'pool':r<.085?'drop':'burst')};if(n){s.nx=n.x;s.ny=0;s.nz=n.z}if(grow){s.r=grow*.72;s.th=.97;s.max=grow;s.e=R(.82,1)}if(stamp(s)<0)return;if(grow){s.age=0;pools.push(s)}}
function decal(s){const h=s.r<.1;stamp(Object.assign({c:shapeOf(h?'hole':'scorch'),th:h?.5:.4},s))}
function bulletHole(e,d){const w={x:e.x-d.x*.02,z:e.z-d.z*.02};if(e.y<.35)return decal({x:e.x,z:e.z,y:groundY(e.x,e.z),r:.05,col:0x201c1c});const h=pushOut(w,.06,false);if(h)decal({x:e.x,y:e.y,z:e.z,nx:h.x,ny:0,nz:h.z,r:.055,col:0x201c1c})}
const later=[],runs=[];
function growPools(dt){bU.uT.value+=dt;
  for(let i=pools.length;i--;){const s=pools[i];if(splatN-s.n>=SPLATS||s.age>14){s.dead=1;if(splatN-s.n>=SPLATS||s.age>140){pools.splice(i,1)}else s.age+=dt;continue}s.age+=dt;const k=1-Math.exp(-s.age*.42);s.th=.97-.52*k;s.r=s.max*(.72+.28*k);putSplat(s.i,s)}
  for(let i=runs.length;i--;){const s=runs[i];s.t+=dt;if(splatN-s.n>=SPLATS||s.t>5){runs.splice(i,1);continue}const k=1-Math.exp(-s.t*.7);s.e=lerp(.45,s.e1,k);s.y=s.y0-s.r*s.e*.66;putSplat(s.i,s)}
  for(let i=later.length;i--;)if((later[i].t-=dt)<0){const s=later[i];later.splice(i,1);stamp(s)}
  if(Blood.on)trackBlood(dt)}
const floorA=(dx,dz)=>Math.atan2(-dz,dx);
// out of a wound along a direction: heavy drops, a bit of mist, some back towards where it came from, then whatever's behind them gets it
function bleed(x,y,z,dx,dy,dz,n){if(!Blood.on)return;const L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,C=[0xa3121c,0x8a0c14,0x74090f],m=Math.min(30,Math.round(n*1.7));
  for(let i=0;i<m;i++){const s=R(1.2,6.2),w=R(.06,.3)*s;puff(x,y,z,ux*s+R(-w,w),dy*s+R(-.2,1.9),uz*s+R(-w,w),R(.006,.019),R(.7,1.4),any(C),0,10,true)}
  for(let i=0;i<n*.35;i++)puff(x,y,z,-ux*R(.6,2.2)+R(-.6,.6),R(.2,1.6),-uz*R(.6,2.2)+R(-.6,.6),R(.005,.013),R(.5,1),any(C),0,10,true);
  if(n>5)for(let i=0;i<(n>13?4:2);i++)puff(x,y,z,ux*R(.5,2.4),R(-.1,.5),uz*R(.5,2.4),R(.03,.06),R(.16,.34),0x5a0a10,R(.35,.8),0);
  if(n<5)return;const t=rayWorld({x,y,z},{x:ux,y:dy,z:uz},4.2),big=n>13?1.35:1;
  if(t<4.1){const px=x+ux*t,py=y+dy*t,pz=z+uz*t;if(py>.3){const w={x:px,z:pz},h=pushOut(w,.12,false);if(h){const r=(.13+t*.085)*big,at=(o,v,q)=>Object.assign({x:px-h.z*o,z:pz+h.x*o,y:Math.max(.3,py+v),nx:h.x,ny:0,nz:h.z,bl:1},q);
        later.push(Object.assign(at(0,0,{r,c:shapeOf('burst'),e:R(.8,1.15)}),{t:t*.05}));later.push(Object.assign(at(R(-.1,.1),R(-.05,.15),{r:r*1.7,c:9}),{t:t*.06}));for(let k=0;k<3;k++)later.push(Object.assign(at(R(-.4,.4),R(-.3,.35),{r:R(.03,.09),c:shapeOf('drop')}),{t:t*.07+R(.05)}));
        if(py>.8)for(let k=0;k<(n>13?2:1);k++){const s=at(R(-.08,.08),0,{r:r*R(.7,.95),c:shapeOf('run'),a:0,e:.45});if(stamp(s)>=0){s.y0=s.y;s.e1=R(1,1.9);s.t=0;runs.push(s)}}}}}
  // on the floor behind them, thrown the way the shot was going
  const f=Math.min(t-.2,R(.7,1.5)*big);if(f>.35){const X=x+ux*f,Z=z+uz*f,r=R(.26,.42)*big;later.push({x:X,z:Z,y:groundY(X,Z),r,e:R(.55,.8),a:floorA(ux,uz)+R(-.15,.15),c:shapeOf('spray'),bl:1,t:.2})}}
// bloody shoes, bodies leaving a smear behind them, and how far a stain has soaked
function trackBlood(dt){const o=pos();for(const p of[player,...people]){if(p.removed||p!==player&&Math.abs(p.x-o.x)+Math.abs(p.z-o.z)>45)continue;
    if(p.rag){const X=p.rag.x[1];if(p.bled&&X.y-groundY(X.x,X.z)<.42){const l=p.sm;if(!l)p.sm={x:X.x,z:X.z};else{const d=Math.hypot(X.x-l.x,X.z-l.z);if(d>.3){if(d<1.2)stamp({x:(X.x+l.x)/2,z:(X.z+l.z)/2,y:groundY(X.x,X.z),r:d*.72,e:R(.42,.6)*.3/d*1.1,a:floorA(X.x-l.x,X.z-l.z),c:10,bl:1,th:R(.44,.6)});l.x=X.x;l.z=X.z}}}continue}p.sm=null;
    if((p.solT=(p.solT||0)-dt)<0){p.solT=.12;for(const s of pools)if(s.r>.3&&Math.hypot(p.x-s.x,p.z-s.z)<s.r*.62&&s.th<.75){p.soles=13;break}}
    if(p.soles>0&&!p.air&&p.loco>.4){const h=p.ph<.5?0:1;if(h!==p.solH){p.solH=h;const k=h?-1:1,s=Math.sin(p.h),c=Math.cos(p.h),X=p.x+c*.085*k,Z=p.z-s*.085*k;stamp({x:X,z:Z,y:groundY(X,Z),r:.155,e:1,a:floorA(s,c)-Math.PI/2,c:13,bl:1,th:.4+(13-p.soles)*.04});p.soles--}}}
  for(let i=stains.length;i--;){const s=stains[i];s.t+=dt;s.v.w=s.r*(1-Math.exp(-s.t*s.k))+.012;s.g.w=s.L*(1-Math.exp(-s.t*.42));if(s.t<5&&(s.d=(s.d||0)-dt)<0){s.d=.12;downFor2(s.b,s.n,wC).applyQuaternion(s.bq);wB.set(s.g.x,s.g.y,s.g.z).lerp(wC,.3);wB.addScaledVector(s.nb,-wB.dot(s.nb));if(wB.lengthSq()>.01){wB.normalize();s.g.x=wB.x;s.g.y=wB.y;s.g.z=wB.z}}if(s.t>16)stains.splice(i,1)}leak(dt)}
// it soaks into whatever they're wearing, out from the hole and downwards
const stains=[],wQ=new T3.Quaternion(),wA=new T3.Vector3(),wB=new T3.Vector3(),wC=new T3.Vector3();
// which way is down, for somebody who might be lying on their side
function downFor2(b,o,out){b.getWorldQuaternion(wQ).invert();out.set(0,-1,0).applyQuaternion(wQ);out.addScaledVector(o,-out.dot(o));if(out.lengthSq()<.02)out.set(0,-1,0).addScaledVector(o,o.y);return out.normalize()}
// a hole or a cut. o: r how far it soaks, run how far it trickles, cut world direction of a slice and its half length, deep, flow how fast it leaks
const WN=24;
// their own copy of what they're wearing, so marks can go on it
function ownSkin(p){let m=p.rig.mesh.material;if(!m.u){m=p.rig.mesh.material=tintMat([p.look,p.lk&&p.lk[0]].find(n=>FOLK.man[n])||(/^w\d/.test(p.lk&&p.lk[0]||'')?'w1':'m1'),{});if(!m.u)return null;setTint(m.u,{})}return m.u}
// nothing heals over: a new mark takes a free place, and only when all of them are used does it go over the one it's nearly on top of
function slotFor(u,x,y,z){const n=u.uWn.value;if(n<WN){u.uWn.value=n+1;return n}let b=0,d=9;for(let i=0;i<WN;i++){const v=u.uWd.value[i],e=Math.hypot(v.x-x,v.y-y,v.z-z)+(u.uWa.value[i].w>1?9:0);if(e<d){d=e;b=i}}return b}
// the mesh was made with the arms hanging lower than the bones' own rest, so go from the bone to where that skin really is on it
function skinAt(p,i){const s=p.rig.mesh.skeleton;if(!s.bm)s.bm=s.boneInverses.map(v=>{const m=v.clone().invert();return{m,q:new T3.Quaternion().setFromRotationMatrix(m)}});return s.bm[i]}
function stain(p,hit,o){if(!Blood.on)return;const u=ownSkin(p);if(!u)return;const b=p.rig.b[hit.bone],q=b.worldToLocal(hit.point.clone()),K=skinAt(p,hit.bone),at=q.clone().applyMatrix4(K.m),i=slotFor(u,at.x,at.y,at.z);b.getWorldQuaternion(wQ).invert();const n=wA.copy(hit.dir).negate().applyQuaternion(wQ).normalize();
  const nb=n.clone().applyQuaternion(K.q);u.uWd.value[i].set(at.x,at.y,at.z,.012);u.uWo.value[i].set(nb.x,nb.y,nb.z,o.deep||0);if(o.cut){wB.copy(o.cut).applyQuaternion(wQ);wB.addScaledVector(n,-wB.dot(n)).normalize().multiplyScalar(o.len).applyQuaternion(K.q);u.uWa.value[i].set(wB.x,wB.y,wB.z,Math.random())}else u.uWa.value[i].set(0,0,0,Math.random());const G2=u.uWg.value[i];downFor2(b,n,wC).applyQuaternion(K.q);G2.set(wC.x,wC.y,wC.z,0);
  for(let k=stains.length;k--;)if(stains[k].v===u.uWd.value[i])stains.splice(k,1);stains.push({v:u.uWd.value[i],g:G2,n:n.clone(),nb,bq:K.q,b,r:o.r,L:o.run,t:0,k:R(.35,.6)});
  const W=p.wl||(p.wl=[]);W.push({b,q,n:n.clone(),f:o.flow,t:0,w:R(.05,.3)});if(W.length>5)W.shift();p.wounds.push({removeFromParent(){},visible:true});if(p.wounds.length>12)p.wounds.shift()}
const HB=b=>b===5||b===4?'head':b<4?'torso':b<14?'arm':'leg';
// what a blade leaves: a line the way it was travelling
function gash(q,cap,at,gun){if(!Blood.on||!q.rig||!cap)return null;q.root.updateMatrixWorld(true);capEnds(q,cap);const ax=segD.subVectors(segB,segA),l=ax.lengthSq(),k=l?cl(segE.subVectors(at,segA).dot(ax)/l,0,1):0,c=segA.clone().addScaledVector(ax,k),out=new T3.Vector3().subVectors(at,c),E1=player.batE;if(out.lengthSq()>1e-6)out.normalize().multiplyScalar(.45);{const l=Math.hypot(player.x-c.x,player.z-c.z)||1;out.x+=(player.x-c.x)/l;out.z+=(player.z-c.z)/l;out.y*=.4}if(E1){const s=Math.sin(player.h),k2=Math.cos(player.h);out.x-=(E1.x*k2+E1.z*s)*.5;out.z-=(E1.z*k2-E1.x*s)*.5;out.addScaledVector(ax,-out.dot(ax)/(l||1))}out.normalize();const o=c.clone().addScaledVector(out,.5),d=out.clone().negate(),h=bodyHit(q,o,d);if(!h)return null;const M=MEL[gun]||{},stab=gun==='Knife'&&player.act&&(player.act.sw===1||player.act.sw===3),len=stab?.013:{Katana:.17,Machete:.12,Axe:.075,Knife:.075}[gun]||.09,z=HB(h.bone),tr=player.batE,s=Math.sin(player.h),cc=Math.cos(player.h),cut=tr?new T3.Vector3(tr.x*cc+tr.z*s,tr.y,tr.z*cc-tr.x*s):new T3.Vector3(1,-.3,0);
  stain(q,h,{r:z==='torso'?.062:.036,run:z==='torso'?R(.3,.55):R(.16,.3),cut,len:Math.min(len,z==='head'?.05:z==='torso'?.2:.09),deep:gun==='Axe'?2:gun==='Katana'?1:0,flow:z==='torso'?1:.8});h.zone=z;return h}
// drops come off the wound itself, in time with a heart that's slowing down
function leak(dt){const o=pos();for(const p of[player,...people]){const W=p.wl;if(!W||!W.length||p.removed)continue;if(Math.abs(p.x-o.x)+Math.abs(p.z-o.z)>40){continue}const dead=p.state==='dead',lie=!!p.rag;for(let i=W.length;i--;){const w=W[i];w.t+=dt;const life=dead?7:22;if(w.t>life){W.splice(i,1);continue}if((w.w-=dt*(p.sp>2?1.7:1))>0)continue;const k=1-w.t/life;w.w=lerp(1.5,.34,k*w.f)*R(.8,1.2)*(p.sp>1.5?.5:1);w.b.updateWorldMatrix(true,false);const x=w.b.localToWorld(wA.copy(w.q)),n=wB.copy(w.n).transformDirection(w.b.matrixWorld),gy=groundY(x.x,x.z),h=x.y-gy;
      if(lie&&h<.4){if(!w.pl&&w.t>1.2){w.pl=1;splat(x.x+n.x*.06,x.z+n.z*.06,.08,R(.2,.42)*w.f)}continue}
      const sp2=w.t<4&&w.f>.75&&!dead?R(.5,1.3)*k:R(.05,.22),m=w.t<5?2:1;for(let j=0;j<m;j++)puff(x.x+n.x*.015,x.y+n.y*.015,x.z+n.z*.015,n.x*sp2+R(-.12,.12)+(p.wx||0)*.25,n.y*sp2*.6+R(-.1,.25),n.z*sp2+R(-.12,.12)+(p.wz||0)*.25,R(.005,.0105),1.6,any([0xa3121c,0x8a0c14,0x74090f]),0,10,true),puffs[puffs.length-1].tr=1}}}
const unstain=p=>{const u=p.rig.mesh.material.u;if(u&&u.uWd){u.uWn.value=0;for(let i=0;i<WN;i++)u.uWd.value[i].w=u.uWg.value[i].w=0}p.wl=null;for(let i=stains.length;i--;)if(u&&u.uWd.value.includes(stains[i].v))stains.splice(i,1)};
// a wound is dug into the surface: wH is how deep, which the lighting picks up, and the floor of it slides behind the edge as you move round it
const STAIN_GLSL=`
  if(uWn>.5){vec3 bx=dFdx(vBP),by=dFdy(vBP),sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),vv=normalize(vViewPosition);float gA=dot(sx,sx),gB=dot(sx,sy),gC=dot(sy,sy),gD=max(gA*gC-gB*gB,1e-20),v0=dot(vv,sx),v1=dot(vv,sy);vec2 vk=vec2(gC*v0-gB*v1,gA*v1-gB*v0)/gD;vec3 vt=vk.x*sx+vk.y*sy,look=(vk.x*bx+vk.y*by)/max(.35,sqrt(max(0.,1.-dot(vt,vt))));
  for(int i=0;i<24;i++){if(float(i)>=uWn)break;vec4 w=uWd[i];if(w.w<=0.)continue;vec3 q=vBP-w.xyz,o=uWo[i].xyz,g=uWg[i].xyz,sa=uWa[i].xyz;float L=uWg[i].w,hl=dot(sa,sa),mr=w.w*1.7+L*1.1+.09+sqrt(hl);if(dot(q,q)<mr*mr){float al=dot(q,g),dep=dot(q,o),u=hl>1e-6?clamp(dot(q,sa)/hl,-1.,1.):0.,sd=fract(uWa[i].w),kd=uWo[i].w;bool stump=uWa[i].w>1.;
    // soaked in, further down than up
    float ae=al-dot(sa*u,g);float d=length(q-sa*u-g*ae+g*ae*(ae>0.?.62:1.2))+(n1-.5)*.04+(vn(vBP.xy*85.+vBP.z*60.+sd*9.)-.5)*.022+(n3-.5)*.01,a=smoothstep(w.w,w.w-.02,d)*(1.-hr*(stump?.2:1.)),c=smoothstep(w.w*.75,w.w*.2,d);float cv=mix(.93,stump?.3+.66*smoothstep(.32,.56,n2*.7+n3*.3+c*.22):.37+.4*c,skn);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(vec3(.075,.004,.005),vec3(.17,.006,.008),skn),mix(vec3(.028,.0015,.002),vec3(.085,.003,.004),skn),c),a*cv);wetAmt+=a*1.1;
    // running down
    if(L>.004&&dep>-.12&&al>-.012){vec3 t=normalize(cross(g,o)+1e-5);float la=dot(q,t),sp=(stump?.045:.007)+abs(dot(sa,t))*.9,rn=0.;for(int k=0;k<3;k++){float fk=float(k),off=(fract(sd*(7.31+fk*3.77))-.5)*2.*sp,ln=L*(.4+.6*fract(sd*(3.13+fk*5.91))),x=la-off-(vn(vec2(al*19.+fk*9.,sd*50.+fk))-.5)*.026,wd=.0036*(.55+.45*fract(sd*(5.7+fk*2.3)))*(1.-.5*clamp(al/ln,0.,1.))*(.75+.5*vn(vec2(al*60.,fk*7.+sd*9.)));rn=max(rn,smoothstep(wd+.0014,wd-.0008,abs(x))*step(al,ln)*smoothstep(-.004,.007,al-abs(off)*.5));rn=max(rn,smoothstep(.0048,.0028,length(vec2(x,(al-ln)*.42)))*step(.02,ln));}
      rn*=1.-hr*.6;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.0035,.005),rn*.95);wetAmt+=rn*2.;}
    if(stump)continue;
    float meat=vn(vBP.xy*900.+vBP.z*700.);
    if(hl>1e-6){
      // a slice: the edges pull apart, a pale line of fat, then red, then dark
      float dd=length(q-sa*u)+(n3-.5)*.0016,wt=(.0062+.0034*min(kd,2.)*(kd>2.5?.75:1.))*(1.-u*u)*(.86+.28*vn(vec2(u*9.,sd*40.)))+.0006,op=smoothstep(wt+.0009,wt-.0009,dd);vec3 fl=mix(vec3(.24,.014,.013),vec3(.12,.005,.006),meat);
      float lip=smoothstep(wt+.012,wt,dd)*(1.-op),core=smoothstep(wt*.62,wt*.1,length(q-sa*u-look*.007));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.045,.002,.003),vec3(.2,.016,.014),skn),lip*.85*(1.-hr*.5));fl=mix(fl,vec3(.46,.24,.1),smoothstep(wt*.72,wt*.94,dd)*skn*.75);fl=mix(fl,vec3(.012,.0008,.001),core);if(kd>2.5)fl=mix(fl,mix(vec3(.34,.24,.15),vec3(.16,.02,.016),smoothstep(.3,.75,meat*.6+n3*.5)),smoothstep(wt*.42,wt*.16,length(q-sa*u-look*.006))*smoothstep(.62,.3,abs(u+(n2-.5)*.5))*.85);
      diffuseColor.rgb=mix(diffuseColor.rgb,fl,op);wetAmt+=lip*1.4+op*2.6;wH+=.0011*exp(-pow((dd-wt*1.25)/(wt*.4+.001),2.))-(.003+.0015*kd)*smoothstep(wt,wt*.35,dd);
    }else{
      // a bullet hole. kd 0 going in: small and round, scraped at the edge. 1 coming out: bigger, torn open. 2 one shotgun pellet
      float ex=step(.5,kd)*step(kd,1.5),R=.0078*(kd<.5?1.:kd<1.5?1.75:.8);vec3 t1=normalize(cross(o,abs(o.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),t2=cross(o,t1);vec2 pl=vec2(dot(q,t1),dot(q,t2));float r=length(q);vec2 cs=pl/max(length(pl),1e-5);
      float tear=(vn(cs*1.7+sd*53.)-.5)*mix(.3,.85,ex)+(vn(cs*4.6+sd*91.)-.5)*mix(.18,.75,ex),rj=r*(1.+tear)+(n3-.5)*.0012,op=smoothstep(R+.0008,R-.0008,rj);
      // bruised round it on skin, a dark wet ring on cloth
      float bru=smoothstep(R*4.6,R*1.2,r+(n1-.5)*.03)*skn*(1.-ex*.4);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.5,.24,.36),bru*.72);
      float col=smoothstep(R*mix(1.75,1.5,ex),R*1.02,rj)*(1.-op)*(1.-hr*.4);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.03,.0018,.0025),mix(vec3(.15,.024,.016),vec3(.27,.02,.018),ex),skn),col*.92);
      vec3 wall=mix(vec3(.13,.006,.007),vec3(.05,.002,.003),meat*.7+.3*smoothstep(R,R*.4,rj));if(ex>.5)wall=mix(wall,vec3(.42,.2,.09),smoothstep(.62,.8,vn(cs*3.3+sd*17.+rj*160.))*.5);
      float fl=length(q-look*(.011+.004*ex)),core=smoothstep(R*mix(.92,.8,ex),R*mix(.5,.2,ex),fl*(1.+tear*.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(wall,vec3(.009,.0006,.0009),core),op);wetAmt=mix(wetAmt+col*1.3,.55*(1.-core),op);wH+=(.0009+.0013*ex)*exp(-pow((rj-R*1.2)/(R*.34),2.))-(.0042+.002*ex)*smoothstep(R*1.04,R*.45,rj);
    }}}}`,
// what's inside when something has come right off. vCut: where on the cut face in metres, which part of the body (10 and up), how near the edge
STUMP_GLSL=`if(vCut.z>9.5){vec2 p=vCut.xy;float kd=floor(vCut.z-9.5),rr=clamp(vCut.w,0.,1.);vec2 np=p;if(kd>5.5&&kd<6.5){float hh=(vCut.z-15.6)*.62;np+=vec2(hh*.8,-hh*.6);}float m1=fbm(np*70.+kd*7.),m2=vn(np*420.),m3=vn(np*vec2(1300.,900.)),bh=0.;
  // muscle in bundles, with the pale lines between them
  float ln=smoothstep(.055,.0,abs(fbm(np*48.+3.+kd)-.5));vec3 c=mix(vec3(.23,.014,.013),vec3(.105,.004,.006),m1*.9+m2*.25);c*=.8+.4*m3;c=mix(c,vec3(.36,.13,.095),ln*.5);bh+=(m2-.5)*.0016+(m1-.5)*.004-ln*.001;
  // fat under the skin, then the skin
  float ft=smoothstep(.8,.86,rr+(m1-.5)*.12)*(1.-smoothstep(.955,.975,rr));c=mix(c,mix(vec3(.5,.29,.09),vec3(.33,.09,.035),m2),ft*.8);c=mix(c,vec3(.12,.012,.011),smoothstep(.965,.985,rr));bh+=ft*.0012;
  // bone: hard pale ring, dark marrow in it
  vec3 B1=vec3(0.),B2=vec3(0.);if(kd<1.5)B1=vec3(0.,0.,.0125);else if(kd<2.5){B1=vec3(.0125,.004,.0078);B2=vec3(-.0135,-.002,.0072);}else if(kd<3.5)B1=vec3(0.,-.022,.0165);else if(kd<4.5)B1=vec3(0.,.004,.0165);else{B1=vec3(.004,.014,.0145);B2=vec3(-.018,-.012,.0062);}
  // the trunk: spine, ribs, lungs and heart over a belly full of gut. The head: skull, and what's in it
  if(kd>5.5&&kd<6.5){B1=vec3(0.,0.,.0185);B2=vec3(0.);float h=clamp((vCut.z-15.6)/.8,0.,1.),in1=smoothstep(.82,.77,rr),fr=smoothstep(.016,.032,p.y);vec2 q=vec2(p.x,p.y+h*.5)*46.;
    float bl1=smoothstep(.1,.16,h)*(1.-smoothstep(.5,.54,h))*in1*max(fr,smoothstep(.03,.05,abs(p.x))),v=sin(q.y*1.25+1.9*sin(q.x*.85+vn(q*.35)*3.)),tb=sqrt(max(0.,1.-v*v));vec3 gc=mix(vec3(.13,.012,.012),mix(vec3(.43,.17,.12),vec3(.36,.1,.09),vn(q*.4)),tb);gc=mix(gc,vec3(.5,.32,.12),smoothstep(.72,.85,vn(q*.7+9.))*.6);c=mix(c,gc,bl1);bh+=bl1*tb*.004;
    float ch=smoothstep(.55,.59,h)*(1.-smoothstep(.93,.97,h)),lu=smoothstep(1.05,.98,length((vec2(abs(p.x),p.y)-vec2(.07,.055))/vec2(.055,.078)))*ch*in1;c=mix(c,mix(vec3(.3,.07,.07),vec3(.44,.17,.15),vn(np*900.)*.6+m1*.4),lu);bh-=lu*vn(np*900.)*.0012;
    float hd=length((vec2(p.x-.014,p.y-.085))/vec2(.04,.034)),he=smoothstep(1.04,.97,hd)*smoothstep(.6,.63,h)*(1.-smoothstep(.78,.81,h));c=mix(c,mix(vec3(.2,.008,.01),vec3(.03,.001,.002),smoothstep(.55,.45,hd)),he);
    float rb=smoothstep(.79,.805,rr)*(1.-smoothstep(.865,.88,rr))*smoothstep(.5,.54,h)*smoothstep(.42,.5,abs(fract(h*8.+abs(atan(p.x,-p.y))*.8)-.5)*2.);c=mix(c,mix(vec3(.62,.5,.34),vec3(.4,.2,.12),m2*.6),rb);bh+=rb*.004;
    float pv=smoothstep(1.06,.98,length(vec2(abs(p.x)-.078,p.y-.02)/vec2(.036,.022)))*(1.-smoothstep(.13,.17,h));c=mix(c,mix(vec3(.6,.47,.32),vec3(.36,.12,.09),m1),pv);bh+=pv*.003;}
  if(kd>6.5){B1=vec3(0.);B2=vec3(0.);float sk=smoothstep(.79,.81,rr)*(1.-smoothstep(.885,.905,rr)),br=smoothstep(.79,.77,rr)*smoothstep(-.02,-.008,p.x);vec2 q=p*150.;float w=abs(sin(q.x+2.2*sin(q.y*.7+vn(q*.3)*4.)));vec3 bc=mix(vec3(.1,.012,.012),mix(vec3(.46,.25,.21),vec3(.4,.17,.15),m1),smoothstep(.08,.5,w));c=mix(c,bc,br);bh+=br*smoothstep(0.,.5,w)*.0028;
    float ms=(1.-smoothstep(-.02,-.008,p.x)),nz=smoothstep(1.1,.9,length((p-vec2(-.035,.055))/vec2(.014,.03)))*ms,mt=smoothstep(1.1,.9,length((p-vec2(-.072,.05))/vec2(.008,.036)))*ms;c=mix(c,vec3(.03,.002,.003),max(nz,mt));float tt=smoothstep(1.1,.9,length((vec2(abs(p.x+.072)-.011,p.y-.082))/vec2(.006,.006)))*ms;c=mix(c,vec3(.68,.6,.45),tt);
    c=mix(c,mix(vec3(.64,.53,.37),vec3(.42,.2,.13),m2*.6),sk*max(br,smoothstep(-.03,-.01,p.x)));bh+=sk*.003;}
  for(int k=0;k<2;k++){vec3 b=k==0?B1:B2;if(b.z<=0.)continue;float d=length(p-b.xy)*(1.+(vn(normalize(p-b.xy+1e-5)*2.3+kd*5.+float(k))-.5)*.32),s=smoothstep(b.z+.0009,b.z-.0009,d),mw=smoothstep(b.z*.6,b.z*.5,d);vec3 bc=mix(vec3(.62,.5,.34),vec3(.45,.27,.16),m2);bc=mix(bc,vec3(.15,.012,.012)*(.6+m3),mw);c=mix(c,vec3(.05,.003,.004),smoothstep(b.z+.005,b.z,d)*(1.-s)*.8);c=mix(c,bc,s);bh+=s*.004-mw*.0035;}
  if(kd>2.5&&kd<3.5){float d=length((p-vec2(0.,.03))*vec2(1.,1.15)),tr=smoothstep(.0118,.0108,d),io=smoothstep(.0088,.0078,d);c=mix(c,mix(vec3(.5,.36,.3),vec3(.008,.0006,.0008),io),tr);bh+=tr*.002-io*.008;for(int k=0;k<2;k++){float e=length(p-vec2(k==0?.03:-.03,.008));c=mix(c,vec3(.33,.1,.08),smoothstep(.0052,.0044,e));c=mix(c,vec3(.02,.0008,.001),smoothstep(.0031,.0025,e));}}
  // and blood over most of it
  float bl=smoothstep(.36,.62,fbm(np*38.+21.+kd*3.));c=mix(c,vec3(.085,.0025,.0035),bl*(kd>5.5?.42:.66));diffuseColor=vec4(c,1.);wetAmt=2.4+bl*2.2;wH=bh*(1.-bl*.4);}`,
RELIEF_GLSL=`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1),nr=clamp(1.5-length(vViewPosition)*.1,0.,1.);vec3 gr=sign(dt)*(dFdx(wH)*R1+dFdy(wH)*R2);float lg=length(gr),cap=abs(dt)*1.6;if(lg>cap)gr*=cap/lg;normal=normalize(abs(dt)*normal-gr*nr);}`;
// what you hit them with doesn't stay clean either
// the same metal, able to take a stain. One copy for each finish
function goreMat(a){if(a.gm)return a.gm;const b=a.clone();b.onBeforeCompile=a.onBeforeCompile;b.customProgramCacheKey=a.customProgramCacheKey;b.vertexColors=true;return a.gm=b}
function bloody(p){if(!Blood.on)return;const M=MEL[p.gun],m=p.guns&&p.guns[p.gun];if(!M||!m||!m.geometry)return;p.goreT=G.time+150;if(m.userData.gore)return;const g=m.geometry.clone(),P=g.attributes.position;let C=g.attributes.color;if(!C){g.setAttribute('color',C=new T3.BufferAttribute(new Float32Array(P.count*3).fill(1),3));m.userData.goreM=m.material;m.material=goreMat(m.material)}m.userData.gore=m.geometry;for(let i=0;i<P.count;i++){const z=P.getZ(i),k=cl((z/M.len-.52)*3+Math.sin(z*91+P.getY(i)*160)*.7,0,1)*.88;C.setXYZ(i,lerp(C.getX(i),.17,k),lerp(C.getY(i),.004,k),lerp(C.getZ(i),.007,k))}m.geometry=g}
function wipe(p){const M=p.guns&&p.guns[p.gun];if(M&&M.userData&&M.userData.gore&&(p.goreT<G.time||p.swim||typeof Fit!=='undefined'&&Fit.wet>.7)){M.geometry.dispose();M.geometry=M.userData.gore;M.userData.gore=null;if(M.userData.goreM){M.material=M.userData.goreM;M.userData.goreM=null}}}
function bloodLabel(){$('blood').textContent='Blood: '+(Blood.on?'On':'Off')}
function setBlood(on){Blood.on=on;bU.uOn.value=on?1:0;for(let i=puffs.length;i--;)if(puffs[i].wet)puffs.splice(i,1);if(!on){later.length=runs.length=0;for(const p of[player,...people]){unstain(p);for(const w of p.wounds)w.visible=false}}bloodLabel();try{localStorage.setItem('bountybay-blood',on?1:0)}catch(e){}}
