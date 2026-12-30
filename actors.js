// People and cars: how they look, move and collide.
const V=(x,y,z)=>new T3.Vector3(x,y,z),cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d},dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const FOLKS=['m1','m2','m3','m4','m5','m6','m7','m8','m9','m10','m11','worker','w1','w2','w3','w4','w5','w6','w7','w8'],CIVS=!LAND.civs?FOLKS:LAND.keep===1?[...FOLKS,...LAND.civs]:LAND.civs,COPS=LAND.cops||[['cop1'],['cop2'],['cop3']],SWAT=['swat'],HUNTER=['hunter'];
// deal the whole cast out before anyone repeats, so you rarely see twins
let deck=[];let civLook=()=>{if(!deck.length){deck=CIVS.filter(n=>typeof Me==='undefined'||n!==Me.who);if(LAND.keep<1)for(let i=0;i<2;i++)deck.push(any(FOLKS));deck.sort(()=>Math.random()-.5)}const n=deck.pop();return[n,randomOutfit(n)]};
const gunMat=vcMat;
// what's really in a wallet these days
const purse=()=>{const r=Math.random();return Math.round(r<.2?R(0,6):r<.68?R(6,28):r<.93?R(28,65):R(65,170))};
// guns the model packs don't have, built from a few boxes in the same style
function extraGeo(n){const k='x_'+n;if(geoCache[k])return geoCache[k];const b=new Batch('color'),D=0x1b1c20,M2=0x34363c,add=(w,h,d,c,x,y,z=0,r=0)=>b.add(box(w,h,d,c),x,y,z,r);
  if(n==='SMG'){add(.34,.07,.05,D,.1,.05);add(.2,.045,.035,M2,.34,.055);add(.05,.03,.03,D,.46,.055);add(.045,.17,.035,M2,.17,-.06);add(.04,.11,.035,D,-.01,-.03);add(.16,.02,.03,D,-.15,.07);add(.02,.1,.035,D,-.23,.04);add(.05,.025,.02,M2,.05,.1);add(.02,.03,.012,D,.3,.095)}
  else if(n==='Revolver'){const cy=(r,l,c,x,y,z=0)=>{const g=dye(new T3.CylinderGeometry(r,r,l,12),c).clone();g.rotateZ(Math.PI/2);b.add(g,x,y,z)},S0=0x6a6e75;add(.15,.05,.026,S0,.03,.055);cy(.013,.2,S0,.19,.068);add(.2,.012,.012,S0,.19,.046);cy(.03,.055,0x4a4d53,.045,.052);add(.045,.12,.03,0x5b3420,-.055,-.03,0,.35);add(.05,.012,.012,S0,.0,.0);add(.012,.025,.01,S0,.28,.09);add(.03,.018,.014,0x4a4d53,-.055,.088)}
  else if(n==='Rifle'){const T1=0x3a3f35;add(.3,.075,.045,D,.08,.05);add(.24,.055,.05,T1,.35,.055);add(.18,.02,.02,D,.56,.06);add(.04,.032,.032,D,.66,.06);add(.05,.17,.032,M2,.16,-.06,0,-.22);add(.042,.11,.035,D,-.03,-.03,0,.3);add(.2,.05,.035,T1,-.18,.045);add(.025,.13,.04,T1,-.29,.02);add(.13,.03,.03,M2,.06,.115);add(.02,.05,.014,D,.46,.1)}
  else if(n==='Sniper'){const W1=0x5b3a22,cy=(r,l,c,x,y)=>{const g=dye(new T3.CylinderGeometry(r,r,l,14),c).clone();g.rotateZ(Math.PI/2);b.add(g,x,y,0)};add(.34,.06,.045,D,.1,.05);add(.42,.05,.05,W1,.32,.03);cy(.013,.52,D,.74,.058);cy(.02,.07,D,1.02,.058);add(.042,.1,.035,W1,-.04,-.025,0,.35);add(.26,.07,.04,W1,-.2,.02);add(.025,.13,.045,D,-.34,.01);cy(.024,.26,D,.1,.128);cy(.033,.05,D,.24,.128);cy(.03,.04,D,-.03,.128);add(.02,.04,.02,M2,.03,.095);add(.02,.04,.02,M2,.17,.095);add(.06,.05,.03,M2,.14,-.0);add(.05,.012,.03,M2,.02,.07,.03)}
  else if(n==='Launcher'){const G1=0x4b5640,cy=(r,q,l,c,x,y)=>{const g=dye(new T3.CylinderGeometry(r,q,l,16),c).clone();g.rotateZ(-Math.PI/2);b.add(g,x,y,0)};cy(.058,.058,.95,G1,.12,.06);cy(.075,.058,.1,D,-.38,.06);cy(.07,.07,.05,D,.58,.06);cy(.005,.05,.16,0x8c2f22,.72,.06);add(.045,.13,.035,D,.02,-.05,0,.2);add(.045,.11,.035,D,.24,-.04);add(.09,.06,.03,D,.12,.15);cy(.02,.02,.1,D,.12,.17)}
  else if(typeof MELGEO!=='undefined'&&MELGEO[n])return geoCache[k]=meleeGeo(n);else if(n==='Silenced'){add(.2,.045,.034,D,.06,.055);add(.17,.02,.03,M2,.06,.082);{const g=dye(new T3.CylinderGeometry(.019,.019,.17,12),0x101114).clone();g.rotateZ(Math.PI/2);b.add(g,.245,.058,0)}add(.045,.13,.03,D,-.02,-.03,0,.22);add(.05,.012,.012,M2,.04,.015)}
  else if(n==='Stun'){add(.16,.07,.04,0xd8b020,.03,.05);add(.045,.13,.034,D,-.02,-.03,0,.22);add(.03,.05,.045,D,.12,.05);for(const z of[-.012,.012])add(.02,.006,.006,0xc9ccd0,.145,.055,z)}
  else if(n==='Bat'){const c=dye(new T3.CylinderGeometry(.036,.017,.82,10),0xb98a55),t=dye(new T3.CylinderGeometry(.021,.021,.2,8),0x26242a),e=dye(new T3.CylinderGeometry(.03,.03,.02,8),0x8c6238);for(const[g,y]of[[c,.45],[t,.02],[e,-.09]]){const q=g.clone();q.rotateX(Math.PI/2);q.translate(0,0,y);b.add(q,0,0,0)}}
  else if(n==='Phone'){add(.075,.012,.15,0x0c0d10,-.005,.01,.03);add(.066,.004,.135,0x86b4e8,-.005,-.001,.03)}
  else if(n==='Bandage'){const c=dye(new T3.CylinderGeometry(.023,.023,.058,14),0xe9dfc8),t=dye(new T3.CylinderGeometry(.0235,.0235,.006,14),0xb8443a);b.add(c,0,.0,.025);b.add(t,0,.0,.025)}
  else if(n==='Bottle'){const c=dye(new T3.CylinderGeometry(.032,.032,.15,10),0x2f6b3c),t=dye(new T3.CylinderGeometry(.012,.026,.08,10),0x2f6b3c);for(const[g,y]of[[c,.03],[t,.145]]){const q=g.clone();q.rotateX(Math.PI/2);q.translate(0,0,y);b.add(q,0,0,0)}}
  else if(n==='Broom'){const c=dye(new T3.CylinderGeometry(.014,.014,1.35,8),0xa9814f).clone();c.rotateX(Math.PI/2);c.translate(0,0,-.35);b.add(c,0,0,0);add(.34,.06,.09,0x8c2f22,0,0,-1.05);add(.32,.05,.16,0xc9a45a,0,0,-1.16)}
  else{const g=dye(new T3.SphereGeometry(.052,10,8),0x3c4a2c);b.add(g,0,0,0);add(.03,.035,.03,0x8c8f94,0,.055);add(.012,.06,.02,0x8c8f94,.028,.035,0,.2)}
  return geoCache[k]=b.mesh(vcMat).geometry}
const hT=new T3.Vector3(),LONG={Shotgun_1:1,SMG:1,Rifle:1,Sniper:1,Launcher:1},BUILT={SMG:1,Revolver:1,Rifle:1,Sniper:1,Launcher:1},PROP={Phone:1,Bottle:1,Broom:1,Bandage:1},FREE={...PROP,Bat:1,Grenade:1};
// which clips swing a fist or a foot, and when it is furthest out
const SW_END={t:.9};
const PUNCH=['jab','cross','hook','hay'],KICKS=['kick1','kick2','kick3'];
function gunMesh(n){if(BUILT[n]||FREE[n]){const m=new T3.Mesh(extraGeo(n),vcMat);m.castShadow=true;if(PROP[n]){m.position.set(n==='Broom'?.02:-.015,n==='Phone'?-.035:-.01,n==='Phone'?.0:-.01);if(n==='Bottle')m.rotation.set(0,-.35,0);return m}if(BUILT[n]){m.rotation.y=Math.PI;m.position.set(n==='Launcher'?.02:-.02,n==='Launcher'?.05:.02,0)}else if(MEL[n]){m.rotation.set(0,-.8,0);m.position.set(.02,-.01,-.02)}else m.position.set(-.03,-.05,0);return m}
  const m=new T3.Mesh(geo(n,n==='Pistol_1'?.19:.21),gunMat);m.rotation.y=Math.PI;m.position.set(n==='Pistol_1'?-.02:-.06,.01,0);m.castShadow=true;return m}

