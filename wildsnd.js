// What the bush sounds like. You'll hear deer long before you see them: a stag roaring across the valley at first light, something
// walking in dry leaves, grass being torn up. They hear you the same way. The recordings are in bushsnd.js
Object.assign(Snd.G,{roar:2.2,bellow:2.3,dbark:2.4,snort:1.1,kooka:.7,magpie:.62,cocky:.62,raven:.55,boobook:.6,curra:.62,rosella:.42,brush:1.35,twig:1.3,leaf:.36,tear:.42,wings:.8});
const Wild={V:new Map(),q:0,bird:4,roar:R(6,16),walk:0,
  // from a place, at a distance, and late if it's a long way off
  at(k,x,z,r,v=1,o={}){if(!SND[k])return null;const d=Math.hypot(x-player.x,z-player.z),g=v*Snd.near(d,r);if(g<.012)return null;return Snd.play(k,g,{x,z,...o,at:(o.at||0)+(d>40?d/343:0)})},
  // birds keep hours: magpies and currawongs at first light, kookaburras at both ends of the day, owls after dark
  who(h){const n=ENV.uNight.value;if(n>.75)return['boobook'];const L=['curra','rosella'];if(h<8.6)L.push('magpie','magpie','kooka','curra');else if(h<16)L.push('raven','raven','cocky','magpie','rosella');else L.push('kooka','cocky','magpie','curra');return L},
  birds(dt){if(this.q>0){this.q-=dt;return}if((this.bird-=dt)>0)return;const h=Sky.hour,k=any(this.who(h)),a=R(6.283),r=R(28,115),x=player.x+Math.sin(a)*r,z=player.z+Math.cos(a)*r;this.bird=k==='kooka'?R(16,30):h<8?R(3,9):k==='boobook'?R(4,8):R(6,17);this.at(k,x,z,190,R(.7,1));if(k==='boobook')for(const t of[2.9,5.9])this.at(k,x,z,190,.8,{at:t});else if(k==='cocky')for(let i=1;i<3;i++)this.at(k,x+R(-9,9),z+R(-9,9),190,R(.5,.9),{at:i*R(.9,1.6)});
    // one kookaburra sets off the next
    else if(k==='kooka'&&Math.random()<.5)this.at(k,x+R(-50,50),z+R(-50,50),190,.6,{at:R(3,6),rate:1.06})},
  // stags roar when the light's low, and if there's another one in earshot he answers
  roars(dt){const h=Sky.hour,rut=h>5&&h<9.2||h>15.8&&h<20;if(!rut||(this.roar-=dt)>0)return;this.roar=R(26,64);const L=Bush.deer.filter(d=>d.kind==='stag'&&!d.dead&&!d.hurt&&!d.gone&&(d.st==='graze'));if(!L.length||this.q>0)return;const d=any(L);this.call(d);const e=L.find(q=>q!==d);if(e&&Math.random()<.6)setTimeout(()=>{if(Bush.on&&e.st==='graze'&&!e.dead)this.call(e)},R(4200,8000))},
  call(d){const r=dist(d,player);d.look=Math.max(d.look||0,4.5);d.to=null;this.at(r>105?'bellow':'roar',d.x,d.z,430,1,{rate:d.size>1.03?.93:1})},
  // your own feet. A stick going off under you in the timber is as good as a shout
  feet(dt){const p=player,v=Bush.mov||0;if(p.air||v<.4||G.mode!=='play')return;const q=Math.floor((p.ph||0)*2);if(q===this.walk)return;this.walk=q;const w=Bush.wood(p.x-BUX,p.z-BUZ);if(w>.22)Snd.play('leaf',(G.sneak?.3:v<2?.55:v<4.8?.8:1.1)*(.5+.6*w),{rate:R(.9,1.12)});if(w>.3&&Math.random()<(G.sneak?.003:v<2?.012:v<4.8?.02:.032)){Snd.play('twig',G.sneak?.6:1);Bush.noise=Math.max(Bush.noise,G.sneak?34:72)}},
  // the ones close enough to hear going about their day
  near(dt){for(const d of Bush.deer){if(d.gone)continue;const r=dist(d,player);if(r>60)continue;if((d.sn=(d.sn??R(1))-dt)>0)continue;d.sn=R(.45,1.1);if(d.dead)continue;if(d.st==='graze'&&d.clip==='Eating'&&d.sp<.3&&r<24)this.at('tear',d.x,d.z,26,R(.6,1),{rate:R(.75,1)});else if(d.st==='alert'){d.sn=R(3,7);if(r<55)this.at('snort',d.x,d.z,70,.9,{rate:d.kind==='stag'?.86:1.08})}else if(d.st==='sick'){d.sn=R(2.2,3.6);this.at('snort',d.x,d.z,48,.55,{rate:.66})}}},
  // hooves, and whatever they're going through, for the nearest few that are running. The camp fire too
  loops(dt){const keep=new Set(),run=Bush.on?Bush.deer.filter(d=>!d.dead&&!d.gone&&d.sp>4).map(d=>[dist(d,player),d]).filter(a=>a[0]<150).sort((a,b)=>a[0]-b[0]).slice(0,4):[],go=(id,k,x,y,z,r,v,rate)=>{let n=this.V.get(id);if(!n){n=Snd.mk(k);if(!n)return;this.V.set(id,n)}keep.add(id);Snd.put(n,x,y,z,r,v,rate,dt)};
    for(const[,d]of run){const w=Bush.wood(d.x-BUX,d.z-BUZ);go(d.root.id+'g','gallop',d.x,d.y,d.z,150,1.5,d.sp/8.6*(d.kind==='stag'?.94:1.06));go(d.root.id+'c','crashing',d.x,d.y,d.z,130,.5+.7*w,.92+(d.root.id%5)*.03)}
    if(Bush.on&&Bush.hearth){const x=BUX+Bush.hearth.x,z=BUZ+Bush.hearth.z;if(Math.hypot(x-player.x,z-player.z)<24)go('fire','fire',x,Bush.y(x,z),z,24,.6,1)}
    for(const[id,n]of this.V)if(!keep.has(id)){Snd.end(n);this.V.delete(id)}}};
