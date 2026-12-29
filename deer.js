// Red deer. The skeleton and the way they move come from deerd.js; the body is rounded out here, the coat is painted by where on the
// animal you are, and up close every hair is there: the coat is drawn in layers, each one a little further out than the last.
const Deer={T:{},P:null,
  // round off the corners without shrinking the legs: every new surface still passes through the shape it came from
  smooth(D,levels){const b=(s,T)=>{const q=atob(s),u=new Uint8Array(q.length);for(let i=0;i<u.length;i++)u[i]=q.charCodeAt(i);return new T(u.buffer)},n0=D.v,J=D.names.length,K=8+J,P=b(D.pos,Int16Array),jt=b(D.j,Uint8Array),w=b(D.w,Uint8Array),tr=b(D.r,Uint8Array);let I=Uint32Array.from(b(D.i,Uint16Array)),A=new Float32Array(n0*K);
    for(let i=0;i<n0;i++){for(let k=0;k<3;k++)A[i*K+k]=P[i*3+k]/32767*D.s;for(let k=0;k<4;k++)A[i*K+8+jt[i*4+k]]+=w[i*4+k]/255}
    {const c=new Float32Array(n0);const L=[0,2,3,5,9];for(let t=0;t<tr.length;t++)for(let k=0;k<3;k++){const v=I[t*3+k];c[v]++;const q=L.indexOf(tr[t]);if(q>=0)A[v*K+3+q]++}for(let i=0;i<n0;i++)for(let k=3;k<8;k++)A[i*K+k]/=c[i]||1}
    let n=n0;const eye=new Uint8Array(n0);for(let t=0;t<tr.length;t++)if(tr[t]===5||tr[t]===6)for(let k=0;k<3;k++)eye[I[t*3+k]]=1;
    for(let L=0;L<levels;L++){const E=new Map(),key=(a,c)=>a<c?a*4194304+c:c*4194304+a,ed=[];
      for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){const a=I[t+k],c=I[t+(k+1)%3],o=I[t+(k+2)%3],q=key(a,c);let e=E.get(q);if(e===undefined){e=ed.length;E.set(q,e);ed.push([a,c,o,-1])}else if(ed[e][3]<0)ed[e][3]=o}
      const nb=Array.from({length:n},()=>[]),bd=Array.from({length:n},()=>[]);for(const e of ed){nb[e[0]].push(e[1]);nb[e[1]].push(e[0]);if(e[3]<0){bd[e[0]].push(e[1]);bd[e[1]].push(e[0])}}
      const beta=m=>m===3?3/16:3/(8*m);
      // where each corner would end up, and how far to lean the other way first
      const C=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)C[i*3+k]=A[i*K+k];const O=C.slice();
      for(let it=0;it<4;it++){const Q=C.slice();for(let i=0;i<n;i++){const N=nb[i],m=N.length;if(!m)continue;for(let k=0;k<3;k++){let v;if(bd[i].length===2)v=(C[i*3+k]*4+C[bd[i][0]*3+k]+C[bd[i][1]*3+k])/6;else{const g=1/(3/(8*beta(m))+m);let s=0;for(const j of N)s+=C[j*3+k];v=C[i*3+k]*(1-m*g)+s*g}Q[i*3+k]=C[i*3+k]+(O[i*3+k]-v)*.8}}C.set(Q)}
      const S=A.slice();for(let i=0;i<n;i++)for(let k=0;k<3;k++)S[i*K+k]=C[i*3+k];
      const B=new Float32Array((n+ed.length)*K);for(let i=0;i<n;i++){const N=nb[i],m=N.length,x=bd[i].length===2;for(let k=0;k<K;k++){let v=S[i*K+k];if(x)v=v*.75+(S[bd[i][0]*K+k]+S[bd[i][1]*K+k])*.125;else if(m){let s=0;const g=beta(m);for(const j of N)s+=S[j*K+k];v=v*(1-m*g)+s*g}B[i*K+k]=v}}
      ed.forEach(([a,c,o,q],e)=>{for(let k=0;k<K;k++)B[(n+e)*K+k]=q<0?(S[a*K+k]+S[c*K+k])/2:(S[a*K+k]+S[c*K+k])*.375+(S[o*K+k]+S[q*K+k])*.125});
      const X=new Uint32Array(I.length*4);let z=0;for(let t=0;t<I.length;t+=3){const[a,c,d]=[I[t],I[t+1],I[t+2]],e=n+E.get(key(a,c)),f=n+E.get(key(c,d)),g=n+E.get(key(d,a));for(const v of[a,e,g,c,f,e,d,g,f,e,f,g])X[z++]=v}A=B;I=X;n+=ed.length}
    return{A,I,n,K,J,eye}},
  // the coat, in the order you'd paint it
  coat(kind,M,D){const{A,n,K}=M,c=new Float32Array(n*3),f=new Float32Array(n),mt=new Float32Array(n),h=x=>x<0?0:x>1?1:x,st=(a,b,x)=>{x=h((x-a)/(b-a));return x*x*(3-2*x)},hx=v=>{const q=new T3.Color(v);return[q.r,q.g,q.b]},stag=kind==='stag',
      C={main:hx(stag?0x7b5439:0x876346),back:hx(stag?0x543a28:0x62452f),flank:hx(0x957154),belly:hx(0xc2ab8c),rump:hx(0xdcc198),neck:hx(stag?0x59402e:0x8b5f40),leg:hx(0x695242),face:hx(stag?0x68503f:0x775b47),pale:hx(0xc9b79d),nose:hx(0x120e0d),hoof:hx(0x1d1815),antler:hx(0x6b4c33),tip:hx(0xd8c8a8),ear:hx(0xb8a28a)},
      bone=q=>{const i=D.names.indexOf(q);return i<0?-1:8+i},W=(i,q)=>{const k=bone(q);return k<0?0:A[i*K+k]};
    let lo=9,hi=-9,nz=-9;for(let i=0;i<n;i++){const z=A[i*K+2];if(A[i*K+7]<.5){if(z>hi)hi=z;if(z<lo)lo=z}}let ny=0,nk=0;for(let i=0;i<n;i++)if(A[i*K+7]<.5&&A[i*K+2]>hi-.03){ny+=A[i*K+1];nk++}ny/=nk;
    let top=0;for(let i=0;i<n;i++)if(A[i*K+7]>.5)top=Math.max(top,A[i*K+1]);
    for(let i=0;i<n;i++){const x=A[i*K],y=A[i*K+1],z=A[i*K+2],lt=A[i*K+3],hoof=A[i*K+5],ant=A[i*K+7],head=W(i,'Head'),nk1=h(W(i,'Neck1')*.6+W(i,'Neck2')+W(i,'Neck3')),leg=h(W(i,'FrontLowerLeg.L')+W(i,'FrontLowerLeg.R')+W(i,'BackLowerLeg.L')+W(i,'BackLowerLeg.R')+W(i,'FF.L')+W(i,'FF.R')+W(i,'FFB.L')+W(i,'FFB.R')),limb=h(['FrontShoulder','FrontUpperLeg','BackLeg','BackUpperLeg'].reduce((a,q)=>a+W(i,q+'.L')+W(i,q+'.R'),0)),ear=h(W(i,'Ear2.L')+W(i,'Ear3.L')+W(i,'Ear4.L')+W(i,'Ear2.R')+W(i,'Ear3.R')+W(i,'Ear4.R')),tail=h(W(i,'Tail1')*.5+W(i,'Tail2')+W(i,'Tail3'));
      let q=C.main.slice();const mix=(b,k)=>{for(let e=0;e<3;e++)q[e]+=(b[e]-q[e])*h(k)};const body=(1-head)*(1-leg),shoulder=stag?1.24:1.08;
      mix(C.flank,st(shoulder*.86,shoulder*.7,y)*.6*body);mix(C.back,st(shoulder*.92,shoulder*1.04,y)*(1-st(.0,.12,Math.abs(x)))*body*.85);mix(C.belly,st(shoulder*.62,shoulder*.5,y)*body*(1-nk1)*h(1-limb*1.6)*.7);
      mix(C.neck,nk1*(stag?.95:.35)*(1-head*.6));mix(C.rump,st(lo+.2,lo+.07,z)*st(shoulder*.5,shoulder*.66,y)*st(.2,.12,Math.abs(x))*.95);mix(C.rump,tail*.55);mix(C.leg,leg*.85);mix(C.face,head*.85);
      const near=Math.hypot(x*.8,y-ny,z-hi);mix(C.pale,head*st(.13,.05,Math.hypot(x,(y-(ny-.055))*1.2,z-(hi-.05)))*.9);mix(C.ear,ear*.5);if(head>.5){mix(C.nose,st(.05,.034,Math.hypot(x*.9,(y-ny-.012)*1.1,(z-hi)*.85)));}
      const pale=.9+.2*Math.sin(x*37+z*19+y*23)*Math.sin(z*31-y*17);for(let e=0;e<3;e++)q[e]*=pale;
      const noseK=head>.5?st(.052,.036,Math.hypot(x*.9,(y-ny-.012)*1.1,(z-hi)*.85)):0;mix(C.hoof,st(.45,.6,hoof));if(ant>.01){mix(C.antler,st(.3,.6,ant));mix(C.tip,st(.3,.6,ant)*st(top-.42,top-.02,y)*.8)}
      c.set(q,i*3);let fur=(stag?.026:.017)*(1-leg*.72)*(1-head*.62)*(1-ear*.55);fur+=nk1*(1-head)*(stag?.04*st(.05,-.2,(y-shoulder)-(z-hi+.75)*.2):.004)+tail*.018;fur*=(1-st(.2,.5,hoof))*(1-st(.1,.4,ant))*(1-noseK);f[i]=Math.max(0,fur);mt[i]=noseK>.4?2:ant>.5||hoof>.5?1:0}
    return{c,f,mt}},
  type(kind){if(this.T[kind])return this.T[kind];const D=DEERD[kind],b=(s,T)=>{const q=atob(s),u=new Uint8Array(q.length);for(let i=0;i<u.length;i++)u[i]=q.charCodeAt(i);return new T(u.buffer)},geo=L=>{const M=this.smooth(D,L),{A,I,n,K,J}=M,co=this.coat(kind,M,D),P=new Float32Array(n*3),si=new Uint8Array(n*4),sw=new Float32Array(n*4);
      for(let i=0;i<n;i++){for(let k=0;k<3;k++)P[i*3+k]=A[i*K+k];const b=[];for(let j=0;j<J;j++){const v=A[i*K+8+j];if(v>.004)b.push([v,j])}b.sort((p,q)=>q[0]-p[0]);const s=b.slice(0,4).reduce((a,q)=>a+q[0],0)||1;b.slice(0,4).forEach(([v,j],k)=>{si[i*4+k]=j;sw[i*4+k]=v/s})}
      const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('color',new T3.BufferAttribute(co.c,3));g.setAttribute('skinIndex',new T3.BufferAttribute(si,4));g.setAttribute('skinWeight',new T3.BufferAttribute(sw,4));g.setAttribute('fur',new T3.BufferAttribute(co.f,1));g.setAttribute('hard',new T3.BufferAttribute(co.mt,1));g.setIndex(new T3.BufferAttribute(I,1));g.computeVertexNormals();g.boundingSphere=new T3.Sphere(new T3.Vector3(0,1,0),2.4);return g};
    const C={};for(const k in D.clips){const q=D.clips[k];C[k]={t:q.t,n:q.n,q:b(q.q,Int16Array),pj:q.pj,ps:q.ps/32767,p:b(q.p,Int16Array)}}
    // the eyes: wet, dark and round, one each side
    const P=b(D.pos,Int16Array),I=b(D.i,Uint16Array),R=b(D.r,Uint8Array),ey=[[0,0,0,0],[0,0,0,0]];for(let t=0;t<R.length;t++)if(R[t]===5)for(let k=0;k<3;k++){const v=I[t*3+k]*3,x=P[v]/32767*D.s,e=ey[x>0?1:0];e[0]+=x;e[1]+=P[v+1]/32767*D.s;e[2]+=P[v+2]/32767*D.s;e[3]++}
    return this.T[kind]={kind,D,C,near:geo(2),far:geo(1),low:geo(0),eyes:ey.map(e=>[e[0]/e[3],e[1]/e[3],e[2]/e[3]]),inv:D.names.map((_,i)=>new T3.Matrix4().fromArray(D.ib,i*16)),J:D.names.length}},
  // hair: strands lie back along the body, darker at the root, and stop short at different lengths
  mats(){if(this.P)return this.P;const N=9,hair=`
float dh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`;
    const make=k=>{const m=new T3.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0});if(k)m.alphaTest=0;m.onBeforeCompile=s=>{s.uniforms.uK={value:k/N};s.vertexShader='attribute float fur;attribute float hard;uniform float uK;varying vec3 vR;varying float vF;varying float vH;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vR=position;vF=fur;vH=hard;{vec3 back=normalize(vec3(0.,-.55,-1.));vec3 lay=back-objectNormal*dot(back,objectNormal);float l=fur*uK;transformed+=objectNormal*l*.62+lay*l*uK*1.05;}`);
        s.fragmentShader='uniform float uK;varying vec3 vR;varying float vF;varying float vH;\n'+hair+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 q=vec3(vR.x*430.,(vR.y+vR.z*.42)*430.,(vR.z-vR.y*.38)*46.);float far=smoothstep(3.5,13.,length(vViewPosition)*FOV);float a=dn(q),b=dn(q*vec3(.31,.31,.5)+7.),d=dn(vR*vec3(26.,26.,9.));
${k?`if(vF<.0025||a*.72+b*.34<uK*1.02+.06)discard;diffuseColor.rgb*=mix(.62+.62*uK+.2*(b-.5),.86+.2*uK,far);diffuseColor.rgb*=.9+.24*d;`:`float s=vH>.5?1.:mix(.55+.55*a*b*1.6+.12,.86,far);diffuseColor.rgb*=vF>.0025?s:1.;diffuseColor.rgb*=.88+.26*d;if(vH>.5&&vH<1.5)diffuseColor.rgb*=.72+.5*dn(vR*vec3(70.,14.,70.));`}}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
if(vH>1.5)roughnessFactor=.28;else if(vH>.5)roughnessFactor=.5;`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float r=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*r*.16*step(vH,.5)*DAY;}`);s.uniforms.uFov=Deer.fov;s.uniforms.uDay=Deer.day;s.fragmentShader='uniform float uFov;uniform float uDay;\n#define FOV uFov\n#define DAY uDay\n'+s.fragmentShader};m.customProgramCacheKey=()=>'deer'+k;return m};
    return this.P={N,base:make(0),shell:Array.from({length:N},(_,i)=>make(i+1)),eye:new T3.MeshPhysicalMaterial({color:0x140c07,roughness:.06,clearcoat:1,clearcoatRoughness:.03})}},
  fov:{value:1},day:{value:1},
  make(kind,size=1){const T=this.type(kind),M=this.mats(),D=T.D,B=D.par.map((p,i)=>{const o=new T3.Bone(),r=D.rest[i];o.position.fromArray(r[0]);o.quaternion.fromArray(r[1]);return o}),root=new T3.Group();D.par.forEach((p,i)=>p<0?root.add(B[i]):B[p].add(B[i]));const sk=new T3.Skeleton(B,T.inv),I=new T3.Matrix4(),mk=(g,m)=>{const q=new T3.SkinnedMesh(g,m);q.bind(sk,I);q.frustumCulled=false;root.add(q);return q};
    const m=mk(T.near,M.base);m.castShadow=m.receiveShadow=true;const sh=M.shell.map(a=>{const q=mk(T.near,a);q.receiveShadow=true;q.visible=false;return q});
    const hb=D.names.indexOf('Head'),r=kind==='stag'?.0205:.019;for(const e of T.eyes){const q=new T3.Mesh(this.eg||(this.eg=new T3.SphereGeometry(1,18,14)),M.eye),v=new T3.Vector3(...e).applyMatrix4(T.inv[hb]);q.position.copy(v);q.scale.setScalar(r);B[hb].add(q)}
    root.scale.setScalar(size);return{T,B,root,m,sh,sk,clip:'Idle',u:0,from:null,bl:1,size}},
  // blend from wherever it was into the clip it's in now
  play(d,name,k=5){if(d.clip===name)return;d.from=d.B.map(b=>[b.position.clone(),b.quaternion.clone()]);d.clip=name;d.u=0;d.bl=0;d.bk=k},
  qa:new T3.Quaternion(),qb:new T3.Quaternion(),
  pose(d,dt,rate=1,once){const c=d.T.C[d.clip],n=c.n;d.u+=dt*rate/c.t;let f=once?Math.min(d.u,1)*(n-1):((d.u%1)+1)%1*n;const a=Math.min(n-1,Math.floor(f)),b=once?Math.min(n-1,a+1):(a+1)%n,k=f-a,J=d.T.J,Q=c.q;d.bl=Math.min(1,d.bl+dt*(d.bk||5));const e=d.bl*d.bl*(3-2*d.bl);
    for(let i=0;i<J;i++){const p=(a*J+i)*4,q=(b*J+i)*4,o=d.B[i];this.qa.set(Q[p],Q[p+1],Q[p+2],Q[p+3]).normalize();this.qb.set(Q[q],Q[q+1],Q[q+2],Q[q+3]).normalize();this.qa.slerp(this.qb,k);if(e<1&&d.from)o.quaternion.copy(d.from[i][1]).slerp(this.qa,e);else o.quaternion.copy(this.qa);o.position.fromArray(d.T.D.rest[i][0])}
    const m=c.pj.length;c.pj.forEach((i,z)=>{const o=d.B[i].position,p=(a*m+z)*3,q=(b*m+z)*3,P=c.p,s=c.ps;o.set((P[p]+(P[q]-P[p])*k)*s,(P[p+1]+(P[q+1]-P[p+1])*k)*s,(P[p+2]+(P[q+2]-P[p+2])*k)*s)});if(e<1&&d.from)for(let i=0;i<J;i++){const o=d.B[i].position;o.lerpVectors(d.from[i][0],o,e)}else d.from=null},
  // how much of the coat to draw, from how big the animal looks. A scope makes it look close
  detail(d,dist){const g=dist<42?d.T.near:dist<120?d.T.far:d.T.low;if(d.m.geometry!==g)d.m.geometry=g;const n=dist<9?9:dist<16?6:dist<26?3:0;d.sh.forEach((q,i)=>{q.visible=n===9||n===6&&i%3!==1||n===3&&i%3===1});d.m.visible=true}};
