// What makes them look alive. The clips only know how to walk and eat; this is everything on top: a head that comes up and follows you, ears that turn before the head does,
// a tail that never stops, a blink, ribs going after a run, lying up in the heat, two stags with a disagreement, a fox that jumps on its dinner.
const Alive={
  Q:new T3.Quaternion(),P:new T3.Quaternion(),I:new T3.Quaternion(),X:new T3.Vector3(1,0,0),Y:new T3.Vector3(0,1,0),Z:new T3.Vector3(0,0,1),
  // which bones matter, worked out once for each skeleton
  rig(T){if(T.rig)return T.rig;const n=T.D.names,f=r=>n.map((q,i)=>r.test(q)?i:-1).filter(i=>i>=0),two=n.includes('Ear3.L');return T.rig={neck:f(/^Neck/),head:n.indexOf('Head'),earL:n.indexOf(two?'Ear2.L':'Ear1.L'),earR:n.indexOf(two?'Ear2.R':'Ear1.R'),tail:f(/^Tail/),chest:n.indexOf('Torso2'),low:f(/^FrontLowerLeg/)}},
  // turn one bone about an axis of the animal, not of the bone
  turn(d,i,ax,a){if(i<0||Math.abs(a)<.0015)return;const B=d.B,par=d.T.D.par,P=this.P.identity();for(let p=par[i];p>=0;p=par[p])P.premultiply(B[p].quaternion);this.Q.setFromAxisAngle(ax,a);this.I.copy(P).invert();B[i].quaternion.premultiply(this.I.multiply(this.Q).multiply(P))},
  live(d,dt){const r=this.rig(d.T),S=d.S,L=d.lv||(d.lv={y:0,p:0,gy:0,gt:0,bl:R(4),eL:0,eR:0,tf:0,ph:R(9),pant:0,sh:0,lie:0});if(d.dead)return this.eyes(d,L,0);
    const run=d.sp>5;L.pant=damp(L.pant,run?1:0,run?.35:.06,dt);L.ph+=dt*(1.5+7*L.pant+(S.small?2.5:0));
    // where it's looking
    let y=0,p=0,k=3.2;const me=d.st==='alert'||d.st==='warn'||d.st==='charge'||d.st==='hunt'&&d.herd.prey===player||d.st==='graze'&&(d.rest||d.look>0)&&d.a>.12,on=d.watch&&!d.watch.gone?d.watch:me?player:null;
    if(run)y=cl(angd(d.h,d.st==='flee'?d.fh:d.h)*.5,-.5,.5);
    else if(on){const e=angd(d.h,Math.atan2(on.x-d.x,on.z-d.z));y=Math.abs(e)<2.5?e:0;k=6}
    else if(d.clip==='Eating'||d.clip==='Idle_Headlow'){if((L.gt-=dt)<0){L.gt=R(1,3.4);L.gy=R(-.34,.34)}y=L.gy;k=1.6;p=.025*Math.sin(L.ph*2.3)}
    else{if((L.gt-=dt)<0){L.gt=R(.9,4);L.gy=Math.random()<.3?0:R(-1.1,1.1);L.gp=R(-.12,.1)}y=L.gy;p=L.gp||0;k=4}
    const mx=S.d==='boar'?.7:S.d==='bear'?1:1.45;L.y=damp(L.y,cl(y,-mx,mx),k,dt);L.p=damp(L.p,p,3,dt);
    // shaking the flies off, all the way down the neck
    if(L.sh>0){L.sh-=dt}else if(!run&&Math.random()<dt*.018)L.sh=.7;const sh=L.sh>0?Math.sin(L.sh*46)*.3*Math.sin(cl(L.sh/.7,0,1)*Math.PI):0;
    const N=r.neck,br=Math.sin(L.ph)*(.008+.04*L.pant),w=1/(N.length+1.4);for(const i of N){this.turn(d,i,this.Y,L.y*w);if(L.p)this.turn(d,i,this.X,-L.p*w)}this.turn(d,r.head,this.Y,L.y*w*1.4+sh*.3);if(sh)this.turn(d,r.head,this.Z,sh);L.lo=damp(L.lo||0,d.st==='spar'&&d.foe&&dist(d,d.foe)<4.6?1:0,4,dt);if(L.lo>.01){const k=L.lo*(.27+.05*Math.sin(L.ph*3));for(const i of N)this.turn(d,i,this.X,k);this.turn(d,r.head,this.X,k*1.9);this.turn(d,r.head,this.Z,L.lo*.16*Math.sin(L.ph*1.3))}if(N.length)this.turn(d,N[0],this.X,br);if(d.limp&&d.sp>.3)this.turn(d,N[0],this.X,.14*Math.max(0,Math.sin(d.u*6.283)));
    if(r.chest>=0){const b=1+Math.sin(L.ph)*(.007+.02*L.pant);d.B[r.chest].scale.set(b,1,b);for(let i=0;i<d.B.length;i++)if(d.T.D.par[i]===r.chest)d.B[i].scale.set(1/b,1,1/b)}
    // each ear has its own mind, until both of them point at you
    if(r.earL>=0){for(const s of[-1,1]){const n=s>0?'eL':'eR';if(L[n]>0)L[n]-=dt;else if(Math.random()<dt*(d.st==='alert'?.25:.5))L[n]=.26}const f=t=>t>0?Math.sin(t/.26*Math.PI*2)*.55:0,back=run||d.st==='charge'?-.75:0,to=me?cl(L.y*.35,-.4,.4):0;this.turn(d,r.earL,this.Y,f(L.eL)+to);this.turn(d,r.earR,this.Y,-f(L.eR)+to);if(back){this.turn(d,r.earL,this.X,back);this.turn(d,r.earR,this.X,back)}}
    // tail: a flick now and then, and straight up when a deer runs
    if(r.tail.length){const deer=S.d==='stag'||S.d==='hind',up=damp(L.up||0,deer?(d.st==='flee'?1.75:d.st==='alert'?.5:0):S.d==='boar'?(run?1.1:0):S.d==='hare'?0:run?.55:0,7,dt);L.up=up;if((L.tf-=dt)<-R(1.2,7))L.tf=R(.35,.8);const q=L.tf>0?Math.sin(L.tf*34)*(deer?.55:S.d==='boar'?.7:.12):0,sw=S.d==='wolf'||S.d==='fox'?.16*Math.sin(L.ph*.7):0,n=Math.min(3,r.tail.length);for(let i=0;i<n;i++)this.turn(d,r.tail[i],this.Y,(q+sw)/n);if(up)this.turn(d,r.tail[0],this.X,up)}
    this.eyes(d,L,dt)},
  lid:new T3.MeshStandardMaterial({color:0x3a2a1e,roughness:.9}),glow:new T3.MeshBasicMaterial({color:0xcfe8a0,fog:false}),
  // lids, and the green shine you get back when a light finds them after dark
  eyes(d,L,dt){if(!d.eyes){const m=Deer.mats().eye;d.eyes=[];d.root.traverse(o=>{if(o.isMesh&&o.material===m){o.userData.s=o.scale.x;d.eyes.push(o)}})}const M=Deer.mats().eye,D=Math.hypot(d.x-cam.position.x,d.z-cam.position.z);if((L.bl-=dt)<-.13)L.bl=d.st==='alert'?R(3,8):R(1.2,5.5);let m=L.bl<0||d.dead&&d.deadT>1.2&&0?this.lid:M;
    if(m===M&&!d.dead&&ENV.uNight.value>.35){const c=G.car,l=c?c.h:yaw,o=c||player,e=Math.abs(angd(l,Math.atan2(d.x-o.x,d.z-o.z))),f=Math.abs(angd(d.h+L.y,Math.atan2(o.x-d.x,o.z-d.z)));if((c?e<.45&&D<110:G.scoped&&D<160)&&f<1.35)m=this.glow}
    for(const q of d.eyes){if(q.material!==m){q.material=m;q.scale.setScalar(q.userData.s*(m===this.glow?1+Math.min(1.6,D/45):1))}}},
  // no two the same: the coat a shade lighter, darker, redder
  TINT:[[1,1,1],[.84,.82,.8],[1.13,1.08,1],[1.04,.94,.86],[.93,.95,.98]],
  coat(d,n){const c=Deer.mats(),K=c.tints||(c.tints=[]);if(!n)return;const S=K[n]||(K[n]=[c.base,...c.shell].map(m=>{const q=m.clone();q.onBeforeCompile=m.onBeforeCompile;q.customProgramCacheKey=m.customProgramCacheKey;q.color.setRGB(...this.TINT[n]);return q}));d.m.material=S[0];d.sh.forEach((q,i)=>q.material=S[i+1])}
};
{const f0=Deer.make;Deer.make=function(k,s){const d=f0.call(this,k,s);Alive.coat(d,Math.random()*Alive.TINT.length|0);return d}}
{const f0=Deer.pose;Deer.pose=function(d,dt,rate,once){f0.call(this,d,dt,rate,once);if(d.S&&(d.root.visible||once))Alive.live(d,dt)}}
// ---------------------------------------------------------------- what they do all day
{const f0=Bush.think;Bush.think=function(d,dt){const H=d.herd,S=d.S,w=player.x-d.x,v=player.z-d.z;d.hop=0;
  if(d.dead){if(d.fling&&d.deadT<1.4){const k=Math.exp(-d.deadT*2.6);d.x+=d.fvx*k*dt;d.z+=d.fvz*k*dt;d.h+=dt*k*d.fling*.12}return f0.call(this,d,dt)}
  // lying up, chewing. A sound has to be close or loud before it stands
  if(d.st==='bed'){d.sp=0;d.lieK=damp(d.lieK||0,1,1.6,dt);d.t-=dt;d.clip==='Idle'||Deer.play(d,'Idle',2);if((d.seenT-=dt)<0){d.seenT=.25;d.a=cl(d.a+(this.sense(d)*.7>.05?this.sense(d)*.15:-.03),0,1.2);d.rest=1}if(d.a>.5||d.t<0){d.st=d.a>.5?'alert':'graze';d.t=R(3,6);d.rest=0}this.pose(d,dt,.8);return}
  if(d.lieK>0)d.lieK=d.lieK<.02?0:damp(d.lieK,0,d.st==='flee'?9:2.2,dt);
  // two stags. Antlers down, shoving
  if(d.st==='spar'){const o=d.foe;d.t-=dt;if(!o||o.dead||o.st!=='spar'||d.t<0||dist(d,player)<26&&this.sense(d)>.25){if(o&&o.st==='spar'){o.st='graze';o.foe=null;o.t=R(5,12);o.rest=1}d.foe=null;if(d.t>=0){d.st='graze';return this.react(d)}d.st='graze';d.t=R(2,5);d.to=null;return}
    const a=Math.atan2(o.x-d.x,o.z-d.z),r=dist(d,o),want=3*(S.b*.6+.4);if(r>want+1.6){this.go(d,a,2.2,dt);Deer.play(d,'Walk',4);return this.pose(d,dt,d.sp/(S.wk*d.size))}const e=angd(d.h,a);d.h+=cl(e,-dt*3,dt*3);const f=(r-want)*2.4+(d.lead?1:-1)*.75*Math.sin(this.t*.9+H.i),q={x:d.x+Math.sin(a)*f*dt,z:d.z+Math.cos(a)*f*dt};this.push(q,.4);d.x=q.x;d.z=q.z;d.sp=.3;Deer.play(d,'Idle_Headlow',5);if((d.cl=(d.cl||0)-dt)<0&&d.lead){d.cl=R(.5,2.2);Wild.at('dbark',d.x,d.z,140,.12,{rate:2.2});const n=Snd.near(dist(d,player),120);if(n>.02)Snd.play('wood',.6*n,{x:d.x,z:d.z,rate:R(1.1,1.5)})}return this.pose(d,dt,1.6+.8*Math.sin(this.t*3+d.x))}
  // a fox hears something under the grass
  if(d.st==='pounce'){d.pn+=dt;const u=d.pn;d.watch=null;if(u<1.3){d.sp=damp(d.sp,0,8,dt);Deer.play(d,'Idle_Headlow',5);return this.pose(d,dt,.4)}const t=(u-1.3)/.62;if(t<1){d.hop=4*t*(1-t)*.95;d.pitch=.75*Math.cos(t*Math.PI)*-1;const q={x:d.x+Math.sin(d.h)*3.1*dt,z:d.z+Math.cos(d.h)*3.1*dt};this.push(q,.2);d.x=q.x;d.z=q.z;Deer.play(d,'Gallop',9);return this.pose(d,dt,.5)}d.pitch=0;d.st='graze';d.to=null;d.t=R(4,9);d.look=0;return}
  d.limp=d.hurt&&(d.zone==='leg'||d.zone==='ham');
  f0.call(this,d,dt);if(d.dead||!H)return;
  // keep off each other's toes
  if((d.sepT=(d.sepT||0)-dt)<0){d.sepT=.12;for(const q of H.L){if(q===d||q.dead||q.st==='spar')continue;const x=d.x-q.x,z=d.z-q.z,r=Math.hypot(x,z),m=.85*(S.b+q.S.b)*.62+.15;if(r<m&&r>.01){d.x+=x/r*(m-r)*.25;d.z+=z/r*(m-r)*.25}}}
  if(d.st==='graze'&&d.t>0&&d.sp<.4){
    // one of them always has its head up
    if(S.hoof&&H.L.length>1&&(H.up=(H.up||0)-dt)<0){H.up=.6;if(!H.L.some(q=>!q.dead&&(q.look>0||q.st==='alert'))){const q=any(H.L.filter(q=>!q.dead&&q.st==='graze'));if(q)q.look=R(2.5,6)}}
    if((d.idT=(d.idT??R(2,14))-dt)<0){d.idT=R(8,24);const h=Sky.hour,far=Math.hypot(w,v),hot=h>9.5&&h<16||h>21||h<4;
      if(S.hoof&&!S.ram&&hot&&far>32&&!H.rd&&Math.random()<.45&&d.a<.15){d.st='bed';d.t=R(40,130);d.to=null;return}
      if((d.kind==='stag'||d.kind==='buck')&&!d.hurt){const o=H.L.find(q=>q!==d&&q.kind===d.kind&&!q.dead&&!q.hurt&&q.st==='graze');if(o&&Math.random()<.55){for(const[a,b,l]of[[d,o,1],[o,d,0]]){a.st='spar';a.foe=b;a.t=R(14,30);a.to=null;a.lead=l;a.rest=0}return}if(d.kind==='stag'&&Math.random()<.5){Wild.at('growl',d.x,d.z,420,.8,{rate:1.35});d.roar=1.8;d.look=2.4}}
      if(d.kind==='fox'&&far>14&&Math.random()<.6){d.st='pounce';d.pn=0;return}}}
  if(d.roar>0){d.roar-=dt;const r=Alive.rig(d.T),k=Math.sin(cl(d.roar/1.8,0,1)*Math.PI);if(d.root.visible)for(const i of r.neck)Alive.turn(d,i,Alive.X,-.16*k)}
  // following whoever is out in front
  if(d.st==='flee'&&!d.hurt&&H.lead&&H.lead!==d&&!H.lead.dead&&H.lead.st==='flee')d.fh+=angd(d.fh,H.lead.fh)*Math.min(1,dt*1.6)}}
