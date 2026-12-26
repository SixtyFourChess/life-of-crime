// People who don't just run. Some will swing at you, and a few are carrying.
Object.assign(SAY,{mad:['You picked the wrong one, motherfucker!','I\'ll kick your ass!','You\'re dead, asshole!','You picked the wrong one!','Come on then!','Big mistake, mate.','You want some?','I\'ll knock you out!','Right, that\'s it!'],draw:['I\'ve got a gun!','Back off! I\'m armed!','Don\'t make me shoot!','You messed with the wrong person!'],
  quit:['Okay! Okay! Enough!','I\'m done!','You\'re insane!','Leave me alone!'],hero:['Hey! Drop it!','Not on my street!','Get on the ground!'],dry:['I\'m out!','Shit, empty!'],down:['Stay down!','Had enough?','Get up! Come on!']});
const armed=p=>!!p.wep&&!p.disarm,myGun=()=>!!(G.wi&&WEAPONS[G.wi].clip);
// handed out to everyone who walks the streets
function grit(){const gun=Math.random()<.14;return gun?{brave:Math.random()<.75,wep:'Pistol_1',mag:any([6,8,8,10])}:{brave:Math.random()<.42}}
// something just happened to them. Fight, or run? True means fight
function provoke(p,k=1){if(p.kind!=='civ'||p.job||p.state==='dead'||p.crawl||p.legHurt&&!armed(p))return false;if(p.state==='fight')return true;const d=dist(p,player),gun=armed(p);
  let c=gun?p.brave?.92:.5:p.brave?myGun()?d<2.6?.5:.1:.95:myGun()?0:.1;if(p.hp<28)c*=.4;if(Math.random()>c*k)return false;
  p.sit=p.phone=0;tidy(p);p.state='fight';p.t=gun?R(18,28):R(14,22);p.react=R(.7,1.3);p.near=d<3;p.cb=0;p.bo=0;p.nerve=0;p.aimed=0;p.cool=Math.max(p.cool,R(.25,.6));speak(p,'mad',.8);return true}
// had enough
function quit(p,say=true){if(say&&Math.random()<.6)speak(p,'quit');p.hold(null);p.drawT=0;p.near=false;p.state='flee';p.t=R(7,12);const o=pos();p.from={x:o.x,z:o.z}}
// somebody armed nearby decides to be a hero. Not often, and never two at once
function hero(p,at){if(!p.brave||!armed(p)||p.job||p.busy||p.state==='fight'||G.car||G.heroT>G.time||G.mode!=='play'||G.heat<STARS[0]||dist(at,player)>5)return false;const d=dist(p,player);if(d>19||d<3||!clear(p,player)||Math.random()>.4)return false;G.heroT=G.time+22;p.sit=p.phone=0;tidy(p);p.state='fight';p.t=R(12,20);p.react=R(1,1.6);p.near=false;p.cb=p.bo=p.nerve=0;speak(p,'hero');return true}

// gun out, or gun away: the hand goes to the hip first. True once the hands are where they should be
function hands(p,n,dt){if((p.gun||null)===(n||null)&&!(p.drawT>0))return true;if(!(p.drawT>0)){p.drawT=.44;p.drew=false}p.drawT-=dt;if(p.drawT<.22&&!p.drew){p.drew=true;p.hold(n);const v=Snd.far(p,30);Snd.play('grab',v);if(n&&p.kind==='civ'&&!p.shown){p.shown=true;speak(p,'draw');if(dist(p,pos())<30)toast('They\'ve got a gun!','crime')}}return p.drawT<=0}
// only two people get to swing at once. The rest circle and wait
const turnToHit=p=>{let n=0;for(const q of people)if(q!==p&&q.boxT>G.time&&!q.busy)n++;return n<2};
// feet for someone squared up: any direction, always facing you
function foot(p,x,z,dt){p.lx=damp(p.lx||0,x,9,dt);p.lz=damp(p.lz||0,z,9,dt);p.sp=Math.hypot(p.lx,p.lz);p.foot=p.sp>.25;return p.move(p.lx,p.lz,dt)}

// close up: fists
function fists(p,dt,d,slow){const o=player,face=Math.atan2(o.x-p.x,o.z-p.z),hit=p.act&&STRIKE[p.act.name],down=!!o.rag||o.up<1,cop=p.kind!=='civ';p.boxing=d<5.5;p.aim=damp(p.aim,0,14,dt);if(p.bo>0)p.bo-=dt;if(p.blockT>0)p.blockT-=dt;
  if(!hands(p,null,dt)){p.turn(face,9,dt);foot(p,0,0,dt);return}
  const s=Math.sin(face),c=Math.cos(face),side=p.sd||(p.sd=any([-1,1]));if((p.sdT=(p.sdT||0)-dt)<0){p.sdT=R(.8,2.2);p.sd=any([-1,1])}
  if(hit){p.turn(face,p.act.back?5:9,dt);p.lx=p.lz=0;p.sp=damp(p.sp,0,16,dt);return}
  // you're on the floor: stand over you and wait, with the odd comment
  if(down){p.cb=0;p.turn(face,7,dt);const w=d<1.5?-1.4:d>2.2?1.6:0;foot(p,s*w+c*side*.5,c*w-s*side*.5,dt);if(!p.gloat){p.gloat=1;speak(p,'down',.5)}p.cool=Math.max(p.cool,.5);return}p.gloat=0;
  if(d>3){seekTo(p,o.x,o.z,(cop?5:4.5)*slow,dt);return}p.turn(face,10,dt);const mine=turnToHit(p);
  // step back out of range between combinations
  if(p.bo>0||!mine){const w=d<1.55?-1.9:d>2.15?1.5:0;foot(p,(s*w+c*side*.95)*slow,(c*w-s*side*.95)*slow,dt);return}
  if(d>.9){const v=(d>1.5?2.9:2)*slow;foot(p,s*v,c*v,dt);return}
  p.lx=p.lz=0;p.sp=damp(p.sp,0,18,dt);
  if(p.cool<0&&G.mode==='play'){if(!(p.cb>0)){p.cb=any(cop?[2,3,3]:[1,2,2,3]);p.pc=-1}p.pc=(p.pc+1)%4;p.cb--;p.boxT=G.time+1;p.tgt=o;const n=p.cb===0&&Math.random()<.35?Math.random()<.5?'kick1':'hay':PUNCH[p.pc%3],m=MOVE[n];p.play(n,m[0]*.92,m[1]);p.act.hi=Math.random()<.55;p.act.root=true;p.cool=(STRIKE[n].pk-m[1])/m[0]+(cop?.24:.32);if(p.cb<=0){p.cool+=.2;p.bo=R(.7,1.6)*(cop?.8:1)}}}
