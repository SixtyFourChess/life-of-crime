// Taking things off people. The body's own mesh is sliced where the blade went through, both ends get a proper inside, and what comes off is a thing of its own that falls, rolls and stays there.
// Everything here is worked out in the body's rest pose (arms straight out, legs straight down), so it holds whatever they were doing at the time.
const LIMBS={
  armL:{b:[7,8,9],pt:[3,4,5,17],cap:[4,5,6],end:[.17,-.01,.02],side:1,part:'arm',min:.08,out:.03,e:[[0,1,0],[0,0,1]],r:.036},
  armR:{b:[11,12,13],pt:[6,7,8,18],cap:[7,8,9],end:[-.17,-.01,.02],side:2,part:'arm',min:.08,out:.03,e:[[0,1,0],[0,0,1]],r:.036},
  legL:{b:[14,15,16],pt:[9,10,11,15],cap:[10,11,12],end:[0,-.06,.16],side:1,part:'leg',min:.16,out:-.03,e:[[1,0,0],[0,0,1]],r:.05},
  legR:{b:[17,18,19],pt:[12,13,14,16],cap:[13,14,15],end:[0,-.06,.16],side:2,part:'leg',min:.16,out:-.03,e:[[1,0,0],[0,0,1]],r:.05},
  head:{b:[4,5],pt:[2],cap:[0],end:[0,.2,.02],side:0,part:'head',e:[[1,0,0],[0,0,1]],r:.055}};
