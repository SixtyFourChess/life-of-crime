// Things people do with their hands that need to end up in the right place: drink, eat, pick something up, go through a pocket, tie a knot.
// Each one runs on top of whatever the body is already doing and puts the hands exactly where they belong.
const Mv={L:{},T:new T3.Vector3(),H:new T3.Vector3(),W:new T3.Vector3(),Z:new T3.Vector3(0,0,1),
  s:(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},
  go(p,n,o={}){if(p.rag||!this.L[n])return null;return p.mv={n,t:0,d:this.L[n].d,...o}},
  stop(p){const m=p.mv;if(m&&m.d-m.t>.25)m.d=m.t+.25;if(m){m.f=null;m.cut=1}},
  // a place in the world, as the body sees it
  at(p,x,y,z,v=this.T){const c=Math.cos(p.h),s=Math.sin(p.h),a=x-p.x,b=z-p.z;return v.set(a*c-b*s,y-p.y,a*s+b*c)},
  bone(p,n,v){v.setFromMatrixPosition(p.rig[n].matrixWorld);return v},
  head(p){p.root.updateMatrixWorld(true);const v=p.rig.Head.getWorldPosition(this.W);return this.at(p,v.x,v.y+.055,v.z,this.H)},
  rot(p,i,x,y,z){p.rig.b[i].quaternion.multiply(qa.setFromEuler(ea.set(x,y,z)))},
  // down on your haunches, feet where they were
  squat(p,k,lean=.5){if(k<.01)return;const g=p.rig;g.Hips.position.y-=.47*k;g.Hips.position.z-=.1*k;this.rot(p,1,lean*.45*k,0,0);this.rot(p,2,lean*.4*k,0,0);this.rot(p,4,-lean*.3*k,0,0);plantFeet(p)},
  // point what's in the right hand along a direction
  aim(p,x,y,z){const g=p.rig,c=Math.cos(p.h),s=Math.sin(p.h),l=Math.hypot(x,y,z)||1;p.root.updateMatrixWorld(true);g.HandR.getWorldQuaternion(qa).invert();qb.setFromUnitVectors(this.Z,v3.set((x*c+z*s)/l,y/l,(z*c-x*s)/l));g.grip.quaternion.copy(qa.multiply(qb))},
  step(p,dt){const m=p.mv;if(!m)return;if(p.rag||p.state==='dead'||p.removed||p.swim){p.mv=null;return}
    m.t+=dt;const w=this.s(0,.16,m.t)*this.s(0,.24,m.d-m.t);if(w>.001)this.L[m.n].f(p,m,m.t/m.d,w);
    if(m.f&&!m.hit&&m.t>=m.d*(m.on??.5)){m.hit=1;m.f(p)}if(m.t>=m.d){p.mv=null;m.end&&!m.cut&&m.end(p)}}};
{const s=Mv.s,T=Mv.T,hand=(p,e,x,y,z,w,ox=.7,oy=-.6,oz=-.2)=>reach(p,e,T.set(x,y,z),w,e*ox,oy,oz);
Object.assign(Mv.L,{
  // up to the mouth, head back, and down again
  drink:{d:2.3,f(p,m,u,w){const k=s(.06,.26,u)*(1-s(.76,.95,u)),tip=s(.24,.4,u)*(1-s(.66,.78,u)),gl=tip*Math.sin(m.t*13)*.012;Mv.rot(p,5,-.34*tip*w,0,0);Mv.rot(p,4,-.12*tip*w,0,0);const H=Mv.head(p),x=lerp(-.27,H.x-.035,k),y=lerp(H.y-.52,H.y-.05+.075*tip+gl,k),z=lerp(.24,H.z+.235-.02*tip,k);hand(p,-1,x,y,z,w*Math.max(k,.25),.75,-.55,-.1);Mv.aim(p,lerp(0,.035,k),lerp(1,.45-.75*tip,k),lerp(.12,-1,k))}},
  // three bites, chewing in between
  eat:{d:3,f(p,m,u,w){const b=u*3%1,n=Math.min(2,u*3|0),k=s(.1,.38,b)*(1-s(.55,.88,b)),ch=Math.sin(m.t*15)*.02*(1-k);Mv.rot(p,5,(.12*k+ch)*w,0,0);const H=Mv.head(p);hand(p,-1,lerp(-.15,H.x-.02,k),lerp(H.y-.3,H.y-.07,k),lerp(.33,H.z+.165,k),w,.75,-.6,-.1);Mv.aim(p,.3,.75,-.55);if(p.mvBite!==n+m.t*0&&k>.95){p.mvBite=n;if(p===player)Snd.play('soft',.18,{rate:1.7})}}},
  // tipped into the palm and thrown back
  pills:{d:1.7,f(p,m,u,w){const sh=s(.02,.12,u)*(1-s(.3,.4,u)),k=s(.38,.56,u)*(1-s(.78,.95,u)),b=s(.52,.6,u)*(1-s(.7,.85,u));Mv.rot(p,5,-.3*b*w,0,0);const H=Mv.head(p);hand(p,-1,-.07,H.y-.36+Math.sin(m.t*34)*.02*sh,.31,w*(1-k),.7,-.7,-.2);hand(p,1,lerp(.02,H.x+.02,k),lerp(H.y-.42,H.y-.06,k),lerp(.33,H.z+.14,k),w,.75,-.6,-.1)}},
  // bend at the knees, close your hand on it, stand up with it
  take:{d:1.35,f(p,m,u,w){const k=s(.04,.42,u)*(1-s(.6,.98,u)),r=s(.16,.42,u)*(1-s(.56,.8,u)),q=m.at;const D=Math.hypot(q.x-p.x,q.z-p.z);if(m.t<.6&&D>.42&&p.move){const l=1.7/60/Math.max(D,.1);p.move((q.x-p.x)*l*60,(q.z-p.z)*l*60,1/60)}Mv.squat(p,k*w*1.12,1.75);p.root.updateMatrixWorld(true);const v=Mv.at(p,q.x,q.y+.03,q.z);v.z=Math.max(v.z,.2);reach(p,-1,v,r*w,-.7,-.2,-.6);hand(p,1,.22,.62-.12*k,.3,k*w*.85,.8,-.3,-.5)}},
  // through the pockets of somebody lying down: coat, then trousers, then the other side
  pat:{d:3,f(p,m,u,w){const X=m.q.rag&&m.q.rag.x;if(!X)return;const k=s(.0,.14,u)*(1-s(.88,1,u)),n=[1,0,19,0][Math.min(3,u*4|0)],j=Math.sin(m.t*17)*.035,j2=Math.cos(m.t*13)*.03,a=X[n],b=X[n===1?0:1],y=.1;Mv.squat(p,k*w,1.15);reach(p,-1,Mv.at(p,a.x+j,a.y+y+j2*.4,a.z+j2),k*w,-.8,.1,-.5);reach(p,1,Mv.at(p,lerp(a.x,b.x,.45)+j2,lerp(a.y,b.y,.45)+y,lerp(a.z,b.z,.45)+j),k*w,.8,.1,-.5)}},
  // round the wrists twice, thread it, pull it tight
  knot:{d:4.2,f(p,m,u,w){const X=m.q.rag&&m.q.rag.x;if(!X)return;const k=s(0,.12,u)*(1-s(.9,1,u)),leg=u>.62,A=X[leg?11:5],B=X[leg?14:8],cx=(A.x+B.x)/2,cy=Math.max((A.y+B.y)/2,p.y)+.09,cz=(A.z+B.z)/2,v=leg?(u-.62)/.3:u/.6,a=v*Math.PI*4,pull=s(.74,.8,v)*(1-s(.9,1,v)),r=.075*(1-pull);Mv.squat(p,k*w,1.2);const c=Math.cos(p.h),q=Math.sin(p.h),e=.05+.13*pull;reach(p,-1,Mv.at(p,cx-c*e+Math.cos(a)*r*q,cy+Math.sin(a)*r+.05*pull,cz+q*e+Math.cos(a)*r*c),k*w,-.8,.2,-.5);reach(p,1,Mv.at(p,cx+c*e-Math.cos(a)*r*q,cy-Math.sin(a)*r*.6+.02+.05*pull,cz-q*e-Math.cos(a)*r*c),k*w,.8,.2,-.5)}},
  // a fistful of their collar, and the other hand in their pockets
  grab:{d:3.4,f(p,m,u,w){const q=m.q;if(q.rag||q.removed)return;q.root.updateMatrixWorld(true);const a=s(0,.1,u)*(1-s(.92,1,u)),c=Mv.bone(q,'Chest',v4),j=Math.sin(m.t*14)*.02,S=Math.sin(q.h),C=Math.cos(q.h);reach(p,1,Mv.at(p,c.x+S*.13,c.y+.13+j*.3,c.z+C*.13),a*w,.8,-.5,-.1);const h=Mv.bone(q,'Hips',v5),e=u<.52?1:-1,k=a*s(.12,.2,u);reach(p,-1,Mv.at(p,h.x+C*.15*e+S*.09,h.y+.02+j,h.z-S*.15*e+C*.09),k*w,-.8,-.4,-.2);Mv.rot(p,2,.1*a*w,0,0)}},
  // two fingers and no hurry
  dip:{d:2.1,f(p,m,u,w){const q=m.q;if(q.rag||q.removed)return;q.root.updateMatrixWorld(true);const h=Mv.bone(q,'Hips',v5),S=Math.sin(q.h),C=Math.cos(q.h),k=s(.05,.4,u)*(1-s(.74,.96,u));Mv.rot(p,1,.12*w,0,0);Mv.rot(p,2,.1*w,0,0);reach(p,-1,Mv.at(p,h.x-S*.13-C*.1,h.y+.03-.05*s(.4,.6,u),h.z-C*.13+S*.1),k*w,-.8,-.4,-.3)}},
  // the free hand comes out and takes what it's given
  collect:{d:1.1,f(p,m,u,w){const q=m.q;if(q.rag||q.removed)return;q.root.updateMatrixWorld(true);const h=Mv.bone(q,'HandR',v5),k=s(.05,.5,u)*(1-s(.62,1,u));reach(p,1,Mv.at(p,h.x,h.y+.03,h.z),k*w,.8,-.5,-.2)}},
  // the other side of it: into a pocket, out with the wallet, held out at arm's length and shaking
  offer:{d:3.6,f(p,m,u,w){const j=Math.sin(m.t*31)*.007,a=s(.0,.16,u)*(1-s(.36,.42,u)),b=s(.4,.55,u);hand(p,-1,lerp(-.19,-.06,b),lerp(.96,1.2,b)+j,lerp(-.03,.5,b)+j,w*Math.max(a,b),.8,-.4,-.5);if(b>.02&&!m.out){m.out=1;p.hold('It_wallet')}Mv.rot(p,5,.18*w,j*3,0)}},
  // on the bars, a leg over, and settle
  peek:{d:1.2,f(p,m,u,w){Mv.rot(p,5,.35*w,0,0)}},
  sip:{d:3.2,f(p,m,u,w){Mv.L.drink.f(p,m,u,w*.95)}}})}
{const a0=Person.prototype.animate;Person.prototype.animate=function(dt){const r=a0.call(this,dt);const A=this.act;if(this===player&&this.air&&A&&STRIKE[A.name]&&A.name!=='fly'){const h=cl((this.y-groundY(this.x,this.z))*.7,0,.75)*cl(A.t/.15,0,1)*(A.back?cl(A.fade,0,1):1);Mv.rot(this,1,h*.5,0,0);Mv.rot(this,2,h*.5,0,0);Mv.rot(this,4,-h*.4,0,0)}if(this.mv&&!(this.far&&this.fd))Mv.step(this,dt);return r}}

