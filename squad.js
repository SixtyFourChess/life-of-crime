// How the police fight as a team: somebody pins you down from behind a car or a corner while the others work their way round,
// one moves at a time, whoever is hurt drops back, and one of them gets on the radio.
const Squad={L:[],pt:0,pT:-9,call:null,callT:0,ex:0,exT:0,O:[0,1.25,-1.25,2.3,-2.3,.6,-.6,1.8,-1.8,3],
  on:p=>(p.kind==='cop'||p.kind==='swat')&&!p.team&&!p.lead&&p.state!=='dead'&&!p.rag&&!p.disarm&&!p.crawl&&!p.removed&&!(p.ko>G.time),
  // who goes where: spread round you, each to the side they're already nearest
  plan(){const o=pos(),L=this.L=stars()?people.filter(p=>this.on(p)&&dist(p,o)<60):[];if(!L.length){this.k='';return}
    const key=L.length+'|'+Math.round(o.x/9)+'|'+Math.round(o.z/9);if(key===this.k&&L.every(p=>p.sqa!==undefined))return;this.k=key;
    const b=p=>Math.atan2(p.x-o.x,p.z-o.z),near=L.slice().sort((a,c)=>dist(a,o)-dist(c,o))[0],a0=b(near),left=L.slice();
    this.O.slice(0,L.length).forEach(k=>{const a=a0+k;let m=9,q=null;for(const p of left){const e=Math.abs(angd(b(p),a));if(e<m){m=e;q=p}}if(q){q.sqa=a;left.splice(left.indexOf(q),1)}});for(const p of left)p.sqa=b(p)},
  slot(p,o,r=p.kind==='swat'?10:13){const a=p.sqa??Math.atan2(p.x-o.x,p.z-o.z);return{x:o.x+Math.sin(a)*r,z:o.z+Math.cos(a)*r}},
  // a car to crouch behind, or a corner to lean round. h is where they hide, k is where they shoot from
  find(p,o,far=0){const S=this.slot(p,o,far?22:undefined),C=[],d0=dist(p,o),add=(hx,hz,kx,kz,ch)=>{const e=Math.hypot(hx-p.x,hz-p.z),r=Math.hypot(hx-o.x,hz-o.z);if(e>26||r<(far?Math.min(26,d0):7)||r>(far?40:25))return;C.push({hx,hz,kx,kz,ch,s:e*.6+Math.hypot(hx-S.x,hz-S.z)*(far?.3:.85)+(ch?0:2.5)})};
    for(const c of cars){if(c===G.car||c.removed||c.speed>1||c.fire||c.top<1.1||dist(c,p)>28||dist(c,o)<4.5)continue;const s=Math.sin(c.h),k=Math.cos(c.h),ax=o.x-c.x,az=o.z-c.z,A=Math.hypot(ax,az)||1,lx=(ax*k-az*s)/A,lz=(ax*s+az*k)/A,W=(u,v)=>[c.x+k*u+s*v,c.z-s*u+k*v];
      // beside it: over the bonnet or the boot, not through the roof. Behind it: lean out past one side
      if(Math.abs(lx)>.42)for(const v of[-.66,.66]){const q=W(-Math.sign(lx)*(c.W+.62),v*c.L);add(...q,...q,c)}
      else for(const u of[-1,1]){const v=-Math.sign(lz)*(c.L+.55);add(...W(u*c.W*.5,v),...W(u*(c.W+.4),v),c)}}
    const seen=new Set();for(const q of[p,S]){const B=(blocks[blockAt(q.x)]||[])[blockAt(q.z)];if(!B||seen.has(B)||!B.boxes)continue;seen.add(B);for(const b of B.boxes){if(b.y0>.3||b.h<1.9||b.x1-b.x0<.6&&b.z1-b.z0<.6)continue;for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx>0?b.x1:b.x0,z=sz>0?b.z1:b.z0;if(Math.hypot(x-p.x,z-p.z)>24)continue;add(x-sx*.6,z+sz*.55,x+sx*.55,z+sz*.55);add(x+sx*.55,z-sz*.6,x+sx*.55,z+sz*.55)}}}
    C.sort((a,b)=>a.s-b.s);let n=0;for(const c of C){if(++n>16)break;if(this.L.some(q=>q!==p&&q.tac&&q.tac.c&&Math.hypot(q.tac.c.hx-c.hx,q.tac.c.hz-c.hz)<1.2)||!this.free(c.hx,c.hz)||!this.free(c.kx,c.kz)||!this.good(c,o))continue;return c}return null},
  free:(x,z)=>groundY(x,z)>-.4&&!shut(x,z)&&!pushOut3({x,z,y:groundY(x,z)+.5},.26),
  // still cover, now that you've moved?
  good(c,o){const H={x:c.hx,z:c.hz},K={x:c.kx,z:c.kz};if(!clear(K,o))return false;if(!c.ch)return!clear(H,o);const q=c.ch;if(q.removed||q.speed>1.2||q.fire||q===G.car)return false;
    // the car has to be between the two of you
    const s=Math.sin(q.h),k=Math.cos(q.h),L=(x,z)=>[((x-q.x)*k-(z-q.z)*s)/(q.W+.1),((x-q.x)*s+(z-q.z)*k)/(q.L+.1)],a=L(c.hx,c.hz),b=L(o.x,o.z);for(let i=1;i<24;i++){const t=i/24;if(Math.abs(lerp(a[0],b[0],t))<1&&Math.abs(lerp(a[1],b[1],t))<1)return true}return false},
  // one of their own in the way
  lane(p,o){const x=o.x-p.x,z=o.z-p.z,l=Math.hypot(x,z)||1;for(const q of this.L){if(q===p)continue;const f=((q.x-p.x)*x+(q.z-p.z)*z)/l;if(f>.4&&f<l&&Math.abs((q.x-p.x)*z-(q.z-p.z)*x)/l<.5&&!(q.sneak&&f>2))return true}return false},
  pinned(p){return G.time-this.pT<.8&&!G.car&&Math.abs(angd(yaw,Math.atan2(p.x-player.x,p.z-player.z)))<.14},
  say(p,k){if((this.sT||0)>G.time||dist(p,pos())>38)return;this.sT=G.time+R(5,9);Talk.say(p,any({move:['Moving! Cover me!','Moving up!'],flank:['Go round the side!','Cut them off!'],pin:['Keep their head down!','I\'m pinned!'],back:['I\'m hit! Falling back!']}[k]),1.6)},
  shoot(p,o,d,S0){p.react-=0;if(p.cool<0&&p.aim>.85&&p.react<0&&!(G.shotGap>0)&&p.los&&G.mode==='play'&&!this.lane(p,o)){npcShoot(p,o,d);G.shotGap=[1,1,.7,.5,.38,.28,.24][S0];return true}return false},
  // an officer who's allowed to shoot. True if this has decided what they do; s.a is the gun up, s.c is head down
  act(p,o,d,dt,slow,ready,S0){const s=p.tac||(p.tac={m:'',w:R(.1,.6),n:0,t:0});s.T=G.time;s.a=0;const face=Math.atan2(o.x-p.x,o.z-p.z),range=p.wep==='Shotgun_1'?15:24;p.foot=false;
    if(d<5.2||G.car&&G.car.speed>5){s.m='';s.c=null;p.sneak=0;return false}p.react-=dt;
    // badly hurt: get further away and stay there
    if(p.hp<28&&!s.bk){s.bk=1;s.m='';s.c=null;s.w=0;this.say(p,'back')}
    if(s.m){s.v=(s.v||0)-dt;if(s.v<0){s.v=.45;if(!this.good(s.c,o)){s.m='';s.c=null;s.w=R(.1,.5)}}}
    if(!s.m){p.sneak=0;if((s.w-=dt)<0){s.w=R(1,1.8);const c=this.find(p,o,s.bk);if(c){s.c=c;s.m='go';s.t=0;s.via=null;const a1=Math.atan2(c.hx-o.x,c.hz-o.z),a0=Math.atan2(p.x-o.x,p.z-o.z),k=angd(a0,a1);if(Math.abs(k)>1&&d<19){const a=a0+k*.5,q={x:o.x+Math.sin(a)*19,z:o.z+Math.cos(a)*19};if(!shut(q.x,q.z))s.via=q;this.say(p,'flank')}else if(s.n)this.say(p,'move')}}}
    if(s.m==='go'){s.t+=dt;const q=s.via||{x:s.c.hx,z:s.c.hz},e=Math.hypot(q.x-p.x,q.z-p.z);p.sneak=0;if(s.via&&(e<2.5||s.t>4))s.via=null;else if(!s.via&&(e<.5||e<1.1&&s.t>1&&p.sp<.5)){s.m='in';s.up=0;s.t=R(.4,1);s.r=0}else if(s.t>9){s.m='';s.c=null;s.w=R(.5,1.5)}
      else{seekTo(p,q.x,q.z,5.5*slow*legsOf(p,dt),dt);return true}}
    if(s.m==='in'){s.t-=dt;const pin=this.pinned(p),c=s.c,tx=s.up?c.kx:c.hx,tz=s.up?c.kz:c.hz,ex=tx-p.x,ez=tz-p.z,e=Math.hypot(ex,ez),v=e>.12?Math.min(2.4,e*7)*slow:0;p.turn(face,9,dt);if(v)foot(p,ex/e*v,ez/e*v,dt);else{p.lx=p.lz=0;p.sp=damp(p.sp,0,14,dt)}
      if(!s.up){p.sneak=1;if(pin){s.t=Math.max(s.t,R(.4,.9));if(Math.random()<dt*.5)this.say(p,'pin')}
        if(s.t<0){// been here long enough and somebody else is covering: next spot, closer in
          const mv=this.L.filter(q=>q.tac&&q.tac.m==='go').length;if(s.n>=2&&!s.bk&&!(this.call&&this.call.p===p)&&mv<Math.max(1,this.L.length/3|0)&&this.L.length>1){s.n=1;const c2=this.find(p,o);if(c2&&Math.hypot(c2.hx-p.x,c2.hz-p.z)>2.5){s.c=c2;s.m='go';s.t=0;s.via=null;this.say(p,'move');return true}}
          s.up=1;s.t=R(1.5,2.8);s.b=p.kind==='swat'?R(2,5)|0:R(1,4)|0;s.sw=0}}
      else{p.sneak=0;s.a=ready&&e<.5?1:0;if(p.los)s.sw=0;else s.sw+=dt;if(this.shoot(p,o,d,S0))s.b--;if(s.t<0||s.b<0||pin&&Math.random()<dt*2.2){s.up=0;s.t=R(.9,2.3);s.n++}
        // nobody there any more
        if(s.sw>1.3){s.m='';s.c=null;s.w=.2;return false}}
      return true}
    // nothing to hide behind: spread out and keep moving
    if(!p.los||d>range)return false;const S=this.slot(p,o),x=S.x-p.x,z=S.z-p.z,l=Math.hypot(x,z)||1,v=(l>2?2.7:l>.6?1:0)*slow;p.turn(face,9,dt);foot(p,x/l*v,z/l*v,dt);s.a=ready?1:0;this.shoot(p,o,d,S0);return true},
  // keeps the search from starting while someone has only ducked for a second
  busy(p){const s=p.tac;return!!s&&s.m==='in'&&G.time-s.T<.3&&G.time-Heat.seenT<5},
  // running after somebody on foot: go where they're going to be, and don't all take the same line
  lead(p,o,d){if(d<3.5||G.giveUp||G.car)return o;const t=Math.min(1.6,d/7),i=this.L.indexOf(p),a=p.sqa??0,w=i>0?Math.min(4.5,d*.35):0,q={x:o.x+(player.wx||0)*t+Math.sin(a)*w,z:o.z+(player.wz||0)*t+Math.cos(a)*w};return shut(q.x,q.z)?o:q},
  // ------------------------------------------------------------ the radio
  radio(dt){const S0=stars(),c=this.call;if(this.exT<G.time)this.ex=0;
    if(c){const p=c.p;if(!this.on(p)||!S0){this.call=null;p.rad=0;this.callT=G.time+R(14,22);if(S0&&(p.rag||p.state==='dead'))toast('You cut off their call for backup','good');return}c.t+=dt;p.rad=Math.min(1,(p.rad||0)+dt*4);if(c.t>c.d){this.call=null;p.rad=0;this.callT=G.time+R(45,70);this.ex=S0>3?3:2;this.exT=G.time+45;G.copT=Math.min(G.copT,R(1.5,3.5));toast('Backup is on the way','crime');Snd.play('press',.5,{ui:1,rate:.7})}return}
    if(S0<2||G.time<this.callT||G.mode!=='play'||G.time-Heat.seenT>2||gangBiz()||G.duty)return;const o=pos(),p=this.L.filter(q=>dist(q,o)<45&&dist(q,o)>6&&(q.tac&&q.tac.m==='in'||S0<3)).sort((a,b)=>dist(b,o)-dist(a,o))[0];if(!p)return;this.call={p,t:0,d:R(3.5,5)};speak(p,'backup');toast('An officer is calling for backup. Stop them!','radio')},
  step(dt){if((this.pt-=dt)<0){this.pt=.5;this.plan();for(const p of people)if(p.tac&&G.time-p.tac.T>.4){p.sneak=0;p.tac=null}}this.radio(dt)}};
