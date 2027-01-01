// Holding things properly: the handle runs through the fist, the wrist and forearm turn to suit, the other hand goes where it belongs, and nothing passes through the body.
// Everything here is in the person's own space: +x their left, +y up, +z forward.
// guns. g: middle of the grip, t: how far the grip leans, y: how far round the side of it the palm sits, f: where the other hand goes, p: that's a second grip, b: middle of the butt, m: how far the muzzle is past the grip
const HGUN={
  Pistol_1:{s:.118,g:[0,.022],t:.16,m:.2},Silenced:{s:.118,g:[0,.022],t:.16,m:.35},Stun:{s:.109,g:[.012,0],t:.4,m:.18},Revolver:{s:.122,g:[.04,0],t:.3,m:.28},
  SMG:{s:.142,g:[.03,-.012],t:.28,f:[-.25,.068],b:[.262,.035],m:.46},Rifle:{s:.153,g:[.032,-.018],t:.3,f:[-.24,.068],b:[.298,.03],m:.6},
  Shotgun_1:{s:.088,g:[.115,.04],t:.32,y:.25,f:[-.27,.05],b:[.392,-.005],m:.83},Sniper:{g:[.066,.082],t:.4,y:.25,f:[-.22,.1],b:[.38,.02],m:.95},
  Launcher:{g:[-.048,-.008],t:.2,f:[-.23,.005],p:1,b:[.1,.045],m:.72},Grenade:{g:[-.03,-.042],t:0,m:0}};
