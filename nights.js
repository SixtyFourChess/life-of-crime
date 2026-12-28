// What goes on in the bars and the club: who's in, who's serving, what you drink, how you dance, and what it does to you
// ---------------------------------------------------------------- glasses
{const L=(b,P,c)=>{const g=new T3.LatheGeometry(P.map(([r,h])=>new T3.Vector2(Math.max(r,.0005),h)),20);g.rotateX(Math.PI/2);b.add(dye(g.index?g.toNonIndexed():g,c),0,0,0)},
IT={It_pint(b){L(b,[[0,0],[.031,0],[.032,.006],[.041,.108]],0xd8922a);L(b,[[.041,.108],[.0425,.126],[.036,.134],[0,.136]],0xf8efd8);L(b,[[.0428,.12],[.0436,.146],[.0415,.146],[.0405,.126]],0xe4eef0)},
  It_short(b){L(b,[[0,0],[.034,0],[.035,.008],[.036,.04],[0,.041]],0xb8661c);L(b,[[.0362,.036],[.038,.082],[.036,.082],[.0345,.042]],0xdfe9ec);b.add(box(.024,.022,.022,0xe8f2f6),.008,.004,.045);b.add(box(.02,.02,.02,0xdcecf2),-.012,-.006,.043)},
  It_cock(b){L(b,[[0,0],[.034,.001],[.034,.004],[.005,.008],[.004,.075]],0xdfe9ec);L(b,[[.004,.075],[.05,.125],[0,.126]],0xe0466a);L(b,[[.05,.124],[.057,.133],[.055,.133],[.049,.126]],0xe4eef0);b.add(box(.012,.03,.012,0x8fc83c),.046,.004,.135)},
  It_shot(b){L(b,[[0,0],[.019,0],[.0215,.045],[0,.046]],0xd8a23a);L(b,[[.0217,.044],[.024,.056],[.022,.056],[.0205,.047]],0xe4eef0)},
  It_soda(b){L(b,[[0,0],[.03,0],[.036,.115],[0,.116]],0x3a1a10);L(b,[[.0362,.112],[.038,.138],[.036,.138],[.0345,.118]],0xe4eef0);b.add(box(.007,.007,.15,0xe03a3a),.012,0,.11)},
  It_shaker(b){L(b,[[0,0],[.034,0],[.043,.13],[.044,.135],[.036,.165],[.022,.18],[.022,.205],[0,.207]],0xc4cad0)},
  It_glass(b){L(b,[[0,0],[.031,0],[.0436,.146],[.0415,.146],[.029,.006]],0xd4e2e6)}};
 const e0=extraGeo;extraGeo=function(n){const k='x_'+n;if(!geoCache[k]&&IT[n]){const b=new Batch('color');IT[n](b);geoCache[k]=b.mesh(vcMat).geometry}return e0(n)};for(const n in IT)PROP[n]=FREE[n]=1;const g0=gunMesh;gunMesh=function(n){const m=g0(n);if(IT[n]){m.position.set(-.028,-.012,-.045);m.rotation.set(0,0,0)}return m}}
const BARS={pint:{n:'Pint of beer',c:8,m:'It_pint',how:'tap',x:3,booze:.45,d:'Three good swallows',f(){G.numb=Math.max(G.numb||0,G.time+12)}},shot:{n:'Shot of tequila',c:7,m:'It_shot',how:'pour',x:1,booze:1.1,d:'One and gone',f(){G.numb=Math.max(G.numb||0,G.time+20)}},short:{n:'Whisky on ice',c:13,m:'It_short',how:'pour',x:2,booze:.8,d:'Hits hurt less for a while',f(){G.numb=Math.max(G.numb||0,G.time+30)}},cock:{n:'Cocktail',c:16,m:'It_cock',how:'shake',x:3,booze:.55,d:'Shaken in front of you',f(){eat(3)}},soda:{n:'Cola and ice',c:4,m:'It_soda',how:'pour',x:3,booze:0,d:'For whoever\'s driving',f(){eat(4)}}};
for(const k in BARS){const D=BARS[k];ITEMS[k]={n:D.n,m:D.m,mv:'drink',d:D.d,x:D.x,booze:D.booze,q:()=>({n:D.n,c:D.c}),f:D.f,f0:D.f}}