// the hand that goes to the radio on their shoulder
{const f0=Person.prototype.animate;Person.prototype.animate=function(dt){const r=f0.call(this,dt);if(this.rad>.02&&this!==player&&!this.rag&&!this.far){this.root.updateMatrixWorld(true);reach(this,1,Mv.T.set(.1,1.4,.17),this.rad,.9,-.6,-.1);this.root.updateMatrixWorld(true)}return r}}
// a shot from you makes whoever it's aimed at keep their head down
attack=(a0=>function(){const c=G.clip[G.wi],r=a0.apply(this,arguments);if(G.clip[G.wi]<c)Squad.pT=G.time;return r})(attack);
// lost you: one goes to the exact spot, the rest split up, most of them the way you were heading
{const w0=Heat.saw;Heat.saw=function(p,d){const c=G.car,v=c?c.speed:player.sp;if(v>1)Squad.dir=c?c.h+(c.speed<0?Math.PI:0):Math.atan2(player.wx||Math.sin(player.h),player.wz||Math.cos(player.h));return w0.call(this,p,d)};
 const g0=Heat.goal;Heat.goal=function(p){const z=this.z;if(!z||G.time-this.seenT<1.5||Squad.dir===undefined)return g0.call(this,p);const fresh=p.sgS!==this.seenT;if(!fresh&&p.sg&&G.time<p.sgT&&dist(p,p.sg)>=2.6)return p.sg;
  const L=people.filter(q=>Squad.on(q)&&!q.beat).sort((a,b)=>dist(a,z)-dist(b,z));let i;if(fresh){p.sgS=this.seenT;i=p.sgI=Math.max(0,L.indexOf(p));if(!i){p.sg={x:z.x,z:z.z};p.sgT=G.time+14;return p.sg}if(i===1&&dist(p,player)<40)speak(p,'search')}else i=p.sgI||0;
  for(let k=0;k<12;k++){const a=Squad.dir+[0,.6,-.6,1.4,-1.4,2.3,-2.3,3.1][i%8]+R(-.35,.35)*(1+k*.3),r=Math.max(10,z.r)*R(.4,.95),q={x:z.x+Math.sin(a)*r,z:z.z+Math.cos(a)*r};if(Math.abs(q.x)>HALF-6||Math.abs(q.z)>HALF-6||groundY(q.x,q.z)<-.3||shut(q.x,q.z))continue;p.sg=q;p.sgT=G.time+R(9,15);return q}p.sg=null;return g0.call(this,p)}}
{const h0=Heat.step;Heat.step=function(dt){h0.call(this,dt);try{Squad.step(dt)}catch(e){if(!Squad.err){Squad.err=1;ERR.push('squad '+e.message+' '+(e.stack||'').slice(0,200))}}}}
