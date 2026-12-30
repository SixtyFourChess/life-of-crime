// Swinging things at people. The body is real motion capture: a baseball swing, golf, wood chopping, sword fighting. The weapon's angle is steered on top.
// Everything lands at .33 on the swing's own clock.
// old hand-made ones (the knife still uses three of these). key: time, where the hands are (person's own space, +z forward, +x their left), which way it points, twist, bend
const SW=[
  {body:'hay',map:.42/.33,k:[[0,-.2,1.28,.16,-.2,.92,-.3,-.25,0],[.17,-.3,1.4,-.06,-.1,.62,-.78,-.75,.02],[.24,-.3,1.28,.12,-.86,.24,-.45,-.45,.05],[.29,-.17,1.18,.36,-.86,.03,.5,-.05,.08],[.33,-.03,1.17,.47,-.2,.0,.98,.25,.1],[.38,.16,1.2,.42,.72,.03,.69,.55,.08],[.46,.33,1.34,.16,.72,.4,-.57,.85,.03],[.6,.3,1.4,.04,.35,.7,-.62,.8,0],[.9,-.12,1.26,.2,-.1,.95,-.2,0,0]]}];
// the real ones. m: clip. two: 1 the left hand sits below the right on the handle, -1 above it. y: how high the end should be when it lands. d: seconds from landing, which way it points
const RSW={
  bat:{m:'mBat',two:1,flat:1,d:[[-.5,.1,.9,-.35],[-.3,.05,.85,-.5],[-.2,-.4,.3,-.85],[-.1,-.95,-.05,-.1],[-.05,-.8,-.05,.6],[0,0,.04,1],[.05,.85,.14,.5],[.1,.95,.25,-.15],[.2,.45,.3,-.85],[.35,-.1,-.15,-.95],[.6,.3,.6,-.7]]},
  batB:{m:'mBatB',two:-1,flat:1,d:[[-.5,-.05,.9,-.35],[-.3,.05,.8,-.55],[-.2,.45,.25,-.85],[-.1,.95,-.05,-.1],[-.05,.8,-.05,.6],[0,0,.04,1],[.05,-.85,.15,.5],[.1,-.95,.25,-.15],[.2,-.5,.4,-.75],[.35,-.35,.6,-.7],[.6,-.2,.85,-.4]]},
  chop:{m:'mChop',two:1,d:[[-.5,-.6,.1,-.7],[-.35,-.65,.35,-.65],[-.2,-.35,.45,-.8],[-.1,-.05,.6,-.8],[-.05,0,.97,.2],[0,.02,.2,.98],[.05,.02,-.45,.88],[.1,0,-.62,.78],[.35,0,-.55,.83],[.6,-.15,-.2,.97]]},
  axe:{m:'mAxe',two:1,d:[[-.5,0,.7,.65],[-.35,.1,.45,-.88],[-.2,0,-.1,-.99],[-.1,0,.5,-.86],[-.05,0,.97,.2],[0,0,.22,.97],[.05,0,-.45,.9],[.1,0,-.65,.76],[.2,0,-.5,.86],[.35,0,.1,1],[.6,-.1,.8,.5]]},
  over:{m:'mOver',two:1,d:[[-.5,0,.8,.55],[-.35,.1,.45,-.88],[-.2,-.05,-.05,-.99],[-.1,0,.45,-.9],[-.05,0,.95,.3],[0,0,.25,.97],[.05,0,-.4,.9],[.1,0,-.62,.78],[.2,0,-.6,.8],[.35,-.1,-.1,1],[.6,-.15,.8,.5]]},
  golf:{m:'mGolf',two:1,y:.72,d:[[-.5,.7,.15,-.65],[-.35,.35,.5,-.75],[-.2,-.4,.75,-.5],[-.1,-.92,.15,-.1],[-.05,-.85,-.4,.3],[0,-.2,-.5,.8],[.05,.5,-.35,.78],[.1,.85,.05,.5],[.2,.75,.65,-.1],[.35,.1,.55,-.83],[.6,-.5,.05,-.85]]},
  slash:{m:'mSlash',flat:1,d:[[-.5,-.5,.45,-.75],[-.35,-.75,.35,-.55],[-.2,-.97,.1,.05],[-.1,-.68,.02,.72],[-.05,-.4,0,.92],[0,.05,0,1],[.05,.5,.05,.85],[.1,.8,.1,.55],[.2,.95,.25,-.1],[.35,.65,.5,-.55],[.6,.45,.75,-.45]]},
  rise:{m:'mRise',d:[[-.5,-.4,-.15,-.9],[-.35,-.65,-.35,-.65],[-.2,-.8,-.5,.3],[-.1,-.45,-.4,.8],[0,.08,.12,1],[.05,.35,.35,.86],[.1,.55,.6,.55],[.2,.6,.8,-.1],[.35,.4,.75,-.55],[.6,.3,.75,-.55]]},
  lunge:{m:'mLunge',d:[[-.5,-.4,-.1,-.9],[-.35,-.65,-.35,-.65],[-.2,-.8,-.5,.3],[-.1,-.45,-.35,.8],[0,.08,.25,.97],[.05,.35,.4,.86],[.1,.55,.6,.55],[.2,.6,.8,-.1],[.35,.4,.75,-.55],[.6,.3,.75,-.55]]},
  back:{m:'mBack',flat:1,d:[[-.5,.5,.45,-.75],[-.35,.8,.3,-.5],[-.2,.95,.1,.2],[-.1,.62,.02,.78],[-.05,.3,0,.95],[0,-.1,0,1],[.05,-.5,.05,.85],[.1,-.8,.1,.55],[.2,-.95,.25,.05],[.35,-.75,.5,-.3],[.6,-.45,.8,-.1]]},
  backUp:{m:'mBackUp',d:[[-.5,.4,-.15,-.9],[-.35,.65,-.35,-.6],[-.2,.8,-.5,.3],[-.1,.45,-.4,.8],[0,0,.08,1],[.05,-.35,.35,.86],[.1,-.55,.6,.55],[.2,-.6,.8,0],[.35,-.5,.8,-.3],[.6,-.3,.92,.2]]},
  kesa:{m:'mKesa',two:1,flat:1,y:1.05,d:[[-.5,.6,-.05,-.75],[-.35,.8,-.1,-.5],[-.2,.95,-.05,.25],[-.1,.62,0,.78],[0,-.05,.1,1],[.05,-.5,.15,.85],[.1,-.8,.2,.55],[.2,-.93,.35,.1],[.35,-.75,.55,.2],[.6,-.4,.75,.5]]},
  side:{m:'mSide',two:1,flat:1,y:1.35,d:[[-.5,-.25,.7,-.65],[-.35,-.5,.65,-.55],[-.2,-.9,.3,-.15],[-.1,-.72,.1,.68],[-.05,-.4,.03,.92],[0,.05,-.02,1],[.05,.5,-.08,.86],[.1,.8,-.14,.55],[.2,.92,-.25,.15],[.35,.8,-.35,.4],[.6,.5,-.2,.8]]}};
