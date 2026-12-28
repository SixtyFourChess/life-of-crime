// Getting on a bike the way you really do: up to the side of it, hands on the bars, stand it up, one leg over the back, then down on
// to the saddle. Getting off is the same thing backwards. And anybody running for their life will take one that isn't locked.
{const B=Bikes,ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},T=()=>new T3.Vector3(),W=[[.27,.095,-.14],[.32,.5,-.6],[.03,1.13,-.8],[-.27,.82,-.42]].map(a=>new T3.Vector3(...a)),f0=T(),f1=T(),f2=T(),
  // along a string of points, t from 0 to 1
  along=(L,end,t,o)=>{const n=L.length,u=t*n,i=Math.min(n-1,u|0),k=u-i,g=j=>j<0?L[0]:j>=n?end:L[j],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),h=(p,q,r,s)=>.5*(2*q+(r-p)*k+(2*p-5*q+4*r-s)*k*k+(3*q-p-3*r+s)*k*k*k);return o.set(h(a.x,b.x,c.x,d.x),h(a.y,b.y,c.y,d.y),h(a.z,b.z,c.z,d.z))},
  side=(b,x,z)=>(x-b.x)*Math.cos(b.h)-(z-b.z)*Math.sin(b.h)>=0?1:-1,spot=(b,s)=>({x:b.x+Math.cos(b.h)*.42*s-Math.sin(b.h)*.12,z:b.z-Math.sin(b.h)*.42*s-Math.cos(b.h)*.12});
B.spot=spot;
const p0=B.pose;B.pose=function(p,dt){const b=p.pedal;if(!(b.mt<1))return p0.call(this,p,dt);
  const u=b.mt,g=p.rig,R=g.b,sd=b.sd||1,set=(i,x,y=0,z=0)=>R[i].quaternion.setFromEuler(ea.set(x,y,z)),low=Math.abs(b.l0)>.5?1-ss(.02,.3,u):0,in0=ss(0,.12,u),sw=ss(.27,.74,u),over=Math.sin(sw*Math.PI),sit=ss(.7,.96,u),x=.42*sd*(1-ss(.34,.76,u)),lk=R[5].quaternion.clone(),st=g.rest[0][1]-.035;
  const ln=b.l0*(1-ss(.02,.27,u));
  // the trunk: folds over the bars, tips away from the leg that's going over
  set(0,lerp(.12,.38,sit)*in0+low*.55,0,-sd*over*.2);set(1,.13*in0+low*.3+over*.12,0,sd*over*.06);set(2,.1*in0+low*.12);set(3,.06*in0);set(4,-.22*in0-low*.2);R[5].quaternion.copy(lk).premultiply(qa.setFromEuler(ea.set(-.3*in0,0,0)));for(const i of[6,10])R[i].quaternion.slerp(qa.identity(),.8*in0);
  g.Hips.position.set(x+sd*over*.05,lerp(st-low*.42+over*.03,BK.seat[0]-.005,sit),lerp(-.12-over*.16,BK.seat[1]-.1,Math.max(sit,ss(.5,.8,u)*.7)));
  const c=Math.cos(b.k)*BK.K,s=Math.sin(b.k)*BK.K,ped=(e,o)=>o.set(e*.115,BK.BB[0]+e*c+.112,BK.BB[1]+e*s-.085);
  // the leg that goes over
  ped(-sd,f0);f0.x*=sd;along(W,f0,sw,f1);f1.x*=sd;legReach(p,sd>0?17:14,f1,1,-sd*(.12+over*.8),.25+over*.3,1);
  // and the one that stays on the ground till you're sat down
  ped(sd,f0);const up=ss(.8,1,u);f2.set(.42*sd,.095,-.02).lerp(f0,up);f2.y+=Math.sin(up*Math.PI)*.07;legReach(p,sd>0?14:17,f2,1,sd*.16,.2,1);
  // hands on the bars, wherever they are while it's coming upright
  const cs=Math.cos(b.st),sn=Math.sin(b.st),cl0=Math.cos(ln),sl=Math.sin(ln);for(const e of[1,-1]){const gx=e*BK.grip[0],gz=BK.grip[2]-.38,X=gx*cs+gz*sn,Y=BK.grip[1]+.035;hT.set(X*cl0-Y*sl,X*sl+Y*cl0,.38+gz*cs-gx*sn-.045);reach(p,e,hT,in0,e*.8,-.6,-.35)}
  p.root.rotation.set(0,p.h,0,'YXZ');b.root.position.set(p.x,p.y,p.z);b.root.rotation.set(0,p.h,ln,'YXZ')};
