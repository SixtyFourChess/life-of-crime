// Everything you can hit someone with that isn't a gun. They all swing off the bat's rig; what changes is reach, weight, speed and what it does.
// len: how far the business end is from the hand. mv: speed, start, stand-off, pause. hit: body, head. kind: blunt knocks out, blade cuts
const MEL={Bat:{len:.8,two:1,set:['bat','batB','bat','chop'],low:'chop',mv:[1.12,.02,1.32,.42],hit:[42,90],push:7,kind:'blunt',snd:'bat',tire:6},
  Knife:{len:.21,set:['slash','back',1,2,3],low:3,mv:[1.75,.06,.86,.16],hit:[34,60],push:2,kind:'blade',snd:'stab',tire:2.4,small:1,quiet:1},
  Machete:{len:.5,set:['slash','back','chop1','rise'],low:'chop1',one:1,mv:[1.3,.03,1.06,.34],hit:[52,95],push:4,kind:'blade',snd:'chop',tire:5},
  Crowbar:{len:.56,set:['side1','backUp','over1'],low:'over1',one:1,mv:[1.22,.02,1.08,.36],hit:[38,85],push:6,kind:'blunt',snd:'bat',tire:5,metal:1},
  Hammer:{len:.27,set:['over1','back','chop1'],low:'over1',one:1,mv:[1.5,.05,.92,.26],hit:[32,88],push:4,kind:'blunt',snd:'bat',tire:3.4,small:1,metal:1},
  Axe:{len:.72,two:1,set:['chop','bat','axe'],low:'axe',mv:[1.0,.02,1.24,.56],hit:[80,140],push:8,kind:'blade',snd:'chop',tire:9},
  Golf:{len:.98,two:1,set:['golf','batB','over'],low:'golf',mv:[1.16,.02,1.46,.46],hit:[36,96],push:8,kind:'blunt',snd:'bat',tire:5.5,metal:1},
  Katana:{len:.86,two:1,set:['side','kesa','chop','rise'],low:'axe',mv:[1.42,.03,1.3,.3],hit:[72,140],push:3,kind:'blade',snd:'chop',tire:5.5},
  Pipe:{len:.6,set:['slash','backUp','lunge','over1'],low:'over1',one:1,mv:[1.2,.02,1.1,.38],hit:[40,88],push:6.5,kind:'blunt',snd:'bat',tire:5.2,metal:1}};
