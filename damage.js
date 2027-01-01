// What a crash does to a car, and what a car's weight does to the way it drives.
// Metal folds in the crumple zones and the cabin holds. Paint scrapes off, lamps and glass go, bumpers and bonnets come loose.

// ---------------------------------------------------------------- a finer copy of the bodywork, so panels have somewhere to fold
const fineGeo={},fineCuts={},PANELS={hatch:1,hybrid:1,suv:1,pickup:1,amb:1,sport:1};
function fineMesh(k){if(fineGeo[k])return fineGeo[k];const g=carMesh(k),U=g.attributes.uv,N=g.attributes.normal,p=[...g.attributes.position.array],n=[],u=[];for(let i=0;i<N.count;i++){n.push(N.getX(i),N.getY(i),N.getZ(i));u.push(U.getX(i),U.getY(i))}
  let I=[...g.index.array];for(let pass=0;pass<3;pass++){const O=[],mid=new Map();
    const M=(a,b)=>{const key=a<b?a*1e6+b:b*1e6+a;let m=mid.get(key);if(m===undefined){m=p.length/3;for(let j=0;j<3;j++){p.push((p[a*3+j]+p[b*3+j])/2);n.push((n[a*3+j]+n[b*3+j])/2)}u.push((u[a*2]+u[b*2])/2,(u[a*2+1]+u[b*2+1])/2);mid.set(key,m)}return m},
      long=(a,b)=>Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2])>.19;
    for(let t=0;t<I.length;t+=3){let a=I[t],b=I[t+1],c=I[t+2],x=long(a,b),y=long(b,c),z=long(c,a),q=x+y+z;if(!q){O.push(a,b,c);continue}
      if(q===3){const d=M(a,b),e=M(b,c),f=M(c,a);O.push(a,d,f,d,b,e,f,e,c,d,e,f);continue}
      // turn it so the first side is one to split
      if(q===1){if(y)[a,b,c]=[b,c,a];else if(z)[a,b,c]=[c,a,b];const d=M(a,b);O.push(a,d,c,d,b,c)}
      else{if(!x)[a,b,c]=[b,c,a];else if(!y)[a,b,c]=[c,a,b];const d=M(a,b),e=M(b,c);O.push(d,b,e,a,d,e,a,e,c)}}
    I=O}
  const f=new T3.BufferGeometry(),nn=new Int8Array(n.length);for(let i=0;i<n.length;i++)nn[i]=Math.round(n[i]*127);f.setAttribute('position',new T3.BufferAttribute(new Float32Array(p),3));f.setAttribute('normal',new T3.BufferAttribute(nn,3,true));f.setAttribute('uv',new T3.BufferAttribute(new Float32Array(u),2));f.setIndex(I);f.setAttribute('aO',f.attributes.position);f.computeBoundingBox();f.computeBoundingSphere();return fineGeo[k]=f}
// made ready one at a time after loading, so the first crash doesn't stutter
for(const[i,k]of Object.keys(PANELS).entries())setTimeout(()=>{const g=fineMesh(k).clone();smoothNormals(g,k);g.dispose()},900+i*350);
const fineCut=k=>fineCuts[k]||(fineCuts[k]=cutMesh(fineMesh(k),DOOR[k].o,DOOR[k].x,true));

