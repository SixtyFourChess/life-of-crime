// Traffic: lights at every junction, drivers who follow the car in front along the road they are actually taking, give way, and steer round whatever is in the way.
// each junction keeps its own light and changes it when somebody is waiting the other way, like the sensors in real roads
const JN=[...Array(N+1)].map((_,i)=>[...Array(N+1)].map((_,j)=>({go:(i+j)&1,was:-1,age:Math.random()*4,left:9,need:[0,0],min:4})));
// go: which axis has green (-1 = everyone waits), was: which one just had it, left: seconds it will certainly stay
function signal(i,j){return JN[i][j]}
let jnT=0;function stepSignals(dt){jnT-=dt;const look=jnT<0;if(look){jnT=.2;for(const r of JN)for(const n of r)n.need[0]=n.need[1]=0;for(const c of cars){const a=c.ai;if(a&&a.mode==='traffic'&&a.node&&a.path){const x=lineAt(a.node[0])-c.x,z=lineAt(a.node[1])-c.z,l=Math.abs(x)+Math.abs(z);if(l<34)JN[a.node[0]][a.node[1]].need[a.d&1]+=l>9?1:.2}}}
  for(const r of JN)for(const n of r){n.age+=dt;n.min=Math.max(0,n.min-dt);if(n.go>=0){const me=n.need[n.go],ot=n.need[1-n.go]+(n.ped===1-n.go?1:0);n.left=Math.max(n.min,ot?(me?8.5-n.age:0):6);if(look&&n.left<=.2){n.was=n.go;n.go=-1;n.age=0;n.left=2.1}}else{n.left=2.1-n.age;if(n.left<=0){n.go=1-n.was;n.age=0;n.min=n.ped===n.go?8.5:3.2;n.ped=undefined;n.left=n.min}}}}
// the poles: one per approach, on the driver's side of the road, head over the lane
const Lights={list:[],init(scene){const b=new Batch('color'),D=0x23262a,Hd=0x15171a;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)for(let d=0;d<4;d++){const[a,c]=DIR[d];if(!inGrid(i-a,j-c)||!open(i-a,j-c,d))continue; // coming from there
      const x0=lineAt(i),z0=lineAt(j),px=x0+a*8.5+c*7.6*SD,pz=z0+c*8.5-a*7.6*SD,ry=Math.atan2(-a,-c),hx=x0+a*8.5+c*3.1*SD,hz=z0+c*8.5-a*3.1*SD; // on the far side, where a driver waiting at the line can see it
      b.add(box(.16,5.3,.16,D),px,2.75,pz);b.add(box(a?.12:4.6,.12,a?4.6:.12,D),(px+hx)/2,5.3,(pz+hz)/2);b.add(box(.36,.98,.26,Hd),hx,4.95,hz,ry);b.add(box(.36,.98,.26,Hd),px-c*.02+a*0,2.9,pz+a*.02,ry);
      this.list.push({i,j,ax:d&1,p:[[hx,4.95,hz],[px-c*.02,2.9,pz+a*.02]].map(([x,y,z])=>[x-a*.14,y,z-c*.14]),ry,s:null});
      const row=blocks[Math.min(N-1,Math.max(0,blockAt(px)))][Math.min(N-1,Math.max(0,blockAt(pz)))];row.posts.push({x:px,z:pz,r:.2,v:.11,h:5.3})}
    scene.add(b.mesh(vcMat));const n=this.list.length*6;this.m=new T3.InstancedMesh(new T3.CircleGeometry(.115,14),new T3.MeshBasicMaterial(),n);this.m.frustumCulled=false;this.m.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(n*3),3);const M4=new T3.Matrix4(),q=new T3.Quaternion(),s=new T3.Vector3(1,1,1),up=new T3.Vector3(0,1,0);let k=0;
    for(const l of this.list)for(const p of l.p)for(let c=0;c<3;c++)this.m.setMatrixAt(k++,M4.compose(new T3.Vector3(p[0],p[1]+.3-c*.3,p[2]),q.setFromAxisAngle(up,l.ry),s));scene.add(this.m);this.step()},
  step(dt=.025){stepSignals(dt);const C=[[3.2,.12,.08],[2.8,1.3,.1],[.12,2.6,.7]],O=[[.16,.02,.02],[.14,.08,.02],[.015,.11,.05]];let ch=false,k=0;for(const l of this.list){const g=signal(l.i,l.j),s=g.go===l.ax?2:g.was===l.ax&&g.left>.8?1:0;if(s!==l.s){l.s=s;ch=true;for(let h=0;h<2;h++)for(let c=0;c<3;c++){const v=c===s?C[c]:O[c];this.m.instanceColor.setXYZ(k+h*3+c,v[0],v[1],v[2])}}k+=6}if(ch)this.m.instanceColor.needsUpdate=true}};

