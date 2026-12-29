// Where a bullet lands decides everything. Head or heart: dead on the spot. Lungs and gut: down, and bleeding out.
// Arms and legs: not going to kill anybody, but it hurts, and they act like it.
const PARTS={head:6,heart:5,chest:4,gut:3,leg:2,arm:1},HURTS={head:9,heart:9,chest:1.8,gut:1.3,leg:.5,arm:.42};
function partOf(p,hit,zone){if(!hit)return zone==='head'?'head':zone==='arm'?'arm':zone==='leg'?'leg':'chest';const b=hit.bone;if(b===5||b===4)return'head';if(b>13)return'leg';if(b>5&&b!==6&&b!==10)return'arm';
  const c=p.rig.b[3],q=c.worldToLocal(hit.point.clone()),h=c.localToWorld(new T3.Vector3(.028,-.012,.03)).sub(hit.point),t=h.dot(hit.dir);return t>-.05&&h.addScaledVector(hit.dir,-t).length()<.112?'heart':q.y<-.2||b===0?'gut':'chest'}
const vest=p=>p.kind==='swat';
// add up everything one trigger pull did to somebody
function tally(a,p,hit,zone,dmg){const part=partOf(p,hit,zone),V0=vest(p)&&(part==='heart'||part==='chest'||part==='gut'),q=V0&&part==='heart'?'chest':part;a.d+=dmg*HURTS[q]*(V0?.42:1);if(q==='head'||q==='heart')a.kill=true;a.limb=(a.limb??true)&&(q==='leg'||q==='arm');if(!a.part||PARTS[q]>PARTS[a.part]){a.part=q;a.hit=hit;a.zone=zone}
  if(hit&&(q==='leg'||q==='arm')){const side=hit.bone<10||hit.bone>13&&hit.bone<17?1:2;a[q]=(a[q]||0)|side}}
// what it does to them. Called from hurt() for bullets that hit anyone but you
function wounded(p,o,by){const part=o.part;p.pain=Math.max(p.pain||0,part==='leg'?14:part==='arm'?10:22);if(o.hit){const b=p.rig.b[o.hit.bone];b.updateWorldMatrix(true,false);p.wnd={part,bone:o.hit.bone,at:b.worldToLocal(o.hit.point.clone())}}
  p.painT=0;p.sit=p.phone=0;const cop=p.kind!=='civ';
  if(part==='arm'){p.armHurt=(p.armHurt||0)|(o.arm||2);if(p.prop){p.hold(null);p.prop=null}if(p.wep&&(p.armHurt&2)){drop('ammo',p.x+Math.sin(p.h)*.5,p.z+Math.cos(p.h)*.5,p.wep==='Shotgun_1'?2:1);p.wep=null;p.hold(null);p.disarm=true}}
  if(part==='leg'){p.legHurt=(p.legHurt||0)|(o.leg||1);if(p.legHurt===3){p.crawl=1;if(cop){p.disarm=true;p.wep=null;p.hold(null)}}}
  if(part==='gut'){p.gutHurt=1;p.bleedR=2.6;p.bleed=99}if(part==='chest'){p.gutHurt=1;p.bleedR=4.4;p.bleed=99;if(p.hp<45)p.crawl=1}
  if(!p.painSaid||p.painSaid<G.time){p.painSaid=G.time+3;speak(p,cop?'chit':part==='leg'?'leg':part==='arm'?'arm':'gut')}}
