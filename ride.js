// Getting in and out of cars, and getting other people out of them. Everybody uses this: you, drivers, police, cab fares.
// The body is posed by hand here: hips follow a path through the doorway, feet step over the sill, hands go where they're needed.
const ease=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hq=[...Array(7)].map(()=>new T3.Quaternion()),hv=[...Array(12)].map(()=>new T3.Vector3()),wq=new T3.Vector3(),wr=new T3.Vector3();
const toP=(p,q,o=wr)=>{const x=q.x-p.x,z=q.z-p.z,c=Math.cos(p.h),s=Math.sin(p.h);return o.set(x*c-z*s,q.y-p.y,x*s+z*c)}; // world to the person's own space
// put an ankle somewhere, knee toward the pole, foot flat. hip bone 14 is the left leg, 17 the right
function legReach(p,o,t,w,px,py,pz){if(w<.01)return;const B=p.rig.b,rs=p.rig.rest,off=(i,j,q,v)=>v.set(rs[i][0]-rs[j][0],rs[i][1]-rs[j][1],rs[i][2]-rs[j][2]).applyQuaternion(q),T=hv[10].copy(t);
  const Q0=hq[0].copy(B[0].quaternion),S=hv[0].copy(p.rig.Hips.position).add(off(o,0,Q0,hv[1])),Qu=hq[1].copy(Q0).multiply(B[o].quaternion),K=hv[2].copy(S).add(off(o+1,o,Qu,hv[1])),Ql=hq[2].copy(Qu).multiply(B[o+1].quaternion),A=hv[3].copy(K).add(off(o+2,o+1,Ql,hv[1]));
  const a=S.distanceTo(K),b=K.distanceTo(A),d1=hv[4].subVectors(K,S).divideScalar(a),d2=hv[5].subVectors(A,K).divideScalar(b),dir=hv[6].subVectors(T,S),d=cl(dir.length(),Math.abs(a-b)+.05,a+b-.004);dir.normalize();
  const pole=hv[7].set(px,py,pz);pole.addScaledVector(dir,-pole.dot(dir)).normalize();const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),n1=hv[8].copy(dir).multiplyScalar(x).addScaledVector(pole,h).divideScalar(a),n2=hv[9].copy(dir).multiplyScalar(d).addScaledVector(n1,-a).divideScalar(b);
  const D=hq[3].setFromUnitVectors(d1,n1);d2.applyQuaternion(D);const Qu2=hq[4].copy(D).multiply(Qu),D2=hq[5].setFromUnitVectors(d2,n2).multiply(D),Ql2=hq[6].copy(D2).multiply(Ql);
  B[o].quaternion.slerp(hq[3].copy(Q0).invert().multiply(Qu2),w);B[o+1].quaternion.slerp(hq[3].copy(Qu2).invert().multiply(Ql2),w);B[o+2].quaternion.slerp(hq[3].copy(Ql2).invert(),w*.9)}
