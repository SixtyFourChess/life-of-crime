// Front doors that really open. Each one is sliced out of the bodywork along its outline the first time it's needed,
// complete with its glass, mirror and inside trim, and hung on a hinge. Shut doors cost nothing: the car goes back to one piece.
// Outlines are [z,y] going round: rear bottom, front bottom, up the hinge, along the roof, back down.
const DOOR={hatch:{o:[[-.27,.27],[.85,.27],[.88,.96],[.6,1.33],[.3,1.47],[-.27,1.53]],x:.5,ix:.56,hy:.93},
  hybrid:{o:[[-.16,.2],[.94,.2],[.97,.98],[.86,1.15],[.55,1.32],[.22,1.44],[-.16,1.49]],x:.5,ix:.56,hy:.9},
  suv:{o:[[-.12,.62],[.98,.62],[1.0,1.42],[.8,1.87],[-.12,1.88]],x:.6,ix:.6,hy:1.3},
  pickup:{o:[[-.09,.4],[1.06,.4],[1.12,1.22],[.72,1.73],[-.09,1.75]],x:.55,ix:.6,hy:1.08},
  amb:{o:[[.52,.44],[1.38,.44],[1.42,1.22],[1.3,1.5],[.98,1.79],[.52,1.79]],x:.55,ix:.6,hy:1.06},
  sport:{o:[[-.74,.47],[.78,.2],[.9,.62],[.77,.89],[.3,1.06],[-.52,1.1]],x:.45,ix:9,up:true,hy:.78}};
