// The police don't know anything unless somebody rings them. A witness has to get clear of you, get their phone out and finish the call.
// Get to them first and there's no police. And nobody rings about gangs: turf wars and shootouts are none of their business.
const Call={L:[],el:[],shoot:0,t:0};
const DIRECT={'Hijacked a plane':'Airport staff','Landed a stolen plane':'Airport staff','Stowaway':'Cabin crew','Shot down a chopper':'Half the city','Drug smuggling':'Customs','Ransom sting':'The family','Kidnapping reported':'The family','Your captive escaped':'Your captive','Jewel heist':'The jeweller'};
const GANGJOB={turf:1,shoot:1,ramp:1,club:1};
// is this a gang matter? Then no calls and no cops, and any that are already here keep out of it
function gangBiz(){const J=G.job;return !!(Turf.raid&&Turf.raid.foes||J&&(GANGJOB[J.type]||J.type==='story'&&J.gang)||Call.shoot>G.time)}
function stepCalls(dt){if(Cellar.in){for(const c of Call.L)c.p.rat=null;Call.L.length=0;return}if((Call.t-=dt)<0){Call.t=.3;gunOut();const o=pos();if(!G.duty&&people.some(p=>p.team&&p.team!=='law'&&p.team!=='me'&&p.state!=='dead'&&p.wep&&(p.foe===player||p.foe&&p.foe.lead)&&dist(p,o)<55))Call.shoot=G.time+9}
  for(let i=Call.L.length;i--;){const c=Call.L[i];if(stepRat(c,dt)){Call.L.splice(i,1);const p=c.p;p.rat=null;if(!p.removed&&p.state==='call'){p.phone=0;p.prop=null;p.hold(null);p.state='flee';p.t=8;p.from={x:pos().x,z:pos().z}}}}ratMarks()}
// a crime happened. Everyone who saw it makes up their own mind, and several of them can be on the phone at once
const RATS=5,witness=(p,at,far,loud)=>p.kind==='civ'&&!shady(p)&&!p.team&&!p.cap&&!p.rat&&!p.busy&&!p.ko&&!p.crawl&&p.state!=='dead'&&p.state!=='fight'&&!p.rag&&!(p.job&&!p.clerk)&&dist(p,at)<far&&dist(p,at)>.2&&(dist(p,at)<8||clear(p,at)||loud&&dist(p,at)<22);
function report(name,heat,at){if(heat<=0||G.mode==='title'||Cellar.in)return;if(DIRECT[name]){ring(heat,DIRECT[name],name);return}if(gangBiz())return;const o=pos(),loud=/Murder|killed|Shots|Blew|chopper/.test(name),dark=ENV.uNight.value>.5,far=(loud?52:34)*(dark?.72:1),E={h:heat,n:0,name,s:Heat.snap(12),x:o.x,z:o.z};
  // anyone already ringing just has more to say
  for(const q of Call.L)q.E.h=Math.min(30,Math.max(q.E.h,heat)+heat*.25);
  const W=people.filter(p=>witness(p,at,far,loud));if(G.nocops){if(W.length&&!gangBiz())Feed.film(name,heat,W);return}if(!W.length){if(heat>=.8&&!Call.L.length&&!(Call.quiet>G.time)){Call.quiet=G.time+14;toast('Nobody saw that','good');if(typeof Night!=='undefined')Night.unseen(name)}return}
  if(!gangBiz())Feed.film(name,heat,W);
  // the worse it is, the more of them ring. The ones with some distance get their phone out first
  W.sort((a,b)=>Math.abs(dist(a,o)-16)-Math.abs(dist(b,o)-16));const odds=heat<.8?.3:heat<1.5?.55:heat<2.4?.7:.85;let left=RATS-Call.L.length,n=0;for(const p of W){if(left<1)break;if(Math.random()>odds&&(n||heat<1))continue;n++;left--;rat(p,E,n*R(.15,.6))}}
