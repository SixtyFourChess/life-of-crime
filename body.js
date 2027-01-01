// Bodies: plays animation clips, blends them, and hands over to a physics ragdoll when someone gets dropped.
const CLIPS=ANIMS.man;{const s=atob(ANIMS.bin),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);for(const k in CLIPS){const c=CLIPS[k];c.rot=new Int16Array(u.buffer,c.q,c.n*80);c.hip=new Int16Array(u.buffer,c.h,c.n*3)}}
const UPPER=[0,.35,.7,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0],RARM=[0,0,0,.1,.6,.75,0,0,0,0,1,1,1,1,0,0,0,0,0,0];
// adds one frame of a clip into a pose; the pose is normalised afterwards
function sample(P,name,t,w,mask){const c=CLIPS[name],f=cl(t/c.t,0,1)*(c.n-1),a=Math.min(c.n-1,Math.floor(f)),b=Math.min(c.n-1,a+1),u=f-a,R1=c.rot,H=c.hip;
  for(let i=0;i<20;i++){const m=mask?w*mask[i]:w;if(m<=0)continue;const p=a*80+i*4,q=b*80+i*4,o=i*4,x=(R1[p]*(1-u)+R1[q]*u)/32767,y=(R1[p+1]*(1-u)+R1[q+1]*u)/32767,z=(R1[p+2]*(1-u)+R1[q+2]*u)/32767,v=(R1[p+3]*(1-u)+R1[q+3]*u)/32767,s=P[o]*x+P[o+1]*y+P[o+2]*z+P[o+3]*v<0?-m:m;P[o]+=x*s;P[o+1]+=y*s;P[o+2]+=z*s;P[o+3]+=v*s}
  if(!mask)for(let k=0;k<3;k++)P[80+k]+=(H[a*3+k]*(1-u)+H[b*3+k]*u)/8000*w}
function norm(P){for(let i=0;i<80;i+=4){const l=Math.hypot(P[i],P[i+1],P[i+2],P[i+3])||1;P[i]/=l;P[i+1]/=l;P[i+2]/=l;P[i+3]/=l}}
// lays a clip over the current pose with a strength of 0 to 1
function overlay(P,name,t,w,mask){if(w<=.001)return;for(let i=0;i<20;i++){const k=1-w*(mask?mask[i]:1);for(let j=0;j<4;j++)P[i*4+j]*=k}if(!mask)for(let k=80;k<83;k++)P[k]*=1-w;sample(P,name,t,w,mask);norm(P)}

// ---------------------------------------------------------------- ragdoll: 20 weighted points, sticks between them, and joint limits
// 0 pelvis 1 neck 2 head | 3-5 left arm 6-8 right arm | 9-11 left leg 12-14 right leg | 15,16 toes | 17,18 fingertips
const NP=20,RB=[0,4,5,7,8,9,11,12,13,14,15,16,17,18,19,16,19,9,13,2],RR=[.138,.1,.118,.1,.058,.055,.1,.058,.055,.125,.078,.075,.125,.078,.075,.045,.045,.05,.05,.13];
const OFF={2:[0,.115,.03],15:[0,-.06,.16],16:[0,-.06,.16],17:[.15,-.01,.02],18:[-.15,-.01,.02]};
const IM=[6,5,3.2,3,1.3,.8,3,1.3,.8,4.2,2.3,1.2,4.2,2.3,1.2,.45,.45,.35,.35,6].map(m=>1/m);
// the hips are one solid lump and the ribcage another, with a waist (19) between them that bends
const STICKS=[[0,19,1],[19,1,1],[0,9,1],[0,12,1],[9,12,1],[19,9,.9],[19,12,.9],[1,3,1],[1,6,1],[3,6,1],[19,3,.9],[19,6,.9],[1,2,1],[3,4,1],[4,5,1],[6,7,1],[7,8,1],[9,10,1],[10,11,1],[12,13,1],[13,14,1],[11,15,1],[14,16,1],[5,17,1],[8,18,1]];
// closest and furthest two points may get: keeps limbs out of the body and joints from folding flat
const RANGE=[[10,13,.15,9],[11,14,.12,9],[15,16,.09,9],[5,0,.19,9],[8,0,.19,9],[4,0,.24,9],[7,0,.24,9],[5,8,.1,9],[5,1,.2,9],[8,1,.2,9],[9,11,.34,9],[12,14,.34,9],[3,5,.22,9],[6,8,.22,9],[10,1,.36,9],[13,1,.36,9],[5,2,.19,9],[8,2,.19,9],[10,15,.4,.6],[13,16,.4,.6],[4,17,.3,9],[7,18,.3,9],[17,0,.17,9],[18,0,.17,9]];
const LINK=[[1,3],[3,4],[4,5],[5,17],[1,6],[6,7],[7,8],[8,18],[0,9],[9,10],[10,11],[11,15],[0,12],[12,13],[13,14],[14,16],[1,2],[0,19],[19,1]],WAIST=[[3,9,.56,1.17],[6,12,.56,1.17],[3,12,.68,1.16],[6,9,.68,1.16],[0,1,.7,1.02]];
// how thick each part is, so one can't pass through another: thighs, shins, feet, then forearms and hands, then the trunk
const BONE=[[9,10,.078],[10,11,.06],[11,15,.045],[12,13,.078],[13,14,.06],[14,16,.045],[4,5,.042],[5,17,.034],[7,8,.042],[8,18,.034],[0,19,.125],[19,1,.12]],
  LEGS=[[0,3],[0,4],[0,5],[1,3],[1,4],[1,5],[2,3],[2,4],[2,5]],ARMS=[6,7,8,9].flatMap(a=>[0,1,3,4,10,11].map(b=>[a,b])).concat([[6,8],[6,9],[7,8],[7,9]]);
