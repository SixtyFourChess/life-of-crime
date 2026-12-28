// Everybody has a body of their own. Age, sex, build and how they live decide how fast they run, how long for, how hard they hit and how much they can take.
const Phys={
  // you, on the same scale as everyone else: an untrained adult sits around forty
  me(){const f=Fit.d();return{str:34+f.str*.5+f.box*.12,spd:38+f.spd*.6-Math.max(0,f.fat-35)*.3,sta:36+f.run*.62-Math.max(0,f.fat-35)*.3,tough:36+f.tough*.55+f.str*.08,vit:40+f.vit*.55-Math.max(0,f.fat-35)*.3,age:27}},
  of(p){if(p===player)return this.me();if(p.phy)return p.phy;const L=p.lk&&p.lk[0]||p.look||'x',u=p.rig&&p.rig.mesh.material.u,M=u&&u.uBod2?u.uBod2.value.y:0,F=u&&u.uBod2?u.uBod2.value.z:0,U=Folks.uni,sport=U.sport.includes(L),hard=U.build.includes(L)||U.fire.includes(L)||U.army.includes(L)||U.guard.includes(L);
    const age=cl(Math.round(sport?22+h01(L+'a')*10:U.biz.includes(L)?32+h01(L+'a')*24:19+Math.pow(h01(L+'a'),1.35)*50)+R(-3,3),18,74),old=Math.max(0,age-44),mid=Math.max(0,age-31),W=p.fem,g=()=>(Math.random()+Math.random()+Math.random()-1.5)*8;
    const q={age,str:43+(W?-10:7)+M*34+F*7-old*.8+(sport?12:0)+(hard?20:0)+g(),spd:53+(W?-5:4)+M*8-F*30-mid*.66+(sport?26:0)+(hard?7:0)+g(),sta:50+(W?1:0)+M*6-F*28-old*.75+(sport?32:0)+(hard?12:0)+g(),tough:44+(W?-5:4)+M*20+F*10-old*.6+(sport?8:0)+(hard?16:0)+g(),vit:52+(W?-2:2)+M*14-F*16-old*.85-(age>62?8:0)+(sport?16:0)+(hard?10:0)+g()};
    const k={cop:[62,60,60,60],swat:[82,66,74,85],hunter:[78,72,76,80],guard:[72,58,62,74]}[p.kind];if(k){[q.str,q.spd,q.sta,q.tough]=k.map(v=>v+g()*.6);q.vit=Math.max(q.vit,k[3])}if(p.team){q.str+=12;q.tough+=10}for(const n of['str','spd','sta','tough','vit'])q[n]=cl(q[n],4,100);q.top=3.1+q.spd*.036;q.wind=q.w0=7+q.sta*.3;
    p.phy=q;p.fl=q.top;p.quick=Math.max(3.4,q.top);if(p.kind==='civ'&&!p.job)p.hp=Math.min(p.hp,100)*(.62+q.vit*.0052+q.tough*.0026);if(p.sp0&&old)p.sp0*=1-old*.011;return q},
  word:q=>q.spd<34?'slow':q.spd<62?'average':'fast',
  // how fast they can go right now
  top(p){const q=this.of(p);return q.wind>0?q.top:q.top*.62},
  step(p,dt){const q=p.phy;if(!q)return;if(p.sp>3)q.wind-=dt*(p.sp/q.top);else if(q.wind<q.w0){q.wind=Math.min(q.w0,q.wind+dt*(q.wind<0?.6:1.3))}if(q.wind<-3&&p.state==='flee'&&!p.puff&&dist(p,player)>26&&!p.crawl){p.puff=1;q.wind=-1;shot(p,'hurtGut')}},
  // would they fancy their chances against you?
  fancies(p){return this.of(p).str+R(-4,4)>this.me().str},
  bars(){const f=Fit.d(),m=this.me(),t=v=>v<45?'Untrained':v<58?'Getting there':v<72?'Fit':v<86?'Strong':'Elite',s=[['Strength',f.str,'#ff6b5a',m.str,'Heavier hits. People weaker than you run'],['Speed',f.spd,'#5ac8fa',m.spd,'How fast you sprint'],['Stamina',f.run,'#ffd60a',m.sta,'How long you can keep it up'],['Fighting',f.box,'#bf5af2',34+f.box*.6,'Cleaner, harder punches'],['Toughness',f.tough,'#30d158',m.tough,'How much a beating takes out of you']];return s.map(([n,v,c,q,d])=>[n,v,c,t(q),d])}};
{const p0=paceOf;paceOf=p=>p===player?p0(p):Math.min(p0(p),Phys.top(p))}
{const s0=seekTo;seekTo=function(p,x,z,sp,dt,...a){return s0(p,x,z,p===player?sp:Math.min(sp,paceOf(p)),dt,...a)}}
{const d0=dressUp;dressUp=function(n){const r=d0(n);if(n.phy)n.phy=null;Phys.of(n);return r}}
{const u0=updatePerson;updatePerson=function(p,dt){Phys.of(p);const r=u0(p,dt);Phys.step(p,dt);return r}}
// getting on and off things with two wheels
{const u0=updatePlayer;updatePlayer=function(dt){if(G.bike&&(player.rag||player.up<1||player.swim||G.car||G.entering||player.state==='dead'||G.held||Cellar.in||G.fly))Bikes.off(!!player.rag||player.up<1);return u0(dt)};
const l0=live;live=function(p,dt,d){const t=p.todo;if(t&&t.n==='cycle')return Bikes.cycle(p,dt,t);return l0(p,dt,d)};
const s0=stepShops;stepShops=function(dt){s0(dt);Bikes.step(dt);if(G.bike){const q=Bikes.nr||(Bikes.nr=Near.add({r:9,on:()=>!!G.bike,say:'get off',use:()=>Bikes.step2()}));q.x=player.x;q.z=player.z}}}
// weaker than you, and nothing in their pocket to even it up: they run
{const p0=provoke;provoke=function(p,k=1){if(p.kind==='civ'&&!p.job&&p.state!=='dead'&&p.state!=='fight'&&!armed(p)){if(!Phys.fancies(p))return false;p.brave=true;k=Math.max(k,.9)}return p0(p,k)}}
{const q0=punched;punched=function(p,c,n){const k=.5+Phys.of(p).str*.0105,h0=hurt;hurt=function(q,d,...a){return h0(q,q===player?d*k:d,...a)};try{return q0(p,c,n)}finally{hurt=h0}}}
{const h0=hurt;hurt=function(p,d,by,kx,kz,o={}){if(p===player&&by!=='self'){const f=Fit.d();d*=1.06-f.tough*(o.blunt?.0042:.0016);if(o.blunt&&d>1)f.tough=Math.min(100,f.tough+Math.min(.35,d*.03)*(1-f.tough/115))}return h0(p,d,by,kx,kz,o)}}
// ---------------------------------------------------------------- sprint drills: out, back, and out again against the clock
JX.t_sprint={n:'Sprint drill',pay:0,d:'',go(J){J.leg=0;J.all=J.left=4;J.a={x:player.x,z:player.z};let q=null;for(let i=0;i<60&&!q;i++){const a=R(6.283),d=R(30,46),x=player.x+Math.sin(a)*d,z=player.z+Math.cos(a)*d;if(!shut(x,z)&&groundY(x,z)>.02&&clear(player,{x,z}))q={x,z}}J.b=q||kerbSpot(30,50);this.next(J)},
  next(J){J.mark=J.leg%2?J.a:J.b;J.r=1.7;J.d0=dist(J.mark,player);J.t=J.d0/(5.1*Fit.pace())+1.6;J.tt=J.t;J.say=`Sprint! Leg ${J.leg+1} of 4`},
  step(J){if(G.car)return endJob(false,'On foot, I said.');if(stars())return endJob(false,'Different kind of running now.');if(J.t<.1)return endJob(false,'Too slow. Again tomorrow.');if(dist(J.mark,player)<1.9){const k=cl(J.t/J.tt,0,1);Snd.play('whistle',.6);Fit.gain('spd',1+k*2.4);Fit.gain('run',.6);J.leg++;J.left--;if(J.leg>3){G.job=null;Gps.t=0;addXp(25);return big('DRILL DONE',`Speed ${Math.round(Fit.d().spd)}`,'good')}this.next(J)}},end(){}};