// same moves with one hand: the left arm does what it did in the recording
for(const[n,o]of[['chop1','chop'],['over1','over'],['side1','side']])RSW[n]=Object.assign({},RSW[o],{two:0});
const SWN={};for(const n in RSW){RSW[n].body=RSW[n].m;SWN[n]=n}
const swOf=s=>RSW[s]||SW[s]||SW[0],SWP=.5,swClock=t=>t<.33?SWP*t/.33:Math.min(SWP+(t-.33)*1.06,1.1),swT=(s,t)=>s.m?swClock(t):Math.min(t*s.map,CLIPS[s.body].t-.02);
const bH=new T3.Vector3(),bD=new T3.Vector3(),bA=new T3.Vector3(-.717,0,.697).normalize(),bT=new T3.Vector3(),bL=new T3.Vector3();
function swKey(K,t,o,m){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],z=K[Math.max(0,i-1)],y=K[Math.min(K.length-1,i+2)],u=cl((t-a[0])/(b[0]-a[0]),0,1);for(let n=1;n<m;n++){const m0=(b[n]-z[n])*.5,m1=(y[n]-a[n])*.5,u2=u*u,u3=u2*u;o[n]=(2*u3-3*u2+1)*a[n]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[n]+(u3-u2)*m1}return o}
const swO=[],tP=new Float32Array(83),tQ=new T3.Quaternion(),tC=new T3.Quaternion(),tV=new T3.Vector3(),tB=new T3.Quaternion();
// where the recording has the right wrist, and which way the chest faces, in the person's own space
function swHand(p,s,t,out){const g=p.rig,rs=g.rest;tP.fill(0);sample(tP,s.m,t,1);norm(tP);const q=i=>tB.set(tP[i*4],tP[i*4+1],tP[i*4+2],tP[i*4+3]),off=(i,j)=>tV.set(rs[i][0]-rs[j][0],rs[i][1]-rs[j][1],rs[i][2]-rs[j][2]).applyQuaternion(tQ);
  out.set(rs[0][0]+tP[80],rs[0][1]+tP[81],rs[0][2]+tP[82]);tQ.copy(q(0));for(let i=1;i<4;i++){out.add(off(i,i-1));tQ.multiply(q(i))}tC.copy(tQ);let k=3;for(const i of[10,11,12,13]){out.add(off(i,k));tQ.multiply(q(i));k=i}return out}
