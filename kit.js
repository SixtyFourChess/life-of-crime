// What you've got left in you: stamina, rolling, bandages, and where the camera sits.

// ---------------------------------------------------------------- stamina
const Kit={st:100,used:-9,tired:false,buzz:0,breath:0,roll0:0,rollLen:1,no:0,wrap:0,wrapAt:0,band:null,bandT:0},ROLLGAP=2.1,MEDMAX=Infinity;
function tire(n){if(G.buzz>G.time)return;n*=perk('s')*Fit.tire();Kit.st=Math.max(0,Kit.st-n);Kit.used=G.time;if(Kit.st<=0&&!Kit.tired){Kit.tired=true;Kit.breath=0}}
// too tired for that? Flash the bar so it's clear why nothing happened
const nope=()=>{Kit.no=G.time+.5;return false};
function stepKit(dt){const p=player,s=Math.hypot(p.wx||0,p.wz||0),on=!G.car&&!p.rag&&p.state!=='dead'&&!G.entering;
  if(on&&!p.air&&!p.swim&&p.run>.45&&s>5.4&&!(G.rollT>0))tire(6.2*dt);if(on&&G.held&&s>.8)tire(2.2*dt);if(on&&p.swim&&s>2.3)tire(2.4*dt);
  if(G.time-Kit.used>(Kit.tired?.5:.8))Kit.st=Math.min(100,Kit.st+dt*(!on||s<.6?22:s<3?16:10));if(Kit.tired&&Kit.st>=34)Kit.tired=false;
  // breathing you can hear

  wrapping(dt);if(Kit.bandT>0&&(Kit.bandT-=dt)<=0&&Kit.band)Kit.band.visible=false}
const rollIn=()=>cl(1-(Kit.roll0-G.time)/ROLLGAP,0,1);

// ---------------------------------------------------------------- jumping
// something low enough to climb, right where you're pushing
function ledge(p,h){let t=-9;for(const d of[.55,.85,1.15]){const x=p.x+Math.sin(h)*d,z=p.z+Math.cos(h)*d;t=Math.max(t,propTop(x,z,.1));for(const c of cars)if(Math.abs(c.x-x)<4&&Math.abs(c.z-z)<4&&c.speed<4){const q=onCarAt(c,{x,z,y:p.y});if(Math.abs(q.a)<c.W&&Math.abs(q.f)<c.L)t=Math.max(t,q.top)}}t-=p.y;return t>.3&&t<1.28?t:0}

// ---------------------------------------------------------------- bandages
const WRAP=2.5;
function patch(){const p=player;if(G.mode!=='play'||Kit.wrap>0)return;if(!G.meds)return toast('No bandages. Shops sell them.');if(p.hp>=99&&!p.bleed&&!p.limp&&!Inj.any())return toast('You\'re not hurt');
  if(G.car||p.busy||p.swim||p.air||G.held||G.lift||G.entering||G.rollT>0)return toast(G.car?'Get out of the car first':'Not right now');
  G.sneak=false;G.swing=null;p.act=null;p.loop=null;aimT=0;aimHeld=false;Kit.wrap=.001;Kit.wrapAt=G.time;p.hold('Bandage');Snd.play('rip',.9)}
function unwrap(why){if(!(Kit.wrap>0))return;Kit.wrap=0;player.wrap=0;player.hold(G.wi?WEAPONS[G.wi].id:null);if(why)toast(why,'crime')}
function wrapping(dt){const p=player;if(!(Kit.wrap>0))return;if(p.rag||p.up<1||p.state==='dead'||G.car||p.swim||p.air||G.entering||G.mode!=='play')return unwrap(p.state==='dead'?'':'Bandaging stopped');if(p.gun!=='Bandage')p.hold('Bandage');
  const was=Kit.wrap;Kit.wrap+=dt;p.wrap=cl(Math.min(Kit.wrap/.25,(WRAP-Kit.wrap)/.25),0,1);p.wrapK=Kit.wrap/WRAP;for(const t of[.5,1,1.5,2])if(was<t&&Kit.wrap>=t)Snd.play('cloth',.6,{len:.4});
  if(!Kit.band){const m=Kit.band=new T3.Mesh(new T3.CylinderGeometry(.053,.061,.13,16,1,true),new T3.MeshLambertMaterial({color:0xf1ede2,side:T3.DoubleSide}));m.castShadow=true}
  const B=p.rig.b[8];if(Kit.band.parent!==B){const r=p.rig.rest;v1.set(r[9][0]-r[8][0],r[9][1]-r[8][1],r[9][2]-r[8][2]);Kit.band.position.copy(v1).multiplyScalar(.62);Kit.band.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),v1.normalize());B.add(Kit.band)}
  Kit.band.visible=true;Kit.band.scale.set(1,Math.max(.1,p.wrapK),1);
  if(Kit.wrap>=WRAP){G.meds--;p.hp=Math.min(100,p.hp+55);p.heal();Inj.wrap();Kit.bandT=45;unwrap();toast(`Patched up. ${G.meds?G.meds+' left':'That was your last one'}`,'good');save()}}