// s: how high the top of the sights is
// things you swing. l: where along the handle the right hand sits, y: how far the middle of the handle is off the line, e: how much of it sticks out behind
const HMEL={Bat:[.015,-.01,.112],Axe:[-.02,-.014,.13],Golf:[-.01,-.011,.133],Katana:[.07,-.012,.165],Machete:[.01,-.006,.11],Crowbar:[-.02,-.01,.129],Hammer:[-.03,-.01,.088],Pipe:[-.03,-.01,.119],Knife:[-.035,-.009,.105]};
const Hold={it:4,bk:0,ap:[-.8,-.65,-.25],cp:[-1,-.2,-.6],cb:[-.325,1.005,.064],cm:[.6,.2,.75],Q:[...Array(12)].map(()=>new T3.Quaternion()),V:[...Array(18)].map(()=>new T3.Vector3()),M:new T3.Matrix4(),E:new T3.Euler(),C:{'-1':new T3.Vector3(-.07,-.034,.002),1:new T3.Vector3(.07,-.034,.002)},O:new T3.Vector3(-.085,-.035,.012),GH:{},caps:[],
  // turning about the length of the arm
  rx:(q,a)=>q.set(Math.sin(a/2),0,0,Math.cos(a/2)),
  gh(n){return this.GH[n]||(this.GH[n]=new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0,0,1),-(HGUN[n].y||0)).multiply(new T3.Quaternion().setFromAxisAngle(new T3.Vector3(1,0,0),Math.PI/2)).multiply(new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0,0,1),-HGUN[n].t)))},
  // put a hand so its closed fist is round the point G. Either a full turn for the hand (Qd), or just the line the handle runs along (d) and the hand picks the easiest way round it
  hand(p,s,G,Qd,d,k,px,py,pz){if(k<.01)return;const B=p.rig.b,o=s<0?10:6,[a,b,c,rel,sw,qh]=this.Q,[f,X,Y,W]=this.V;a.copy(B[o+1].quaternion);b.copy(B[o+2].quaternion);c.copy(B[o+3].quaternion);let tw=0;const T=p.hT=p.hT||{},t0=T[s],old=t0&&tick0-T['t'+s]<4+(p.far||0)?t0[0]:null;
    for(let n=0;n<=this.it;n++){armFK(p,s);
      if(d){f.subVectors(rv[2],rv[1]).normalize();if(!n)this.V[17].set(s,0,0).applyQuaternion(this.turn(p,s,this.Q[11]));X.copy(f).addScaledVector(this.V[17],.45);X.addScaledVector(d,-X.dot(d));if(X.lengthSq()<.01)X.set(0,1,0).addScaledVector(d,-d.y);X.normalize().multiplyScalar(s);Y.crossVectors(d,X);qh.setFromRotationMatrix(this.M.makeBasis(X,Y,d))}else qh.copy(Qd);
      // how far that is from where the forearm is pointing: the forearm rolls, the wrist only bends so far
      rel.copy(rq[3]).invert().multiply(qh);if(rel.w<0)rel.set(-rel.x,-rel.y,-rel.z,-rel.w);tw=2*Math.atan2(rel.x,rel.w);if(tw>Math.PI)tw-=6.2832;else if(tw<-Math.PI)tw+=6.2832;if(old!==null){if(tw-old>Math.PI)tw-=6.2832;else if(tw-old<-Math.PI)tw+=6.2832;if(Math.abs(tw)>3.9)tw-=Math.sign(tw)*6.2832;tw=old+cl(cl(tw,-1.9,1.9)-old,-20*this.dt,20*this.dt)}else tw=cl(tw,-1.9,1.9);sw.copy(this.rx(this.Q[6],-tw)).multiply(rel);if(sw.w<0)sw.set(-sw.x,-sw.y,-sw.z,-sw.w);const an=2*Math.acos(cl(sw.w,-1,1)),lim=.95;if(an>lim)sw.slerp(gI,1-lim/an);
      if(n===this.it)break;qh.copy(rq[3]).multiply(this.rx(this.Q[6],tw)).multiply(sw);W.copy(this.C[s]).applyQuaternion(qh).negate().add(G);reach(p,s,W,1,px,py,pz)}
    (T[s]=T[s]||[0])[0]=tw;T['t'+s]=tick0;B[o+2].quaternion.multiply(this.rx(this.Q[6],tw*.6));B[o+3].quaternion.copy(this.rx(this.Q[6],tw*.4)).multiply(sw);
    if(k<1){for(const[i,q]of[[1,a],[2,b],[3,c]])B[o+i].quaternion.copy(q.slerp(B[o+i].quaternion,k))}},
  // which way a hand is turned right now
  turn(p,s,out){const o=armFK(p,s);return out.copy(rq[3]).multiply(p.rig.b[o+3].quaternion)},
  // the parts of the body things have to stay out of
  body(p,left){const B=p.rig.b,rs=p.rig.rest;gq[0].copy(B[0].quaternion);gp[0].copy(p.rig.Hips.position);for(let i=1;i<20;i++){const k=PARENT[i];gq[i].copy(gq[k]).multiply(B[i].quaternion);gp[i].set(rs[i][0]-rs[k][0],rs[i][1]-rs[k][1],rs[i][2]-rs[k][2]).applyQuaternion(gq[k]).add(gp[k])}
    let n=0;for(const c of CAPS){const j=c[2];if(j>6&&j<10||!left&&j>3&&j<7||p.miss&&p.miss[j])continue;const e=this.caps[n]=this.caps[n]||{a:new T3.Vector3(),b:new T3.Vector3()};n++;e.a.copy(gp[c[0]]);if(c[1]!==null)e.b.copy(gp[c[1]]);else{e.b.set(...c[4]).applyQuaternion(gq[c[0]]).add(gp[c[0]]);e.a.copy(e.b)}e.r=p.rig.cap[j]}this.nc=n},
  // a straight thing through G along d, from t0 to t1, r thick. Ease it out of the body: the far end swings clear, close to the hand the hand moves
  clear(G,d,t0,t1,r,up,max=6){const P=this.V[4],S=this.V[5],T=this.V[6],N=this.V[7];let hit=0;for(let n=0;n<max;n++){let bd=0,bt=0;for(let i=0;i<=8;i++){const t=lerp(t0,t1,i/8);P.copy(G).addScaledVector(d,t);if(up)P.addScaledVector(up,.05);for(let j=0;j<this.nc;j++){const c=this.caps[j];S.subVectors(c.b,c.a);const l=S.lengthSq(),u=l?cl(T.subVectors(P,c.a).dot(S)/l,0,1):0;T.copy(c.a).addScaledVector(S,u).subVectors(P,T);const q=T.length(),e=c.r+r-q;if(e>bd){bd=e;bt=t;N.copy(T).divideScalar(q||1)}}}
      if(bd<.003)break;hit=1;const s=cl((Math.abs(bt)-.06)/.25,0,1)*.8;G.addScaledVector(N,bd*(1-s));if(s>0){d.addScaledVector(N,cl(bd*s/bt,-.6,.6));d.normalize()}}return hit},
  // the turn of a gun pointing along m with u upwards
  aimQ(m,u,out){const[,X,Y,Z]=this.V;X.copy(m).negate();Y.copy(u).addScaledVector(X,-u.dot(X)).normalize();Z.crossVectors(X,Y);return out.setFromRotationMatrix(this.M.makeBasis(X,Y,Z))},
  // the hand is done: fix the thing in it. q: its turn in the hand, (x,y,z): the point on it that sits in the fist
  fix(p,q,x,y,z){const g=p.rig.grip;g.quaternion.copy(q);g.position.set(x,y,z).applyQuaternion(q).negate().add(this.C[-1]);if(p.gun==='Grenade')g.position.y-=.014},
  step(p,w,cy,dt){const n=p.gun;this.dt=dt;if(HMEL[n]&&MEL[n])this.melee(p);else if(HGUN[n])this.gun(p,w,cy)},
  melee(p){const M=MEL[p.gun],[l,hy,he]=HMEL[p.gun],G=this.V[8],d=this.V[9],u=this.V[10],Qw=this.Q[7],Qh=this.Q[8],fp=p.fpv>.4,A=p.act,k=fp&&!A?1:p.batW||0,B=p.rig.b;
    // left to itself it points the way a fist points it: forward and a bit down with the arm hanging
    this.turn(p,-1,Qh);G.copy(this.C[-1]).applyQuaternion(Qh).add(rv[2]);d.set(-.25,0,1).normalize().applyQuaternion(Qh);u.set(-1,0,-.25).applyQuaternion(Qh);if(!fp){d.x-=.28*(1-k);d.normalize();G.x-=.06*(1-k)}
    if(fp&&!A){d.set(-.1,.62,.85).normalize();u.set(0,-.4,.9)}else if(k>.01&&p.hD){d.lerp(p.hD,k);if(d.lengthSq()<.02)d.copy(p.hD);d.normalize();u.lerp(p.batE,k)}
    if(!fp&&!p.rag){this.body(p,!(p.hL>.3));this.clear(G,d,-he-l,M.len-l,.022)}
    this.hand(p,-1,G,null,d,1,-.85,-.5,-.25);if(p.hL>.01){this.V[11].copy(G).addScaledVector(d,p.hTwo-(p.hTwo<0?0:l));this.hand(p,1,this.V[11],null,d,p.hL,.75,-.65,-.1)}
    this.turn(p,-1,Qh);u.addScaledVector(d,-u.dot(d));if(u.lengthSq()<1e-3)u.set(0,1,0).addScaledVector(d,-d.y);u.normalize();this.V[12].crossVectors(d,u);Qw.setFromRotationMatrix(this.M.makeBasis(d,u,this.V[12])).multiply(aL);Qw.premultiply(Qh.invert());this.fix(p,Qw,bA.x*l,hy,bA.z*l);
    const s=Math.sin(p.h),c=Math.cos(p.h);(p.batV=p.batV||new T3.Vector3()).set(d.x*c+d.z*s,d.y,d.z*c-d.x*s);(p.batU=p.batU||new T3.Vector3()).set(u.x*c+u.z*s,u.y,u.z*c-u.x*s)},
  gun(p,w,cy){const n=p.gun,D=HGUN[n],L=LONG[n],GH=this.gh(n),Qg=this.Q[7],Qh=this.Q[8],Qd=this.Q[9],G=this.V[8],m=this.V[9],u=this.V[10],F=this.V[11],fp=p.fpv>.4,sc=p.rig.rest[3][1]/1.323,lo=p.rig.Hips.position.y-.897,free=n!=='Grenade'&&!p.rag&&!p.pedal,rl=free&&p.rlW>.05?p.rlW:0,fr=free&&fp&&p.fpR>.02?p.fpR:0;let k=0;
    const place=()=>{this.turn(p,-1,Qh);G.copy(this.O).applyQuaternion(Qh).add(rv[2]);F.set(D.g[0],D.g[1],0).applyQuaternion(Qg);G.add(F)},right=(q,e=this.ap)=>{Qd.copy(Qg).multiply(this.Q[10].copy(GH).invert());this.hand(p,-1,G,Qd,null,q,...e)},
      // the other hand, on the wood under the barrel or round the second grip. Can't reach that far? Then nearer
      left=q=>{const S=this.V[12];armFK(p,1);S.copy(rv[0]);const fx=D.f[0],a=p.rig.rest;let t=1;for(;t>.45;t-=.08){F.set(lerp(D.g[0],fx,t)-D.g[0],D.f[1]-D.g[1],0).applyQuaternion(Qg).add(G);if(F.distanceTo(S)<.6*sc)break}if(D.p){Qd.copy(Qg).multiply(this.Q[10].copy(GH).invert());m.set(0,0,1).applyQuaternion(Qd);this.hand(p,1,F,null,m,q,.65,-.8,-.1)}else{m.set(-1,0,0).applyQuaternion(Qg);this.hand(p,1,F,null,m,q,.6,-.85,-.1)}};
    // not aiming: across the waist, butt by the hip
    if(free&&L&&cy>.02&&!(rl>.98)){const sw=Math.sin(p.ph*12.566)*.012*p.loco,sx=Math.sin(p.ph*6.283)*.012*p.loco;
      if(D.p){armFK(p,-1);m.set(.1,.16+sw,1).normalize();this.aimQ(m,u.set(0,1,0),Qg);G.copy(rv[0]);G.y+=.125;F.set(D.g[0]-D.b[0],D.g[1]-D.b[1],0).applyQuaternion(Qg);G.add(F)}
      else{m.set(this.cm[0]+sx,this.cm[1]+sw,this.cm[2]).normalize();u.set(.2,.8,.5);G.set(this.cb[0]+sx,this.cb[1]*sc+lo+sw*.6,this.cb[2]).addScaledVector(m,D.b[0]-D.g[0]);this.body(p,false);this.clear(G,m,D.g[0]-D.b[0]-.01,D.m,.035,u);this.aimQ(m,u,Qg)}
      right(cy,D.p?this.ap:this.cp);left(cy);k=cy}
    if(rl){const z=p.rlT;Qg.setFromEuler(this.E.set(z*rl,Math.PI/2+.35*rl,-.35*rl,'YXZ'));place();
      if(L&&!D.p){m.set(-1,0,0).applyQuaternion(Qg);u.set(0,1,0).applyQuaternion(Qg);F.copy(G);this.body(p,false);if(this.clear(G,m,D.g[0]-D.b[0],D.m,.035,u)){this.aimQ(m,u,Qg);armFK(p,1);F.sub(G).negate().multiplyScalar(rl).add(rv[2]);reach(p,1,F,1,.75,-.75,-.05)}}
      right(Math.max(rl,w));k=1}
    else if(fr){const z=p.fpE;Qg.setFromEuler(this.E.set(z[0]*fr,Math.PI/2+z[1]*fr,-p.aimP-z[2]*fr,'YXZ'));place();right(1);if(L&&!(p.rel>0))left(1);k=1}
    else if(free&&w>.02){Qg.setFromEuler(this.E.set(0,Math.PI/2,-p.aimP-(p.rc?p.rc[2]:0),'YXZ'));place();
      // butt in the shoulder, not through it. A tube goes over the top
      if(L&&!fp){armFK(p,-1);const kb=(p.rc?p.rc[0]*.2:0)-this.bk;m.set(-1,0,0).applyQuaternion(Qg);G.copy(rv[0]);if(D.p)G.y+=.125;else{G.addScaledVector(m,.095-kb);G.x+=.035;G.y+=.01}F.set(D.g[0]-D.b[0],D.g[1]-D.b[1],0).applyQuaternion(Qg);G.add(F)}
      // down the sights: the top of them just under the middle of your eye
      if(fp&&p.ads>.02&&D.s){const e=kE.setFromMatrixPosition(p.rig.Head.matrixWorld),ex=e.x-p.x,ez=e.z-p.z,sh=Math.sin(p.h),ch=Math.cos(p.h),cp=Math.cos(p.fpP),sp=Math.sin(p.fpP),y=-.014-(D.s-D.g[1]),z=(L?.36:.47)-(p.rc?p.rc[0]*.4:0);F.set(ex*ch-ez*sh+(p.adsX||0),e.y-p.y+.1+y*cp+z*sp+(p.adsY||0),ex*sh+ez*ch+.1+z*cp-y*sp);G.lerp(F,p.ads)}
      right(w);if(L)left(w);else{const q=this.V[13],X=this.V[14],Y=this.V[15],Z=this.V[16];m.set(-1,0,0).applyQuaternion(Qg);Z.set(-Math.sin(D.t),Math.cos(D.t),0).applyQuaternion(Qg);X.copy(m).addScaledVector(Z,-m.dot(Z)).normalize();
        // fingers over fingers: palm against the far side of the grip
        Y.crossVectors(Z,X);Qd.setFromRotationMatrix(this.M.makeBasis(X,Y,Z));q.copy(G).addScaledVector(Y,.022).addScaledVector(m,.022).addScaledVector(Z,-.018);this.hand(p,1,q,Qd,null,w,.7,-.8,-.1)}k=Math.max(k,w)}
    this.turn(p,-1,Qh);if(k>.3){Qd.copy(Qh).invert().multiply(Qg);this.Q[10].copy(GH).slerp(Qd,Math.min(1,k*1.4));this.fix(p,this.Q[10],D.g[0],D.g[1],0);return}
    // hanging at your side: keep the barrel off your leg
    if(k<.02&&!p.rag&&!p.pedal){const b=n==='Grenade';Qg.copy(Qh).multiply(GH);m.set(-1,0,0).applyQuaternion(Qg);G.copy(this.C[-1]).applyQuaternion(Qh).add(rv[2]);u.set(0,1,0).applyQuaternion(Qg);this.body(p,true);if(this.clear(G,m,b?0:L?D.g[0]-D.b[0]:-.02,b?.01:D.m,b?.05:L?.035:.024,b?null:u))this.aimQ(m,u,Qg);right(1,[-.5,-.1,-1])}
    this.fix(p,GH,D.g[0],D.g[1],0)}};