// ---------------------------------------------------------------- moves
{const s=Mv.s,T=new T3.Vector3(),U=new T3.Vector3(),PI=Math.PI,hand=(p,e,x,y,z,w,ox=.7,oy=-.5,oz=-.2)=>reach(p,e,T.set(x,y,z),w,e*ox,oy,oz),
  hips=(p,x,y,z=0)=>{const h=p.rig.Hips.position;h.x+=x;h.y+=y;h.z+=z},foot=(p,e,x,y,z,w=1)=>legReach(p,e>0?14:17,U.set(x,.095+y,z),w,e*.14,.25,1),
  hit=B=>.5+.5*Math.cos(B*2*PI),bt=p=>Nite.beat+(p.dOff||0),bump=(a,b,x)=>x>a&&x<b?Math.sin((x-a)/(b-a)*PI):0;
Object.assign(Mv.L,{
  // side, together, side, together
  dStep:{d:1e6,f(p,m,u,w){const B=bt(p),t=((B%4)+4)%4,k=hit(B),l=.26*(s(0,.5,t)-s(3,3.5,t)),r=.26*(s(1,1.5,t)-s(2,2.5,t)),c=(l+r)/2-.13;hips(p,c*w,-(.035+.03*k)*w);Mv.rot(p,1,.05*w,(r-l)*.7*w,(l-r)*.35*w);Mv.rot(p,2,0,(l-r)*.6*w,0);p.root.updateMatrixWorld(true);foot(p,1,.11+l-.13,.07*(bump(0,.5,t)+bump(3,3.5,t)),.02);foot(p,-1,-.11+r-.13,.07*(bump(1,1.5,t)+bump(2,2.5,t)),.02);const a=Math.sin(B*PI)*.1;hand(p,1,.24+c,1.1+a+.03*k,.3+a*.6,w);hand(p,-1,-.24+c,1.1-a+.03*k,.3-a*.6,w);Mv.rot(p,5,.1*k*w,0,0)}},
  // both hands in the air
  dUp:{d:1e6,f(p,m,u,w){const B=bt(p),k=hit(B),a=Math.sin(B*PI/2);hips(p,.06*a*w,-(.03+.045*k)*w);Mv.rot(p,1,0,.1*a*w,.07*a*w);Mv.rot(p,3,-.08*w,0,-.08*a*w);plantFeet(p);p.root.updateMatrixWorld(true);const H=Mv.head(p),y=H.y+.2+.09*(1-k);hand(p,1,H.x+.24+.12*a,y,H.z+.1,w,.9,.1,-.2);hand(p,-1,H.x-.24+.12*a,y-.03,H.z+.1,w,.9,.1,-.2);Mv.rot(p,5,(-.12+.12*k)*w,0,-.1*a*w)}},
  // one fist, on every beat
  dFist:{d:1e6,f(p,m,u,w){const B=bt(p),k=hit(B),e=Math.floor(B/16)%2?1:-1;hips(p,.02*e,-(.02+.06*k)*w);Mv.rot(p,1,.08*w,0,0);plantFeet(p);p.root.updateMatrixWorld(true);const H=Mv.head(p);hand(p,e,H.x+e*(.2+.02*k),lerp(H.y+.3,H.y-.08,k),H.z+.2,w,.8,-.2,-.3);hand(p,-e,-e*.23,1.02+.04*k,.24,w);Mv.rot(p,5,.2*k*w,0,0)}},
  // hands rolling round each other, hips going the other way
  dRoll:{d:1e6,f(p,m,u,w){const B=bt(p),k=hit(B),a=B*PI*2*(Math.floor(B/4)%2?-1:1),q=B*PI;hips(p,Math.sin(q)*.075*w,-(.05+.02*k)*w,Math.cos(q)*.04*w);Mv.rot(p,1,.06*w,.1*Math.sin(q)*w,-.12*Math.sin(q)*w);Mv.rot(p,3,0,0,.12*Math.sin(q)*w);plantFeet(p);p.root.updateMatrixWorld(true);const y=1.2+.1*Math.sin(B*PI/2);hand(p,1,.05,y+Math.sin(a)*.085,.31+Math.cos(a)*.085,w,.9,-.2,0);hand(p,-1,-.05,y-Math.sin(a)*.085,.31-Math.cos(a)*.085,w,.9,-.2,0);Mv.rot(p,5,.06*k*w,.15*Math.sin(q/2)*w,0)}},
  // the twist
  dTwist:{d:1e6,f(p,m,u,w){const B=bt(p),q=Math.sin(B*PI),dn=.5+.5*Math.sin(B*PI/8);hips(p,0,-(.05+.13*dn)*w,-.03*w);p.rig.Hips.rotateY(.42*q*w);Mv.rot(p,2,.08*w,-.35*q*w,0);Mv.rot(p,3,0,-.4*q*w,0);plantFeet(p);p.root.updateMatrixWorld(true);hand(p,1,.25+.05*q,1.06-.1*dn,.2+.16*q,w);hand(p,-1,-.25+.05*q,1.06-.1*dn,.2-.16*q,w);Mv.rot(p,5,0,.35*q*w,0)}},
  // on a bar stool, feet on the ring
  stool:{d:1e6,f(p,m,u,w){p.root.position.y+=.3*w;p.root.updateMatrixWorld(true);foot(p,1,.13,.03,.3,w);foot(p,-1,-.13,.03,.3,w);sipper(p,m,w,.82,.42)}},
  // on a chair or a sofa with something in your hand
  seat:{d:1e6,f(p,m,u,w){sipper(p,m,w,.62,.36)}},
  // elbows on the counter
  lean:{d:1e6,f(p,m,u,w){Mv.rot(p,1,.14*w,0,0);Mv.rot(p,2,.1*w,0,0);p.root.updateMatrixWorld(true);hand(p,1,.2,1.13,.4,w,.9,-.2,-.3);sipper(p,m,w,1.13,.42,1)}},
  // standing about with a glass
  stand:{d:1e6,f(p,m,u,w){sipper(p,m,w,1.12,.27)}},
  dj:{d:1e6,f(p,m,u,w){p.root.position.y+=.32*w;const B=bt(p),k=hit(B),t=(m.t/9)%1,ear=s(.08,.16,t)*(1-s(.42,.5,t)),up=s(.72,.78,t)*(1-s(.92,.98,t));hips(p,.03*Math.sin(B*PI)*w,-(.015+.03*k)*w);Mv.rot(p,2,.16*(1-up)*w,0,0);plantFeet(p);p.root.updateMatrixWorld(true);const H=Mv.head(p),j=Math.sin(m.t*5)*.05;hand(p,-1,lerp(-.5+j*.4,H.x-.11,ear),lerp(1.05,H.y,ear),lerp(.44+j,H.z,ear),w,.9,-.3,-.2);hand(p,1,lerp(.12+.05*Math.sin(m.t*1.3),H.x+.26,up),lerp(1.07,H.y+.3-.12*k,up),lerp(.42,H.z+.15,up),w,.9,-.3,-.2);Mv.rot(p,5,(.1+.16*k)*w,0,-.12*ear*w)}},
  // drying a glass that's already dry
  polish:{d:1e6,f(p,m,u,w){const a=m.t*5.2;Mv.rot(p,5,.22*w,0,0);hand(p,-1,-.05,1.2,.3,w,.8,-.5,-.1);hand(p,1,.045+Math.cos(a)*.035,1.25+Math.sin(a)*.025,.32+Math.sin(a)*.03,w,.8,-.5,-.1);Mv.aim(p,.15,1,.1)}},
  // bottle tipped over the glass, a little lift at the end
  pour:{d:3,f(p,m,u,w){const q=m.at,k=s(.12,.32,u)*(1-s(.82,.97,u)),h=s(.4,.7,u)*.06,v=Mv.at(p,q.x,q.y,q.z,U);Mv.rot(p,5,.2*w,0,0);hand(p,-1,lerp(-.2,v.x-.13,k),lerp(1.12,v.y+.27+h,k),lerp(.25,v.z-.02,k),w,.8,-.2,-.2);Mv.aim(p,lerp(0,1,k),lerp(1,-.72,k),lerp(.1,.05,k));hand(p,1,v.x+.02,v.y+.05,v.z-.03,w*s(0,.2,u)*(1-s(.85,1,u)),.8,-.4,-.2)}},
  // glass under the tap, handle towards you
  tap:{d:3.2,f(p,m,u,w){const q=m.tap,v=Mv.at(p,q.x,q.y,q.z,U),x=v.x,z=v.z,k=s(.05,.2,u)*(1-s(.8,.95,u)),pl=s(.22,.34,u)*(1-s(.68,.78,u));hand(p,1,x,v.y+.03-.05*pl,z-.02-.13*pl,w*k,.8,-.2,-.2);hand(p,-1,lerp(-.15,x-.03,k),lerp(1.12,v.y-.3,k),lerp(.3,z-.1,k),w,.8,-.5,-.1);Mv.aim(p,-.3*k*(1-s(.5,.7,u)),1,.05);Mv.rot(p,5,.24*k*w,0,0)}},
  shake:{d:3.2,f(p,m,u,w){const k=s(.06,.18,u)*(1-s(.68,.78,u)),j=Math.sin(m.t*34)*.055*k,o=s(.78,.84,u)*(1-s(.94,1,u)),y=lerp(1.18,1.36,k);hips(p,j*.12,-Math.abs(j)*.15);plantFeet(p);p.root.updateMatrixWorld(true);hand(p,-1,-.06-.2*k,y+j,.32+j*1.4,w,.9,-.2,-.3);hand(p,1,-.02-.18*k,y+.15+j,.35+j*1.4,w*(1-o),.9,-.2,-.2);Mv.aim(p,.2+o,lerp(1,-.5,o),lerp(.4,.1,o))}},
  // pick your glass up off the bar
  fetch:{d:1,f(p,m,u,w){const q=m.at,k=s(.05,.45,u)*(1-s(.55,.98,u)),v=Mv.at(p,q.x,q.y+.05,q.z,U);Mv.rot(p,1,.1*k*w,0,0);p.root.updateMatrixWorld(true);reach(p,-1,v,k*w,-.8,-.4,-.2);if(m.hit)Mv.aim(p,0,1,.1)}},
  // hands on your knees, regretting it
  sick:{d:4.2,f(p,m,u,w){const k=s(0,.12,u)*(1-s(.84,1,u)),h=bump(.18,.36,u)+bump(.42,.6,u)*.8;Mv.squat(p,.22*k*w,2.6);Mv.rot(p,1,.55*k*w,0,0);Mv.rot(p,5,(.25+.25*h)*k*w,0,0);p.root.updateMatrixWorld(true);hand(p,1,.17,.62,.24,k*w,.9,.1,-.4);hand(p,-1,-.17,.62,.24,k*w,.9,.1,-.4);if(h>.3&&Math.random()<.55){const H=Mv.head(p),c=Math.cos(p.h),q=Math.sin(p.h),x=H.x,z=H.z+.1;puff(p.x+x*c+z*q,p.y+H.y-.08,p.z+z*c-x*q,q*.7+R(-.15,.15),-.4,c*.7+R(-.15,.15),R(.012,.03),R(.4,.6),any([0x9a8a4a,0xb09a5a,0x7a6a3a]),0,9)}}}});
// a sip now and then, and the glass held somewhere sensible in between
function sipper(p,m,w,y,z,near){if(m.per===undefined){m.per=R(7,15);m.o=R(m.per)}const c=(m.t+m.o)%m.per;if(m.dry)return;if(c<2.4){const a=m.t;Mv.L.drink.f(p,m,c/2.4,w);m.t=a;const k=s(.0,.12,c/2.4)*(1-s(.86,1,c/2.4));if(k<1){hand(p,-1,-.16,y,z,w*(1-k));if(k<.4)Mv.aim(p,0,1,.08)}}else{hand(p,-1,-.16,y,z,w);Mv.aim(p,0,1,.08)}}}
const DANCES=['dStep','dUp','dRoll','dFist','dTwist'];

