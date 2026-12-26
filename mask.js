// Ski masks, and the other person you are with one on. Whatever you do in a mask goes on the mask's record.
// Get seen putting it on or taking it off, or get caught in it, and the two of you turn out to be the same person.
const MASKS=[['black','Black',0,0x17181b,45,'The Black Mask'],['slit','Black, one slit',1,0x17181b,45,'Mister Nobody'],['red','Red',0,0xb3221e,45,'Big Red'],['white','White',0,0xe8e6e0,45,'The Snowman'],['pink','Pink',0,0xd06a9a,45,'Candyfloss'],['camo','Camo',3,0x4a5232,65,'The Weekend Soldier'],['skull','Skull',2,0x111215,140,'Skullface']];
Object.assign(SAY,{cool:['Cute. You buying, or just showing off?','I sold you that. I know how loud it is.','Relax. Nobody in here scares that easy.'],dwarn:['Look under the counter. Mine\'s bigger.','Last time I say it nicely. Put it down.'],dmask:['Never seen you before. Never will.'],sawmask:['Why\'s he wearing a mask?','That is not a ski trip.','Nope. I\'m going home.'],maskoff:['Take the mask off. Slowly.','You in the mask! Show me your face!'],nomask:['Mask off, or I\'m not serving you.']});
const Mask={on:false,known:0,t:0,to:0,mt:0,h0:0,
  d(){return LF.mask||(LF.mask={own:{},k:null,nm:null,kills:0,crimes:0,w:0,told:0,lost:0})},
  kind(){return MASKS.find(m=>m[0]===this.d().k)||null},
  name(){const m=this.d(),k=this.kind();return m.nm||(k?k[5]:'The Mask')},
  has(){return Object.keys(this.d().own).length>0},
  // hidden: it's on, and nobody knows who's under it
  hid(){return this.on&&!this.known},
  // ------------------------------------------------------------ on your head
  paint(){const k=this.kind(),set=(u,h)=>{if(!u||!u.uMk)return;u.uMk.value.set(this.on&&k?1:0,k?k[2]:0,.013,-.062);if(k)u.uMkCol.value.set(k[3]);if(h)u.uMkC.value.set(h[0],h[1]+.008,h[2]+.012)};set(player.rig.mesh.material.u);if(Me.sit)set(Me.sit[1].u,Me.sit[0].head);const p=Pal.p;if(p&&p.rig)set(p.rig.mesh.material.u);for(const r of Crew.ride)if(r.me2&&r.lk&&r.lk.m)set(r.lk.m.u,sitter(r.lk[0],1).head);document.body.classList.toggle('masked',this.on)},
  // ------------------------------------------------------------ who's looking right now: a cop, a camera, or just somebody
  eyes(){const o=pos(),front=p=>Math.cos(angd(p.h,Math.atan2(o.x-p.x,o.z-p.z)));if(Cellar.in||G.nocops)return null;
    for(const p of people)if((p.kind==='cop'||p.kind==='swat')&&!p.team&&p.state!=='dead'&&!(p.ko>G.time)){const d=dist(p,o);if(d<30&&(d<5||front(p)>.1)&&clear(p,o))return{k:'cop',p}}
    for(const c of cars)if(c.ai&&c.ai.mode==='chase'&&c.ai.los)return{k:'cop'};if(Heli.on&&stars()>2&&!shopIn&&!wayOut())return{k:'cop'};
    for(const c of Heat.cams)if(!c.off&&Heat.sees(c))return{k:'cam',c};
    if(shopIn&&shopIn.type==='guns')return null;const far=G.car?6:13*(ENV.uNight.value>.5?.7:1);let b=null,m=far;for(const p of people){if(p.me2||p.lead||!witness(p,o,far))continue;const d=dist(p,o);if(d<m&&(d<2.5||front(p)>.35)){m=d;b=p}}return b?{k:'civ',p:b}:null},
  // ------------------------------------------------------------ B
  toggle(){const p=player,m=this.d();if(this.t>0||G.mode!=='play')return;if(!this.has())return toast('You don\'t have a mask. The black market sells them.');if(G.duty)return toast('Not in uniform');if(p.busy||p.rag||p.up<1||p.swim||p.air||G.held||G.lift||G.entering||G.choke||G.fly||G.chute||p.state==='dead'||Kit.wrap>0)return nope();
    if(!m.own[m.k])m.k=Object.keys(m.own)[0];this.to=!this.on;this.t=.001;this.done=0;G.giveUp=0;aimHeld=false;if(!G.car)p.hold(null)},
  flip(){const e=this.eyes(),m=this.d(),S=stars();this.on=this.to;this.mt=G.time;this.paint();Snd.play('cloth',.9);
    if(this.on){this.k0=LF.k;this.c0=LF.c;this.did=0;this.known=0;if(e){this.known=1;toast(e.k==='cop'?'A cop just watched you put that on. It hides nothing':e.k==='cam'?'You put that on in front of a camera. It hides nothing':'Somebody watched you put that on. It hides nothing','crime')}else{toast(`Nobody saw. You're ${this.name()} now`,'good');if(S&&G.time-Heat.seenT>3)G.heat*=.7}if(Pal.near(14))Pal.say('ok',.6)}
    else{const was=this.known;this.known=0;if(was)return;const busy=m.kills+m.crimes>0;if(e&&busy&&(e.k==='cop'||e.k==='cam'))return this.blow(e.k==='cop'?'You took it off in front of the police.':'You took it off in front of a camera.');
      if(e&&busy&&(this.did||S||m.w>25)){toast('They got a good look at your face. Stop them','crime');const p=e.p;if(!p.rat){p.sit=p.phone=0;tidy(p);rat(p,{h:1.3,n:0,name:'Unmasked',unmask:1,s:null,x:p.x,z:p.z},.4);p.state='flee';p.t=5;p.from={x:player.x,z:player.z}}return}
      if(this.did&&!e){feat('mask');toast(S?'Nobody saw. Now you\'re just somebody walking past':'Nobody saw. Back to being you','good')}if(S&&G.time-Heat.seenT>3){G.heat*=.6;G.hidden=Math.max(G.hidden,0)}this.did=0}save()},
  // the two of you turn out to be one person
  blow(why){if(G.nocops)return;const m=this.d(),n=this.name();if(m.kills+m.crimes<1&&m.w<5)return;this.known=this.on?1:0;LF.k+=m.kills;LF.c+=Math.max(1,m.crimes);this.k0=LF.k;this.c0=LF.c;const w=m.w,badge=!!LF.law;Object.assign(m,{kills:0,crimes:0,w:0,told:0,nm:null,lost:0});if(badge){if(G.duty)offDuty(true);LF.fired=1;LF.law=null}
    setTimeout(()=>{big('UNMASKED',`${why} Everything ${n} did is on your record now.${badge?' And you\'re fired.':''}`,'bad');ping('News',`${n} has a real name and a real face. Police are asking anyone who knows him to come forward.`.replace(' him ',player.fem?' her ':' him '),'Double Life')},G.mode==='down'?3600:250);
    if(G.mode==='play'){Heat.learn({face:Me.who,fit:fitSig(),car:0,gun:0,txt:`${n} is a ${player.fem?'woman':'man'}, face known`});Heat.raise(1+w/28)}save()},
  // going down with it on
  caught(why){if(!this.on&&!this.t)return;const m=this.d(),was=this.known,S=stars();this.t=0;player.mk=0;if(G.nocops){}else if(why==='BUSTED'){delete m.own[m.k];if(!was)this.blow('They pulled the mask off you.')}else if(S&&!was)this.blow('The paramedics took the mask off, with the police standing there.');this.on=false;this.known=0;m.k=m.own[m.k]?m.k:Object.keys(m.own)[0]||null;this.paint()},
  // ------------------------------------------------------------ every frame
  step(dt){const m=this.d(),p=player;
    if(this.t>0){const T=G.car?.7:1.05;this.t+=dt;p.mk=G.car?0:Math.sin(cl(this.t/T,0,1)*Math.PI);if(p.rag||p.state==='dead'||G.mode==='down'){this.t=0;p.mk=0}else{if(!this.done&&this.t>T*.5){this.done=1;this.flip()}if(this.t>=T){this.t=0;p.mk=0;if(!G.car&&G.wi&&!G.held)p.hold(WEAPONS[G.wi].id)}}}
    // the sheet: what you did with it on, and nobody any the wiser
    if(this.hid()){const a=LF.k-this.k0,b=LF.c-this.c0;if(a>0||b>0){m.kills+=Math.max(0,a);m.crimes+=Math.max(0,b);LF.k=this.k0;LF.c=this.c0;const w=m.w;m.w=Math.min(100,m.w+a*5+b*2.2);this.did=1;this.fame(w)}else{this.k0=LF.k;this.c0=LF.c}}else{this.k0=LF.k;this.c0=LF.c}
    m.w=Math.max(0,m.w-dt/80);
    if((this.lt=(this.lt||0)-dt)<0){this.lt=.35;if(this.on&&Crew.ride.length)this.paint();if(this.on&&G.mode==='play'&&!Cellar.in&&!G.fly)this.look()}
    const e=$('maskP'),s=this.on?this.known?'known':'on':'';if(e){e.hidden=!this.has()||!!G.duty;if(this.pt!==s){this.pt=s;e.className=s;$('maskN').textContent=s==='on'?this.name():s?'Mask, they know':'Mask'}}if(touch){$('tMask').hidden=!this.has()||!!G.duty;$('tMask').classList.toggle('on',this.on)}},
  fame(w){const m=this.d(),n=this.name();if(w<18&&m.w>=18&&m.told<1){m.told=1;setTimeout(()=>{big(n.toUpperCase(),'That\'s what the papers are calling you','bad');ping('News',`Who is ${n}? Police say a masked criminal is behind several attacks. No name, no face.`,'Double Life')},2600)}else if(w<55&&m.w>=55&&m.told<2){m.told=2;setTimeout(()=>ping('News',`A task force has been set up to catch ${n}. Officers have been told to stop anyone in ${this.kind()[1].toLowerCase()}.`,'Double Life'),2600)}},
  // a grown adult in a ski mask gets looked at
  look(){const o=pos(),m=this.d(),quiet=G.car||gangBiz()||shopIn&&shopIn.type==='guns';
    for(const p of people){if(p.state==='dead'||p.removed||p.team)continue;const cop=(p.kind==='cop'||p.kind==='swat');if(!cop&&(p.kind!=='civ'||quiet))continue;const d=dist(p,o);if(d>(cop?26:9)||d>2.5&&Math.cos(angd(p.h,Math.atan2(o.x-p.x,o.z-p.z)))<.2||!clear(p,o))continue;
      if(cop){if(stars()||quiet&&d>12||!p.beat)continue;p.mw=(p.mw||0)+1;if(m.w>=18&&p.mw>3){p.mw=0;speak(p,'maskoff')||speak(p,'stop');toast(`That's ${this.name()}!`,'crime');Heat.hot=G.time+3;Heat.saw(p,d);Heat.raise(Math.min(3.4,1.1+m.w/38),'They know that mask');return}if(p.mw===2){p.ansT=G.time+4;speak(p,'maskoff');toast('Take the mask off, or walk away','crime')}if(p.mw>13){p.mw=0;Heat.hot=G.time+3;Heat.saw(p,d);Heat.raise(1.1,'You wouldn\'t take the mask off');return}continue}
      if(p.sawM>G.time||p.clerk||p.job||p.rat||p.state!=='walk'&&p.state!=='life'&&p.state!=='sit'&&p.state!=='chat')continue;p.sawM=G.time+70;const r=Math.random();if(r<.3)speak(p,'sawmask',.8);if(r<.1&&witness(p,o,9)&&Call.L.length<2){rat(p,{h:.9,n:0,name:'Masked person',s:Heat.snap(d),x:o.x,z:o.z},.2)}else if(r<.45&&p.state==='walk'){p.hurry=6}}}};