Object.assign(FREE,{Knife:1,Machete:1,Crowbar:1,Hammer:1,Axe:1,Golf:1,Katana:1,Pipe:1});BUILT.Silenced=BUILT.Stun=1;
// a flat blade with an edge, a point and a spine. z runs out along the weapon
function bladeGeo(L,w,t,z0,curve=0,tip=.12,c=0xd9dee3){const s=new T3.Shape(),n=10;s.moveTo(0,0);for(let i=1;i<=n;i++){const u=i/n;s.lineTo(u*(L-tip*.2),curve*u*u*L)}s.lineTo(L-tip,w+curve*(1-tip/L)**2*L);for(let i=n-1;i>=0;i--){const u=i/n*(1-tip/L);s.lineTo(u*L,w+curve*u*u*L)}const g=new T3.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelThickness:t*.5,bevelSize:t*.7,bevelSegments:1,steps:1});g.translate(0,-w/2,-t/2);g.rotateY(-Math.PI/2);g.translate(0,0,z0);const q=g.index?g.toNonIndexed():g;return dye(q,c)}
const MELGEO={
  Knife(b,B,C){C(.014,.014,.11,0x1c1a1c,.0);C(.017,.017,.012,0x8d9298,.06);b.add(bladeGeo(.17,.03,.0035,.065,0,.07),0,0,0)},
  Machete(b,B,C){C(.016,.018,.13,0x2a1d14,.0);B(.02,.05,.014,0x5a4a3a,.07);b.add(bladeGeo(.44,.055,.004,.075,.05,.1,0xb9c0c4),0,0,0)},
  Crowbar(b,B,C){C(.013,.013,.6,0x8c2320,.22);for(let i=0;i<5;i++){const a=i/4*1.5;B(.022,.022,.03,0x8c2320,.52+Math.sin(a)*.05,.05-Math.cos(a)*.05,a)}B(.03,.05,.014,0x4a4d52,.572,.068,.25);B(.03,.014,.05,0x4a4d52,-.09,0,.25)},
  Hammer(b,B,C){C(.014,.016,.3,0xa9793e,.1);B(.032,.11,.034,0x54585e,.255,.012);C(.0,.0,.0,0,0);B(.036,.02,.038,0x6d7278,.255,.07);B(.02,.05,.02,0x54585e,.255,-.055,.4)},
  Axe(b,B,C){C(.017,.02,.8,0x9a6b38,.3);B(.03,.1,.07,0x8a2622,.665,.02);const h=new T3.Shape();h.moveTo(.63,.02);h.lineTo(.555,.185);h.quadraticCurveTo(.665,.225,.78,.185);h.lineTo(.7,.02);const e=new T3.ExtrudeGeometry(h,{depth:.007,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1,steps:1});e.translate(0,0,-.0035);e.rotateY(-Math.PI/2);b.add(dye(e.index?e.toNonIndexed():e,0xc2c9ce),0,0,0);B(.028,.03,.06,0x54585e,.665,-.045)},
  Golf(b,B,C){C(.007,.0105,.92,0xc3c9ce,.4);C(.015,.013,.25,0x17181b,.02);const q=dye(new T3.BoxGeometry(.03,.1,.05),0x9ea5ab).clone();q.rotateX(.25);q.translate(0,.045,.87);b.add(q,0,0,0)},
  Katana(b,B,C){C(.0155,.0155,.25,0x23262c,.02);for(let i=0;i<5;i++)B(.034,.012,.016,0xd8d2c4,-.07+i*.045);C(.038,.038,.008,0x6b5a2e,.15);b.add(bladeGeo(.7,.03,.0038,.155,.045,.06,0xe6ebef),0,0,0)},
  Pipe(b,B,C){C(.02,.02,.62,0x7c8187,.22);C(.028,.028,.07,0x666b71,.5);C(.027,.027,.03,0x5b3a2a,-.06)}};
function meleeGeo(n){const b=new Batch('color'),B=(w,h,d,c,z,y=0,r=0)=>{const g=dye(new T3.BoxGeometry(w,h,d),c).clone();if(r)g.rotateX(-r);g.translate(0,y,z);b.add(g,0,0,0)},C=(r0,r1,l,c,z)=>{if(!l)return;const g=dye(new T3.CylinderGeometry(r0,r1,l,12),c).clone();g.rotateX(Math.PI/2);g.translate(0,0,z);b.add(g,0,0,0)};MELGEO[n](b,B,C);return b.mesh(vcMat).geometry}
// three ways with a knife: straight in, across, and down from above
SW.push({body:'cross',map:.3/.33,k:[
    [0,-.2,1.16,.16,.02,.12,.98,-.1,0],[.16,-.27,1.12,.0,.0,.05,1,-.45,.0],[.25,-.18,1.16,.3,.03,.04,1,-.1,.05],[.33,-.03,1.2,.62,.05,.02,1,.42,.12],[.4,-.03,1.18,.58,.05,.0,1,.4,.12],[.55,-.15,1.14,.3,.04,.1,.98,.1,.04],[.9,-.2,1.18,.24,.02,.35,.92,-.05,0]]},
  {body:'hook',map:.28/.33,k:[
    [0,-.2,1.2,.2,.0,.2,.98,-.1,0],[.16,-.34,1.32,.12,-.5,.3,.7,-.5,0],[.25,-.26,1.28,.4,-.4,.1,.9,-.2,.04],[.33,.02,1.22,.5,.5,.0,.85,.3,.08],[.4,.2,1.16,.34,.85,-.1,.5,.55,.06],[.56,.04,1.18,.26,.4,.2,.88,.2,.03],[.9,-.2,1.18,.24,.02,.35,.92,-.05,0]]},
  {body:'hay',map:.42/.33,k:[
    [0,-.2,1.24,.18,.0,.4,.9,-.1,0],[.17,-.22,1.72,.06,.05,-.1,.99,-.3,-.14],[.25,-.18,1.66,.32,.05,-.5,.85,-.05,.05],[.33,-.05,1.2,.5,.05,-.88,.45,.25,.3],[.4,-.05,1.06,.46,.05,-.9,.4,.25,.34],[.56,-.14,1.16,.32,.03,-.2,.97,.05,.12],[.9,-.2,1.18,.24,.02,.35,.92,-.05,0]]});
