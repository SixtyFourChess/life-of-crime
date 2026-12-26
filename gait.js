// Moving one way while pointing a gun another. The hips turn towards where the feet are going, the chest stays on the target.
const gQ=new T3.Quaternion(),gR=new T3.Quaternion(),gW=new T3.Quaternion(),gI=new T3.Quaternion(),gE=new T3.Euler(),yq=(q,y)=>q.set(0,Math.sin(y/2),0,Math.cos(y/2));
// which way the legs run, compared to the way the body faces. More than about 100 degrees round and it's walking backwards instead
function hipTurn(p,on,s,dt,sq){
  let t=0,go=on&&s>.25;if(sq)on=true;if(go){const m=Math.hypot(p.lx||0,p.lz||0);if(m>.2){const a=angd(p.h,Math.atan2(p.lx,p.lz)),b=Math.abs(a);p.bk=b>(p.bk?1.5:1.85);t=p.bk?a-Math.sign(a)*Math.PI:a}else p.bk=p.sp<0}else p.bk=false;
  // standing with a gun up: shooting side back, and the feet don't follow the chest until they have to
  const st=sq?-.72:on&&!go&&p.aim>.4?(LONG[p.gun]?-.5:-.22):0;if(p.legH===undefined||!on&&Math.abs(angd(p.h,p.legH))<.02&&!t)p.legH=p.h;
  const d=angd(p.legH,p.h+t+st),far=Math.abs(d);let k=go?13:on?far>.55||p.stepT>0?9:.0:16;if(on&&!go){if(far>.55)p.stepT=.32;if(p.stepT>0)p.stepT-=dt}else p.stepT=0;
  p.legH+=d*(1-Math.exp(-k*dt));let r=angd(p.h,p.legH);if(Math.abs(r)>1.8){r=Math.sign(r)*1.8;p.legH=p.h+r}
  p.phS=damp(p.phS===undefined?1:p.phS,p.bk?-1:1,14,dt);return p.legR=r}
// put the turn on the bones: a bit over half in the hips, the rest in the thighs, and all of it taken back out by the spine
function hipBones(p){const r=p.legR;if(!r||Math.abs(r)<.004)return;const B=p.rig.b,h=cl(r*.56,-.86,.86),l=r-h;B[0].quaternion.premultiply(yq(gQ,h));yq(gQ,l);B[14].quaternion.premultiply(gQ);B[17].quaternion.premultiply(gQ);for(const[i,f]of[[1,.3],[2,.35],[3,.35]])B[i].quaternion.premultiply(yq(gQ,-h*f))}
// gun up: whatever the hips are doing, the chest points where the gun points
function steady(p,w){const B=p.rig.b,L=LONG[p.gun],pit=-p.aimP,R0=p.rc||RC0,t=p.idleT,mv=p.loco,br=Math.sin(t*1.7)*.008,sx=Math.sin(p.ph*12.566)*.012*mv,sy=Math.sin(p.ph*6.283)*.02*mv,yw=(L?-.46:-.1)-R0[0]*.55;
  gW.setFromEuler(gE.set(pit*.62+.05+br+sx-R0[0]*.42,yw+sy,L?-.05:0,'XYZ'));gR.copy(B[0].quaternion).invert().multiply(gW);
  for(const[i,f]of[[1,.28],[2,.34],[3,.38]])B[i].quaternion.slerp(gQ.copy(gI).slerp(gR,f),w);
  // the head stays level and looks down the sights, cheek on the stock with a long gun
  gR.copy(gW).invert().multiply(gQ.setFromEuler(gE.set(pit*.9+(L?.1:.02),0,L?-.17:-.03,'XYZ')));B[4].quaternion.slerp(gQ.copy(gI).slerp(gR,.4),w);B[5].quaternion.slerp(gQ.copy(gI).slerp(gR,.6),w)}
// kick: a spring in the shoulder instead of a flick of the wrist. [push back, speed, climb, speed]
const RC0=[0,0,0,0],KICK={Shotgun_1:[4.6,6.5],Sniper:[5.2,6],Launcher:[4.4,4],Revolver:[2.6,6],SMG:[1.15,1.5],Rifle:[1.5,1.7]};
function kickBack(p,dt){const k=p.kickT||0;let r=p.rc;if(k>(p.kk||0)+.001){r=p.rc=r||[0,0,0,0];const K=KICK[p.gun]||[1.7,3.6];r[1]+=K[0];r[3]+=K[1]*R(.85,1.15);p.kS=R(-1,1)}p.kk=k;if(!r)return;if(p.kickT>0)p.kickT-=dt;
  const n=dt>.02?2:1,h=Math.min(dt,.05)/n;for(let i=0;i<n;i++){r[1]+=(-r[0]*420-r[1]*30)*h;r[0]+=r[1]*h;r[3]+=(-r[2]*230-r[3]*24)*h;r[2]+=r[3]*h}r[0]=cl(r[0],-.08,.32);r[2]=cl(r[2],-.1,.6);if(dt>0&&Math.abs(r[0])+Math.abs(r[2])+Math.abs(r[1])*.02+Math.abs(r[3])*.02<.002)p.rc=null}
// reloading, by the kind of gun. u is how far through it you are. Hands go to real places: the belt, the magazine, the slide
const RL={SMG:1,Rifle:1,Sniper:2,Shotgun_1:3,Revolver:4,Launcher:3},rlA=new T3.Vector3(),rlB=new T3.Vector3(),bump=(u,a,b,c,d)=>cl((u-a)/(b-a),0,1)*cl((d-u)/(d-c),0,1),ez=x=>x*x*(3-2*x);
function reloadArms(p,sc,lo){const u=p.rel,ty=RL[p.gun]||0,L=LONG[p.gun],w=ez(cl(Math.min(u*9,(1-u)*7),0,1)),y0=lo;
  // where the gun is held while it's being fed
  const gx=L?-.16:-.1,gy=(L?1.16:1.24)*sc+y0,gz=L?.2:.3;let sh=0,rk=0;
  if(ty===3){const n=4,q=u*n%1;sh=Math.sin(q*6.283)*.012;rlB.set(gx+.1,gy-.02,gz+.22);rlA.set(.2,.96*sc+y0,.12);const k=ez(cl(q<.5?q*2.4:(1-q)*2.4,0,1));rlB.lerp(rlA,1-k)}
  else{const belt=bump(u,.1,.26,.36,.52),slide=bump(u,.62,.7,.76,.86);rk=slide;rlB.set(gx+(L?.09:.045),gy-(L?.07:.075),gz+(L?.17:.005));rlA.set(.19,.95*sc+y0,.04);rlB.lerp(rlA,ez(belt));if(slide>0){const pull=ez(cl((u-.7)/.08,0,1))*.1;rlA.set(gx+.03,gy+(L?.07:.075),gz+(L?.12:.1)-pull);rlB.lerp(rlA,ez(slide))}sh=bump(u,.5,.54,.55,.6)*.03}
  rlA.set(gx,gy+sh,gz);reach(p,-1,rlA,w,-.8,-.7,-.2);reach(p,1,rlB,w,.75,-.75,-.05);
  // eyes down on it
  p.rig.b[5].quaternion.multiply(gQ.setFromEuler(gE.set(.34*w*(1-rk*.5),.1*w,0)));p.rlW=w;p.rlT=ty===4?-.75:L?.55:.7}