const LIMBOF=b=>b===4||b===5?'head':b>6&&b<10?'armL':b>10&&b<14?'armR':b>13&&b<17?'legL':b>16?'legR':b===6?'armL':b===10?'armR':null;
// how likely each blade is to go all the way through: a limb, a neck
const SEVER={Katana:[1,1],Axe:[.9,.75],Machete:[.65,.35]};
const mixW=new Float32Array(20);
const Gore={limbs:[],jets:[],MAX:44,
  // where along the limb the cut really goes, and at what angle. A blade that runs along an arm still comes out across it
  plane(p,key,at,n){const L=LIMBS[key],rs=p.rig.rest,A=new T3.Vector3(...rs[L.b[0]]),a=new T3.Vector3(),C=new T3.Vector3();let al=0;
    if(key==='head'){a.set(0,1,0);C.set(rs[5][0],rs[4][1]+(rs[5][1]-rs[4][1])*.45,(rs[4][2]+rs[5][2])/2)}
    else{a.set(...rs[L.b[2]]).sub(A);const len=a.length();a.divideScalar(len);al=cl(C.copy(at).sub(A).dot(a),L.min,len+L.out);const k=al<new T3.Vector3(...rs[L.b[1]]).distanceTo(A)?0:1;C.copy(A).addScaledVector(a,al);L.k=k}
    const N=n?n.clone().normalize():a.clone();if(N.dot(a)<0)N.negate();const lim=key==='head'?.94:.8,c=N.dot(a);if(c<lim){N.addScaledVector(a,-c);if(N.lengthSq()<1e-6)N.copy(a);else N.normalize().multiplyScalar(Math.sqrt(1-lim*lim)).addScaledVector(a,lim)}return{C,N:N.normalize(),al}},
  // split one mesh in two along the plane, only through the limb it belongs to. Gives back what stays and what goes
  carve(g,key,C,N,kind,tq){const L=LIMBS[key],A=g.attributes,P=A.position.array,J=A.skinIndex.array,W=A.skinWeight.array,U=A.uv.array,NM=A.normal.array,FI=A.fist.array,CT=A.cut&&A.cut.array,n=P.length/3,ix=g.index.array,own=new Float32Array(n),sd=new Float32Array(n),head=key==='head';
    for(let i=0;i<n;i++){let m=0,h=0;for(let k=0;k<4;k++){const w=W[i*4+k]/255,b=J[i*4+k];if(L.b.includes(b))m+=w;if(b===5)h+=w}own[i]=m;let d=(P[i*3]-C.x)*N.x+(P[i*3+1]-C.y)*N.y+(P[i*3+2]-C.z)*N.z;if(head&&(h>.86||h>.08&&Math.hypot(P[i*3]-C.x,P[i*3+2]-C.z)>.082)){d=Math.max(d,.004);own[i]=1}sd[i]=Math.abs(d)<1e-5?1e-5:d}
    const E=[],ec=new Map(),mid=(a,b)=>{const k=a<b?a*n+b:b*n+a;let e=ec.get(k);if(e===undefined){e=n+E.length;const t=sd[a]/(sd[a]-sd[b]);E.push({a,b,t});ec.set(k,e)}return e},keep=[],cut=[],seg=[],min=head?.3:.35;
    for(let i=0;i<ix.length;i+=3){const v=[ix[i],ix[i+1],ix[i+2]];if(own[v[0]]<min||own[v[1]]<min||own[v[2]]<min){keep.push(...v);continue}const s=v.map(q=>sd[q]>0),c=s[0]+s[1]+s[2];if(c===3){cut.push(...v);continue}if(!c){keep.push(...v);continue}
      const o=c===1?s.indexOf(true):s.indexOf(false),a=v[o],b=v[(o+1)%3],d=v[(o+2)%3],x=mid(a,b),y=mid(a,d),one=c===1?cut:keep,two=c===1?keep:cut;one.push(a,x,y);two.push(x,b,d,x,d,y);seg.push(x,y)}
    if(!cut.length||!seg.length)return null;
    // hair hanging past the neck isn't part of it
    if(head)for(let i=seg.length-2;i>=0;i-=2){const f=s=>{const e=E[s-n],x=lerp(P[e.a*3],P[e.b*3],e.t)-C.x,z=lerp(P[e.a*3+2],P[e.b*3+2],e.t)-C.z;return Math.hypot(x,z)>.082};if((f(seg[i])||f(seg[i+1]))&&seg.length>8)seg.splice(i,2)}
    // the inside: every bit of the edge joined to the middle, once facing each way
    const M=new T3.Vector3(),pv=(id,o)=>{const e=E[id-n];return o.set(lerp(P[e.a*3],P[e.b*3],e.t),lerp(P[e.a*3+1],P[e.b*3+1],e.t),lerp(P[e.a*3+2],P[e.b*3+2],e.t))},ts=new Float32Array(20);
    for(const s of seg){M.add(pv(s,v1));const e=E[s-n],k=e.t<.5?e.a:e.b;for(let j=0;j<4;j++)ts[J[k*4+j]]+=W[k*4+j]}M.divideScalar(seg.length);
    // some bodies have no skin where the clothes cover it, so the edge doesn't go all the way round. Find the gap and carry it on across
    const f1=v3.set(...L.e[0]).addScaledVector(N,-v3.dot(N)).normalize().clone(),f2=new T3.Vector3().crossVectors(N,f1),ang=[];const O0=head?new T3.Vector3(C.x,C.y,C.z):M;for(const s of seg){pv(s,v1).sub(O0);const x=v1.dot(f1),y=v1.dot(f2);ang.push([Math.atan2(y,x),Math.hypot(x,y),v1.dot(N)])}
    ang.sort((a,b)=>a[0]-b[0]);const gap=[];for(let i=0;i<ang.length;i++){const a=ang[i],b=ang[(i+1)%ang.length],w=(b[0]-a[0]+(i===ang.length-1?Math.PI*2:0));if(w>.75){const m=Math.max(2,Math.ceil(w/.35)),row=[];for(let z=0;z<=m;z++){const t=z/m,r=lerp(a[1],b[1],t),h=a[0]+w*t;row.push(O0.clone().addScaledVector(f1,Math.cos(h)*r).addScaledVector(f2,Math.sin(h)*r).addScaledVector(N,lerp(a[2],b[2],t)))}gap.push(row)}}if(gap.length)M.copy(O0);
    const top=[...ts.keys()].sort((a,b)=>ts[b]-ts[a]).slice(0,4),tw=top.reduce((a,b)=>a+ts[b],0)||1,cw=top.map(b=>Math.round(ts[b]/tw*255));cw[0]+=255-cw.reduce((a,b)=>a+b,0);
    const e1=new T3.Vector3(...L.e[0]).applyQuaternion(tq),e2=new T3.Vector3(...L.e[1]).applyQuaternion(tq),lid=(list,sgn)=>{const cc=n+E.length;E.push({mid:1,sgn,a:E[seg[0]-n].a});const rim=new Map(),r=id=>{let q=rim.get(id);if(q===undefined){q=n+E.length;E.push({...E[id-n],lid:1,sgn});rim.set(id,q)}return q};
      for(let i=0;i<seg.length;i+=2){const a=pv(seg[i],v1),b=pv(seg[i+1],v2);v3.subVectors(a,M).cross(v4.subVectors(b,M));const f=v3.dot(N)*sgn>0;list.push(cc,r(seg[f?i:i+1]),r(seg[f?i+1:i]))}
      const a0=E[seg[0]-n].a,put=(at,rim)=>{E.push({mid:1,sgn,a:a0,at,rim});return n+E.length-1};for(const row of gap){const up=row.map(q=>put(q,.6)),dn=row.map(q=>put(q.clone().addScaledVector(N,-sgn*.05),.5));for(let i=0;i<row.length-1;i++){const x=[cc,up[i],up[i+1],up[i],dn[i],dn[i+1],up[i],dn[i+1],up[i+1]];if(sgn<0)for(let z=0;z<9;z+=3){const s=x[z+1];x[z+1]=x[z+2];x[z+2]=s}list.push(...x)}}};lid(keep,1);lid(cut,-1);
    const K=head?0:L.k,last=head?4:L.b[K],past=head?[5]:L.b.slice(K+1),first=head?5:L.b[K],held=head?[5]:L.b.slice(K);
    // an end that's been cut stops following the joint that went with it
    const make=(list,stay)=>{const map=new Int32Array(n+E.length).fill(-1),ids=[],I=new Uint16Array(list.length);for(let i=0;i<list.length;i++){let k=map[list[i]];if(k<0){k=map[list[i]]=ids.length;ids.push(list[i])}I[i]=k}
      const m=ids.length,p=new Float32Array(m*3),nm=new Int8Array(m*3),uv=new Uint16Array(m*2),j=new Uint8Array(m*4),w=new Uint8Array(m*4),fi=new Int8Array(m*4),ct=new Float32Array(m*4),FA=A.face&&A.face.array,fa=FA&&new FA.constructor(m*4);
      for(let i=0;i<m;i++){const id=ids[i];if(id<n){for(let k=0;k<3;k++){p[i*3+k]=P[id*3+k];nm[i*3+k]=NM[id*3+k]}for(let k=0;k<4;k++){j[i*4+k]=J[id*4+k];w[i*4+k]=W[id*4+k];fi[i*4+k]=FI[id*4+k];if(FA)fa[i*4+k]=FA[id*4+k];if(CT)ct[i*4+k]=CT[id*4+k]}uv[i*2]=U[id*2];uv[i*2+1]=U[id*2+1];continue}
        const e=E[id-n],k0=e.mid?e.a:e.t<.5?e.a:e.b,q=e.at?v1.copy(e.at):e.mid?v1.copy(M):pv(id,v1);p[i*3]=q.x;p[i*3+1]=q.y;p[i*3+2]=q.z;for(let k=0;k<4;k++){j[i*4+k]=top[k];w[i*4+k]=cw[k];fi[i*4+k]=e.mid?0:FI[k0*4+k]}
        if(!e.mid){const s=mixW;s.fill(0);for(let k=0;k<4;k++){s[J[e.a*4+k]]+=W[e.a*4+k]*(1-e.t);s[J[e.b*4+k]]+=W[e.b*4+k]*e.t}let sum=0;for(let k=0;k<4;k++){let b=0;for(let z=1;z<20;z++)if(s[z]>s[b])b=z;j[i*4+k]=b;const v=Math.round(s[b]);w[i*4+k]=v;sum+=v;s[b]=0}w[i*4]+=255-sum}
        if(e.mid||e.lid){nm[i*3]=N.x*127*e.sgn;nm[i*3+1]=N.y*127*e.sgn;nm[i*3+2]=N.z*127*e.sgn;v2.subVectors(q,M);ct[i*4]=v2.dot(e1);ct[i*4+1]=v2.dot(e2);ct[i*4+2]=10+kind;ct[i*4+3]=e.at?e.rim:e.mid?0:1;uv[i*2]=U[k0*2];uv[i*2+1]=U[k0*2+1]}
        else{for(let k=0;k<3;k++)nm[i*3+k]=lerp(NM[e.a*3+k],NM[e.b*3+k],e.t);for(let k=0;k<2;k++)uv[i*2+k]=lerp(U[e.a*2+k],U[e.b*2+k],e.t);if(CT)for(let k=0;k<4;k++)ct[i*4+k]=CT[k0*4+k]}}
      for(let i=0;i<m*4;i++)if(w[i]){if(stay){if(past.includes(j[i]))j[i]=last}else if(!held.includes(j[i]))j[i]=first}const o=new T3.BufferGeometry();o.setAttribute('position',new T3.BufferAttribute(p,3));o.setAttribute('normal',new T3.BufferAttribute(nm,3,true));o.setAttribute('uv',new T3.BufferAttribute(uv,2,true));o.setAttribute('skinIndex',new T3.BufferAttribute(j,4));o.setAttribute('skinWeight',new T3.BufferAttribute(w,4,true));o.setAttribute('fist',new T3.BufferAttribute(fi,4,true));o.setAttribute('cut',new T3.BufferAttribute(ct,4));if(FA)o.setAttribute('face',new T3.BufferAttribute(fa,4,A.face.normalized));if(g.faceI)o.faceI=g.faceI;o.setIndex(new T3.BufferAttribute(I,1));o.boundingSphere=g.boundingSphere;return o};
    return{keep:make(keep,1),cut:make(cut,0),M}},
  // the geometry half of it. Also used to put somebody back the way they were
  open(p,key,C,N,al){const L=LIMBS[key],R0=p.rig;if((p.gone1||(p.gone1={}))[key]!==undefined&&(key==='head'||p.gone1[key]<=al+.03))return null;const kind=key==='head'?3:L.part==='arm'?(L.k?2:1):L.k?5:4,bi=key==='head'?4:L.b[L.k],T=skinAt(p,bi),Cb=C.clone().sub(v1.set(...R0.rest[bi])).applyMatrix4(T.m),Nb=N.clone().applyQuaternion(T.q),a=this.carve(R0.near,key,Cb,Nb,kind,T.q);if(!a)return null;const b=R0.far?this.carve(R0.far,key,Cb,Nb,kind,T.q):null;
    const o=p.ownGeo;p.ownGeo=[a.keep];R0.near=a.keep;if(R0.far){R0.far=b?b.keep:a.keep;if(b)p.ownGeo.push(b.keep)}if(o)for(const g of o)g.dispose();R0.mesh.geometry=p.lo?R0.far||R0.near:R0.near;p.skV=null;p.skT=-1;p.gone1[key]=al;(p.cuts||(p.cuts=[])).push({key,C:C.clone(),N:N.clone(),al,k:L.k});
    const miss=p.miss||(p.miss={}),lost=p.lost||(p.lost={}),rs=R0.rest;if(key==='head'){miss[0]=1;lost[2]=1}else{const j=[...L.b.map(i=>new T3.Vector3(...rs[i])),new T3.Vector3(...rs[L.b[2]]).add(v1.set(...L.end))],d=[0];for(let i=1;i<4;i++)d.push(d[i-1]+j[i].distanceTo(j[i-1]));for(let i=0;i<3;i++)if(al<d[i]+(d[i+1]-d[i])*.45)miss[L.cap[i]]=1;for(let i=1;i<4;i++)if(d[i]>al+.02)lost[L.pt[i]]=1}
    return{near:a.cut,far:b&&b.cut,M:a.M}},
  // soaked all round the end of it, for both halves: they share the same marks
  soak(p,bone,M){const u=ownSkin(p);if(!u)return;const i=slotFor(u,M.x,M.y,M.z),b=p.rig.b[bone],n=v5.set(0,0,1);u.uWd.value[i].set(M.x,M.y,M.z,.02);u.uWo.value[i].set(0,0,1,0);u.uWa.value[i].set(0,0,0,1.01+Math.random()*.9);const bq=skinAt(p,bone).q;downFor2(b,n,wC).applyQuaternion(bq);u.uWg.value[i].set(wC.x,wC.y,wC.z,0);stains.push({v:u.uWd.value[i],g:u.uWg.value[i],n:n.clone(),nb:n.clone().applyQuaternion(bq),bq,b,r:R(.125,.16),L:R(.2,.34),t:0,k:R(.7,1.1)})},
  // at: where it was hit, in the world. n: which way the cut faces, in the world. v: which way the piece goes
  sever(p,key,at,n,v,o={}){if(!Blood.on||p.removed||p===player||!LIMBS[key]||!p.rig||!FOLK.man[p.look])return false;const L=LIMBS[key],B=p.rig.b,rs=p.rig.rest;p.root.updateMatrixWorld(true);
    let bone=o.bone??L.b[0];if(!L.b.includes(bone))bone=L.b[0];B[bone].getWorldQuaternion(qa).invert();const c=B[bone].worldToLocal(at.clone()).add(v1.set(...rs[bone])),nn=n?n.clone().applyQuaternion(qa):null,pl=this.plane(p,key,c,nn);
    const u=ownSkin(p),cut=u&&this.open(p,key,pl.C,pl.N,pl.al);if(!cut)return false;
    const sb=key==='head'?4:L.b[L.k],sq=pl.C.clone().sub(v1.set(...rs[sb])),sw=B[sb].localToWorld(sq.clone()),sn=pl.N.clone().applyQuaternion(B[sb].getWorldQuaternion(new T3.Quaternion())).normalize(),vel=v||new T3.Vector3();
    this.piece(p,key,cut,pl,sb,sw,vel,o);
    if(!o.quiet){this.soak(p,sb,cut.M);this.jets.push({b:B[sb],p,q:sq,n:pl.N.clone(),t:0,ph:0,life:key==='head'?7:L.part==='leg'?14:11,z:key==='head'?1.25:1});bleed(sw.x,sw.y,sw.z,vel.x||sn.x,.2,vel.z||sn.z,16);for(let i=0;i<8;i++)puff(sw.x,sw.y,sw.z,vel.x*R(.3,1)+R(-1.4,1.4),R(.4,2.8),vel.z*R(.3,1)+R(-1.4,1.4),R(.005,.013),R(.8,1.5),any([0x4a0509,0x6b0d10,0x3a0407]),0,10);Snd.at=[sw.x,sw.z];Snd.play('flesh',1);Snd.play('chop',.8,{at:.02,rate:.8})}
    this.maim(p,key,sb,sq,o);return true},
  // what comes off: the same person's skin and clothes, held in the shape it was in
  piece(p,key,cut,pl,sb,sw,vel,o){const L=LIMBS[key],src=p.rig,root=makePerson(p.look),rg=root.rig,mt=tintMat(p.look,{}),u0=src.mesh.material.u;for(const k in mt.u)mt.u[k]=u0[k];rg.mesh.geometry=cut.near;rg.mesh.material=mt;for(let i=0;i<20;i++){rg.b[i].quaternion.copy(src.b[i].quaternion);rg.b[i].scale.copy(src.b[i].scale)}rg.Hips.position.copy(src.Hips.position);
    for(const i of L.b)if(key==='head'?i===5:i>=L.b[L.k])for(const m of[...src.b[i].children])if(!m.isBone&&m!==src.grip)rg.b[i].add(m);
    root.matrixAutoUpdate=false;root.matrix.copy(p.root.matrixWorld);root.updateMatrixWorld(true);scene.add(root);
    const X=[sw.clone()],r=[L.r],w=(i,x,y,z)=>src.b[i].localToWorld(new T3.Vector3(x,y,z));if(key==='head'){X.push(w(5,0,.2,.02),w(5,.075,.1,.02),w(5,-.075,.1,.02),w(5,0,.085,.105),w(5,0,.12,-.075));r.push(.02,.015,.015,.012,.02)}
    else{X.push(w(L.b[2],...L.end));r.push(L.part==='leg'?.03:.02);const Y=v1.subVectors(X[1],X[0]).normalize(),Z=v2.set(Math.abs(Y.y)<.8?0:1,Math.abs(Y.y)<.8?1:0,0).cross(Y).normalize(),m=X[0].clone().lerp(X[1],.45);X.push(m.clone().addScaledVector(Z,.03),m.clone().addScaledVector(Z,-.03));r.push(L.r*.75,L.r*.75);for(let i=L.k+1;i<3;i++){X.push(w(L.b[i],0,0,0));r.push(L.r*.85)}}
    const S=[];for(let i=0;i<X.length;i++)for(let j=i+1;j<X.length;j++)S.push([i,j,Math.max(.01,X[i].distanceTo(X[j]))]);const pv=p.rag?p.rag.x[1]:null,po=p.rag?p.rag.o[1]:null,bx=pv?(pv.x-po.x)*HZ:0,bz=pv?(pv.z-po.z)*HZ:0,up=o.up??(key==='head'?R(1.6,2.6):R(.7,1.7)),sp=X.map(()=>[R(-.7,.7),R(-.5,.9),R(-.7,.7)]);
    const q={key,look:p.look,root,rig:rg,geo:[cut.near,cut.far].filter(Boolean),near:cut.near,far:cut.far,X,r,S,O:X.map((x,i)=>new T3.Vector3(x.x-(vel.x+bx+sp[i][0])*DT,x.y-(up+sp[i][1])*DT,x.z-(vel.z+bz+sp[i][2])*DT)),m0:root.matrix.clone(),t:0,still:0,acc:0,drip:0};q.b0=this.frame(q,new T3.Matrix4()).invert();this.limbs.push(q);
    this.jets.push({b:rg.b[sb],q:pl.C.clone().sub(v1.set(...src.rest[sb])),n:pl.N.clone().negate(),t:0,ph:0,life:4,z:.4,limb:q});while(this.limbs.length>this.MAX)this.drop(this.limbs[0])},
  frame(q,m){const X=q.X;v1.subVectors(X[1],X[0]).normalize();v2.subVectors(X[2],X[3]);v2.addScaledVector(v1,-v2.dot(v1)).normalize();v3.crossVectors(v2,v1);m.makeBasis(v2,v1,v3);m.elements[12]=X[0].x;m.elements[13]=X[0].y;m.elements[14]=X[0].z;return m},
  drop(q){const i=this.limbs.indexOf(q);if(i>=0)this.limbs.splice(i,1);scene.remove(q.root);q.rig.mesh.skeleton.dispose();q.rig.mesh.material.dispose();for(const g of q.geo)g.dispose();q.gone=1},
  // what losing it does to them
  maim(p,key,bone,at,o){const L=LIMBS[key];p.bled=1;if(L.part==='arm'){p.armHurt=(p.armHurt||0)|L.side;if(L.side===2){if(p.state!=='dead')letDrop(p);p.hold(null);p.prop=null;p.wep=null;p.disarm=true}}
    if(L.part==='leg'){p.legHurt=(p.legHurt||0)|L.side;p.noLeg=1;p.crawl=1;if(p.kind!=='civ'){p.disarm=true;p.wep=null;p.hold(null)}}
    if(p.state==='dead'||o.quiet)return;p.phone=p.sit=0;if(key==='head')return;p.pain=30;p.painT=0;p.painN=undefined;p.brave=false;p.wnd={part:L.part,bone,at:at.clone()};p.bleed=99;p.bleedR=Math.max(p.bleedR||0,L.part==='leg'?4.6:3.2)},
  // did the edge go through something on its way to where it stopped? A hanging arm is in front of the ribs
  through(q,at,hit){const k0=LIMBOF(hit.bone);if(k0)return{key:k0,at:hit.point,bone:hit.bone};const len=MEL[player.gun].len;let b=null;const try1=(key,bone,a,c,rad)=>{v3.subVectors(c,a);const l=v3.lengthSq();for(let i=2;i<=10;i++){batSpot(player,len*i/10,v4);const t=l?cl(v5.subVectors(v4,a).dot(v3)/l,0,1):0,d=v5.copy(a).addScaledVector(v3,t).distanceTo(v4)-rad;if(d<.05&&(!b||d<b.d))b={d,key,bone,at:v5.clone()}}};
    const w=i=>new T3.Vector3().setFromMatrixPosition(q.rig.b[i].matrixWorld),ms=q.miss||{};for(const key of['armL','armR','legL','legR']){const L=LIMBS[key];for(let i=0;i<2;i++)if(!ms[L.cap[i]])try1(key,L.b[i],w(L.b[i]),w(L.b[i+1]),q.rig.cap[L.cap[i]])}if(!ms[0])try1('head',4,w(4),w(5),.05);return b},
  // a blade has just landed. Says what came off, if anything did
  slash(q,at,hit){const S=SEVER[player.gun];if(!S||!hit||q===player)return null;const c=this.through(q,at,hit);if(!c||Math.random()>S[c.key==='head'?1:0]*(Kit.tired?.7:1))return null;
    const V0=player.batV,U0=player.batU;let n=null,v=new T3.Vector3(Math.sin(player.h),0,Math.cos(player.h));if(V0&&U0){n=new T3.Vector3().crossVectors(V0,U0);if(n.lengthSq()<.01)n=null;v.copy(U0).multiplyScalar(1.5).addScaledVector(V0,.5);v.y=0}return this.sever(q,c.key,c.at,n,v,{bone:c.bone})?c.key:null},
  // a shotgun right up against somebody
  shot(p,a){if(!a.hit||p===player||dist(p,player)>5)return;const key=LIMBOF(a.hit.bone);if(!key||a.n<(key==='head'?6:4)||Math.random()<.25)return;const d=a.hit.dir;this.sever(p,key,a.hit.point,null,new T3.Vector3(d.x*3.4,0,d.z*3.4),{bone:a.hit.bone})},
  // next to something when it went up
  blast(p,x,z,r,k){if(p===player||r>3.6*k||!p.rig)return;const f=1-r/(3.6*k);for(const key in LIMBS)if(Math.random()<f*(key==='head'?.35:.6)){const L=LIMBS[key],b=L.b[key==='head'?0:Math.random()<.6?0:1],at=p.rig.b[b].localToWorld(new T3.Vector3(key==='armL'?.1:key==='armR'?-.1:0,L.part==='leg'?-.2:0,0));this.sever(p,key,at,null,new T3.Vector3((p.x-x)/r*R(3,7)+R(-2,2),0,(p.z-z)/r*R(3,7)+R(-2,2)),{bone:b,up:R(3,6)})}},
  // still in one piece? Put away in a car boot and taken out again, they shouldn't be
  pack(p){const u=p.rig.mesh.material.u,o={cuts:p.cuts};if(u&&u.uWn.value){o.n=u.uWn.value;for(const k of['uWd','uWo','uWg','uWa'])o[k]=u[k].value.map(v=>v.clone())}return o},
  unpack(p,o){if(!o)return;const u=ownSkin(p);if(u&&o.n){u.uWn.value=o.n;for(const k of['uWd','uWo','uWg','uWa'])o[k].forEach((v,i)=>u[k].value[i].copy(v))}for(const c of o.cuts||[]){const L=LIMBS[c.key];L.k=c.k;const g=this.open(p,c.key,c.C,c.N,c.al);if(g){g.near.dispose();if(g.far)g.far.dispose();this.maim(p,c.key,L.b[0],c.C,{quiet:1})}}},
  step(dt){const o=pos();for(const p of people)if(p.noLeg&&!p.crawl&&p.state!=='dead'){p.crawl=1;p.legHurt=p.legHurt||1;if(!p.rag&&!p.entering)p.drop(0,0,0,R(1.5,2.5),{tone:.5,support:0})}
    for(let i=this.limbs.length;i--;){const q=this.limbs[i],d=Math.hypot(q.X[0].x-o.x,q.X[0].z-o.z);if(d>150&&!(Cellar.in&&q.X[0].x<1500)){this.drop(q);continue}const g=d>24&&q.far?q.far:q.near;if(q.rig.mesh.geometry!==g)q.rig.mesh.geometry=g;q.root.visible=d<110;q.rig.mesh.castShadow=d<45;this.fall(q,dt)}
    this.spray(dt)},
  fall(q,dt){const X=q.X,O=q.O,n=X.length;q.t+=dt;
    // you can kick it along
    if(!player.rag&&!G.car&&player.sp>.6)for(let i=0;i<n;i++){const dx=X[i].x-player.x,dz=X[i].z-player.z,l=Math.hypot(dx,dz)||.01;if(l<.26&&X[i].y<player.y+.4){const f=(.26-l)*.3/l;X[i].x+=dx*f;X[i].z+=dz*f;q.still=0}}
    for(const c of cars){if(c.speed<2||Math.abs(c.x-X[0].x)>4||Math.abs(c.z-X[0].z)>4)continue;const s=Math.sin(c.h),k=Math.cos(c.h),x=X[0].x-c.x,z=X[0].z-c.z;if(Math.abs(x*s+z*k)<c.L&&Math.abs(-x*k+z*s)<c.W&&!(q.run>G.time)){q.run=G.time+.6;q.still=0;for(let i=0;i<n;i++){O[i].x-=c.vx*.35*DT;O[i].z-=c.vz*.35*DT;O[i].y-=R(.4,1.4)*DT}}}
    if(q.still>.6)return;q.acc=Math.min(q.acc+dt,.06);let mv=0;while(q.acc>=DT){q.acc-=DT;mv=0;for(let i=0;i<n;i++){const x=X[i],p=O[i],vx=(x.x-p.x)*.9985,vy=(x.y-p.y)*.9985,vz=(x.z-p.z)*.9985;mv=Math.max(mv,Math.abs(vx)+Math.abs(vy)+Math.abs(vz));p.copy(x);x.x+=cl(vx,-.2,.2);x.y+=cl(vy,-.2,.2)-.00082;x.z+=cl(vz,-.2,.2)}
      for(let it=0;it<6;it++){for(const[a,b,l]of q.S){const p=X[a],s=X[b],dx=s.x-p.x,dy=s.y-p.y,dz=s.z-p.z,d=Math.hypot(dx,dy,dz)||1e-4,f=(d-l)/d*.5;p.x+=dx*f;p.y+=dy*f;p.z+=dz*f;s.x-=dx*f;s.y-=dy*f;s.z-=dz*f}
        for(let i=0;i<n;i++){const x=X[i],p=O[i],rp=rampAt(x.x,x.z),g0=groundY(x.x,x.z),g=(rp>g0&&x.y>rp-.5?rp:g0)+q.r[i];if(x.y<g){const dep=g-x.y,vy=x.y-p.y;x.y=g;const tx=x.x-p.x,tz=x.z-p.z,t=Math.hypot(tx,tz);if(t>1e-6){const f=Math.min(1,(dep*.3+.00018)/t);x.x-=tx*f;x.z-=tz*f}if(it===5){if(vy<-.012&&!(q.thud>G.time)){q.thud=G.time+.2;Snd.at=[x.x,x.z];Snd.play('soft',cl(-vy*22,.2,.9)*Snd.near(Math.hypot(x.x-player.x,x.z-player.z),30));if(q.t<9)splat(x.x,x.z,R(.05,.11))}p.y=x.y+vy*(vy<-.02?.22:0)}}
          if(it===5){const h=pushOut3(x,q.r[i]);if(h){const v=(x.x-p.x)*h.x+(x.z-p.z)*h.z;if(v<0){p.x+=h.x*v*1.2;p.z+=h.z*v*1.2}}}}}
      if(mv<.0022)q.still+=DT;else q.still=0}
    if(!isFinite(X[0].x+X[1].y)){this.drop(q);return}
    // it leaves a trail while it rolls, and a puddle where it stops
    const gy=groundY(X[0].x,X[0].z);if(q.t<7&&X[0].y<gy+.16){if(!q.lt||Math.hypot(X[0].x-q.lt.x,X[0].z-q.lt.z)>.14){if(q.lt)splat(X[0].x,X[0].z,R(.035,.075));q.lt={x:X[0].x,z:X[0].z}}if(q.still>.12&&!q.pool){q.pool=1;splat(X[0].x,X[0].z,.08,q.key==='head'?R(.24,.34):R(.2,.36))}}
    this.frame(q,m4);q.root.matrix.copy(m4).multiply(q.b0).multiply(q.m0);q.root.matrixWorldNeedsUpdate=true},
  // out of the stump in time with the heart: hard at first, then slower and weaker, and it stops when they do
  spray(dt){const o=pos();for(let i=this.jets.length;i--;){const j=this.jets[i],p=j.p;j.t+=dt*(p&&p.state==='dead'&&j.t>1.5?1.8:1);if(j.t>j.life||p&&p.removed||j.limb&&j.limb.gone||!Blood.on){this.jets.splice(i,1);continue}const k=1-j.t/j.life;j.ph+=dt*lerp(1.0,2.3,k);j.b.updateWorldMatrix(true,false);const x=j.b.localToWorld(v1.copy(j.q));if(Math.abs(x.x-o.x)+Math.abs(x.z-o.z)>45)continue;const n=v2.copy(j.n).transformDirection(j.b.matrixWorld),gy=groundY(x.x,x.z),beat=Math.max(0,Math.sin(j.ph*6.283))**1.6,v=(.35+3*beat*k)*j.z;
      j.e=(j.e||0)+dt*(14+110*beat*k)*j.z;while(j.e>1){j.e--;const a=R(-.018,.018),b=R(-.018,.018);puff(x.x+n.x*.01+a,x.y+n.y*.01+b,x.z+n.z*.01+a,n.x*v*R(.75,1.15)+R(-.16,.16),n.y*v*R(.75,1.15)+R(0,.5)*k,n.z*v*R(.75,1.15)+R(-.16,.16),R(.005,.0135),1.6,any([0xa3121c,0x8a0c14,0x74090f]),0,10,true);if(Math.random()<.45)puffs[puffs.length-1].tr=1}
      if(!j.limb&&x.y-gy<.4&&!j.pl&&j.t>.9){j.pl=1;splat(x.x+n.x*.12,x.z+n.z*.12,.1,R(.5,.85)*j.z)}}}};
{const g0=Person.prototype.gone;Person.prototype.gone=function(){g0.call(this);if(this.ownGeo){for(const g of this.ownGeo)g.dispose();this.ownGeo=null}}}