// where the ankles end up when this person is sitting, measured from the hips
function seatFeet(p,mode){const g=p.rig,k='sf'+mode;if(g[k])return g[k];const Q=seatedQ[mode],r=g.rest,f=o=>{const v=(i,j)=>new T3.Vector3(r[i][0]-r[j][0],r[i][1]-r[j][1],r[i][2]-r[j][2]),q=Q[0].clone(),a=v(o,0).applyQuaternion(q);q.multiply(Q[o]);a.add(v(o+1,o).applyQuaternion(q));q.multiply(Q[o+1]);return a.add(v(o+2,o+1).applyQuaternion(q))};return g[k]={14:f(14),17:f(17)}}
// u: 0 standing in the open doorway, 1 sitting down. side: 0 driver's door, 1 passenger's
const BZ=(a,b,c,d,t)=>{const m=1-t;return a*m*m*m+3*b*m*m*t+3*c*m*t*t+d*t*t*t};
function seatPose(p,c,side,u,dt=0,mode=side,sx){const o=(side?1:-1)*SD,S=c.D.seat,W=c.W,g=p.rig,B=g.b,Q=seatedQ[mode],z0=S[2]+.14;if(sx===undefined)sx=side?-S[0]:S[0];p.sp=0;p.lookY=null;p.loop=null;p.animate(dt);
  const hs=g.Hips.position.y,ox=g.Hips.position.x*(1-ease(0,.35,u)),oz=g.Hips.position.z*(1-ease(0,.35,u)),st=c.at(o*(W+.36),0,z0,wq),gy=groundY(st.x,st.z)-c.y,low=Math.max(0,1.62-c.top)*.5;
  const X=BZ(o*(W+.36),o*(W+.1),o*Math.max(.32,Math.abs(sx)+.16),sx,u),Y=BZ(hs+gy,hs+gy-.1-low,S[1]+.2,S[1],u),Z=BZ(z0,z0+.02,S[2]+.05,S[2],u),yw=-o*.55*(1-ease(.02,.5,u));
  const wp=c.at(X,Y,Z,wq),hy=wp.y;p.x=wp.x;p.z=wp.z;p.y=c.y+gy*(1-ease(.2,.6,u));p.h=c.h+yw;p.root.position.set(p.x,p.y,p.z);p.root.rotation.set(0,p.h,0);g.Hips.position.set(ox,hy-p.y,oz);
  const ks=ease(.35,.97,u),ka=ease(.4,.92,u),kl=ease(.1,.9,u),b=Math.sin(Math.PI*cl(u*1.02,0,1)),bn=b*(1+low*1.2);for(let i=0;i<20;i++)B[i].quaternion.slerp(Q[i],i<6?ks:i<14?ka:kl);
  // bend at the waist, tuck the head under the roof, lean in
  const M=(i,x,y,z)=>B[i].quaternion.multiply(qa.setFromEuler(ea.set(x,y,z)));M(0,.16*bn,0,o*.14*b);M(1,.24*bn,0,o*.1*b);M(2,.22*bn,0,o*.08*b);M(4,.2*bn,0,o*.1*b);M(5,.12*bn,0,0);
  const F=seatFeet(p,mode),sill=DOOR[c.D.m].o[0][1]+.13,foot=(leg,sxx,szz,k,w)=>{const f=F[leg],ax=o*(W+sxx),az=z0+szz,ay=gy+g.rest[16][1],bx=sx+f.x,by=S[1]+f.y,bz=S[2]+f.z,y=lerp(ay,by,k)+Math.max(.1,sill+.1-(ay+by)/2)*4*k*(1-k);legReach(p,leg,toP(p,c.at(lerp(ax,bx,k),y,lerp(az,bz,k),wq)),w,0,.35,1)};
  const inn=o>0?17:14,out=o>0?14:17,w0=ease(0,.1,u),w1=1-ease(.93,1,u);foot(inn,.2,.12,ease(.08,.46,u),w0*w1);foot(out,.5,-.05,ease(.58,.95,u),w0*w1);
  p.root.updateMatrixWorld(true);return p}
const lean=(p,x,y=0,z=0)=>{const B=p.rig.b;for(const[i,k]of[[1,.4],[2,.35],[3,.25]])B[i].quaternion.multiply(qa.setFromEuler(ea.set(x*k,y*k,z*k)))};
// a hand on a spot in the world. s: 1 left, -1 right
function grab(p,s,q,w=1,ex=.6,ey=-.8,ez=-.2){if(w<.02)return;const t=toP(p,q);reach(p,s,t,w,ex*s,ey,ez);(s>0?p.rig.HandL:p.rig.HandR).scale.setScalar(1+.034*w);if(s>0)p.lh0=undefined;else p.rh0=undefined}
const handle=(c,side)=>{const D=DOOR[c.D.m];return c.onDoor(side,c.W-.01,D.hy,D.o[0][0]+.13,wq)},pullIn=(c,side)=>{const D=DOOR[c.D.m];return c.onDoor(side,c.W-.16,D.hy-.03,D.o[0][0]+.42,wq)},topOf=(c,side)=>{const D=DOOR[c.D.m];return c.onDoor(side,c.W-.06,Math.min(D.hy+.12,1.35),D.o[0][0]+.3,wq)};

// ---------------------------------------------------------------- the steps
function ride(p,c,side,dir,o={}){const e={p,c,side,dir,st:dir==='in'?'go':'latch',t:0,tot:0,u:dir==='in'?0:1,v:4.3,rate:1,...o};if(p.entering&&p.entering.quit)p.entering.quit();p.entering=e;p.act=null;p.sit=p.phone=0;p.loop=null;p.prop=null;p.guard=0;
  if(p===player){G.entering=e;aimT=0;p.aim=0;G.swing=null;G.sneak=false}if(!(p===player&&G.wi&&dir==='in'))p.hold(null);
  if(dir==='out'){p.carry=0;seatPose(p,c,side,1,0,e.mode);p.root.visible=true}return e}