// how far one full stride of each walk really goes, and what counts as a weapon in the hand
const STRIDE={walk:1.26,walkF:1.43,walkQ:1.58,walkS:1.08,walkX:1.69,stroll:1.26,drunk:1.26},HELD={};
// you can be on top of low things; everyone else walks round them
const shoveOut=(p,r=.34)=>pushOut(p,r,true,p===player?p.y:-9);
class Person{
  constructor(scene,kind,look,x,z){
    Object.assign(this,{kind,x,z,y:groundY(x,z),vy:0,h:R(6.28),sp:0,sp0:1.2,c:0,d:1,ph:Math.random(),hp:100,state:'walk',t:0,aim:0,aimP:0,hands:0,crouch:0,kx:0,kz:0,cool:R(1),cash:purse(),air:false,airW:0,airT:0,landT:9,landW:0,act:null,hitN:'hit1',hitT:9,run:0,loco:0,limp:0,bleed:0,drip:0,wounds:[],rag:null,up:1,lx:0,lz:0,idleT:R(2.5),P:new Float32Array(83),lean:0,tilt:0,ph0:null,sp1:0,lookY:null,lookR:0,lookP:0,lookQ:0,sitW:0,sit:0,phone:0,phoneW:0,rel:0,carry:0,sty:R(-.05,.07),GP:new Float32Array(83),swim:0,swimW:0,sneak:0,sneakW:0,loop:null,loopN:'talk',loopW:0,loopT:0,lift:0,liftW:0,gname:'upBack',gt:0,grate:1,onCar:false,fid:Math.random()*4|0,far:false});
    this.look=look[0];this.lk=look;this.fem=/^w\d/.test(look[0]);this.GW=kind==='player'?this.fem?'walkF':'walk':any(this.fem?['walkF','walkF','walkF','walkX']:['walk','walk','walk','walkQ','walkS']);this.GR=this.fem?'runF':'run';this.ID=this.fem?'idleF':'idleM';this.TK=any(this.fem?['talkF','talkF','talk2']:['talk','talk2','talk3']);this.bs=[0,0,0,0,0,0];this.br=R(6.3);this.shuf=0;this.gunW=0;this.slW=0;this.slide=0;this.guard=this.guardW=this.fist=0;this.seat=this.fem?'sitF':Math.random()<.5?'sit':'sit2';
    this.root=makePerson(...look);this.rig=this.root.rig;scene.add(this.root);this.scene=scene;
    this.guns={};this.hold(null)}
  get busy(){return !!this.rag||this.up<1||!!this.entering}
  hold(n){if(this.gun===n)return;this.gun=n;for(const k in this.guns)this.guns[k].visible=k===n;if(n&&!this.guns[n]){this.guns[n]=gunMesh(n);this.rig.grip.add(this.guns[n])}}
  move(dx,dz,dt,r=.34){this.x+=dx*dt;this.z+=dz*dt;return shoveOut(this,r)}
  turn(h,k,dt){this.h+=angd(this.h,h)*(1-Math.exp(-k*dt))}
  play(name,rate=1,from=0,upper=false){this.act={name,rate,t:from,upper,w:0}}
  // a knock: the top half gives way and springs back. x,z is the push in the world
  imp(x,z,k=1){const s=Math.sin(this.h),c=Math.cos(this.h),b=this.bs,l=Math.min(9,Math.hypot(x,z))*k/(Math.hypot(x,z)||1);b[1]+=(x*s+z*c)*l*.95;b[3]+=(x*c-z*s)*l*.95;b[5]+=R(-1,1)*l*.7}
  flinch(){this.hitN=Math.random()<.5?'hit1':'hit2';this.hitT=0}
  // go limp. vx,vy,vz is the push; keeps whatever speed the body already had
  drop(vx=0,vy=0,vz=0,secs=1.6,style){
    if(this.rag){this.rag.kickAll(vx*.7,vy*.7,vz*.7);this.downT=Math.max(this.downT,secs);return}
    if(this.entering)quitRide(this,true);
    this.rig.Head.scale.setScalar(1);const s=this===player?[this.wx||0,this.wz||0]:[Math.sin(this.h)*this.sp,Math.cos(this.h)*this.sp];
    if(this.pre)this.pre=false;else this.animate(0);this.rag=new Ragdoll(this,s[0]*.95+vx*.6,this.vy+vy*.6,s[1]*.95+vz*.6,style);for(const i of[1,2,3,6])this.rag.kick(i,vx*.34,vy*.15,vz*.34);
    this.downT=this===player?secs:secs+(this.kind==='civ'?R(2,4):R(1.4,2.6));this.kx=this.kz=this.vy=0;this.sp=0;this.act=null;this.air=false;this.up=1}
  // getting up is a real move: which one depends on whether they ended up on their back or their face
  standUp(clip,h){
    const r=this.rag,g=this.rig,X=r.x[0];r.pose();this.rolled=this.rdir=0;const back=r.gath?r.fc>0:v2.set(0,0,1).applyQuaternion(r.W[0]).y+v3.set(0,0,1).applyQuaternion(r.W[3]).y>0;
    if(this.wpins&&r.pins===this.wpins)r.pins=null;this.gname=clip||(this.crawl?'crawl':back?'upBack':'upFront');this.gt=0;this.grate=(this===player?1.5:R(.85,1.1))*(this.limp?.85:1);if(h===undefined)h=r.heading();
    const c=CLIPS[this.gname],f=clip==='roll'?Math.round(.3*(c.n-1)):0,k=j=>c.hip[f*3+j]/8000+g.rest[0][j],s=Math.sin(h),q=Math.cos(h);if(clip==='roll')this.gt=.3*c.t;
    // put the feet where the move will end, then let the hips slide there from where they really are
    this.x=X.x-(k(0)*q+k(2)*s);this.z=X.z-(k(2)*q-k(0)*s);this.y=X.y;this.y=floorAt(this);if(Math.max(Math.abs(X.x),Math.abs(X.z))>SHORE-1)this.sea=true;pushOut(this,.36,true,this.y+.05);offCars(this);
    const dx=X.x-this.x,dz=X.z-this.z;this.lyP=[dx*q-dz*s-g.rest[0][0],X.y-this.y-g.rest[0][1],dx*s+dz*q-g.rest[0][2]];
    q1.setFromAxisAngle(v1.set(0,1,0),-h);this.lying=g.b.map(b=>b.quaternion.clone());this.lying[0].premultiply(q1);
    // the further the body is from where the move begins, the longer it takes to get there
    {const F=this.GP;F.fill(0);sample(F,this.gname,this.gt,1);norm(F);let m=0;for(const i of[0,1,2,3,7,8,11,12,14,15,17,18])m=Math.max(m,this.lying[i].angleTo(q3.set(F[i*4],F[i*4+1],F[i*4+2],F[i*4+3])));this.gd=clip==='roll'?.14:.3+.42*Math.min(m,2)}
    this.gv=null;if(this!==player&&Math.max(Math.abs(X.x),Math.abs(X.z))>SHORE-1)this.sea=true;this.gb=.0;this.h=h;this.ph0=null;this.rag=null;this.up=0;this.crouch=0;this.sp=0;this.vy=0;this.wx=this.wz=0;this.airW=0;this.landT=9;this.act=null}
  animate(dt){
    const g=this.rig,P=this.P,B=g.b;
    if(this.rag){this.rag.step(dt);if(!this.rag.asleep||!this.rag.set){this.rag.pose();this.rag.set=this.rag.asleep}return}
    // people far from the camera, or behind it, don't need every frame
    if(this.far){this.fd=(this.fd||0)+dt;if((tick0+this.fid)%this.far)return;dt=this.fd;this.fd=0}
    // walking, jogging and sprinting share one stride so the feet never fight each other
    const s=Math.abs(this.sp);this.loco=damp(this.loco,cl(s/.9,0,1),10,dt);const strafing=this.aim>.4||this.foot||this.face,v=s;let w1,w2,w3;hipTurn(this,strafing,s,dt,squared(this));kickBack(this,dt);
    if(strafing){w1=1-cl((v-1.5)/2.4,0,1);w3=0;w2=1-w1}else{w1=1-cl((v-1.7)/1.1,0,1);w3=cl((v-4.2)/2.2,0,1);w2=1-w1-w3}
    const sk=1,len=w1*(STRIDE[this.GW]||1.26)*(1+cl(v-1.2,-.3,.6)*.3)+w2*(this.GR==='runS'?1.94:2.3)+w3*4.05;
    // turning on the spot takes little steps
    const turnV=this.up===1&&!(this.sitW>.2)&&!this.crouch&&!this.kneel?(strafing&&s<.25?this.stepT>0?1:0:cl((Math.abs(this.hvL||0)-1.1)/2.2,0,1))*(1-cl(s/.45,0,1)):0;this.shuf=damp(this.shuf,turnV,turnV?12:6,dt);
    this.ph=(this.ph+dt*(Math.max(v,.35)+this.shuf*1.3)/len*(this.loco>.02||this.shuf>.02?1:0)*(strafing?this.phS:1)+1)%1;this.idleT=(this.idleT+dt)%600;
    P.fill(0);const L=Math.max(this.loco*sk,this.shuf*.5);{this.gunW=damp(this.gunW,this.gun&&HELD[this.gun]||this.aim>.1||this.ready?1:0,6,dt);const k=(1-L)*this.gunW;if(k>.002)sample(P,'idle',this.idleT%2.5,k);sample(P,this.ID,this.idleT%CLIPS[this.ID].t,(1-L)*(1-this.gunW)+1e-4)}
    if(L>.001){if(w1>0){const g=this.gait||this.GW;sample(P,g,(g==='drunk'?(this.ph2=((this.ph2||0)+dt*Math.max(v,.35)/2.05)%1):this.ph)*CLIPS[g].t,L*w1)}if(w2>0)sample(P,this.GR,this.ph*CLIPS[this.GR].t,L*w2);if(w3>0)sample(P,'sprint',this.ph*CLIPS.sprint.t,L*w3)}
    norm(P);
    // looping moods: talking, dancing
    this.loopW=damp(this.loopW,this.loop?1:0,8,dt);if(this.loop&&this.loop!==this.loopN){if(this.loopW<.15){this.loopN=this.loop;this.loopT=R(CLIPS[this.loop].t)}else this.loopW=damp(this.loopW,0,14,dt)}if(this.loopW>.01){const c=CLIPS[this.loopN];this.loopT=(this.loopT+dt)%c.t;overlay(P,this.loopN,this.loopT,this.loopW*(1-L))}
    this.sitW=damp(this.sitW,this.sit,6,dt);if(this.sitW>.01){const c=CLIPS[this.seat];this.sitT=((this.sitT??R(c.t))+dt)%c.t;overlay(P,this.seat,this.sitT,this.sitW)}
    this.phoneW=damp(this.phoneW,this.phone,7,dt);if(this.phoneW>.01){const c=CLIPS.call;this.phT=((this.phT??R(c.t))+dt)%c.t;overlay(P,'call',this.phT,this.phoneW,L>.25||this.sitW>.3?RARM:null)}
    this.guardW=damp(this.guardW,this.guard,9,dt);if(this.guardW>.01){const c=CLIPS.guard;this.gdT=((this.gdT||0)+dt)%c.t;if(L<.98)overlay(P,'guard',this.gdT,this.guardW*(1-L));if(L>.02)overlay(P,'guard',this.gdT,this.guardW*L*.85*(1-w3),UPPER)}
    this.sneakW=damp(this.sneakW,this.sneak,9,dt);if(this.sneakW>.01){this.snk=((this.snk||0)+dt*s/1.8)%1;const k=this.sneakW;overlay(P,'crouch',this.idleT%CLIPS.crouch.t,k*(1-L));if(L>.01)overlay(P,'sneak',this.snk*CLIPS.sneak.t,L>.99?k:k*L)}
    this.swimW=damp(this.swimW,this.swim,7,dt);if(this.swimW>.01){this.swT=((this.swT||0)+dt*(.55+s*.28));const k=this.swimW;overlay(P,'tread',this.swT%CLIPS.tread.t,k);if(L>.01)overlay(P,'swim',this.swT%CLIPS.swim.t,k*L)}
    // hurt: hopping along holding a leg, doubled over, or dragging themselves off on hands and knees
    {const hc=this.crawl?'crawl':this.legHurt?this.legHurt&1?'hurtLegL':'hurtLegR':this.gutHurt?'hurtGut':null;if(hc)this.hcl=hc;this.hurtW=damp(this.hurtW||0,hc?1:0,this.up<1?30:6,dt);if(this.hurtW>.01&&this.hcl){const c=CLIPS[this.hcl],len=this.hcl==='crawl'?.52:this.hcl==='hurtGut'?1.23:.8;this.hph=((this.hph??Math.random())+dt*s/len)%1;overlay(P,this.hcl,this.hph*c.t,this.hurtW*(1-(this.crawl?0:this.aim)*.9))}}
    // jump: push off, hang, then absorb the landing
    if(this.air){this.airT+=dt;this.airW=damp(this.airW,1,22,dt)}else this.airW=damp(this.airW,0,16,dt);
    if(this.airW>.01){const t=.2+this.airT*1.25,k=cl((this.airT-.42)/.25,0,1);overlay(P,'jump',Math.min(t,.95),this.airW*(1-k*.6));if(k>0)overlay(P,'air',(this.airT*1.2)%2.5,this.airW*k*.6)}
    if(this.landT<.62){this.landT+=dt;overlay(P,'land',.1+this.landT*1.5,this.landW*cl(this.landT/.06,0,1)*cl((.62-this.landT)/.3,0,1))}
    if(this.act){const a=this.act,c=a.sw!==undefined?SW_END:CLIPS[a.name];if(a.stop>0)a.stop-=dt;else a.t=Math.max(0,a.t+dt*a.rate);a.w=Math.min(1,a.w+dt*14);if(a.back)a.fade-=dt*4.5;const out=a.back?cl(a.fade,0,1):cl((c.t-a.t)/(.16*a.rate),0,1);const sO=a.sw!==undefined?swOf(a.sw):null;overlay(P,sO?sO.body:a.name,sO?swT(sO,a.t):a.t,a.w*out,a.upper||(L>.35&&a.name!=='roll'&&a.name!=='fly'&&!a.root)?UPPER:null);if(a.back?a.fade<=0:a.t>=c.t)this.act=null}
    if(this.hitT<.5){this.hitT+=dt;overlay(P,this.hitN,this.hitT,cl(this.hitT/.05,0,1)*cl((.5-this.hitT)/.2,0,1)*.95,L>.3?UPPER:null)}
    for(let i=0;i<20;i++)B[i].quaternion.set(P[i*4],P[i*4+1],P[i*4+2],P[i*4+3]);
    // weight: lean into turns, tip forward when speeding up and back when stopping
    if(this.ph0===null)this.ph0=this.h;if(dt>0){const hv=cl(angd(this.ph0,this.h)/dt,-9,9);this.ph0=this.h;this.lean=damp(this.lean,cl(-hv*s*.016,-.24,.24),9,dt);this.hvL=hv;const ac=cl((s-this.sp1)/dt,-26,26);this.sp1=s;this.ac=damp(this.ac||0,ac,14,dt);{const b=this.bs,n=dt>.02?2:1,h=Math.min(dt,.06)/n;for(let i=0;i<n;i++){b[1]+=((cl(this.ac*.017,-.2,.19)-b[0])*150-b[1]*11)*h;b[0]+=b[1]*h;b[3]+=(-b[2]*130-b[3]*10)*h;b[2]+=b[3]*h;b[5]+=(-b[4]*140-b[5]*11)*h;b[4]+=b[5]*h}b[0]=cl(b[0],-.5,.55);b[2]=cl(b[2],-.45,.45);b[4]=cl(b[4],-.6,.6)}this.tilt=this.bs[0]}
    if(this.airW<.3&&this.swimW<.5&&!(this.act&&this.act.name==='roll')){B[0].quaternion.premultiply(qa.setFromEuler(ea.set(this.tilt*(strafing?0:1),0,this.lean*(strafing?.3:1))));B[2].quaternion.multiply(qa.setFromEuler(ea.set(this.sty-this.tilt*.4,0,-this.lean*.5)));
      // the knock runs up the back, the head goes last and the wrong way
      const b=this.bs;if(Math.abs(b[0])+Math.abs(b[2])+Math.abs(b[4])>.004){B[1].quaternion.multiply(qa.setFromEuler(ea.set(b[0]*.3,b[4]*.3,-b[2]*.45)));B[3].quaternion.multiply(qa.setFromEuler(ea.set(b[0]*.42,b[4]*.5,-b[2]*.4)));B[4].quaternion.multiply(qa.setFromEuler(ea.set(-b[0]*.4-b[1]*.018,-b[4]*.3,b[2]*.35)));for(const i of[6,10])B[i].quaternion.multiply(qa.setFromEuler(ea.set(0,0,cl(b[1]*.012,-.1,.1)*(i===6?1:-1))))}
      // everybody breathes, harder when they've been running or they're hurt
      {const w=this===player?Kit.st<35?1:0:this.state==='flee'||this.pain>0?1:0;this.bw=damp(this.bw||0,w,.8,dt);this.br+=dt*(1.5+this.bw*3.6);const k=Math.sin(this.br)*(.011+.034*this.bw);B[3].quaternion.multiply(qa.setFromEuler(ea.set(-k,0,0)));B[4].quaternion.multiply(qa.setFromEuler(ea.set(k*.8,0,0)));for(const i of[6,10])B[i].quaternion.multiply(qa.setFromEuler(ea.set(0,0,k*.9*(i===6?1:-1))))}}
    let hx=P[80],hy=P[81],hz=P[82];if(this.legR&&this.airW<.5&&this.up===1&&this.swimW<.3)hipBones(this);
    if(this.limp>0&&L>.05&&!(this.hurtW>.3)){const k=Math.sin(this.ph*Math.PI*2),q=this.limpS||1;hy-=Math.max(0,k*q)*.09*L;B[0].quaternion.multiply(qa.setFromEuler(ea.set(.1*L,0,q*-.09*L*(1+k*q))));B[this.limpS>0?14:17].quaternion.slerp(q3.identity(),.55*L)}
    if(this.kind!=='player'&&this.hp<45&&!this.gun&&this.hands<.1&&this.state!=='fight'&&!this.wnd){B[1].quaternion.multiply(qa.setFromEuler(ea.set(.22,0,0)));const k=.8;B[11].quaternion.slerp(qa.setFromEuler(ea.set(-.35,.5,1.05)),k);B[12].quaternion.slerp(qa.setFromEuler(ea.set(0,1.75,0)),k)} // clutching a wound
    const E=(i,x,y,z,w)=>B[i].quaternion.slerp(qa.setFromEuler(ea.set(x,y,z)),w),u=this.hands,w=this.aim;
    if(u>.01){const t=Math.sin(performance.now()/110+this.idleT)*.03;E(7,0,-.15,.85+t,u);E(8,0,-.25,.95,u);E(11,0,.15,-.85-t,u);E(12,0,.25,-.95,u);E(6,0,0,0,u);E(10,0,0,0,u)}
    // wrists behind the back, and down on the knees if they've been cuffed
    this.tiedW=damp(this.tiedW||0,this.tied?1:0,8,dt);if(this.tiedW>.01){const k=this.tiedW;E(6,0,.12,-.05,k);E(10,0,-.12,.05,k);E(5,.22,0,0,k*.6)}
    this.kneelW=damp(this.kneelW||0,this.kneel?1:0,6,dt);if(this.kneelW>.01){const k=this.kneelW;E(14,-.12,0,.06,k);E(17,-.12,0,-.06,k);E(15,1.72,0,0,k);E(18,1.72,0,0,k);E(16,.5,0,0,k);E(19,.5,0,0,k);hy=lerp(hy,-.42,k)}
    // long guns are carried across the body, not dangled
    this.carry=damp(this.carry,LONG[this.gun]&&w<.4&&!this.act&&!(this.airW>.5)?1:0,9,dt);const cy=this.carry*(1-w);if(cy>.02){E(11,.12,.5,1.12,cy);E(12,0,1.35,-.25,cy);E(13,0,-.1,0,cy);E(7,-.1,-.95,-.8,cy);E(8,0,-1.15,.1,cy);E(3,.05,-.18*cy,0,cy*.6)}
    // seated, on the phone, or curled up on the ground
    if(this.sitW>.01)hz-=.1*this.sitW;
    if(this.crouch>.01){const k=this.crouch,j=Math.sin(performance.now()/45+this.idleT*9)*.025;E(14,-2.05,0,.12,k);E(17,-1.75,0,-.12,k);E(15,2.35,0,0,k);E(18,2.3,0,0,k);E(16,-.35,0,0,k);E(19,-.5,0,0,k);E(1,.4,0,0,k);E(2,.35+j,0,0,k);E(5,.35,0,0,k);E(7,-1.5,-.9,.35,k);E(8,0,-2.1,.2,k);E(11,-1.5,.9,-.35,k);E(12,0,2.1,-.2,k);hy=lerp(hy,-.56,k)}
    // across a car bonnet on your backside, feet first
    this.slW=damp(this.slW,this.slide,16,dt);if(this.slW>.01){const k=this.slW;E(14,-1.5,.1,.1,k);E(17,-1.28,-.1,-.14,k);E(15,.28,0,0,k);E(18,.62,0,0,k);E(16,-.2,0,0,k);E(19,-.2,0,0,k);B[0].quaternion.multiply(qa.setFromEuler(ea.set(-.42*k,0,.06*k)));E(1,.1,0,0,k*.7);E(2,.16,0,0,k*.7);E(5,.3,0,0,k*.6);E(7,.75,.2,-.75,k);E(8,0,-.35,0,k);E(11,.35,.1,.35,k*.85);E(12,0,.7,0,k*.85)}
    // someone over the shoulder: lean under the weight, right arm clamped round their legs
    this.liftW=damp(this.liftW,this.lift,12,dt);if(this.liftW>.01){const k=this.liftW;B[1].quaternion.multiply(qa.setFromEuler(ea.set(.09*k,0,.05*k)));B[2].quaternion.multiply(qa.setFromEuler(ea.set(.08*k,0,.05*k)));B[4].quaternion.multiply(qa.setFromEuler(ea.set(-.12*k,0,-.12*k)))}
    // reloading: gun up to the chest, left hand to the pocket and back
        if(w>.01){const pit=-this.aimP;steady(this,w);E(6,0,0,0,w);E(10,0,0,0,w);
      if(LONG[this.gun]){E(11,pit*.4,.75,.55,w);E(12,0,1.35,-.35,w);E(13,0,-.4,0,w);E(7,pit*.4,-1.5,-.22,w);E(8,0,-.42,.05,w)}else{E(11,pit*.4,1.42,.02,w);E(12,0,.22,0,w);E(13,0,-.05,0,w);E(7,pit*.4,-1.12,-.02,w);E(8,0,-.95,0,w)}
      }
    // eyes follow whatever matters
    {let t=0,q=0;if(this.lookY!==null&&w<.3&&!this.crouch){t=angd(this.h,this.lookY);t=Math.abs(t)>1.9?0:cl(t,-1.05,1.05);q=cl(this.lookP,-.5,.5)}this.lookR=damp(this.lookR,t,6,dt);this.lookQ=damp(this.lookQ,q,6,dt);if(Math.abs(this.lookR)+Math.abs(this.lookQ)>.01){B[4].quaternion.multiply(qa.setFromEuler(ea.set(-this.lookQ*.35,this.lookR*.4,0,'YXZ')));B[5].quaternion.multiply(qa.setFromEuler(ea.set(-this.lookQ*.55,this.lookR*.55,0,'YXZ')));B[3].quaternion.multiply(qa.setFromEuler(ea.set(0,this.lookR*.12,0)))}}
    if(this.up<1){const c=CLIPS[this.gname],G=this.GP,rl=this.gname==='roll';this.gb=Math.min(1,this.gb+dt/(this.gd||.5));if(this.gb>.35)this.gt+=dt*this.grate*(rl?1:(this===player&&(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)?1.25:1)*cl((this.gb-.35)/.4,.15,1));this.up=Math.min(1,this.gt/(c.t*(rl?.92:1)));if(this.gname==='crawl'){this.hph=0;this.hurtW=1}
      G.fill(0);sample(G,this.gname,this.gname==='crawl'?0:this.gt,1);norm(G);const k=this.gb*this.gb*(3-2*this.gb),o=cl((this.up-.72)/.28,0,1),e=o*o*(3-2*o),L=this.lyP;
      for(let i=0;i<20;i++){qb.copy(this.lying[i]).slerp(q3.set(G[i*4],G[i*4+1],G[i*4+2],G[i*4+3]),k);B[i].quaternion.copy(qb.slerp(B[i].quaternion,e))}
      hx=lerp(lerp(L[0],G[80],k),hx,e);hy=lerp(lerp(L[1],G[81],k),hy,e);hz=lerp(lerp(L[2],G[82],k),hz,e)}
    g.Hips.position.set(g.rest[0][0]+hx,g.rest[0][1]+hy,g.rest[0][2]+hz);if(this.up<1){liftOff(this);
      // sitting up off your back: both palms on the ground by your hips, taking the weight until you're over your feet
      if(this.gname==='upBack'){const u=x=>{x=cl(x,0,1);return x*x*(3-2*x)},w=u(this.gb/.35)*(1-u((this.gt-.75)/.6));if(w>.01){const c=Math.cos(this.h),s=Math.sin(this.h);for(const e of[1,-1]){const x=g.Hips.position.x+e*.3,z=g.Hips.position.z-.2+e*this.sty*.3;hT.set(x,groundY(this.x+x*c+z*s,this.z+z*c-x*s)-this.y+.075,z);reach(this,e,hT,w*.92,e*.5,.1,-1)}}}}if(this.act&&this.act.name==='fly')aimLeg(this,this.act);
    if(!(this.airW>.6)&&this.sitW<.3&&this.swimW<.3&&!(this.crawl&&this.hurtW>.3)&&!(this.kneelW>.3)&&!this.pedal)plantFeet(this);if(this.wnd&&!this.crawl&&this.up===1&&w<.3&&!this.entering&&!this.gun)this.clutch(dt);
    // hands on whatever they're holding
    {const L=LONG[this.gun],big=FREE[this.gun],sc=g.rest[3][1]/1.323,lo=hy+(g.rest[0][1]-.897);if(w>.02&&this.gun&&!big){const cp=Math.cos(this.aimP),sp=Math.sin(this.aimP),kb=this.rc?this.rc[0]*.55:0,ku=this.rc?this.rc[2]*.16:0,br=Math.sin(this.idleT*1.7)*.004,bx=Math.sin(this.ph*6.283)*.008*this.loco;
        if(L){hT.set(-.13+bx,1.36*sc+lo*.9+sp*.12+br+ku*.4,.2+cp*.05-kb);reach(this,-1,hT,w,-.75,-.7,-.2);const f=this.gun==='SMG'?.24:.36;hT.x+=.05;hT.y+=sp*f+.02;hT.z+=cp*f;reach(this,1,hT,w,.5,-.9,0)}
        else{hT.set(-.035+bx,1.43*sc+lo*.9+sp*.5+br+ku,.06+cp*.5-kb);reach(this,-1,hT,w,-.6,-.8,-.1);hT.x+=.085;hT.y-=.035;hT.z-=.02;reach(this,1,hT,w,.6,-.8,-.1)}}
      if(this.rel>0&&this.gun&&!big&&!(this.fpv>.4))reloadArms(this,sc,lo);else this.rlW=0;
      if(cy>.02&&!(this.rel>0)){hT.set(-.23,1.04*sc+lo,.2);reach(this,-1,hT,cy,-.7,-.4,-.7);const f=this.gun==='SMG'?.22:.36;hT.x+=.6*f+.02;hT.y+=-.48*f+.02;hT.z+=.64*f;reach(this,1,hT,cy,.7,-.4,-.4)}
      // a punch goes where the other body really is
      const A=this.act,T=this.tgt,K=A&&PUNCH.includes(A.name)&&STRIKE[A.name];if(K&&T&&!T.removed){const w2=cl((A.t-K.pk+.17)/.15,0,1)*(A.back?cl(A.fade-.3,0,1):cl((K.pk+.12-A.t)/.1,0,1))*K.aim;if(w2>.01){const rt=K.b===13,q=T.rag?T.rag.x[1]:rv[8].setFromMatrixPosition(T.rig[A.hi?'Head':'Chest'].matrixWorld),dx=q.x-this.x,dz=q.z-this.z,ch=Math.cos(this.h),sh=Math.sin(this.h);hT.set(dx*ch-dz*sh,q.y-this.y+(T.rag?0:.05),dx*sh+dz*ch);const l=hT.z;if(l>.15&&Math.abs(hT.x)<.9&&Math.hypot(hT.x,l)<1.35){hT.y=cl(hT.y,.45,1.75);reach(this,rt?-1:1,hT,w2,rt?-.5:.5,-.6,-.4)}}}
      if(this.tiedW>.05){const k=this.tiedW,y=1.0*sc+lo;hT.set(.055,y,-.2);reach(this,1,hT,k,.95,-.1,-.45);hT.set(-.055,y+.03,-.215);reach(this,-1,hT,k,-.95,-.1,-.45)}
      if(this.liftW>.05){hT.set(-.22,1.12*sc+lo*.9,.36);reach(this,-1,hT,this.liftW,-.9,-.5,.2)}
    if(MEL[this.gun]||this.batW>.01)batHands(this,dt);if(this.drawT>0||this.wrap>.01||this.fpv>.01||this.chk>.01||this.gun==='Phone'&&this===player)busyHands(this,dt);
    // hands close into fists to fight, and round whatever they hold
      const A2=this.act,fs=this.guardW>.3||(A2&&PUNCH.includes(A2.name))||this.onBody?1:0;this.fist=damp(this.fist,fs,fs?22:7,dt);const rh=Math.max(this.fist,this.gun?this.gun==='Phone'?.45:.85:0),lh=Math.max(this.fist,this.grab2?.85:0,w>.3&&this.gun||cy>.3?.75:0);if(rh!==this.rh0||lh!==this.lh0){g.HandR.scale.setScalar(1+.04*(this.rh0=rh));g.HandL.scale.setScalar(1+.04*(this.lh0=lh))}}
    this.root.position.set(this.x,this.y,this.z);this.root.rotation.set(0,this.h,0);if(this.pedal)Bikes.pose(this,dt);
    if(this.gun){const q=g.grip.quaternion;if(this.carry>.3&&w<=.3){g.HandR.getWorldQuaternion(qa).invert();qb.setFromEuler(ea.set(0,this.h+Math.PI/2+.75,.5+this.rel*.0,'YXZ'));q.slerp(qa.multiply(qb),Math.min(1,this.carry*1.3))}else if(this.gun==='Broom'){this.root.updateMatrixWorld(true);v1.setFromMatrixPosition(g.HandL.matrixWorld);v2.setFromMatrixPosition(g.HandR.matrixWorld);v1.sub(v2).normalize();g.HandR.getWorldQuaternion(qa).invert();qb.setFromUnitVectors(v3.set(0,0,-1),v1);q.copy(qa.multiply(qb))}else if(MEL[this.gun]){if(this.fpv>.4&&!this.act){const s=Math.sin(this.h),c=Math.cos(this.h);(this.batV=this.batV||new T3.Vector3()).set(-c*.1+s*.85,.62,s*.1+c*.85).normalize();this.batW=1}batAim(this,q)}else if(FREE[this.gun])q.identity();else if(this.rlW>.05){const k=this.rlW;g.HandR.updateWorldMatrix(true,false);g.HandR.getWorldQuaternion(qa).invert();qb.setFromEuler(ea.set(this.rlT*k,this.h+Math.PI/2+.35*k,-.35*k,'YXZ'));q.copy(qa.multiply(qb))}else if(this.fpv>.4&&this.fpR>.02){const E0=this.fpE,k=this.fpR;g.HandR.updateWorldMatrix(true,false);g.HandR.getWorldQuaternion(qa).invert();qb.setFromEuler(ea.set(E0[0]*k,this.h+Math.PI/2+E0[1]*k,-this.aimP-E0[2]*k,'YXZ'));q.copy(qa.multiply(qb))}else if(w>.3){g.HandR.getWorldQuaternion(qa).invert();qb.setFromEuler(ea.set(0,this.h+Math.PI/2,-this.aimP-(this.rc?this.rc[2]:0),'YXZ'));q.slerp(qa.multiply(qb),Math.min(1,w*1.4))}else q.identity()}
  }
  // the good hand goes to where it hurts
  clutch(dt){const n=this.wnd,b=n.bone,B=this.rig.b,arm=b>5&&b<14;if(b>13||b===5||b===4)return;this.clW=damp(this.clW||0,1,6,dt);const k=this.clW,E=(i,x,y,z,w)=>B[i].quaternion.slerp(qa.setFromEuler(ea.set(x,y,z)),w);
    if(arm){const L=b<10;if(L){E(7,.25,-.5,-1.0,k*.9);E(8,0,-1.25,0,k*.9)}else{E(11,.25,.5,1.0,k*.9);E(12,0,1.25,0,k*.9)}E(2,.16,L?.12:-.12,0,k*.4)}
    this.root.position.set(this.x,this.y,this.z);this.root.rotation.set(0,this.h,0);this.root.updateMatrixWorld(true);const q=B[b].localToWorld(v5.copy(n.at)),c=Math.cos(this.h),s=Math.sin(this.h),x=q.x-this.x,z=q.z-this.z;hT.set(x*c-z*s,q.y-this.y,x*s+z*c);if(arm){const L=b<10;reach(this,L?-1:1,hT,k,L?-.5:.5,-.7,.2)}else{hT.z=Math.max(hT.z,.13);reach(this,hT.x>0?-1:1,hT,k,hT.x>0?-.7:.7,-.6,.1);if(n.part==='chest'){hT.y-=.07;reach(this,hT.x>0?1:-1,hT,k*.8,hT.x>0?.7:-.7,-.6,.1)}}}
  heal(){this.wnd=null;unstain(this);this.legHurt=this.armHurt=this.gutHurt=this.crawl=this.pain=0;for(const w of this.wounds)w.removeFromParent();this.wounds.length=0;this.bleed=0;this.limp=0}
  // over it, but the marks are still there until somebody sees to them
  mend(){this.wnd=null;this.legHurt=this.armHurt=this.gutHurt=this.crawl=this.pain=0;this.wounds.length=0;this.bleed=0;this.limp=0}
  gone(){this.scene.remove(this.root);this.rig.mesh.skeleton.dispose();if(this.rig.mesh.material.dyed)this.rig.mesh.material.dispose();this.removed=true}
}