// ---------------------------------------------------------------- the night
const Nite={beat:0,L:[],now:null,t:0,
  open(k,h=Sky.hour){return k==='club'?h>=21||h<5:h>=12||h<3},
  // what you can hear of it from where you are: how loud, how muffled, which station
  hear(){if(!this.L.length||G.mode==='title'||G.mode==='trip')return null;const o=pos();let b=null,m=0;for(const s of this.L){if(!this.open(s.type))continue;const S=s.night,club=s.type==='club',r=club?38:13;if(shopIn===s&&!G.car)return{v:club?.5:.2,lp:16000,st:club?2:S.st};const d=Math.hypot(s.x-o.x,s.z-o.z);if(d<r){const v=(1-d/r)**1.5*(club?.42:.14)*(G.car?.5:1);if(v>m){m=v;b={v,lp:lerp(club?170:420,club?1100:2400,s.open||0),st:club?2:S.st}}}}return b&&shopIn?null:b},
  init(){for(const s of SHOPS)if(HSTY[s.type]&&HSTY[s.type].night&&s.night){this.L.push(s);this.fit(s)}},
  fit(s){const S=s.night,n=NIGHTNEON(s),club=s.type==='club',W=(x,z)=>{const[a,b]=s.W(x,z);return{x:a,z:b}};S.st=club?2:(s.i+s.j)%2?1:3;S.P=[];S.paid=0;S.ban=0;
    const b=board2(club?4.6:5.4,club?1.05:.56,club?1024:1024,club?234:106,(x,w,h)=>{x.textAlign='center';x.textBaseline='middle';let z=club?170:78;const f=()=>x.font=(club?'900 ':'700 ')+z+'px '+(club?'"Arial Black",Impact,sans-serif':'Georgia,serif');f();while(x.measureText(s.name).width>w*.92)z-=4,f();const c='#'+n.toString(16).padStart(6,'0');x.shadowColor=c;for(const q of[34,16,6]){x.shadowBlur=q;x.fillStyle=c;x.fillText(s.name,w/2,h*.54)}x.shadowBlur=0;x.fillStyle='#fff8f0';x.globalAlpha=.8;x.fillText(s.name,w/2,h*.54);x.globalAlpha=1});
    const q=W(0,club?5.16:5.12);b.position.set(q.x,club?3.72:3.5,q.z);b.rotation.y=s.ry;scene.add(b);S.sign=b;
    // the counter, in three stretches, and every free seat
    for(let i=0;i<3;i++){const z=lerp(S.z0,S.z1,(i+.5)/3),q=W(S.bx+.75,z);Near.add({x:q.x,z:q.z,r:1.15,on:()=>shopIn===s&&this.up(S)&&!S.task&&!S.glass,say:K=>`${K}  order a drink`,use:()=>this.menu(s,z)})}
    for(const e of S.seats){const q=W(e[0]+(e[3]==='stool'?.3:e[3]==='sofa'?-.6:0),e[1]+(e[3]==='chair'?-.0:0));if(e[3]==='stool')continue;Near.add({x:q.x,z:q.z,r:.75,on:()=>shopIn===s&&!this.sat&&!e.who&&player.sp<2.5,say:K=>`${K}  sit down`,use:()=>this.sitDown(s,e)})}
    if(S.floor){const[a,b2,c,d]=S.floor,q=W((a+b2)/2,(c+d)/2);Near.add({x:q.x,z:q.z,r:1.9,on:()=>shopIn===s&&this.open(s.type)&&!player.gun,say:K=>G.dance?`${K}  change your moves`:`${K}  dance`,use:()=>this.dance()});
      const w=W(0,5.9);Near.add({x:w.x,z:w.z,r:1.7,on:()=>shopIn!==s&&this.open('club')&&!(S.paid>G.time),say:K=>this.no(s)||`${K}  pay the door (${money(20)})`,use:()=>this.door(s)})}
    if(S.juke){const q=W(...S.juke);Near.add({x:q.x,z:q.z,r:.8,on:()=>shopIn===s&&this.open(s.type),say:K=>`${K}  change the record (${money(1)})`,use:()=>{if(G.cash<1)return toast('You\'re out of change');G.cash--;player.play('use',1.2,.1);Snd.play('click',.6);S.st=(S.st+1)%4;Snd.tune&&setTimeout(()=>Snd.tune(true),60)}})}
    S.gl=Near.add({x:0,z:0,r:1.5,off:1,on:()=>shopIn===s&&!!S.glass,say:K=>`${K}  pick up your ${ITEMS[S.glass.k].n.toLowerCase()}`,use:()=>this.take(s)})},
  up(S){const p=S.keepP;return p&&!p.removed&&p.state==='life'&&!p.rag},
  // why you're not getting in
  no(s){const S=s.night;if(S.ban>G.time)return'"Not you. Not tonight."';if(stars())return'"Not with the police behind you."';if(Mask.on)return'"Mask off or walk away."';if(G.wi)return'"Put that away or walk away."';return''},
  door(s){const S=s.night,n=this.no(s),b=S.bounce;if(n){if(b&&b.state==='life')Talk.say(b,n.replace(/"/g,''),3);return}if(G.cash<20)return toast('You need '+money(20)+' to get in');G.cash-=20;Snd.play('notes',.8,{ui:1});player.play('use',1.2,.1);S.paid=G.time+900;if(b&&b.state==='life'){shot(b,'nod');Talk.say(b,any(['In you go. Behave.','Enjoy your night.','Hands to yourself in there.']),3)}save()},
  shut(s){const k=s.type,S=s.night;if(!this.open(k)){if(!(S.tt>G.time)){S.tt=G.time+5;toast(k==='club'?`${s.name} opens at nine at night`:`${s.name} opens at noon`)}return true}return k==='club'&&!(S.paid>G.time)},
  // ---- the bar
  menu(s,z){const S=s.night,p=S.keepP,cl=s.type==='club'?1.5:1,D=Object.keys(BARS),C=q=>Math.round(q*cl),n=S.P.filter(q=>this.ok(q)).length;
    ask(()=>({n:s.name,t:G.boozy>4.6?'"I think you\'ve had enough. Water\'s free."':'"'+any(['What are you having?','Yes, friend?','What can I get you?','Same again?'])+'"',list:[...D.map(k=>({n:BARS[k].n,d:BARS[k].d,r:money(C(BARS[k].c)),off:G.cash<C(BARS[k].c)||G.boozy>5.2&&BARS[k].booze>0,f:()=>{G.cash-=C(BARS[k].c);Snd.till();S.task={k,z:Math.max(S.z0+.4,Math.min(S.z1-.4,z)),st:0,t:0};save()}})),
      {n:'Water',d:'Clears your head a bit',r:'Free',f:()=>{G.boozy=Math.max(0,(G.boozy||0)-.6);Snd.play('soft',.4,{rate:1.7});toast('That helps')}},
      {n:'Drinks for everybody',d:`${n} people would like you a lot more`,r:money(C(8*n)),off:!n||G.cash<C(8*n),f:()=>{G.cash-=C(8*n);Snd.till();for(const q of S.P)if(this.ok(q)){if(q.state==='life'&&!q.mv?.n?.startsWith('d'))shot(q,'cheer');if(Math.random()<.4)speak(q,'thanks')}Snd.play('laugh',.6);toast('The whole room raises a glass to you','good');if(typeof Mind!=='undefined')Mind.add(-.5);save()}},
      ...(this.sat?[]:[{n:'Take a stool',d:'Get comfortable',f:()=>{const q=S.seats.filter(e=>e[3]==='stool'&&!e.who).sort((a,b)=>Math.abs(a[1]-z)-Math.abs(b[1]-z))[0];q?this.sitDown(s,q):toast('Every stool\'s taken')}}])],x:'Nothing, thanks'}),p)},
  // walk over, make it, set it down
  serve(s,dt){const S=s.night,p=S.keepP,J=S.task;if(!this.up(S)){if(J){S.task=null;G.cash+=BARS[J.k].c;toast('Nobody\'s serving. You got your money back')}return}
    const[kx]=S.keep;if(!J){if(!p.mv&&!p.act&&(S.idle=(S.idle||0)-dt)<0){S.idle=R(9,16);if(Math.random()<.65){p.hold('It_glass');p.mv={n:'polish',t:0,d:R(5,8),end:()=>p.hold(null)}}else if(p.todo&&p.todo.n==='do'){const z=R(S.z0+.8,S.z1-.6),q=s.W(kx,z);p.todo={n:'way',v:1.1,pts:[q],h:s.ry+Math.PI/2,loop:null,at(){}}}}return}
    J.t+=dt;const q=s.W(kx,J.z),d=Math.hypot(p.x-q[0],p.z-q[1]);if(J.st===0){if(!J.go){J.go=1;p.mv=null;p.hold(null);p.todo={n:'way',v:1.6,pts:[q],h:s.ry+Math.PI/2,loop:null,at(){}}}if(d<.35||J.t>5){J.st=1;J.t=0;p.x=q[0];p.z=q[1];const D=BARS[J.k],c=s.W(S.bx+.02,J.z-.12),at={x:c[0],y:1.28,z:c[1]};S.glassAt=at;p.todo={n:'do',loop:null,t:9e8,h:s.ry+Math.PI/2};
        const T=s.W(S.bx-.27,[.3,.62].map(k=>S.z0+(S.z1-S.z0)*k).sort((a,b)=>Math.abs(a-J.z)-Math.abs(b-J.z))[0]);if(D.how==='tap'){p.hold('It_glass');Mv.go(p,'tap',{tap:{x:T[0],y:1.62,z:T[1]}})}else if(D.how==='shake'){p.hold('It_shaker');Mv.go(p,'shake')}else{p.hold('It_bottle');Mv.go(p,'pour',{at});this.put(S,J.k,at)}Snd.play(D.how==='shake'?'cloth':'splash',.14,{rate:D.how==='shake'?2:2.6,i:0})}}
    else if(J.st===1){if(BARS[J.k].how==='tap'){const T=J.tz??(J.tz=[.3,.62].map(k=>S.z0+(S.z1-S.z0)*k).sort((a,b)=>Math.abs(a-J.z)-Math.abs(b-J.z))[0]),g=s.W(kx,T);if(J.t<.7){p.x=lerp(p.x,g[0],.12);p.z=lerp(p.z,g[1],.12)}}if(!p.mv&&J.t>1){p.hold(null);if(!S.glass)this.put(S,J.k,S.glassAt);Object.assign(S.gl,{x:S.glassAt.x,z:S.glassAt.z,off:0});S.glass.ready=1;S.glass.t=G.time+90;S.task=null;Snd.play('click',.5,{rate:.7});Talk.say(p,any(['There you go.','Cheers.','Enjoy.','Get that down you.']),2.4)}}},
  put(S,k,at){const m=new T3.Mesh(extraGeo(BARS[k].m),vcMat);m.rotation.x=-Math.PI/2;m.position.set(at.x,at.y,at.z);m.castShadow=true;scene.add(m);S.glass={k,m,t:G.time+99}},
  clear(S){if(S.glass){scene.remove(S.glass.m);S.glass=null;S.gl.off=1}},
  take(s){const S=s.night,g=S.glass;if(!g||!g.ready||player.mv&&player.mv.use)return;if(G.wi)swap(0);const a={...S.glassAt};if(!this.sat)player.turn(Math.atan2(a.x-player.x,a.z-player.z),99,1);this.pause=1;Mv.go(player,'fetch',{at:a,on:.48,use:1,f:()=>{const k=g.k;this.clear(S);player.hold(BARS[k].m);Bag.add(k,BARS[k].x);G.item=k;Bag.draw(1);if(!LF.sawBar){LF.sawBar=1;setTimeout(()=>toast(touch?'Attack to take a drink':'Click to take a drink'),900)}}})},
  // ---- sitting down
  sitDown(s,e){if(G.wi)swap(0);const[x,z]=s.W(e[0],e[1]);this.sat={s,e,x,z,h:s.ry+e[2]*(s.M||1),t:0};G.dance=0;player.mv=null;player.act=null;player.sp=0;Snd.play('cloth',.5)},
  getUp(){const q=this.sat;if(!q)return;this.sat=null;player.sit=0;if(player.mv&&player.mv.n==='perch')player.mv=null;const f=.52;player.x=q.x+Math.sin(q.h)*f;player.z=q.z+Math.cos(q.h)*f;if(q.e[3]==='stool'){const[a,b]=q.s.W(q.e[0]+.45,q.e[1]);player.x=a;player.z=b}},
  // ---- dancing
  dance(){const p=player;if(p.rag||p.act&&p.act.root)return;if(G.item){G.item=null;p.hold(null)}this.di=G.dance?(this.di+1)%DANCES.length:Math.random()*DANCES.length|0;G.dance=G.time;p.act=null;p.mv={n:DANCES[this.di],t:0,d:1e6};if(!LF.sawDance){LF.sawDance=1;toast('Walk away to stop')}},
  you(dt){const p=player,k=ctl0(),mv=Math.hypot(k.f,k.s)>.1||k.jump,bad=p.rag||p.state==='dead'||p.up<1||G.car||p.swim||G.held;
    if(G.dance){if(bad||mv||!shopIn||!shopIn.night||!p.mv||!DANCES.includes(p.mv.n)){G.dance=0;if(p.mv&&DANCES.includes(p.mv.n))Mv.stop(p)}else if(G.time-G.dance>12){G.dance=G.time;if(typeof Mind!=='undefined')Mind.add(-.25);const L=shopIn.night.P.filter(q=>q.dn&&this.ok(q)&&dist(q,p)<3.4).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(L){L.todo.h=Math.atan2(p.x-L.x,p.z-L.z);L.mv={n:p.mv.n,t:0,d:1e6};if(Math.random()<.5)speak(L,'chat')}}}
    const q=this.sat;if(q){q.t+=dt;if(bad||q.t>.4&&(mv||p.act)||shopIn!==q.s){this.getUp();return}const n=cl(q.t*3,0,1);p.x=lerp(p.x,q.x,n);p.z=lerp(p.z,q.z,n);p.h+=angd(p.h,q.h)*n;p.sit=1;p.sp=p.wx=p.wz=0;if(q.e[3]==='stool'&&!(p.mv&&p.mv.use))if(!p.mv||p.mv.n!=='perch')p.mv={n:'perch',t:0,d:1e6}}},
  // ---- everybody else
  ok:q=>q&&!q.removed&&!q.rag&&q.state!=='dead'&&(q.state==='life'||q.state==='sit')&&!q.cuffed&&!q.cap,
  person(s,x,z,h,o,g){const[X,Z]=s.W(x,z);let l=g&&g.wear?[g.wear,randomOutfit(g.wear)]:null;for(let i=0;!l||!(g&&g.wear)&&i<30&&/^worker|^.(4[78]|[67]\d)$/.test(l[0]);i++)l=civLook();const p=new Person(scene,'civ',l,X,Z);Object.assign(p,{b:homeOf(X,Z),c:0,d:1,sp0:R(.95,1.4),nextDo:R(3,20),...grit(),sp:0,state:'life',h:s.ry+h,brave:false,wk:1,...o});people.push(p);p.phone=0;p.drunk=false;p.gait=null;p.venue=s;p.stared=1;p.mad=0;if(p.state==='life')p.todo={n:'do',loop:null,t:9e8,h:s.ry+h,...g};p.b=blocks[s.i][s.j];s.night.P.push(p);return p},
  // who's in tonight
  crowd(s){const S=s.night,club=s.type==='club',Q=S.Q=[],h=Sky.hour,busy=club?1:h>=19||h<1?.85:.5;
    Q.push(()=>{const p=S.keepP=this.person(s,S.keep[0],S.keep[1],Math.PI/2,{job:true,cash:R(60,200)|0},{wear:any(['m42','w44','w38'].filter(n=>CIVS.includes(n)).concat(CIVS.includes('m42')?[]:['m4']))});p.keepBar=1});
    if(club)Q.push(()=>{const p=S.djP=this.person(s,...S.dj,{job:true},{wear:CIVS.includes('m36')?'m36':'m2'});p.mv={n:'dj',t:0,d:1e6}},()=>{const p=S.bounce=this.person(s,2.15,5.7,0,{job:true,brave:true,hp:160},{loop:'wait',shots:['look','nod'],wear:CIVS.includes('m41')?'m41':'m5'})});
    for(const e of S.seats)if(Math.random()<busy*.62)Q.push(()=>{if(this.sat&&this.sat.e===e||e.who)return;const p=this.person(s,e[0],e[1],e[2],{state:'sit',sit:1,sitW:1,t:9e8});e.who=p;p.seatE=e;const g=any(['It_pint','It_pint','It_short','It_cock','It_soda',null]);if(g)p.hold(g);p.mv={n:e[3]==='stool'?'stool':'seat',t:0,d:1e6,dry:!g}});
    for(const e of S.stand)if(Math.random()<busy)Q.push(()=>{const p=this.person(s,e[0],e[1],e[2],{},{chat:'chat',shots:['nod','laugh','shrug']});p.hold(any(['It_pint','It_short','It_cock']));p.mv={n:e[3]||'stand',t:0,d:1e6}});
    if(S.floor){const[a,b,c,d]=S.floor,n=9;for(let i=0;i<n;i++)Q.push(()=>{let x,z,k=0;do{x=R(a+.35,b-.3);z=R(c+.4,d-.3)}while(k++<24&&S.P.some(p=>p.dn&&Math.hypot(...s.L(p.x,p.z).map((v,j)=>v-[x,z][j]))<1.02));const p=this.person(s,x,z,R(6.3));p.dn=1;p.dOff=Math.random()<.3?2:0;p.mv={n:any(DANCES),t:0,d:1e6};p.dT=R(8,24)})}},
  // out, by the door. fast if something kicked off
  leave(s,p,v){p.mv=null;p.sit=0;if(p.seatE){p.seatE.who=null;p.seatE=null;const[x,z]=s.L(p.x,p.z);[p.x,p.z]=s.W(x<0?x+.5:x-.75,z)}p.hold(null);p.state='life';p.busy=null;p.out=G.time;const[x]=s.L(p.x,p.z),k=R(-.5,.5);p.todo={n:'way',v,pts:[[x*.35+k,2.7],[k*.6,3.9],[k*.6,6.2],[k*9,7.2]].map(q=>s.W(...q)),h:0,loop:null,at(p){p.venue=null;p.job=false;if(v>2){p.state='flee';p.todo=null;p.from={x:s.x,z:s.z};p.t=R(5,9)}else backToWalk(p)}}},
  step(dt){if(!this.L.length)return;const o=pos();this.beat=(Snd.ra&&!Snd.ra.paused&&Snd.tuned===2?Snd.ra.currentTime:G.time)*124/60;
    for(const s of this.L){const S=s.night,d=Math.hypot(s.x-o.x,s.z-o.z),club=s.type==='club',on=this.open(s.type),in_=shopIn===s;S.sign.visible=d<130;if(club)S.sign.material.color.setScalar(on?.86+.14*Math.cos(this.beat*Math.PI):.12);else S.sign.material.color.setScalar(on?1:.25);
      if(!S.on&&on&&d<(club?24:30)){S.on=1;this.crowd(s)}
      if(S.Q&&S.Q.length&&tick0%3===0)S.Q.shift()();
      if(S.on&&(d>52||!on&&!in_&&d>14)){S.on=0;S.Q=null;for(const p of S.P)if(!p.removed&&p.venue===s&&p.state!=='dead')p.gone();for(const e of S.seats)e.who=null;S.P=[];S.keepP=null;this.clear(S);S.task=null}
      if(!S.on)continue;
      if(!on&&!S.bell){S.bell=1;if(in_)toast('Last orders were a while ago. They\'re closing','good');for(const p of S.P)if(this.ok(p)&&!p.job)this.leave(s,p,1.5)}if(on)S.bell=0;
      let bad=0;for(const p of S.P){if(p.removed||p.venue!==s)continue;const st=p.state;if(st==='flee'||st==='wits'||st==='cower'&&Math.random()<dt*.4||st==='walk'){if(!p.out||G.time-p.out>1){if(st!=='walk'){bad=1;speak(p,'run',.3)}this.leave(s,p,st==='walk'?1.5:4.4)}}else if((st==='dead'||p.rag)&&!p.seen0){p.seen0=1;bad=1;p.mv=null;if(p.seatE){p.seatE.who=null;p.seatE=null}}else if(st==='fight'&&p.mv){bad=1;p.mv=null;p.sit=0}
        if(p.dn&&st==='life'&&p.mv&&(p.dT-=dt)<0){p.dT=R(10,26);p.mv={n:any(DANCES),t:0,d:1e6};if(p.todo)p.todo.h=p.h+R(-1.2,1.2)}
        // nobody can see in, so nobody needs drawing
        if(club&&p!==S.bounce&&p.root)p.root.visible=in_||s.open>.02||!!p.out}
      if(bad&&in_&&!(S.mad>G.time)){S.mad=G.time+30;Snd.play('yell',.5);if(club){S.paid=0;S.ban=G.time+240;const b=S.bounce;if(b&&this.ok(b)){const[x,z]=s.W(.3,3.6);b.x=x;b.z=z;b.job=false;b.todo=null;b.state='walk';Talk.say(b,'Right. You. Out.',3);provoke(b,9)}}}
      this.serve(s,dt);if(S.glass&&S.glass.t<G.time)this.clear(S);if(club)this.fx(s,dt,in_||s.open>.02&&d<20)}
    this.you(dt);this.sober(dt)},
  // ---- the light show
  fx(s,dt,on){const S=s.night;if(!on){if(S.fx)S.fx.visible=false;return}const f0=.17,[a,b,c,d]=S.floor,n=NIGHTNEON(s);let g=S.fx;
    if(!g){g=S.fx=new T3.Group();const nx=5,nz=6,w=(b-a)/nx,l=(d-c)/nz,q=S.tiles=new T3.InstancedMesh(new T3.BoxGeometry(w-.02,.03,l-.02),new T3.MeshBasicMaterial(),nx*nz),M=new T3.Matrix4();S.tn=[nx,nz];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){M.setPosition(a+(i+.5)*w,.05,c+(j+.5)*l);q.setMatrixAt(i*nz+j,M);q.setColorAt(i*nz+j,new T3.Color(0x111111))}g.add(q);
      const add=(o=1)=>new T3.MeshBasicMaterial({transparent:true,opacity:o,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide,fog:false});S.cones=[0,1,2,3].map(i=>{const h=3.6,k=new T3.ConeGeometry(.62,h,20,1,true);k.translate(0,-h/2,0);const cc=new Float32Array(k.attributes.position.count*3);for(let v=0;v<k.attributes.position.count;v++){const y=1+k.attributes.position.getY(v)/h;cc[v*3]=cc[v*3+1]=cc[v*3+2]=y*y}k.setAttribute('color',new T3.BufferAttribute(cc,3));const m=new T3.Mesh(k,add(.13));m.material.vertexColors=true;m.position.set(-1.2+i*1.27,HSTY.club.H-.8,i%2?1.6:-2.4);g.add(m);return m});
      const bg=new T3.IcosahedronGeometry(.3,3),bc=new Float32Array(bg.attributes.position.count*3);for(let v=0;v<bc.length;v+=9){const e=.12+Math.random()**2*.88;bc.fill(e,v,v+9)}bg.setAttribute('color',new T3.BufferAttribute(bc,3));S.ball=new T3.Mesh(bg,new T3.MeshBasicMaterial({vertexColors:true}));S.ball.position.set(.7,HSTY.club.H-.82,-.4);g.add(S.ball);
      S.dots=new T3.InstancedMesh(new T3.CircleGeometry(.045,10).rotateX(-Math.PI/2),add(.16),44);g.add(S.dots);g.position.set(s.x,f0,s.z);g.rotation.y=s.ry;scene.add(g)}
    g.visible=true;const B=this.beat,bi=Math.floor(B),k=1-(B-bi),[nx,nz]=S.tn,C=this.C||(this.C=new T3.Color()),pal=[n,0x40e0ff,0xff3fa0,0xffd23c,0x5cff9a];
    if(S.bi!==bi){S.bi=bi;const md=Math.floor(bi/16)%3;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const e=md===0?(i+j+bi)%2?(i*7+j*3+bi)%5:-1:md===1?(Math.max(Math.abs(i-2),Math.abs(j-2.5))+bi|0)%5:(i*13+j*7+bi*5)%7-2;S.tiles.setColorAt(i*nz+j,e<0?C.setHex(0x0a0b10):C.setHex(pal[e%5]).multiplyScalar(.55))}S.tiles.instanceColor.needsUpdate=true}S.tiles.material.color.setScalar(.55+.45*k);
    S.cones.forEach((m,i)=>{m.rotation.set(Math.sin(B*.39+i*1.7)*.5,0,Math.cos(B*.31+i*2.3)*.5);m.material.color.setHex(pal[(Math.floor(B/4)+i)%5]);m.material.opacity=.07+.13*k});
    S.ball.rotation.y+=dt*.7;const M=this.M||(this.M=new T3.Matrix4());for(let i=0;i<44;i++){const t=i*2.4+S.ball.rotation.y,r=.7+(i*.618%1)*3.4,x=.7+Math.cos(t)*r,z=-.4+Math.sin(t)*r;M.identity();M.setPosition(cl(x,-4.6,4.6),Math.abs(x)>4.6?-9:.075,cl(z,-3.2,4.6));S.dots.setMatrixAt(i,M)}S.dots.instanceMatrix.needsUpdate=true},
  lit(){const s=shopIn;if(!s||!s.night)return;const L=Sky.lamps,on=this.open(s.type);if(s.type==='bar'){for(const i of[0,1])if(L[i]){const[x,z]=s.W(i?2.4:-2.2,i?-.6:-1);L[i].position.set(x,2.5,z);L[i].color.setHex(0xffb878);L[i].intensity=(on?i?7:9:3)*shopLit}return}
    const k=1-this.beat%1,pal=[NIGHTNEON(s),0x40e0ff,0xff3fa0,0xffb03c],b=Math.floor(this.beat/4);for(const i of[0,1])if(L[i]){const[x,z]=s.W(i?-2.6:.8,i?.4:-.6+Math.sin(this.beat*.4));L[i].position.set(x,3.1,z);L[i].color.setHex(on?pal[(b+i*2)%4]:0xffe8d0);L[i].intensity=(on?i?7:9+9*k:5)*shopLit}},
  // ---- what it does to you
  sway(k){const a=cl((G.boozy-1.8)/4,0,1),t=G.time;if(Math.abs(k.f)+Math.abs(k.s)>.1||G.car&&G.car.speed>4)k.s=cl(k.s+(Math.sin(t*.9)+Math.sin(t*2.13)*.5)*.42*a,-1,1)},
  sober(dt){const b=G.boozy||0,p=player,a=cl((b-1.6)/4,0,1);const q=a>.3?Math.round((a-.3)*(1.1+Math.sin(G.time*.7))*10)/5:0;if(q!==this.bl){this.bl=q;$('view').style.filter=q?`blur(${q}px)`:''}
    if(b>4.4&&!G.car&&!p.mv&&!p.act&&p.sp<.4&&!p.rag&&G.mode==='play'&&(this.sk=(this.sk??R(14,30))-dt)<0){this.sk=R(30,60);if(G.item){G.item=null;p.hold(null)}Mv.go(p,'sick',{f:()=>{G.boozy=Math.max(0,G.boozy-1)}});Snd.moan(.6,p.fem)}
    if(b>3&&G.car&&G.car.speed>9&&Math.random()<dt*.012&&!G.duty)crime('Drunk driving',30,1)},
  // one too many
  pass(){if(this.gone||G.car||player.rag)return;this.gone=1;const p=player,s=shopIn&&shopIn.night?shopIn:null;this.getUp();G.dance=0;toast('The room goes sideways','crime');p.drop(R(-.4,.4),0,R(-.4,.4),2.5,{tone:0});setTimeout(()=>{fade(1,1.2);G.mode='trip2';setTimeout(()=>{const n=Math.min(400,Math.round(G.cash*R(.08,.2)));G.cash-=n;Sky.hour=(Sky.hour+7)%24;G.boozy=1.2;if(s){[p.x,p.z]=s.W(-2.6,6.1);if(s.type==='club')s.night.paid=0}p.rag=null;p.up=0;p.gname='upBack';p.gt=0;p.y=groundY(p.x,p.z);p.wx=p.wz=0;p.root.rotation.set(0,p.h,0);if(p.state!=='dead')p.hp=Math.max(p.hp,60);this.gone=0;G.mode='play';lock();fade(0,1.6);big('MORNING',n>0?`Your head hurts and ${money(n)} is gone`:'Your head hurts','crime');save()},1500)},1500)}};
const NIGHTNEON=s=>HSTY[s.type].P.neon;
// your own way of sitting on a stool: hands are your business
Mv.L.perch={d:1e6,f(p,m,u,w){p.root.position.y+=.3*w;p.root.updateMatrixWorld(true);const U=Nite.U||(Nite.U=new T3.Vector3());for(const e of[1,-1])legReach(p,e>0?14:17,U.set(e*.13,.125,.3),w,e*.14,.25,1)}};
for(const n of['drink','fetch']){const f0=Mv.L[n].f;Mv.L[n].f=function(p,m,u,w){if(p===player&&Nite.sat&&Nite.sat.e[3]==='stool')Mv.L.perch.f(p,m,u,1);f0(p,m,u,w)}}
{const f0=Feed.step;Feed.step=function(dt){f0.call(this,dt);try{Nite.step(dt)}catch(e){if(!Nite.err){Nite.err=1;ERR.push('night '+e.message+' '+(e.stack||'').slice(0,240))}}}}
{const f0=stepShops;stepShops=function(dt){f0(dt);Nite.lit()}}
{const f0=shutOut;shutOut=function(s){return HSTY[s.type]&&HSTY[s.type].night?Nite.shut(s):f0(s)}}
{const f0=Bag.drunk;Bag.drunk=function(n){if(!(n>0))return;f0.call(this,n);if(G.boozy>=5.6)Nite.pass()}}
{const f0=updateCamera;updateCamera=function(dt){const r=f0(dt),a=cl(((G.boozy||0)-1.2)/4,0,1);if(a>0&&G.mode==='play'){const t=G.time;cam.rotateZ(Math.sin(t*.8)*.075*a);cam.rotateY(Math.sin(t*.53+1)*.03*a);cam.rotateX(Math.sin(t*1.1)*.018*a)}return r}}
Nite.init();