const v1=new T3.Vector3(),v2=new T3.Vector3(),v3=new T3.Vector3(),v4=new T3.Vector3(),v5=new T3.Vector3(),m4=new T3.Matrix4(),q1=new T3.Quaternion(),q2=new T3.Quaternion(),q3=new T3.Quaternion(),qa=new T3.Quaternion(),qb=new T3.Quaternion(),ea=new T3.Euler();
const PX=new T3.Vector3(),PY=new T3.Vector3(),PZ=new T3.Vector3(),CX=new T3.Vector3(),CY=new T3.Vector3(),CZ=new T3.Vector3();
function axes(l,r,lo,hi,X,Y,Z){Y.subVectors(hi,lo).normalize();X.subVectors(l,r);X.addScaledVector(Y,-X.dot(Y)).normalize();Z.crossVectors(X,Y)}
const HZ=120,DT=1/HZ;
class Ragdoll{
  // style: tone = how long the muscles hold on, support = how long the legs still carry weight, brace = throw the hands out
  constructor(p,vx,vy,vz,style={}){const g=p.rig,b=g.rest;this.p=p;this.near=null;p.root.updateMatrixWorld(true);this.x=[];this.o=[];this.still=0;this.age=0;this.acc=0;this.dust=6;
    const rp=i=>{const r=b[RB[i]],o=OFF[i];return o?[r[0]+o[0],r[1]+o[1],r[2]+o[2]]:r};
    for(let i=0;i<NP;i++){const o=OFF[i]||[0,0,0],w=g.b[RB[i]].localToWorld(new T3.Vector3(...o));this.x.push(w);this.o.push(w.clone().sub(v1.set(vx,vy,vz).multiplyScalar(DT)))}
    const far=(a,c)=>Math.hypot(...rp(a).map((v,k)=>v-rp(c)[k]));this.L=STICKS.map(([a,c])=>far(a,c));this.rg=[...RANGE,...WAIST.map(([a,c,lo,hi])=>[a,c,lo*far(a,c),hi*far(a,c)])];this.pv=this.x.map(q=>q.clone());this.vw=this.x.map(q=>q.clone());
    this.tone=this.tone0=style.tone??.5;this.sup=this.sup0=style.support??.35;this.brace=!!style.brace;this.twitch=style.twitch??0;
    // nobody lands dead straight: once the muscles let go each limb settles a bit bent, differently every time
    this.sag=[[9,11,R(.8,.97)],[12,14,R(.8,.97)],[3,5,R(.66,.94)],[6,8,R(.66,.94)]].map(([a,c,k])=>[a,c,k*(a>8?far(a,a+1)+far(a+1,c):far(a,a+1)+far(a+1,c))]);this.gap=R(.2,.5);
    // remember the pose the body was in, relative to the hips and the chest
    axes(this.x[9],this.x[12],this.x[0],this.x[19],PX,PY,PZ);axes(this.x[3],this.x[6],this.x[19],this.x[1],CX,CY,CZ);
    this.keep=this.x.map((q,i)=>{if(i<2||i===9||i===12||i===3||i===6||i===19)return null;const leg=[10,11,13,14,15,16].includes(i),o=leg?this.x[0]:this.x[1],A=leg?[PX,PY,PZ]:[CX,CY,CZ];v1.subVectors(q,o);return{leg,v:[v1.dot(A[0]),v1.dot(A[1]),v1.dot(A[2])]}});
    // awake, you throw your hands out: ahead of you, or down behind you if you're going over backwards
    const vf=vx*Math.sin(p.h)+vz*Math.cos(p.h),awake=p.state!=='dead'&&p.hp>0&&!(p.ko>G.time);if(this.brace||awake&&Math.hypot(vx,vz)>.5)for(const[i,x,y,z]of vf<-.4&&!this.brace?[[4,.27,-.24,-.13],[5,.27,-.46,-.22],[17,.27,-.52,-.3],[7,-.27,-.24,-.13],[8,-.27,-.46,-.22],[18,-.27,-.52,-.3]]:[[4,.3,-.2,.12],[5,.2,-.12,.36],[17,.16,-.02,.48],[7,-.3,-.2,.12],[8,-.2,-.12,.36],[18,-.16,-.02,.48]])this.keep[i].v=[x,y,z];
    // going backwards the knees give first, so you sit down into it instead of toppling like a plank
    if(awake&&vf<-.4&&!this.brace)for(const[i,x,y,z]of[[10,.1,-.24,.34],[11,.11,-.6,.16],[13,-.1,-.24,.34],[14,-.11,-.6,.16],[15,.11,-.64,.3],[16,-.11,-.64,.3]])if(this.keep[i])this.keep[i].v=[x,y,z];
    if(awake&&style.tone===undefined)this.tone=this.tone0=.8;if(awake&&style.support===undefined)this.sup=this.sup0=.45}
  // coming round: pull the arms and legs in and roll flat, into the position the getting-up move starts from
  gather(clip,face){if(this.gath)return;const c=CLIPS[clip];if(!c)return;const F=new Float32Array(83);sample(F,clip,0,1);norm(F);const b=this.p.rig.rest,W=[],T=[],q=new T3.Quaternion();for(let i=0;i<20;i++){q.set(F[i*4],F[i*4+1],F[i*4+2],F[i*4+3]);if(!i){W.push(new T3.Quaternion());T.push(new T3.Vector3(...b[0]));continue}const a=PARENT[i];W.push(W[a].clone().multiply(q));T.push(new T3.Vector3(b[i][0]-b[a][0],b[i][1]-b[a][1],b[i][2]-b[a][2]).applyQuaternion(W[a]).add(T[a]))}
    const X=Array.from({length:NP},(_,i)=>new T3.Vector3(...(OFF[i]||[0,0,0])).applyQuaternion(W[RB[i]]).add(T[RB[i]])),A=[1,2,3].map(()=>new T3.Vector3()),C=[1,2,3].map(()=>new T3.Vector3());axes(X[9],X[12],X[0],X[19],...A);axes(X[3],X[6],X[19],X[1],...C);
    this.aimK=X.map((x,i)=>{if(i<2||i===9||i===12||i===3||i===6||i===19)return null;const leg=[10,11,13,14,15,16].includes(i),o=leg?X[0]:X[1],B=leg?A:C,d=x.clone().sub(o);return{leg,v:B.map(e=>d.dot(e))}});
    // the recorded moves start half way up. Flat on the ground, people draw a foot in and get their hands under them first
    const s=Math.random()<.5?1:-1,Q=clip==='upBack'?[[4,.31,-.2,-.07],[5,.36,-.4,-.05],[17,.37,-.48,-.08],[7,-.31,-.2,-.07],[8,-.36,-.4,-.05],[18,-.37,-.48,-.08],...[[1,.28,-.33,-.02,-.62,-.05,-.76],[-1,.17,-.39,-.03,-.72,0,-.85]].flatMap(([e,kz,ky,az,ay,tz,ty])=>{const q=e*s,i=q>0?10:13;return[[i,q*.13,ky,kz],[i+1,q*.13,ay,az],[q>0?15:16,q*.14,ty,tz]]})]:clip==='upFront'?[[4,.36,-.17,-.05],[5,.31,.0,.07],[17,.29,.09,.09],[7,-.36,-.17,-.05],[8,-.31,.0,.07],[18,-.29,.09,.09]]:[];
    for(const[i,x,y,z]of Q)if(this.aimK[i])this.aimK[i].v=[x,y,z];this.gath=.001;this.fc=face;this.tone=0;this.wake()}
  // set every point's speed from a function of its place in the body: how trips, car hits and dives get their spin
  vel(f){for(let i=0;i<NP;i++){const x=this.x[i],[a,b,c]=f(i,x);this.o[i].set(x.x-a*DT,x.y-b*DT,x.z-c*DT)}this.wake();return this}
  get speed(){const x=this.x[0],o=this.o[0];return Math.hypot(x.x-o.x,x.y-o.y,x.z-o.z)*HZ}
  kick(i,x,y,z){const o=this.o[i];o.x-=x*DT;o.y-=y*DT;o.z-=z*DT;this.wake()}
  kickAll(x,y,z,s=1){for(let i=0;i<NP;i++)this.kick(i,x*R(.85,1.15)*s,y*s,z*R(.85,1.15)*s)}
  // turn over about the length of the body: w radians a second, mix how hard
  turn(w,mix,up=0){const X=this.x,O=this.o,a=v1.subVectors(X[1],X[0]).normalize();for(let i=0;i<NP;i++){const x=X[i],o=O[i],rx=x.x-X[0].x,ry=x.y-X[0].y,rz=x.z-X[0].z,vx=(a.y*rz-a.z*ry)*w,vy=(a.z*rx-a.x*rz)*w+up,vz=(a.x*ry-a.y*rx)*w;o.x+=((x.x-vx*DT)-o.x)*mix;o.y+=((x.y-vy*DT)-o.y)*mix*(vy>0?1:.4);o.z+=((x.z-vz*DT)-o.z)*mix}this.wake()}
  wake(){this.still=0;this.asleep=this.set=false}
  nearest(pt){let b=0,d=9;for(let i=0;i<15;i++){const e=this.x[i].distanceTo(pt);if(e<d){d=e;b=i}}return b}
  step(dt){if(this.asleep)return;this.age+=dt;
    // somebody else lying right here? Then you land on them, not in them
    this.near=null;const h=this.x[0];for(const q of people){const T=q.rag;if(!T||T===this||q.removed||!T.x)continue;const e=T.x[0];if(Math.abs(e.x-h.x)<1.9&&Math.abs(e.z-h.z)<1.9&&Math.abs(e.y-h.y)<1.5)(this.near=this.near||[]).push(T);if(this.near&&this.near.length>2)break}if(player.rag&&player.rag!==this){const e=player.rag.x[0];if(Math.hypot(e.x-h.x,e.z-h.z)<1.9)(this.near=this.near||[]).push(player.rag)}
    this.acc=Math.min(this.acc+dt,.07);while(this.acc>=DT){this.acc-=DT;for(let i=0;i<NP;i++)this.pv[i].copy(this.x[i]);this.sub()}}
  shove(i,dx,dy,dz){const x=this.x[i],o=this.o[i];x.x+=dx;x.y+=dy;x.z+=dz;o.x+=dx*.8;o.y+=dy*.8;o.z+=dz*.8;this.asleep=this.set=false;this.still=Math.min(this.still,.3)}
  sub(){const X=this.x,O=this.o,ls=this.p.lost;let mv=0;
    this.tone=Math.max(0,this.tone-DT);this.sup=Math.max(0,this.sup-DT);const grounded=X[11].y-groundY(X[11].x,X[11].z)<.16||X[14].y-groundY(X[14].x,X[14].z)<.16,hold=grounded&&this.sup0?this.sup/this.sup0*.72:0;
    for(let i=0;i<NP;i++){const x=X[i],o=O[i],d=i>14||i===5||i===8?.9925:.9965,vx=(x.x-o.x)*d,vy=(x.y-o.y)*.998,vz=(x.z-o.z)*d;mv=Math.max(mv,Math.abs(vx)+Math.abs(vy)+Math.abs(vz));o.copy(x);const lim=.22;x.x+=cl(vx,-lim,lim);x.y+=cl(vy,-lim,lim)-(ls&&ls[i]?0:.00088)*(i<4||i===6||i===9||i===12||i===19?1-hold:1);x.z+=cl(vz,-lim,lim)}
    const push=(a,b,dx,dy,dz)=>{const wa=ls&&ls[a]?400:IM[a],wb=ls&&ls[b]?400:IM[b],s=wa+wb,p=X[a],q=X[b],k=wa/s,m=wb/s;p.x+=dx*k;p.y+=dy*k;p.z+=dz*k;q.x-=dx*m;q.y-=dy*m;q.z-=dz*m};
    const sep=(a,b,L,k)=>{const p=X[a],q=X[b],dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,d=Math.hypot(dx,dy,dz)||1e-4,f=(d-L)/d*k;push(a,b,dx*f,dy*f,dz*f)};
    // joints aren't frictionless: a limb drags the next one along instead of whipping about
    const alive=this.p.state!=='dead',jd=alive?.05:.034;for(const[a,c]of LINK){if(ls&&(ls[a]||ls[c]))continue;const p=X[a],q=X[c],po=O[a],qo=O[c],wa=IM[a]/(IM[a]+IM[c]);for(const k of['x','y','z']){const r=((q[k]-qo[k])-(p[k]-po[k]))*jd;po[k]-=r*wa;qo[k]+=r*(1-wa)}}
    axes(X[9],X[12],X[0],X[19],PX,PY,PZ);axes(X[3],X[6],X[19],X[1],CX,CY,CZ);
    // muscles: pull limbs toward the pose they had, weaker and weaker
    if(this.tone>0){const t=this.tone/this.tone0,k=t*t*.05;for(let i=0;i<NP;i++){const e=this.keep[i];if(!e)continue;const A=e.leg?[PX,PY,PZ]:[CX,CY,CZ],o=e.leg?X[0]:X[1],x=X[i],s=e.leg?k*.45:k;v1.copy(o).addScaledVector(A[0],e.v[0]).addScaledVector(A[1],e.v[1]).addScaledVector(A[2],e.v[2]).sub(x).multiplyScalar(s);x.add(v1);
        // whatever a muscle pulls on pulls back, so nobody is lifted by their own legs
        const r=Math.min(.6,IM[e.leg?0:1]/IM[i]);if(e.leg){for(const j of[0,9,12])X[j].addScaledVector(v1,-r*.7)}else for(const j of[1,3,6])X[j].addScaledVector(v1,-r*.7)}}
    if(this.gath){this.gath+=DT;const t=Math.min(1,this.gath/.45),e=t*t*(3-2*t),k=e*.03;for(let i=0;i<NP;i++){const g=this.aimK[i];if(!g||this.p.lost&&this.p.lost[i])continue;const A=g.leg?[PX,PY,PZ]:[CX,CY,CZ];v1.copy(g.leg?X[0]:X[1]).addScaledVector(A[0],g.v[0]).addScaledVector(A[1],g.v[1]).addScaledVector(A[2],g.v[2]).sub(X[i]).multiplyScalar(k);X[i].add(v1);O[i].addScaledVector(v1,.55)}
      v4.subVectors(X[1],X[0]).normalize();v3.copy(CZ).add(PZ).normalize();v5.set(0,this.fc,0);let w=v2.crossVectors(v3,v5).dot(v4);if(v3.y*this.fc<0)w=Math.sign(w||1);this.turn(cl(w*4,-2.8,2.8),.045*e)}
    if(this.pins){for(const[i,t,k,own]of this.pins){const q=X[i],o=O[i];for(const c of['x','y','z']){const v=(t[c]-q[c])*k;q[c]+=v;o[c]+=v*(own?.92:.6);if(own){const m=v*.5*IM[0]/IM[i];for(const j of[0,1]){X[j][c]-=m;O[j][c]-=m*.92}}}}this.still=0}
    if(X[0].y<WATER+.6&&groundY(X[0].x,X[0].z)<WATER)for(let i=0;i<NP;i++){const x=X[i],o=O[i];if(x.y<WATER-.02){x.y+=Math.min(.0016,(WATER-x.y)*.02);const k=.045;o.x+=(x.x-o.x)*k;o.y+=(x.y-o.y)*k*1.6;o.z+=(x.z-o.z)*k}}
    {const k=cl((this.age-.3)/.7,0,1)*.012;if(k>0&&this.still<.5){for(const[a,c,m]of this.sag){const p=X[a],q=X[c];if(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)>m)sep(a,c,m,k)}const p=X[11],q=X[14];if(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<this.gap)sep(11,14,this.gap,k)}}
    for(let n=0;n<5;n++){
      for(let s=0;s<STICKS.length;s++)sep(STICKS[s][0],STICKS[s][1],this.L[s],STICKS[s][2]);
      for(const[a,b,lo,hi]of this.rg){const p=X[a],q=X[b],d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z);if(d<lo)sep(a,b,lo,.7);else if(d>hi)sep(a,b,hi,.7)}
      // knees only bend forward, elbows only backward
      for(const[a,b,c,s,F]of[[9,10,11,1,PZ],[12,13,14,1,PZ],[3,4,5,-1,CZ],[6,7,8,-1,CZ]]){const k=X[b],h=X[a],f=X[c],e=((k.x-(h.x+f.x)/2)*F.x+(k.y-(h.y+f.y)/2)*F.y+(k.z-(h.z+f.z)/2)*F.z)*s;if(e<.012){const m=(.012-e)*.5*s;k.x+=F.x*m;k.y+=F.y*m;k.z+=F.z*m;h.x-=F.x*m*.25;h.y-=F.y*m*.25;h.z-=F.z*m*.25;f.x-=F.x*m*.6;f.y-=F.y*m*.6;f.z-=F.z*m*.6}}
      // hips and shoulders: how far a limb can swing back, out or across
      for(const[a,b,sd,x,z,back,out,cross]of[[9,10,1,PX,PZ,-.38,.54,-.3],[12,13,-1,PX,PZ,-.38,.54,-.3],[3,4,1,CX,CZ,-.62,9,-.45],[6,7,-1,CX,CZ,-.62,9,-.45]]){v1.subVectors(X[b],X[a]);const l=v1.length()||1,dz=v1.dot(z)/l,dx=v1.dot(x)/l*sd;let m=0;if(dz<back){m=(back-dz)*l*.45;push(b,a,z.x*m,z.y*m,z.z*m)}if(dx>out){m=(out-dx)*l*.45*sd;push(b,a,x.x*m,x.y*m,x.z*m)}else if(dx<cross){m=(cross-dx)*l*.45*sd;push(b,a,x.x*m,x.y*m,x.z*m)}}
      // the spine only turns so far: past that the shoulders bring the hips round with them
      this.spine();
      // the waist: folds right over forwards, not far backwards, a bit to each side
      {v1.subVectors(X[1],X[19]);const l=v1.length()||1,z=v1.dot(PZ)/l,x=v1.dot(PX)/l,y=v1.dot(PY)/l;let m;if(z<-.3){m=(-.3-z)*l*.4;push(1,19,PZ.x*m,PZ.y*m,PZ.z*m)}if(Math.abs(x)>.38){m=(Math.sign(x)*.38-x)*l*.4;push(1,19,PX.x*m,PX.y*m,PX.z*m)}if(y<.26){m=(.26-y)*l*.4;push(1,19,PY.x*m,PY.y*m,PY.z*m)}
        // a bit of spring in the spine: it wants to be nearly straight, more so if they're conscious
        m=(alive?.02:.006)*l;v2.copy(PY).addScaledVector(PZ,.12).normalize().multiplyScalar(l).sub(v1).multiplyScalar(m/l);push(1,19,v2.x,v2.y,v2.z)}
      // neck
      {v1.subVectors(X[2],X[1]);const l=v1.length()||1,c=v1.dot(CY)/l;if(c<.7){v2.copy(CY).multiplyScalar(l*.8).addScaledVector(v1,.6/Math.max(.3,1)).normalize().multiplyScalar(l).sub(v1).multiplyScalar(.35);push(2,1,v2.x,v2.y,v2.z)}}
      // legs against legs every time, arms against everything once per step
      for(const[a,b]of LEGS)this.part(BONE[a],BONE[b],1);if(n===3)for(const[a,b]of ARMS)this.part(BONE[a],BONE[b],.8);
      if(n===3&&this.near)for(const T of this.near)for(const A of BONE)for(const B of BONE)this.part(A,B,.35,T);
      for(let i=0;i<NP;i++)this.land(i,n===4)}
    if(mv<.0024)this.still+=DT;else this.still=0;
    if(this.p.state==='dead'){if(this.twitch>0&&this.still>.25&&Math.random()<DT*2.2){this.twitch--;const i=any([5,8,11,14,2,4,7]);this.kick(i,R(-.7,.7),R(.5,1.3),R(-.7,.7));this.still=.05}else if(this.still>.7&&this.age>1.6)this.asleep=true}
    else if(!this.gath&&this.still>.2&&Math.random()<DT*1.6)this.kick(any([10,13,2,4,7]),R(-.25,.25),R(.12,.4),R(-.25,.25))} // still alive: squirm
  // two limbs that are closer than they are thick get pushed apart where they touch
  part(A,B,k,T=this){const X=this.x,O=this.o,ls=this.p.lost,lt=T.p.lost,a=A[0],b=A[1],c=B[0],d=B[1],R0=A[2]+B[2];if(ls&&(ls[a]||ls[b])||lt&&(lt[c]||lt[d]))return;const p=X[a],q=X[b],r=T.x[c],s=T.x[d];
    const ux=q.x-p.x,uy=q.y-p.y,uz=q.z-p.z,vx=s.x-r.x,vy=s.y-r.y,vz=s.z-r.z,wx=p.x-r.x,wy=p.y-r.y,wz=p.z-r.z,uu=ux*ux+uy*uy+uz*uz+1e-9,vv=vx*vx+vy*vy+vz*vz+1e-9;
    {const mx=wx+(ux-vx)*.5,my=wy+(uy-vy)*.5,mz=wz+(uz-vz)*.5,m=R0+(Math.sqrt(uu)+Math.sqrt(vv))*.5;if(mx*mx+my*my+mz*mz>m*m)return}
    const uv=ux*vx+uy*vy+uz*vz,uw=ux*wx+uy*wy+uz*wz,vw=vx*wx+vy*wy+vz*wz,D=uu*vv-uv*uv;let t=D>1e-7?cl((uv*vw-vv*uw)/D,0,1):.5,e=(uv*t+vw)/vv;if(e<0){e=0;t=cl(-uw/uu,0,1)}else if(e>1){e=1;t=cl((uv-uw)/uu,0,1)}
    let nx=wx+ux*t-vx*e,ny=wy+uy*t-vy*e,nz=wz+uz*t-vz*e,l=Math.hypot(nx,ny,nz);if(l>=R0)return;if(l<.004){nx=uy*vz-uz*vy;ny=uz*vx-ux*vz;nz=ux*vy-uy*vx;l=Math.hypot(nx,ny,nz);if(l<1e-5){nx=0;ny=l=1;nz=0}if(ny<0){nx=-nx;ny=-ny;nz=-nz}nx/=l;ny/=l;nz/=l;l=0}else{nx/=l;ny/=l;nz/=l}
    const W=[IM[a]*(1-t),IM[b]*t,IM[c]*(1-e),IM[d]*e],S=W[0]*(1-t)+W[1]*t+W[2]*(1-e)+W[3]*e,m=(R0-l)*k/(S||1);if(T!==this&&R0-l>.012&&T.asleep){T.asleep=T.set=false;T.still=.4}let i=0;for(const j of[a,b,c,d]){const g=m*W[i]*(i<2?1:-1),x=(i<2?X:T.x)[j],o=(i<2?O:T.o)[j];i++;x.x+=nx*g;x.y+=ny*g;x.z+=nz*g;o.x+=nx*g*.75;o.y+=ny*g*.75;o.z+=nz*g*.75}}
  // how far the shoulders have turned against the hips, about the line of the back. More than this and something would have to break
  spine(lim=.42){const X=this.x,O=this.o,a=v4.subVectors(X[1],X[0]).normalize(),p=v1.subVectors(X[9],X[12]),c=v2.subVectors(X[3],X[6]);p.addScaledVector(a,-p.dot(a));c.addScaledVector(a,-c.dot(a));const lp=p.length(),lc=c.length();if(lp<.02||lc<.05)return;const t=Math.atan2(v3.crossVectors(p,c).dot(a),p.dot(c)),ex=Math.abs(t)-lim;
    if(ex>0){const w=Math.sign(t)*Math.min(ex,.5)*.5;for(const[i,j,s]of[[9,12,.62],[3,6,-.38]]){const mx=(X[i].x+X[j].x)/2,my=(X[i].y+X[j].y)/2,mz=(X[i].z+X[j].z)/2,q=w*s;for(const k of[i,j]){const x=X[k],o=O[k],rx=x.x-mx,ry=x.y-my,rz=x.z-mz,dx=(a.y*rz-a.z*ry)*q,dy=(a.z*rx-a.x*rz)*q,dz=(a.x*ry-a.y*rx)*q;x.x+=dx;x.y+=dy;x.z+=dz;o.x+=dx*.35;o.y+=dy*.35;o.z+=dz*.35}}}
    // and it doesn't spin freely up to there: muscle and rib bring it back towards square
    const vp=(i,j)=>{let s=0;for(const[k,e]of[[i,1],[j,-1]]){const x=X[k],o=O[k];s+=e*((x.x-o.x)*v3.x+(x.y-o.y)*v3.y+(x.z-o.z)*v3.z)}return s};
    v3.crossVectors(a,p).normalize();const rp=vp(9,12)/lp;v3.crossVectors(a,c).normalize();const rc=vp(3,6)/lc,dr=(rc-rp)*.05+t*.0006;for(const[i,j,r,s]of[[9,12,p,.6],[3,6,c,-.4]]){v3.crossVectors(a,r);for(const[k,e]of[[i,.5],[j,-.5]]){const o=O[k],m=dr*s*e;o.x-=v3.x*m;o.y-=v3.y*m;o.z-=v3.z*m}}}
  // ground, walls and props, with friction
  land(i,last){if(this.p.lost&&this.p.lost[i])return;const x=X3=this.x[i],o=this.o[i],r=RR[i],rp=rampAt(x.x,x.z),g0=groundY(x.x,x.z),g=(rp>g0&&x.y>rp-.6?rp:g0)+r;
    if(x.y<g){const dep=g-x.y,vy=x.y-o.y;x.y=g;if(vy<-.022&&last&&!this.thud){this.thud=true;Snd.play(vy<-.05?'fall':'soft',cl(-vy*16,.15,1)*Snd.far(this.p,40));setTimeout(()=>this.thud=false,220)}const tx=x.x-o.x,tz=x.z-o.z,t=Math.hypot(tx,tz);if(t>1e-6){const f=Math.min(1,(dep*.38+.0001)/t);x.x-=tx*f;x.z-=tz*f}if(last){o.y=x.y+vy*(vy<-.03?.1:.03);if(vy<-.034&&this.dust>0){this.dust--;for(let k=0;k<3;k++)puff(x.x,g,x.z,R(-1,1)+(x.x-o.x)*40,R(.2,.8),R(-1,1)+(x.z-o.z)*40,R(.08,.16),R(.35,.7),0xcfc6b8,.5)}}}
    if(!last)return;const n=pushOut3(x,r);if(n&&n.y){const vy=x.y-o.y;if(vy<0)o.y=x.y;o.x+=(x.x-o.x)*.1;o.z+=(x.z-o.z)*.1}else if(n){const v=(x.x-o.x)*n.x+(x.z-o.z)*n.z;if(v<0){o.x+=n.x*v*1.1;o.z+=n.z*v*1.1}}}
  // turn the points back into bone rotations
  pose(){const p=this.p,g=p.rig,b=g.rest,X=this.vw,root=p.root,al=this.asleep?1:Math.min(1,this.acc*HZ);for(let i=0;i<NP;i++)X[i].lerpVectors(this.pv[i],this.x[i],al);
    root.rotation.set(0,0,0);root.position.set(X[0].x-b[0][0],X[0].y-b[0][1],X[0].z-b[0][2]);g.Hips.position.set(...b[0]);
    axes(X[9],X[12],X[0],X[19],PX,PY,PZ);q1.setFromRotationMatrix(m4.makeBasis(PX,PY,PZ));axes(X[3],X[6],X[19],X[1],CX,CY,CZ);q2.setFromRotationMatrix(m4.makeBasis(CX,CY,CZ));const W=this.W=this.W||g.b.map(()=>new T3.Quaternion());
    W[0].copy(q1);W[1].slerpQuaternions(q1,q2,.22);W[2].slerpQuaternions(q1,q2,.68);W[3].copy(q2);
    const aim=(i,par,a,c,dx,dy,dz)=>{v1.set(dx,dy,dz).applyQuaternion(W[par]).normalize();v2.subVectors(X[c],X[a]).normalize();q3.setFromUnitVectors(v1,v2);W[i].copy(q3).multiply(W[par])},rd=(from,to)=>[b[to][0]-b[from][0],b[to][1]-b[from][1],b[to][2]-b[from][2]];
    // roll a limb about its own length so the mesh bends where the joint really bends
    const roll=(i,a,m,c,sgn)=>{v4.subVectors(X[c],X[a]);v5.subVectors(X[m],X[a]);const l=v4.length();v4.normalize();v5.addScaledVector(v4,-v5.dot(v4));const bend=v5.length(),w=cl((bend-.03)/.07,0,1);if(w<=0||l<.05)return;v5.multiplyScalar(sgn/bend);v2.subVectors(X[m],X[a]).normalize();v5.addScaledVector(v2,-v5.dot(v2));if(v5.lengthSq()<1e-4)return;v5.normalize();v1.set(0,0,1).applyQuaternion(W[i]);v1.addScaledVector(v2,-v1.dot(v2));if(v1.lengthSq()<1e-4)return;v1.normalize();const an=cl(Math.atan2(v3.crossVectors(v1,v5).dot(v2),v1.dot(v5)),-1.25,1.25)*w;W[i].premultiply(q3.setFromAxisAngle(v2,an))};
    v1.set(0,1,.18).applyQuaternion(q2).normalize();v2.subVectors(X[2],X[1]).normalize();W[5].copy(q3.setFromUnitVectors(v1,v2)).multiply(q2);W[4].slerpQuaternions(q2,W[5],.5);
    for(const[s,u,l,h,a,tp]of[[6,7,8,9,3,17],[10,11,12,13,6,18]]){W[s].copy(q2);aim(u,s,a,a+1,...rd(u,l));roll(u,a,a+1,a+2,-1);aim(l,u,a+1,a+2,...rd(l,h));aim(h,l,a+2,tp,...OFF[tp])}
    for(const[u,l,f,a,tp]of[[14,15,16,9,15],[17,18,19,12,16]]){aim(u,0,a,a+1,...rd(u,l));roll(u,a,a+1,a+2,1);aim(l,u,a+1,a+2,...rd(l,f));aim(f,l,a+2,tp,...OFF[tp])}
    for(let i=0;i<20;i++){const q=g.b[i].quaternion;if(!i)q.copy(W[0]);else q.copy(W[PARENT[i]]).invert().multiply(W[i])}
    p.x=X[0].x;p.z=X[0].z;p.y=groundY(p.x,p.z)}
  // the way a person should face when they get back up
  heading(){v1.subVectors(this.x[1],this.x[0]);const a=v2.set(0,0,1).applyQuaternion(this.W[0]).y;return Math.atan2(v1.x,v1.z)+(a>0?Math.PI:0)}
}
let X3;