// ---------------------------------------------------------------- bits lying about
const NCH=220,Bits={list:[],chips:[],n:0,live:0,
  mesh:(()=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute([-1,0,-.5,.9,.1,-.7,.6,0,.8,-.5,.25,.5],3));g.setIndex([0,1,2,0,2,3,0,3,1,1,3,2]);g.computeVertexNormals();const m=new T3.InstancedMesh(g,new T3.MeshLambertMaterial({color:0xffffff,side:T3.DoubleSide}),NCH);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;const z=new T3.Matrix4().makeScale(0,0,0);for(let i=0;i<NCH;i++){m.setMatrixAt(i,z);m.setColorAt(i,new T3.Color(0))}return m})(),
  chip(x,y,z,vx,vy,vz,col,r){const i=this.n++%NCH;this.chips[i]={x,y,z,vx,vy,vz,r,e:new T3.Euler(R(6),R(6),R(6)),w:R(4,16),on:1};this.mesh.setColorAt(i,new T3.Color(col));this.mesh.instanceColor.needsUpdate=true;this.live=1},
  // plastic, trim and flakes of paint thrown out of a hit
  spray(c,p,n,v){for(let i=0;i<n;i++){const q=Math.random();this.chip(p.x+R(-.3,.3),p.y+R(-.2,.2),p.z+R(-.3,.3),c.vx*.5+R(-1,1)*v*.22,R(.5,1.5+v*.12),c.vz*.5+R(-1,1)*v*.22,q<.45?0x131416:q<.75?c.paint:q<.9?0x8b8f92:0xc8541a,R(.018,.065))}},
  // a whole panel coming away
  drop(c,P,v=0){const m=P.m;c.tilt.updateWorldMatrix(true,true);m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,o=b.getCenter(new T3.Vector3()),g=new T3.Group(),w=m.localToWorld(o.clone());m.getWorldQuaternion(g.quaternion);g.position.copy(w);P.g.removeFromParent();m.position.copy(o).negate();g.add(m);scene.add(g);if(c.dead)m.material=burnt;
    this.list.push({g,m,c,id:P.id,vx:c.vx*.75+R(-1.5,1.5),vz:c.vz*.75+R(-1.5,1.5),vy:R(1,2.4)+v*.09,ax:new T3.Vector3(R(-1,1),R(-.4,.4),R(-1,1)).normalize(),w:R(1.5,4)+v*.12,h:Math.max(.04,(b.max.y-b.min.y)*(P.id===3?.3:.5)),yaw:c.h+R(-.8,.8),on:1});while(this.list.length>14)this.kill(this.list.shift());c.pn[P.id]={off:1}},
  kill(q){q.g.removeFromParent();q.m.geometry.dispose();if(q.m.material!==burnt)q.m.material.dispose()},
  T:0,step(dt){
    if((this.T-=dt)<0){this.T=.7;for(const c of cars)if(c.near&&c.whl===undefined){c.whl=null;fitWheel(c)}for(const c of cars)if(c.near&&PANELS[c.D.m]&&!fineGeo[c.D.m]){fineMesh(c.D.m);break}const o=pos();for(let i=this.list.length;i--;){const q=this.list[i];if(!q.on&&Math.hypot(q.g.position.x-o.x,q.g.position.z-o.z)>95){this.kill(q);this.list.splice(i,1)}}}
    for(const c of cars)if(c.pn)c.panels(dt);
    for(const q of this.list){if(!q.on)continue;const p=q.g.position;q.vy-=11*dt;p.x+=q.vx*dt;p.y+=q.vy*dt;p.z+=q.vz*dt;const f=groundY(p.x,p.z)+q.h;if(p.y>f){q.g.quaternion.premultiply(gqA.setFromAxisAngle(q.ax,q.w*dt));continue}
      p.y=f;if(q.vy<-2.2){q.vy*=-.28;q.w*=.6;const v=Snd.far(p,50);if(v>.03)Snd.crash(.18*v);spark(p.x,p.y,p.z,0xffd080,4)}else q.vy=0;const k=Math.exp(-dt*2.6);q.vx*=k;q.vz*=k;gqB.setFromAxisAngle(gU,q.yaw);q.g.quaternion.slerp(gqB,1-Math.exp(-7*dt));if(Math.hypot(q.vx,q.vz)<.15&&q.vy===0&&q.g.quaternion.angleTo(gqB)<.03)q.on=0}
    if(this.live){let any=0;const M=this.mesh;this.chips.forEach((s,i)=>{if(!s||!s.on)return;any=1;s.vy-=9.8*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;const f=groundY(s.x,s.z)+s.r*.2;if(s.y<f){s.y=f;if(s.vy<-1.5){s.vy*=-.3;s.vx*=.6;s.vz*=.6}else{s.on=0;s.e.x=s.e.z=0}}else{s.e.x+=s.w*dt;s.e.z+=s.w*.7*dt}M.setMatrixAt(i,gM.makeRotationFromEuler(s.e).scale(gA.setScalar(s.r)).setPosition(s.x,s.y,s.z))});M.instanceMatrix.needsUpdate=true;if(!any)this.live=0}}};