// how each thing is carried, and how you hold it when it's about to kick off. hand x,y,z, which way it points; lh: left hand there too (distance along the handle), or where it's held up
const STN={
  Bat:{lo:[-.25,1.2,.2,.1,.86,-.5],up:[-.2,1.27,.1,-.14,.9,-.38],two:-.1,tw:-.62},
  Axe:{lo:[-.17,.98,.2,.72,.66,.18],up:[-.2,1.1,.16,-.12,.9,.1],two:.34,lo2:.34,tw:-.5},
  Golf:{lo:[-.28,.9,.1,-.06,-.62,.78],up:[-.16,1.2,.14,-.42,.62,-.66],two:-.09,tw:-.6},
  Katana:{lo:[-.29,.9,.08,-.1,-.5,.86],up:[-.04,1.06,.32,.04,.46,.88],two:-.1,tw:-.28},
  Machete:{lo:[-.29,.86,.08,.02,-.42,.9],up:[-.34,1.36,.02,-.14,.86,-.46],lh:[.15,1.24,.3],tw:-.42},
  Crowbar:{lo:[-.29,.86,.06,.0,-.72,.7],up:[-.29,1.22,.16,-.12,.92,.32],lh:[.17,1.2,.28],tw:-.38},
  Hammer:{lo:[-.29,.86,.07,.02,-.25,.97],up:[-.3,1.42,.06,-.06,.97,-.18],lh:[.15,1.22,.32],tw:-.45},
  Pipe:{lo:[-.29,.86,.06,-.04,-.6,.8],up:[-.31,1.28,.06,-.36,.86,-.3],lh:[.17,1.18,.3],tw:-.42},
  Knife:{lo:[-.29,.86,.1,.0,-.32,.95],up:[-.17,1.16,.28,.14,.36,.92],lh:[.13,1.24,.36],tw:-.36}};
