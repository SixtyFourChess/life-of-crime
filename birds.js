// Birds with a proper shape: a neck, a beak, folded wings with bars on them, a tail, and legs that walk.
// Pigeons mostly, sparrows and crows here and there, gulls near the water.
{const RING=12;
// a skin stretched over a row of rings. Each ring: [y, z, half width, half height, lean, colour, colour underneath]
const loft=(S,caps=true)=>{const P=[],C=[],I=[],a=new T3.Color(),b=new T3.Color();for(const[y,z,rx,ry,l,c,u]of S){a.set(c);b.set(u===undefined?c:u);for(let i=0;i<RING;i++){const t=i/RING*6.2832,s=Math.sin(t),k=Math.cos(t);P.push(s*rx,y+k*ry*Math.cos(l),z-k*ry*Math.sin(l));const q=k<-.25?b:a;C.push(q.r,q.g,q.b)}}
  for(let j=0;j<S.length-1;j++)for(let i=0;i<RING;i++){const n=(i+1)%RING,A=j*RING+i,B=j*RING+n,D=A+RING,E=B+RING;I.push(A,D,B,B,D,E)}
  if(caps)for(const j of[0,S.length-1]){const c=P.length/3,o=j*RING;P.push(0,S[j][0],S[j][1]);C.push(C[o*3],C[o*3+1],C[o*3+2]);for(let i=0;i<RING;i++){const n=(i+1)%RING;j?I.push(c,o+n,o+i):I.push(c,o+i,o+n)}}
  return geo0(P,C,I)};
const geo0=(P,C,I)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g};
const join=L=>{const P=[],C=[],I=[];for(const g of L){const o=P.length/3;P.push(...g.attributes.position.array);C.push(...g.attributes.color.array);for(const i of g.index.array)I.push(i+o)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g};
const flip=g=>{const q=g.clone(),p=q.attributes.position,I=q.index.array.slice();for(let i=0;i<p.count;i++)p.setX(i,-p.getX(i));for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}q.setIndex([...I]);q.computeVertexNormals();return q};
// a flat feathered shape: outline points [x,z] with a colour each, a little thickness so it catches the light from both sides
const vane=(L,y=0,sag=0)=>{const P=[],C=[],I=[],c=new T3.Color(),n=L.length;for(const h of[.004,-.004])for(const[x,z,k]of L){c.set(k);P.push(x,y+h-sag*x*x,z);C.push(c.r*(h<0?.85:1),c.g*(h<0?.85:1),c.b*(h<0?.85:1))}for(let i=1;i<n-1;i++){I.push(0,i,i+1);I.push(n,n+i+1,n+i)}return geo0(P,C,I)};
const W=0xffffff,D=0x3a3d45,M=0x9a9ca4;
const body=join([loft([[.118,-.108,.012,.01,.1,W],[.12,-.085,.03,.026,.1,W],[.122,-.06,.045,.04,.05,W,0xe8e8ec],[.124,-.02,.056,.053,0,W,0xe4e4e8],[.126,.015,.0605,.058,.05,W,0xe0e0e6],[.131,.045,.057,.058,.22,W,0xd8d4e0],[.141,.068,.047,.05,.5,0xe8e8f0,0xccc4dc],[.156,.085,.035,.038,.85,0xc8dcd4,0xb8a8d0],[.168,.094,.029,.031,1,0xb8dcc8,0xb090c8]]),
  // tail: a fan with a dark band across the end
  vane([[0,-.07,W],[.026,-.1,W],[.034,-.175,W],[.03,-.2,D],[0,-.208,D],[-.03,-.2,D],[-.034,-.175,W],[-.026,-.1,W]],.114)]);