// when one goes they all go, one after another, the same way
{const f0=Bush.bolt;Bush.bolt=function(d,quiet,from=player){const was=d.st;f0.call(this,d,quiet,from);const H=d.herd;d.foe=null;d.pitch=0;if(!H||d.dead||was==='flee'||S0(d))return;if(!H.lead||H.lead.dead||H.lead.st!=='flee'){H.lead=d;
    // by the road, some of them pick the wrong side of it
    if(H.rd&&from.D&&Math.random()<.5&&d.S.hoof){const x=d.x-BUX,z=d.z-BUZ,q=this.lat(x,z),s=-Math.sign(q.d);d.fh=Math.atan2(q.nx*s,q.nz*s)+R(-.3,.3);d.run=R(34,60)}
    H.L.forEach((q,i)=>{if(q!==d&&!q.dead&&q.st!=='flee'&&q.st!=='charge')setTimeout(()=>{if(this.on&&!q.dead&&q.st!=='flee'&&q.st!=='charge'){f0.call(this,q,1,from);q.fh=d.fh+R(-.25,.25);q.run=d.run*R(.85,1.2)}},120+R(90,700))})}}}
function S0(d){return d.hurt&&d.herd.L.length<2}
// lean into a bend, sink down to lie, leave the ground to jump
{const f0=Bush.put;Bush.put=function(d,dt){f0.call(this,d,dt);const k=d.lieK||0,r=d.root;if(dt>0){const t=angd(d.ph0??d.h,d.h)/dt;d.ph0=d.h;d.ln=damp(d.ln||0,d.dead?0:cl(-t*d.sp*.022,-.3,.3),6,dt)}if(d.ln)r.rotation.z+=d.ln;if(k)r.position.y-=k*(d.S.small?.12:.6)*d.size;if(d.hop){r.position.y+=d.hop;r.rotation.x+=d.pitch||0}
  // round here, that's a car. Heads up well before they decide
  }}
{const f0=Bush.sense;Bush.sense=function(d){const c=G.car;if(!c)return f0.call(this,d);const r=dist(d,c);if(r>75)return 0;d.why='sound';const s=c.speed;return(r<12+s*.9?.9*(1-r/(14+s))+.12:r<60?.11:0)*(d.herd.rd?.75:1)*(1+d.wary)}}