// ---------------------------------------------------------------- cars
const burnt=carHook(new T3.MeshLambertMaterial({color:0x2a2727,side:T3.DoubleSide}),['','float a=fbm(vOP.zy*3.+vOP.x*4.),b=fbm(vOP.zy*17.+vOP.x*11.);diffuseColor.rgb=mix(mix(vec3(.022,.021,.02),vec3(.085,.08,.076),smoothstep(.4,.75,a)),vec3(.085,.042,.024),smoothstep(.42,.7,b)*smoothstep(.65,.35,a)*.8)*(.6+.8*b);'],{},'carburnt');
const hullOf=D=>{const r=D.W-.02,e=D.L-r-.06,n=D.L>2.6?2:1,H=[];for(let i=-n;i<=n;i++)H.push([e*i/n,0,r]);for(const k of[-1,1])for(const w of[-1,1])H.push([(D.L-.17)*k,(D.W-.17)*w,.16]);return H},keepMat=[];
const barGeo=new T3.BoxGeometry(1.12,.05,.26),barMat=new T3.MeshPhongMaterial({color:0x121316,shininess:60}),lensGeo=new T3.BoxGeometry(.46,.085,.22),lens2=new T3.BoxGeometry(.22,.09,.12),taxiBox=new T3.BoxGeometry(.62,.16,.2),taxiMats=[0,1,2,3,4,5].map(i=>i>3?new T3.MeshBasicMaterial({map:taxiTex}):new T3.MeshLambertMaterial({color:0xd9a800}));
// normals for bent bodywork: points that share a place and faced the same way stay smooth
const seams={};function smoothNormals(g,k){const A=g.attributes.position.array,I=g.index.array,n=A.length/3;let S=seams[k];if(!S){const b=fineMesh(k),p=b.attributes.position.array,q=b.attributes.normal.array,m=new Map();S=seams[k]=new Int32Array(n);for(let i=0;i<n;i++){const key=[p[i*3],p[i*3+1],p[i*3+2]].map(v=>Math.round(v*500)).join()+'|'+[q[i*3],q[i*3+1],q[i*3+2]].map(v=>Math.round(v/64)).join();let r=m.get(key);if(r===undefined)m.set(key,r=i);S[i]=r}}
  const N=new Float32Array(n*3);for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=A[b]-A[a],uy=A[b+1]-A[a+1],uz=A[b+2]-A[a+2],vx=A[c]-A[a],vy=A[c+1]-A[a+1],vz=A[c+2]-A[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const i of[a,b,c]){const s=S[i/3]*3;N[s]+=x;N[s+1]+=y;N[s+2]+=z}}
  const O=g.attributes.normal.array;for(let i=0;i<n;i++){const s=S[i]*3,l=Math.hypot(N[s],N[s+1],N[s+2])||1;for(let j=0;j<3;j++)O[i*3+j]=N[s+j]/l*127}g.attributes.normal.needsUpdate=true}