let paceOf=p=>p.crawl?.4:p.legHurt?1.0:p.gutHurt?1.25:p.armHurt?3.1:99;
// moans, pleading, and trying to get away. Runs for everybody who's been shot and is still alive
function suffer(p,dt,d){if(!(p.pain>0)||p.state==='dead')return;p.pain-=dt*.35;const v=Snd.near(d,34);p.painT-=dt;if(p.painT<0){const first=p.painN===undefined;p.painN=1;p.painT=first?R(.9,1.4):R(1.4,3.6);if(v>.03&&!(p.sayT>G.time||Math.random()<.75&&speak(p,'pain')))Snd.moan(v*(first?1:.62),p.fem,first)}
  if(d<6&&p.rag&&Math.random()<dt*.35||d<5&&WEAPONS[G.wi].clip&&aimT>.6&&Math.random()<dt*.8)speak(p,p.kind==='civ'?'beg':'chit')
  // on the ground: hands clamped to it, curling up round it
  const r=p.rag,w=p.wnd;if(r&&w&&!(r.pins&&r.pins!==p.wpins)&&r.age>.45){const X=r.x,b=w.bone,seg=b===5||b===4?[1,2,.5]:b===7||b===6?[3,4,.5]:b===8||b===9?[4,5,.4]:b===11||b===10?[6,7,.5]:b===12||b===13?[7,8,.4]:b===14?[9,10,.55]:b===15||b===16?[10,11,.4]:b===17?[12,13,.55]:b===18||b===19?[13,14,.4]:[0,1,w.part==='gut'?.35:.78],T=v5.lerpVectors(X[seg[0]],X[seg[1]],seg[2]);
    const F=W3.subVectors(X[3],X[6]).cross(v4.subVectors(X[1],X[0])).normalize(),up=W4.copy(v4).normalize();T.addScaledVector(F,.09);if(!p.wpins)p.wpins=[[5,V(),0,1],[8,V(),0,1],[10,V(),0,1],[13,V(),0,1]];const P0=r.pins=p.wpins,armL=b>5&&b<10,armR=b>9&&b<14,leg=b>13?b<17?0:1:-1,k=ease(.4,1.1,r.age),t=G.time*2.1+p.fid*2;r.still=Math.min(r.still,.15);
    P0[0][2]=armL?0:.05*k;P0[1][2]=armR?0:.05*k;P0[0][1].copy(T);P0[1][1].copy(T);
    // knees come up and work, the hurt one most of all
    for(const n of[0,1]){const h=X[n?12:9],q=P0[2+n],c=leg===n?.3+.06*Math.sin(t*1.7):leg>=0?.02+.16*Math.sin(t+n*2.4):.2+.13*Math.sin(t*1.3+n*2.2);q[1].copy(h).addScaledVector(up,-.3+Math.abs(c)*.9).addScaledVector(F,.16+c*.8);q[2]=p.lost&&p.lost[n?13:10]?0:(leg===n?.04:.022)*k*(p.crawl&&p.legHurt===3?.5:1)}
    // face down they roll over on to their back; after that it's side to side
    const lay=F.y;if(r.age>.6&&!p.crawl&&lay<-.1&&!(p.rolled>3)){p.rolled=(p.rolled||0)+dt;if(!p.rdir)p.rdir=W3.x*0+(X[3].y>X[6].y?-1:1);r.turn(-p.rdir*4.6,.22,.35)}else{if(lay>0)p.rolled=0,p.rdir=0;if(r.age>.8)r.turn(Math.sin(t*.9)*1.5,.07);p.wri=(p.wri||0)-dt;if(p.wri<0){p.wri=R(.5,1.4);r.kick(2,R(-1.6,1.6),R(.3,1.4),R(-1.6,1.6));r.kick(any([11,14]),R(-1.5,1.5),R(.2,1),R(-1.5,1.5))}}}}
const W3=new T3.Vector3(),W4=new T3.Vector3();
// how long they stay down
const downFor=(p,part)=>part==='leg'?p.legHurt===3?R(2.2,4):R(1.6,3.2):part==='gut'?R(3,6):part==='chest'?R(4,8):R(.8,1.8);

