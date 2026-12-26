// Turns the packed model file into three.js geometry, people and cars.
const BONES=['Hips','Abdomen','Torso','Chest','Neck','Head','ShoulderL','UpperArmL','LowerArmL','HandL','ShoulderR','UpperArmR','LowerArmR','HandR','UpperLegL','LowerLegL','FootL','UpperLegR','LowerLegR','FootR'];
const PARENT=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,0,17,18];
const M=PACK.man, BIN=(()=>{const s=atob(PACK.bin),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);PACK.bin=null;return u.buffer})();
const T3=THREE;
const cityTex=new T3.TextureLoader().load(PACK.tex);cityTex.colorSpace=T3.SRGBColorSpace;cityTex.flipY=false;
const cityMat=new T3.MeshLambertMaterial({map:cityTex});
const vcMat=new T3.MeshLambertMaterial({vertexColors:true});
const geoCache={};
// geometry for a packed model at a given scale; painted from its own palette when it has no texture
function geo(name,scale=1,pal){
  const key=name+scale+(pal?JSON.stringify(pal):'');if(geoCache[key])return geoCache[key];
  const e=M[name],g=new T3.BufferGeometry(),q=new Uint16Array(BIN,e.p,e.n*4),p=new Float32Array(e.n*3),f=e.s/65535;
  for(let i=0;i<e.n;i++)for(let k=0;k<3;k++)p[i*3+k]=(q[i*4+k]*f+e.lo[k])*scale;
  g.setAttribute('position',new T3.BufferAttribute(p,3));
  const nq=new Int8Array(BIN,e.nr,e.n*4),n=new Float32Array(e.n*3);
  for(let i=0;i<e.n;i++)for(let k=0;k<3;k++)n[i*3+k]=nq[i*4+k]/127;
  g.setAttribute('normal',new T3.BufferAttribute(n,3));
  g.setIndex(new T3.BufferAttribute(new Uint16Array(BIN,e.ix,e.i),1));
  if(e.uv!==undefined){const u=new Uint16Array(BIN,e.uv,e.n*2),v=new Float32Array(e.n*2);for(let i=0;i<v.length;i++)v[i]=u[i]/65535;g.setAttribute('uv',new T3.BufferAttribute(v,2))}
  else{const m=new Uint8Array(BIN,e.m,e.n),c=new Float32Array(e.n*3),P=pal||e.pal;for(let i=0;i<e.n;i++){const k=P[m[i]];c[i*3]=k[0];c[i*3+1]=k[1];c[i*3+2]=k[2]}g.setAttribute('color',new T3.BufferAttribute(c,3))}
  if(e.j!==undefined){g.setAttribute('skinIndex',new T3.BufferAttribute(new Uint8Array(BIN,e.j,e.n*4),4));g.setAttribute('skinWeight',new T3.BufferAttribute(new Uint8Array(BIN,e.w,e.n*4),4,true))}
  g.computeBoundingSphere();return geoCache[key]=g;
}
// people: real proportions, one texture sheet each. Bones all start unrotated in a T pose, whatever pose the body was modelled in
// some cities bring more people with them, each lot in a file of its own
for(const p of window.PACKS||[]){const s=atob(p.bin),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);p.bin=null;for(const n in p.man){p.man[n].buf=u.buffer;FOLK.man[n]=p.man[n];FOLK.tex[n]=p.tex[n]}}
const FB=(()=>{const s=atob(FOLK.bin),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);FOLK.bin=null;return u.buffer})(),folkGeo={},folkMat={};
function folkBody(name){
  if(!folkGeo[name]){const e=FOLK.man[name],FB2=e.buf||FB,g=new T3.BufferGeometry(),q=new Uint16Array(FB2,e.p,e.n*4),p=new Float32Array(e.n*3),f=e.s/65535,nq=new Int8Array(FB2,e.nr,e.n*4),n=new Int8Array(e.n*3),u=new Uint16Array(FB2,e.uv,e.n*2);
    for(let i=0;i<e.n;i++)for(let k=0;k<3;k++){p[i*3+k]=q[i*4+k]*f+e.lo[k];n[i*3+k]=nq[i*4+k]}
    g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(n,3,true));g.setAttribute('uv',new T3.BufferAttribute(u,2,true));g.setIndex(new T3.BufferAttribute(new Uint16Array(FB2,e.ix,e.i),1));
    g.setAttribute('skinIndex',new T3.BufferAttribute(new Uint8Array(FB2,e.j,e.n*4),4));g.setAttribute('skinWeight',new T3.BufferAttribute(new Uint8Array(FB2,e.w,e.n*4),4,true));{const d=new Int8Array(e.n*4),x=new Uint16Array(FB2,e.fx,e.f),y=new Int8Array(FB2,e.fd,e.f*4);for(let i=0;i<e.f;i++)for(let k=0;k<3;k++)d[x[i]*4+k]=y[i*4+k]*e.fs/.12;g.setAttribute('fist',new T3.BufferAttribute(d,4,true))}
    g.computeBoundingSphere();folkGeo[name]=g;
    const t=new T3.TextureLoader().load(FOLK.tex[name]);FOLK.tex[name]=null;t.colorSpace=T3.SRGBColorSpace;t.flipY=false;t.anisotropy=4;folkMat[name]=enrich(new T3.MeshPhongMaterial({map:t,specular:0x1c1a18,shininess:14,alphaTest:.42}),5)}
  return[folkGeo[name],folkMat[name]]}
// the same body with a fifth of the triangles. Shares everything but the index
const farGeo={};function folkFar(name){if(farGeo[name]!==undefined)return farGeo[name];const s=window.LODS&&LODS[name];if(!s)return farGeo[name]=null;const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const g=new T3.BufferGeometry(),o=folkGeo[name];for(const k in o.attributes)g.setAttribute(k,o.attributes[k]);g.setIndex(new T3.BufferAttribute(new Uint16Array(u.buffer),1));g.boundingSphere=o.boundingSphere;return farGeo[name]=g}
function makePerson(name,tint){
  if(!FOLK.man[name])name=/^w\d/.test(name)?'w1':'m1';const e=FOLK.man[name],[g,mt0]=folkBody(name),mt=tint?tintMat(name,tint):mt0,mesh=new T3.SkinnedMesh(g,mt),b=[],inv=e.inv.map(m=>new T3.Matrix4().fromArray(m));
  e.bones.forEach((h,i)=>{const o=new T3.Bone(),p=PARENT[i];if(p<0){o.position.set(...h);mesh.add(o)}else{const a=e.bones[p];o.position.set(h[0]-a[0],h[1]-a[1],h[2]-a[2]);b[p].add(o)}b.push(o)});
  mesh.bind(new T3.Skeleton(b,inv),new T3.Matrix4());mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
  const rig={mesh,near:g,far:folkFar(name),b,rest:e.bones,cap:e.cap,h:e.h};BONES.forEach((n,i)=>rig[n]=b[i]);
  const root=new T3.Group();root.add(mesh);root.rig=rig;
  rig.grip=new T3.Group();rig.grip.position.set(-.085,-.035,.012);rig.HandR.add(rig.grip);
  return root;
}
