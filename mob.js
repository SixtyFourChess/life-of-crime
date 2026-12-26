// Crews, crooks, cops and whoever you've got with you. Anyone with a team can fight anyone on another one, not just you.
const LF=G.life;
const myTeam=()=>{const g=LF.gang;return g?g.id==='own'?'own':g.land===LANDID?g.id:null:null};
const crewCol=t=>t==='a'?CREWS[0][1]:t==='b'?CREWS[1][1]:t==='own'?(LF.gang&&LF.gang.col)||0xe0b020:0x888888,crewName=t=>t==='a'?CREWS[0][0]:t==='b'?CREWS[1][0]:t==='own'?LF.gang?LF.gang.name:'Your crew':t==='cell'?'Ashfall':'';
const hex=c=>'#'+c.toString(16).padStart(6,'0');
const TURF=()=>LF.turf[LANDID]||(LF.turf[LANDID]={'2,5':'a','2,6':'a','1,6':'a','8,3':'b','7,3':'b','8,4':'b'}),ownerAt=(x,z)=>TURF()[blockAt(x)+','+blockAt(z)]||null;
const hates=t=>(LF.hate[LANDID+t]||0)>Date.now(),anger=(t,s)=>{if(t==='a'||t==='b')LF.hate[LANDID+t]=Math.max(LF.hate[LANDID+t]||0,Date.now()+s*1000)};
const BOSS=places.filter(p=>p.type==='boss');
// ---------------------------------------------------------------- who they are
const FELLAS=CIVS.filter(n=>/^m\d/.test(n)&&!['m24','m22'].includes(n)),crewLook=t=>[any(FELLAS),{top:crewCol(t),bot:any([0x17181b,0x23262c,0x34383d]),shoe:any([0x141416,0xd8d6d2]),skin:LAND.skin?any(LAND.skin):undefined,hair:LAND.hair&&LAND.keep<1?any(LAND.hair):null}];
let maskG=null;function masked(p){const u=p.rig.mesh.material.u;if(u&&u.uMk){u.uMk.value.set(1,p.team==='cell'||Math.random()<.4?1:0,.013,-.062);u.uMkCol.value.set(p.team==='cell'?0x101114:any([0x17181b,0x17181b,0x2b2e33,0x33402e,0x4a2020]));p.masked=true;return p}const M=maskG||(maskG=[new T3.SphereGeometry(.119,20,16).scale(1,1.24,1.12),new T3.MeshLambertMaterial({color:0x101114}),new T3.BoxGeometry(.15,.034,.03),new T3.MeshLambertMaterial({color:0x8a6248})]),a=new T3.Mesh(M[0],M[1]),b=new T3.Mesh(M[2],M[3]);a.position.set(0,.085,.022);b.position.set(0,.105,.138);a.castShadow=true;a.add(b);b.position.sub(a.position);p.rig.Head.add(a);p.masked=true;return p}
function spawnMob(team,x,z,o={}){const crew=team==='a'||team==='b'||team==='own',lk=o.lk||(team==='law'?any(COPS):crew?crewLook(team):[any(FELLAS),team==='cell'?{top:0x16171b,bot:0x2a2c26,shoe:0x0c0c0d}:{top:any([0x17181b,0x2f3338,0x4a3a2e,0x3a4632]),bot:any([0x17181b,0x2c3b52])}]),p=new Person(scene,team==='law'?'cop':crew||team==='me'?'gang':'mob',lk,x,z);
  Object.assign(p,{team,b:homeOf(x,z),hp:team==='cell'?95:80,wep:team==='cell'?any(['SMG','Rifle','SMG']):Math.random()<.24?'Shotgun_1':'Pistol_1',react:R(.7,1.5),state:'mob',cash:R(15,110)|0,h:R(6.3),brave:true,sight:36,sharp:1,lt:0,sx:x,sz:z},o);if(team==='cell'||o.mask)masked(p);if(!o.exact)pushOut(p,.4);p.sx=p.x;p.sz=p.z;people.push(p);return p}
const teamOf=p=>p.team||(p.kind==='cop'||p.kind==='swat'?'law':null),fit=p=>p&&!p.removed&&p.state!=='dead'&&!p.cuffed&&!(p.yield>0)&&!p.entering;
// does p want a go at q?
function against(p,q){const t=p.team,u=teamOf(q);if(!u||t===u||q.cap||q.cuffed)return false;const war=p.war||q.war;
  if(t==='me'||t==='own'&&p.lead)return q.foe===player||q.foe&&q.foe.lead||q.mad||u==='cell'||p.war&&u!=='law'&&u!=='me'||G.job&&G.job.foes&&G.job.foes.includes(q);
  if(u==='me')return q.foe===p||p.mad||war&&t!=='law'||(t==='a'||t==='b')&&hates(t);
  if(t==='law')return u==='cell'||u==='crook'||q.hot>G.time||q.mad;if(t==='cell')return u==='law'||u==='a'||u==='b'||u==='own';if(t==='crook')return u==='law'&&p.wep;
  if(u==='law')return p.hot>G.time||!!q.foe&&teamOf(q.foe)===t;if(u==='crook')return false;return war||dist(p,q)<15}