function quitRide(p,fell){const e=p.entering;if(!e)return;p.entering=null;if(p===player){G.entering=null;p.hold(G.wi?WEAPONS[G.wi].id:null);if(e.vic&&!e.vic.rag&&!e.vic.removed){e.vic.entering=null}}if(fell)p.noCar=G.time+.9;p.crouch=0;p.h=p.h%(Math.PI*2);if(e.quit)e.quit(fell)}
const endRide=e=>{const p=e.p;p.entering=null;if(p===player)G.entering=null;if(e.done)e.done(p)};
// the way round a parked car without walking through it. l and T are [sideways, forwards]
function wayRound(c,l,T){const X=c.W+.2,Z=c.L+.2,hit=(a,b)=>{let t0=0,t1=1;for(const[p0,d,m]of[[a[0],b[0]-a[0],X],[a[1],b[1]-a[1],Z]]){if(Math.abs(d)<1e-6){if(Math.abs(p0)>=m)return false;continue}let u=(-m-p0)/d,v=(m-p0)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>=t1)return false}return true},len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(!hit(l,T))return T;const K=[[X+.32,Z+.3],[X+.32,-Z-.3],[-X-.32,Z+.3],[-X-.32,-Z-.3]].filter(k=>len(k,l)>.3);let best=null,bd=1e9;for(const a of K){if(hit(l,a))continue;if(!hit(a,T)){const d=len(l,a)+len(a,T);if(d<bd){bd=d;best=a}}else for(const b of K)if(b!==a&&!hit(a,b)&&!hit(b,T)){const d=len(l,a)+len(a,b)+len(b,T);if(d<bd){bd=d;best=a}}}return best||T}
const roomAt=(c,side)=>{const q=c.at((side?1:-1)*SD*(c.W+.45),0,c.D.seat[2]+.1,new T3.Vector3()),x=q.x,z=q.z;pushOut(q,.3);return Math.hypot(q.x-x,q.z-z)<.16};
function stepRide(p,dt){const e=p.entering;if(e.st==='held')return;const c=e.c,me=p===player,o=(e.side?1:-1)*SD,S=c.D.seat,W=c.W,zr=DOOR[c.D.m].o[0][0],hs=(e.side?1:-1)*SD,k=me?ctl():null,mv=me&&Math.hypot(k.f,k.s)>.1;e.t+=dt;e.tot+=dt;const next=s=>{e.st=s;e.t=0;e.sh=0};
  if(c.ai?.mode==='traffic')c.ai.pause=Math.max(c.ai.pause||0,.6);
  if(p.rag||p.state==='dead'||c.removed||c.dead||me&&G.mode!=='play'||(e.st==='go'?c.speed>11||dist(c,p)>9||e.tot>(me?7:14):c.speed>3.2&&e.st!=='shut'))return quitRide(p);
  if(!mv)e.free=true;if(mv&&e.free&&(e.st==='go'||e.st==='gun'&&!e.vic||e.st==='open'&&!e.did))return quitRide(p);
  if(p.kx||p.kz)p.kx=p.kz=0;
  if(e.st==='go'){const armed=me&&WEAPONS[G.wi].clip&&(c.driver||c.corpse&&0),open=c.open(e.side)>.4,T=armed?[o*(W+1.6),S[2]+.05]:open?[o*(W+.4),S[2]+.1]:[o*(W+.44),zr-.12],l=c.rel(p),n=wayRound(c,l,T),end=n===T,q=c.at(n[0],0,n[1],wr),dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||.01,v=end?Math.min(e.v,.7+d*4):e.v;
    p.sp=damp(p.sp,Math.min(v,d/Math.max(dt,.01)*.6),10,dt);if(d>.1){p.turn(Math.atan2(dx,dz),12,dt);p.x+=dx/d*p.sp*dt;p.z+=dz/d*p.sp*dt;pushOut(p,.3)}p.y=damp(p.y,groundY(p.x,p.z),14,dt);p.animate(dt);
    if(end&&(d<.2||e.tot>4&&d<.7)&&c.speed<.5){if(c.driver&&me&&armed)next('gun');else if(!me&&(c.driver&&e.side===0||c===G.car&&!e.fare))quitRide(p);else{e.x0=p.x;e.z0=p.z;next('open')}}return}
  const face=c.h-o*(Math.PI/2-.4);
  // ---- gun in their face: they do the getting out
  if(e.st==='gun'){p.sp=0;p.turn(Math.atan2(c.at(S[0],0,S[2],wr).x-p.x,wr.z-p.z),12,dt);p.aim=damp(p.aim,1,12,dt);p.aimP=-.22;p.animate(dt);
    if(!e.vic&&e.t>.34){if(Math.random()<.1&&c.ai?.mode==='traffic'){c.ai.pause=0;c.ai.scared=9;Talk.say({x:c.x,z:c.z,y:c.y,rig:{h:1.6}},'Not today!',1.6);quitRide(p);return}
      e.vic=getOut(c,v=>{v.state='flee';v.t=11;v.fl=3.9;v.side=.12*o;const q=c.at(o*(W-.3),0,S[2]+3,wr);v.from={x:q.x,z:q.z};v.h=c.h+Math.PI-o*.3;v.sp=1.5},0,{rate:1.25,up:true});if(e.vic){speak(e.vic,'yield');jacked(c,e.vic)}c.ai=null}
    const v=e.vic;if(v&&(v.removed||v.rag||!v.entering&&Math.hypot(v.x-c.at(o*(W+.36),0,S[2]+.14,wr).x,v.z-wr.z)>1||e.t>4.5)){p.aim=0;p.hold(null);e.vic=null;next('go');e.tot=0}return}
  if(me&&p.gun)p.hold(null);
  // ---- handle, pull, step round the edge of the door
  if(e.st==='open'){const was=c.open(e.side)>.4&&!e.did,R0=.2;if(was){e.did=true;e.t=Math.max(e.t,.5)}
    if(me&&!c.mine&&c.parked&&!c.job&&!was&&c.lock===undefined)c.lock=Lot.sec(c)>0;
    if(c.lock&&!(c.smashed&1<<e.side)&&!e.did){ // it's locked: work it open if you've got something for that, or rattle it, then the elbow
      if(me&&!c.mine){const r=Lot.pick(c,e,dt);if(r==='open'){e.t=.05;return}if(r){p.sp=0;p.turn(c.h-o*Math.PI/2,12,dt);p.animate(dt);lean(p,.16+.03*Math.sin(e.t*7));handle(c,e.side);wq.x+=Math.sin(e.t*13)*.02;wq.y+=.05+Math.sin(e.t*9)*.015;grab(p,hs,wq,.9);return}}
      p.sp=0;p.turn(c.h-o*Math.PI/2,12,dt);const w=ease(0,.18,e.t)*(1-ease(.5,.62,e.t));p.animate(dt);lean(p,.12);if(w>.02){handle(c,e.side);wq.x+=Math.sin(e.t*46)*.012;grab(p,hs,wq,w)}if(e.t>.24&&!e.r1){e.r1=1;c.creak()}if(e.t>.42&&!e.r2){e.r2=1;c.creak()}
      if(e.t>.6&&!e.el){e.el=1;p.play('hook',1.5,.06);p.act.root=true;p.tgt=null}if(e.t>.8&&c.smash(e.side)){c.alarm=R(9,15);G.shake=Math.max(G.shake,.1);jacked(c);scare(c,12);e.t=.05;c.lock=false}return}
    if(e.t>R0&&!e.did){e.did=true;c.swing(e.side,1,me?7.5:5.5);if(me&&!c.mine&&!c.driver&&!c.corpse)jacked(c)}
    const m=ease(.24,.62,e.t),q=c.at(o*(W+.36+.12*Math.sin(m*Math.PI)),0,S[2]+.14,wr);p.sp=m>0&&m<1?.9:0;p.x=lerp(e.x0,q.x,m);p.z=lerp(e.z0,q.z,m);p.y=damp(p.y,groundY(p.x,p.z),14,dt);p.turn(m>.5?c.h-o*.55:face,m>.5?9:12,dt);p.animate(dt);const w=ease(0,R0*.9,e.t)*(1-ease(.4,.6,e.t));if(w>.02&&!was){lean(p,.16*w);grab(p,hs,handle(c,e.side),w)}
    if(e.t>.62){if(me&&e.side===0&&(c.driver||c.corpse))next('yank');else if(me&&e.side===1&&c.driver){next('yank')}else{e.u=0;next('sit')}}return}
  // ---- hands on their collar and out they come
  if(e.st==='yank'){const N=e.side?c.at(-S[0]*.2+.1*SD,S[1]+.52,S[2]+.02,hv[11]):c.at(S[0]-.06*SD,S[1]+.52,S[2]+.02,hv[11]);if(!e.vic){const dead=!c.driver&&!!c.corpse,v=e.vic=seated(c,dead);e.dead=dead;if(!dead){speak(v,'jack');if(c.fare){const f=c.fare;c.fare=null;const w=ride(newRider(c,f,c.x,c.z),c,e.side?0:1,'out',{rate:1.2,done(q){q.state='flee';q.t=10;q.from={x:p.x,z:p.z}}})}}c.ai=null;c.vx=c.vz=0;if(!dead)jacked(c,v)}
    const v=e.vic,t=e.t,a=ease(.3,.98,t),bx=o*lerp(W+.42,W+1.12,a),bz=S[2]+.14+.34*a,q=c.at(bx,0,bz,wr);p.sp=a>0&&a<1?-1.2:0;p.lx=p.lz=0;p.x=damp(p.x,q.x,16,dt);p.z=damp(p.z,q.z,16,dt);p.y=damp(p.y,groundY(p.x,p.z),14,dt);p.turn(c.h-o*(Math.PI/2)+o*.9*ease(.62,1,t),13,dt);p.sp=Math.abs(p.sp);p.animate(dt);lean(p,.62*ease(0,.26,t)*(1-ease(.3,.62,t))-.22*ease(.4,.75,t)*(1-ease(.95,1.15,t)));
    if(v.removed)return next('sit');
    if(t<.3){if(!v.rag)seatPose(v,c,0,1,dt,e.dead?2:0);v.rig.ShoulderR.getWorldPosition(N)}
    else{if(!v.rag&&!e.let){v.entering=null;v.noCar=G.time+1.15;v.root.updateMatrixWorld(true);const say=v.sayT;v.drop(0,0,0,e.dead?99:R(.9,1.5),{tone:e.dead?.05:.7,support:0});if(e.dead){v.downT=99}v.rag.pins=[[1,V(),.22],[o>0?3:6,V(),.3],[o>0?5:8,V(),.12]];e.n0=v.rag.x[1].clone();Snd.play('cloth',1.1);Snd.play('oof',.8)}
      if(v.rag&&!e.let){const m=ease(.3,.86,t),y=groundY(p.x,p.z)-c.y,A=e.n0,M=c.at(o*(W+.34),Math.min(1.12,c.top-.3)+y,S[2]+.02,hv[1]).clone(),E=c.at(o*(W+1.0),.98+y,S[2]-.62,hv[1]),n=1-m;for(const[i,T]of v.rag.pins){T.set(A.x*n*n+2*M.x*m*n+E.x*m*m,A.y*n*n+2*M.y*m*n+E.y*m*m,A.z*n*n+2*M.z*m*n+E.z*m*m);if(i===6||i===3)T.y-=.06;if(i===8||i===5)T.y+=.02}
        v.noCar=G.time+.35;N.copy(v.rag.x[o>0?3:6]);
        if(t>.9){e.let=true;v.rag.pins=null;const s=Math.sin(c.h),k2=Math.cos(c.h);v.rag.vel((i,x)=>[k2*o*2.1-s*2.1+R(-.2,.2),x.y-p.y>.7?.9:.3,-s*o*2.1-k2*2.1+R(-.2,.2)]);Snd.play('cloth',.9);if(!e.dead){v.state=provoke(v)?'fight':'flee';v.t=13;v.from={x:p.x,z:p.z}}else{v.t=40;if(v.cash){drop('cash',v.x+R(-.5,.5),v.z+R(-.5,.5),v.cash);v.cash=0}}}}}
    const w=ease(.02,.24,t)*(1-ease(.88,1.0,t));if(w>.02){grab(p,-1,N,w,.7,-.6,-.3);wr.copy(N);wr.y+=.1;grab(p,1,wr.clone(),w,.7,-.6,-.3)}
    if(t>1.12){c.driver=null;c.corpse=null;c.crew(c.near);e.vic=null;e.x0=p.x;e.z0=p.z;next('back')}return}
  if(e.st==='back'){const m=ease(0,.32,e.t),q=c.at(o*(W+.36),0,S[2]+.14,wr);p.sp=1.6;p.x=lerp(e.x0,q.x,m);p.z=lerp(e.z0,q.z,m);p.turn(c.h-o*.55,14,dt);p.animate(dt);if(e.t>.32){e.u=0;next('sit')}return}
  // ---- in, or out
  if(e.st==='sit'||e.st==='rise'){const inn=e.st==='sit';e.u=cl(e.u+(inn?1:-1)*dt/.86*e.rate*(me?1.25:1),0,1);if(!inn&&e.up)p.hands=damp(p.hands,1,9,dt);seatPose(p,c,e.side,e.u,dt,e.mode??(me?0:e.side));
    const w=inn?ease(.02,.16,e.u)*(1-ease(.42,.62,e.u)):ease(.12,.3,e.u)*(1-ease(.6,.78,e.u));if(!e.up)grab(p,hs,topOf(c,e.side),w);
    if(inn&&e.u>=1)next('shut');else if(!inn&&e.u<=0){if(e.stay)return endRide(e);e.x0=p.x;e.z0=p.z;next('leave')}return}
  if(e.st==='shut'||e.st==='latch'){const shut=e.st==='shut',sl=shut&&me&&e.side===1?ease(.3,.75,e.t):0,sx=sl>0?lerp(-S[0],S[0],sl):undefined;seatPose(p,c,e.side,1,dt,e.mode??(me?0:e.side),sx);const w=shut?ease(0,.2,e.t)*(1-ease(.42,.56,e.t)):ease(0,.14,e.t)*(1-ease(.4,.5,e.t));if(!DOOR[c.D.m].up||c.open(e.side)<.5)lean(p,0,0,-o*(shut?.3:.12)*w*c.open(e.side));grab(p,hs,pullIn(c,e.side),w);
    if(shut){if(e.t>.2&&!e.sh){e.sh=1;c.swing(e.side,0,8)}if(e.t>(sl?.8:.5)&&(c.open(e.side)<.06||e.t>1))return endRide(e)}else{if(e.t>.12&&!e.sh){e.sh=1;c.swing(e.side,1,e.fast?11:7)}if(e.t>.34)next('rise')}return}
  // ---- clear of the door, and push it to
  if(e.st==='leave'){const m=ease(0,.32,e.t),q=c.at(o*(W+.6),0,zr-.2,wr),run=mv||e.fast;if(!(run&&e.t>.08)){p.sp=m<1?1.2:0;p.x=lerp(e.x0,q.x,m);p.z=lerp(e.z0,q.z,m);pushOut(p,.3);p.turn(c.h-o*(Math.PI/2-.7),10,dt)}p.y=damp(p.y,groundY(p.x,p.z),14,dt);p.animate(dt);if(e.t>.2&&!run)grab(p,hs,handle(c,e.side),ease(.2,.34,e.t)*(1-ease(.5,.6,e.t)));
    if(e.t>.32&&!e.sh&&!run){e.sh=1;c.swing(e.side,0,6)}if(run||e.t>.58){if(!e.sh&&!(e.leave||me&&stars()>0))c.swing(e.side,0,4);return endRide(e)}return}}