// neck in its own colour, so pigeons can have the green and purple
const neck=loft([[.144,.07,.0455,.0485,.55,0xc0b8d0],[.157,.085,.037,.039,.85,0xc890d8],[.17,.0945,.0318,.0335,1.05,0xe8b8e0],[.183,.1005,.0282,.0295,1.15,0xb0ffd8],[.197,.1065,.0252,.0268,1.05,0xc8f8e0]],false);
const head=loft([[.188,.1025,.0245,.0265,1.15,W],[.203,.1095,.025,.0262,.9,W],[.212,.117,.0238,.0235,.5,W],[.2145,.128,.0185,.0182,.2,W],[.2135,.1375,.0115,.0115,.05,W],[.2125,.143,.0055,.0055,0,W]]);
const bill=join([loft([[.212,.138,.0068,.0066,0,0x4a4446],[.2105,.151,.0042,.0045,0,0x3a3436],[.2055,.161,.0015,.0018,0,0x2a2628]].map(r=>[r[0],r[1],r[2],r[3],0,r[5]])),...[-1,1].map(s=>{const g=new T3.SphereGeometry(.0042,8,6);g.translate(s*.0196,.2155,.1225);const o=[],i0=new T3.Color(0xe8641c),p=g.attributes.position;for(let i=0;i<p.count;i++)o.push(i0.r,i0.g,i0.b);const q=new T3.SphereGeometry(.0027,6,5);q.translate(s*.0222,.2155,.1229);const z=q.attributes.position.count;g.setAttribute('color',new T3.Float32BufferAttribute(o,3));q.setAttribute('color',new T3.Float32BufferAttribute(new Array(z*3).fill(.01),3));return join([g,q])}),
  // the pale lump over the beak
  (()=>{const g=new T3.SphereGeometry(.0062,6,5);g.scale(1,.7,1.2);g.translate(0,.2195,.142);g.setAttribute('color',new T3.Float32BufferAttribute(new Array(g.attributes.position.count*3).fill(.85),3));return g})()]);
// wing shut against the side: long, pointed past the tail, two dark bars and dark tips
const shut0=loft([[.142,.064,.006,.008,0,W],[.14,.05,.014,.026,0,W],[.138,.03,.0175,.036,0,W],[.136,.005,.0185,.0405,0,W],[.1355,-.009,.0185,.041,0,W],[.135,-.011,.0186,.041,0,D],[.134,-.021,.0186,.04,0,D],[.1335,-.023,.0185,.04,0,W],[.131,-.042,.0175,.037,0,W],[.1305,-.044,.0175,.037,0,D],[.129,-.056,.0165,.034,0,D],[.1285,-.058,.0165,.034,0,W],[.126,-.085,.013,.026,0,M],[.123,-.115,.009,.017,0,0x5a5d66],[.12,-.145,.005,.009,0,D],[.118,-.172,.002,.004,0,0x24262c]]);
const wingIn=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);p.setX(i,p.getX(i)+.046-Math.max(0,-z-.03)*.27-Math.max(0,z-.03)*.35-(p.getY(i)-.135)*.18)}g.computeVertexNormals();return g},foldL=wingIn(shut0.clone()),foldR=flip(foldL);
// wing open, in two pieces: arm, then hand with fingers
const armL=vane([[0,.045,W],[.1,.062,W],[.14,.055,W],[.14,-.052,M],[.1,-.068,D],[.05,-.066,M],[0,-.05,W]],0,.3),handL=vane([[0,.055,W],[.055,.042,W],[.12,.005,M],[.185,-.05,D],[.165,-.066,D],[.15,-.05,D],[.128,-.078,D],[.112,-.058,D],[.085,-.08,D],[.066,-.058,M],[.035,-.072,D],[0,-.052,M]],0,.4),armR=flip(armL),handR=flip(handL);
const leg=(()=>{const c=0xa8524c,g=[],add=(w,h,d,x,y,z,rx=0)=>{const q=new T3.BoxGeometry(w,h,d);q.rotateX(rx);q.translate(x,y,z);const n=q.attributes.position.count,k=new T3.Color(c),a=[];for(let i=0;i<n;i++)a.push(k.r,k.g,k.b);q.setAttribute('color',new T3.Float32BufferAttribute(a,3));g.push(q)};add(.011,.04,.013,0,-.012,0,.15);add(.0065,.052,.0065,0,-.052,.0,-.12);for(const a of[-.5,0,.5]){const q=new T3.BoxGeometry(.005,.005,.034);q.translate(0,0,.016);q.rotateY(a);q.translate(0,-.079,.002);const n=q.attributes.position.count,k=new T3.Color(c),z=[];for(let i=0;i<n;i++)z.push(k.r,k.g,k.b);q.setAttribute('color',new T3.Float32BufferAttribute(z,3));g.push(q)}add(.005,.005,.018,0,-.079,-.01);return join(g)})();
// who they are: size, body, wings, neck, head, legs
const KINDS={pigeon:()=>{const c=any([[0x9c9fa8,0xaaacb4,0x5f9a88],[0x96999f,0xa8abb2,0x8a72a8],[0x70737c,0x62656e,0x4f8478],[0x4a4e5a,0x43464f,0x4a5f6a],[0xe6e3dd,0xe9e6e0,0xcfcac2],[0x8d6f5f,0x9a7a68,0x7a5a5a],[0xaeb0b6,0xd8d8d8,0x68a090]]);return{s:R(1.08,1.22),b:c[0],w:c[1],n:c[2],h:new T3.Color(c[0]).multiplyScalar(.72).getHex(),l:1}},
  sparrow:()=>({s:R(.5,.58),b:any([0xa8927a,0x9a866e]),w:0x7a5a3e,n:0x4a3a2c,h:0x7d6550,l:.45,hop:1}),crow:()=>({s:R(1.42,1.6),b:0x15161a,w:0x111216,n:0x181a24,h:0x121317,l:.1}),gull:()=>({s:R(1.4,1.62),b:0xf2f2ef,w:0xa9b0b8,n:0xf4f4f2,h:0xf6f6f4,l:1.3})};
