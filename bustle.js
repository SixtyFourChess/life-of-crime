// How busy the streets are: who is out, where and when, and not spending a frame on anyone you can't see.
const Bustle={hour:-9,W:new Map(),k:1,kT:0,cx:0,cz:0,vx:0,vz:0,hid:0,on:true,
  rush:()=>{const h=Sky.hour,g=(c,w)=>Math.exp(-(((h-c)/w)**2));return Math.min(1,g(8.3,1.2)+g(17.6,1.6))},
  // how much each block draws people right now: shops by day, food and corner shops at night, parks in daylight
  pull(b){if(Math.abs(Sky.hour-this.hour)>.25){this.hour=Sky.hour;this.W.clear();const d=dayK(),r=this.rush();for(const q of roam)this.W.set(q,({city:.8,tower:.7+1.1*r,park:.15+1.3*d,suburb:.4,lot:.4,yard:.2}[q.kind]??.6));
      for(const s of SHOPS){if(HOMES.includes(s.type)||!blocks[s.i])continue;const late=s.type==='food'||s.type==='store';const v=1.1*d+(late?1.3:.1)*(1-d);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const q=blocks[s.i+i]&&blocks[s.i+i][s.j+j];if(q&&this.W.has(q))this.W.set(q,this.W.get(q)+(i||j?v*.15:v))}}}
    return this.W.get(b)||.3},
  pick(o,r){let t=0;const L=[];for(const b of roam){const d=Math.hypot(b.x-o.x,b.z-o.z);if(d<r){const w=this.pull(b);t+=w;L.push([b,w])}}if(!L.length)return any(roam);t*=Math.random();for(const[b,w]of L)if((t-=w)<=0)return b;return L[0][0]},
  // people wanted round here, against a middling street
  area(){if(this.kT<G.time){this.kT=G.time+2;const o=pos();let t=0,n=0;for(const b of roam){const d=Math.hypot(b.x-o.x,b.z-o.z);if(d<100){const w=1-d/130;t+=this.pull(b)*w;n+=w}}this.k=n?cl(.45+.6*t/n,.55,1.45):.6}return this.k*(1-.45*cl(Sky.rain||0,0,1))},
  fit:()=>cl(Crowd.n/64,.5,1.3)*(touch?.6:1),
  cars(){return(7+15*dayK()+9*this.rush())*this.fit()},
  kerb(){return(28-5*dayK())*this.fit()},
  // ------------------------------------------------------------ nobody behind a building needs drawing
  far(){const C=cam.position;const rf=ENV.uRoof&&ENV.uRoof.value;return!this.on||G.mode==='title'||C.y>26||C.x>1500||Feed.q||rf&&C.x>rf.x&&C.x<rf.y&&C.z>rf.z&&C.z<rf.w},
  look(e,car){const C=cam.position,dx=e.x-C.x,dz=e.z-C.z,d=Math.hypot(dx,dz);if(d<20||e.rag||e===G.car||e===G.held||e.y>groundY(e.x,e.z)+2)return false;
    const w=car?e.L*.95:1,px=-dz/d*w,pz=dx/d*w,y=car?e.y+Math.min(e.top||1.6,3):e.y+1.9,see=(x,z,ox,oz)=>clear({x:C.x+ox,z:C.z+oz},{x,z},C.y,y);
    if(see(e.x,e.z,0,0))return false;const l=.16;return!(see(e.x+px,e.z+pz,0,0)||see(e.x-px,e.z-pz,0,0)||(this.vx||this.vz)&&(see(e.x+px,e.z+pz,this.vx*l,this.vz*l)||see(e.x-px,e.z-pz,this.vx*l,this.vz*l)))},
  sight(dt){const C=cam.position;if(dt>0){const k=1/dt;this.vx=cl((C.x-this.cx)*k,-45,45);this.vz=cl((C.z-this.cz)*k,-45,45);if(Math.hypot(this.vx,this.vz)<.5)this.vx=this.vz=0}this.cx=C.x;this.cz=C.z;
    const n=this.n=(this.n||0)+1;let i=0;for(const L of[people,cars])for(const e of L){i++;if((n+i)%6&&e.unseen!==undefined)continue;e.unseen=!e.clerk&&this.look(e,L===cars)}},
  // ------------------------------------------------------------ friends, couples and families walking together
  join(p,n){const kin=[];for(let i=0;i<n;i++){const s=(i%2?-1:1)*(i>1?1.3:.68),h=p.h,q=newCiv(p.x+Math.cos(h)*s,p.z-Math.sin(h)*s,{state:'life',h,brave:p.brave});q.todo={n:'mate',who:p,s,b:i>1?-.7:0,t:1e4};kin.push(q)}p.nextDo=R(40,90);p.sp0=R(.9,1.15);p.jog=false;p.pals=kin},
  mate(p,dt,t){const L=t.who;if(L.removed||L.state==='dead'||L.ko||L.busy||L.entering||L.rag||!(L.state==='walk'||L.state==='life'||L.state==='chat')||dist(p,L)>12)return backToWalk(p);
    const s=Math.sin(L.h),c=Math.cos(L.h),st=L.sp<.25,x=L.x+c*t.s+s*(st?.35:.15+t.b),z=L.z-s*t.s+c*(st?.35:.15+t.b),e=Math.hypot(x-p.x,z-p.z);
    if(st&&e<.75){p.sp=damp(p.sp,0,8,dt);p.turn(L.todo&&L.todo.n==='cross'?L.h:faceTo(p,L.x,L.z),4,dt);t.talk=(t.talk??R(1,4))-dt;if(t.talk<0){t.talk=R(2,6);t.on=!t.on}p.loop=t.on?(p.TK||'talk'):null}
    else{p.loop=null;seekTo(p,x+s*.6,z+c*.6,cl(L.sp+(e-.5)*.9,.4,Math.max(2.4,L.sp+.6)),dt);if(e<1&&L.sp>.3)p.turn(L.h,3,dt)}
    if(dist(p,player)<13)speak(p,'chat',dt*.06)},
  // out of a front door further up the street, where you can see it happen
  stepOut(o){for(let k=0;k<10;k++){const f=any(fronts);if(!f)return null;const s=Math.sin(f.ry),c=Math.cos(f.ry),u=R(-2.5,2.5),x=f.x+c*u+s*(f.d+.45),z=f.z-s*u+c*(f.d+.45),r=Math.hypot(x-o.x,z-o.z),b=homeOf(x,z);if(r<42||r>100||Math.random()>this.pull(b)*.7||shut(x,z)||groundY(x,z)<.05||Math.max(Math.abs(x-b.x),Math.abs(z-b.z))>22.5||people.some(e=>Math.abs(e.x-x)<1.5&&Math.abs(e.z-z)<1.5))continue;
    const n=newCiv(x,z,{state:"walk",h:f.ry,sp0:R(.95,1.4),nextDo:R(14,40)});dressUp(n);n.nextDo=R(14,40);nearCorner(n);if(!n.drunk&&!n.jog&&Math.random()<.2)this.join(n,1);return n}return null},
  // late: a few people outside somewhere that's still open
  nightOut(){const o=pos(),L=SHOPS.filter(s=>(s.type==='food'||s.type==='store')&&s.doorX!==undefined&&(typeof Hours==='undefined'||Hours.at(s))&&Math.hypot(s.doorX-o.x,s.doorZ-o.z)<95&&Math.hypot(s.doorX-o.x,s.doorZ-o.z)>20&&!inView(s.doorX,s.doorZ)&&!people.some(p=>p.night===s&&!p.removed));if(!L.length)return false;const q=any(L),n=3+(Math.random()*3|0),sd=Math.random()<.5?-1:1,x=q.doorX+q.c*2.6*sd+q.d*1.3,z=q.doorZ-q.d*2.6*sd+q.c*1.3;if(groundY(x,z)<.05)return false;
    for(let i=0;i<n;i++){const a=i/n*6.283,r=.62+n*.07,m=newCiv(x+Math.sin(a)*r,z+Math.cos(a)*r,{state:'life',h:a+Math.PI,night:q});const l=any(['laugh','drink','talk','sway','talk2','drink']);m.todo={n:'do',loop:CLIPS[l]?l:'talk',t:R(50,120),h:a+Math.PI,chat:'chat'};if(l==='drink'){m.prop='Bottle';m.hold('Bottle')}}return true}};