// how far through it they are. True while it's still going on
B.climb=function(p,b,dt){if(!(b.mt<1))return false;const slow=Math.abs(b.l0)>.5&&!b.off?.72:1,was=b.mt;b.v=0;b.push=0;b.lean=0;this.turn(b,0,0,false);
  if(b.off){b.mt=Math.max(0,b.mt-dt/1.15);if(b.mt<=0){b.off=0;b.mt=0;b.done()}return true}
  b.mt=Math.min(1,b.mt+dt/(b.fast?.95:1.55)*slow);const at=(k,n,v)=>{if(was<k&&b.mt>=k)Snd.play(n,v,p===player?undefined:{x:p.x,z:p.z})};at(.1,'grab',.35);at(.26,'click',.3);at(.9,'click',.45);if(b.mt>=1&&p===player)pushOut(p,.36);return b.mt<1};
// ------------------------------------------------------------------ you
B.mount=function(b){if(this.go||G.bike)return;swap(0);const p=player;p.act=null;p.loop=null;G.sneak=false;this.go={b,t:0,s:side(b,p.x,p.z)}};
B.walk=function(dt){const g=this.go,p=player,b=g.b,q=spot(b,g.s),dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz),k=ctl();g.t+=dt;aimT=0;G.tap=false;
  if(p.rag||p.up<1||p.swim||G.car||G.entering||p.state==='dead'||G.held||!this.on.includes(b)||d>3||g.t>.4&&Math.hypot(k.f,k.s)>.5){this.go=null;return false}
  if(d>.05&&g.t<2.2){const v=Math.min(1.7,.5+d*3),m=Math.min(d,v*dt);p.x+=dx/d*m;p.z+=dz/d*m;p.sp=damp(p.sp,d>.3?v:v*.6,9,dt);p.lx=dx/d*v;p.lz=dz/d*v;p.turn(d>.55?Math.atan2(dx,dz):b.h,8,dt)}
  else{p.sp=damp(p.sp,0,14,dt);p.turn(b.h,9,dt);if(Math.abs(angd(p.h,b.h))<.12||g.t>3){this.go=null;this.drop(b);const v=this.body(b.col);Object.assign(v,{mine:1,v:0,push:0,mt:0,sd:g.s,l0:b.lean||0,lean:0});Object.assign(p,{x:b.x,z:b.z,h:b.h,sp:0,wx:0,wz:0});G.bike=v;p.pedal=v;p.animate(dt);if(!this.told){this.told=1;toast(touch?'Tap use to get off':'E to get off')}return true}}
  p.y=damp(p.y,floorAt(p),18,dt);p.animate(dt);return true};