// ---------------------------------------------------------------- robbing somebody takes time, and they get a say in it
const Rob={
  // one thing at a time, from start to finish, and walking off means giving up
  go(k,q,d,o){const p=player;if(G.mug)return;p.act=null;p.loop=null;G.swing=null;G.sneak=k==='dip'&&p.sneak>0;G.mug={k,q,t:0,d,x:p.x,z:p.z,...o};if(o.mv)G.mug.mv=Mv.go(p,o.mv,{q,d});return G.mug},
  say(){const m=G.mug;return`${m.say} ${Math.min(99,m.t/m.d*100|0)}%`},
  stop(why){const m=G.mug;if(!m)return;G.mug=null;Mv.stop(player);m.quit&&m.quit(why)},
  step(dt){const m=G.mug,p=player;if(!m)return;const q=m.q,X=q.rag?q.rag.x[1]:q,dx=X.x-p.x,dz=X.z-p.z,d=Math.hypot(dx,dz),k=ctl();
    if(p.rag||p.state==='dead'||G.mode!=='play'||G.car||p.swim||q.removed||G.entering)return this.stop('lost');
    m.t+=dt;if(!m.far&&(d>(m.r||1.9)||m.t>.35&&Math.hypot(k.f,k.s)>.3&&(m.floor||m.k!=='dip')))return this.stop('walked');
    if(m.floor){p.turn(Math.atan2(dx,dz),9,dt);p.wx=p.wz=0;p.sp=0;if(d>.72&&m.t<.8)p.move(dx/d*1.5,dz/d*1.5,dt);else if(d<.5)p.move(-dx/d*.9,-dz/d*.9,dt)}
    else if(m.k!=='dip')p.turn(Math.atan2(dx,dz),8,dt);
    if(m.tick&&m.tick(dt)===false)return;if(m.t>=m.d){G.mug=null;m.done()}},
  // the word is out for a while after you've done it in front of people
  start(q){const p=player,arm=Fear.held(),behind=Math.cos(angd(q.h,Math.atan2(p.x-q.x,p.z-q.z)))<-.1;G.dance=false;if(G.mug)return;if(q.robbed)return toast('They\'ve got nothing left');
    if(q.state==='fight'&&!q.rag)return toast('Put them down first');if(q.rag)return this.floor(q);
    if(!arm&&behind&&(q.state==='walk'||q.state==='sit'||q.state==='chat'||q.state==='life')&&!q.clerk)return this.dip(q);
    if(arm)return this.holdup(q,arm);return this.grab(q)},
  bolt(q){if(q.removed||q.state==='dead'||q.rag)return;q.mv&&Mv.stop(q);if(q.gun==='It_wallet')q.hold(null);q.state='flee';q.t=14;q.hands=0;q.from={x:player.x,z:player.z}},
  // hands up, wallet out. They do it at their own speed, and everybody else is already running
  holdup(q,arm){tidy(q);q.sit=q.phone=0;q.state='hands';q.t=9;q.calm=0;Chat.me('p_rob');speak(q,arm==='gun'?'mug':'sawblade');crime('Mugging',250,.9,q);scare(player,15);
    const nervy=Math.random()<(arm==='gun'?.07:.16),more=lootOf(q).length>0&&Math.random()<.7,big2=more&&lootOf(q).slice().sort((a,b)=>b[1]-a[1])[0][0],wr=more&&!/phone|tablet/i.test(big2);q.shaky=1;let sh=0;const drop=()=>{if(!q.removed&&/^(It_|Phone)/.test(q.gun||''))q.hold(null)};
    this.go('hold',q,more?7.9:4.4,{say:'Robbing',r:arm==='gun'?4.2:2.5,tick:()=>{const m=G.mug;q.t=6;q.state='hands';q.turn(Math.atan2(player.x-q.x,player.z-q.z),7,1/60);q.sp=0;if(arm==='gun')aimT=Math.max(aimT,.6);
      if(nervy&&m.t>1.1){G.mug=null;Mv.stop(player);speak(q,'run');toast('They made a run for it','crime');this.bolt(q);return false}
      if(!sh&&m.t>.9){sh=1;Mv.go(q,'offer',{d:3.7});Snd.at=[q.x,q.z];Snd.play('cloth',.6)}
      if(sh===1&&m.t>3){if(dist(q,player)>1.75){m.t=3;m.say='Step in and take it';m.wait=(m.wait||0)+1/60;if(q.mv)q.mv.t=Math.min(q.mv.t,2.6);return}m.say='Robbing';sh=2;Mv.go(player,'collect',{q,f:drop})}
      if(more&&sh===2&&m.t>4.2){sh=3;m.say=wr?'"And that. Take it off"':'"And the phone"';Mv.go(q,'give2',{prop:wr?'It_watch':'Phone',wrist:wr});Snd.at=[q.x,q.z];Snd.play('cloth',.5)}
      if(sh===3&&m.t>6.5){if(dist(q,player)>1.75){m.t=6.5;m.say='Step in and take it';if(q.mv)q.mv.t=Math.min(q.mv.t,2.2);return}m.say='Robbing';sh=4;Mv.go(player,'collect',{q,f:drop})}},
      quit:()=>this.bolt(q),done:()=>{q.robbed=true;const c=q.cash|0,L=lootOf(q);q.cash=0;haul(c,pocket(L,more?1:0),'They hand over');speak(q,'mug',.5);drop();if(Math.random()<.45){q.state='cower';q.t=R(8,14);q.from={x:player.x,z:player.z}}else{q.state='hands';q.t=R(.8,1.8)}save()}})},
  // no weapon: get hold of them and take it. Plenty of people won't have that
  grab(q){tidy(q);q.sit=q.phone=0;if(provoke(q,.85)){toast('They want a fight!');return crime('Mugging',250,.9,q)}
    Chat.me('p_rob');speak(q,'mug');crime('Mugging',250,.9,q);scare(player,9);q.state='hands';q.t=8;let sw=0;const str=Phys.of(q).str,me=Fit.d().str+Fit.d().box*.5,slip=cl(.24+(str-me)*.006,.05,.6);
    this.go('grab',q,3.6,{mv:'grab',say:'Going through their pockets',r:1.75,tick:dt=>{const m=G.mug;q.t=6;q.state='hands';q.hands=Math.min(q.hands,.45);q.sp=0;q.turn(Math.atan2(player.x-q.x,player.z-q.z),7,dt);const dx=q.x-player.x,dz=q.z-player.z,d=Math.hypot(dx,dz)||1;if(d>.72)player.move(dx/d*2.2,dz/d*2.2,dt);
      if((sw-=dt)<0){sw=R(.35,.8);q.imp(R(-3,3),R(-3,3),.7);Snd.at=[q.x,q.z];Snd.play('cloth',.5)}if(m.t>1.4&&!m.rolled){m.rolled=1;if(Math.random()<slip){G.mug=null;Mv.stop(player);q.imp((q.x-player.x)*5,(q.z-player.z)*5,1);player.imp((player.x-q.x)*5,(player.z-q.z)*5,1);Snd.play('cloth',1);toast('They tore themselves loose','crime');this.bolt(q);return false}}},
      quit:()=>this.bolt(q),done:()=>{q.robbed=true;const c=q.cash|0,L=lootOf(q);q.cash=0;haul(c,pocket(L,1),'You take');q.imp((q.x-player.x)*6,(q.z-player.z)*6,1);this.bolt(q);save()}})},
  // out of a back pocket. Creep up, keep pace, and hope
  dip(q){const wary=this.hot>G.time;const ch=cl((G.sneak||player.sneak?.82:.5)+(LF.dips||0)*.004-(wary?.3:0)-(q.sp<.3?.06:0),.12,.93),ok=Math.random()<ch;
    this.go('dip',q,2.2,{mv:'dip',say:'Lifting their wallet',r:1.45,tick:dt=>{const m=G.mug,s=Math.sin(q.h),c=Math.cos(q.h),x=q.x-s*.62-c*.16,z=q.z-c*.62+s*.16;if(player.act&&player.act.root)return;const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);if(d>.05&&d<1.4)player.move(dx/d*Math.min(d*6,2.4),dz/d*Math.min(d*6,2.4),dt);player.turn(q.h,9,dt);
      if(m.t>1.35&&!ok){G.mug=null;Mv.stop(player);this.hot=G.time+45;q.turn(q.h+Math.PI,9,.2);speak(q,'mad');toast('They felt that','crime');crime('Pickpocketing',90,.5,q);if(!provoke(q,.7)){q.state='flee';q.t=9;q.from={x:player.x,z:player.z}}return false}},
      quit(){},done:()=>{q.robbed=true;LF.dips=Math.min(80,(LF.dips||0)+1);feat('stealth');const L=lootOf(q),c=q.cash|0;if(c>3&&(Math.random()<.6||!L.length)){q.cash=0;haul(c,[],'Lifted a wallet')}else haul(0,pocket(L,1),'Lifted');addXp(4);save()}})},
  // on the floor and not going to argue
  floor(q){this.go('pat',q,3,{mv:'pat',floor:1,say:'Checking their pockets',r:2.3,tick:()=>{q.downT=Math.max(q.downT,1.2)},done:()=>{q.robbed=true;const c=q.cash|0,L=q.kind==='civ'||q.team?lootOf(q):[];q.cash=0;haul(c,pocket(L),'In their pockets');if(armed(q)&&!outCold(q)&&q.state!=='dead'){q.wep=null;q.hold(null)}if(q.kind==='civ')crime('Robbing someone who can\'t fight back',60,.5,q);save()}});Snd.play('cloth',.8)},
  // wrists, then ankles
  tie(q){if(LF.ties<1)return toast('You need zip ties. Any corner shop sells them.');this.go('knot',q,4.4,{mv:'knot',floor:1,say:'Tying them up',r:2.3,tick:()=>{const m=G.mug;q.downT=Math.max(q.downT,2);if(!m.z&&m.t>2){m.z=1;Snd.play('zip',1)}if(m.z===1&&m.t>3.9){m.z=2;Snd.play('zip',1)}},done:()=>this.tied(q)});Snd.play('cloth',.9)},
  tied(q){LF.ties--;seenBy.not=q;const saw=seenBy();seenBy.not=null;const cold=outCold(q);tidy(q);Object.assign(q,{cap:Object.assign(newCap(q),{lay:1,lead:false,p:q}),lead:false,job:true,brave:false,state:'captive',phone:0,sit:0,wep:null,team:null,yield:0,tied:1});q.hold(null);LF.c++;this.bind(q);
    if(saw)crime('Kidnapping',900,3.4,q);else{addXp(20);toast('Nobody saw that','good')}toast(`${q.cap.n} is tied. ${cold?'Out cold, for now. ':''}Pick them up and get them into a car, or down a basement`)},
  // wrists behind the back and ankles together, for as long as they're on the floor
  bind(q){const r=q.rag;if(!r||r.bound)return;r.bound=1;r.rg=r.rg.filter(([a,b])=>!(a===5&&b===8||a===11&&b===14||a===15&&b===16||b===0&&(a===5||a===8)));r.rg.push([5,8,.07,.13],[11,14,.11,.15],[15,16,.09,.14],[5,0,.16,.27],[8,0,.16,.27],[10,13,.15,.24]);r.wake()},
  // somebody tied up and lying there: they stay where you put them, and when they come round they make a noise about it
  lies(p,dt){const c=p.cap;if(!c||!c.lay||c.seat||p.state==='dead'||p.removed)return;p.tied=1;if(!p.rag){if(p.up<1||p===G.held)return;p.drop(0,0,0,99,{tone:.1,support:0})}this.bind(p);p.downT=99;p.x=p.rag.x[0].x;p.z=p.rag.x[0].z;p.yT=0;if(outCold(p)||p===G.held)return;
    c.awake=(c.awake||0)+dt;if((c.sq=(c.sq||1)-dt)<0){c.sq=R(.8,2.6);p.rag.kick(any([11,14,10,13]),R(-3.4,3.4),R(.5,2.8),R(-3.4,3.4));p.rag.kick(any([1,2,5]),R(-1.6,1.6),R(0,1.4),R(-1.6,1.6));if(Math.random()<.3){speak(p,'beg');if(!G.nocops&&seenByAny(p)&&!(c.see>G.time)){c.see=G.time+12;crime('Kidnapping',200,1.6,p)}}}
    if(c.awake>150&&dist(p,player)>25){toast(`${c.n} worked their hands loose`,'crime');untie(p);p.downT=.6;crime('Kidnap victim escaped',250,2.2,p)}}};