function againstMe(p){const t=p.team,d=dist(p,pos());if(player.state==='dead'||G.mode!=='play'||G.fly)return false;if(p.mad)return true;const mine=myTeam();
  if(t==='me'||t==='own'||t===mine)return false;if(t==='law')return stars()>0&&!G.duty&&!gangBiz();if(t==='cell')return d<32&&(myGun()||G.duty||d<13);if(t==='crook')return !!p.wep&&!!G.duty&&d<26;
  if(p.war&&!p.warOff)return true;if(hates(t))return d<34;return !!mine&&!maskOn()&&d<(player.gun?16:11)&&!p.boss}
function pickFoe(p){let b=null,r=p.sight;if(againstMe(p)){const o=pos(),d=dist(p,o);if(d<r&&(p.foe===player&&d<14||clear(p,o))){r=d*.85;b=player}}
  for(const q of people){if(q===p||!fit(q)||!teamOf(q))continue;const d=dist(p,q);if(d<r&&against(p,q)&&clear(p,q)){r=d;b=q}}
  if(!b&&p.foe&&(p.foe===player?againstMe(p):fit(p.foe)&&against(p,p.foe))&&dist(p,p.foe===player?pos():p.foe)<p.sight*1.5)b=p.foe;return b}
// a crew that sees one of theirs get hit piles in
function mobHurt(p){p.mad=1;p.sit=0;if(p.team==='a'||p.team==='b')anger(p.team,150);for(const q of people)if(q.team===p.team&&q!==p&&dist(q,p)<34&&!q.lead){q.mad=1;q.react=Math.min(q.react,R(.4,1.1))}}
// ---------------------------------------------------------------- how they fight
function mobShoot(p,f,o,d){const sg=p.wep==='Shotgun_1',auto=p.wep==='SMG'||p.wep==='Rifle';p.cool=sg?R(1.8,2.8):auto?R(.3,1):R(.9,1.8);p.kickT=.14;G.bang=G.time;p.hot=G.time+20;p.root.updateMatrixWorld(true);const m=p.rig.grip.localToWorld(V(-.35,.08,0)),v=Snd.far(p,90);sg?Snd.shotgun(v*.6):Snd.pistol(v*.6);
  const y=f.rag?f.rag.x[1].y:f.y+1.2,hit=Math.random()<cl(.5-d/58,.07,.46)*p.sharp,e=V(o.x+R(-1,1)*(hit?.1:.9),y+R(-.3,.35),o.z+R(-1,1)*(hit?.1:.9)),dv=e.clone().sub(m),l=dv.length();dv.divideScalar(l||1);muzzle(m,dv,sg?1.4:1);let wall=rayWorld(m,dv,l,true),car=null;for(const c of cars)if(Math.abs(c.x-m.x)<40&&Math.abs(c.z-m.z)<40){const t=rayCarMesh(m,dv,c);if(t>.6&&t<wall&&t<l-.4){wall=t;car=c}}
  if(wall<l-.5){e.copy(m).addScaledVector(dv,wall);tracer(m,e);spark(e.x,e.y,e.z);if(car)hurtCar(car,2,'npc');return}tracer(m,e);if(!hit)return;const b=f.rag?null:bodyHit(f,m,dv);hurt(f,sg?26:auto?13:18,'npc',dv.x*(sg?5:2.4),dv.z*(sg?5:2.4),{zone:b?zoneOf(b.bone):'torso',hit:b||undefined,fall:sg&&d<8&&Math.random()<.5});if(f.team&&!f.foe)f.foe=p;if(f.kind==='cop'&&!f.team&&f.state!=='dead')f.team='law'}
