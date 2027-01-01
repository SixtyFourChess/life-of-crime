// Cars with real weight: they trip over kerbs and roll, street furniture snaps off and flies, airbags go, and your ears ring.

// ---------------------------------------------------------------- rolling over
// a box twice as wide as the car's half-track, falling from one face onto the next. a is how far round it has gone
const Tumble={L:[],lastHit:0,
  dim:c=>[c.W*1.01,c.D.top*.5],
  hgt:(A,B,a)=>A*Math.abs(Math.sin(a))+B*Math.abs(Math.cos(a)),
  can:c=>!c.D.two&&!(c.D.bus>1)&&!c.sink&&!c.job&&!(c.hook||c.tow),
  // how fast it has to be turned to go over at all
  need(c){const[A,B]=this.dim(c),k=(A*A+B*B)*1.33;return Math.sqrt(19.6*(Math.hypot(A,B)-B)/k)},
  // dv: how much sideways speed it just lost (+ is towards the car's own +x). It trips, and the top carries on
  trip(c,dv,up=0){if(c.tip){c.tip.w-=dv*.16;return}if(!this.can(c)||c.dead&&c.deadT>1)return;const[A,B]=this.dim(c),k=(A*A+B*B)*1.33,w=-dv*B/k*.62,n=this.need(c);if(Math.abs(w)<n*.72){c.rV=(c.rV||0)+w*.5;return}this.go(c,w*(Math.abs(w)>n*.95?1.12:1),up)},
  go(c,w,up=0){if(c.tip||!this.can(c))return;const[A,B]=this.dim(c);c.tip={a:Math.sign(w)*.02,w,h:B+.01,vy:up,A,B,k:(A*A+B*B)*1.33,t:0,still:0,n:0,hard:0,snd:0,over:0};c.steer=0;c.pitch=c.roll=0;
    if(c.ai&&c.ai.crew){c.tip.crew=c.ai.crew;c.tip.kind=c.ai.kind}c.ai=null;c.air=false;if(c===G.car)G.shake=Math.max(G.shake,.3)},
  // one frame. Gravity pulls it down onto whichever face is nearest; each landing takes some of the spin out
  step(c,dt){const T=c.tip,o=pos(),d=dist(c,o);T.t+=dt;if(c.ai&&!T.crew)c.ai=null;const n=Math.max(1,Math.ceil(dt/.008)),q=dt/n;
    for(let i=0;i<n;i++){const s=Math.sin(c.h),k=Math.cos(c.h);const f0=Math.round(T.a/PI2),H=this.hgt(T.A,T.B,T.a);T.vy-=9.8*q;T.h+=T.vy*q;const sn=Math.sin(T.a),cs=Math.cos(T.a),dh=T.A*cs*Math.sign(sn||1)-T.B*sn*Math.sign(cs||1);
      if(T.h<=H){T.h=H;const vn=dh*T.w,J=vn-T.vy;if(J>1.7){const f=((f0%4)+4)%4;this.slam(c,f,J*1.15,d)}if(T.vy<vn)T.vy=vn;
        T.w-=9.8*dh/T.k*q;
        // on the ground: it slides, and sliding sideways keeps it rolling
        let vf=c.vx*s+c.vz*k,ve=c.vx*k-c.vz*s;const on=Math.abs(T.a-f0*PI2)<.12,fl=((f0%4)+4)%4,mu=fl===0&&on?8.5:5.2,v=Math.hypot(vf,ve)||1e-3,r=(T.A+T.B)/2,slip=-ve/r-T.w;
        const g=cl(slip*.9*q,-.5*q*9,.5*q*9);T.w+=g*(Math.abs(ve)>1.5?1:.15);const cut=Math.min(1,mu*q/v);vf-=vf*cut;ve-=ve*cut*(Math.abs(T.w)>1.2?.45:1);c.vx=vf*s+ve*k;c.vz=vf*k-ve*s;
        if(on){T.w*=Math.exp(-q*(Math.abs(T.w)<1?7:2.4));c.av*=Math.exp(-q*3)}T.fl=fl;T.on=on}
      const f1=T.a+T.w*q;{const a=Math.round(T.a/PI2),m=a*PI2;if((T.a-m)*(f1-m)<0&&T.h<=H+.05||Math.abs(f1-m)<.05&&Math.abs(T.a-m)>=.05&&T.h<=H+.05)this.slam(c,((a%4)+4)%4,Math.abs(T.w),d)}
      T.a+=T.w*q;c.h+=c.av*q;c.x+=c.vx*q;c.z+=c.vz*q}
    // still goes through nothing
    {const s=Math.sin(c.h),k=Math.cos(c.h);for(const[u,w,r]of c.hull){const p={x:c.x+s*u-k*w,z:c.z+k*u+s*w,sea:c.mine},x=p.x,z=p.z,h=pushOut(p,r,true,c.y);if(!h)continue;c.x+=p.x-x;c.z+=p.z-z;const i=c.vx*h.x+c.vz*h.z;if(i<0){c.vx-=h.x*i*1.25;c.vz-=h.z*i*1.25;if(i<-4){c.dent(p.x-c.x,p.z-c.z,-i,h.x,h.z);Snd.crash(cl(-i/20,.15,1)*Snd.far(c));T.w*=.7}}}}
    const v=c.speed;if(T.on&&T.fl!==0&&v>1.2&&d<80){if(Math.random()<dt*50){const x=R(-c.L*.7,c.L*.7),z=R(-T.B,T.B)*.7;spark(c.x+Math.sin(c.h)*x+Math.cos(c.h)*z,groundY(c.x,c.z)+.05,c.z+Math.cos(c.h)*x-Math.sin(c.h)*z,0xffc868,2)}if((T.snd-=dt)<0){T.snd=.24;Snd.play('scrape',cl(v/12,.2,.9)*Snd.far(c),{x:c.x,z:c.z,rate:R(.7,.95),len:.3,quiet:1})}}
    if(T.fl===2&&T.on&&!c.dead&&Math.random()<dt*5&&c.near)puff(c.x+Math.sin(c.h)*c.L*.6+R(-.4,.4),c.y+.5,c.z+Math.cos(c.h)*c.L*.6+R(-.4,.4),0,R(.5,1.2),0,R(.1,.25),R(.8,1.6),0xbfc4c8,.5);
    // settled
    if(Math.abs(T.w)<.22&&T.on&&v<.4&&T.h-this.hgt(T.A,T.B,T.a)<.02){T.still+=dt;const m=Math.round(T.a/PI2)*PI2;T.a=damp(T.a,m,12,dt);T.w=0;if(v<.4)c.vx=c.vz=0;if(T.fl===0){if(T.still>.1)this.up(c)}else this.rest(c,dt,d)}else T.still=0;
    if(!c.removed){c.place(dt,0)}},
  // a face meets the road
  slam(c,f,w,d){const T=c.tip;if(G.time<(T.sl||0)||w<.8)return;T.sl=G.time+.12;T.n++;T.w*=f===0?.5:.72;const k=cl(w/5,.15,1),me=c===G.car;Snd.crash(k*Snd.far(c));if(d<60){Bits.spray(c,{x:c.x,y:c.y+.2,z:c.z},Math.round(5+k*14),w*3);for(let i=0;i<6;i++)puff(c.x+R(-1,1),c.y+.1,c.z+R(-1.4,1.4),R(-2,2),R(.3,1),R(-2,2),R(.15,.35),R(.4,.9),0xb8b2a8,.8)}
    if(w>1.4){T.hard+=w;hurtCar(c,w*(f===2?4.4:2.6),me?'self':'npc');if(f===2)this.crush(c,k);if(f!==0&&!c.dead){this.glass(c,f,k);if(c.near)Glass.crash(c)}}
    if(me){G.shake=Math.max(G.shake,.25+k*.5);if(w>1.4&&G.mode==='play'){hurt(player,cl(w*w*.55,1,11),'npc',0,0,{blunt:true,car:1});Daze.hit(5+w*2.2);if(T.hard>13&&!T.out&&Math.random()<.3){T.out=1;G.eject=Math.max(12,c.speed+5)}}}},
  glass(c,f,k){try{if(c.smash&&(f===1||f===3)){const s=f===1?-1:1;c.smash(doorOf(s>0?1:0),{x:Math.cos(c.h)*s,y:0,z:-Math.sin(c.h)*s})}}catch(e){}},
  // the roof gives
  crush(c,k){if(c.D.bus||c.dead)return;if(!c.own){const v=c.vx;c.dent(0,c.L,6.2);c.vx=v}if(!c.own)return;const A=c.own.attributes.position.array,B0=c.base,y0=c.hood+.12,H=Math.max(.2,c.D.top-y0),m=.05+.17*k,sd=Math.sin(c.tip.a)*.5;for(let i=0;i<A.length;i+=3){const t=cl((B0[i+1]-y0)/H,0,1);if(t<=0)continue;const n=Math.sin(B0[i]*7+B0[i+2]*5+c.cid)*.5+.5;A[i+1]=Math.max(B0[i+1]-.3*t,A[i+1]-m*t*(.55+.6*n));A[i]=cl(A[i]+sd*m*t,B0[i]-.14,B0[i]+.14)}c.own.attributes.position.needsUpdate=true;smoothNormals(c.own,c.D.m);{let m=0;for(let i=1;i<A.length;i+=3)if(A[i]>m)m=A[i];c.tip.dr=cl(c.D.top-m,0,.6)}
    if(c.cut&&c.cutOwn){follow(c.cut,c.own);for(const h of c.doors)follow(h.b.geometry,c.own)}c.crush+=k},
  // back on its wheels
  up(c){c.tip=null;c.roll=0;c.rV=-.4;c.sq=1.5;c.beam.visible=false;if(c===G.car&&Math.random()<.5)c.stall=1.6},
  // lying there: people get out if they can
  rest(c,dt,d){const T=c.tip;if(!T.over){T.over=1;T.rt=R(1.2,3);c.parked=false;if(c!==G.car)c.wail=Math.random()<.35?R(4,12):0;if(c===G.car&&!Cab.pass)toast(touch?'USE to climb out':'E to climb out')}
    if(c===G.car){if(c.hp<55&&!c.dead&&(T.leak=(T.leak||0)+dt)>5)c.hp-=dt*3;return}
    if((T.rt-=dt)<0&&!T.empty){T.empty=1;if(T.crew){const n=T.crew,k=T.kind;T.crew=0;c.ai=null;for(let i=0;i<n;i++)unload(c,i,k);c.driver=null}
      else if(c.driver){const bad=Math.random()<cl((T.hard-9)/16,0,.6),p=civAt(c);c.driver=null;const a=this.side(c);p.x=a.x;p.z=a.z;p.y=groundY(p.x,p.z)+.25;p.drop(0,0,0,R(2.5,5),{tone:.1,support:0});if(bad){p.byPlayer=T.by;hurt(p,999,T.by?'player':'npc',0,0,{blunt:true,kill:true})}else hurt(p,R(8,30),'npc',0,0,{blunt:true});if(!bad&&d<40)speak(p,'hurt')}
      c.crew(c.near);if(c.hp<40&&!c.dead&&Math.random()<.6)c.hp=Math.min(c.hp,0)}},
  side(c){for(const[s,f]of[[1,0],[-1,0],[0,1],[0,-1]]){const p={x:c.x+Math.cos(c.h)*s*(c.D.top+.75)+Math.sin(c.h)*f*(c.L+.8),z:c.z-Math.sin(c.h)*s*(c.D.top+.75)+Math.cos(c.h)*f*(c.L+.8)},x=p.x,z=p.z;pushOut(p,.4);if(Math.hypot(p.x-x,p.z-z)<.3)return p}return{x:c.x+Math.cos(c.h)*2.4,z:c.z-Math.sin(c.h)*2.4}},
  // put your shoulder into it
  shove(c){const T=c.tip;if(!T||T.fl===0||player.act||player.rag||c.dead)return;const str=Phys.me().str,s=Math.sin(c.h),k=Math.cos(c.h),sd=(player.x-c.x)*k-(player.z-c.z)*s;player.h=Math.atan2(c.x-player.x,c.z-player.z);player.play('push',1.2,.1,true)||player.play('use',1,.1,true);Snd.play('bodymetal',.5,{x:c.x,z:c.z});T.sh=G.time-(T.sl2||0)<2.2?(T.sh||0)+1:1;T.sl2=G.time;const need=Math.max(1,Math.round((T.fl===2?7:4)*massOf(c)*55/(30+str)));if(T.sh>=need||G.god){T.sh=0;const t=T.fl===2?4.6:3.1;const dir=T.fl===2?Math.sign(sd)||1:T.fl===1?-1:1;T.w=dir*t*1.02;T.still=0;T.a+=dir*.06;toast('Over she goes','good')}else{T.w=Math.sin(T.sh*3.1)*.5+.4*(T.fl===1?-1:1);toast(`Keep pushing  ${Math.round(T.sh/need*100)}%`)}},
  // tipped over: the whole thing turns about its middle
  pose(c){const T=c.tip,r=c.root,s=Math.sin(T.a),k=Math.cos(T.a),y=groundY(c.x,c.z);const dn=Math.max(0,-k);T.nd=damp(T.nd||0,T.fl===2&&T.on?.075:0,5,.016);r.rotation.set(T.nd*dn,c.h,T.a,'YXZ');const lx=T.B*s,X=Math.cos(c.h),Z=-Math.sin(c.h);r.position.set(c.x+X*lx,y+T.h-T.B*k-((T.dr||0)-T.nd*.45)*dn,c.z+Z*lx);c.y=y;c.beam.visible=false;T.sp=(T.sp??c.spV??0)*.985;c.spin+=T.sp*.016;for(const w of c.wheels)w.m.rotation.x=c.spin}};
{const C=Car.prototype,d0=C.drive,p0=C.place;
C.place=function(dt,vf){p0.apply(this,arguments);if(this.tip)Tumble.pose(this);else if(dt)this.spV=(vf||0)/(this.wheels[0].r||.3)};
C.drive=function(dt,thr,st,hb,hit,...z){if(this.tip)return Tumble.step(this,dt);
  const v0=this.speed,near=v0>2.5&&this.near!==undefined&&dist(this,pos())<130;if(near)Knock.ahead(this,dt);
  const vx=this.vx,vz=this.vz,g0=this.gy??groundY(this.x,this.z);
  const r=d0.call(this,dt,thr,st,hb,hit,...z);
  if(v0>4&&!this.air&&!this.D.two&&this.x<1500){const s=Math.sin(this.h),c=Math.cos(this.h),e=this.vx*c-this.vz*s,g1=groundY(this.x+s*this.L*.6*Math.sign(this.fwd),this.z+c*this.L*.6*Math.sign(this.fwd));
    // up or down a kerb: the suspension takes it, and so do you
    if(Math.abs(g1-g0)>.07&&Math.abs(g1-g0)<.5&&!(this.kbT>G.time)){this.kbT=G.time+.16;this.sq=cl(v0*.11,.5,2.6);this.pV=(this.pV||0)-(g1>g0?1:-1)*cl(v0*.022,.05,.5);if(this===G.car){G.shake=Math.max(G.shake,cl(v0/90,.05,.3));Snd.play('soft',cl(v0/22,.2,.9),{quiet:1,rate:R(.7,.85)})}}this.gy=g1;
    // sideways into a wall, a kerb or a low something
    const ds=(vx-this.vx)*c-(vz-this.vz)*s;if(Math.abs(ds)>5&&Math.abs(ds)>v0*.35&&Tumble.can(this)){const q=Math.sign(ds),o={x:this.x,y:this.y+1.7,z:this.z};if(rayWorld(o,{x:c*q,y:0,z:-s*q},this.W+2)>this.W+1.8){Tumble.trip(this,ds,1);if(this.tip)this.tip.by=this===G.car||this.mine}}
    else if(Math.abs(e)>7.5&&!(this.trT>G.time)){const q=Math.sign(e),y=groundY(this.x,this.z),x1=this.x+c*q*(this.W+.15),z1=this.z-s*q*(this.W+.15);if(groundY(x1,z1)-y>.08){this.trT=G.time+.5;const tall=this.D.top>1.62;if(Math.abs(e)>(tall?8.2:10.5))Tumble.trip(this,e*1.05,1.2),this.tip&&(this.tip.by=this===G.car||this.mine)}
      // anything tall and top-heavy will go over on its own tyres if you throw it hard enough
      else if(this===G.car&&this.D.top>1.62&&Math.abs(e)>14&&Math.random()<dt*2.5){this.trT=G.time+1;Tumble.trip(this,e*.8,.6)}}}
  else this.gy=undefined;
  return r};
const f0=C.fix;C.fix=function(){this.tip=null;if(this.bag)Bag0.off(this);return f0.apply(this,arguments)};
// car against car: a shove in the side, or a corner clipped at speed
const cc=carsCollide;carsCollide=function(a,b){const A=[a.vx,a.vz],B=[b.vx,b.vz],v=cc(a,b);if(v>6&&!a.removed&&!b.removed)for(const[c,q,o]of[[a,A,b],[b,B,a]]){if(!Tumble.can(c))continue;const s=Math.sin(c.h),k=Math.cos(c.h),dx=c.vx-q[0],dz=c.vz-q[1],e=dx*k-dz*s,f=dx*s+dz*k,lx=(o.x-c.x)*k-(o.z-c.z)*s;const by=a===G.car||b===G.car||c.mine||o.mine;
      if(Math.abs(e)>6.5&&Math.abs(e)>Math.abs(f)*.7){Tumble.trip(c,-e*(c.D.top>1.62?.98:.78),v>16?2:.8);if(c.tip)c.tip.by=by}
      else if(v>15&&Math.abs(lx)>c.W*.75&&Math.random()<cl((v-13)/22,0,.55)){Tumble.go(c,Math.sign(lx)*(Tumble.need(c)*.9+(v-13)*.11),1.5+v*.06);if(c.tip)c.tip.by=by}
      if(c.tip&&c===G.car&&G.mode==='play')Daze.hit(v);}
    if(v>9)for(const c of[a,b])Bag0.fire(c,v);return v};
const n0=nearestCar;nearestCar=function(){const c=n0.apply(this,arguments);return c&&c.tip?null:c};
const l0=leaveCar;leaveCar=function(force){const c=G.car,T=c&&c.tip;if(!T)return l0.apply(this,arguments);if(!force&&(c.speed>3||Math.abs(T.w)>1))return;l0.call(this,true);if(G.car)return;c.ai=null;const q=Tumble.side(c);player.x=q.x;player.z=q.z;player.y=groundY(q.x,q.z);player.h=Math.atan2(q.x-c.x,q.z-c.z);if(!G.eject&&!player.rag&&player.state!=='dead'){player.y+=.2;player.drop(0,0,0,.5,{tone:.5,support:0})}};
const e0=eject;eject=function(c,v){const t=c.tip;e0.apply(this,arguments);if(t&&c.ai)c.ai=null};
const r0=updateCamera;updateCamera=function(dt){r0.call(this,dt);const c=G.car;if(!c||!c.tip||!G.fpCar)return;c.tilt.getWorldQuaternion(Tumble.q||(Tumble.q=new T3.Quaternion()));const u=Tumble.q1||(Tumble.q1=new T3.Quaternion()),e=Tumble.e||(Tumble.e=new T3.Euler());cam.quaternion.copy(Tumble.q).multiply(u.setFromEuler(e.set(pitch,Math.PI+angd(c.h,yaw),0,'YXZ')))}}
// E at a car on its side or its roof
Tumble.nr=Near.add({x:0,z:0,r:3.4,off:1,c:null,say:K=>`${K}  push it back over`,use(){Tumble.shove(Tumble.nr.c)}});
Tumble.in=Near.add({x:0,z:0,r:9,car:1,off:1,say:K=>`${K}  climb out`,use(){if(G.car&&G.car.tip)leaveCar(true)}});