mkBirds=()=>{const F=11,NB=F*6,mat=new T3.MeshPhongMaterial({color:0xffffff,vertexColors:true,shininess:34,specular:0x24282c}),wm=new T3.MeshLambertMaterial({color:0xffffff,vertexColors:true}),mk=(g,n=NB,m=mat,sh=false)=>{const q=new T3.InstancedMesh(g,m,n);q.frustumCulled=false;q.castShadow=sh;q.receiveShadow=true;q.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);scene.add(q);return q};
  const Q={NB,M:{body:mk(body,NB,mat,true),neck:mk(neck),head:mk(head,NB,mat,true),bill:mk(bill),fl:mk(foldL,NB,mat,true),fr:mk(foldR,NB,mat,true),al:mk(armL,NB,wm,true),ar:mk(armR,NB,wm,true),hl:mk(handL,NB,wm,true),hr:mk(handR,NB,wm,true),leg:mk(leg,NB*2,mat)},B:[...Array(NB)].map((_,i)=>({f:Math.floor(i/6),i,x:0,y:-50,z:0,h:0,vx:0,vy:0,vz:0,fly:0,t:R(3),ph:R(6),st:0,k:{s:1}})),flocks:[...Array(F)].map(()=>({x:0,z:0,on:false,t:R(2),n:6}))};
  for(const m of Object.values(Q.M))for(let i=0;i<m.count;i++)m.setMatrixAt(i,bZ);return Q};