const DOOR_MAX=1.13,doorCuts={},innerCuts={};
// split a mesh into what's left and the two doors. Every new corner remembers which triangle it came from, so dents carry over
function cutMesh(g,poly,xmin,rim){const P=g.attributes.position.array,N=g.attributes.normal,U=g.attributes.uv,I=g.index.array,n=P.length/3,E=[];let cz=0,cy=0;for(const[z,y]of poly){cz+=z/poly.length;cy+=y/poly.length}
  poly.forEach((a,k)=>{const b=poly[(k+1)%poly.length];let nz=b[1]-a[1],ny=-(b[0]-a[0]);const l=Math.hypot(nz,ny);nz/=l;ny/=l;if((cz-a[0])*nz+(cy-a[1])*ny<0){nz=-nz;ny=-ny}E.push([nz,ny,-(a[0]*nz+a[1]*ny)])}); // inward normals
  const mk=()=>({s:[],w:[],o:[],nn:[],I:[]}),body=mk(),D=[mk(),mk()],zmin=Math.min(...poly.map(p=>p[0])),zmax=Math.max(...poly.map(p=>p[0])),ymin=Math.min(...poly.map(p=>p[1])),ymax=Math.max(...poly.map(p=>p[1]));
  const put=(m,t,w,off=0,nn=null)=>{m.s.push(t[0],t[1],t[2]);m.w.push(w[0],w[1],w[2]);m.o.push(off);m.nn.push(nn);return m.s.length/3-1};const keep=[];
  // the door edges are painted metal all the way round, even beside the glass
  let pu=null;if(rim){let bd=9;const tz=(poly[0][0]+poly[1][0])/2,ty=poly[0][1]+(ymax-ymin)*.3;for(let q=0;q<I.length;q+=3){const a=I[q]*3,b=I[q+1]*3,c=I[q+2]*3,m=(P[a]+P[b]+P[c])/3;if(m>-xmin)continue;const d=Math.hypot((P[a+2]+P[b+2]+P[c+2])/3-tz,(P[a+1]+P[b+1]+P[c+1])/3-ty);if(d<bd){bd=d;pu=[U.getX(I[q]),U.getY(I[q])]}}}
  for(let q=0;q<I.length;q+=3){const t=[I[q],I[q+1],I[q+2]],z=t.map(i=>P[i*3+2]),y=t.map(i=>P[i*3+1]),x=t.map(i=>P[i*3]),mx=(x[0]+x[1]+x[2])/3;
    if(Math.abs(mx)<xmin||Math.max(...z)<zmin||Math.min(...z)>zmax||Math.max(...y)<ymin||Math.min(...y)>ymax){keep.push(...t);continue}
    const ax=x[1]-x[0],ay=y[1]-y[0],az=z[1]-z[0],bx=x[2]-x[0],by=y[2]-y[0],bz=z[2]-z[0],nx=ay*bz-az*by,l=Math.hypot(nx,az*bx-ax*bz,ax*by-ay*bx)||1;if(Math.abs(nx)/l<.33&&!(Math.abs(mx)>xmin+.32&&rim)){keep.push(...t);continue}
    let ins=[[1,0,0],[0,1,0],[0,0,1]];const outs=[];const at=w=>[z[0]*w[0]+z[1]*w[1]+z[2]*w[2],y[0]*w[0]+y[1]*w[1]+y[2]*w[2]];
    for(const e of E){const a=[],b=[],f=ins.map(w=>{const p=at(w);return p[0]*e[0]+p[1]*e[1]+e[2]});for(let i=0;i<ins.length;i++){const j=(i+1)%ins.length,fi=f[i],fj=f[j];if(fi>=-1e-6)a.push(ins[i]);if(fi<=1e-6)b.push(ins[i]);if(fi>1e-6&&fj<-1e-6||fi<-1e-6&&fj>1e-6){const k=fi/(fi-fj),w=ins[i].map((v,c)=>v+(ins[j][c]-v)*k);a.push(w);b.push(w)}}if(b.length>2)outs.push(b);ins=a;if(ins.length<3)break}
    if(ins.length<3){keep.push(...t);continue}const sd=mx>0?1:0,m=D[sd];
    if(!outs.length){const v=[[1,0,0],[0,1,0],[0,0,1]].map(w=>put(m,t,w));m.I.push(...v);continue}
    for(const[pg,M]of[[ins,m],...outs.map(o=>[o,body])]){const v=pg.map(w=>put(M,t,w));for(let i=1;i<v.length-1;i++)M.I.push(v[0],v[i],v[i+1])}
    // the thickness of the door, and the frame it shuts into
    if(rim)for(const e of E)for(let i=0;i<ins.length;i++){const a=ins[i],b=ins[(i+1)%ins.length],p=at(a),r=at(b);if(Math.abs(p[0]*e[0]+p[1]*e[1]+e[2])>1e-4||Math.abs(r[0]*e[0]+r[1]*e[1]+e[2])>1e-4||Math.hypot(p[0]-r[0],p[1]-r[1])<.002)continue;const dir=sd?-1:1;
      {const v=[put(m,t,a,0,[0,-e[1],-e[0]]),put(m,t,b,0,[0,-e[1],-e[0]]),put(m,t,b,dir*.09,[0,-e[1],-e[0]]),put(m,t,a,dir*.09,[0,-e[1],-e[0]])];m.I.push(v[0],v[1],v[2],v[0],v[2],v[3],v[0],v[2],v[1],v[0],v[3],v[2])}
      {const v=[put(body,t,a,0,[0,e[1],e[0]]),put(body,t,b,0,[0,e[1],e[0]]),put(body,t,b,dir*.1,[0,e[1],e[0]]),put(body,t,a,dir*.1,[0,e[1],e[0]])];body.I.push(v[0],v[1],v[2],v[0],v[2],v[3],v[0],v[2],v[1],v[0],v[3],v[2])}}}
  const build=(m,orig)=>{const k=m.s.length/3,b=orig?n:0,T=b+k,p=new Float32Array(T*3),nr=new Float32Array(T*3),u=new Float32Array(T*2);if(orig){p.set(P);for(let i=0;i<n;i++){nr[i*3]=N.getX(i);nr[i*3+1]=N.getY(i);nr[i*3+2]=N.getZ(i);u[i*2]=U.getX(i);u[i*2+1]=U.getY(i)}}
    for(let i=0;i<k;i++){let a=0,c=0;for(let j=0;j<3;j++){const s=m.s[i*3+j],w=m.w[i*3+j];a+=U.getX(s)*w;c+=U.getY(s)*w}if(m.nn[i]&&pu){a=pu[0];c=pu[1]}u[(b+i)*2]=a;u[(b+i)*2+1]=c}
    const G0=new T3.BufferGeometry();G0.setAttribute('position',new T3.BufferAttribute(p,3));G0.setAttribute('normal',new T3.BufferAttribute(nr,3));G0.setAttribute('uv',new T3.BufferAttribute(u,2));G0.setIndex([...(orig?keep:[]),...m.I.map(i=>i+b)]);G0.src={s:new Int32Array(m.s),w:new Float32Array(m.w),o:new Float32Array(m.o),nn:m.nn,b};follow(G0,g);G0.computeBoundingSphere();return G0};
  return{body:build(body,true),d:[build(D[0]),build(D[1])]}}