// ---------------------------------------------------------------- who does what
function jacked(c,v){if(c.mine)return;c.mine=true;c.vic=v||null;const cop=c.type==='police',who=v||c.driver||c.ai?.crew;crime(cop?'Stole a police car':who?'Carjacking':'Car theft',cop?1500:who?700:400,cop?3:who?1.4:.8,c)}
function newRider(c,look,x,z){const p=new Person(scene,'civ',look||civLook(),x,z),b=homeOf(x,z);Object.assign(p,{b,c:0,d:1,sp0:1.3,state:'walk',...grit(),nextDo:R(8,20)});people.push(p);return p}
// first person: just your arms, holding this car's own steering wheel (rim height, distance and half-width from the seat)
const RIM={hybrid:[.155,.46,.65],hatch:[.155,.44,.735],suv:[.16,.51,.395],pickup:[.17,.48,.59],sport:[.14,.5,.645],amb:[.165,.48,.58]},armGeo={};
function wheelArms(D){const who=Me.who||'player',key=who+D.m;if(!armGeo[key]){const root=makePerson(who),g=root.rig,B=g.b,W=RIM[D.m]||RIM.hybrid,p={rig:g},t=new T3.Vector3(),X=new T3.Vector3(),Y=new T3.Vector3(),Z=new T3.Vector3(),M=new T3.Matrix4(),q=new T3.Quaternion();
    seatedQ[0].forEach((k,i)=>B[i].quaternion.copy(k));B[0].position.set(0,0,0);armFK(p,1);B[0].position.z=Math.max(-.1,W[2]-.1-rv[0].z-.44);B[0].position.y=-.04;
    for(const s of[1,-1]){t.set(s*(W[0]+.012),W[1]-.035,W[2]-.082);reach(p,s,t,1,s*.6,-1,-.1);const o=armFK(p,s);X.set(-s*.12,.42,.9).normalize();Y.set(s,.05,0);Y.addScaledVector(X,-Y.dot(X)).normalize();if(s<0)X.negate();Z.crossVectors(X,Y);q.setFromRotationMatrix(M.makeBasis(X,Y,Z));B[o+3].quaternion.copy(rq[3]).invert().multiply(q)}
    root.updateMatrixWorld(true);g.mesh.skeleton.update();const s=g.mesh.geometry,P=s.attributes.position,F=s.attributes.fist,J=s.attributes.skinIndex,K=s.attributes.skinWeight,A=new Float32Array(P.count*3),arm=new Uint8Array(P.count),v=new T3.Vector3(),w4=new T3.Vector4(),j4=new T3.Vector4();
    const src=P.array.slice();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);v.x+=F.getX(i)*.096;v.y+=F.getY(i)*.096;v.z+=F.getZ(i)*.096;w4.fromBufferAttribute(K,i);j4.fromBufferAttribute(J,i);let a=0;for(const c of['x','y','z','w'])if([7,8,9,11,12,13].includes(j4[c]))a+=w4[c];arm[i]=a>.6?1:0;g.mesh.applyBoneTransform(i,v);A[i*3]=v.x;A[i*3+1]=v.y;A[i*3+2]=v.z}
    const ix=s.index.array,I=[];for(let i=0;i<ix.length;i+=3)if(arm[ix[i]]&&arm[ix[i+1]]&&arm[ix[i+2]])I.push(ix[i],ix[i+1],ix[i+2]);
    const out=new T3.BufferGeometry();out.setAttribute('position',new T3.BufferAttribute(A,3));out.setAttribute('uv',s.attributes.uv);out.setIndex(I);out.computeVertexNormals();out.computeBoundingSphere();g.mesh.skeleton.dispose();armGeo[key]=out}
  return[armGeo[key],mySitter()[1]]}