spawnCiv=function(near=true){const o=pos();if(near&&Math.random()<.4){const n=Bustle.stepOut(o);if(n)return n}for(let k=0;k<14;k++){const b=Bustle.pick(o,125),c=Math.floor(R(4)),d=Math.random()<.5?1:3,p=ringSpot(b,c,d),q=ringSpot(b,(c+d)%4,d),t=Math.random(),x=lerp(p.x,q.x,t),z=lerp(p.z,q.z,t),r=Math.hypot(x-o.x,z-o.z);if(r>95||r>68&&Math.random()<.4||r<(near?24:8)||near&&inView(x,z)||people.some(e=>Math.abs(e.x-x)<1.1&&Math.abs(e.z-z)<1.1))continue;
  const n=new Person(scene,'civ',civLook(),x,z);Object.assign(n,{b,c:(c+d)%4,d,sp0:R(.95,1.4),...grit(),sp:1});n.h=Math.atan2(q.x-p.x,q.z-p.z);people.push(dressUp(n));if(Bustle.rush()>.5&&Math.random()<.4&&!n.drunk)n.sp0=R(1.4,1.75);
  if(near&&!n.drunk&&!n.jog&&!n.phone&&!/^worker/.test(n.look)&&Math.random()<(isNight()?.42:.26))Bustle.join(n,Math.random()<.24?2:1);return n}};
{const s0=spawnScene;spawnScene=function(){if((Sky.hour>20||Sky.hour<3)&&!(Sky.rain>.3)&&Math.random()<.4&&Bustle.nightOut())return;return s0()};
const l0=live;live=function(p,dt,d){const t=p.todo;if(t&&t.n==='mate')return Bustle.mate(p,dt,t);return l0(p,dt,d)}}