const turnOf=(d,nd)=>SD>0?(nd-d+4)%4:(d-nd+4)%4; // 0 straight on, 1 right (across the oncoming lane), 3 left
function planRoute(a){const ni=a.i+DIR[a.d][0],nj=a.j+DIR[a.d][1],opts=[0,1,3].map(k=>(a.d+k)%4).filter(k=>open(ni,nj,k));if(!opts.length)opts.push((a.d+2)%4);let nd=opts.includes(a.d)&&(a.fwd-->0||Math.random()<.55)?a.d:any(opts);
  const e=lanePt(ni,nj,a.d,-10.7),x=lanePt(ni,nj,nd,10.7),m=nd===a.d?{x:(e.x+x.x)/2,z:(e.z+x.z)/2}:DIR[a.d][0]?{x:x.x,z:e.z}:{x:e.x,z:x.z};a.path=[{...e,line:true}];
  for(let t=1;t<=8;t++){const q=t/8,r=1-q;a.path.push({x:r*r*e.x+2*r*q*m.x+q*q*x.x,z:r*r*e.z+2*r*q*m.z+q*q*x.z})}const y=lanePt(ni,nj,nd,24);a.path.push(y);a.next=[ni,nj,nd];a.turn=turnOf(a.d,nd);a.node=[ni,nj]}
// pick up the nearest lane after being knocked off the road
function rejoin(c,fwd=0){let d=0,b=9;for(let k=0;k<4;k++){const q=Math.abs(angd(c.h,Math.atan2(DIR[k][0],DIR[k][1])));if(q<b){b=q;d=k}}const near=v=>cl(Math.round((v+HALF)/STEP),0,N),cell=v=>cl(Math.floor((v+HALF)/STEP),0,N-1);let i,j;if(d&1){i=near(c.x);j=cell(c.z)+(d===3?1:0)}else{j=near(c.z);i=cell(c.x)+(d===2?1:0)}
  if(!open(i,j,d)){d=(d+2)%4;if(!open(i,j,d))d=[0,1,2,3].find(k=>open(i,j,k))??d}c.ai={mode:'traffic',i,j,d,v:R(8.5,12),path:null,off:0,want:0,wait:0,fwd};planRoute(c.ai);const L=lanePt(i,j,d,0),s=(c.x-L.x)*DIR[d][0]+(c.z-L.z)*DIR[d][1];if(s<STEP-24)c.ai.path.unshift(lanePt(i,j,d,Math.max(8,s+9)));const P0=c.ai.path;while(P0.length>2&&(P0[0].x-c.x)*DIR[d][0]+(P0[0].z-c.z)*DIR[d][1]<1.5)P0.shift();return c.ai}