// ---------------------------------------------------------------- hands that aren't part of a clip
const kT=new T3.Vector3(),kE=new T3.Vector3();
// where the gun hand goes to put each gun's sights in front of your eye: across, down, out
const ADS={hand:[0,-.13,.46],long:[0,-.15,.3]};
function busyHands(p,dt){const g=p.rig,sc=g.rest[3][1]/1.323,lo=g.Hips.position.y-.897;
  // reaching to the hip for a gun, or putting it away
  if(p.drawT>0){const k=cl(1-Math.abs(p.drawT-.22)/.2,0,1);kT.set(-.2,.93*sc+lo,-.04);reach(p,-1,kT,k,-.7,.1,-.8)}
  if(p.chk>.01){const w=p.chk,t=G.time*9;kT.set(-.09,1.46*sc+lo+Math.sin(t)*.012,.3);reach(p,-1,kT,w,-.7,-.5,-.2);kT.set(.11,1.4*sc+lo-Math.sin(t)*.012,.34);reach(p,1,kT,w,.7,-.5,-.2)}
  // pulling a mask on, or off
  if(p.mk>.01){const w=p.mk;for(const s of[-1,1]){kT.set(-s*-.105,(1.47+.2*w)*sc+lo,.05);reach(p,s,kT,w,s*.9,-.2,-.35)}g.b[5].quaternion.multiply(qa.setFromEuler(ea.set(.3*w,0,0)))}
  // winding a bandage round the left arm
  if(p.wrap>.01){const w=p.wrap,a=p.wrapK*Math.PI*2*5,fp=p.fpv>.5;kT.set(-.03,1.2*sc+lo,.32);if(fp){const e=kE.setFromMatrixPosition(p.rig.Head.matrixWorld),ex=e.x-p.x,ez=e.z-p.z,sh=Math.sin(p.h),ch=Math.cos(p.h),cp=Math.cos(p.fpP),sp=Math.sin(p.fpP);kT.set(ex*ch-ez*sh-.04,e.y-p.y+.1-.2*cp+.42*sp,ex*sh+ez*ch+.1+.42*cp+.2*sp)}reach(p,1,kT,w,.75,-.75,-.1);const f=armFK(p,1),m=rv[1].clone().lerp(rv[2],.62),ax=rv[2].clone().sub(rv[1]).normalize(),u=new T3.Vector3(0,1,0).addScaledVector(ax,-ax.y).normalize(),n=ax.clone().cross(u);kT.copy(m).addScaledVector(u,Math.cos(a)*.1).addScaledVector(n,Math.sin(a)*.1);reach(p,-1,kT,w,-.8,-.5,-.2);if(!fp){g.b[5].quaternion.multiply(qa.setFromEuler(ea.set(.32*w,.1*w,0)));g.b[3].quaternion.multiply(qa.setFromEuler(ea.set(.08*w,0,0)))}}
  // first person: keep your own hands where you can see them
  p.fpR=0;if(p.fpv>.4&&p.gun&&!FREE[p.gun]&&!(p.wrap>.1)){const cp=Math.cos(p.fpP),sp=Math.sin(p.fpP),e=kE.setFromMatrixPosition(p.rig.Head.matrixWorld),ex=e.x-p.x,ez=e.z-p.z,sh=Math.sin(p.h),ch=Math.cos(p.h),eX=ex*ch-ez*sh,eZ=ex*sh+ez*ch+.1,ey=e.y-p.y+.1,at=(x,y,z)=>kT.set(eX+x,ey+y*cp+z*sp,eZ+z*cp-y*sp),L=LONG[p.gun]?.12:0;
    // down the sights: the gun comes up to your eye
    if(p.ads>.02&&!(p.rel>0)){const k=p.ads,S=ADS[p.gun]||(L?ADS.long:ADS.hand),rk=p.rc?p.rc[0]*.4:0,b=Math.sin(G.time*1.6)*.0012;reach(p,-1,at(S[0],S[1]+b,S[2]-rk),k,-.7,-.8,-.2);if(L)reach(p,1,at(S[0]+.03,S[1]+b+.015,S[2]+.3-rk),k,.6,-.9,0);else reach(p,1,at(S[0]+.07,S[1]+b-.035,S[2]-.02-rk),k,.6,-.8,-.1)}
    if(p.rel>0){const r=p.rel,k=cl(Math.min(r,1-r)*8,0,1),d=cl(Math.sin(r*Math.PI)*1.7-.45,0,1);reach(p,-1,at(-.13,-.2-.015*Math.sin(r*19),.34),k,-.8,-.6,-.2);reach(p,1,at(lerp(-.02,.16,d),lerp(-.25,-.56,d),lerp(.42+L,.24,d)),k,.7,-.6,-.1);p.fpR=k;p.fpE=[.5,.5,.45]}
    else if(p.wallB>.02){const k=p.wallB;reach(p,-1,at(-.14,-.27,.24),k,-.8,-.6,-.2);reach(p,1,at(-.06,-.2+L*.4,.27),k,.7,-.6,-.1);p.fpR=k;p.fpE=[.15,.25,1.15]}}
  else if(p.fpv>.4&&p.gun==='Grenade'){const cp=Math.cos(p.fpP),sp=Math.sin(p.fpP),e=kE.setFromMatrixPosition(p.rig.Head.matrixWorld),ex=e.x-p.x,ez=e.z-p.z,sh=Math.sin(p.h),ch=Math.cos(p.h),eX=ex*ch-ez*sh,eZ=ex*sh+ez*ch+.1,ey=e.y-p.y+.1,at=(x,y,z)=>kT.set(eX+x,ey+y*cp+z*sp,eZ+z*cp-y*sp),A=p.act&&p.act.name==='slash'?p.act:null;if(A){const u=A.t,b=cl((u-.12)/.12,0,1),f=cl((u-.24)/.14,0,1),d=cl((u-.42)/.25,0,1);reach(p,-1,at(lerp(lerp(-.2,-.3,b),-.08,f),lerp(lerp(-.2,.06,b),-.04,f)-d*.4,lerp(lerp(.38,.14,b),.62,f)-d*.2),1,-.8,-.4,-.3)}else reach(p,-1,at(-.2,-.2+Math.sin(G.time*2.2)*.006,.38),p.fpv,-.8,-.5,-.2)}
  if(p.fpv>.01&&!(p.wrap>.1)){const A=p.act,K=A&&STRIKE[A.name],kick=K&&K.b>13,run=cl(p.run||0,0,1)*(p.sp>4?1:0),bat=!!MEL[p.gun],gd=p.gun==='Grenade'?0:Math.max(p.guardW,bat?.9:0),w=p.fpv*Math.max(gd,run*.9),cp=Math.cos(p.fpP),sp=Math.sin(p.fpP),e=kE.setFromMatrixPosition(p.rig.Head.matrixWorld),ex=e.x-p.x,ez=e.z-p.z,sh=Math.sin(p.h),ch=Math.cos(p.h),eX=ex*ch-ez*sh,eZ=ex*sh+ez*ch+.1,ey=e.y-p.y+.1,at=(x,y,z)=>kT.set(eX+x,ey+y*cp+z*sp,eZ+z*cp-y*sp);
    if(w>.01&&!(A&&A.name==='slash')&&!p.air&&!(p.gun&&!bat)){const t=p.ph*Math.PI*2,b=Math.sin(G.time*2.2)*.008,rs=Math.sin(t)*run,r=K&&!kick&&K.b===13?1-cl(1-Math.abs(A.t-K.pk)/.3,0,1):1,l=K&&!kick&&K.b===9?1-cl(1-Math.abs(A.t-K.pk)/.3,0,1):1;
      const q=run*(1-gd);if(bat){const sh=MEL[p.gun].len<.3;reach(p,-1,at(sh?-.17:-.2,(sh?-.17:-.205)+b,sh?.4:.43),w,-.8,-.5,-.2)}else{reach(p,-1,at(lerp(-.17,-.25,q),lerp(-.175,-.2,q)+b+rs*.06*q,lerp(.4,.36,q)+rs*.12*q),w*r,-.7,-.7,-.1);reach(p,1,at(lerp(.18,.25,q),lerp(-.145,-.2,q)-b-rs*.06*q,lerp(.46,.36,q)-rs*.12*q),w*l,.7,-.7,-.1)}}}}