function rat(p,E,late=0){if(G.nocops)return null;p.rat={p,E,name:E.name,st:'wait',w:-late,t:0,need:R(2.3,4)+(LF.c<6?1.2:0),fear:0};Call.L.push(p.rat);if(!LF.calls){LF.calls=1;toast('Witnesses are calling the cops. Stop them before they finish, or get out of here','crime')}return p.rat}
// walking about with a gun in your hand is a phone call all by itself. So is an axe
function gunOut(){if(G.mode!=='play'||G.car||G.fly||G.duty||Cellar.in||shopIn&&shopIn.type==='guns'||gangBiz()||player.swim||G.held)return;const w=WEAPONS[G.wi],M=MEL[w.id],scary=w.clip||w.nade?1:M&&!M.small?.9:M?.6:0;if(!scary)return;const dark=ENV.uNight.value>.5,far=(w.clip&&w.id!=='Pistol_1'&&w.id!=='Revolver'&&w.id!=='Silenced'&&w.id!=='Stun'?30:22)*(dark?.6:1)*(player.sneak?.7:1);let E=null;
  for(const p of people){if(p.sawG>G.time||p.state==='flee'||p.state==='cower'||p.state==='hands'||!witness(p,player,far))continue;const d=dist(p,player);if(d>5&&Math.cos(angd(p.h,Math.atan2(player.x-p.x,player.z-p.z)))<.15)continue;p.eyeG=(p.eyeG||0)+.3*scary*(d<9?1.7:1);if(p.eyeG<.75)continue;p.eyeG=0;p.sawG=G.time+45;const pal=armed(p)&&p.brave&&Math.random()<.4;if(pal)continue;
    speak(p,'sawgun',.8);if(!G.nocops&&Call.L.length<RATS&&Math.random()<(w.clip?.72:.4)){if(!E){E={h:w.clip?1.15:1,n:0,name:'Armed person',s:Heat.snap(d),x:player.x,z:player.z};if(!(gunOut.t>G.time)){gunOut.t=G.time+20;toast(w.clip?'People can see your gun':`People can see that ${w.name.toLowerCase()}`,'crime')}}rat(p,E,R(0,.6))}p.sit=p.phone=0;tidy(p);if(d<7&&Math.random()<.35){p.state='cower';p.t=R(3,6)}else{p.state='flee';p.t=R(6,11)}p.from={x:player.x,z:player.z}}}