// and they follow the steering round
function turnArms(c){const q=c.sits&&c.sits[0],w=c.who&&c.who[0];if(!q||!w)return;if(w.n!=='arms'){if(q.rotation.z){q.rotation.z=0;q.position.set(...c.D.seat)}return}const S=c.D.seat,W=RIM[c.D.m]||RIM.hybrid,a=cl(-c.steer*.7,-.5,.5);if(c.rim)c.rim.rotation.z=a;q.rotation.z=a;q.position.set(S[0]+Math.sin(a)*W[1],S[1]+W[1]*(1-Math.cos(a)),S[2])}
// the driver as a real person, still in their seat
function seated(c,dead){const p=newRider(c,dead?c.corpse:c.driver,c.x,c.z);c.driver=null;if(dead){c.corpse=null;p.hp=0;p.state='dead';p.t=40;p.pool=1.4;p.downT=99;p.byPlayer=true;p.bleed=0;if(c.headless==='head')p.gash=1}c.crew(c.near);p.entering={p,c,side:0,held:1,u:1,st:'held'};seatPose(p,c,0,1,0,dead?2:0);if(p.gash){const h=p.rig.Head.localToWorld(new T3.Vector3(-.07,.13,.05));wound(p,{bone:5,point:h,dir:new T3.Vector3(1,0,0)},.034)}return p}
// a driver gets out on their own two feet
function getOut(c,after,d=0,o={}){if(d>62||!roomAt(c,0)&&!roomAt(c,1)){const p=civAt(c);c.driver=null;c.crew(c.near);after&&after(p);return p}const side=roomAt(c,0)?0:1,p=newRider(c,c.driver,c.x,c.z);c.driver=null;c.vx*=.2;c.vz*=.2;ride(p,c,side,'out',{stay:!!o.up,mode:0,...o,done(q){if(after)after(q)},quit(){if(after&&!p.rag)after(p)}});c.crew(c.near);return p}
// police and hunters pile out and leave the doors hanging
function unload(c,i,k=c.ai?.kind){const kind=k==='hunter'?'hunter':k==='swat'?'swat':'cop',far=dist(c,pos())>60,s=(i?1:-1)*SD,q=c.at(s*(c.W+.9),0,0,new T3.Vector3()),p=spawnFighter(kind,q.x,q.z);p.h=c.h;if(far||!roomAt(c,i?1:0)){pushOut(p,.4);return p}
  if(c.speed<1.5)c.vx=c.vz=0;ride(p,c,i?1:0,'out',{rate:1.3,fast:true,leave:true,mode:0,done(){p.react=R(.5,1.1)}});c.crew(c.near);return p}