frisk=p=>Rob.floor(p);
tieUp=p=>Rob.tie(p);
// only somebody who's out cold
tieable=function(){if(G.duty||G.mug)return null;let b=null,r=1.9;for(const p of people)if((p.kind==='civ'&&!p.cap&&!p.clerk||p.team==='crook'&&!p.cuffed)&&p.state!=='dead'&&p.rag&&outCold(p)){const X=p.rag.x[0],d=Math.hypot(X.x-player.x,X.z-player.z);if(d<r){r=d;b=p}}return b};
// lost a leg: nobody walks or crawls away from that. They lie where they fell, holding it, getting weaker, until it's over
Rob.bleedOut=function(p,dt){if(!p.rag){if(p.entering||p.x!==p.x)return;p.drop(0,0,0,99,{tone:.35,support:0})}if(!p.rag)return;p.downT=99;p.sit=0;p.bleedT=(p.bleedT||0)+dt;const w=cl(1-p.bleedT/26,0,1),X=p.rag.x,O=p.rag.o,ls=p.lost||{};if(!p.rag.asleep){let a=0,b=1e-4;for(let i=1;i<X.length;i++)if(!ls[i]){const x=X[i].x-X[0].x,z=X[i].z-X[0].z;a+=z*(X[i].x-O[i].x-X[0].x+O[0].x)-x*(X[i].z-O[i].z-X[0].z+O[0].z);b+=x*x+z*z}const k=a/b*.4;for(let i=1;i<X.length;i++)if(!ls[i]){O[i].x+=k*(X[i].z-X[0].z);O[i].z-=k*(X[i].x-X[0].x)}}if((p.wrT=(p.wrT||.4)-dt)<0&&w>.05&&!(p.ko>G.time)){p.wrT=R(1.2,3)+(1-w)*3;if(Math.random()<.34)speak(p,w>.45?'pain':'beg',.9)}};
{const u0=updatePerson;updatePerson=function(p,dt){const r=u0(p,dt);if(p.noLeg&&p!==player&&p.state!=='dead'&&!p.removed&&p!==G.held&&!(p.cap&&p.cap.seat))Rob.bleedOut(p,dt);if(p.cap&&p.cap.lay)Rob.lies(p,dt);return r}}
{const t0=untie;untie=function(p){p.cap&&(p.cap.lay=0);if(p.rag){p.rag.bound=0;p.downT=.6}return t0(p)}}