// ---------------------------------------------------------------- hitboxes: capsules that ride on the bones
// one capsule per body part; how thick each is was measured from that person's own body
const CAPS=[[5,null,0,'head',[0,.11,.02]],[0,3,1,'torso'],[7,11,2,'torso'],[14,17,3,'torso'],[7,8,4,'arm'],[8,9,5,'arm'],[9,null,6,'arm',[.09,0,0]],[11,12,7,'arm'],[12,13,8,'arm'],[13,null,9,'arm',[-.09,0,0]],[14,15,10,'leg'],[15,16,11,'leg'],[16,null,12,'leg',[0,-.05,.1]],[17,18,13,'leg'],[18,19,14,'leg'],[19,null,15,'leg',[0,-.05,.1]]];
const segA=new T3.Vector3(),segB=new T3.Vector3(),segD=new T3.Vector3(),segE=new T3.Vector3();
function capEnds(p,c){const b=p.rig.b;segA.setFromMatrixPosition(b[c[0]].matrixWorld);if(c[1]!==null)segB.setFromMatrixPosition(b[c[1]].matrixWorld);else{segB.set(...c[4]).applyMatrix4(b[c[0]].matrixWorld);segA.copy(segB)}}
// how far a point is from the surface of a body (negative means inside), and which part
function bodyDist(p,t){let best=9,part=null;for(const c of CAPS){if(p.miss&&p.miss[c[2]])continue;capEnds(p,c);segD.subVectors(segB,segA);const l=segD.lengthSq(),k=l?cl(segE.subVectors(t,segA).dot(segD)/l,0,1):0,d=segE.copy(segA).addScaledVector(segD,k).distanceTo(t)-p.rig.cap[c[2]];if(d<best){best=d;part=c}}return{d:best,cap:part}}
// does a ray pass within `fat` metres of any capsule?
function rayCaps(p,o,d,fat){let best=null;for(const c of CAPS){if(p.miss&&p.miss[c[2]])continue;capEnds(p,c);segD.subVectors(segB,segA);const r=p.rig.cap[c[2]]+fat,w=segE.set(o.x-segA.x,o.y-segA.y,o.z-segA.z),a=segD.lengthSq(),b=segD.dot(d),dw=w.dot(d),sw=w.dot(segD);let s=0,den=a-b*b;if(a>1e-8)s=den>1e-8?cl((sw-b*dw)/den,0,1):0;let t=Math.max(0,s*b-dw);if(a>1e-8){s=cl((sw+t*b)/a,0,1);t=Math.max(0,s*b-dw)}const x=o.x+d.x*t-(segA.x+segD.x*s),y=o.y+d.y*t-(segA.y+segD.y*s),z=o.z+d.z*t-(segA.z+segD.z*s),q=Math.hypot(x,y,z);if(q<r){const e=t-Math.sqrt(r*r-q*q);if(!best||e<best.t)best={t:e,cap:c}}}return best}