// ---------------------------------------------------------------- airbags
const Bag0={g:null,m:null,L:[],
  fire(c,v){if(c.bag||c.dead||c.D.two||c.D.bus||!c.inner||!c.D.seat||v<11||c.near===false)return;if(!this.g){const g=this.g=new T3.SphereGeometry(.23,36,22),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(y,x),r=Math.hypot(x,y),k=1+.025*Math.sin(a*12)*cl(r/.2,0,1);P.setXYZ(i,x*k,y*k,z*.62)}g.computeVertexNormals();this.m=new T3.MeshPhongMaterial({color:0xc9c5bc,specular:0x1a1a1a,shininess:8,side:T3.DoubleSide})}
    const S=c.D.seat,W=RIM[c.D.m]||RIM.hybrid,n=c.D.m==='bus'?0:2;c.bag=[];for(let i=0;i<n;i++){const m=new T3.Mesh(this.g,this.m);m.position.set(i?-S[0]:S[0],S[1]+W[1]+(i?.1:.02),S[2]+W[2]-(i?-.05:.15));m.scale.setScalar(.01);c.tilt.add(m);c.bag.push(m);m.y0=m.position.y}c.bagT=0;this.L.push(c);Snd.play('air',.9*Snd.far(c),{x:c.x,z:c.z,rate:1.7});Snd.play('boom2',.35*Snd.far(c),{x:c.x,z:c.z,rate:2.4,len:.2});
    for(let i=0;i<7;i++)puff(c.x+R(-.3,.3),c.y+1.1,c.z+R(-.3,.3),c.vx*.9+R(-.4,.4),R(.1,.5),c.vz*.9+R(-.4,.4),R(.08,.18),R(.8,1.8),0xe9e7e2,.35)},
  off(c){for(const m of c.bag||[])m.removeFromParent();c.bag=null},
  step(dt){for(let i=this.L.length;i--;){const c=this.L[i];if(c.removed||!c.bag||c.dead){if(c.bag)this.off(c);this.L.splice(i,1);continue}const t=c.bagT+=dt,a=cl(t/.05,0,1)*lerp(1,.5,cl((t-.35)/2.2,0,1)),f=cl((t-.35)/2.2,0,1);c.bag.forEach((m,j)=>{m.scale.set(a*(1+f*.9),a*(1-f*.1),a*(1-f*.3));m.position.y=m.y0-.13*f;m.rotation.x=f*.5;m.visible=c.near!==false});if(t>2.7)this.L.splice(i,1)}}};