scene.add(Bits.mesh);
// what sits behind the bumper and under the bonnet
const bayGeo=(()=>{const P=[],N=[],I=[];for(const[x,y,z,w,h,d]of[[0,.3,.42,.62,.5,.55],[-.36,.42,.3,.2,.34,.3],[.38,.36,.62,.18,.26,.36],[0,.62,.44,.4,.1,.4],[.1,.5,.86,.9,.7,.05],[0,.2,.96,1.5,.16,.08]]){const b=new T3.BoxGeometry(w,h,d),o=P.length/3;for(let i=0;i<24;i++){P.push(b.attributes.position.getX(i)+x,b.attributes.position.getY(i)+y,b.attributes.position.getZ(i)+z);N.push(b.attributes.normal.getX(i),b.attributes.normal.getY(i),b.attributes.normal.getZ(i))}for(const i of b.index.array)I.push(i+o)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setIndex(I);return g})(),bayMat=new T3.MeshPhongMaterial({color:0x26282a,specular:0x333333,shininess:24});

// ---------------------------------------------------------------- crumpling
const smooth01=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
Object.assign(Car.prototype,{
  // where it was hit (from the car's middle, in world directions), how hard, and which way the other thing pushed back
  dent(wx,wz,v,nx,nz){if(this.dead||!(v>2.2)||!isFinite(wx+wz))return;const k=cl((v-5)/20,0,1),s=Math.sin(this.h),c=Math.cos(this.h),L=this.L,W=this.W,D=this.D,Z=cl(wx*s+wz*c,-L,L);let X=cl(wx*c-wz*s,-W,W);
    let a=(Math.abs(Z)/L)**6+1e-4,b=(Math.abs(X)/W)**6+1e-4;if(nx!==undefined){const f=nx*s+nz*c,e=nx*c-nz*s;a*=.1+f*f;b*=.1+e*e;if(Math.abs(f)>.94)X*=.25}{const t=a+b;a/=t;b/=t}
    const sx=X<0?-1:1,sz=Z<0?-1:1,u=this.mt.u,H=u.uHt.value;
    // a mark in the paint
    {const y=this.hood*.62,w=cl(.2+k*1.15,0,1);let h=H.find(q=>q.w>0&&Math.hypot(q.x-X,q.z-Z)<.45);if(h)h.w=Math.min(1,h.w+w*.5);else{h=H.reduce((p,q)=>q.w<p.w?q:p);h.set(X,y,Z,w)}u.uHn.value=1}
    if(k<.02)return;
    if(!this.own){const g=fineMesh(D.m);this.own=g.clone();this.own.setAttribute('aO',g.attributes.position);this.base=g.attributes.position.array;u.uDm.value.x=1;if(!this.cut)this.body.geometry=this.glass.geometry=this.own}
    const A=this.own.attributes.position.array,B0=this.base,hood=this.hood,F=a*(.1+.6*k),S=b*(.06+.4*k),C=Math.max(.8,sz>0?L-D.cab[1]:L+D.cab[0]),Rz=.55+.65*k,ph=X*3+Z;
    for(let i=0;i<A.length;i+=3){const x=B0[i],y=B0[i+1],z=B0[i+2];let dx=0,dy=0,dz=0;
      if(F>.01){const t=(L-z*sz)/C;if(t<1){const t0=Math.max(t,0),w=Math.pow(1-t0,1.25),g=.28+.72*Math.exp(-(((x-X)/(W*1.05))**2)),up=smooth01((y-hood*.6)/(hood*.32)),fold=Math.sin(Math.PI*t0),st=y>hood+.1?.25:1,n=Math.sin(z*15+x*6+ph)*.6+Math.sin(x*13-y*11+ph*2)*.4,m=F*g*st;
          dz=-sz*m*w;dy=m*(fold*(up*.46*(1-.7*(x/W)**2)-(1-up)*.05)+.15*n*w);dx=(x<0?-1:1)*m*.13*fold*Math.min(1,Math.abs(x)/W)+m*.07*n*w}}
      if(S>.01){const d=(W-x*sx)/(W*.8);if(d<1){const w=1-Math.max(d,0),g=Math.exp(-(((z-Z)/Rz)**2)),h=.1+.9*Math.exp(-(((y-.62)/.48)**2)),n=Math.sin(z*11+y*7+ph)*.5+Math.sin(y*17-z*5+ph)*.5,m=S*w*g*h;dx-=sx*m*(1+.28*n);dy+=m*.12*n}}
      if(!dx&&!dy&&!dz)continue;const cab=z>D.cab[0]+.1&&z<D.cab[1],lz=.5*C*Math.max(0,1-(L-Math.abs(z))/C)+.03,lx=cab?.19:.3;
      A[i]=x+cl(A[i]+dx-x,-lx,lx);A[i+1]=y+cl(A[i+1]+dy-y,-.12,.3);A[i+2]=z+cl(A[i+2]+dz-z,-lz,lz)}
    this.own.attributes.position.needsUpdate=true;smoothNormals(this.own,D.m);
    if(this.cut){if(this.cutOwn){follow(this.cut,this.own);for(const h of this.doors)follow(h.b.geometry,this.own)}else{this.cut=null;this.split()}}
    this.crush+=k;const p=this.at(X,hood*.6,Z,new T3.Vector3()),near=this.near!==false;
    if(near)Bits.spray(this,p,Math.round(4+k*26),v);
    // lamps
    if(a>.35&&k>.12){const q=u.uBk.value,o=sz>0?0:2,both=Math.abs(X)<W*.4&&k>.3,hit=i=>{const n='xyzw'[o+i];if(q[n])return;q[n]=1;if(near){const e=this.at((i?-1:1)*W*.72,hood*.72,sz*L*.95,new T3.Vector3());Glass.gravel(e.x,e.y,e.z,this.h+1.57,.16,.08,{x:s*sz,y:0,z:c*sz},16)}};if(both||sx>0)hit(0);if(both||sx<0)hit(1);this.dim=!!(q.x&&q.y);const one=q.x!==q.y;this.beam.scale.x=one?3.6:6.5;this.beam.position.x=one?(q.x?-.55:.55):0}
    // glass
    if(near&&!this.D.bus){if(a>.4&&k>.3){u.uGc.value[sz>0?'x':'y']=Math.min(1,u.uGc.value[sz>0?'x':'y']+k*.75);if(sz>0)for(let i=0;i<1+k*2;i++){this.gT=-9;Glass.crash(this)}}if(b>.5&&k>.3&&Z>D.cab[0]&&Z<D.cab[1]+.4&&this.smash)this.smash(doorOf(sx>0?1:0),{x:-c*sx*.6,y:0,z:s*sx*.6})}
    // wheels knocked out of line
    if(k>.3){const i=(Z>0?0:2)+(X>0?0:1),w=this.wheels[i];if(w&&Math.abs(Z)>L*.35){w.cam=cl((w.cam||0)+(i&1?1:-1)*(.05+.16*k)*(Math.random()<.75?1:-1),-.24,.24);if(a>.5){w.z0=w.z0??w.p.position.z;w.p.position.z=cl(w.p.position.z-sz*F*.22,w.z0-.12,w.z0+.12)}this.bent=Math.min(1,(this.bent||0)+k*.4);if(i<2)this.pull=cl((this.pull||0)+(i&1?-1:1)*k*.6,-1,1)}}
    // panels
    if(PANELS[D.m]){const T=this.tot=this.tot||[0,0];T[sz>0?0:1]+=a*k;if(a>.35){const t=T[sz>0?0:1],id=sz>0?1:2,q=this.pn?.[id];if(q?.g){Bits.drop(this,q,v)}else if(!q&&t>.24){this.loosen(id,sx);if(k>.62)Bits.drop(this,this.pn[id],v)}
        if(sz>0){const q=this.pn?.[3];if(q?.g){q.rest=Math.min(.6,q.rest+k*.3);if(t>1.25)Bits.drop(this,q,v)}else if(!q&&t>.42)this.loosen(3,sx,.1+k*.32)}}
      for(const id of[1,2,3])if(this.pn?.[id]?.g)this.shape(this.pn[id])}},
  // cut a panel out and hang it on whatever is still holding it. 1 front bumper, 2 back bumper, 3 bonnet
  loosen(id,side,rest=0){const r=this.mt.u.uRg.value,q=this.mt.u.uRh.value;this.pn=this.pn||{};const g=new T3.Group(),mat=carHook(new T3.MeshPhongMaterial({map:this.mt.body.map,specular:0x0a0a0a,shininess:30,side:T3.DoubleSide}),BODY_F,{...this.mt.u,uPc:{value:id}},'carbody'),P={id,g,rest,side,a:0,d:0,far:R(90,420)};
    P.px=id===3?0:side*-(this.W-.12);P.py=id===3?this.hood-.06:r.y-.1;P.pz=id===1?r.x:id===2?q.z:r.z;P.m=new T3.Mesh(new T3.BufferGeometry(),mat);P.m.castShadow=true;P.m.position.set(-P.px,-P.py,-P.pz);g.position.set(P.px,P.py,P.pz);g.add(P.m);this.tilt.add(g);this.pn[id]=P;this.shape(P);this.mt.u.uDm.value['xyzw'[id]]=1;
    if(id!==2&&!this.bay){const z0=r.z,z1=this.L-.62,b=this.bay=new T3.Mesh(bayGeo,bayMat);b.scale.set(this.W*.92,this.hood*.86,Math.max(.3,z1-z0));b.position.set(0,this.hood*.12,z0);this.tilt.add(b)}},
  shape(P){const g=this.own,p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,I=g.index.array,B0=this.base,r=this.mt.u.uRg.value,q=this.mt.u.uRh.value,e=.02,ins=P.id===1?i=>B0[i+2]>r.x-e&&B0[i+1]<r.y+e:P.id===2?i=>B0[i+2]<q.z+e&&B0[i+1]<r.y+e:i=>B0[i+2]>r.z-e&&B0[i+2]<r.w+e&&Math.abs(B0[i])<q.x+e&&B0[i+1]>q.y-e,V=[],N=[],T=[],O=[];
    for(let k=0;k<I.length;k+=3)if(ins(I[k]*3)||ins(I[k+1]*3)||ins(I[k+2]*3))for(let j=0;j<3;j++){const i=I[k+j],a=i*3;V.push(p.array[a],p.array[a+1],p.array[a+2]);N.push(n.getX(i),n.getY(i),n.getZ(i));T.push(t.getX(i),t.getY(i));O.push(B0[a],B0[a+1],B0[a+2])}
    const G0=new T3.BufferGeometry();for(const[k,a,s]of[['position',V,3],['normal',N,3],['uv',T,2],['aO',O,3]])G0.setAttribute(k,new T3.Float32BufferAttribute(a,s));P.m.geometry.dispose();P.m.geometry=G0},
  // loose panels swing, drag and in the end let go
  panels(dt){if(this.dead){for(const id of[1,2,3])if(this.pn[id]?.g)Bits.drop(this,this.pn[id],14);if(this.bay)this.bay.visible=false;return}const v=this.speed;for(const id of[1,2,3]){const P=this.pn[id];if(!P?.g)continue;const w=Math.sin(G.time*23+id)*.012*Math.min(1,v/9);
      if(id===3){const t=Math.min(.95,P.rest+cl((v-14)/45,0,.22))+w;P.a=damp(P.a,t,9,dt);P.g.rotation.x=-P.a;continue}
      P.a=damp(P.a,.17,6,dt);P.g.rotation.set(0,P.side*(id===1?-.05:.05),(P.a+Math.abs(w))*P.side);P.d+=v*dt;if(v>5&&this.near&&Math.random()<dt*22){const o=this.at(P.side*this.W*.85,.05,P.pz+(id===1?.25:-.25));spark(o.x,o.y+.04,o.z,0xffc060,1)}if(P.d>P.far)Bits.drop(this,P,2)}},
  // sliding along something: the marks grow along the side as it goes
  scrape(X,Z,dt,v){const q=this.mt.u.uSc.value[X>0?0:1];if(!q.w)q.set(Z-.12,Z+.12,this.hood*.6,.15);q.x=Math.min(q.x,Z-.25);q.y=Math.max(q.y,Z+.25);q.w=Math.min(1,q.w+dt*v*.09);if(this.near&&Math.random()<dt*40){const o=this.at(X,this.hood*.55,Z);spark(o.x,o.y,o.z,0xffd080,2)}}
});
{const F0=Car.prototype.fix,G0=Car.prototype.gone,strip=c=>{for(const id of[1,2,3]){const P=c.pn?.[id];if(P?.g){P.g.removeFromParent();P.m.geometry.dispose();P.m.material.dispose()}}c.pn=null;if(c.bay){c.bay.removeFromParent();c.bay=null}};
  Car.prototype.fix=function(){for(let i=Bits.list.length;i--;)if(Bits.list[i].c===this){Bits.kill(Bits.list[i]);Bits.list.splice(i,1)}strip(this);const u=this.mt.u;F0.call(this);u.uDm.value.set(0,0,0,0);u.uHn.value=0;for(const h of u.uHt.value)h.set(0,0,0,0);for(const h of u.uSc.value)h.set(0,0,0,0);u.uBk.value.set(0,0,0,0);u.uGc.value.set(0,0);this.bent=this.pull=0;this.tot=null;for(const w of this.wheels){w.cam=0;if(w.z0!==undefined)w.p.position.z=w.z0}this.beam.scale.x=6.5;this.beam.position.x=0};
  Car.prototype.gone=function(){strip(this);G0.call(this)}}

// ---------------------------------------------------------------- weight and tyres
// tonnes, grip, how softly it rides, and how much of the pull goes to the back wheels
const FEEL={hatch:{t:1.1,mu:16,s:1,rw:0},hybrid:{t:1.4,mu:16.3,s:1,rw:0},suv:{t:2.6,mu:14.2,s:1.45,rw:.5},pickup:{t:2.2,mu:13.8,s:1.3,rw:1},amb:{t:3.6,mu:12.6,s:1.6,rw:1},sport:{t:1.5,mu:20.5,s:.55,rw:.75},bus:{t:10,mu:9.5,s:1.3,rw:1},vault:{t:7,mu:9.8,s:1.4,rw:1}};
const massOf=c=>(FEEL[c.D.m]||FEEL.hybrid).t/1.4,tyreCurve=a=>Math.sin(1.45*Math.atan(14*a));
// your car: each axle grips until it's asked for too much, and speeding up, braking and cornering all share the same grip
Car.prototype.tyres=function(dt,thr,st,hb,boost,tuned,max,sand,wet){const H=FEEL[this.D.m]||FEEL.hybrid,w0=CARS[this.D.m]?.w,wb=w0?w0[0][2]-w0[1][2]:2.7,b=wb/2,MU=H.mu*(1-.2*wet)*(sand?.62:1)*(1-.1*(this.bent||0)),power=this.hp<50?lerp(.55,1,Math.max(0,this.hp)/50):1,acc=this.acc*.85*(1+tuned*.22)*power;
  const v=this.speed;{const d=st-this.steer,k=(st===0||Math.sign(st)!==Math.sign(this.steer)?7.5:4.6)*cl(1.25-.14*H.t,.62,1.1)*dt;this.steer+=cl(d,-k,k)}
  const n=Math.max(1,Math.ceil(dt/.006)),q=dt/n;let vx=this.vx,vz=this.vz,h=this.h,r=this.av,aF=this.aF||0,aE=0,vf=0,ve=0,dl=0;
  for(let i=0;i<n;i++){const s=Math.sin(h),c=Math.cos(h);vf=vx*s+vz*c;ve=vx*c-vz*s;const V=Math.abs(vf),sg=vf<0?-1:1;
    // the faster you go the less the wheels turn, and they follow a slide on their own
    dl=this.steer*Math.min(.6,wb*MU*.95/(vf*vf+1)+.15)+(this.pull||0)*.014;if(vf>4)dl=cl(dl+cl(Math.atan2(ve,vf)*.6,-.38,.38)*(hb?.35:1),-.65,.65);
    const tr=cl(aF*.007,-.09,.09),Lr=.5+tr,Lf=.5-tr;let Df=0,Dr=0;
    if(thr>0&&vf<-.4||thr<0&&vf>.4){Df=-sg*MU*.62*Math.abs(thr);Dr=-sg*MU*.36*Math.abs(thr)}
    else if(thr){const A=thr>0?acc*(1-Math.pow(cl(vf/max,0,1),1.7))*thr*(vf>5?cl(1.35-Math.abs(ve-b*r)/vf*2.2,.4,1)*(1-.5*Math.abs(this.steer)*cl((V-6)/8,0,1)):1):acc*.6*(1-cl(-vf/10,0,1))*thr;Dr=A*(H.rw||0);Df=A-Dr}
    let gr=1,gf=1;const mr=MU*Lr*1.02,mf=MU*Lf*1.02;if(hb&&V>.4){Dr=-sg*mr*.72;gr=.4}else{const x=Math.min(1,Math.abs(Dr)/mr);Dr=cl(Dr,-mr,mr);gr=Math.max(.66,Math.sqrt(1-x*x*.7))}{const x=Math.min(1,Math.abs(Df)/mf);Df=cl(Df,-mf,mf);gf=Math.max(.55,Math.sqrt(1-x*x*.8))}
    const cd=Math.cos(dl),sd=Math.sin(dl),lf=ve+b*r,Yf=-MU*Lf*gf*tyreCurve(Math.atan2(lf*cd-vf*sd,Math.max(Math.abs(vf*cd+lf*sd),1.4))),Yr=-MU*Lr*gr*tyreCurve(Math.atan2(ve-b*r,Math.max(V,1.4)));
    const drag=vf*(.014+(thr===0?.13:0))+(thr===0&&V>.2?sg*.5:0);
    aF=Dr+Df*cd-Yf*sd-drag+(boost>0?this.acc*boost*(.6+1.1*cl(vf/14,0,1))*(1-cl(vf/max,0,1)):0);aE=Yf*cd+Df*sd+Yr;
    r+=(b*(Yf*cd+Df*sd)-b*Yr)/(b*b*.95)*q;r*=Math.exp(-q*(hb?.5:1.1));vf+=aF*q;ve+=aE*q;
    // walking pace: the wheels simply roll where they point
    const g=1-cl((V-1.2)/2.6,0,1);if(g>0){const k=vf*Math.tan(dl)/wb,m=Math.min(1,q*32)*g;r+=(k-r)*m;ve+=(b*k-ve)*m}
    if(thr===0&&Math.abs(vf)<.22)vf=0;if(hb&&V<.4)vf=0;vx=vf*s+ve*c;vz=vf*c-ve*s;h+=r*q}
  this.vx=vx;this.vz=vz;this.h=h;this.av=cl(r,-6,6);this.wa=dl;this.aF=damp(this.aF||0,aF,14,dt);this.aE=damp(this.aE||0,aE,14,dt);this.skid=v>2?Math.abs(ve-b*r):0;
  // the body leans on its springs, and rocks once when you stop
  const pT=cl(-this.aF*.0056*H.s,-.09,.11)*(v<.3&&!thr?0:1),rT=cl(this.aE*.0072*H.s,-.18,.18);this.pV=((this.pV||0)+(pT-this.pitch)*85*dt)*Math.exp(-dt*7.5);this.rV=((this.rV||0)+(rT-this.roll)*70*dt)*Math.exp(-dt*7);this.pitch=cl(this.pitch+this.pV*dt,-.12,.14);this.roll=cl(this.roll+this.rV*dt,-.2,.2);
  this.brake=(thr<0&&vf>.5)||hb;return vf};

// ---------------------------------------------------------------- the steering wheel, taken out of the cabin model so it can turn
let whlDone=null;function steeringWheel(){if(whlDone)return whlDone;const g=carMesh('_inner'),P=g.attributes.position.array,I=g.index.array,n=P.length/3,key=new Map(),F=new Int32Array(n);for(let i=0;i<n;i++){const k=[0,1,2].map(j=>Math.round(P[i*3+j]*400)).join();if(!key.has(k))key.set(k,i);F[i]=key.get(k)}
  const f=a=>{while(F[a]!==a)a=F[a]=F[F[a]];return a};for(let t=0;t<I.length;t+=3){const a=f(I[t]);F[f(I[t+1])]=a;F[f(I[t+2])]=a}const B=new Map();for(let i=0;i<n;i++){const r=f(i),b=B.get(r)||[9,-9,9,-9];b[0]=Math.min(b[0],P[i*3+1]);b[1]=Math.max(b[1],P[i*3+1]);b[2]=Math.min(b[2],P[i*3+2]);b[3]=Math.max(b[3],P[i*3+2]);B.set(r,b)}
  const is=i=>{const b=B.get(f(i));return b[0]>.785&&b[1]<1.17&&b[2]>.565&&b[3]<.73},keep=[],out=[];let x0=9,x1=-9,y0=9,y1=-9,sy=0,sz=0,syy=0,syz=0,m=0;for(let t=0;t<I.length;t+=3){const w=is(I[t]);(w?out:keep).push(I[t],I[t+1],I[t+2]);if(w)for(let j=0;j<3;j++){const i=I[t+j]*3,y=P[i+1],z=P[i+2];x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);y0=Math.min(y0,y);y1=Math.max(y1,y);sy+=y;sz+=z;syy+=y*y;syz+=y*z;m++}}
  if(!out.length)return whlDone={g:null};g.setIndex(keep);const w=new T3.BufferGeometry();for(const k of['position','normal','uv'])w.setAttribute(k,g.attributes[k]);w.setIndex(out);w.boundingSphere=g.boundingSphere;const my=sy/m,mz=sz/m,sl=(syz/m-my*mz)/(syy/m-my*my),cy=(y0+y1)/2;return whlDone={g:w,c:[(x0+x1)/2,cy,mz+(cy-my)*sl],ax:new T3.Vector3(0,-sl,1).normalize()}}
function fitWheel(c){const w=steeringWheel();if(!w.g||!c.inner||c.D.bus)return;const p=new T3.Group(),m=new T3.Mesh(w.g,c.inner.material);p.position.set(...w.c);m.position.set(-w.c[0],-w.c[1],-w.c[2]);p.add(m);c.inner.add(p);c.whl=p}
steeringWheel();