// ---------------------------------------------------------------- holes in people
const skinM=[...Array(20)].map(()=>new T3.Matrix4());
let tick0=0;
function skinned(p){if(p.skT===tick0&&p.skV)return p.skV;const g=p.rig.mesh.geometry,P=g.attributes.position.array,J=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,n=P.length/3,V=p.skV&&p.skV.length===P.length?p.skV:p.skV=new Float32Array(P.length),sk=p.rig.mesh.skeleton;p.root.updateMatrixWorld(true);
  for(let i=0;i<20;i++)skinM[i].multiplyMatrices(p.rig.b[i].matrixWorld,sk.boneInverses[i]);
  for(let i=0;i<n;i++){let x=0,y=0,z=0;const a=P[i*3],b=P[i*3+1],c=P[i*3+2];for(let k=0;k<4;k++){const w=W[i*4+k];if(!w)continue;const e=skinM[J[i*4+k]].elements,f=w/255;x+=(e[0]*a+e[4]*b+e[8]*c+e[12])*f;y+=(e[1]*a+e[5]*b+e[9]*c+e[13])*f;z+=(e[2]*a+e[6]*b+e[10]*c+e[14])*f}V[i*3]=x;V[i*3+1]=y;V[i*3+2]=z}
  p.skT=tick0;return V}