const rimGeo=new T3.TorusGeometry(.14,.015,8,28),rimMat=new T3.MeshPhongMaterial({color:0x141416,specular:0x222222,shininess:20});
class Car{
  constructor(scene,type,x,z,h,paintTo){
    if(type==='police'&&Math.random()<.4)type='policesuv';const D=RIDES[type],cop=POLICE(type);Object.assign(this,{type:cop?'police':type,D,L:D.L,W:D.W,top:D.top,hood:D.hood,x,z,y:0,h,vx:0,vz:0,vy:0,steer:0,hp:100,ai:null,spin:0,roll:0,pitch:0,skid:0,fire:0,scene,driver:null,av:0,brake:false,air:false,airT:0,slope:0,sink:0,crush:0,hull:hullOf(D),cid:carN++});
    const [max,acc,turn]=D.h;this.max=max;this.acc=acc;this.tr=turn;
    this.paint=paintTo??D.paint??(type==='ambulance'?0xffffff:any(type==='sport'?SPORTY:PAINTS));const g=carMesh(D.m),mt=this.mt=carMats(D,this.paint);
    this.root=new T3.Group();this.tilt=new T3.Group();this.root.add(this.tilt);this.body=new T3.Mesh(g,mt.body);this.body.castShadow=true;this.body.receiveShadow=true;this.glass=new T3.Mesh(g,mt.glass);this.glass.renderOrder=3;this.tilt.add(this.body,this.glass);
    if(D.in){const q=D.in;this.inner=new T3.Mesh(carMesh('_inner'),innerMat(D.clip??-9,D.cut));this.inner.scale.set(q[0],q[1],q[2]);this.inner.position.set(q[3],q[4],q[5]);this.tilt.add(this.inner)}
    if((D.fam||D.m)==='sport'){const m=this.rim=new T3.Mesh(rimGeo,rimMat);m.position.set(D.seat[0],D.seat[1]+.5,D.seat[2]+.62);m.rotation.set(-.3,0,0);this.tilt.add(m)}
    const wh=CARS[D.m].w;this.wheels=[0,1,2,3].map(i=>{const w=wh[i>>1],side=i&1?-1:1,m=new T3.Mesh(wheelGeo(w[3],Math.min(.27,w[4]*.8),D.rr||.24,(D.fam||D.m)==='sport'?'S':D.rim),wheelMat2),p=new T3.Group();p.position.set((w[0]-((D.fam||D.m)==='sport'?0:.015))*side,w[1],w[2]);if(side<0)m.rotation.y=Math.PI;const sp=new T3.Group();sp.add(m);p.add(sp);this.root.add(p);return{p,m:sp,mesh:m,f:i<2,r:w[3]}});
    if(cop)this.addLights([[-.33,0xff1a14],[.33,0x1a48ff]],D.top+.055,-.2,true);else if(type==='ambulance')this.addLights([[-.5,0xff1a14],[.5,0xff1a14]],D.top+.0,.3,false);
    if(type==='taxi'){const m=new T3.Mesh(taxiBox,taxiMats);m.position.set(0,D.top+.07,-.25);this.tilt.add(m)}
    this.lampZ=D.L;this.beam=new T3.Mesh(flatQuad,beamMat);this.beam.scale.set(6.5,1,11);this.beam.position.set(0,.05,D.L+4.6);this.beam.renderOrder=2;this.beam.visible=false;this.root.add(this.beam);
    if(D.two)Moto.dress(this);if(D.wing)wingOn(this);this.lift=0;scene.add(this.root);this.place()}
  addLights(ls,y,z,bar){if(bar){const b=new T3.Mesh(barGeo,barMat);b.position.set(0,y-.03,z);this.tilt.add(b)}this.lights=ls.map(([x,c])=>{const m=new T3.Mesh(bar?lensGeo:lens2,new T3.MeshBasicMaterial({color:c}));m.material.color.multiplyScalar(2.6);m.position.set(x,y+.03,z);this.tilt.add(m);return m})}
  // who is sitting in it, seen through the glass. Only worked out close to the camera
  crew(near){const u=this.mt.u.uSt.value;if(this.near!==near){this.near=near;u.w=near?0:1;this.glass.visible=near;if(this.inner)this.inner.visible=near}const on=near&&!this.dead,k=this.ai?.crew?(this.ai.kind==='swat'?'swat':this.ai.kind==='hunter'?'hunter':COPS[0][0]):null,S=this.D.seat;
    this.fill(0,!on?null:this===G.car?(Cab.pass&&Cab.cabbie?Cab.cabbie:G.fpCar?'arms':'me'):this.driver||k||this.corpse||null,this!==G.car&&!this.driver&&!k&&this.corpse?2:0,S[0],S[1],S[2]);if(this.D.bus){const R0=this.riders||(this.riders=[0,1,2,3,4].map(()=>Math.random()<.75?civLook():null));R0.forEach((w,i)=>this.fill(2+i,on&&w||null,1,[.7,-.7,.7,-.7,.7][i],(this.D.bus>1&&i>2?2.98:.94),[-.9,.05,-2.75,-1.8,1.85][i]))}const R1=this===G.car&&typeof Crew!=='undefined'?Crew.ride:null;if(S[0])this.fill(1,on?Cab.pass&&this===G.car?(G.fpCar?null:'me'):R1&&R1[0]?R1[0].lk:this.fare||(this.ai?.crew>1?k:null):null,1,-S[0],S[1]-.02,S[2]-.05);if(!this.D.bus&&S[0]&&(R1||this.bk)){this.bk=!!(R1&&R1.length>1);for(const i of[1,2])this.fill(1+i,on&&R1&&R1[i]?R1[i].lk:null,1,(i>1?-1:1)*S[0],S[1]-.02,S[2]-.92)}}
  fill(i,n,mode,x,y,z){this.who=this.who||[];this.sits=this.sits||[];const w=this.who[i];if(w?w.n===n&&w.mode===mode:!n)return;this.who[i]=n?{n,mode}:null;let q=this.sits[i];if(q)q.visible=false;if(!n)return;
    const[g,m]=n==='me'?mySitter():n==='arms'?wheelArms(this.D):Array.isArray(n)?[sitter(n[0],mode)[0],n.m||(n[1]?n.m=tintMat(n[0],n[1]):sitter(n[0])[1])]:sitter(n,mode);if(!q){q=this.sits[i]=new T3.Mesh(g,m);this.tilt.add(q)}q.geometry=g;q.material=m;q.position.set(x,y,z);q.visible=true}
  get fwd(){return Math.hypot(this.vx,this.vz)*Math.sign(this.vx*Math.sin(this.h)+this.vz*Math.cos(this.h)||1)}
  get speed(){return Math.hypot(this.vx,this.vz)}
  circles(){const s=Math.sin(this.h),c=Math.cos(this.h);return[this.L*.58,0,-this.L*.58].map(k=>({x:this.x+s*k,z:this.z+c*k,k}))}
  // arcade handling: grip pulls sideways speed away, handbrake lets it slide
  drive(dt,thr,st,hb,onHit,boost=0,tuned=0){
    const s=Math.sin(this.h),c=Math.cos(this.h);let vf=this.vx*s+this.vz*c,vl=-this.vx*c+this.vz*s;
    const sand=this.x>1500?Bush.on&&Bush.rough(this.x,this.z):!(this.z<-HALF-13)&&!inSlab(this.x,this.z)&&!(this.z>RZ0&&this.z<RZ1)&&Math.max(Math.abs(this.x),Math.abs(this.z))>HALF+ROAD+6,max=this.max*(sand?.55:1)*(1+boost*.55+tuned*.12),mine=this===G.car,wet=ENV.uWet.value;
    if(this.hp<=0||this.sink)thr=0;
    if(this.air){thr=st=0;hb=false}
    if(mine&&!this.air&&!this.sink){vf=this.tyres(dt,thr,st,hb,boost,tuned,max,sand,wet)}else{this.wa=undefined;if(thr>0)vf+=(vf<0?26:this.acc*(this.ai?.mode==='race'?.82:1)*(1+boost*(.6+1.1*cl(vf/14,0,1))+tuned*.22)*(1-cl(vf/max,0,1)))*thr*dt;else if(thr<0)vf+=(vf>0?28:this.acc*.7*(1-cl(-vf/10,0,1)))*thr*dt;
    vf*=Math.exp(-dt*(this.air?.02:this.sink?2.4:thr===0?.45:.08)*(sand&&!this.air?2.5:1));if(thr===0&&Math.abs(vf)<.25)vf=0;if(hb)vf*=Math.exp(-dt*.9);
    { // your tyres let go gradually, so a slide can be held on the throttle
      const sl=Math.abs(vl),grip=(this.air?0:hb?1.35:mine?lerp(8,3.1,cl((sl-2)/7,0,1)):7.5)*(1-.32*wet)*(sand?.7:1),lost=vl*(1-Math.exp(-dt*grip));vl-=lost;if(mine&&thr>0&&!hb)vf+=Math.abs(lost)*.45*Math.sign(vf||1)}this.skid=Math.abs(vl);
    this.steer=damp(this.steer,st,9,dt);
    this.h+=this.steer*this.tr*cl(vf/6,-1,1)*(1/(1+Math.abs(vf)/36))*(hb?1.5:mine&&this.skid>3?1.18:1)*dt;
    this.vx=vf*s-vl*c;this.vz=vf*c+vl*s;
    this.pitch=damp(this.pitch,-cl(thr<0&&vf>1?-1.6:thr,-1.6,1)*.035,6,dt);this.roll=damp(this.roll,cl(this.steer*vf*.0052+vl*.009,-.15,.15),6,dt);
    this.brake=(thr<0&&vf>.5)||hb&&this.driver!==0;this.h+=this.av*dt;this.av*=Math.exp(-dt*(hb?2.2:4.5))}this.x+=this.vx*dt;this.z+=this.vz*dt;
    let worst=0,hx=0,hz=0,wn=null;const s2=Math.sin(this.h),c2=Math.cos(this.h);
    for(const[k,w,rr]of this.hull){const q={x:this.x+s2*k-c2*w,z:this.z+c2*k+s2*w,sea:this.mine},ox=q.x,oz=q.z,n=pushOut(q,rr,true,this.y);if(!n)continue;this.x+=q.x-ox;this.z+=q.z-oz;
      const rx=q.x-n.x*rr-this.x,rz=q.z-n.z*rr-this.z,vx=this.vx+rz*this.av,vz=this.vz-rx*this.av,into=vx*n.x+vz*n.z,along=Math.abs(vx*n.z-vz*n.x);{const X=rx*c2-rz*s2;if(along>4&&Math.abs(X)>this.W*.7&&Math.abs(n.x*c2-n.z*s2)>.6)this.scrape(X,rx*s2+rz*c2,dt,along)}if(into>=0)continue;
      const t=rz*n.x-rx*n.z,J=-into*(1.06+.2*Math.exp(into/7))/(1+t*t*INV);this.vx+=n.x*J;this.vz+=n.z*J;this.av=cl(this.av+t*J*INV,-5,5);
      const tx=-n.z,tz=n.x,sl=this.vx*tx+this.vz*tz,f=cl(-sl,-J*.18,J*.18);this.vx+=tx*f;this.vz+=tz*f;if(-into>worst){worst=-into;hx=rx;hz=rz;wn=n}}
    if(worst>2.6)this.dent(hx,hz,worst,wn.x,wn.z);if(worst>5&&onHit)onHit(worst);
    this.place(dt,vf)}
  // position only: get every corner back out of the walls; returns how far it had to move
  unwall(){const ox=this.x,oz=this.z;for(let n=0;n<2;n++){const s=Math.sin(this.h),c=Math.cos(this.h);let moved=false;for(const[k,w,rr]of this.hull){const q={x:this.x+s*k-c*w,z:this.z+c*k+s*w,sea:this.mine},x=q.x,z=q.z;if(pushOut(q,rr,true,this.y)){this.x+=q.x-x;this.z+=q.z-z;moved=true}}if(!moved)break}return Math.hypot(this.x-ox,this.z-oz)}
  place(dt=0,vf=0){
    {const on=(!!(this.driver||this===G.car&&!(this.hot>0)||this.ai)||this.alarm>0&&performance.now()%560<280)&&!this.dead,u=this.mt.u.uSt.value;this.beam.visible=on&&!this.dim;u.x=on?1:0;u.y=on&&this.brake?1:0;if(tick0%8===this.cid%8||!dt)this.crew(this===G.car||G.mode!=='title'&&dist(this,cam.position)<46)}
    if(this.cut)this.stepDoors(dt);this.vert(dt,Math.abs(vf));
    this.root.position.set(this.x,this.y+this.lift-this.squat,this.z);this.root.rotation.set(-this.slope,this.h,0,'YXZ');this.tilt.rotation.set(this.pitch,0,this.roll*(Math.abs(this.roll)<.2?.58:1));
    this.spin+=vf*dt/this.wheels[0].r;for(const w of this.wheels){w.m.rotation.x=this.spin;if(w.f){const a=this.wa??this.steer*.52/(1+Math.abs(vf)*.075);w.p.rotation.y=a;w.x0??(w.x0=w.p.position.x);w.p.position.x=w.x0-Math.sign(w.x0)*Math.min(.075,Math.abs(a)*.17)}w.p.rotation.z=w.cam||0;w.p.position.y=w.r+this.squat*.8}if(this.whl&&this.near)this.whl.quaternion.setFromAxisAngle(whlDone.ax,cl(-this.steer*.7,-.5,.5))}
  // height: wheels follow the ground and ramps, and leave them if the car is going fast enough
  vert(dt,v){const s=Math.sin(this.h),c=Math.cos(this.h),H=o=>{const x=this.x+s*o,z=this.z+c*o,g=groundY(x,z),r=rampAt(x,z);return r>g&&r<this.y+1.1?r:g},f=H(1.35),r=H(-1.35),t=(f+r)/2,k=Math.abs(f-r)>.3,wet=t<WATER-.75;this.squat=this.squat||0;
    if(!dt){this.y=t;this.slope=Math.atan2(f-r,2.7);return}
    if(this.air){this.airT+=dt;this.vy-=15*dt;this.y+=this.vy*dt;this.slope=damp(this.slope,cl(Math.atan2(this.vy,Math.max(v,7))*.75,-.55,.5),1.7,dt);
      if(this.y<=(wet?WATER-.15:t)){const hit=-this.vy;if(!wet)this.y=t;this.air=false;this.sq=cl(hit*.45,0,4.5);this.vy=0;if(this.onLand)this.onLand(hit)}}
    else{const old=this.y,fly=this.y+this.vy*dt-7.5*dt*dt;if(this.vy>1.4&&v>6&&fly>t+.05){this.air=true;this.airT=0;this.ax=this.x;this.az=this.z;this.y=fly;this.vy-=15*dt}
      else if(wet){this.y=damp(this.y,t,.6,dt);this.vy=0;this.slope=damp(this.slope,-.32*cl((this.y-t)/1.5,0,1),1.2,dt)}else{this.y=k?damp(this.y,t,60,dt):damp(this.y,t,16,dt);this.vy=k?damp(this.vy,(this.y-old)/dt,30,dt):0;this.slope=damp(this.slope,Math.atan2(f-r,2.7),k?26:14,dt)}}
    // springs
    this.sq=(this.sq||0)-this.squat*160*dt;this.sq*=Math.exp(-dt*9);this.squat=cl(this.squat+this.sq*dt,-.12,.2);
    // water
    const dp=WATER-groundY(this.x,this.z);if(dp>.95&&this.y<WATER-.5&&!this.air){this.sink+=dt;if(this.sink>.9)this.hp=Math.min(this.hp,1)}}
  // push the bodywork in around a spot (given relative to the car, in world directions)
  dent(wx,wz,v){const k=cl((v-5)/20,0,1);if(k<=0||this.dead)return;const s=Math.sin(this.h),c=Math.cos(this.h),X=wx*c-wz*s,Z=wx*s+wz*c,b=this.body;if(!this.own){const g=carMesh(this.D.m);this.own=g.clone();this.base=g.attributes.position.array;if(!this.cut)b.geometry=this.glass.geometry=this.own}
    const p=this.own.attributes.position,A=p.array,B0=this.base,R0=1.15+k*.95,l=Math.hypot(X,Z)||1,nx=-X/l,nz=-Z/l;for(let i=0;i<A.length;i+=3){const d=Math.hypot(A[i]-X,(A[i+1]-.75)*.55,A[i+2]-Z);if(d>R0)continue;const f=(1-d/R0),h=Math.sin(B0[i]*91+B0[i+1]*47+B0[i+2]*63)*.5+.5,m=f*(.12+k)*(.5+.42*h);let x=A[i]+nx*m,y=A[i+1]-m*.16+m*.75*(h-.45),z=A[i+2]+nz*m;const ex=x-B0[i],ey=y-B0[i+1],ez=z-B0[i+2],e=Math.hypot(ex,ey,ez),q=e>.62?.62/e:1;A[i]=B0[i]+ex*q;A[i+1]=B0[i+1]+ey*q;A[i+2]=B0[i+2]+ez*q}
    p.needsUpdate=true;smoothNormals(this.own,this.D.m);if(this.cut){if(this.cutOwn){follow(this.cut,this.own);for(const h of this.doors)follow(h.b.geometry,this.own)}else{this.cut=null;this.split()}}this.crush+=k;if(k>.25&&Z>this.L*.7)this.dim=true}
  fix(){this.smashed=0;Glass.clean(this);if(this.cut)this.join();if(this.own){this.own.dispose();this.own=null;this.body.geometry=this.glass.geometry=carMesh(this.D.m)}this.crush=0;this.dim=false}
  respray(c){if(this.D.liv>0)return;this.paint=c;this.mt.u.uPaint.value.set(c)}
  gone(){this.scene.remove(this.root);this.removed=true;if(this.cut&&this.cutOwn){this.cut.dispose();for(const h of this.doors)h.b.geometry.dispose()}if(this.own)this.own.dispose();if(!keepMat.length)keepMat.push(this.mt);else{this.mt.body.dispose();this.mt.glass.dispose()}}
}
// box against box, with the hit applied where they touch, so a clip on the corner spins the car
const INV=.42;let carN=0;
function carsCollide(a,b){
  const dx=b.x-a.x,dz=b.z-a.z;const RL=a.L+b.L+1;if(dx*dx+dz*dz>RL*RL||Math.abs(a.y-b.y)>1.35)return 0;
  const A=[Math.sin(a.h),Math.cos(a.h)],B=[Math.sin(b.h),Math.cos(b.h)];let best=9,nx=0,nz=0;
  for(const[ux,uz]of[A,[-A[1],A[0]],B,[-B[1],B[0]]]){const ext=(U,c)=>c.L*Math.abs(U[0]*ux+U[1]*uz)+c.W*Math.abs(-U[1]*ux+U[0]*uz),d=dx*ux+dz*uz,o=ext(A,a)+ext(B,b)-Math.abs(d);if(o<=0)return 0;if(o<best){best=o;const s=d<0?1:-1;nx=ux*s;nz=uz*s}} // n points from b to a
  // contact point: average of the corners that are inside the other car
  let cx=0,cz=0,n=0;const cor=(c,U,o,Q)=>{for(const k of[-c.L,c.L])for(const w of[-c.W,c.W]){const x=c.x+U[0]*k-U[1]*w,z=c.z+U[1]*k+U[0]*w,ex=x-o.x,ez=z-o.z;if(Math.abs(ex*Q[0]+ez*Q[1])<=o.L+.02&&Math.abs(-ex*Q[1]+ez*Q[0])<=o.W+.02){cx+=x;cz+=z;n++}}};cor(a,A,b,B);cor(b,B,a,A);
  if(n){cx/=n;cz/=n}else{cx=(a.x+b.x)/2;cz=(a.z+b.z)/2}
  const ia=1/massOf(a),ib=1/massOf(b),ka=ia/(ia+ib),kb=1-ka;a.x+=nx*best*ka;a.z+=nz*best*ka;b.x-=nx*best*kb;b.z-=nz*best*kb;
  // a car pinned against a wall can't give way, so the other one has to
  {const wa=a.unwall(),wb=b.unwall();if(wa>.02&&wb<=.02){b.x-=nx*wa;b.z-=nz*wa;b.unwall()}else if(wb>.02&&wa<=.02){a.x+=nx*wb;a.z+=nz*wb;a.unwall()}}
  const ax=cx-a.x,az=cz-a.z,bx=cx-b.x,bz=cz-b.z,vx=a.vx+az*a.av-b.vx-bz*b.av,vz=a.vz-ax*a.av-b.vz+bx*b.av,vn=vx*nx+vz*nz;if(vn>=0)return 0;
  const ta=az*nx-ax*nz,tb=bz*nx-bx*nz,J=-vn*(1.05+.2*Math.exp(vn/7))/(ia+ib+(ta*ta*ia+tb*tb*ib)*INV);a.vx+=nx*J*ia;a.vz+=nz*J*ia;b.vx-=nx*J*ib;b.vz-=nz*J*ib;a.av=cl(a.av+ta*J*INV*ia,-6,6);b.av=cl(b.av-tb*J*INV*ib,-6,6);
  // the lighter one comes off worse. Two panels rubbing past each other leave marks too
  if(-vn>2.6){a.dent(ax,az,-vn*(.4+1.2*ka),nx,nz);b.dent(bx,bz,-vn*(.4+1.2*kb),-nx,-nz)}return -vn}