if(Gym.at){const y=Gym.at;Near.add({x:y.x+2.3,z:y.z-1.35,r:1.1,on:()=>!Gym.s,say:'pull-ups',use:()=>Gym.start('pull',{x:y.x+2.3,z:y.z-1.84,h:Math.PI})});Near.add({x:y.x-2.6,z:y.z+1.5,r:1.15,on:()=>!Gym.s,say:'conditioning squats',use:()=>Gym.start('tough',{x:y.x-2.6,z:y.z+1.5,h:0})});Near.add({x:y.x+4.6,z:y.z+.6,r:1.3,on:()=>!Gym.s&&!G.job,say:'run a sprint drill',use:()=>stars()?toast('Not now'):startX('t_sprint')});
  const s0=Gym.step;Gym.step=function(dt){s0.call(this,dt);const s=this.s,p=player;if(!s||s.k==='box'||s.k==='str')return;s.lt+=dt;const u=s.lift?cl(s.lt/1.35,0,1):0,m=Math.sin(u*Math.PI)*s.lift;if(u>=1)s.lift=0;
    if(s.k==='tough'){if(!p.act||p.act.name!=='squat'){p.play('squat',.001,.15);if(p.act)p.act.root=1}if(p.act){p.act.rate=0;p.act.t=CLIPS.squat.t*lerp(.02,.5,m)}}else{p.loop='idle';p.pull=m}}}
// pull-ups: hands on the bar, and the rest of you goes up to meet it
{const hT=new T3.Vector3(),a0=Person.prototype.animate;Person.prototype.animate=function(dt){const r=a0.call(this,dt);if(this!==player)return r;const on=Gym.s&&Gym.s.k==='pull'?1:0;this.hang=damp(this.hang||0,on,on?6:12,dt);if(this.hang<.02||!on&&G.car){this.hang=0;return r}
  const k=this.hang,m=this.pull||0,sc=this.rig.rest[3][1]/1.323,top=2.42,up=Math.max(.04,top-2.02*sc)+m*.55*sc,B=this.rig;for(const s of[-1,1]){hT.set(s*.27,top-up,.16);reach(this,s,hT,k,s*.9,-.5-m*.4,-.25-m*.3)}this.root.position.y=this.y+up*k;if(on&&fpOn())pitch=damp(pitch,.62-m*.75,5,dt);this.hangY=up*k;return r}}
// faces: everybody near enough to see
{const seen=(p,dt)=>{const c=cam.position,x=p.x-c.x,z=p.z-c.z;if(x*x+z*z<260)Mug.step(p,dt,Math.hypot(x,z))};
const u0=updatePerson;updatePerson=function(p,dt){const r=u0(p,dt);if(!p.removed)seen(p,dt);return r};
const y0=updatePlayer;updatePlayer=function(dt){const r=y0(dt);if(player.root.visible)seen(player,dt);return r};
const s0=Talk.say;Talk.say=function(p,x,s){if(p)p.tkT=G.time+Math.min(4,.6+(''+x).length*.055);return s0.apply(this,arguments)}}