function mobFight(p,f,dt,slow,out){const me=f===player,o=me?pos():f.rag?f.rag.x[0]:f,d=dist(p,o),face=Math.atan2(o.x-p.x,o.z-p.z);p.lookY=face;p.loop=null;p.sit=0;if((p.lt-=dt)<0){p.lt=.3+R(.2);p.los=d<46&&clear(p,o)}
  if(!p.shout){p.shout=1;speak(p,p.kind==='cop'?'freeze':'mad',.7)}
  if(!p.wep){if(me)return p.near=true,G.car?quitMob(p):fists(p,dt,d,slow);if(d>1.05)return seekTo(p,o.x,o.z,4.4*slow,dt);p.sp=damp(p.sp,0,14,dt);p.turn(face,10,dt);if(p.cool<0){p.cool=R(.7,1.3);p.play(any(PUNCH),1.2,.04);setTimeout(()=>{if(fit(p)&&!f.removed&&dist(p,f)<1.6){hurt(f,14,'npc',Math.sin(p.h)*2.5,Math.cos(p.h)*2.5,{blunt:true,fall:Math.random()<.3});Snd.hit(.6*Snd.far(p,40))}},260)}return}
  if(me&&closeIn(p,d)){p.react=Math.max(p.react,.5);return fists(p,dt,d,slow)}
  const ready=hands(p,p.wep,dt),range=p.wep==='Shotgun_1'?11:p.wep==='Pistol_1'?19:24;if(!p.los||d>range+7){seekTo(p,o.x,o.z,(d>24?5.1:4)*slow*legsOf(p,dt),dt);return}
  p.turn(face,9,dt);p.st=(p.st||0)-dt;if(p.st<0){p.st=R(.7,2);p.strafe=any([-1,0,1])}const w=d>range?2.6:d<5.5?-1.6:0,k=(p.strafe||0)*1.6;foot(p,(Math.sin(face)*w+Math.cos(face)*k)*slow,(Math.cos(face)*w-Math.sin(face)*k)*slow,dt);out.aim=ready?1:0;p.react-=dt;
  const flat=me?!G.car&&(!!player.rag||player.up<1):!!f.rag;if(ready&&p.cool<0&&p.aim>.85&&p.react<0&&!(flat&&Math.random()<.97)){if(me){if(!(G.shotGap>0)){npcShoot(p,o,d);G.shotGap=.34;p.hot=G.time+20}}else mobShoot(p,f,o,d);if(!(mobFight.t>G.time)){mobFight.t=G.time+1.4;scare(p,24)}}}
function quitMob(p){p.mad=0;p.foe=null;p.fT=2;p.act2=null;p.run2=null;p.bolt=R(8,14)}
// ---------------------------------------------------------------- everything someone on a team does in a frame
function mobLife(p,dt,d,slow){const o=pos(),out={aim:0,h:0,c:0};p.idle=0;if(p.team&&p.cap)p.team=null;if(p.cap)return capLife(p,dt,d,slow,out);
  if(p.cuffed){p.tied=1;p.crouch=0;p.sp=damp(p.sp,0,12,dt);out.c=0;p.kneel=1;p.cuffT=(p.cuffT??26)-dt;if(p.cuffT<0&&(d>18||!inView(p.x,p.z)))p.gone();return out}
  if(d>165&&!p.job&&!p.lead)return p.gone(),out;if(p.team==='law'&&stars()&&!G.duty&&!p.lead){p.team=null;p.state='hunt';p.foe=null;return out}
  if(p.yield>0){p.yield-=dt;out.h=1;p.hold(null);p.sp=damp(p.sp,0,10,dt);p.turn(Math.atan2(o.x-p.x,o.z-p.z),6,dt);if(p.yield<=0&&p.team==='crook'&&d>4)p.bolt=R(6,10);return out}
  if(p.disarm||p.crawl||p.bolt>0){p.bolt=(p.bolt||0)-dt;p.hold(null);p.from={x:o.x,z:o.z};if(!p.run2||Math.hypot(p.run2.x-p.x,p.run2.z-p.z)<2.5||(p.rt2=(p.rt2??3)-dt)<0){p.run2=bolt(p);p.rt2=3.5}const tired=p.legs!==undefined?(p.legs=Math.max(0,p.legs-dt*(p.sp>3?1:-1)))>0?1:.62:1;seekTo(p,p.run2.x,p.run2.z,Math.min((p.quick||4.2)*slow*tired,paceOf(p)),dt);if(d>80&&!p.job)p.gone();return out}
  if((p.fT=(p.fT??R(.4))-dt)<0){p.fT=.35+R(.25);p.foe=p.calm?null:pickFoe(p)}const f=p.foe;if(f&&(f===player?player.state==='dead'||G.mode!=='play'||G.fly:!fit(f)))p.foe=null;
  if(p.foe){mobFight(p,p.foe,dt,slow,out);return out}p.shout=0;p.boxing=false;if(!hands(p,p.show?p.wep:null,dt)){p.sp=damp(p.sp,0,8,dt);return out}
  if(p.act2)p.act2(p,dt,d,out,slow);else if(p.lead)heel(p,dt,d,slow);else hang(p,dt,d);return out}