// how far along the road ahead is the first thing in the way? Follows the path, not the bonnet
const seg=[];
function lookAhead(c,a){const v=c.speed,D=9+v*1.5+v*v/9;seg.length=0;let px=c.x,pz=c.z,len=0;const ox=a.off*SD;for(let k=0;k<a.path.length&&len<D;k++){const q=a.path[k];let x=q.x,z=q.z;if(ox&&k<a.path.length){const n=a.path[k-1]||{x:px,z:pz},dx=q.x-n.x,dz=q.z-n.z,l=Math.hypot(dx,dz)||1;x+=-dz/l*ox;z+=dx/l*ox}const l=Math.hypot(x-px,z-pz);if(l<.05)continue;seg.push([px,pz,(x-px)/l,(z-pz)/l,l,len]);len+=l;px=x;pz=z}
  let gap=1e3,who=null,vo=0;const s=Math.sin(c.h),k=Math.cos(c.h),test=(x,z,w,r,o,vv)=>{if((x-c.x)*s+(z-c.z)*k<-.5&&Math.hypot(x-c.x,z-c.z)<c.L+2)return;for(const g of seg){const dx=x-g[0],dz=z-g[1],f=dx*g[2]+dz*g[3];if(f<-.5||f>g[4]+r)continue;const l=Math.abs(-dx*g[3]+dz*g[2]);if(l>w)continue;const e=g[5]+f-c.L-r;if(g[5]+f>c.L*.35&&e<gap){gap=e;who=o;vo=vv(g)}return}};
  for(const o of cars){if(o===c||o.removed||Math.abs(o.x-c.x)>D+6||Math.abs(o.z-c.z)>D+6||Math.abs(o.y-c.y)>2)continue;const w=c.W+o.W+(o.speed<.5?.16:.3);for(const q of o.circles())test(q.x,q.z,w,o.W,o,g=>o.vx*g[2]+o.vz*g[3])}
  const folk=p=>{if(p.removed||Math.abs(p.x-c.x)>D+2||Math.abs(p.z-c.z)>D+2||p.y>1.4)return;const q=p.rag?p.rag.x[0]:p;test(q.x,q.z,c.W+(p.rag?.5:.62),.35,p,()=>0)};if(!G.car)folk(player);for(const p of people)folk(p);
  return{gap,who,vo}}
function mayGo(c,a){if(a.scared>0)return true;const[ni,nj]=a.node,g=signal(ni,nj),ax=a.d&1,nx=lineAt(ni),nz=lineAt(nj);let box=false,on=false;const x=lanePt(ni,nj,a.next[2],12.5+c.L);
  for(const o of cars){if(o===c||o.removed)continue;const dx=o.x-nx,dz=o.z-nz;if(Math.abs(dx)>42||Math.abs(dz)>42)continue;const q=o.ai;
    if(o.speed<1.6&&!o.parked&&Math.hypot(o.x-x.x,o.z-x.z)<c.L+o.L+1.6)return false; // no room on the far side: don't block the junction
    if(Math.abs(dx)<8.5&&Math.abs(dz)<8.5&&!(q&&q.mode==='traffic'&&q.d===a.d))box=true;
    if(q&&q.mode==='traffic'&&q.d===(a.d+2)%4&&q.turn!==1&&q.node&&q.node[0]===ni&&q.node[1]===nj&&Math.hypot(dx,dz)<34&&!q.hold)on=true}
  if(g.go===ax)return g.left>.25&&!(a.turn===1&&on)&&!(box&&a.turn);return g.go===-1&&g.was===ax&&g.left>1&&a.turn===1&&!box&&a.wait>3}