function enterCar(c,now){if(now)return takeWheel(c);if(c.ai?.crew){const n=c.ai.crew,k=c.ai.kind;c.ai=null;for(let i=0;i<n;i++)unload(c,i,k)}const side=roomAt(c,0)?0:1;c.taken=null;if(c.driver&&!G.duty&&Math.random()<.75)Chat.me('p_jack');ride(player,c,side,'in',{done(){takeWheel(c)}})}
// settled in, door shut
function takeWheel(c){const cold=!c.mine0&&c.parked&&!c.job,first=!c.run;jacked(c);c.ai=null;c.driver=c.corpse=null;c.wail=0;c.parked=false;c.run=true;c.mine0=true;G.car=c;G.carH=undefined;if(G.view===2){yaw=c.h;pitch=-.07}if((G.hintB=(G.hintB||0)+1)<4)toast(touch?'Hold BOOST to go faster':'Hold Shift to boost','good');G.wantOut=0;c.onLand=h=>touchdown(c,h);G.sneak=false;player.root.visible=false;player.act=null;player.crouch=0;G.entering=player.entering=null;c.crew(true);
  if(first&&cold&&!c.own1&&!c.quiet&&(c.smashed||Math.random()<.4)){c.hot=c.hot0=c.sec===3?2.7:1.35;toast('Hot-wiring it...')}else if(first&&cold){c.hot=.75;Snd.crank(.8)}}