// nearest triangle a ray goes through
function rayTris(V,ix,o,d){let bt=Infinity,bi=-1;for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,ax=V[a],ay=V[a+1],az=V[a+2],e1x=V[b]-ax,e1y=V[b+1]-ay,e1z=V[b+2]-az,e2x=V[c]-ax,e2y=V[c+1]-ay,e2z=V[c+2]-az,px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz;if(det<1e-9)continue;const tx=o.x-ax,ty=o.y-ay,tz=o.z-az,u=(tx*px+ty*py+tz*pz)/det;if(u<0||u>1)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d.x*qx+d.y*qy+d.z*qz)/det;if(v<0||u+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)/det;if(t>0&&t<bt){bt=t;bi=i}}return{t:bt,i:bi}}
function bodyHit(p,o,d){const g=p.rig.mesh.geometry,V=skinned(p),h=rayTris(V,g.index.array,o,d);if(h.i<0)return null;const a=g.index.array[h.i],J=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array;let b=0,w=-1;for(let k=0;k<4;k++)if(W[a*4+k]>w){w=W[a*4+k];b=J[a*4+k]}return{t:h.t,point:new T3.Vector3(o.x+d.x*h.t,o.y+d.y*h.t,o.z+d.z*h.t),bone:b,dir:d}}
const zoneOf=b=>b===5||b===4?'head':b<4?'torso':b<14?'arm':'leg';
function wound(p,hit){if(!Blood.on)return;const z=HB(hit.bone),pel=p!==player&&!!WEAPONS[G.wi].pellets;
  if(!pel&&Math.random()<(z==='torso'?.5:.75)){const d=hit.dir,o=new T3.Vector3(hit.point.x+d.x*.42,hit.point.y+d.y*.42,hit.point.z+d.z*.42),e=bodyHit(p,o,new T3.Vector3(-d.x,-d.y,-d.z)),l=e?e.point.distanceTo(hit.point):0;if(e&&l>.03&&l<.4&&HB(e.bone)===z&&(z==='torso'||z==='head'||Math.abs(e.bone-hit.bone)<2))stain(p,e,{r:z==='torso'?R(.075,.11):R(.045,.065),run:z==='torso'?R(.3,.55):R(.15,.3),flow:1,deep:1})}
  stain(p,hit,{deep:pel?2:0,r:z==='torso'?R(.06,.095):z==='head'?R(.025,.04):R(.036,.058),run:z==='torso'?R(.22,.5):R(.12,.26),flow:z==='torso'||z==='head'?1:.7})}