function driveTraffic(c,dt,d){const a=c.ai;if(!a.path)planRoute(a);a.off=a.off||0;a.want=a.want||0;
  a.tick=(a.tick??R(.1))-dt;if(a.tick<0){a.tick=.1;
    const L=lookAhead(c,a);a.gap=L.gap;a.vo=L.vo;a.who=L.who;
    // the line
    a.hold=false;const q=a.path[0];if(q.line){const l=Math.hypot(q.x-c.x,q.z-c.z)-c.L-.4;if(l<34&&!mayGo(c,a)&&l>-1.6){a.hold=true;if(l<a.gap){a.gap=Math.max(.05,l);a.vo=0;a.who=null}}}
    const o=a.who,slow=c.speed<.6,still=o&&slow&&a.gap<3.2;
    // something that isn't going to move: swing out past it when the other side is clear
    const dead=o&&(o.D?!(o.ai&&o.ai.mode==='traffic')&&o.speed<.4&&o!==G.car||o===G.car&&o.speed<.4&&a.jam>4:o.rag||o===player);
    // pull in to the kerb for a siren coming up behind
    if(!a.want&&c.speed>1)for(const q of cars)if(q.ai&&q.ai.mode==='chase'&&q.ai.crew&&Math.abs(q.x-c.x)<30&&Math.abs(q.z-c.z)<30){const f=(q.x-c.x)*Math.sin(c.h)+(q.z-c.z)*Math.cos(c.h);if(f<-3&&f>-28&&Math.cos(angd(q.h,c.h))>.6){a.want=-1.5;a.wantT=1.6}break}
    a.jam=still?(a.jam||0)+.1:Math.max(0,(a.jam||0)-.05);if(a.pause>0)a.wait=0;else if(slow&&!a.hold)a.wait+=.1;else if(!slow)a.wait=0;else a.wait=Math.min(a.wait+.1,8);a.held=slow?(a.held||0)+.1:0;
    if(still&&(dead||a.jam>9)&&a.jam>1.4&&!a.want){const w=a.off;let best=0;for(const t of[3.1,-1.5,4.6]){a.off=t;if(lookAhead(c,a).gap>9+c.L){best=t;break}}a.off=w;if(best){a.want=best;a.wantT=2.6+c.L*.5}else if(a.jam>3&&!(a.rev>0)&&backClear(c)){a.rev=1.3;a.jam=.8}}
    if(a.want){a.wantT-=.1;if(a.wantT<0){const w=a.off;a.off=0;const g=lookAhead(c,a).gap;a.off=w;if(g>4)a.want=0;else a.wantT=.4}}
    // two drivers nose to nose, each waiting for the other
    if(still&&o.ai&&o.ai.mode==='traffic'&&o.ai.who===c&&a.jam>1.2&&c.cid<o.cid&&!(a.rev>0)&&backClear(c)){a.rev=1.4;a.jam=0}
    if(still&&a.jam>1.5&&(o===G.car||o===player||o.kind)&&d<45&&!(c.horn>G.time)){c.horn=G.time+R(2.5,6);Snd.at=[c.x,c.z];Snd.horn(Snd.near(d,60),c.hk??(c.hk=Math.random()*8|0))}}
  if(a.scared>0)a.scared-=dt;if(a.pause>0){a.pause-=dt;if(a.rough>0){a.rough-=dt;c.drive(dt,0,0,true);c.v2=0;return}}
  if(a.rev>0){a.rev-=dt;if(!backClear(c))a.rev=0;c.v2=damp(c.v2||0,-2.4,4,dt)}
  else{ // follow the leader, or the road
    const v=Math.max(0,c.v2||0),q=a.path[0],bend=a.path.length<10&&a.turn&&!q.line,v0=a.scared>0?15:a.want||Math.abs(a.off)>.6?5:bend?(a.turn===3?4.6:6):a.turn&&q.line&&Math.hypot(q.x-c.x,q.z-c.z)<c.L+9?6.5:a.v,s0=1.9+v*1.05+Math.max(0,v*(v-Math.max(0,a.vo||0))/7.5),g=Math.max(.15,a.gap??99);
    let acc=a.pause>0?-6.5:2.9*(1-Math.pow(v/v0,4)-(g<60?Math.pow(s0/(g+.2),2):0));if(v>v0)acc=Math.max(acc,-3.5);c.v2=Math.max(0,v+cl(acc,-9.5,2.9)*dt);if(c.v2<.12&&g<2.2)c.v2=0;c.brake=acc<-1.3||c.v2<.05}
  a.off=damp(a.off,a.want,1.6,dt);
  const V2=c.v2;let q=a.path[0],nx=q,pr=a.last||{x:c.x,z:c.z},dx=q.x-pr.x,dz=q.z-pr.z,l=Math.hypot(dx,dz)||1,of=a.off*SD;let tx=q.x-dz/l*of,tz=q.z+dx/l*of;const dist2=Math.hypot(tx-c.x,tz-c.z);
  // aim a little way along the lane so the car settles into it instead of weaving
  if(q.line||a.path.length===1||a.path.length===10||q.ahead){const f=(c.x-pr.x)*dx/l+(c.z-pr.z)*dz/l,k=Math.min(l,f+4.5+V2*.45);if(a.last&&l>3){tx=pr.x+dx/l*k-dz/l*of;tz=pr.z+dz/l*k+dx/l*of}}
  if(Math.abs(V2)>.05){const h=Math.atan2(tx-c.x,tz-c.z),t=angd(c.h,h),mx=Math.abs(V2)/(Math.min(c.L,3)*1.75)*.75;if(V2>0)c.h+=cl(t*(1-Math.exp(-6*dt)),-mx*dt,mx*dt);c.steer=damp(c.steer,cl(t*2.2,-1,1),8,dt)}
  c.vx=Math.sin(c.h)*V2;c.vz=Math.cos(c.h)*V2;c.x+=c.vx*dt;c.z+=c.vz*dt;if(a.rough>0||Math.abs(a.off)>1||V2<0){a.rough-=dt;c.unwall()}c.place(dt,V2);
  if(V2>0){const f=(c.x-q.x)*dx/l+(c.z-q.z)*dz/l;if(dist2<1.1+V2*.07||f>-.2&&dist2<7){a.last={x:q.x,z:q.z};a.path.shift();if(!a.path.length){[a.i,a.j,a.d]=a.next;planRoute(a)}}
    else if(dist2>(a.far0??1e9)+7){rejoin(c);return}a.far0=Math.min(a.far0??1e9,dist2);if(a.last!==a.l0){a.l0=a.last;a.far0=1e9}}
  // last resort for a car nobody is looking at
  if((a.wait>(d>45?12:22)||a.held>50)&&!inView(c.x,c.z,110)&&d>22)return c.gone();if(a.wait>16&&!(a.rev>0)&&backClear(c)){a.wait=6;a.rev=1.6;a.want=0}}