const mel=p=>MEL[p.gun],myMel=()=>MEL[WEAPONS[G.wi].id];
// in close, behind them, and they've no idea
const unaware=q=>q&&(q.kind==='civ'||q.team)&&q.state!=='flee'&&q.state!=='fight'&&q.state!=='hands'&&q.state!=='dead'&&!q.rag&&!(q.foe===player)&&Math.cos(angd(q.h,Math.atan2(player.x-q.x,player.z-q.z)))<-.25;
// what a hit does. Blunt things put people to sleep first; blades don't
function meleeHit(c,at){const M=myMel()||MEL.Bat,s=Math.sin(player.h),k=Math.cos(player.h),blade=M.kind==='blade';G.fightT=G.time+4;G.shake=Math.max(G.shake,blade?.12:.2);
  if(c.q){const q=c.q,head=at.y-q.y>1.42,back=unaware(q),f=M.push*(head?.75:1),t=Kit.tired?.7:1;let d=(head?M.hit[1]:M.hit[0])*t*(q.rag?1.25:1);if(back)d*=blade?4:1.8;Snd.at=[q.x,q.z];Snd.play(M.snd,1);if(!blade){Snd.at=[q.x,q.z];Snd.play(head?'flesh':'fall',.6)}
    if(blade||head){bloody(player);if(player.act)player.act.cast=1}const G1=blade&&c.cap?gash(q,c.cap,at,WEAPONS[G.wi].id):null,off=G1?Gore.slash(q,at,G1):null;if(off==='head'||off==='skull'||off==='torso')d=q.hp+200;else if(off&&q.state!=='dead')d=Math.min(d,q.hp*.55);hurt(q,d,'player',s*f-k*1.4,k*f+s*1.4,blade?{fall:head||d>40||q.hp<30,up:.8,zone:head?'head':'torso',drops:5,blade:1}:{blunt:true,fall:true,up:head?2:1.4,zone:head?'head':'torso',ko:head||back||q.hp<45});if(c.i!==undefined&&q.rag)q.rag.kick(c.i,s*M.push*.8,1.2,k*M.push*.8);
    if(q.halved&&q.rag){q.rag.sup=0;q.rag.tone=Math.min(q.rag.tone,.12)}if(off==='torso'&&!q.toldH){q.toldH=1;toast('Cut clean in half','good')}if(off&&LIMBS[off]&&q.state!=='dead'){const n=q.wnd;speak(q,LIMBS[off].part,1);Snd.moan(1,q.fem,true);if(!q.rag)q.drop(s*1.4,.5,k*1.4,R(3,6),{tone:.5,support:.1});q.downT=Math.max(q.downT,R(3,6));q.wnd=n}else if(off==='head'&&!q.toldH){q.toldH=1;toast('Took their head off','good')}if(G1&&!off&&q!==player&&q.state!=='dead'&&(G1.zone==='arm'||G1.zone==='leg')&&(M.len>.4||Math.random()<.5)){const side=G1.bone<10||G1.bone>13&&G1.bone<17?1:2;wounded(q,{part:G1.zone,arm:side,leg:side,hit:G1},'player');if(G1.zone==='leg'&&!q.rag)q.drop(s*1.5,.4,k*1.5,downFor(q,'leg'),{tone:.4,support:.3})}if(back&&blade&&q.state==='dead'){G.quietKill=G.time;feat('stealth')}}
  else if(c.c){{const v=c.c,q=new T3.Vector3(at.x-player.x,0,at.z-player.z).normalize();Glass.car(v,{x:at.x-q.x*.5,y:at.y,z:at.z-q.z*.5},q,M.small?.35:1)}hurtCar(c.c,blade?5:11,'player');Snd.crash(blade?.2:.4);if(M.metal)Snd.play('clang',.6);spark(at.x,at.y,at.z,0xffd080,4)}else{const h=Glass.near(at,.5);if(h){Glass.hit(h.p,h.u,h.v,blade?M.small?.35:.6:M.small?.7:1,{x:s,y:0,z:k});if(h.p.off)Glass.mine(h.p)}else Snd.play(M.metal||blade?'clang':'wood',.5)}}