const o0=B.off;B.step2=function(){const v=G.bike,p=player;if(!v||v.off)return;if(v.v>3.2){v.brk=1;return}v.brk=0;v.sd=1;v.l0=.06;v.off=1;v.mt=.999;v.done=()=>{const s=Math.sin(p.h),c=Math.cos(p.h),x=p.x,z=p.z;G.bike=null;p.pedal=null;this.kill(v);p.root.rotation.set(0,p.h,0);p.x+=c*.42-s*.12;p.z-=s*.42+c*.12;this.park(x,groundY(x,z),z,p.h,v.col,.06);pushOut(p,.3)}};
const r0=B.ride;B.ride=function(p,dt){const v=G.bike;if(v.mt<1&&this.climb(p,v,dt)){if(G.bike){aimT=0;G.tap=false;p.sp=0;p.wx=p.wz=0;p.y=damp(p.y,floorAt(p),18,dt)}p.animate(dt);return true}
  if(v.brk){v.v=Math.max(0,v.v-8*dt);if(v.v<=3.2)this.step2()}return r0.call(this,p,dt)};
{const u0=updatePlayer;updatePlayer=function(dt){if(B.go&&B.walk(dt))return;return u0(dt)}}
// ------------------------------------------------------------------ people running away
B.flee=function(dt){if((this.fT=(this.fT||0)-dt)<0){this.fT=.3;for(const p of people)if(p.state==='flee'&&p.kind==='civ'&&!p.pedal&&!p.toBike&&!p.job&&!p.rag&&p.up>=1&&!p.crawl&&!p.legHurt&&!p.entering&&!p.cap&&!p.cuffed&&!(p.bikeT>G.time)&&p.from&&dist(p,player)<75){p.bikeT=G.time+25;if(Math.random()>.6)continue;let b=null,bd=14;for(const q of this.on){if(q.lock||q.by&&q.by.toBike&&q.by.toBike.b===q)continue;const d=dist(p,q);if(d<bd&&Math.hypot(q.x-p.from.x,q.z-p.from.z)>Math.min(4,dist(p,p.from)*.7)){bd=d;b=q}}if(b){b.by=p;p.toBike={b,t:9};if(p.nv)p.nv.t=0}}}
  for(const p of people){const k=p.toBike;if(!k)continue;k.t-=dt;if(p.removed||p.state!=='flee'||p.rag||k.t<0||!this.on.includes(k.b)||G.bike&&dist(k.b,player)<1){p.toBike=null;continue}p.run2={x:k.b.x,z:k.b.z};p.fromX=p.from.x;if(dist(p,k.b)<2.9){const b=k.b;p.toBike=null;p.act=null;p.lookY=null;p.phone=0;p.hold(null);p.state='life';p.todo={n:'bikego',b,s:side(b,p.x,p.z),t:1e5,k:0}}}};
B.npcGo=function(p,dt,t){const b=t.b,q=spot(b,t.s),dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);t.k+=dt;if(!this.on.includes(b)||t.k>4){p.todo=null;p.state='flee';p.t=8;p.from={x:player.x,z:player.z};return}
  if(d>.08&&t.k<2){const v=Math.min(3.6,1+d*3),m=Math.min(d,v*dt);p.x+=dx/d*m;p.z+=dz/d*m;p.sp=damp(p.sp,v,9,dt);p.turn(d>.5?Math.atan2(dx,dz):b.h,10,dt);return}
  p.sp=damp(p.sp,0,16,dt);p.turn(b.h,12,dt);if(Math.abs(angd(p.h,b.h))>.16&&t.k<3.4)return;this.drop(b);const v=p.pedal=this.body(b.col);Object.assign(v,{v:0,push:0,mt:0,sd:t.s,l0:b.lean||0,lean:0,fast:1,p});Object.assign(p,{x:b.x,z:b.z,h:b.h,sp:0});let H=null,hd=1e9;for(const r of blocks)for(const k of r){const e=Math.max(Math.abs(k.x-p.x),Math.abs(k.z-p.z));if(e<hd){hd=e;H=k}}p.todo={n:'cycle',b:H,v:7.8,t:1e5,esc:1};if(Math.random()<.6)speak(p,'run',.8)};
const c0=B.cycle;B.cycle=function(p,dt,t){const v=p.pedal;if(v&&v.mt<1&&this.climb(p,v,dt)){p.sp=0;p.y=groundY(p.x,p.z);return}if(t.esc&&v)v.v=Math.min(t.v,v.v+2.2*dt);return c0.call(this,p,dt,t)};
{const l0=live;live=function(p,dt,d){const t=p.todo;if(t&&t.n==='bikego')return B.npcGo(p,dt,t);return l0(p,dt,d)}}
const s0=B.step;B.step=function(dt){if(this.I){for(const v of this.loose){const p=v.p,t=p&&p.todo;
    // already on one when it kicks off: they put their head down and go
    if(p&&p.pedal===v&&p.state==='flee'&&!p.rag&&p.up>=1&&t&&t.n==='cycle'&&!(p.legHurt>1)){p.state='life';t.v=8;t.esc=1}}if(G.mode==='play')this.flee(dt)}return s0.call(this,dt)};
}