function backClear(c){const s=Math.sin(c.h),k=Math.cos(c.h),bx=c.x-s*(c.L+1.5),bz=c.z-k*(c.L+1.5);for(const o of cars)if(o!==c&&Math.hypot(o.x-bx,o.z-bz)<o.L+.6)return false;for(const p of[player,...people])if(!(p===player&&G.car)&&Math.hypot(p.x-bx,p.z-bz)<1.5)return false;const q={x:bx,z:bz};return!pushOut(q,.8)}
// hit, shot at or scraped: most drivers shake it off and carry on, some floor it, a few get out
function panic(c,v=0,mine=false){const a=c.ai;if(!a||a.mode!=='traffic')return;if(c.driver&&(v>3||mine))yell(c,v?'crash':'run');if(v&&v<7.5){a.pause=Math.max(a.pause||0,R(.5,1.4));a.rough=2.5;return}if(!v){if(Math.random()<.8){a.scared=9;return}}c.ai={mode:'loose',t:R(.6,1.8),mine}}
function driveLoose(c,dt,d,bump){const a=c.ai;a.t-=dt;if(a.dead)c.drive(dt,c.speed>3?.05:0,a.st*cl(c.speed/8,0,1),c.speed<2,bump);else c.drive(dt,0,0,c.speed>1,bump);if(c.fareOut&&c.speed<2){const f=c.fareOut;c.fareOut=c.fare=null;ride(newRider(c,f,c.x,c.z),c,1,'out',{rate:1.2,done(q){q.state='flee';q.t=10;q.from={x:c.x,z:c.z}}});c.crew(c.near)}if(a.t<0&&c.speed<1.5){if(c.driver&&c.hp>30&&!(a.mine&&Math.random()<.35)&&Math.max(Math.abs(c.x),Math.abs(c.z))<HALF+ROAD+4){const n=rejoin(c);n.pause=R(.3,1.2);n.rough=4;c.v2=0;return}c.ai=null;if(c.driver)getOut(c,p=>{if(p.brave&&d<20&&a.mine){p.state='fight';p.t=12}else{p.state='flee';p.t=10;p.from={x:pos().x,z:pos().z}}},d)}}