// ---------------------------------------------------------------- the moment after: ringing, and you can't see straight
const Daze={k:0,el:null,hit(v){if(G.view===undefined||Cab.pass&&v<8)return;const k=cl((v-8)/18,0,1);if(k<=0)return;this.k=Math.max(this.k,k);if(k>.3)Space.ringing(k*.7);if(!this.el){const e=this.el=document.createElement('div');e.id='daze';e.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 30%,rgba(8,4,4,.72) 100%)';document.body.append(e)}},
  step(dt){if(this.k<=0)return;this.k=Math.max(0,this.k-dt*.42);const e=this.el,b=this.k*this.k*6*(.75+.25*Math.sin(G.time*5));e.style.opacity=Math.min(1,this.k*1.6);e.style.backdropFilter=b>.25?`blur(${b.toFixed(1)}px)`:'none';if(this.k<=0){e.style.opacity=0;e.style.backdropFilter='none'}}};
{const s0=crashed;crashed=function(v){s0.apply(this,arguments);const c=G.car;if(!c||Cab.pass)return;if(v>9.5){Daze.hit(v);Bag0.fire(c,v)}if(v>13&&c.hp>0&&!c.tip&&!(c.stall>0)&&Math.random()<cl((v-11)/16,.15,.7)){c.stall=R(1.2,2.4);toast('Stalled. Hold the throttle to restart it')}}}

// ---------------------------------------------------------------- things on the pavement that aren't as solid as they look
// kilos, the speed it takes to snap it, and for poles how tall
const BRK={cone:[4,0],can:[28,1.5],can2:[28,1.5],news:[45,3.5],news2:[45,3.5],news3:[45,3.5],board:[9,0],table:[25,1.5],bag:[7,0],carton:[3,0],crate:[8,0],meter:[38,4,1.35],bol:[55,7.5],bench:[70,4.5],util:[95,6],util2:[120,7],mailbox:[110,5.5],pillar:[330,11],hydrant:[75,5],hydrant2:[75,5],lamp:[170,7.5,5.6],lampV:[240,9,4],mast:[230,8.5,5.4],mastL:[230,8.5,5.4],head:[16,0],cart:[210,5],vend:[260,7.5],kiosk:[420,12],picnic:[90,4]};
const Knock={D:[],W:[],P:[],
  // the whole bunch standing at a post
  recs(q){if(q.rc)return q.rc;const r=Math.max(.35,(q.r||.3)+.15),L=Props.R||[];q.rc=L.filter(p=>!p.gone&&BRK[p.k]&&Math.abs(p.x-q.x)<r&&Math.abs(p.z-q.z)<r&&Math.hypot(p.x-q.x,p.z-q.z)<r);const m=q.rc.find(p=>/^mast/.test(p.k));if(m){const h=L.filter(p=>p.k==='head'&&!p.gone&&Math.abs(p.h-m.h)<.01&&Math.hypot(p.x-m.x,p.z-m.z)<4.9);q.rc=[m,...h];q.li=Lights.list.findIndex(l=>l.p.some(p=>Math.hypot(p[0]-m.x,p[2]-m.z)<.6))}return q.rc},
  ahead(c,dt){if(!Props.ok||!Props.R||c.x>1500)return;const s=Math.sin(c.h),k=Math.cos(c.h),v=c.speed;for(const[u,w,r]of c.hull){const x=c.x+s*u-k*w+c.vx*dt*1.6,z=c.z+k*u+s*w+c.vz*dt*1.6,b=blocks[blockAt(x)][blockAt(z)];for(let i=b.posts.length;i--;){const q=b.posts[i],dx=q.x-x,dz=q.z-z,m=r+(q.r||.2);if(dx>m||dx<-m||dz>m||dz<-m||c.y>(q.h||1)-.2)continue;const d=Math.hypot(dx,dz);if(d>m)continue;const cl0=(c.vx*dx+c.vz*dz)/(d||1);if(cl0<.6)continue;const R0=this.recs(q);if(!R0.length)continue;const kg=R0.reduce((a,p)=>a+BRK[p.k][0],0),need=Math.max(...R0.map(p=>BRK[p.k][1]))/Math.sqrt(massOf(c));if(cl0<need)continue;
        b.posts.splice(i,1);this.snap(q,R0,c,cl0,kg)}}},
  snap(q,R0,c,v,kg){const M=massOf(c)*1400,f=kg/(M+kg),me=c===G.car,nx=c.vx/(c.speed||1),nz=c.vz/(c.speed||1),pole=R0.find(p=>BRK[p.k][2]),loss=Math.min(.55,f*1.1+(pole?.06:0));c.vx*=1-loss;c.vz*=1-loss;const near=dist(c,pos())<90,hd=(q.x-c.x)*Math.cos(c.h)-(q.z-c.z)*Math.sin(c.h);c.av=cl(c.av+hd*loss*v*.12,-4,4);
    const big=kg>30;if(big){const e=v*(.3+Math.min(.5,kg/400));c.dent(q.x-c.x,q.z-c.z,e,-nx,-nz);hurtCar(c,Math.min(14,e*.55),me?'self':'npc');Snd.at=[q.x,q.z];Snd.crash(cl(v/24,.2,1)*cl(kg/90,.35,1)*Snd.far(q));spark(q.x,.5,q.z,0xffd080,8)}else{Snd.play('soft',cl(v/14,.3,1)*Snd.far(q),{x:q.x,z:q.z});Snd.play('bodymetal',.4*Snd.far(q),{x:q.x,z:q.z,rate:1.4})}
    if(me){G.shake=Math.max(G.shake,cl(v*kg/4200,.06,.6));if(kg>100&&v>13)crashed(v*.62);if(kg>60&&!q.cr){q.cr=1;if(!Cab.pass&&people.some(p=>(p.kind==='cop')&&p.state!=='dead'&&dist(p,c)<30&&clear(p,c)))crime('Wrecking the street',0,.5,q)}}
    if(q.li>=0&&R0.length>1){const m=new T3.Matrix4().makeScale(0,0,0);for(let i=0;i<6;i++)Lights.m.setMatrixAt(q.li*6+i,m);Lights.m.instanceMatrix.needsUpdate=true}
    // the lamp goes out with it
    const lp=R0.find(p=>/^lamp/.test(p.k));if(lp){{const L=world.lamps,i=L.findIndex(l=>Math.hypot(l[0]-lp.x,l[1]-lp.z)<1.6);if(i>=0){const m=new T3.Matrix4().makeScale(0,0,0);for(const q of[...(L.lit||[]),L.cone])if(q){q.setMatrixAt(i,m);q.instanceMatrix.needsUpdate=true}L[i][0]=L[i][1]=9e5;Sky.near=null}}this.dark(lp.k==='lampV'?lp.x:lp.x+Math.sin(lp.h)*1.28,lp.k==='lampV'?lp.z:lp.z+Math.cos(lp.h)*1.28);spark(lp.x,5,lp.z,0xfff0c0,14)}
    for(const p of R0){this.hide(p);if(near||me)this.fly(p,c,v,nx,nz,pole)}
    const hy=R0.find(p=>/^hydrant/.test(p.k));if(hy)this.W.push({x:hy.x,z:hy.z,y:hy.y,t:70,s:0});
    // whatever nobody's fixed gets out of the way of people walking
    if(this.D.length>70)this.drop(0)},
  // take it out of the big mesh it was built into, by folding its corners up to nothing
  hide(p){p.gone=1;const a=p.M&&p.M.geometry.attributes.position;if(!a)return;const s=p.a*3,n=p.n*3,e=s+n;if(a.array&&a.array.length>=a.count*3)a.array.fill(0,s,e);else a.array=new Float32Array(a.count*3);a.addUpdateRange(s,n);a.needsUpdate=true},
  // a loose one of the same thing
  mesh(p){if(!Props.keep[p.k])return null;const m=Props.one(p.k);if(p.ca!==undefined){const g=m.geometry.clone(),l=g.attributes.pl.array;for(let i=0;i<l.length;i+=4){const w=l[i]===255&&l[i+1]===0&&l[i+2]===255?p.ca:l[i]===0&&l[i+1]===255&&l[i+2]===255?p.cb??p.ca:-1;if(w>=0){l[i]=w>>16&255;l[i+1]=w>>8&255;l[i+2]=w&255}}m.geometry=g;m.own=1}m.scale.setScalar(p.s);if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();return m},
  fly(p,c,v,nx,nz,pole){const m=this.mesh(p);if(!m)return;const B=BRK[p.k],b=m.geometry.boundingBox;scene.add(m);
    if(B[2]){const g=new T3.Group();scene.add(g);g.position.set(p.x,p.y,p.z);m.rotation.y=p.h;g.add(m);this.P.push({g,m,p,L:B[2]*p.s,th:.06,om:cl(v*.055,.25,1.3),ax:new T3.Vector3(nz,0,-nx),nx,nz,x:p.x,z:p.z,vx:c.vx*.25,vz:c.vz*.25,kg:B[0]});return}
    // what was hanging on a pole comes down with it
    const cy=(b.min.y+b.max.y)/2*p.s,g=new T3.Group();m.position.y=-cy;g.add(m);scene.add(g);g.position.set(p.x,p.y+cy,p.z);g.rotation.y=p.h;const hx=(b.max.x-b.min.x)/2*p.s,hy=(b.max.y-b.min.y)/2*p.s,hz=(b.max.z-b.min.z)/2*p.s,hi=p.y>2,k=hi?.25:lerp(1.12,.62,cl(B[0]/300,0,1));
    this.D.push({g,m,p,vx:c.vx*k+R(-1,1)*v*.1,vz:c.vz*k+R(-1,1)*v*.1,vy:hi?0:R(.8,1.8)+v*.14*(B[0]<60?1.3:.6),ax:new T3.Vector3(nz+R(-.3,.3),R(-.3,.3),-nx+R(-.3,.3)).normalize(),w:hi?R(1,3):cl(v*.55,2,10)/(.6+hy),e:[hx,hy,hz],kg:B[0],on:1,t:0})},
  drop(i){const q=this.D[i];q.g.removeFromParent();if(q.m.own)q.m.geometry.dispose();this.D.splice(i,1)},
  // how far the lowest corner is below the middle, whichever way up it is
  low(q){const e=q.g.matrixWorld.elements;q.g.updateMatrixWorld(true);return Math.abs(e[1])*q.e[0]+Math.abs(e[5])*q.e[1]+Math.abs(e[9])*q.e[2]},
  step(dt){const o=pos();
    for(const q of this.D){const p=q.g.position;if(!q.on){ // kicked again by a car going past
        for(const c of cars){if(c.speed<2||Math.abs(c.x-p.x)>3||Math.abs(c.z-p.z)>3)continue;const s=Math.sin(c.h),k=Math.cos(c.h),f=(p.x-c.x)*s+(p.z-c.z)*k,e=(p.x-c.x)*k-(p.z-c.z)*s;if(Math.abs(f)<c.L+.2&&Math.abs(e)<c.W+.2){q.on=1;q.t=0;const u=q.kg<60?1.05:.7;q.vx=c.vx*u+k*Math.sign(e)*1.5;q.vz=c.vz*u-s*Math.sign(e)*1.5;q.vy=.6+c.speed*.07;q.w=c.speed*.4;if(c===G.car){Snd.play('bodymetal',cl(c.speed/16,.2,.8),{quiet:1});c.sq=Math.max(c.sq||0,.8)}break}}continue}
      q.t+=dt;q.vy-=9.8*dt;p.x+=q.vx*dt;p.y+=q.vy*dt;p.z+=q.vz*dt;q.g.quaternion.premultiply(gqA.setFromAxisAngle(q.ax,q.w*dt));const f=groundY(p.x,p.z),l=this.low(q);
      {const r={x:p.x,z:p.z};const h=pushOut(r,Math.max(.15,Math.min(q.e[0],q.e[2])),false,p.y-.3);if(h){p.x=r.x;p.z=r.z;const i=q.vx*h.x+q.vz*h.z;if(i<0){q.vx-=h.x*i*1.35;q.vz-=h.z*i*1.35;if(i<-3)Snd.play('clang',cl(-i/16,.15,.7)*Snd.far(p),{x:p.x,z:p.z})}}}
      for(const a of people){if(q.kg<20||a.rag||a.state==='dead'||Math.hypot(q.vx,q.vz)<5||Math.abs(a.x-p.x)>.7||Math.abs(a.z-p.z)>.7||p.y>a.y+2)continue;hurt(a,cl(Math.hypot(q.vx,q.vz)*q.kg*.06,6,80),G.car?'player':'npc',q.vx*.5,q.vz*.5,{blunt:true,fall:true});q.vx*=.5;q.vz*=.5}
      if(p.y<f+l){p.y=f+l;if(q.vy<-1){if(q.vy<-1.6)Snd.play(q.kg>20?'clang':'soft',cl(-q.vy/8,.1,.7)*Snd.far(p),{x:p.x,z:p.z,rate:q.kg>100?.7:1.1});q.vy*=q.kg<10?-.42:-.24}else q.vy=0;const k=Math.exp(-dt*(q.kg<10?2:3.4));q.vx*=k;q.vz*=k;q.w*=Math.exp(-dt*4);const v=Math.hypot(q.vx,q.vz);
        // tip onto the nearest flat side
        const E=q.g.matrixWorld.elements;let b=0,m=0;for(let i=0;i<3;i++){const u=Math.abs(E[i*4+1]);if(u>m){m=u;b=i}}if(m<.9995){gA.set(E[b*4],E[b*4+1],E[b*4+2]).normalize();gB.set(0,Math.sign(E[b*4+1])||1,0);gqB.setFromUnitVectors(gA,gB);gqA.identity().slerp(gqB,1-Math.exp(-dt*(v>3?2:8)));q.g.quaternion.premultiply(gqA)}
        if(v<.25&&q.vy===0&&m>.998||q.t>9){q.on=0}}}
    for(let i=this.D.length;i--;)if(!this.D[i].on&&Math.hypot(this.D[i].g.position.x-o.x,this.D[i].g.position.z-o.z)>170)this.drop(i);
    // poles go over like trees
    for(let i=this.P.length;i--;){const q=this.P[i];if(q.done){if(Math.hypot(q.x-o.x,q.z-o.z)>230&&!inView(q.x,q.z,300)){q.g.removeFromParent();this.P.splice(i,1)}continue}q.x+=q.vx*dt;q.z+=q.vz*dt;const u=Math.exp(-dt*2.5);q.vx*=u;q.vz*=u;q.om+=14.7/q.L*Math.sin(q.th)*dt;q.th+=q.om*dt;const e=Math.PI/2-.03;
      if(q.th>=e){q.th=e;if(q.om>1){Snd.at=[q.x,q.z];Snd.crash(.7*Snd.far(q));Snd.play('clang',.9*Snd.far(q),{x:q.x,z:q.z,rate:.6});const X=q.x+q.nx*q.L*.85,Z=q.z+q.nz*q.L*.85;spark(X,groundY(X,Z)+.1,Z,0xffe0a0,14);if(dist(q,o)<14)G.shake=Math.max(G.shake,.3);
            for(const a of[...people,G.car?null:player]){if(!a||a.state==='dead'||a.rag)continue;const f=(a.x-q.x)*q.nx+(a.z-q.z)*q.nz,l=Math.abs((a.x-q.x)*q.nz-(a.z-q.z)*q.nx);if(f>.3&&f<q.L&&l<.4)hurt(a,R(45,120)*q.L/5,a===player?'npc':'player',q.nx*2,q.nz*2,{blunt:true,fall:true})}
            for(const c of cars){const f=(c.x-q.x)*q.nx+(c.z-q.z)*q.nz,l=Math.abs((c.x-q.x)*q.nz-(c.z-q.z)*q.nx);if(f>.5&&f<q.L&&l<c.W&&c!==G.car){c.dent(0,0,8);hurtCar(c,12,'npc');Glass.crash(c)}}q.om*=-.16}else{q.done=1}}
      q.g.position.set(q.x,groundY(q.x,q.z)+Math.sin(q.th)*.07,q.z);q.g.quaternion.setFromAxisAngle(q.ax,q.th)}
    // burst mains
    for(let i=this.W.length;i--;){const w=this.W[i];w.t-=dt;if(w.t<0){if(w.m){w.m.removeFromParent();w.p.removeFromParent();w.p.material.dispose()}this.W.splice(i,1);continue}const d=Math.hypot(w.x-o.x,w.z-o.z);if(d>85){if(w.m)w.m.visible=false;continue}const k=cl(w.t/8,.15,1);if(!w.m)this.jet(w);w.m.visible=true;w.u=(w.u||0)+dt;w.m.children.forEach((m,j)=>{const h=(j?2.1:3.3)*k*(1+.06*Math.sin(w.u*(9+j*4)));m.scale.set(1+.07*Math.sin(w.u*13+j),h,1+.07*Math.cos(w.u*11+j));m.rotation.y=w.u*(j?-1.3:.8)});this.jt.offset.y=-w.u*1.9%1;const pr=Math.min(3.4,.6+w.u*.16);w.p.scale.set(pr,pr*.8,1);w.p.material.opacity=.5*Math.min(1,w.t/12);w.a=(w.a||0)+dt*(touch?30:62);while(w.a>1){w.a--;const a=R(6.283),s=R(.3,1.7);puff(w.x+Math.sin(a)*.1,w.y+R(1.4,3)*k,w.z+Math.cos(a)*.1,Math.sin(a)*s,R(.5,3.4)*k,Math.cos(a)*s,R(.015,.045),R(.7,1.1),any([0xeaf8fb,0xc8ecf2,0xffffff]),0,10)}
      if((w.s-=dt)<0){w.s=.42;Snd.play('air',.5*Snd.far(w,60)*k,{x:w.x,z:w.z,rate:.75,quiet:1})}
      if(d<1.6&&!G.car){if(Fit.blood>0)Fit.blood=Math.max(0,Fit.blood-dt*.5);if(player.hp<100&&0)player.hp+=0}
      for(const c of cars)if(Math.hypot(c.x-w.x,c.z-w.z)<1.6&&c.speed<14){c.sq=Math.max(c.sq||0,0)-dt*6}}},
  // the jet itself: two sleeves of streaky water sliding upwards, and a puddle that spreads
  jt:null,jet(w){if(!this.jt){const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');for(let i=0;i<230;i++){const X=Math.random()*128,Y=Math.random()*256,l=20+Math.random()*90,g=x.createLinearGradient(0,Y,0,Y+l);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(${225+Math.random()*30|0},244,250,${.12+Math.random()*.4})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;for(const o of[0,-256])x.fillRect(X,Y+o,.6+Math.random()*2.6,l)}this.jt=new T3.CanvasTexture(c);this.jt.wrapS=this.jt.wrapT=T3.RepeatWrapping;
      const pr=[[.07,0],[.085,.25],[.12,.5],[.2,.72],[.34,.88],[.5,.97],[.6,.95],[.72,.8]].map(p=>new T3.Vector2(p[0],p[1]));this.jg=new T3.LatheGeometry(pr,20);this.jm=new T3.MeshLambertMaterial({map:this.jt,color:0xe8f4f8,transparent:true,depthWrite:false,side:T3.DoubleSide,opacity:.95})}
    const g=w.m=new T3.Group();for(let j=0;j<2;j++){const m=new T3.Mesh(this.jg,this.jm);m.renderOrder=4;g.add(m)}g.position.set(w.x,w.y+.05,w.z);scene.add(g);const p=w.p=new T3.Mesh(new T3.CircleGeometry(1,28),new T3.MeshPhongMaterial({color:0x1c2226,specular:0x9ab0bc,shininess:90,transparent:true,opacity:.5,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.set(w.x,w.y+.025,w.z);p.renderOrder=2;scene.add(p)},
  // no more light on the pavement under a lamp that's lying on its side
  dark(x,z){const t=ENV.uLM.value,A=t&&t.image&&t.image.data;if(!A)return;const S=t.image.width,k=S/LMS,P=v=>(v/LMS+.5)*S,r=25;for(let j=Math.max(0,Math.floor(P(z-r)));j<=Math.min(S-1,P(z+r));j++)for(let i=Math.max(0,Math.floor(P(x-r)));i<=Math.min(S-1,P(x+r));i++){const d=Math.hypot((i+.5)/S*LMS-LMS/2-x,(j+.5)/S*LMS-LMS/2-z)/r;if(d>=1)continue;const q=d*r/5,f=Math.sqrt(Math.max(0,1/Math.pow(1+q*q,1.5)-d*.3)*(1-d*d)),n=(j*S+i)*4;A[n]=Math.max(0,A[n]-215*f);A[n+1]=Math.max(0,A[n+1]-168*f);A[n+2]=Math.max(0,A[n+2]-108*f)}t.needsUpdate=true}};
{const f0=Feed.step;Feed.step=function(dt){f0.call(this,dt);try{Knock.step(dt);Bag0.step(dt);Daze.step(dt);const N=Tumble.nr,I=Tumble.in;I.off=!(G.car&&G.car.tip&&G.car.speed<3&&Math.abs(G.car.tip.w)<1);if(!I.off){I.x=G.car.x;I.z=G.car.z}if((Tumble.nt=(Tumble.nt||0)-dt)<0){Tumble.nt=.25;N.off=1;if(!G.car&&G.mode==='play'){const c=cars.find(c=>c.tip&&c.tip.over&&!c.dead&&dist(c,player)<3.4);if(c){N.off=0;N.c=c;N.x=c.x;N.z=c.z}}}}catch(e){if(!Knock.err){Knock.err=1;ERR.push('crash '+e.message)}}}}