// bullets: a rough sphere, then body capsules, then the exact mesh. A graze within 4 cm still counts
function rayPerson(o,d,p){const cx=p.rag?p.rag.x[0].x:p.x,cy=p.rag?p.rag.x[0].y:p.y+.95,cz=p.rag?p.rag.x[0].z:p.z,x=cx-o.x,y=cy-o.y,z=cz-o.z,k=x*d.x+y*d.y+z*d.z;if(k<-1||x*x+y*y+z*z-k*k>1.35)return null;p.root.updateMatrixWorld(true);
  const c=rayCaps(p,o,d,.1);if(!c)return null;const h=bodyHit(p,o,d);if(h)return{t:h.t,zone:zoneOf(h.bone),hit:h};/* a graze still leaves a mark, on the nearest bit of them */const g=rayCaps(p,o,d,.04);if(!g)return null;capEnds(p,g.cap);const e=new T3.Vector3(o.x+d.x*g.t,o.y+d.y*g.t,o.z+d.z*g.t),ab=segB.clone().sub(segA),l=ab.lengthSq(),c2=segA.clone().addScaledVector(ab,l?cl(e.clone().sub(segA).dot(ab)/l,0,1):0),d2=c2.sub(new T3.Vector3(o.x,o.y,o.z)).normalize(),h2=bodyHit(p,o,d2);return{t:g.t,zone:g.cap[3],hit:h2}}
function rayCarMesh(o,d,c){const e=rayCar(o,d,c);if(e===Infinity)return e;c.root.updateMatrixWorld(true);const m=m4.copy(c.body.matrixWorld).invert(),lo=v1.set(o.x,o.y,o.z).applyMatrix4(m).clone(),ld=v2.copy(d).transformDirection(m).clone(),g=c.body.geometry;return rayTris(g.attributes.position.array,g.index.array,lo,ld).t}
function rayCar(o,d,c){const s=Math.sin(-c.h),k=Math.cos(-c.h),rx=o.x-c.x,rz=o.z-c.z,f=(x,z)=>[x*k+z*s,z*k-x*s],[ox,oz]=f(rx,rz),[dx,dz]=f(d.x,d.z);return slab(ox,o.y,oz,dx,d.y,dz,-c.W-.12,c.y,-c.L-.1,c.W+.12,c.y+c.top+.1,c.L+.1)}