// far enough up the road that they're already in the haze, or out of sight
spawnTraffic=function(min=45,max=205){const o=pos(),q=G.car&&G.car.speed>9;for(let k=0;k<24;k++){const i=Math.floor(R(N+1)),j=Math.floor(R(N+1));if(Math.max(Math.abs(lineAt(i)-o.x),Math.abs(lineAt(j)-o.z))>max+40)continue;const d=Math.floor(R(4));if(!open(i,j,d))continue;const p=lanePt(i,j,d,R(12,48)),r=Math.hypot(p.x-o.x,p.z-o.z);if(r<min||r>max||r>150&&!q&&Math.random()<.75||cars.some(c=>Math.abs(c.x-p.x)<13&&Math.abs(c.z-p.z)<13)||(min>20&&inView(p.x,p.z,135)))continue;
  const c=new Car(scene,rideType(),p.x,p.z,Math.atan2(DIR[d][0],DIR[d][1]));c.ai={mode:'traffic',i,j,d,v:c.D.bus?R(6.5,8.5):R(8.5,12.5),path:null};c.v2=c.D.bus?4.5:6;c.driver=typeof Folks==='undefined'?civLook():Folks.driver(c);cars.push(c);return c}};
// nose to tail along the kerb, facing the way that side drives
const KERBS=[-16.5,-10.6,-4.4,4.4,10.6,16.5];
spawnParked=function(){const o=pos(),g=Math.sign(LANE);for(let k=0;k<16;k++){const b=any(roam);if(Math.max(Math.abs(b.x-o.x),Math.abs(b.z-o.z))>205)continue;const s=Math.floor(R(4)),[a,e]=DIR[s],t=any(KERBS)+R(-.35,.35),x=b.x+a*25.35+e*t,z=b.z+e*25.35+a*t,r=Math.hypot(x-o.x,z-o.z);if(r<25||r>200||r>120&&Math.random()<.5||groundY(x,z)>.08||groundY(x,z)<-.2||cars.some(c=>Math.abs(c.x-x)<5.6&&Math.abs(c.z-z)<5.6)||inView(x,z,120))continue;
  const c=new Car(scene,rideType(true),x,z,Math.atan2(e*g,-a*g)+(Math.random()<.1?Math.PI:0));c.parked=true;cars.push(c);return c}};

// a parked car nobody is near only has to be looked at now and then
{const u0=updateCar;updateCar=function(c,dt){if(c.parked&&!c.driver&&!c.dead&&c!==G.car&&tick0%8!==c.cid%8&&c.hp>45&&!(c.speed>.01)&&!(c.sink>0)&&!(c.alarm>0)&&!(c.wail>0)&&!c.taken&&!c.job&&dist(c,player)>28)return;return u0(c,dt)};
const d0=draw;draw=function(dt){Props.step();Bustle.sight(dt);if(Bustle.far())return d0(dt);const h=[];for(const L of[people,cars])for(const e of L)if(e.unseen&&e.root.visible){e.root.visible=false;h.push(e.root)}Bustle.hid=h.length;try{return d0(dt)}finally{for(const r of h)r.visible=true}}}
for(let i=0;i<46;i++)spawnCiv(false);for(let i=0;i<14;i++)spawnTraffic(14,150);for(let i=0;i<28;i++)spawnParked();
