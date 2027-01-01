// Gunfights: lean round a corner, pop up over a bonnet, keep their heads down and have yours kept down. Everybody runs out of bullets.

const Duel={sup:0,el:null,lean:0,want:0,side:0,pk:null,lt:0,cur:null,heat:0,N:[],camp:{x:0,z:0,t:0},nt:0,flash:0,tip:0,
  MAG:{Pistol_1:12,Silenced:9,Revolver:6,Shotgun_1:6,SMG:30,Rifle:30,Sniper:5},
  armedUp:()=>G.mode==='play'&&!G.car&&!player.rag&&player.up===1&&!!WEAPONS[G.wi].clip&&!player.swim&&!player.act&&!player.air&&!(G.rollT>0)&&(aimHeld||touch&&aimT>.5),
  at:()=>({x:player.x-Math.cos(yaw)*Duel.lean*.46,z:player.z+Math.sin(yaw)*Duel.lean*.46}),
  // how far you could see from here, walls and parked cars both
  ray(x,y,z,dx,dz,m){let t=rayWorld({x,y,z},{x:dx,y:0,z:dz},m,true);for(const c of cars)if(Math.abs(c.x-x)<m+3&&Math.abs(c.z-z)<m+3)t=Math.min(t,rayCarMesh(V(x,y,z),V(dx,0,dz),c));return t},
  // ------------------------------------------------------------ cover
  look(dt){const p=player,up=this.armedUp();
    if(!up){this.want=0;if(this.pk&&!aimHeld){const k=this.pk;this.pk=null;if(Math.hypot(k.x-p.x,k.z-p.z)<1.3&&!G.sneak&&G.mode==='play'&&!G.car&&!p.rag)G.sneak=true}}
    else if((this.lt-=dt)<0){this.lt=.08;const s=Math.sin(yaw),c=Math.cos(yaw),y=p.y+(G.sneak?1:1.45);
      // crouched behind something low: come up just enough to shoot over it
      if(G.sneak&&this.ray(p.x,p.y+.75,p.z,s,c,1.9)<1.9&&this.ray(p.x,p.y+1.6,p.z,s,c,5)>=5){this.pk={x:p.x,z:p.z};G.sneak=false}
      if(p.sp<2.6){const b=this.ray(p.x,y,p.z,s,c,1.5);if(b<1.5||this.want){let w=0;const T=d=>{const X=-c*d,Z=s*d;return this.ray(p.x,y,p.z,X,Z,.85)>=.8&&this.ray(p.x+X*.56,y,p.z+Z*.56,s,c,4)>=4};
            if(b<1.5){const o=this.want?[this.want,-this.want]:this.force?[this.force]:[1,-1];for(const d of o)if(T(d)){w=d;break}}this.want=w;if(w&&!this.tip){this.tip=1}}}else this.want=0}
    const q=up&&keys.KeyQ?-1:this.want;this.lean=G.lean=damp(this.lean,q,11,dt);if(Math.abs(this.lean)<.004)this.lean=G.lean=0},
  // ------------------------------------------------------------ being shot at
  hush(v){this.sup=Math.min(1,this.sup+v)},
  veil(dt){this.sup=Math.max(0,this.sup-dt*(this.sup>.6?.42:.3));if(this.sup>0||this.on){if(!this.el){const e=this.el=document.createElement('div');e.id='pinned';e.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 42%,rgba(10,8,6,.62) 100%)';document.body.append(e)}const k=this.sup;this.el.style.opacity=k.toFixed(2);const b=k>.35?(k-.35)*3:0;this.el.style.backdropFilter=b>.15?`blur(${b.toFixed(1)}px)`:'none';this.el.style.webkitMaskImage=this.el.style.maskImage='radial-gradient(ellipse at center,transparent 30%,#000 75%)';this.on=k>0;
      // hands shake when it's coming in thick
      if(k>.15&&aimHeld&&!G.car&&G.mode==='play'){const t=G.time*9;yaw+=Math.sin(t*1.7)*Math.cos(t*.63)*k*.05*dt;pitch+=Math.sin(t*1.3+2)*Math.cos(t*.9)*k*.045*dt}}
    if(this.flash>0){this.flash=Math.max(0,this.flash-dt*(this.flash>1?1:.42));const e=this.fe||(this.fe=(()=>{const e=document.createElement('div');e.id='flashed';e.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;background:#fff;opacity:0';document.body.append(e);return e})());e.style.opacity=Math.min(1,this.flash)}else if(this.fe&&this.fe.style.opacity!=='0')this.fe.style.opacity=0},
  // ------------------------------------------------------------ running dry
  spent(p){if(p.mag!==undefined&&p.mag<90&&p.kind==='civ'&&!p.team)return;const m=this.MAG[p.wep]||12;if(p.rnd===undefined)p.rnd=Math.ceil(m*R(.5,1));if(--p.rnd>0)return;const sg=p.wep==='Shotgun_1';p.rnd=m;p.dry0=p.dryT=sg?R(2.6,3.4):R(1.9,2.6);p.cool=Math.max(p.cool,p.dryT+.25);const s=p.tac;if(s&&s.m==='in'){s.up=0;s.t=p.dryT;s.n++}Snd.play('mag',.5*Snd.far(p,30),{x:p.x,z:p.z});if(dist(p,pos())<32&&!((this.ry||0)>G.time)&&!p.rag){this.ry=G.time+R(3,6);Talk.say(p,any(['Reloading!','I\'m out! Cover me!','Changing mags!','Reloading, reloading!']),1.3)}},
  // ------------------------------------------------------------ thrown things
  sit(dt){const C=this.camp,o=player;if(G.car||G.mode!=='play'||Math.hypot(o.x-C.x,o.z-C.z)>4){C.x=o.x;C.z=o.z;C.t=0;return}C.t+=dt;if(C.t<8||G.time<this.nt||shopIn)return;this.nt=G.time+1.2;
    const p=people.find(p=>p.wep&&!p.rag&&p.state!=='dead'&&p.up===1&&!p.crawl&&!(p.dryT>0)&&!p.act&&((p.kind==='swat'&&stars()>=4)||p.team&&p.foe===o&&p.war)&&dist(p,o)>9&&dist(p,o)<25&&G.time-(p.tac?p.tac.T:-9)<1);if(!p||rayWorld({x:p.x,y:p.y+2.4,z:p.z},{x:0,y:1,z:0},6)<6)return;this.nt=G.time+R(15,26);C.t=3;this.toss(p,o,p.kind==='swat'?'flash':'frag')},
  toss(p,o,k){p.play('slash',1.6,.12,true);p.h=Math.atan2(o.x-p.x,o.z-p.z);Talk.say(p,k==='flash'?any(['Flash out!','Flashbang!']):any(['Grenade!','Eat this!','Frag out!']),1.3);
    setTimeout(()=>{if(p.removed||p.rag||p.state==='dead'||G.mode!=='play')return;const m=new T3.Mesh(k==='flash'?this.can():extraGeo('Grenade'),vcMat);m.castShadow=true;scene.add(m);const x=o.x+R(-1.6,1.6)-p.x,z=o.z+R(-1.6,1.6)-p.z,d=Math.hypot(x,z),T=cl(d/11,.8,1.9);this.N.push({k,m,x:p.x,y:p.y+1.7,z:p.z,vx:x/T,vz:z/T,vy:(-1.6+4.9*T*T)/T,t:T+(k==='flash'?.75:2)});Snd.whoosh(.6*Snd.far(p))},230)},
  can(){return this.cg||(this.cg=(()=>{const a=dye(new T3.CylinderGeometry(.032,.032,.13,12),0x2b3134),g=a;return g})())},
  fly(dt){for(let i=this.N.length;i--;){const n=this.N[i];n.t-=dt;n.vy-=9.8*dt;n.x+=n.vx*dt;n.y+=n.vy*dt;n.z+=n.vz*dt;const h=pushOut3(n,.06);if(h){const v=n.vx*h.x+n.vy*h.y+n.vz*h.z;if(v<0){n.vx-=h.x*v*1.35;n.vy-=h.y*v*1.35;n.vz-=h.z*v*1.35;if(v<-1.2)Snd.play('clang',cl(-v/12,.1,.5)*Snd.far(n,40),{x:n.x,z:n.z,rate:1.8})}}
      const f=groundY(n.x,n.z)+.05;if(n.y<f){n.y=f;if(n.vy<-1.2)Snd.play('clang',cl(-n.vy/12,.1,.45)*Snd.far(n,40),{x:n.x,z:n.z,rate:1.9});n.vy=n.vy<-1?-n.vy*.32:0;const k=n.vy?.62:Math.exp(-dt*3);n.vx*=k;n.vz*=k}n.m.position.set(n.x,n.y,n.z);n.m.rotation.x+=dt*(n.vy||Math.hypot(n.vx,n.vz)*3);n.m.rotation.z+=dt*Math.abs(n.vy)*.7;
      if(n.t<0){n.m.removeFromParent();this.N.splice(i,1);if(n.k==='flash')this.bang(n);else blast(n.x,Math.max(n.y,.1),n.z,n.mine?'player':'npc',.85)}}
    const q=this.N.find(n=>n.k==='frag'&&!n.mine&&n.t>.25&&n.y<player.y+.6&&Math.hypot(n.x-player.x,n.z-player.z)<2.1);this.nr.off=q&&!G.car?0:1;if(q){this.nr.x=q.x;this.nr.z=q.z;this.nr.c=q}},
  // white, then nothing but ringing
  bang(n){const d=dist(n,pos());Snd.at=[n.x,n.z];Snd.boom(.55*Snd.near(d,120));flash.position.set(n.x,n.y+.8,n.z);flash.intensity=700;for(let i=0;i<14;i++)puff(n.x,n.y+.2,n.z,R(-2,2),R(.5,2.5),R(-2,2),R(.1,.3),R(.6,1.6),0xe8e8e4,.7);
    const see=clear(n,pos(),n.y+.3,1.5),a=Math.cos(angd(yaw,Math.atan2(n.x-player.x,n.z-player.z)));if(see&&d<15&&!G.car){const k=(1-d/16)*(a>.2?1:a>-.4?.6:.3);this.flash=Math.max(this.flash,.5+k*2.4);this.hush(.8);G.shake=Math.max(G.shake,.5*k);Space.ringing(k)}
    for(const p of people)if(p.state!=='dead'&&!p.rag&&dist(p,n)<7&&p.kind!=='swat'&&clear(p,n)){if(p.kind==='civ'&&!p.team){p.state='cower';p.t=R(3,6)}p.react=Math.max(p.react||0,2.5)}},
  // ------------------------------------------------------------ what a bullet does next
  // who's standing behind whoever, or whatever, you just shot
  through(w){if(!(w.dmg>=50||w.id==='Rifle'||w.id==='Sniper')||w.stun||w.rocket||w.pellets||w.nade)return null;const o=cam.position.clone(),d=cam.getWorldDirection(V()),W=rayWorld(o,d,w.range,true),H=[];for(const p of people){const h=rayPerson(o,d,p);if(h&&h.t<W&&h.t>.3)H.push({p,h,t:h.t})}if(!H.length)return null;H.sort((a,b)=>a.t-b.t);let ct=1e9,cc=null;for(const c of cars){if(c===G.car||dist(c,player)>50)continue;const t=rayCarMesh(o,d,c);if(t<ct){ct=t;cc=c}}
    if(ct<H[0].t){const y=o.y+d.y*ct-cc.y;return y>cc.hood*.9&&H[0].t<ct+7?[{...H[0],k:.5,d}]:null}
    return H[1]&&H[1].t<H[0].t+9&&H[1].t<ct?[{...H[1],k:w.id==='Sniper'?.8:.55,d}]:null},
  step(dt){this.look(dt);this.veil(dt);this.sit(dt);this.fly(dt);this.heat=Math.max(0,this.heat-dt*3.2);
    if(this.heat>7&&!G.car&&WEAPONS[G.wi].clip&&player.rig.grip&&Math.random()<dt*(6+this.heat)){const w=WEAPONS[G.wi],m=player.rig.grip.localToWorld(V(-(w.mz||.3),.08,0));puff(m.x,m.y,m.z,R(-.05,.05),R(.25,.5),R(-.05,.05),.012,R(.7,1.3),0xc4c0ba,.1)}
    for(const p of people)if(p.dryT>0){p.dryT-=dt;p.rel=p.rag||p.state==='dead'?0:cl(1-p.dryT/p.dry0,.01,.99);if(p.dryT<=0||p.rag||p.state==='dead'){p.dryT=0;p.rel=0;if(p.state!=='dead')Snd.play('lever',.35*Snd.far(p,24),{x:p.x,z:p.z})}}}};
Duel.nr=Near.add({x:0,z:0,r:2.2,off:1,c:null,say:K=>`${K}  throw it back!`,use(){const n=Duel.nr.c;if(!n||n.mine)return;n.mine=1;n.t=Math.max(n.t,1);n.x=player.x+Math.sin(yaw)*.5;n.z=player.z+Math.cos(yaw)*.5;n.y=player.y+1.5;n.vx=Math.sin(yaw)*13;n.vz=Math.cos(yaw)*13;n.vy=4.5;player.h=yaw;player.play('slash',1.9,.12,true);Snd.whoosh()}});

{// your body goes with it: the whole of you tips from the feet
 const a0=Person.prototype.animate;Person.prototype.animate=function(dt){if(this===player&&this.tp){this.tp=0;this.root.position.set(this.x,this.y,this.z);this.root.rotation.set(0,this.h,0);this.root.updateMatrixWorld(true)}const r=a0.call(this,dt);if(this===player&&Duel.lean&&!this.rag&&!this.pedal&&!G.car){const l=Duel.lean,q=this.root;this.tp=1;q.rotation.set(0,this.h,l*.24,'YXZ');q.position.x-=Math.cos(this.h)*l*.1;q.position.z+=Math.sin(this.h)*l*.1;q.updateMatrixWorld(true)}return r};
 const u0=updateCamera;updateCamera=function(dt){u0.call(this,dt);if(Duel.lean&&!G.car&&player.fpv>.5&&!G.scoped)cam.rotateZ(-Duel.lean*.1)};
 // lean out and they can see you, but there's a lot less of you to hit
 const c0=clear;clear=function(a,b,...z){const r=c0(a,b,...z);if(r||b!==player||Math.abs(Duel.lean)<.5)return r;return c0(a,Duel.at(),...z)};
 const n0=npcShoot;npcShoot=function(p,o,d){const me=o===player&&!G.car,L=me&&Math.abs(Duel.lean)>.4,h=player.hp;if(p.dryT>0)return;if(L&&Math.random()<.45)o={x:player.x,z:player.z};else if(L)o=Duel.at();const r=n0.call(this,p,o,d);Duel.spent(p);
   if(player.hp>=h&&d<60){Duel.hush(p.wep==='Shotgun_1'?.3:p.kind==='swat'?.24:.17);
     // the ones that miss still land somewhere
     if(!G.car&&d>3){const e=()=>R(-.9,.9),x=player.x+e()-p.x,z=player.z+e()-p.z,l=Math.hypot(x,z)||1,D={x:x/l,y:R(-.06,.05),z:z/l},S={x:player.x+D.x*1.1,y:player.y+R(.7,1.8),z:player.z+D.z*1.1};if(c0(p,player)){const t=rayWorld(S,D,26,true);if(t<25.5){const q=V(S.x+D.x*t,S.y+D.y*t,S.z+D.z*t);bulletHole(q,D);if(d<40)spark(q.x,q.y,q.z,0xd8cdb8,2)}}}}
   return r};
 const m1=mobShoot;mobShoot=function(p){if(p.dryT>0)return;const r=m1.apply(this,arguments);Duel.spent(p);return r};
 // gangs, guards and your own people fight from behind things too
 const s0=Squad.shoot;Squad.shoot=function(p,o,d,S0){const f=Duel.cur;if(!f)return s0.call(this,p,o,d,S0);const me=f===player,flat=me?!G.car&&(!!player.rag||player.up<1):!!f.rag;if(p.cool<0&&p.aim>.85&&p.react<0&&p.los&&G.mode==='play'&&!(flat&&Math.random()<.97)&&!Duel.mates(p,o)){if(me){if(G.shotGap>0)return false;npcShoot(p,player,d);G.shotGap=.34;p.hot=G.time+20}else mobShoot(p,f,o,d);if(!(mobFight.t>G.time)){mobFight.t=G.time+1.4;scare(p,24)}return true}return false};
 Duel.mates=(p,o)=>{const x=o.x-p.x,z=o.z-p.z,l=Math.hypot(x,z)||1;for(const q of people){if(q===p||q.team!==p.team||q.state==='dead'||q.rag)continue;const f=((q.x-p.x)*x+(q.z-p.z)*z)/l;if(f>.4&&f<l&&Math.abs((q.x-p.x)*z-(q.z-p.z)*x)/l<.45&&!(q.sneak&&f>2))return true}return false};
 const f0=mobFight;mobFight=function(p,f,dt,slow,out){const me=f===player;if(p.wep&&f&&!(me&&G.car)&&!p.rag&&p.up!==0){const o=me?player:f.rag?f.rag.x[0]:f,d=dist(p,o);if(d>6&&d<32&&!(me&&closeIn(p,d))){p.lookY=Math.atan2(o.x-p.x,o.z-p.z);p.loop=null;p.sit=0;if((p.lt-=dt)<0){p.lt=.3+R(.2);p.los=d<46&&clear(p,o)}if(!p.shout){p.shout=1;speak(p,p.kind==='cop'?'freeze':'mad',.7)}const ready=hands(p,p.wep,dt);Duel.cur=f;let r=false;const L0=Squad.L;if((p.sqT=(p.sqT||0)-dt)<0||!p.sqL){p.sqT=R(1.6,2.4);p.sqL=people.filter(q=>q.team===p.team&&q.wep&&q.foe===f&&q.state!=='dead'&&!q.rag);const i=Math.max(0,p.sqL.indexOf(p)),q=p.sqL[0]||p;p.sqa=Math.atan2(q.x-o.x,q.z-o.z)+Squad.O[i%10]*.8}Squad.L=p.sqL;try{r=Squad.act(p,o,d,dt,slow,ready,2)}finally{Duel.cur=null;Squad.L=L0}if(r){out.aim=p.dryT>0?0:p.tac.a;return}}}return f0.apply(this,arguments)};
 // dust off a wall, grit off the road, and now and then one that whines away
 const b0=bulletHole;bulletHole=function(e,d){b0(e,d);const o=pos(),q=Math.hypot(e.x-o.x,e.z-o.z);if(q>70||e.x>1500)return;const g=e.y<.35,n=q>30?2:4;for(let i=0;i<n;i++)puff(e.x-d.x*.06,e.y+.03,e.z-d.z*.06,-d.x*R(.3,1.6)+R(-.5,.5),g?R(.8,2.4):R(-.1,.9),-d.z*R(.3,1.6)+R(-.5,.5),R(.02,.06),R(.5,1.1),g?0x8d877c:0xbdb5a6,.42);for(let i=0;i<(q>30?1:3);i++)puff(e.x-d.x*.06,e.y+.03,e.z-d.z*.06,-d.x*R(1,3)+R(-1.2,1.2),R(.6,2.8),-d.z*R(1,3)+R(-1.2,1.2),R(.008,.018),R(.6,.9),0x6a6459,0,11);
   if(Math.random()<(g&&Math.abs(d.y)<.3?.4:.14)){const v=.42*Snd.far({x:e.x,z:e.z},60);Snd.play('lever',v,{x:e.x,z:e.z,rate:R(2.4,3.2),len:.06});Snd.play('swoop',v*.8,{x:e.x,z:e.z,rate:R(1.9,2.7),len:.34,at:.01})}};
 attack=(p0=>function(){const i=G.wi,w=WEAPONS[i],c=G.clip[i],T=w.clip&&c>0&&cool<=0&&!(G.reload>0)?Duel.through(w):null,r=p0.apply(this,arguments);if(!(w.clip&&G.clip[i]<c)||G.wi!==i)return r;
   if(!w.stun){Duel.heat+=1;const k=w.kick||.018,a=w.rate<.15?1:.55,s=G.sneak||Duel.pk?.7:1;if(!G.car){pitch=Math.min(1.35,pitch+k*.24*a*s);yaw+=R(-1,1)*k*.42*a*s}}
   if(T)for(const q of T){if(q.p.removed)continue;const was=q.p.state==='dead';hurt(q.p,w.dmg*q.k,'player',q.d.x*3,q.d.z*3,{zone:q.h.zone,hit:q.h.hit,up:.4});if(!was){$('cross').className=q.p.state==='dead'?'kill':'hit';clearTimeout(p0.t);p0.t=setTimeout(()=>$('cross').className='',140)}}
   return r})(attack);
 const z0=Feed.step;Feed.step=function(dt){z0.call(this,dt);try{Duel.step(dt)}catch(e){if(!Duel.err){Duel.err=1;ERR.push('duel '+e.message+' '+(e.stack||'').slice(0,160))}}}}