// ---------------------------------------------------------------- feet stay on top of the ground
const fk=[0,1,2,3,4,5,6].map(()=>new T3.Vector3()),fq=[0,1,2,3].map(()=>new T3.Quaternion());
function plantFeet(p){const g=p.rig,B=g.b,rs=g.rest,[hip,kn,an,pt,dir,bend,nk]=fk,[Q0,Qu,Ql,Qf]=fq,ch=Math.cos(p.h),sh=Math.sin(p.h);Q0.copy(B[0].quaternion);
  for(const[u,l,f]of[[14,15,16],[17,18,19]]){
    const off=(i,j,q,o,from)=>o.set(rs[i][0]-rs[j][0],rs[i][1]-rs[j][1],rs[i][2]-rs[j][2]).applyQuaternion(q).add(from);
    off(u,0,Q0,hip,g.Hips.position);Qu.copy(Q0).multiply(B[u].quaternion);off(l,u,Qu,kn,hip);Ql.copy(Qu).multiply(B[l].quaternion);off(f,l,Ql,an,kn);Qf.copy(Ql).multiply(B[f].quaternion);
    const gx=p.x+an.x*ch+an.z*sh,gz=p.z+an.z*ch-an.x*sh,gr=(p.onCar?p.y:groundY(gx,gz))-p.y;let need=0;
    for(const z of[-.06,.18]){pt.set(0,-rs[f][1],z).applyQuaternion(Qf).add(an);need=Math.max(need,gr-pt.y)}
    if(need<.004)continue;need=Math.min(need,.7);
    const a=hip.distanceTo(kn),b=kn.distanceTo(an);v1.subVectors(kn,hip).divideScalar(a);v2.subVectors(an,kn).divideScalar(b);
    pt.copy(an);pt.y+=need;dir.subVectors(pt,hip);const d=cl(dir.length(),Math.abs(a-b)+.02,a+b-.002);dir.normalize();bend.copy(v1).addScaledVector(dir,-v1.dot(dir));if(bend.lengthSq()<1e-4){bend.set(0,0,1).applyQuaternion(Q0);bend.addScaledVector(dir,-bend.dot(dir))}bend.normalize();
    const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));nk.copy(hip).addScaledVector(dir,x).addScaledVector(bend,h);an.copy(hip).addScaledVector(dir,d);
    v3.subVectors(nk,hip).normalize();Qu.premultiply(q1.setFromUnitVectors(v1,v3));v3.subVectors(an,nk).normalize();Ql.premultiply(q1.setFromUnitVectors(v2,v3));
    B[u].quaternion.copy(q1.copy(Q0).invert().multiply(Qu));B[l].quaternion.copy(q1.copy(Qu).invert().multiply(Ql));B[f].quaternion.copy(q1.copy(Ql).invert().multiply(Qf))}}