// ---------------------------------------------------------------- points of view
// Wheel in and out, all the way in is first person. V jumps between the three usual ones
const ZOOM=[2.55,4.4],ZMIN=1.55,ZMAX=6.5,VIEWN=()=>G.view===2?'First person':G.zoom>3.5?'Far':G.zoom<2.1?'Close':'Normal';
function saveView(){try{localStorage.setItem('bountybay-view',G.view);localStorage.setItem('bountybay-zoom',G.zoom.toFixed(2))}catch(e){}viewLabel()}
function viewLabel(){const e=$('viewB');if(e)e.textContent='Camera: '+VIEWN()}
function viewCycle(){if(G.view===2){G.view=0;G.zoom=ZOOM[0]}else if(G.zoom>3.5)G.view=2;else G.zoom=ZOOM[1];if(G.mode==='play')toast(VIEWN()+(G.view===2?'':' camera'));saveView()}
function zoomBy(d){const t=performance.now();if(G.view===2){if(d>0&&t-(zoomBy.t||0)>260){G.view=0;G.zoom=ZMIN;zoomBy.t=t;saveView()}else if(d<0)zoomBy.t=t;return}
  if(d<0&&G.zoom<=ZMIN+.01){if(t-(zoomBy.t||0)>200){G.view=2;zoomBy.t=t;saveView()}return}const z=cl(G.zoom*Math.exp(cl(d,-120,120)*.0021),ZMIN,ZMAX);if(z!==G.zoom){G.zoom=z;if(z>ZMIN)zoomBy.t=t-150;else zoomBy.t=t;saveView()}}