// standing about on the corner, like it's a job
function hang(p,dt,d){const e=Math.hypot(p.sx-p.x,p.sz-p.z);if(e>1.2)return void seekTo(p,p.sx,p.sz,2,dt);p.sp=damp(p.sp,0,9,dt);if(p.sh!==undefined)p.turn(d<4&&!G.car?Math.atan2(player.x-p.x,player.z-p.z):p.sh,4,dt);p.lookY=d<8&&!G.car?Math.atan2(player.x-p.x,player.z-p.z):null;if((p.ht=(p.ht??0)-dt)<0){p.ht=R(6,16);p.loop=p.boss?any(['wait',p.TK,null]):any(['wait',p.TK,'drink',p.TK,'laugh',null,'text']);const pr={drink:'Bottle',text:'Phone'}[p.loop];p.hold(pr||null)}
  if(!p.warned&&d<6&&!G.car&&(p.team==='a'||p.team==='b')&&p.team!==myTeam()&&!p.boss&&Math.random()<dt*.5){p.warned=1;Talk.say(p,any(['You lost?','This is our corner.','Keep walking.','What are you looking at?']))}}
// ---------------------------------------------------------------- people who go where you go: backup, partners, and people who'd rather not
const Crew={ride:[]},mates=()=>people.filter(p=>p.lead&&!p.cap&&p.state!=='dead'&&!p.removed),ROOMY=c=>c.type==='sport'||c.type==='pickup'?1:3;
function heel(p,dt,d,slow=1){const c=G.car,o=pos();if(c){if(Crew.ride.length<ROOMY(c)&&(d<2.7&&c.speed<4||d>34&&!inView(p.x,p.z)))return aboard(p);if(Crew.ride.length>=ROOMY(c)&&d>90&&!p.cap){const q=around(o,18,30);if(q&&!inView(q.x,q.z)){p.x=q.x;p.z=q.z;p.nv=null}}return void seekTo(p,o.x,o.z,(p.cap?3.6:5.6)*slow,dt)}
  const L=people.filter(q=>q.lead&&q.state!=='dead'),i=L.indexOf(p),a=player.h+Math.PI+(i%2?.55:-.55)*(1+(i>>1)*.5),r=1.7+(i>>1)*1.1,x=player.x+Math.sin(a)*r,z=player.z+Math.cos(a)*r,e=Math.hypot(x-p.x,z-p.z);if(e<.9&&player.sp<.5||d<1.3&&player.sp<1){p.sp=damp(p.sp,0,9,dt);p.turn(d<5?Math.atan2(player.x-p.x,player.z-p.z):player.h,3,dt);return}
  if(d>55&&!inView(p.x,p.z)&&!p.cap){const q=around(o,14,24);if(q&&!inView(q.x,q.z)){p.x=q.x;p.z=q.z;p.nv=null;return}}const v=e>7?p.cap?4.7:6.2:e>2.4?Math.max(2.4,player.sp+.7):Math.max(1.3,player.sp);d<2.2&&player.sp<2?walkTo(p,x,z,1.4,dt):seekTo(p,x,z,Math.min(v,p.cap?4.7:6.4)*slow,dt)}
