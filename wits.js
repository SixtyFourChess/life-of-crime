// How passers-by take it when something happens. They have to see or hear it, it takes a moment to sink in, and then everybody does something different:
// freeze, run, get behind a car, get their phone out, jump clear, or go and help whoever is on the floor.
const Wits={hot:{t:-99,x:0,z:0,lv:0},n:0,
  // is this person free to have a reaction of their own?
  free(p){return p.kind==='civ'&&!p.team&&!p.cap&&!p.cuffed&&!p.job&&!p.clerk&&!p.busy&&!p.entering&&!p.ko&&!p.rag&&p.up>=1&&!p.crawl&&!p.row&&!p.lead&&!p.removed&&p.state!=='dead'},
  calm(p){return this.free(p)&&(p.state==='walk'||p.state==='life'||p.state==='chat'||p.state==='sit')},
  // some people are steady and some aren't, and it doesn't change from one minute to the next
  bold(p){return p.bold??(p.bold=cl((p.brave?.35:0)+Math.random()*.75,0,1))},
  set(p,n,t,at,o){p.sit=p.phone=0;tidy(p);p.state='wits';p.wt=Object.assign({n,t,T:t,at:{x:at.x,z:at.z},u:0},o);this.dirty(p)},
  dirty(p){p.sneak=0;p.kneel=0},
  end(p){p.wt=null;this.dirty(p);p.lookP=0;if(p.state!=='dead'&&p.prop==='Phone'&&p.state!=='call'){p.hold(null);p.prop=null}},
  go(p,at,t=R(7,13)){this.end(p);p.sit=p.phone=0;tidy(p);p.state='flee';p.t=t;p.from={x:at.x,z:at.z};p.shaky=1},
  duck(p,at,t=R(4,8)){this.end(p);p.state='cower';p.t=t;p.from={x:at.x,z:at.z};p.shaky=1},
  // what they were frightened of, 0 nothing much, 1 a fight or a smash, 2 blades and blood, 3 guns and bombs
  level(at,r){const W=WEAPONS[G.wi]||{},M=MEL[W.id];if(r>=42||G.time-(G.bang||-99)<1.2)return 3;if(dist(at,player)<6&&!G.car){if(W.clip&&!W.stun||W.nade)return 3;if(M&&!M.small)return 2}return people.some(q=>q.state==='dead'&&q.rag&&dist(q,at)<3)?2:1},
  scare(at,r){const lv=this.level(at,r),loud=lv===3&&r>=24,H=this.hot;if(lv>=2){H.t=G.time;H.x=at.x;H.z=at.z;H.lv=lv}const o={x:at.x,z:at.z};
    for(const p of people){if(p.kind!=='civ'||p.cap||p.team||p.state==='dead'||p.state==='hands'||p.rag||p.state==='fight'||p.job)continue;const d=dist(p,at);if(d>=r||hero(p,at))continue;
      if(p.state==='cower'){p.t=Math.max(p.t,3);continue}
      if(p.state==='flee'){p.t=Math.max(p.t,6);if(p.from&&Math.hypot(p.from.x-o.x,p.from.z-o.z)>5)p.from=o;continue}
      if(p.clerk||p.busy||p.entering){if(p.busy||p.entering)continue;p.sit=p.phone=0;tidy(p);p.state='flee';p.t=R(7,13);p.from=o;continue}
      const w=p.wt&&p.state==='wits'?p.wt:null,sees=d<2.5||clear(p,at);
      // through a wall, only the loud things count
      if(!sees&&!loud&&d>9)continue;
      if(w){if(w.lv>=lv||w.n==='dodge')continue;if(w.n==='cover'){w.t=Math.max(w.t,4);w.at=o;w.lv=lv;continue}}
      this.set(p,'startle',cl(R(.12,.4)+d*.011+(sees?0:.25),.12,.95),o,{lv,sees,d});
      if(lv===3){p.flinch();p.imp(p.x-o.x,p.z-o.z,.25)}}},
  // it has sunk in. Now what?
  decide(p){const w=p.wt,at=w.at,d=dist(p,at),b=this.bold(p),r=Math.random(),g=myGun();
    if(w.lv>=3||w.lv===2&&d<9){
      if(!w.sees&&d>16){if(r<.45)return this.set(p,'look',R(1.2,2.6),at,{lv:w.lv,then:'go'});return this.go(p,at)}
      speak(p,w.lv===3&&r<.45?'gun':'run',.35);
      if(d<15&&r<.2+(1-b)*.16)return this.duck(p,at,R(4,9));
      if(d>5&&r<.62){const c=this.cover(p,at);if(c)return this.set(p,'cover',R(6,13),at,{lv:w.lv,x:c.x,z:c.z,ch:c.c,peek:R(1.5,3.5)})}
      return this.go(p,at)}
    if(w.lv===2)return b>.72&&d>14?this.set(p,'film',R(6,12),at,{lv:2,r:15}):this.go(p,at,R(6,10));
    // a punch-up or a broken window: get out of arm's reach, then have a good look
    if(d<4.5&&b<.35)return this.go(p,at,R(4,7));
    if(d<4.5)return this.set(p,'back',R(1.1,2),at,{lv:1});
    if(d>22||r<.2)return this.set(p,'look',R(1.5,3.5),at,{lv:1});
    if(r<.75-(1-b)*.3)return this.set(p,'film',R(8,17),at,{lv:1,r:R(6,9)});
    if(b<.3)return this.go(p,at,R(4,8));
    this.set(p,'gawp',R(4,9),at,{lv:1})},
  // the far side of the nearest parked or stopped car
  cover(p,at){let best=null,m=11;for(const c of cars){if(c===G.car||c.removed||c.speed>1||c.fire||c.hp<30&&!c.dead||c.top<1.15)continue;const d=dist(c,p);if(d>m||dist(c,at)<6)continue;const s=Math.sin(c.h),k=Math.cos(c.h),ax=at.x-c.x,az=at.z-c.z,A=Math.hypot(ax,az)||1,lx=(ax*k-az*s)/A,lz=(ax*s+az*k)/A,W=c.W+.72,Z=c.L+.7;
      // whichever side or end of it is furthest round from the trouble
      const S=[[-Math.sign(lx||1)*W,cl((p.x-c.x)*s+(p.z-c.z)*k,-c.L*.55,c.L*.55),Math.abs(lx)],[0,-Math.sign(lz||1)*Z,Math.abs(lz)]].sort((a,b)=>b[2]-a[2]);
      for(const[u,v,q0]of S){if(q0<.45)continue;const x=c.x+k*u+s*v,z=c.z-s*u+k*v;if(groundY(x,z)<-.4||shut(x,z)||people.some(q=>q!==p&&q.wt&&q.wt.ch===c&&Math.hypot(q.wt.x-x,q.wt.z-z)<.8))continue;const e=Math.hypot(x-p.x,z-p.z);if(e<m&&Math.hypot(at.x-p.x,at.z-p.z)>e*.7){m=e;best={x,z,c};break}}}
    return best},
  face(p,at,dt,v=6){p.turn(Math.atan2(at.x-p.x,at.z-p.z),v,dt)},
  // the states above, carried out. Returns how far down they are crouching
  step(p,dt,d0,slow){const w=p.wt;if(!w){backToWalk(p);return 0}w.t-=dt;w.u+=dt;const at=w.at,d=dist(p,at),stop=()=>{p.sp=damp(p.sp,0,9,dt)},a=Math.atan2(at.x-p.x,at.z-p.z);p.lookY=a;
    if(w.n==='startle'){stop();if(w.sees||w.u>.25)p.turn(a,w.lv===3?3:5,dt);if(w.t<0)this.decide(p);return w.lv===3&&w.d<16?.4:0}
    if(w.n==='look'){stop();const k=Math.sin(w.u*2.1)*.9;p.lookY=a+k;p.turn(a+k*.5,2.5,dt);if(w.t<0){if(w.then==='go')this.go(p,at,R(6,10));else this.leave(p,at)}return 0}
    if(w.n==='gawp'){stop();this.face(p,at,dt,4);if(!p.act&&Math.random()<dt*.4)shot(p,any(['shrug','look']));if(w.t<0)this.leave(p,at);return 0}
    if(w.n==='back'){p.turn(a,8,dt);const v=1.7*slow;p.sp=damp(p.sp,v,8,dt);p.foot=true;p.lx=-Math.sin(a)*v;p.lz=-Math.cos(a)*v;if(p.move(p.lx,p.lz,dt))w.t-=dt*2;if(w.t<0||d>5.5){if(this.bold(p)>.5)this.set(p,'film',R(6,13),at,{lv:1,r:5});else this.set(p,'gawp',R(3,6),at,{lv:1})}return 0}
    if(w.n==='film'){const o=w.who||player;if(!w.who&&dist(player,at)<14&&!G.car){at.x=player.x;at.z=player.z}this.face(p,at,dt);
      // too close for comfort, or a gun has come out
      if(!w.who&&(myGun()&&d0<20&&!G.car||d0<3&&!player.rag)){this.go(p,o,R(6,10));speak(p,'run',.5);return 0}
      if(d<w.r-1.5){const v=1.3*slow;p.sp=damp(p.sp,v,8,dt);p.foot=true;p.lx=-Math.sin(a)*v;p.lz=-Math.cos(a)*v;p.move(p.lx,p.lz,dt)}else{stop();if(p.prop!=='Phone')carryProp(p,'Phone');p.loop='photo'}if(w.t<0)this.leave(p,at);return 0}
    if(w.n==='cover'){const e=Math.hypot(w.x-p.x,w.z-p.z),c=w.ch;if(c.removed||c.speed>1.5||c.fire||w.u>4&&!w.in){this.go(p,at);return 0}
      if(!w.in){if(e<.6||e<1.6&&(w.st=p.sp<.6?(w.st||0)+dt:0)>.25){w.in=1;p.nv&&(p.nv.path=null)}else{seekTo(p,w.x,w.z,Math.min(p.fl||(p.fl=R(3.6,4.9)),paceOf(p))*slow,dt);return 0}}
      stop();p.sneak=1;this.face(p,at,dt);
      // found
      if(d0<4.5&&!G.car&&clear(p,player)&&dist(at,player)<30){speak(p,'run',.7);if(Math.random()<.25)this.duck(p,player,R(3,6));else this.go(p,player);return 0}
      // up for a look, and back down
      if((w.peek-=dt)<0){w.up=!w.up;w.peek=w.up?R(.6,1.2):R(2,4)}p.sneak=w.up?0:1;
      if(G.time-this.hot.t<3)w.t=Math.max(w.t,3);if(w.t<0){if(d0<18&&myGun())this.go(p,player);else this.set(p,'shaken',R(3,6),at,{lv:0})}return w.up?0:G.time-this.hot.t<1.2?.55:0}
    if(w.n==='shaken'){stop();if(!w.x0){w.x0=1;p.sneak=0;w.h=a+R(-.6,.6)}p.turn(w.h,3,dt);p.lookY=w.h+Math.sin(w.u*1.7)*1.1;if(!p.act&&w.u>.7&&!w.done){w.done=1;shot(p,any(['look','cough','look']))}
      if(w.t<0)this.leave(p,at);return 0}
    if(w.n==='dodge'){const v=w.v*slow;p.sp=damp(p.sp,v,22,dt);p.turn(w.h,16,dt);const hit=p.move(Math.sin(w.h)*p.sp,Math.cos(w.h)*p.sp,dt);if(hit&&w.u>.15||w.t<0){const c=w.c;if(!c||c.removed||c.dead||dist(c,p)>45||Math.random()<.35)this.set(p,'shaken',R(1.5,3.5),at,{lv:0});else{this.set(p,'angry',R(2.2,4),c,{lv:0,c});speak(p,Math.random()<.6?'bump':'mad',.9)}}return 0}
    if(w.n==='angry'){stop();const c=w.c;if(!c.removed){at.x=c.x;at.z=c.z}this.face(p,at,dt,8);p.loop='angry';if(w.t<0||c===G.car&&d<5&&c.speed>4){p.loop=null;this.leave(p,at)}return 0}
    if(w.n==='help')return this.help(p,w,dt,d0,slow);
    backToWalk(p);return 0},
  // over. Walk off the way they'd choose to: away from it, and not dawdling
  leave(p,at){this.end(p);backToWalk(p,R(12,30));p.c=[0,1,2,3].sort((a,b)=>dist(ringSpot(p.b,b),at)-dist(ringSpot(p.b,a),at))[0];if(p.d===1||p.d===3)p.d=Math.random()<.5?1:3;p.hurry=Math.max(p.hurry||0,R(4,9))},
  // on their knees next to somebody who's hurt
  help(p,w,dt,d0,slow){const q=w.who,X=q.rag?q.rag.x[1]:q,e=Math.hypot(X.x-p.x,X.z-p.z);w.at.x=X.x;w.at.z=X.z;
    if(q.removed||G.held===q||w.t<0||!q.rag&&q.state!=='dead'&&q.up>=1&&w.u>1){if(q.helper===p)q.helper=null;this.set(p,'shaken',R(2,4),w.at,{lv:0});return 0}
    if(d0<9&&(myGun()||player.sp>5)&&!G.car&&G.time-this.hot.t<25&&clear(p,player)){q.helper=null;this.go(p,player);speak(p,'run',.6);return 0}
    if(!w.in){if(e<.95){w.in=1;speak(p,'help',.9)||speak(p,'body',.6)}else{seekTo(p,X.x,X.z,Math.min(3.1,paceOf(p))*slow,dt);if(w.u>14)w.t=0;return 0}}
    p.sp=damp(p.sp,0,10,dt);p.turn(Math.atan2(X.x-p.x,X.z-p.z),7,dt);p.lookP=.5;p.kneel=1;p.loop=w.u%7<4.5?'work':null;
    // pressure on it buys time
    if(q.state!=='dead'){if(q.bleed>0){q.bleedR=Math.min(q.bleedR??1,.35);q.bleed-=dt*.6}q.pain=Math.max(0,(q.pain||0)-dt*.5);if(Math.random()<dt*.12)speak(p,'help',.7)}
    else if(w.u>9&&!w.gone){w.gone=1;w.t=Math.min(w.t,R(2,5));speak(p,'body',.7)}
    return 0},
  // a crash, heard and seen
  crash(x,z,v){const at={x,z},r=cl(10+v*1.3,14,38);let n=0;for(const p of people){if(!this.calm(p))continue;const d=dist(p,at);if(d>r||!(d<8||clear(p,at)))continue;if(d<7){this.set(p,'back',R(.9,1.6),at,{lv:1});p.flinch();speak(p,'crash',.5)}else if(n<5&&Math.random()<.65){n++;this.set(p,'startle',R(.2,.6),at,{lv:1,sees:true,d})}else p.glance={x,z,t:G.time+R(1.5,3.5)}}},
  // get out of the way of a car. People looking the other way notice later
  traffic(){const L=[];for(const c of cars){if(c.removed||c.sink>0||c.speed<3.5)continue;L.push(c)}if(!L.length)return;const o=pos();
    for(const p of people){if(p.kind!=='civ'||!this.free(p)||p.state==='wits'&&p.wt&&p.wt.n==='dodge'||p.legHurt||p.dodgeT>G.time)continue;if(dist(p,o)>90)continue;
      for(const c of L){const rx=p.x-c.x,rz=p.z-c.z;if(Math.abs(rx)>45||Math.abs(rz)>45||Math.abs(p.y-c.y)>1.5)continue;const v=c.speed,ux=c.vx/v,uz=c.vz/v,f=rx*ux+rz*uz-c.L;if(f<-.5||f>v*1.5)continue;const l=rx*uz-rz*ux,W=c.W+.55;if(Math.abs(l)>W)continue;
        const t=f/v,see=Math.cos(angd(p.h,Math.atan2(-rx,-rz)))>-.15;
        // roughly when they notice. Not everybody does
        if(t>(see?1.25:.75)*(p.phone?.6:1)*(p.quick||(p.quick=R(.42,1.12))))continue;p.dodgeT=G.time+1.1;if(Math.random()<(p.drunk?.6:p.phone?.3:.12))continue;
        const s=l>=0?1:-1,h=Math.atan2(uz*s,-ux*s),need=W-Math.abs(l)+.35;
        if(t<.55&&v>8&&need/Math.max(t,.05)>3.2){// no time to run: throw themselves clear
          this.end(p);p.sit=p.phone=0;tidy(p);const k=cl(need/Math.max(t,.22),3.5,6.5);p.state='flee';p.t=R(4,7);p.from={x:c.x,z:c.z};p.shaky=1;p.drop(0,0,0,R(.7,1.4),{tone:.2,support:0});if(p.rag){const b=p.y;p.h=h;p.rag.vel((i,y)=>{const u=cl((y.y-b)/1.7,0,1),m=k*lerp(.3,1.75,u);return[Math.sin(h)*m,lerp(3.6,.4,u),Math.cos(h)*m]})}speak(p,'car',.4)||speak(p,'pain',.5)}
        else{this.set(p,'dodge',cl(need/4.6+.12,.3,.75),c,{lv:3,h,v:5.4,c});if(c===G.car)speak(p,'bump',.25)}break}}},
  // twice a second or so: who has seen what, who is hurt and who might help
  t:0,ht:0,tick(dt){if(G.mode==='title'||typeof Cellar!=='undefined'&&Cellar.in)return;if((this.t-=dt)<0){this.t=.1;this.traffic()}if((this.ht-=dt)>0)return;this.ht=.5;const H=this.hot,quiet=G.time-H.t,o=pos();
    // fear spreads: people running at you are a reason to turn round
    const run=people.filter(p=>p.kind==='civ'&&p.state==='flee'&&p.from&&!p.rag&&p.sp>2.2);
    for(const p of people){if(p.wt&&p.state!=='wits')this.end(p);if(!this.calm(p)||dist(p,o)>70)continue;
      if(run.length&&Math.random()<.5){const q=run.find(q=>dist(q,p)<7&&dist(q,q.from)<45);if(q){if(this.bold(p)<.55)this.set(p,'startle',R(.3,.8),q.from,{lv:quiet<8?3:1,sees:false,d:20});else p.glance={x:q.from.x,z:q.from.z,t:G.time+2};continue}}
      // you, up close: covered in it, waving something about, or coming through at a sprint
      const d=dist(p,player);if(!G.car&&d<8&&p.state==='walk'&&!player.rag&&Math.cos(angd(p.h,Math.atan2(player.x-p.x,player.z-p.z)))>.2){if(player.sp>6&&d<5&&!(p.dodge>0)){const a=Math.atan2(p.x-player.x,p.z-player.z);if(Math.cos(angd(player.h,a))>.8){const s=Math.sign(angd(player.h,a))||1;p.dodge=.55;p.dh=player.h+s*1.5;p.glance={x:player.x,z:player.z,t:G.time+2}}}
        else if((player.hp<45||player.bleed>0||player.limp)&&!(p.sawMe>G.time)){p.sawMe=G.time+40;if(Math.random()<.5)this.set(p,'back',R(.8,1.4),player,{lv:1});else p.glance={x:player.x,z:player.z,t:G.time+3}}}}
    // somebody is on the ground. One goes to them once it looks safe
    if(quiet<6)return;let k=0;for(const q of people){if(k>1)break;if(q.removed||G.held===q||q.kind!=='civ'||q.team||q.helpN>1)continue;const down=q.rag&&(q.state==='dead'?q.t>570:q.ko||q.pain>0||q.bleed>0);if(!down)continue;if(q.helper&&!q.helper.removed&&q.helper.wt&&q.helper.wt.who===q)continue;const X=q.rag.x[1];if(Math.hypot(X.x-o.x,X.z-o.z)>60||Math.hypot(player.x-X.x,player.z-X.z)<6&&(myGun()||q.byPlayer)||groundY(X.x,X.z)<-.3)continue;
      let b=null,m=17;for(const p of people){if(p===q||!(this.calm(p)||p.state==='wits'&&this.free(p)&&/film|gawp|shaken/.test(p.wt?.n))||this.bold(p)<.4||p.drunk)continue;const d=Math.hypot(p.x-X.x,p.z-X.z);if(d<m&&clear(p,{x:X.x,z:X.z})){m=d;b=p}}
      if(b){k++;q.helpN=(q.helpN||0)+1;q.helper=b;b.sawB=q;this.set(b,'help',R(22,40),X,{lv:1,who:q})}}},
  // straight after each person's turn
  after(p,was,dt){if(p.kind!=='civ')return;if(p.wt&&p.state!=='wits')this.end(p);
    // done running: get your breath back and look behind you before going on with your day
    if(was==='flee'&&p.state==='walk'&&p.shaky&&this.free(p)){p.shaky=0;this.set(p,'shaken',R(2.5,5.5),p.from||player,{lv:0})}
    if(p.glance&&p.state==='walk'){if(p.glance.t<G.time)p.glance=null;else p.lookY=Math.atan2(p.glance.x-p.x,p.glance.z-p.z)}}};