// what their fists do to you
function punched(p,c,n){if(!c.q)return;const big=n==='kick1'||n==='hay',f=big?4:2.2,dn=big&&!(G.floorT>G.time)&&Math.random()<(p.kind==='swat'||p.kind==='hunter'?.6:.35);if(dn)G.floorT=G.time+7;hurt(player,(big?10:6)+({cop:1.5,guard:2.5,hunter:4,swat:4}[p.kind]||0),'npc',Math.sin(p.h)*f,Math.cos(p.h)*f,{blunt:true,fall:dn});Snd.hit(.8)}
// hands up in time?
function parry(q,name){if(!q.boxing||q.act&&STRIKE[q.act.name]||q.rag||name==='slash'||name==='fly')return false;const a=Math.cos(angd(q.h,Math.atan2(player.x-q.x,player.z-q.z)));if(a<.5)return false;if(Math.random()>({civ:.2,cop:.3,guard:.35,hunter:.45,swat:.5}[q.kind]||.3))return false;q.blockT=.35;return true}

// further off: gun
function gunplay(p,dt,o,d,slow){const face=Math.atan2(o.x-p.x,o.z-p.z),down=!G.car&&(!!player.rag||player.up<1),ready=hands(p,p.wep,dt);p.turn(face,9,dt);if((p.lt=(p.lt||0)-dt)<0){p.lt=.3+R(.2);p.los=clear(p,o)}
  if(p.mag<=0&&p.cool<.6){speak(p,'dry');if(!p.brave||d>9){p.wep=null;return quit(p,false),0}p.wep=null;p.near=true;return 0}
  if(!p.los){p.aimed=0;seekTo(p,o.x,o.z,3.2*slow,dt);return 0}
  p.st=(p.st||0)-dt;if(p.st<0){p.st=R(.8,2.2);p.strafe=any([-1,0,0,1])}const f=d>15?2.2:d<6.5?-1.5:0;foot(p,(Math.sin(face)*f+Math.cos(face)*(p.strafe||0)*1.3)*slow,(Math.cos(face)*f-Math.sin(face)*(p.strafe||0)*1.3)*slow,dt);
  if(!ready)return 0;p.react-=dt;if(p.cool<0&&p.aim>.85&&p.react<0&&!down&&p.mag>0&&G.mode==='play'){npcShoot(p,o,d);p.mag--}return 1}

// everything a passer-by does once it has kicked off. Returns how much they're aiming
function scrap(p,dt,d,slow){const o=pos(),gun=armed(p);p.lookY=Math.atan2(o.x-p.x,o.z-p.z);
  if(G.mode!=='play'||p.t<0||d>(gun?36:22)||G.car&&!gun||p.crawl)return quit(p,d<20),0;
  if(!gun&&p.legHurt)return quit(p),0;
  // fists against a gun that's pointed right at them: they think twice
  if(!gun&&myGun()&&aimT>.35&&d>2.6&&Math.cos(angd(yaw,Math.atan2(p.x-player.x,p.z-player.z)))>.93){p.nerve=(p.nerve||0)+dt;if(p.nerve>.45){if(Math.random()<.5){p.state='hands';p.t=R(3,5);p.boxing=false;speak(p,'gun');return 0}return quit(p),0}}else p.nerve=0;
  const level=Math.abs(player.y-p.y)<1.1;p.near=!G.car&&level&&d<(p.near?4.6:2.8);if(!gun||p.near){p.react=Math.max(p.react,R(.35,.7));if(!gun&&!level&&d<2)return foot(p,0,0,dt),0;fists(p,dt,d,slow);return 0}
  return gunplay(p,dt,o,d,slow)}
// police, hunters and guards box you too if you get right up to them
const closeIn=(p,d)=>p.near=!G.car&&!p.clerk&&!!p.los&&Math.abs(player.y-p.y)<1.1&&d<(p.near?4.2:2.4);
// they get puffed out chasing you, same as you do
function legsOf(p,dt){p.wd=(p.wd??R(6,10))-dt;if(p.wd<-4)p.wd=R(7,11);return p.wd>0?1:.76}