function atWheel(c,dt,k){if(c.hot>0){const w=c.hot;c.hot-=dt;if(c.hot0){if(Math.random()<dt*9){const q=c.at(c.D.seat[0],c.D.seat[1]+.12,c.D.seat[2]+.55);spark(q.x,q.y,q.z,0xa8d8ff,3);Snd.spark()}if(w>.62&&c.hot<=.62)Snd.crank(.9)}if(c.hot<=0){c.alarm=0;c.hot0=0;G.shake=Math.max(G.shake,.05)}}
  if(G.wantOut){G.wantOut+=dt;if(Math.abs(k.f)>.1&&G.wantOut>.45&&c.speed>1.2)G.wantOut=0;else if(c.speed<.9||G.wantOut>1.6&&c.speed<3)climbOut(c)}}
// alarms, and a horn with somebody's face on it
function carNoise(c,dt,d){const v=Snd.near(d,90);if(c.hk===undefined)c.hk=Math.random()*8|0;if(c.alarm>0){c.alarm-=dt;c.beep=(c.beep||0)-dt;if(c.beep<0){c.beep=.62;Snd.play('horn',v*.9,{x:c.x,z:c.z,i:c.hk,still:1,len:.3})}}if(c.wail>0){c.wail-=dt;c.beep=(c.beep||0)-dt;if(c.beep<0){c.beep=.55;Snd.play('horn',v,{x:c.x,z:c.z,i:c.hk,still:1})}}}
function climbOut(c){G.wantOut=0;Cab.pass=false;const side=roomAt(c,0)?0:roomAt(c,1)?1:-1;if(side<0||c.air||c.sink>.2)return leaveCar(true);c.vx=c.vz=c.av=0;G.car=null;G.boost=0;c.ai=null;player.y=c.y;player.air=false;player.vy=0;player.wx=player.wz=0;ride(player,c,side,'out',{mode:0,done(p){p.wx=p.wz=0;p.sp=0;p.hold(G.wi?WEAPONS[G.wi].id:null)}});c.crew(true);c.leftT=0}
function leaveCar(force){const c=G.car;if(!c)return;if(!force){if(!G.wantOut)G.wantOut=.001;return}Cab.pass=false;
  player.crouch=0;G.wantOut=0;G.car=null;c.hot=0;for(const s of[-SD,SD]){player.x=c.x+Math.cos(c.h)*1.75*s;player.z=c.z-Math.sin(c.h)*1.75*s;const x=player.x,z=player.z;pushOut(player,.4);e0=s;if(Math.hypot(player.x-x,player.z-z)<.3)break}if(!c.dead&&!c.removed&&!c.sink)c.swing(e0*SD>0?1:0,1,14);player.y=groundY(player.x,player.z);player.vy=0;player.h=c.h;player.root.visible=true;c.ai=c.speed>1?{mode:'loose',t:9}:null;Snd.door();camD=4;player.sp=0;player.wx=player.wz=0;player.hold(G.wi?WEAPONS[G.wi].id:null);player.animate(0);c.crew(c.near)}
let e0=-1;