const around=(o,lo,hi)=>{for(let k=0;k<24;k++){const a=R(6.3),r=R(lo,hi),q={x:o.x+Math.sin(a)*r,z:o.z+Math.cos(a)*r};if(Math.abs(q.x)>HALF-6||Math.abs(q.z)>HALF-6||groundY(q.x,q.z)<-.3||shut(q.x,q.z))continue;return q}return null};
function aboard(p){Crew.ride.push({lk:p.lk,team:p.team,cap:p.cap,wep:p.wep,hp:p.hp,nm:p.nm,cash:p.cash,war:p.war,mask:p.masked,me2:p.me2});if(p.me2)Pal.p=null;if(p.cap)p.moved=true;p.gone();if(G.car){G.car.near=undefined;G.car.crew(true)}Snd.play('carshut',.6)}
function allOut(at=player){const L=Crew.ride.splice(0);L.forEach((r,i)=>{const a=at.h+Math.PI/2+i*.8,x=at.x+Math.sin(a)*(1.5+i*.4),z=at.z+Math.cos(a)*(1.5+i*.4);if(r.cap){const q=new Person(scene,'civ',r.lk,x,z);Object.assign(q,{b:homeOf(x,z),c:0,d:1,sp0:1.2,state:'captive',job:true,brave:false,cash:r.cash||0,hp:r.hp,nm:r.nm,cap:r.cap,lead:true});q.cap.p=q;pushOut(q,.4);people.push(q)}else if(r.me2){Pal.d().hp=r.hp;Pal.spawn(x,z)}else spawnMob(r.team,x,z,{lk:r.lk,lead:true,wep:r.wep,hp:r.hp,nm:r.nm,war:r.war,mask:r.mask})})}
// friends with guns
function backup(n,team='me'){let k=0;for(let i=0;i<n;i++){const q=around(pos(),16,34);if(!q)continue;const p=spawnMob(team==='law'?'law':'me',q.x,q.z,{lk:team==='law'?any(COPS):crewLook(myTeam()||'own'),lead:true,wep:team==='law'?'Pistol_1':any(['Pistol_1','SMG','Shotgun_1']),hp:100,sharp:.9});p.kind=team==='law'?'cop':'gang';k++}return k}
// ---------------------------------------------------------------- when one of them goes down to you
function mobDown(p){const t=p.team;if(p.cap){LF.k++;return false}if(!t||p.kind==='cop')return false;G.kills++;if(p.lead){toast('That was one of yours','crime');return true}
  if(t==='cell'){if(!G.duty){const n=120;G.cash+=n;toast(`Gunman down. Reward ${money(n)}`,'good')}else toast('Gunman down','good');return true}
  if(G.duty){if(p.wep||p.shown||p.hot>G.time){toast('Suspect down. Bringing them in alive pays more.','crime');p.shotBy=1}else return false;return true}
  LF.k++;LF.c++;if(t==='crook')crime('Killed a crook',250,0,p);else{crime(`${crewName(t)} member killed`,500,0,p);anger(t,260);if(myTeam()&&myTeam()!==t)rep(4)}return true}
function rep(n){const g=LF.gang;if(!g)return;const a=rankOf(g.rep);g.rep=Math.max(0,g.rep+n);const b=rankOf(g.rep);if(b>a){Snd.win();big(RANKG[b].toUpperCase(),`You moved up in ${crewName(g.id==='own'?'own':g.id)}.`,'good')}save()}
const RANKG=['Runner','Soldier','Enforcer','Right hand','Boss'],RANKR=[0,50,140,300,520],rankOf=r=>RANKR.filter(v=>r>=v).length-1;
// ---------------------------------------------------------------- the corners themselves
const Turf={t:0,boss:{}};
function stepTurf(dt){if((Turf.t-=dt)>0)return;Turf.t=.9;const o=pos(),T=TURF();
  for(const key in T){const[i,j]=key.split(',').map(Number),t=T[key],b=blocks[i][j];if(b.kind==='river')continue;const d=dist(b,o),n=people.filter(p=>p.team===t&&p.post===key&&p.state!=='dead').length;if(d>104||d<20)continue;const want=t==='own'?Math.min(3,1+(LF.gang?.men||0)):3;if(n<want&&!(Turf[key]>G.time)){const s=(i*7+j*3)%4,[a,c]=DIR[s],k=-9+n*1.6,x=b.x+a*21.6+c*k,z=b.z+c*21.6+a*k;if(inView(x,z))continue;const p=spawnMob(t,x,z,{post:key,sh:Math.atan2(a,c)+(n%2?1.9:-1.2),wep:n===1?any(['SMG','Shotgun_1','Pistol_1']):'Pistol_1'});p.cash=R(80,260)|0}}
  for(const q of BOSS){const B=Turf.boss[q.team];if(B&&(B.removed||B.state==='dead')){if(B.state==='dead'&&!B.noted){B.noted=1;q.ready=G.time+240;toast(`${crewName(q.team)} just lost their boss`,'crime')}if(B.removed)Turf.boss[q.team]=null}if(!Turf.boss[q.team]&&!(q.ready>G.time)&&dist(q,o)<80&&dist(q,o)>10&&!inView(q.x,q.z)){const p=spawnMob(q.team,q.x-q.fx*.5,q.z-q.fz*.5,{boss:true,job:true,hp:150,sh:Math.atan2(q.fx,q.fz),lk:[any(FELLAS),{top:0x17181b,bot:0x17181b,shoe:0x141416}],wep:'Revolver'});p.nm=any(FOLKN[LANDID].slice(0,4));Turf.boss[q.team]=p}}}
const bossNear=()=>{for(const t of['a','b']){const p=Turf.boss[t];if(p&&fit(p)&&!p.rag&&!p.foe&&dist(p,player)<2.7&&!G.car)return p}return null};