// ---------------------------------------------------------------- strikes: the fist or foot itself has to touch something
const STRIKE={slash:{b:13,on:.21,pk:.33,off:.47,o:[-.54,-.02,.52],o2:[-.27,-.02,.27]},jab:{b:9,on:.14,pk:.3,off:.44,aim:.95,o:[.09,0,.01]},cross:{b:13,on:.13,pk:.3,off:.44,aim:.95,o:[-.09,0,.01]},hook:{b:9,on:.12,pk:.28,off:.44,aim:.7,o:[.09,0,.01]},hay:{b:13,on:.24,pk:.42,off:.58,aim:.75,o:[-.09,0,.01]},kick1:{b:19,on:.4,pk:.62,off:.78,o:[0,-.05,.1]},kick2:{b:19,on:.36,pk:.56,off:.76,o:[0,-.02,.06]},kick3:{b:19,on:.4,pk:.6,off:.78,o:[0,-.05,.06]},boot:{b:19,on:.36,pk:.52,off:.7,o:[0,-.03,.14]},fly:{b:19,on:.2,pk:.42,off:.62,o:[0,-.05,.1]}},tip=new T3.Vector3();
function strikeTip(p,s){p.root.updateMatrixWorld(true);if(s===STRIKE.slash&&MEL[p.gun])return batSpot(p,MEL[p.gun].len,tip);return p.rig.b[s.b].localToWorld(tip.set(...s.o))}
function touching(p,t,targets,fat){const r=fat||(p===player?.085:.06);let best=null;for(const q of targets){if(q===p||q.removed||(q===player&&G.car)||Math.abs(q.x-t.x)>2.2||Math.abs(q.z-t.z)>2.2)continue;const h=bodyDist(q,t);if(h.d<r&&(!best||h.d<best.d))best={q,d:h.d,cap:h.cap}}
  if(best){if(best.q.rag)best.i=best.q.rag.nearest(t);return best}
  for(const c of cars){const s=Math.sin(c.h),k=Math.cos(c.h),x=t.x-c.x,z=t.z-c.z,f=x*s+z*k;if(t.y<c.y+(f>c.D.cab[0]+.2&&f<c.D.cab[1]-.3?c.top-.02:c.hood-.04)&&Math.abs(f)<c.L+.03&&Math.abs(-x*k+z*s)<c.W+.03)return{c}}
  const w={x:t.x,y:t.y,z:t.z};if(t.y<4&&pushOut3(w,.06))return{wall:true};return null}
// close, in front, and nothing solid in between
function clearTo(p,q,r){const b=q.rag?q.rag.x[0]:q,dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz);if(d>r||r<9&&Math.cos(angd(p.h,Math.atan2(dx,dz)))<.4)return false;for(const k of[.2,.35,.5,.65,.8]){const w={x:p.x+dx*k,y:p.y+1.1,z:p.z+dz*k};if(pushOut3(w,.02))return false}return true}
function strikeStep(p,targets,onHit){const a=p.act,s=a&&STRIKE[a.name];if(!s||a.back||a.done||a.t<s.on||a.t>s.off){if(a)a.last=null;return}
  for(const q of targets)if(q!==p&&!q.removed&&Math.abs(q.x-p.x)<2.5&&Math.abs(q.z-p.z)<2.5)q.root.updateMatrixWorld(true);
  const now=strikeTip(p,s).clone(),from=a.last||now;let c=null;const n=Math.max(1,Math.ceil(from.distanceTo(now)/.05));for(let k=1;k<=n&&!c;k++)c=touching(p,v5.lerpVectors(from,now,k/n),targets);a.last=now;
  if(s.o2&&MEL[p.gun]){const M=MEL[p.gun],T0=p===player&&p.tgt?p.tgt.aimed||p.tgt:null,T=T0&&T0.rig&&T0.drop&&!T0.removed&&clearTo(p,p.tgt,M.mv[2]+.85)?T0:null,L=[.75,.5,.25,.05].map(f=>batSpot(p,f*M.len,new T3.Vector3())),O=a.lastL||L;if(T&&c&&!c.q&&!c.pc)c=null;for(let i=0;i<4&&!c;i++){const m=Math.max(1,Math.ceil(O[i].distanceTo(L[i])/.06));for(let k=1;k<=m&&!c;k++){c=touching(p,v5.lerpVectors(O[i],L[i],k/m),targets);if(T&&c&&!c.q&&!c.pc)c=null}}
    // the edge went past close enough to have caught them
    if(!c&&T&&a.t>=s.pk-.03)for(const q of[now,...L])if(!c){c=touching(p,v5.copy(q),[T],a.lean?.55:.3);if(c&&!c.q)c=null}a.lastL=L}if(!c&&a.name==='fly'){const hip=p.rig.b[17].getWorldPosition(new T3.Vector3());for(let k=1;k<10&&!c;k++)c=touching(p,v5.lerpVectors(hip,now,k/10),targets);if(c&&!c.q)c=null}if(!c&&p.air&&a.name!=='fly'){const h=p.y-groundY(p.x,p.z),t=now.clone(),M=MEL[p.gun],R0=s.o2&&M?[1,.7,.4]:[1];if(!(s.o2&&M)){t.x+=Math.sin(p.h)*.24;t.z+=Math.cos(p.h)*.24}for(const f of R0){if(s.o2&&M)batSpot(p,f*M.len,t);for(const d of[.45,.8,1.05]){if(c)break;c=touching(p,v5.set(t.x,t.y-h*d,t.z),targets);if(c&&!c.q)c=null}}}if(c&&c.q&&p===player&&s.o2&&MEL[p.gun]&&!clearTo(p,c.q,9))c={wall:true};if(!c)return;const first=c,at=v5.clone();
  let again=touching(p,strikeTip(p,s),targets);for(let k=0;k<8&&again;k++){a.t-=.015;p.animate(0);again=touching(p,strikeTip(p,s),targets)} // stop at the surface, then pull the limb back
  const was=first.q&&first.q.rag;onHit(first,at,a.name);if(first.pc||first.q&&(a.name==='slash'||first.q.rag&&!was)){a.done=true;a.stop=a.name==='slash'?a.bite?.03:.07:.05}else{a.back=true;a.fade=1.25;a.rate=-a.rate*.75}}