const paint=(Q,b)=>{const k=b.k,c=new T3.Color(),M=Q.M,i=b.i;for(const[m,v]of[['body',k.b],['neck',k.n],['head',k.h],['fl',k.w],['fr',k.w],['al',k.w],['ar',k.w],['hl',k.w],['hr',k.w]])M[m].setColorAt(i,c.set(v));for(const s of[0,1])M.leg.setColorAt(i*2+s,c.setRGB(k.l,k.l,k.l));for(const m of Object.values(M))m.instanceColor.needsUpdate=true};
const A=new T3.Matrix4(),B1=new T3.Matrix4(),C1=new T3.Matrix4(),T1=new T3.Matrix4(),E=new T3.Euler(),q0=new T3.Quaternion(),p0=new T3.Vector3(),s0=new T3.Vector3();
const local=(x,y,z,rx=0,ry=0,rz=0)=>T1.makeRotationFromEuler(E.set(rx,ry,rz,'YXZ')).setPosition(x,y,z);
stepBirds=function(dt){const o=pos(),Q=Birds,{B,flocks,M}=Q,night=ENV.uNight.value>.6,shore=(x,z)=>groundY(x,z)<.05||Math.max(Math.abs(x),Math.abs(z))>HALF-14||RJ>=0&&z>RZ0-26&&z<RZ1+26;
  flocks.forEach((f,i)=>{if((f.t-=dt)>0)return;f.t=.5;if(f.on){const d=dist(f,o);if(d>85)f.on=false;return}if(night||Math.random()<.5||B.some(b=>b.f===i&&b.fly))return;for(let k=0;k<6;k++){const b=any(roam),park=b.kind==='park',e=any(DIR),x=park?b.x+R(-15,15):b.x+e[0]*21.6+e[1]*R(-17,17),z=park?b.z+R(-15,15):b.z+e[1]*21.6+e[0]*R(-17,17),d=Math.hypot(x-o.x,z-o.z);if(d<18||d>75||inView(x,z)||(park&&Math.hypot(x-b.x,z-b.z)<7))continue;
      const r=Math.random(),kind=shore(x,z)&&r<.6?'gull':park&&r<.3||r<.14?'sparrow':r>.9?'crow':'pigeon',n=kind==='crow'?2:kind==='gull'?3:6;f.x=x;f.z=z;f.on=true;f.k=kind;let c=0;for(const q of B)if(q.f===i){q.off=c++>=n;q.k=KINDS[kind]();paint(Q,q);q.x=x+R(-1.8,1.8);q.z=z+R(-1.8,1.8);q.y=groundY(q.x,q.z);q.fly=0;q.h=R(6.3);q.t=R(2);q.land=0}break}});
  flocks.forEach((f,i)=>{if(!f.on||f.up)return;const sp=G.car?G.car.speed:Math.abs(player.sp);let hit=dist(f,o)<(G.car?9:player.sneak?2:sp>5?6.5:f.k==='sparrow'?4.4:3.2);if(!hit&&G.time-(G.bang||-9)<.3&&dist(f,o)<45)hit=true;if(!hit)for(const c of cars)if(c.speed>3&&dist(c,f)<5){hit=true;break}
    if(hit){f.on=false;Snd.flutter(Snd.near(dist(f,o),40));const a=Math.atan2(f.x-o.x,f.z-o.z);for(const q of B)if(q.f===i&&!q.fly){q.fly=.001;q.wait=R(0,.22);const h=a+R(-.6,.6),v=R(5,8);q.vx=Math.sin(h)*v;q.vz=Math.cos(h)*v;q.vy=R(3.4,5.2);q.turn=R(-.5,.5);q.h=h}}});
  const cx=cam.position.x,cz=cam.position.z;
  for(let i=0;i<B.length;i++){const b=B[i],k=b.k;if(b.off||!flocks[b.f].on&&!b.fly||G.mode==='title'&&0){if(!b.hid){b.hid=1;for(const n in M)if(n!=='leg')M[n].setMatrixAt(i,bZ);M.leg.setMatrixAt(i*2,bZ);M.leg.setMatrixAt(i*2+1,bZ)}continue}b.hid=0;
    let peck=b.pk||0,flap=0,air=0,roll=0,lift=0,bob=0,stride=0;
    if(b.fly&&(b.wait||0)>0){b.wait-=dt;peck=0}
    else if(b.fly){b.fly+=dt;air=1;const e=b.fly;
      // a hard climb first, then a long turn with a rest between beats
      const a=(b.turn||0)*cl(e-1,0,1)*dt,c=Math.cos(a),s=Math.sin(a),vx=b.vx*c+b.vz*s;b.vz=b.vz*c-b.vx*s;b.vx=vx;b.h=Math.atan2(b.vx,b.vz);b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vy=damp(b.vy,e<2?2.8:1.5,.8,dt);roll=-(b.turn||0)*cl(e-1,0,1)*.7;
      const glide=e>2.2&&Math.sin(e*1.3+b.ph)>.55;b.gl=damp(b.gl||0,glide?1:0,6,dt);b.fp=(b.fp||b.ph)+dt*(e<1.2?52:34)/Math.sqrt(k.s);flap=lerp(Math.sin(b.fp)*(e<1.2?1.15:.8)+.12,.2,b.gl);if(e>9){b.fly=0;b.y=-50;b.off=1}}
    else{b.t-=dt;if(b.t<0){b.t=R(.7,2.8);b.go=Math.random()<.52;b.turn=R(-1.7,1.7);b.pg=!b.go&&Math.random()<.7;const f=flocks[b.f];if(b.go&&Math.hypot(b.x-f.x,b.z-f.z)>2.6)b.turn=angd(b.h,Math.atan2(f.x-b.x,f.z-b.z))}
      if(b.go){const st=dt*2.6*Math.min(1,b.t+.2);b.h+=cl(b.turn,-st,st);b.turn-=cl(b.turn,-st,st);const v=(k.hop?.7:.34)*Math.sqrt(k.s);b.x+=Math.sin(b.h)*dt*v;b.z+=Math.cos(b.h)*dt*v;b.w=(b.w||0)+dt*v/(.085*k.s);if(k.hop)lift=Math.abs(Math.sin(b.w*1.6))*.035;else{stride=Math.sin(b.w*1.5708*1.0);
          // the head stays put while the body walks under it, then darts forward
          const u=((b.w%1)+1)%1;bob=u<.72?.016-.034*(u/.72):-.018+.034*((u-.72)/.28)}}
      // three or four quick pecks, then a look round
      const want=b.pg&&!b.go?(Math.sin(G.time*2.1+b.ph)>-.35?.62+.38*Math.max(0,Math.sin(G.time*15+b.ph)):0):0;peck=b.pk=damp(peck,want,want>peck?16:12,dt);b.y=groundY(b.x,b.z)}
    const near=(b.x-cx)**2+(b.z-cz)**2<1600,sc=k.s;b.air=damp(b.air||0,air,air?14:8,dt);
    const pit=air?-.55*Math.exp(-b.fly*.9)-.05:peck*.78;q0.setFromEuler(E.set(pit,b.h,roll,'YXZ'));const gy=.085*sc;A.compose(p0.set(b.x,b.y+(air?0:gy)+lift,b.z),q0,s0.set(sc,sc,sc));
    // the body turns about the legs, not about the ground
    A.multiply(B1.makeTranslation(0,-.085,0));M.body.setMatrixAt(i,A);
    const look=air||b.go||peck>.1?0:Math.sin(G.time*.9+b.ph)*Math.sin(G.time*.37+b.ph*2)>.35?.8*Math.sign(Math.sin(b.ph*9)):0;b.lk=damp(b.lk||0,look,18,dt);
    // neck and head go down together when it pecks, and reach forward in the air
    B1.multiplyMatrices(A,local(0,.15,.075,peck*1.05+b.air*.75,b.lk*.3,0));B1.multiply(C1.makeTranslation(0,-.15,-.075+bob*.6));M.neck.setMatrixAt(i,B1);B1.multiply(local(0,.192,.106,peck*.35-b.air*.7-pit*(air?1:0)*.5,b.lk,0));B1.multiply(C1.makeTranslation(0,-.192,-.106+bob*.5));M.head.setMatrixAt(i,B1);M.bill.setMatrixAt(i,near?B1:bZ);
    if(air){M.fl.setMatrixAt(i,bZ);M.fr.setMatrixAt(i,bZ);const f2=lerp(Math.sin((b.fp||0)-.9)*.75-.12,-.06,b.gl||0);for(const s of[1,-1]){B1.multiplyMatrices(A,local(s*.035,.15,.02,0,0,s*flap));M[s>0?'al':'ar'].setMatrixAt(i,B1);B1.multiply(local(s*.14,-.006,0,0,s*.12,s*f2));M[s>0?'hl':'hr'].setMatrixAt(i,B1)}}
    else{for(const n of['al','ar','hl','hr'])M[n].setMatrixAt(i,bZ);M.fl.setMatrixAt(i,A);M.fr.setMatrixAt(i,A)}
    // legs hang straight down from the hips whatever the body is doing
    for(const s of[0,1]){if(!near){M.leg.setMatrixAt(i*2+s,bZ);continue}const w=s?1:-1,sw=stride*w;if(air){B1.multiplyMatrices(A,local(w*.02,.09,-.02,1.25,0,0))}else{q0.setFromEuler(E.set(-sw*.55,b.h,0,'YXZ'));B1.compose(p0.set(b.x+Math.cos(b.h)*w*.021*sc,b.y+.083*sc+lift+Math.max(0,b.go&&!k.hop?Math.cos(b.w*1.5708)*w:0)*.012*sc,b.z-Math.sin(b.h)*w*.021*sc),q0,s0.set(sc,sc,sc))}M.leg.setMatrixAt(i*2+s,B1)}}
  for(const n in M)M[n].instanceMatrix.needsUpdate=true}}