// ---------------------------------------------------------------- the readouts under the map
function kitHud(){const s=$('stam'),b=$('bar2'),r=rollIn();s.style.width=Kit.st+'%';b.className=Kit.no>G.time?'no':Kit.tired?'tired':G.buzz>G.time?'buzz':'';const R1=$('rollP');R1.style.setProperty('--k',r);R1.classList.toggle('on',r>=1&&!Kit.tired);R1.hidden=!!G.car;
  const n=G.meds||0;set('medN',String(n));$('medP').classList.toggle('on',n>0);$('medP').classList.toggle('need',n>0&&(player.bleed>0||player.hp<45)&&player.hp>0&&!(Kit.wrap>0));if(touch){$('tRoll').textContent=G.car?'Boost':'Roll';$('tRoll').style.opacity=G.car?G.nos<.1?.45:1:r<1||Kit.tired?.45:1;$('tMed').hidden=!n;$('tKick').hidden=!!G.car;$('tMed').style.cssText=G.car?'right:262px;bottom:74px':'';$('tMed').textContent=`Heal ${n}`}}
// ---------------------------------------------------------------- over the bonnet
// run at the nose or the boot of a parked car and jump: you go across it instead of round it
function hoodSlide(p,h){const sx=Math.sin(h),sz=Math.cos(h);for(const c of cars){if(c===G.car||c.speed>1.5||c.D.bus||c.D.two||c.sink>0||Math.abs(c.x-p.x)>5||Math.abs(c.z-p.z)>5)continue;const S0=Math.sin(c.h),C0=Math.cos(c.h),rx=p.x-c.x,rz=p.z-c.z,f=rx*S0+rz*C0,l=rx*C0-rz*S0,vf=sx*S0+sz*C0,vl=sx*C0-sz*S0,cab=c.D.cab;if(l*vl>0||Math.abs(vl)<.72||Math.abs(l)>c.W+1.7||Math.abs(l)<c.W)continue;
    // where along the car you'd cross it. Not through the cabin
    const f1=f+vf/Math.abs(vl)*Math.abs(l),nose=f1>cab[1]+.05&&f1<c.L+.1,boot=f1<cab[0]-.02&&f1>-c.L-.1;if(!nose&&!boot)continue;const top=c.y+c.hood;if(top-p.y>1.45||top-p.y<.45)continue;const sg=Math.sign(vl),lo=sg*(c.W+.62),fo=cl(f1+vf*.5,-c.L,c.L),x1=c.x+S0*fo+C0*lo,z1=c.z+C0*fo-S0*lo;if(shut(x1,z1)||cars.some(q=>q!==c&&dist(q,{x:x1,z:z1})<2.2&&Math.abs(q.x-x1)<2))continue;
    G.slide={c,t:0,d:.66,x0:p.x,z0:p.z,x1,z1,y0:p.y,top,h:Math.atan2(x1-p.x,z1-p.z)};p.act=null;p.slide=1;G.sneak=false;Snd.play('cloth',1);Snd.play('bodymetal',.45);tire(7);feat('slide');return true}return false}
function stepSlide(p,dt){const s=G.slide;s.t+=dt/s.d;const u=Math.min(1,s.t),up=u*u*(3-2*u)*.35+u*.65,k=cl(u/.28,0,1)*cl((1-u)/.24,0,1),e=k*k*(3-2*k);p.x=lerp(s.x0,s.x1,up);p.z=lerp(s.z0,s.z1,up);const g=groundY(p.x,p.z);p.y=g+Math.max(0,s.top-g-.62)*e;p.turn(s.h,18,dt);p.slide=u<.8?1:0;p.sp=5;p.wx=Math.sin(s.h)*4.6;p.wz=Math.cos(s.h)*4.6;s.c.vy2=0;if(u>=1||p.rag){G.slide=null;p.slide=0;p.y=g;p.landT=0;p.landW=.45;p.air=p.jumpd=false;p.vy=0;p.run=Math.max(p.run,.5);if(s.c.stolen===undefined&&s.c.parked&&Math.random()<.15)s.c.alarm=7;return false}p.animate(dt);return true}