// ---------------------------------------------------------------- people inside cars can be shot too, through the glass
function rayCrew(o,d,c,h){if(!c.near||!c.who)return null;const s=Math.sin(c.h),k=Math.cos(c.h),rx=o.x-c.x,rz=o.z-c.z,O=[rx*k-rz*s,o.y-c.y,rx*s+rz*k],D=[d.x*k-d.z*s,d.y,d.x*s+d.z*k],y=h<999?O[1]+D[1]*h:9,open=c.open(0)>.3||c.open(1)>.3,dr=DOOR[c.D.m],low=!!dr&&y<dr.hy+.03&&!open;let best=null;
  for(const i of[0,1]){const w=c.who[i],m=c.sits&&c.sits[i];if(!w||!m||w.n==='me'||w.mode===2)continue;const H=m.geometry.head,S=m.position;for(const[part,x,yy,z,r]of[['head',S.x+H[0],S.y+H[1],S.z+H[2],.135],['chest',S.x,S.y+.4,S.z-.03,.21]]){const a=x-O[0],b=yy-O[1],e=z-O[2],t=a*D[0]+b*D[1]+e*D[2],q=a*a+b*b+e*e-t*t;if(q<r*r&&t>.3&&(t<h||!low&&t<h+3.2)&&(!best||part==='head'))best=best&&best.part==='head'?best:{i,part,t}}}return best}
// no door, no glass: a rider who's hit comes off, and the bike goes down without them
function shotOff(c,q,w,md){const p=civAt(c),x=c.pvx||c.vx||0,z=c.pvz||c.vz||0,head=q.part==='head',y=c.y+(head?1.45:1.1);c.spT=G.time+1.5;c.down=Math.random()<.5?1:-1;c.driver=null;c.ai=null;c.crew(c.near);p.x=c.x+Math.sin(c.h)*.1;p.z=c.z+Math.cos(c.h)*.1;p.y=c.y+.5;bleed(p.x,y,p.z,md.x,.1,md.z,head?12:7);Snd.hit(.8);p.drop(0,0,0,R(2.5,5),{tone:.1,support:0});p.rag&&p.rag.vel(()=>[x*.7+md.x*2.2+R(-.5,.5),R(.8,1.8),z*.7+md.z*2.2+R(-.5,.5)]);p.byPlayer=1;hurt(p,head?999:w.dmg*1.4,'player',md.x*3.2,md.z*3.2,{zone:q.part,kill:head,ko:!!w.stun,blunt:!!w.stun});return p.state==='dead'?'kill':'hit'}
function shotInCar(c,q,w,e,md){if(!DOOR[c.D.m]&&c.driver&&!c.ai?.crew)return shotOff(c,q,w,md);const i=q.i,crew=c.ai?.crew,k=c.ai?.kind;c.dhp=c.dhp||[100,100];c.dhp[i]-=q.part==='head'?999:w.dmg*(k==='swat'?.75:1.8);const p=e.clone().addScaledVector(md,Math.max(0,q.dt-.02));Snd.play('glass',.8,{x:e.x,z:e.z});for(let n=0;n<9;n++)puff(e.x,e.y,e.z,R(-1.4,1.4),R(-.2,1.4),R(-1.4,1.4),R(.008,.022),R(.4,.8),0xdfeff6,0,10);bleed(p.x,p.y,p.z,md.x,.1,md.z,q.part==='head'?12:7);Snd.hit(.8);
  if(c.dhp[i]>0){if(!crew&&c.ai?.mode==='traffic'){c.ai.pause=0;c.ai.scared=9;Snd.moan(.6,false,true)}crime(crew?'Assaulting an officer':'Assault',crew?600:150,crew?2.5:.6,c);return'hit'}
  G.kills++;if(crew)crime('Cop killed',2500,4,c);else crime('Murder',1000,2,c);if(q.part==='head')toast('Headshot','good');
  if(i===1){if(crew)c.ai.crew=1;else c.fare=null;c.crew(c.near);return'kill'}
  c.corpse=c.driver||[k==='swat'?'swat':k==='hunter'?'hunter':COPS[0][0],null];c.corpse=[...c.corpse];c.headless=q.part;if(crew>1)c.crewLeft=k;c.driver=null;c.ai={mode:'loose',t:14,dead:true,st:R(-.35,.35)};c.wail=Math.random()<.6?R(3,8):0;c.dhp[0]=100;if(c.fare)c.fareOut=c.fare;c.crew(c.near);return'kill'}