const gV=new T3.Vector3();const LOWK=STN.Knife.lo,UPK=STN.Knife.up;
// arms and weapon for this frame. Runs after the body has been posed
function batHands(p,dt){const A=p.act,M=MEL[p.gun]||MEL.Bat,N=STN[p.gun]||STN.Bat,sw=A&&A.sw!==undefined&&!!MEL[p.gun],g=p.rig,B=g.b,sc=g.rest[3][1]/1.323,lo=g.Hips.position.y-.897,fp=p.fpv>.4;let w=0,two=0,lw=0;
  if(sw){const s=swOf(A.sw);if(s.m){const ct=swT(s,A.t),r=ct-SWP;w=Math.min(1,A.t/.06+.2)*(A.back?cl(A.fade,0,1):cl((.9-A.t)/.16,0,1));const o=swKey(s.d,r,swO,4);
        if(A.y0===undefined){swHand(p,s,SWP,bH);A.y0=bH.y}swHand(p,s,ct,bH);
        // on the move the legs keep walking, so turn the chest to where the swing needs it
        const mv=A.upper||p.loco>.35?w:0;if(mv>.01){gR.copy(B[0].quaternion).invert().multiply(tC);if(gR.w<0)gR.set(-gR.x,-gR.y,-gR.z,-gR.w);const an=2*Math.acos(cl(gR.w,-1,1)),lim=an>1.25?1.25/an:1;for(const[i,f]of[[1,.28],[2,.34],[3,.38]])B[i].quaternion.slerp(gQ.copy(gI).slerp(gR,f*lim),mv)}
        bD.set(o[1],o[2],o[3]).normalize();const T=p.tgt,low=T&&!T.removed&&(T.rag||T.up<1),near=cl((A.t-.1)/.16,0,1)*cl((.62-A.t)/.2,0,1);
        // bring the end of it to the height of whatever you're hitting
        const cy=swKey(s.d,0,swO,4),ty=low?null:s.y||(s.flat?A.hi?1.5:1.14:0);if(ty){const aim=p===player&&Math.abs(pitch+.05)>.1?cl(1.32+(pitch+.05)*(pitch>-.05?1.1:1.55),.45,1.62):ty,want=aim*sc-(A.y0+cy[2]*M.len),up=cl(want,-.34,.3);bH.y+=up*near;if(aim!==ty){bD.y+=cl((want-up)/M.len,-.7,.3)*near;bD.normalize()}}
        if(low){const d=T.rag?Math.hypot(T.rag.x[1].x-p.x,T.rag.x[1].z-p.z):1,k=cl((A.t-.2)/.13,0,1)*cl((.7-A.t)/.2,0,1);qa.setFromEuler(ea.set(.17*k*w,0,0));for(const i of[1,2,3])B[i].quaternion.multiply(qa);bH.y-=.3*k;bH.z+=cl(d-1.05,-.2,.15)*k;bD.y-=.34*k;bD.normalize()}
        two=s.two?s.two>0?-.1:.1:0;lw=two?1:0}
      else{const o=swKey(s.k,A.t,swO,9),c=s.k[s.k.length-1][0];w=Math.min(1,A.t/.07+.35)*(A.back?cl(A.fade,0,1):cl((c-A.t)/.14,0,1));qa.setFromEuler(ea.set(o[8]*.34*w,o[7]*.33*w,0,'YXZ'));for(const i of[1,2,3])B[i].quaternion.multiply(qa);bH.set(o[1],(o[2]+(A.hi&&A.sw<3?.2*Math.sin(cl((A.t-.12)/.4,0,1)*Math.PI):0))*sc+lo*.6,o[3]);bD.set(o[4],o[5],o[6]).normalize()}
    // through your own eyes: same swing, squeezed so it crosses the screen instead of going round behind your head
    if(fp){const cp=Math.cos(p.fpP),sp=Math.sin(p.fpP),e=kE.setFromMatrixPosition(g.Head.matrixWorld),ex=e.x-p.x,ez=e.z-p.z,sh=Math.sin(p.h),ch=Math.cos(p.h),x=bH.x*.8,y=s.m?-.2+cl(bH.y-A.y0,-.25,.5)*.5:-.2+(bH.y-1.2)*.6,z=(s.m?.34:.24)+Math.max(0,bH.z)*.4,dz=bD.z*.62+.5,dy=bD.y+.1;bH.set(ex*ch-ez*sh+x,e.y-p.y+.1+y*cp+z*sp,ex*sh+ez*ch+.1+z*cp-y*sp);bD.set(bD.x,dy*cp+dz*sp,dz*cp-dy*sp).normalize()}
    // something short and they're on the floor: get down there with it, haul back and bring it down
    const D=p.tgt;if(D&&!D.removed&&D.rag&&M.len<.62&&!p.air){const x=D.rag.x[1],L=Mv.at(p,x.x,x.y,x.z,bL),far=Math.hypot(L.x,L.z);if(L.y<.7&&far<1.7&&L.z>-.2){const k=Mv.s(0,.17,A.t)*(1-Mv.s(.46,.78,A.t)),hit=Mv.s(.19,.3,A.t)*(1-Mv.s(.38,.5,A.t)),q=cl(1-M.len*.75,.5,.86);Mv.squat(p,k*q,1.35);bT.set(L.x*.25+.04,-.75,.6).normalize();bH.lerp(gV.set(L.x*.5-.22,1.02*sc,.34).lerp(L.addScaledVector(bT,-M.len*.9),hit),k);bD.lerp(bT,k).normalize();lw*=1-k}}}
  else if(MEL[p.gun]&&!(p.wrap>.01)&&!p.rag&&!fp){
    // easy when you're strolling, up when it's about to go off, pumping with the arm when you run
    const run=cl((Math.abs(p.sp)-3.6)/2,0,1),rd=p.batR=damp(p.batR||0,p.ready?1:0,9,dt),e=rd*rd*(3-2*rd),L=N.lo,U=N.up,q=i=>lerp(L[i],U[i],e),st=Math.sin(p.ph*12.566),t=G.time*2.1+p.fid;w=(1-run*(1-rd)*(N.lo2?.5:1))*(A?.15:1)*(1-cl(p.swimW||0,0,1));
    bH.set(q(0)+Math.sin(t*.7)*.008*e,(q(1)+st*.014*p.loco*(1-e*.4)+Math.sin(t)*.012*e)*sc+lo,q(2)+Math.sin(p.ph*6.283)*.03*p.loco*(1-e));bD.set(q(3)+Math.sin(t*1.3)*.03*e,q(4),q(5)+Math.sin(t)*.03*e).normalize();
    if(N.two){two=N.two;lw=N.lo2?Math.max(e,1-run):e}
    // a bit side-on, weight down, chin in
    if(e>.02){const k=e*(1-run)*(1-.4*p.loco);qa.setFromEuler(ea.set(.05*k,N.tw*.5*k,0,'YXZ'));B[2].quaternion.multiply(qa);B[3].quaternion.multiply(qa);B[5].quaternion.premultiply(yq(gQ,-N.tw*.8*k));if(N.lh&&!A){bL.set(N.lh[0],(N.lh[1]+Math.sin(t+1)*.012)*sc+lo,N.lh[2]);reach(p,1,bL,k,.8,-.7,-.1)}}}
  p.batW=damp(p.batW||0,w,sw?60:10,dt);const k=p.batW;p.grab2=0;p.hL=0;if(k<.01)return;(p.hD=p.hD||new T3.Vector3()).copy(bD);p.hTwo=two;p.hL=lw>.01?k*lw:0;reach(p,-1,bH,k,-.85,-.5,-.25);if(lw>.01){bT.copy(bH).addScaledVector(bD,two);reach(p,1,bT,k*lw,.75,-.65,-.1)}p.grab2=lw>.4&&k>.4?1:0;
  // the edge leads: work out which way the end is travelling and turn the blade into it
  const E=p.batE=p.batE||new T3.Vector3(0,-.3,1);let ek=9;if(sw){const s=swOf(A.sw),m=!!s.m,tt=m?swT(s,A.t)-SWP:A.t,K=s.d||s.k,n=m?4:9,j=m?1:4;let o=swKey(K,tt+.012,swO,n);bT.set(o[j],o[j+1],o[j+2]);o=swKey(K,tt-.012,swO,n);bT.x-=o[j];bT.y-=o[j+1];bT.z-=o[j+2];const v=bT.length();if(v>.02){bT.divideScalar(v);ek=8+v*70}else bT.copy(E)}else bT.set(...(N.e||[0,-.45,.9]));
  if(A&&A.stop>0)ek=0;E.lerp(bT,1-Math.exp(-ek*dt));
  // the thing itself, in the world
  const s=Math.sin(p.h),c=Math.cos(p.h);(p.batV=p.batV||new T3.Vector3()).set(bD.x*c+bD.z*s,bD.y,bD.z*c-bD.x*s);(p.batU=p.batU||new T3.Vector3()).set(E.x*c+E.z*s,E.y,E.z*c-E.x*s)}
