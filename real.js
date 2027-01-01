// Real surfaces and real street objects. Photographs go on the walls, roofs and roads; scanned models stand on the pavement.
// Both packs arrive after the game has started: until then everything wears its old painted surface.
const blankArr=()=>{const t=new T3.DataArrayTexture(new Uint8Array([128,128,128,128]),1,1,1);t.needsUpdate=true;return t};
Object.assign(ENV,{uPH:{value:blankArr()},uPhK:{value:0},uPhA:{value:Array.from({length:13},()=>new T3.Vector3(.2,.2,.2))},uPP:{value:blankArr()}});
// layers: 0 brick 1 plaster 2 concrete 3 clay tiles 4 slate 5 timber 6 shutter 7 asphalt 8 paving 9 grass 10 sand 11 stone 12 peeling plaster
const PHOTO_GLSL=`uniform sampler2DArray uPH;uniform float uPhK;uniform vec3 uPhA[13];
  vec4 ph(int l,vec2 u,float s){return texture(uPH,vec3(u.x/s,-u.y/s,float(l)));}
  // paint a photograph onto a wall of any colour. own: how much of its real colour it keeps
  vec3 onto(vec3 c,vec3 t,int l,float k,float own){vec3 a=uPhA[l];float s=dot(c,vec3(.3,.55,.15))/max(.01,dot(a,vec3(.3,.55,.15)));return mix(c,mix(c*t/max(a,vec3(.01)),t*s,own),k);}`;
const PHOTO_SURF=`
  bool photo(float id,vec2 u,vec3 p,vec3 n,inout vec3 c,inout float gl){if(uPhK<.5)return false;float up=max(.25,sqrt(max(1.-n.y*n.y,.02)));
    if(id>.5&&id<1.5){vec4 t=ph(0,u,1.);c=onto(c,t.rgb,0,1.,.38);c*=.8+.38*fbm(u*.5);bH=(t.a-.5)*.014;return true;}
    if(id>1.5&&id<2.5){vec4 t=ph(1,u,2.3),q=ph(1,u.yx*vec2(1.,-1.)+.37,5.7);c=onto(c,t.rgb,1,.95,.06);c=onto(c,q.rgb,1,.9,.06);bH=(t.a-.5)*.006+texture2D(uNT,u*.8).b*.0016;
      float g=texture2D(uNT,u*.041+.21).g,m=smoothstep(.63,.75,g);if(m>.01){vec4 w=ph(12,u,2.6);float h=1.-smoothstep(.24,.46,dot(w.rgb,vec3(.33)));c=mix(c,w.rgb*(.5+dot(c,vec3(.33))),h*m*.85);c*=1.-.12*m;bH-=h*m*.004;}
      float cr=texture2D(uNT,u*.62+.4).a*smoothstep(.57,.68,texture2D(uNT,u*.053+.2).g)*clamp(1.-length(p-cameraPosition)/40.,0.,1.);c*=1.-.3*cr;return true;}
    if(id>2.5&&id<3.5){vec4 t=ph(2,u,2.71);c=onto(c,t.rgb,2,1.,.1);c*=.82+.34*fbm(u*.6);c*=1.-.2*smoothstep(.5,.8,fbm(vec2(u.x*1.7,u.y*.13)+3.));bH=(t.a-.5)*.012;return true;}
    if(id>3.5&&id<4.5){vec4 t=ph(5,u.yx,1.57);c=onto(c,t.rgb,5,1.,.15);bH=(t.a-.5)*.012;gl=.12;return true;}
    if(id>7.5&&id<8.5){vec4 t=ph(11,u,2.4);c=onto(c,t.rgb,11,1.,.16);c*=.86+.28*fbm(u*.9);bH=(t.a-.5)*.012;gl=.05;return true;}
    if(id>30.5&&id<31.5){vec4 t=ph(3,vec2(u.x,p.y/up),2.5);c=onto(c,t.rgb,3,1.,.45);c*=.8+.36*fbm(p.xz*.7);bH=(t.a-.5)*.05;return true;}
    if(id>31.5&&id<32.5){vec4 t=ph(5,u,1.57);c=onto(c,t.rgb,5,1.,.1);c*=.88+.22*fbm(u*.8);bH=(t.a-.5)*.022;return true;}
    if(id>32.5&&id<33.5){vec4 t=ph(4,vec2(u.x,p.y/up),1.5);c=onto(c,t.rgb,4,1.,.3);c*=.84+.3*fbm(p.xz*.7);bH=(t.a-.5)*.02;return true;}
    if(id>34.5&&id<35.5){vec4 t=ph(6,u,1.5);c=onto(c,t.rgb,6,1.,.1);c*=.84+.28*fbm(u*vec2(1.6,.5));bH=(t.a-.5)*.016;return true;}
    return false;}`;