// while someone is getting up, keep every part of them above the floor
const LIFT=[[5,.1],[9,.05],[13,.05],[8,.055],[12,.055],[15,.065],[18,.065],[7,.085],[11,.085],[0,.115],[16,.075],[19,.075]],gp=[...Array(20)].map(()=>new T3.Vector3()),gq=[...Array(20)].map(()=>new T3.Quaternion());
function liftOff(p){const g=p.rig,B=g.b,rs=g.rest;gq[0].copy(B[0].quaternion);gp[0].copy(g.Hips.position);for(let i=1;i<20;i++){const k=PARENT[i];gq[i].copy(gq[k]).multiply(B[i].quaternion);gp[i].set(rs[i][0]-rs[k][0],rs[i][1]-rs[k][1],rs[i][2]-rs[k][2]).applyQuaternion(gq[k]).add(gp[k])}let up=-9;for(const[i,r]of LIFT)up=Math.max(up,r-gp[i].y);
  // the recorded moves hover a hand's width up in the middle: let the weight down until a sole, a hand or the seat is really on the ground
  if(up<0){if(p.gname!=='upBack'&&p.gname!=='upFront')return;for(const f of[16,19])for(const z of[-.06,.18])up=Math.max(up,-v1.set(0,-rs[f][1],z).applyQuaternion(gq[f]).add(gp[f]).y);if(up<0)up=Math.max(up,-.3)*cl(p.gb*2-.4,0,1)*(1-cl((p.up-.9)/.1,0,1));else up=0}
  g.Hips.position.y+=up;for(const q of gp)q.y+=up}

// a flying kick goes at the chest of whoever is in front, however high the jump is
function aimLeg(p,a){const w=cl((a.t-.12)/.14,0,1)*(a.back?cl(a.fade-.2,0,1):cl((.74-a.t)/.12,0,1));if(w<.01)return;const g=p.rig,B=g.b,rs=g.rest,o=(i,j,q,v)=>v.set(rs[i][0]-rs[j][0],rs[i][1]-rs[j][1],rs[i][2]-rs[j][2]).applyQuaternion(q);
  gq[0].copy(B[0].quaternion);const h=gp[0].copy(g.Hips.position).add(o(17,0,gq[0],gp[1]));gq[1].copy(gq[0]).multiply(B[17].quaternion);const f=gp[2].copy(h).add(o(18,17,gq[1],gp[1]));gq[2].copy(gq[1]).multiply(B[18].quaternion);f.add(o(19,18,gq[2],gp[1]));
  const q=p.tgt&&!p.tgt.removed?p.tgt:null,gy=groundY(p.x,p.z);let ty=1.2-(p.y-gy),tz=1.1;if(q){const Q=q.rag?q.rag.x[1]:null,x=(Q?Q.x:q.x)-p.x,z=(Q?Q.z:q.z)-p.z;ty=(Q?Q.y:q.y+1.22)-p.y;tz=Math.max(.6,x*Math.sin(p.h)+z*Math.cos(p.h))}
  const cur=Math.atan2(f.y-h.y,f.z-h.z),want=cl(Math.atan2(ty-h.y,tz),-1.1,.7);qb.setFromAxisAngle(gp[1].set(1,0,0),cl(angd(want,cur),-1.9,1.9)*w);B[17].quaternion.premultiply(gq[3].copy(gq[0]).invert().multiply(qb).multiply(gq[0]))}

// ---------------------------------------------------------------- arms: put a hand exactly somewhere (in the person's own space: +z is forward)
const rq=[...Array(7)].map(()=>new T3.Quaternion()),rv=[...Array(9)].map(()=>new T3.Vector3()),D1=new T3.Quaternion();
// walk down the arm: rv[0] shoulder, rv[1] elbow, rv[2] wrist; rq[1] collar, rq[2] upper, rq[3] lower
function armFK(p,s){const g=p.rig,B=g.b,rs=g.rest,o=s<0?10:6,at=(i,j,q,v,from)=>v.set(rs[i][0]-rs[j][0],rs[i][1]-rs[j][1],rs[i][2]-rs[j][2]).applyQuaternion(q).add(from);
  rq[0].copy(B[0].quaternion);const c=rv[3].copy(g.Hips.position);for(let i=1;i<4;i++){at(i,i-1,rq[0],c,rv[4].copy(c));rq[0].multiply(B[i].quaternion)}
  at(o,3,rq[0],c,rv[4].copy(c));rq[1].copy(rq[0]).multiply(B[o].quaternion);at(o+1,o,rq[1],rv[0],c);rq[2].copy(rq[1]).multiply(B[o+1].quaternion);at(o+2,o+1,rq[2],rv[1],rv[0]);rq[3].copy(rq[2]).multiply(B[o+2].quaternion);at(o+3,o+2,rq[3],rv[2],rv[1]);return o}
function reach(p,s,t,w,px,py,pz){if(w<.01)return;const B=p.rig.b,o=armFK(p,s),S=rv[0],a=S.distanceTo(rv[1]),b=rv[1].distanceTo(rv[2]),d1=rv[5].subVectors(rv[1],S).divideScalar(a),d2=rv[6].subVectors(rv[2],rv[1]).divideScalar(b),dir=rv[7].subVectors(t,S),d=cl(dir.length(),Math.abs(a-b)+.03,a+b-.004);dir.normalize();
  const pole=rv[8].set(px,py,pz);pole.addScaledVector(dir,-pole.dot(dir)).normalize();const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),n1=rv[3].copy(dir).multiplyScalar(x).addScaledVector(pole,h).divideScalar(a),n2=rv[4].copy(dir).multiplyScalar(d).addScaledVector(n1,-a).divideScalar(b);
  D1.setFromUnitVectors(d1,n1);rq[4].copy(D1).multiply(rq[2]);d2.applyQuaternion(D1);D1.premultiply(rq[5].setFromUnitVectors(d2,n2));rq[5].copy(D1).multiply(rq[3]);
  B[o+1].quaternion.slerp(rq[6].copy(rq[1]).invert().multiply(rq[4]),w);B[o+2].quaternion.slerp(rq[6].copy(rq[4]).invert().multiply(rq[5]),w)}