// knees bent, shooting side back, when you're squaring up with something in your hand
const squared=p=>p.ready&&MEL[p.gun]&&!p.act&&Math.abs(p.sp)<.3&&!(p.fpv>.4);
// point it where the hands say
function batAim(p,q){p.rig.HandR.updateWorldMatrix(true,false);p.rig.HandR.getWorldQuaternion(qa).invert();const k=p.batW||0;let d=p.batV;if(!d||k<.02){const s=Math.sin(p.h),c=Math.cos(p.h);d=bT.set(-.12*c-.9*s,.3,.12*s-.9*c).normalize()}else if(k<.98){const s=Math.sin(p.h),c=Math.cos(p.h);d=bT.set(-.12*c-.9*s,.3,.12*s-.9*c).lerp(d,k).normalize()}
  // length along d, edge along u. Same two axes on the model are bA and up
  const u=aU.copy(p.batU||aU.set(0,0,1));u.addScaledVector(d,-u.dot(d));if(u.lengthSq()<1e-3)u.set(0,1,0).addScaledVector(d,-d.y);u.normalize();aW.crossVectors(d,u);qb.setFromRotationMatrix(aM.makeBasis(aV.copy(d),u,aW));q.copy(qa.multiply(qb).multiply(aL))}
const aU=new T3.Vector3(),aV=new T3.Vector3(),aW=new T3.Vector3(),aM=new T3.Matrix4(),aL=new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(bA.clone(),new T3.Vector3(0,1,0),bA.clone().cross(new T3.Vector3(0,1,0)))).invert();
// three spots down the length of it, for hitting things with
const batSpot=(p,f,o)=>p.rig.grip.localToWorld(o.copy(bA).multiplyScalar(f).add(bT.set(.02,-.01,-.02)));