scare=function(at,r){Wits.scare(at,r)};
{const u0=updatePerson;updatePerson=function(p,dt){const was=p.state;if(p.stagT>0)p.stagT-=dt;u0(p,dt);if(!p.removed)Wits.after(p,was,dt)}}
// a hit interrupts whatever they were doing. Hard ones send them back a few steps, and it takes a moment to get going again
{const h0=hurt;hurt=function(p,dmg,by,kx=0,kz=0,o={}){const n=p.hp,alive=p.state!=='dead';h0(p,dmg,by,kx,kz,o);if(p===player||!alive||p.removed||p.state==='dead')return;const took=n-p.hp;if(took<=0||p.rag)return;const k=cl(took/26,.15,1)*(p.kind==='swat'?.55:p.kind==='civ'?1:.8);p.stagT=Math.max(p.stagT||0,.25+k*.75);p.cool=Math.max(p.cool,.2+k*.55);if(p.react!==undefined)p.react=Math.max(p.react,.15+k*.5);if(p.aimed)p.aimed=0;
  const l=Math.hypot(kx,kz);if(l>.5&&took>6){const v=(o.blunt?3.4:2.1)*k/l;p.kx+=kx*v;p.kz+=kz*v;if(k>.55&&o.blunt&&Math.random()<.3)p.drop(kx*.4,.3,kz*.4,R(.7,1.4),{tone:.5,support:.1})}
  // running on a bad wound: their legs go
  if(!o.blunt&&p.kind==='civ'&&p.hp<35&&Math.random()<.4)p.fadeT=R(3,7)}}
{const s0=suffer;suffer=function(p,dt,d){s0(p,dt,d);if(p.fadeT>0&&!p.rag&&(p.fadeT-=dt)<=0&&p.state!=='dead'){p.drop(0,.1,0,R(2.5,5),{tone:.7,support:.35,brace:true});p.fadeT=p.hp<22?R(5,10):0;speak(p,'pain',.6)}}}
{const d0=Car.prototype.dent;Car.prototype.dent=function(x,z,v,...r){const q=d0.call(this,x,z,v,...r);if(v>6&&!(Wits.cr>G.time)&&dist(this,pos())<70){Wits.cr=G.time+.8;Wits.crash(x,z,v)}return q}}