$('maskP').onclick=()=>Mask.toggle();
// ---------------------------------------------------------------- the market
function maskList(c){const m=Mask.d();return MASKS.map(([k,n,,,v])=>{const own=m.own[k],now=m.k===k;return{n:`${n} ski mask`,d:own?now?'This is the one B puts on':'Yours. Pick it to use this one':'',r:own?now?'Using':'Use':money(v),off:own&&now||!own&&G.cash<v,keep:1,f(){if(!own){G.cash-=v;m.own[k]=1;Snd.till();c&&speak(c,'dmask');if(!LF.maskHi){LF.maskHi=1;toast('Press B to put it on. Do it where nobody can see','good')}}if(m.k!==k&&m.kills+m.crimes<1)m.nm=null;m.k=k;Mask.paint();save()}}})}
// ---------------------------------------------------------------- the dealer. Everybody who walks in there has a gun, so yours isn't news
const isDealer=p=>!!(p.clerk&&p.clerk.type==='guns'),shady=p=>isDealer(p)||!!(p.todo&&p.todo.s&&p.todo.s.type==='guns');
function dealerLife(p,dt,here){const aimed=here&&G.wi&&WEAPONS[G.wi].clip&&aimT>.4&&Math.cos(angd(yaw,Math.atan2(p.x-player.x,p.z-player.z)))>.93;p.th=aimed?Math.min(6,(p.th||0)+dt):Math.max(0,(p.th||0)-dt*2.2);
  // let one off in there, though, and you've got a problem
  if(here&&G.bang>(p.bang0||0)&&G.time-G.bang<.4&&G.time>1){p.bang0=G.bang;return armClerk(p)}
  if(p.th>.5&&!(p.coolT>G.time)){p.coolT=G.time+16;p.sayT=0;speak(p,'cool');shot(p,'shrug')}
  // hold it on him and the shotgun comes up from under the counter. He won't shoot first
  const up=p.th>5||p.up2&&p.th>1;if(up&&!p.up2){p.up2=1;p.sayT=0;speak(p,'dwarn');p.hold('Shotgun_1');Snd.play('mag',.8);toast('He\'s got a shotgun on you. Lower the gun','crime')}else if(!up&&p.up2){p.up2=0;p.hold(null)}
  p.ak=damp(p.ak||0,p.up2?1:0,9,dt);if(p.ak>.02)p.aim=p.ak;p.aimP=0;if(p.up2)p.loop=null}