// ---------------------------------------------------------------- the blur a fast swing leaves behind it
const TN=14,Trail={list:[],mat:new T3.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide,fog:false,toneMapped:false}),
  get(){let t=this.list.find(t=>!t.p);if(t||this.list.length>5)return t;const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(TN*6),3));g.setAttribute('color',new T3.BufferAttribute(new Float32Array(TN*6),3));const ix=[];for(let i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);const m=new T3.Mesh(g,this.mat);m.frustumCulled=false;m.renderOrder=6;scene.add(m);t={m,pts:[],p:null};this.list.push(t);return t},
  step(dt){for(const p of p0s()){const A=p.act;if(!A||A.sw===undefined||A.tr||!MEL[p.gun]||p.far)continue;if(A.t>.12){A.tr=1;const t=this.get();if(t){t.p=p;t.a=A;t.pts.length=0;t.k=MEL[p.gun].kind==='blade'?.34:.13;t.L=MEL[p.gun].len}}}
    // what's on the blade comes off the end of it as it carries on round
    {const A=player.act;wipe(player);if(A&&A.cast&&Blood.on&&A.t>.35&&A.t<.6&&!(A.stop>0)&&dt>0){player.root.updateMatrixWorld(true);const q=batSpot(player,MEL[player.gun]?MEL[player.gun].len*R(.75,1):.3,bL),l=A.lt;if(l){const k=.35/dt;for(let i=0;i<2;i++)puff(q.x,q.y,q.z,(q.x-l.x)*k*R(.5,1),(q.y-l.y)*k*R(.5,1)+R(.6),(q.z-l.z)*k*R(.5,1),R(.005,.014),R(.6,1.2),any([0xa3121c,0x74090f]),0,10,true)}A.lt={x:q.x,y:q.y,z:q.z}}}
    for(const t of this.list){if(!t.p){continue}const on=t.p.act===t.a&&!t.a.back&&t.a.t<.62&&!t.p.removed;if(on&&dt>0){t.p.root.updateMatrixWorld(true);t.pts.unshift({a:batSpot(t.p,t.L*.42,new T3.Vector3()),b:batSpot(t.p,t.L,new T3.Vector3()),t:0});if(t.pts.length>TN)t.pts.length=TN}for(const q of t.pts)q.t+=dt;while(t.pts.length&&t.pts[t.pts.length-1].t>.11)t.pts.pop();if(!on&&!t.pts.length){t.p=null;t.m.visible=false;continue}
      const P=t.m.geometry.attributes.position,C=t.m.geometry.attributes.color,n=t.pts.length;t.m.visible=n>1;if(n<2)continue;for(let i=0;i<TN;i++){const q=t.pts[Math.min(i,n-1)],nx=t.pts[Math.min(i+1,n-1)],v=Math.min(1,q.b.distanceTo(nx.b)*7),k=i<n?t.k*v*(1-q.t/.11)**1.5*Math.min(1,i*.6):0;P.setXYZ(i*2,q.a.x,q.a.y,q.a.z);P.setXYZ(i*2+1,q.b.x,q.b.y,q.b.z);C.setXYZ(i*2,0,0,0);C.setXYZ(i*2+1,k,k,k*1.05)}P.needsUpdate=C.needsUpdate=true}}};
const p0s=()=>[player,...people.filter(q=>q.act&&q.act.sw!==undefined)];