const unB64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
// colour in rgb, height or roughness in alpha, one picture per layer
async function photoStack(C,H,S,avg){const n=C.length,D=new Uint8Array(S*S*4*n),cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d',{willReadFrequently:true});
  const get=async b=>{const m=new Image();m.src='data:image/jpeg;base64,'+b;await m.decode();x.drawImage(m,0,0,S,S);return x.getImageData(0,0,S,S).data},l=v=>Math.pow(v/255,2.2);
  for(let k=0;k<n;k++){const c=await get(C[k]),o=k*S*S*4;D.set(c,o);const h=await get(H[k]);let r=0,g=0,b=0,q=0;for(let i=0;i<S*S*4;i+=4)D[o+i+3]=h[i];if(avg){for(let i=0;i<S*S*4;i+=148){r+=l(c[i]);g+=l(c[i+1]);b+=l(c[i+2]);q++}avg[k].set(r/q,g/q,b/q)}await new Promise(r=>setTimeout(r))}
  const t=new T3.DataArrayTexture(D,S,S,n);t.format=T3.RGBAFormat;t.colorSpace=T3.SRGBColorSpace;t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}

const Props={L:[],M:[],mat:null,geo:{},t:0,
  add(k,x,y,z,h=0,s=1,a,b){this.L.push([k,x,y,z,h,s,a,b])},
  // what a building has bolted to it: it covers the plain box that shows from far away
  ac(F,u,v,w){const p=F.p,a=F.at(u,v,w),X=a[0]*p.c+a[2]*p.s+p.x,Z=a[2]*p.c-a[0]*p.s+p.z;this.add(p.rnd()<.5?'ac':'ac2',X,a[1]+p.y,Z,Math.atan2(p.s,p.c)+F.side*Math.PI/2,1.13)},
  read(){const P=PROPD,B=unB64(P.b).buffer,V=new DataView(B);for(const k in P.i.p){const[o,n,io,m,s]=P.i.p[k],p=new Float32Array(n*3),N=new Float32Array(n*3),u=new Float32Array(n*2),l=new Uint8Array(n*4);for(let i=0;i<n;i++){const q=o+i*17;for(let j=0;j<3;j++){p[i*3+j]=V.getInt16(q+j*2,true)/32767*s;N[i*3+j]=V.getInt8(q+6+j)/127}for(let j=0;j<4;j++)l[i*4+j]=V.getUint8(q+9+(j+1)%4);u[i*2]=V.getInt16(q+13,true)/4000;u[i*2+1]=V.getInt16(q+15,true)/4000}this.geo[k]={n,p,N,u,l,i:new Uint16Array(B.slice(io,io+m*2))}}},
  // one mesh for each patch of town, small things and big things apart so the small ones can drop out sooner
  keep:{},one(k){const g=this.keep[k];if(!g)return new T3.Mesh(new T3.BoxGeometry(.45,.35,.35).translate(0,.18,0),new T3.MeshPhongMaterial({color:0x9a7248}));if(!g.G){const G0=new T3.BufferGeometry(),N=new Int8Array(g.n*3);for(let i=0;i<N.length;i++)N[i]=g.N[i]*127;G0.setAttribute('position',new T3.BufferAttribute(g.p,3));G0.setAttribute('normal',new T3.BufferAttribute(N,3,true));G0.setAttribute('pu',new T3.BufferAttribute(g.u,2));G0.setAttribute('pl',new T3.BufferAttribute(g.l,4));G0.setIndex(new T3.BufferAttribute(g.i,1));g.G=G0}const m=new T3.Mesh(g.G,this.mat);m.castShadow=m.receiveShadow=true;return m},
  R:[],build(){const KEEP=/^(cone|can2?|news[23]?|board|table|bag|carton|crate|meter|bol|bench|util2?|mailbox|pillar|hydrant2?|lampV?|mastL?|head|cart|vend|kiosk|picnic|bike)$/;for(const k in this.geo)if(KEEP.test(k))this.keep[k]=this.geo[k];const C={},A=this.L.filter(q=>q[0][0]==='a'&&q[2]<13).length,keep=Math.min(1,1800/Math.max(1,A));let e=0;for(const q of this.L){if(q[0][0]==='a'){if(q[2]>13)continue;e+=keep;if(e<1)continue;e-=1}const g=this.geo[q[0]];if(!g)continue;const far=/^(lamp|mast|head)/.test(q[0])?420:/^(cover|barrier|bench|util2|dump|kiosk|cart|vend)/.test(q[0])?165:105,z=far>200?124:62,c=Math.floor(q[1]/z)+','+Math.floor(q[3]/z)+','+far;(C[c]=C[c]||[]).push(q)}
    this.mat=enrich(new T3.MeshPhongMaterial({color:0xffffff,specular:0x0a0a0a,shininess:20}),9);
    for(const c in C){let n=0,m=0;for(const q of C[c]){n+=this.geo[q[0]].n;m+=this.geo[q[0]].i.length}const p=new Float32Array(n*3),N=new Int8Array(n*3),u=new Float32Array(n*2),l=new Uint8Array(n*4),I=new Uint32Array(m);let a=0,b=0;
      for(const[k,x,y,z,h,s,ca,cb]of C[c]){const g=this.geo[k],S=Math.sin(h),K=Math.cos(h);if(KEEP.test(k))this.R.push({k,x,y,z,h,s,ca,cb,a,n:g.n,M:null});for(let i=0;i<g.n;i++){const j=i*3,t=(a+i)*3;p[t]=x+(g.p[j]*K+g.p[j+2]*S)*s;p[t+1]=y+g.p[j+1]*s;p[t+2]=z+(g.p[j+2]*K-g.p[j]*S)*s;N[t]=(g.N[j]*K+g.N[j+2]*S)*127;N[t+1]=g.N[j+1]*127;N[t+2]=(g.N[j+2]*K-g.N[j]*S)*127}u.set(g.u,a*2);l.set(g.l,a*4);if(ca!==undefined)for(let i=a*4;i<(a+g.n)*4;i+=4){const w=l[i]===255&&l[i+1]===0&&l[i+2]===255?ca:l[i]===0&&l[i+1]===255&&l[i+2]===255?cb??ca:-1;if(w>=0){l[i]=w>>16&255;l[i+1]=w>>8&255;l[i+2]=w&255}}for(let i=0;i<g.i.length;i++)I[b+i]=g.i[i]+a;a+=g.n;b+=g.i.length}
      const G0=new T3.BufferGeometry();G0.setAttribute('position',new T3.BufferAttribute(p,3));G0.setAttribute('normal',new T3.BufferAttribute(N,3,true));G0.setAttribute('pu',new T3.BufferAttribute(u,2));G0.setAttribute('pl',new T3.BufferAttribute(l,4));G0.setIndex(new T3.BufferAttribute(I,1));G0.computeBoundingSphere();if(I.length>6000)bigFirst(G0);for(const a of[...Object.values(G0.attributes),G0.index])a.onUpload(function(){this.array=null}); // the graphics card has it now
      const M=new T3.Mesh(G0,this.mat);M.castShadow=M.receiveShadow=true;M.matrixAutoUpdate=false;M.far=+c.split(',')[2];scene.add(M);this.M.push(M);for(let i=this.R.length;i--&&!this.R[i].M;)this.R[i].M=M}
    this.L.length=0;this.geo={}},
  step(){if(this.t++%12||!this.M.length)return;const p=cam.position;for(const m of this.M){const s=m.geometry.boundingSphere,d=Math.hypot(s.center.x-p.x,s.center.z-p.z)-s.radius;m.visible=d<m.far;m.castShadow=d<45}}};
// put it all in once it has downloaded and the town is standing
(async()=>{const wait=f=>new Promise(r=>{const t=()=>f()?r():setTimeout(t,120);t()}),small=matchMedia('(pointer:coarse)').matches;
  await wait(()=>window.BOOT);
  wait(()=>window.PROPD).then(async()=>{try{Props.read();ENV.uPP.value=await photoStack(PROPD.c,PROPD.r,small?256:512);Props.build();window.PROPD=null}catch(e){console.warn('props',e)}Props.ok=true});
  wait(()=>window.PHOTO).then(async()=>{try{const t=await photoStack(PHOTO.c,PHOTO.h,small?512:1024,ENV.uPhA.value);ENV.uPH.value=t;ENV.uPhK.value=1;window.PHOTO=null}catch(e){console.warn('photo',e)}ENV.phOk=true})})();