function ring(h,who,name){if(G.nocops)return;const b=stars();G.heat=Math.min(60,G.heat+h);G.hidden=-5;if(stars()>b){Snd.star();if(!b){G.copT=R(6,9);G.hidden=-20}}if(stars()&&!(ring.t>G.time)){ring.t=G.time+3;toast(`${who} called the police`,'crime')}}
// the first call does most of the damage. The rest make them take it seriously
function told(c){const E=c.E,first=!E.n;E.n++;if(E.unmask)return Mask.blow('Somebody saw your face and rang it in.');if(E.s){Heat.learn(E.s);if(!Heat.z||!G.seen&&G.time-Heat.seenT>3)Heat.zone(E.x,E.z,30)}else if(!Heat.z)Heat.zone(pos().x,pos().z,40);ring(first?E.h:Math.min(1.1,E.h*.3),first?'A witness':'Another witness',c.name)}
const SAYCALL=['Police? You need to send someone, now!','Yes, police! There\'s someone attacking people!','Hello? Please, somebody\'s been hurt!','I need the police! He\'s still here!','Yes I can see him. Please hurry.','He\'s got a gun. Just send someone!'];
function hushed(c,why){feat('hush');Snd.beep(520);addXp(6);if(why)toast(why,'good');return true}
function stepRat(c,dt){const p=c.p,o=pos(),d=dist(p,o);if(G.mode==='down'||G.duty)return true;if(p.removed)return c.st==='call'||c.w>3?(told(c),true):true;
  if(p.state==='dead')return hushed(c,'That call never got finished');if(p.rag||p.up<1||p.cap||p.crawl){c.fear+=dt;if(p.cap||p.ko||c.fear>.6)return hushed(c,'They dropped the phone');return false}if(p.state==='fight')return true;if(gangBiz())return true;
  // a gun in the face changes most minds
  const seen=d<24&&clear(p,o);if(myGun()&&aimT>.5&&!G.car&&seen&&Math.cos(angd(yaw,Math.atan2(p.x-player.x,p.z-player.z)))>(d<6?.94:.985)){c.fear+=dt;if(c.fear>.5){p.phone=0;p.prop=null;p.hold(null);p.state='hands';p.t=7;speak(p,'beg');return hushed(c,'They put the phone down')}}else c.fear=Math.max(0,c.fear-dt*.5);
  if(c.st==='wait'){c.w+=dt;if(p.state==='hands'&&d<9)c.w=Math.min(c.w,1);if(c.w>.55&&(d>7||!seen&&d>4||p.clerk&&d>4.5||G.car)&&p.state!=='hands'||c.w>5&&d>4.5){tidy(p);c.st='call';p.state='call';p.sit=0;p.phone=1;p.prop='Phone';p.hold('Phone');p.t=60;if(!speak(p,'call'))Talk.say(p,any(SAYCALL.filter(t=>!/gun/.test(t)||Fear.gun()).concat(Fear.held()==='blade'&&Fear.sharp()?['He\'s got a knife. Just send someone!']:[])))}return false}
  if(p.state!=='call'){c.st='wait';c.w=0;p.phone=0;return false}
  c.t+=dt;if(d<4&&seen&&!p.clerk&&(!G.car||G.car.speed>3)){p.phone=0;p.prop=null;p.hold(null);p.state='flee';p.t=6;p.from={x:o.x,z:o.z};c.st='wait';c.w=0;speak(p,'run',.7);return false}
  if(c.t>=c.need){told(c);return true}return false}
// standing round a corner with a phone, keeping an eye on you
function callLife(p,dt,d){p.sp=damp(p.sp,0,9,dt);const o=pos(),a=Math.atan2(o.x-p.x,o.z-p.z);p.turn(a+(p.rat&&p.rat.p.x>0?.7:-.7),3,dt);p.lookY=d<30?a:null;p.phone=1;if(!p.rat){p.state='flee';p.t=6;p.phone=0;p.from={x:o.x,z:o.z}}return d<13?.45:0}
// a phone over their head, with the call filling up round it. Off screen it sits at the edge and points the way
function ratMarks(){for(let i=0;i<RATS;i++){const c=Call.L[i];let e=Call.el[i];if(!c){if(e)e.hidden=true;continue}if(!e){e=Call.el[i]=document.createElement('div');e.className='rat';e.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="#fff" d="M7 1h10a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zm0 3v14h10V4zm5 15.500a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg>';$('hud').append(e)}
    if(G.mode!=='play'){e.hidden=true;continue}const p=c.p,X=p.rag?p.rag.x[0]:p,v=V(X.x,(X.y||0)+2.25,X.z).project(cam),W=innerWidth,H=innerHeight,back=v.z>1;let x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H;if(back){x=W-x;y=H*.62}const m=34,off=back||x<m||x>W-m||y<m||y>H-m;x=cl(x,m,W-m);y=cl(y,H*.2,off?H*.5:H*.72);
    e.hidden=false;e.style.transform=`translate(${x-19}px,${y-19}px)`;e.style.setProperty('--k',(c.st==='call'?cl(c.t/c.need,0,1)*360:0)+'deg');e.classList.toggle('on',c.st==='call');e.classList.toggle('off',off)}}
// a war starts: whoever was after you goes home
function callOff(){if(!stars())return;G.heat=0;Heat.z=null;G.hidden=0;toast('Gang business. The cops are staying out of it','good')}