// put every cut corner back where its triangle is now
function follow(G0,g){const{s,w,o,nn,b}=G0.src,P=g.attributes.position.array,N=g.attributes.normal,p=G0.attributes.position.array,q=G0.attributes.normal.array;if(b){p.set(P);for(let i=0;i<b;i++){q[i*3]=N.getX(i);q[i*3+1]=N.getY(i);q[i*3+2]=N.getZ(i)}}
  for(let i=0;i<o.length;i++){const e=(b+i)*3;for(let c=0;c<3;c++){let v=0,m=0;for(let j=0;j<3;j++){const a=s[i*3+j]*3+c;v+=P[a]*w[i*3+j];m+=(c===0?N.getX(s[i*3+j]):c===1?N.getY(s[i*3+j]):N.getZ(s[i*3+j]))*w[i*3+j]}p[e+c]=v+(c===0?o[i]:0);q[e+c]=nn[i]?nn[i][c]:m}}
  G0.attributes.position.needsUpdate=G0.attributes.normal.needsUpdate=true}
const doorCut=k=>doorCuts[k]||(doorCuts[k]=cutMesh(carMesh(k),DOOR[k].o,DOOR[k].x,true));
function innerCut(D){const k=D.m;if(innerCuts[k]!==undefined)return innerCuts[k];if(!D.in)return innerCuts[k]=null;const q=D.in;return innerCuts[k]=cutMesh(carMesh('_inner'),DOOR[k].o.map(([z,y])=>[(z-q[5])/q[2],(y-q[4])/q[1]]),DOOR[k].ix/q[0],false)}
const _dv=new T3.Vector3(),doorOf=side=>SD>0?side:1-side;
Object.assign(Car.prototype,{
  // side: 0 is the driver's door (their right), 1 the passenger's. to: how far open, 0 to 1
  swing(side,to,rate=7){return this.push(doorOf(side),to,rate)},
  push(side,to,rate=7){this.dT=this.dT||[0,0];this.dA=this.dA||[0,0];this.dR=this.dR||[7,7];if(to>0&&!this.dT[side]&&this.dA[side]<.02)this.creak&&this.creak();this.dT[side]=to;this.dR[side]=rate;if(to>0||this.dA[side]>0)this.split()},
  open(side){return this.dA?this.dA[doorOf(side)]:0},
  split(){if(this.cut||this.dead)return;const k=this.D.m,C=this.own?fineCut(k):doorCut(k),J=innerCut(this.D),O=DOOR[k];let B=C.body,E=C.d;this.cutOwn=!!this.own;if(this.own){const cp=g=>{const q=g.clone();q.src=g.src;q.setAttribute('aO',g.attributes.position);follow(q,this.own);return q};B=cp(B);E=E.map(cp)}
    this.cut=B;this.body.geometry=this.glass.geometry=B;if(J&&this.inner)this.inner.geometry=J.body;
    if(!this.doors){this.doors=[0,1].map(i=>{const h=new T3.Group(),s=i?1:-1;let hz=0,hy=0;for(const[z,y]of O.o)if(z>hz){hz=z;hy=y}h.hx=s*(this.W-.05);h.hz=hz-.02;h.hy=O.up?.85:0;h.position.set(h.hx,h.hy,h.hz);const add=(g,m)=>{const q=new T3.Mesh(g,m);q.position.set(-h.hx,-h.hy,-h.hz);h.add(q);return q};h.b=add(E[i],this.mt.body);h.b.castShadow=h.b.receiveShadow=true;h.g=add(E[i],this.mt.glass);h.g.renderOrder=3;if(J&&this.inner){h.i=add(J.d[i],this.inner.material);h.i.scale.copy(this.inner.scale);h.i.position.add(this.inner.position);h.i.position.x+=s*.07}this.tilt.add(h);return h})}
    else this.doors.forEach((h,i)=>{h.b.geometry=h.g.geometry=E[i];h.visible=true});this.hang()},
  // both doors shut: back to a single piece, unless a window has gone
  join(){if(!this.cut||this.smashed)return;if(this.cutOwn){this.cut.dispose();for(const h of this.doors)h.b.geometry.dispose()}this.cut=null;this.body.geometry=this.glass.geometry=this.own||carMesh(this.D.m);if(this.inner)this.inner.geometry=carMesh('_inner');for(const h of this.doors)h.visible=false},
  hang(){const up=DOOR[this.D.m].up;this.doors.forEach((h,i)=>{const a=(this.dA?this.dA[i]:0)*DOOR_MAX;if(up)h.rotation.set(a*.92,0,(i?-1:1)*a*.22);else h.rotation.y=(i?-1:1)*a;h.g.visible=this.near!==false&&!(this.smashed&1<<i);if(h.i)h.i.visible=this.near!==false})},
  stepDoors(dt){if(!this.cut)return;if(this.dead)return;let shut=true;for(const i of[0,1]){const t=this.dT?this.dT[i]:0,a=this.dA?this.dA[i]:0;if(a===t&&!t)continue;
      // pull away with one hanging open and it slams itself
      if(t>0&&this.speed>4.5&&this.fwd>0)this.push(i,0,5+this.speed*.4);if(t>0&&this.fwd<-3)this.dT[i]=1;
      const T=this.dT[i],r=this.dR[i];let n=damp(a,T,r,dt);if(Math.abs(n-T)<.02){n=T}if(T===0){n=Math.max(0,Math.min(n,a-dt*1.1))}if(n===0&&a>0)this.slam(i);this.dA[i]=n;if(n>0)shut=false}
    this.hang();if(shut&&(this.dT?this.dT[0]===0&&this.dT[1]===0:true))this.join()},
  slam(){const v=Snd.far(this,45);if(v>.02){Snd.play('carshut',v)}},
  creak(){const v=Snd.far(this,45);if(v>.02){Snd.play('caropen',v,{len:.4})}},
  // the glass in one door goes
  smash(side,d){side=doorOf(side);if((this.smashed||0)&1<<side)return false;this.split();this.smashed=(this.smashed||0)|1<<side;this.hang();const O=DOOR[this.D.m].o,z=(O[0][0]+O[1][0])/2-.05,y=Math.max(...O.map(p=>p[1]))-.22,s=side?1:-1,q=this.at(s*this.W,y,z,new T3.Vector3());{const c=Math.cos(this.h),n=Math.sin(this.h),D=d||{x:-c*s*.7,y:0,z:n*s*.7};Glass.gravel(q.x,q.y,q.z,this.h,.36,.15,D);Glass.gravel(q.x,q.y,q.z,this.h,.36,.15,{x:-D.x*.4,y:0,z:-D.z*.4},22)}const v=Snd.far(this,50);Snd.play('glass',v);return true},
  // a point given in the car's own space, out in the world
  at(x,y,z,o=_dv){const s=Math.sin(this.h),c=Math.cos(this.h);return o.set(this.x+x*c+z*s,this.y+(this.lift||0)-(this.squat||0)+y,this.z+z*c-x*s)},
  rel(p){const s=Math.sin(this.h),c=Math.cos(this.h),x=p.x-this.x,z=p.z-this.z;return[x*c-z*s,x*s+z*c]}, // [sideways, forwards]
  // somewhere on a door, wherever it has swung to
  onDoor(side,x,y,z,o=_dv){side=doorOf(side);this.split();const h=this.doors[side];this.hang();h.updateMatrix();o.set((side?1:-1)*x-h.hx,y-h.hy,z-h.hz).applyMatrix4(h.matrix);return this.at(o.x,o.y,o.z,o)}});