// ---------------------------------------------------------------- the phone
ICON['Double Life']=['#1d2028','M12 2.500a7.500 7.500 0 0 0-7.500 7.500v5A6.500 6.500 0 0 0 11 21.500h2a6.500 6.500 0 0 0 6.500-6.500v-5A7.500 7.500 0 0 0 12 2.500zM8.700 9.200a2 1.500 0 1 1 0 3 2 1.500 0 0 1 0-3zm6.600 0a2 1.500 0 1 1 0 3 2 1.500 0 0 1 0-3zM9.500 16h5v1.600h-5z'];
APP['Double Life']=()=>{const m=Mask.d(),L=LF.law,n=Mask.name();if(!Mask.has())return[note('Some people are a police officer in the morning and a bank robber at night. The difference is a ski mask.'),note('The black market sells them. Anything you do in one goes on its record, not yours.'),btn('Directions to the black market',()=>headTo(spots()[0]))];
  const i=mk('input');i.maxLength=18;i.value=n;i.onkeydown=e=>e.stopPropagation();i.onchange=()=>{m.nm=i.value.trim().slice(0,18)||null;save();redo()};i.setAttribute('aria-label','What they call you');const f=mk('div','make');f.append(i);
  return[head('You'),row('Record',clean0()?'Nobody has anything on you':'The police know your name',clean0()?'Clean':`${LF.k} killed, ${LF.c} crimes`),L?row('Badge','They have no idea',LAWR[lawRank()].n):clean0()?row('The police are hiring','A clean record is all they ask for','',()=>headTo(spots()[1])):null,
    head(n),row('Killed','',String(m.kills)),row('Crimes','',String(m.crimes)),row('How badly they want them',m.w<10?'Nobody\'s heard of you':m.w<18?'A rumour':m.w<55?'In the papers. Cops know the mask when they see it':'A task force of their own',Math.round(m.w)+'%'),f,
    btn(Mask.on?'Take it off  (B)':'Put it on  (B)',()=>{shutPhone();setTimeout(()=>Mask.toggle(),60)},!!G.duty),
    head('Your masks'),...MASKS.filter(q=>m.own[q[0]]).map(q=>row(q[1],'',m.k===q[0]?'Using':'Use',Mask.on||m.k===q[0]?null:()=>{m.k=q[0];Mask.paint();save();redo()})),
    note('Put it on and take it off with nobody watching: no police, no cameras, nobody facing you. Lose the cops, take it off, and change your clothes too if they saw them up close.'),note('Shops won\'t serve you in it. Cops will ask you to take it off, and once the papers have a name for you they won\'t ask.')]};
// a detective can lose a page or two
function maskFile(){const m=Mask.d();if(!LF.law||m.kills+m.crimes<1)return[];const n=Mask.name(),wait=(m.lost||0)-Date.now();return[{n:`Read the file on ${n}`,keep:1,f(){Talk.say(player,'Hm.');toast(`${n}: ${m.kills} dead, ${m.crimes} crimes. No name. No prints. ${m.w>55?'Six detectives on it.':m.w>18?'One detective, two boxes.':'Nobody\'s reading this.'}`)}},{n:'Lose a few pages of it',d:wait>0?'Give it a few minutes. Somebody\'s at the cabinet':'They\'ll want them a lot less. One in six that somebody notices',off:wait>0||m.w<4,keep:1,f(){m.lost=Date.now()+420000;if(Math.random()<.17){LF.law.s=(LF.law.s||0)+1;toast(`Somebody saw you at the cabinet. That's a complaint. ${Math.max(1,4-LF.law.s)} more and you're out`,'crime')}else{m.w*=.45;toast('A few pages went missing. Terrible, that','good')}save()}}]}