// they come with the deer. If they don't arrive you still get to hunt, just quietly
{const f0=Bush.fetch;Bush.fetch=function(){const p=f0.call(this);if(!this.wait1&&!SND.roar)this.wait1=new Promise(ok=>{const s=document.createElement('script');s.src='bushsnd.js';s.onload=()=>{for(const k of['dbark','roar','bellow','gallop','crashing','brush','twig','leaf','tear','snort','magpie','kooka','curra','cocky','raven','rosella','boobook','wings'])if(SND[k]&&Snd.ctx)SND[k][0].forEach((_,i)=>Snd.get(k,i));ok()};s.onerror=()=>{this.wait1=null;ok()};document.head.append(s)});return Promise.all([p,this.wait1])}}
{const f0=Bush.step;Bush.step=function(dt){f0.call(this,dt);if(!this.on)return;Wild.birds(dt);Wild.roars(dt);Wild.feet(dt);Wild.near(dt)}}
{const f0=Bush.enter;Bush.enter=function(...a){Wild.q=0;Wild.bird=3;Wild.roar=R(9,18);return f0.apply(this,a)}}
// a short gruff bark, sometimes two or three, then the whole mob goes at once
Bush.alarm=function(d){if(!d.barked){d.barked=1;const n=1+(Math.random()*2.6|0);for(let i=0;i<n;i++)Wild.at(SND.dbark?'dbark':'bark',d.x,d.z,330,1-.15*i,{at:i*R(.85,1.3),rate:(d.kind==='stag'?.62:.74)*R(.96,1.04)})}for(const q of this.deer)if(q!==d&&!q.dead&&dist(q,d)<48&&q.st!=='flee'&&!q.hurt)setTimeout(()=>{if(this.on&&!q.dead)this.bolt(q,1)},R(120,650))};
{const f0=Bush.bolt;Bush.bolt=function(d,quiet){const was=d.st;f0.call(this,d,quiet);if(d.st==='flee'&&was!=='flee')Wild.at('brush',d.x,d.z,120,.9,{rate:R(.9,1.1)})}}
// a deer walking in leaves
{const f0=Bush.prints;Bush.prints=function(d,x,z,h,age){f0.call(this,d,x,z,h,age);if(age===undefined&&this.on&&d.sp<5&&d.sp>.3){const w=this.wood(x-BUX,z-BUZ);Wild.at('leaf',x,z,42,.35+.5*w,{rate:R(1.05,1.25)})}}}
{const f0=Bush.drop;Bush.drop=function(d){const was=d.dead;f0.call(this,d);if(!was)setTimeout(()=>{if(this.on)Wild.at('brush',d.x,d.z,95,.8,{rate:.8})},520)}}
// a rifle shot rolls round the hills. Everything with wings leaves, and then nothing says a word for a while
{const f0=Bush.fire;Bush.fire=function(o,dir,w){f0.call(this,o,dir,w);if(!w.hush){for(const[t,v]of[[.62,.24],[1.35,.13],[2.3,.07]]){const a=R(6.283);Snd.play(w.snd||'rifle',v,{x:player.x+Math.sin(a)*60,z:player.z+Math.cos(a)*60,at:t,lp:1500-t*420,rate:.8-.05*t,quiet:1})}Wild.q=R(14,24);for(let i=0;i<3;i++){const a=R(6.283),r=R(18,50),x=player.x+Math.sin(a)*r,z=player.z+Math.cos(a)*r;Wild.at('wings',x,z,85,R(.6,1),{at:R(.3,.9)});if(i<2)Wild.at('cocky',x,z,170,R(.6,.9),{at:R(.7,2.2)})}}}}
{const f0=Snd.amb;Snd.amb=function(dt,...a){f0.call(this,dt,...a);if(Bush.on||Wild.V.size)Wild.loops(dt);if(Bush.on){const w=Bush.wood(player.x-BUX,player.z-BUZ),g=Bush.u.uW.value.z;this.lv('crickets',.02+.2*ENV.uNight.value**1.5,1,.8,12000);this.lv('wind',.04+.15*g*(.65+.5*w),1,.8,2600+5200*w)}}}
// out here only a hill gets in the way of a sound, not a tree
{const f0=Space.hid;Space.hid=function(x,z){if(!Bush.on)return f0.call(this,x,z);const E=this.S.ear,a=E.y,b=Bush.y(x,z)+1.3,d=Math.hypot(x-E.x,z-E.z);if(d<12)return false;for(let i=1;i<9;i++){const t=i/9;if(Bush.y(E.x+(x-E.x)*t,E.z+(z-E.z)*t)>a+(b-a)*t+1.2)return true}return false}}
