// The city: a grid of blocks on an island. Builds the visuals and answers "what is solid here?"
// put a mesh's big faces first and the slivers last, so that leaving some off from far away is only a matter of stopping early
const SLIVER=[.05,.08,.12,.17,.24,.34,.5];
function bigFirst(g){const P=g.attributes.position.array,st=g.attributes.position.itemSize,I=g.index&&g.index.array,n=(I?I.length:P.length/st)/3|0,h=new Float32Array(n),id=new Uint32Array(n);
  for(let t=0;t<n;t++){const a=(I?I[t*3]:t*3)*st,b=(I?I[t*3+1]:t*3+1)*st,c=(I?I[t*3+2]:t*3+2)*st,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],wx=ux-vx,wy=uy-vy,wz=uz-vz,
    A=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx),l=Math.sqrt(Math.max(ux*ux+uy*uy+uz*uz,vx*vx+vy*vy+vz*vz,wx*wx+wy*wy+wz*wz))||1,r=A/l;let k=0;while(k<7&&r>=SLIVER[k])k++;h[t]=k}
  // eight bins, so no real sorting: count, then place
  const N=new Uint32Array(9);for(let t=0;t<n;t++)N[7-h[t]+1]++;for(let k=1;k<9;k++)N[k]+=N[k-1];const cut=SLIVER.map((s,k)=>N[7-k]*3),at=N.slice(0,8);for(let t=0;t<n;t++)id[at[7-h[t]]++]=t;
  const O=P.length/st>65535?new Uint32Array(n*3):new Uint16Array(n*3);for(let i=0;i<n;i++){const t=id[i]*3,o=i*3;O[o]=I?I[t]:t;O[o+1]=I?I[t+1]:t+1;O[o+2]=I?I[t+2]:t+2}g.setIndex(new T3.BufferAttribute(O,1));g.computeBoundingBox();g.cut=cut}
const N=10, STEP=62, HALF=N*STEP/2, ROAD=7, SLAB=24, SHORE=HALF+42, LANE=2.7*SD, S=5; // S scales the city models to metres
const lineAt=i=>i*STEP-HALF, blockAt=v=>Math.max(0,Math.min(N-1,Math.floor((v+HALF)/STEP)))|0;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},pick=a=>a[Math.floor(rnd()*a.length)];
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),any=a=>a[Math.floor(Math.random()*a.length)];
const blocks=[];for(let i=0;i<N;i++){blocks.push([]);for(let j=0;j<N;j++)blocks[i].push({i,j,x:lineAt(i)+STEP/2,z:lineAt(j)+STEP/2,boxes:[],posts:[],kind:'city'})}
// north of town there's room for an airport; some cities have a river along row RJ with a few bridges over it
const AIR=74,SHN=SHORE+AIR,RZ0=RJ<0?1e9:lineAt(RJ)+ROAD,RZ1=RJ<0?-1e9:lineAt(RJ+1)-ROAD,BW=9.5,BH=2.7,isles=[],outer=[];
const outBy=(x,z)=>Math.max(Math.abs(x)-SHORE,z-SHORE,-z-SHN),bridgeAt=x=>{for(const i of BRIDGE)if(Math.abs(x-lineAt(i))<BW)return i;return-1},deckY=z=>{const t=(z-RZ0)/(RZ1-RZ0);return t<=0||t>=1?0:BH*(1-Math.cos(t*Math.PI*2))/2},hillY=(x,z,b)=>{const r=Math.hypot(x-b.x,z-b.z)/21;return r>=1?0:9*(1-r*r*(3-2*r))};
// can you drive from this junction that way? Not through a river
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]],open=(i,j,d)=>{const u=i+DIRS[d][0],v=j+DIRS[d][1];return i>=0&&j>=0&&i<=N&&j<=N&&u>=0&&v>=0&&u<=N&&v<=N&&!(RJ>=0&&d&1&&Math.min(j,v)===RJ&&!BRIDGE.includes(i))};
const seats=[],places=[]; // things to do: shops, gun stores, the fixer

// move a texture coordinate from one colour swatch to another
function recolor(g,map,keep){const c=g.clone(),u=c.attributes.uv.clone();for(let i=0;i<u.count;i++){if(keep&&keep(i))continue;const a=Math.min(7,Math.floor(u.getX(i)*8)),b=Math.min(3,Math.floor(u.getY(i)*4)),t=map[a+','+b];if(t)u.setXY(i,u.getX(i)+(t[0]-a)/8,u.getY(i)+(t[1]-b)/4)}c.setAttribute('uv',u);if(map._w){const P0=c.attributes.position,q=c.wall=new Float32Array(u.count*4);for(let i=0;i<u.count;i++){if(keep&&keep(i))continue;const a=Math.min(7,Math.floor(g.attributes.uv.getX(i)*8)),b=Math.min(3,Math.floor(g.attributes.uv.getY(i)*4)),t=map._w[a+','+b];if(t)q.set(P0.getY(i)>map._top?[.2,.145,.1,4]:t,i*4)}}return c}
// which window does each glass vertex belong to? Panes of one window share a number so they light up together
const fr=v=>v-Math.floor(v);let sd2=3;const rnd2=()=>{sd2=(sd2*16807)%2147483647;return sd2/2147483647};
function panes(g){if(g.panes)return g.panes;const u=g.attributes.uv,p=g.attributes.position,n=u.count,par=[...Array(n).keys()],f=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a},ix=g.index.array;for(let i=0;i<ix.length;i+=3){const a=f(ix[i]);par[f(ix[i+1])]=a;par[f(ix[i+2])]=a}
  const c={};for(let i=0;i<n;i++){const k=f(i),o=c[k]||(c[k]=[0,0,0,0]);o[0]+=p.getX(i);o[1]+=p.getY(i);o[2]+=p.getZ(i);o[3]++}
  const out=new Float32Array(n);for(let i=0;i<n;i++){if(u.getY(i)<.75||u.getX(i)>.25)continue;const o=c[f(i)];out[i]=1+(Math.round(o[0]/o[3]*12)+40)*101+(Math.round(o[2]/o[3]*12)+40)*7+Math.floor((o[1]/o[3]-.1)/.75)*3001}return g.panes=out}
const halves=(a,n)=>new T3.Float16BufferAttribute(Uint16Array.from(a,T3.DataUtils.toHalfFloat),n);
class Batch{ // glues many small geometries into one mesh
  constructor(kind){this.kind=kind;this.p=[];this.n=[];this.e=[];this.i=[];this.l=[];this.w=[]}
  add(g,x,y,z,ry=0,s=1,sy=s,keep){
    const P=g.attributes.position.array,Nn=g.attributes.normal.array,E=(this.kind==='uv'?g.attributes.uv:g.attributes.color).array,k=this.kind==='uv'?2:3,c=Math.cos(ry),d=Math.sin(ry),b=this.p.length/3,ix=g.index.array;
    for(let i=0;i<P.length;i+=3){const a=P[i]*s,q=P[i+2]*s;this.p.push(a*c+q*d+x,P[i+1]*sy+y,q*c-a*d+z);this.n.push(Nn[i]*c+Nn[i+2]*d,Nn[i+1],Nn[i+2]*c-Nn[i]*d)}
    for(let i=0;i<E.length;i++)this.e.push(E[i]);
    if(k===2){for(let i=0;i<P.length/3*4;i++)this.w.push(g.wall?g.wall[i]:0);const L=panes(g),salt=rnd2()*999;for(let i=0;i<L.length;i++){const q=L[i]?fr(Math.sin(L[i]*12.9+salt)*43758.5):1;this.l.push(L[i]?.004+q*.99:0)}}
    for(let i=0;i<ix.length;i+=3)if(!keep||keep(P[ix[i]*3+1],P[ix[i+1]*3+1],P[ix[i+2]*3+1]))this.i.push(b+ix[i],b+ix[i+1],b+ix[i+2]);
  }
  mesh(mat){const g=new T3.BufferGeometry(),n=this.p.length/3,big=n>3000;g.setAttribute('position',new T3.Float32BufferAttribute(this.p,3));if(big){const q=new Int8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)q[i*4+k]=Math.round(this.n[i*3+k]*127);g.setAttribute('normal',new T3.BufferAttribute(q,4,true))}else g.setAttribute('normal',new T3.Float32BufferAttribute(this.n,3));
    if(big&&this.kind==='uv'){g.setAttribute('uv',new T3.BufferAttribute(Uint16Array.from(this.e,v=>Math.round(cl2(v)*65535)),2,true));g.setAttribute('wall',halves(this.w,4))}else{g.setAttribute(this.kind,new T3.Float32BufferAttribute(this.e,this.kind==='uv'?2:3));if(this.kind==='uv')g.setAttribute('wall',new T3.Float32BufferAttribute(this.w,4))}if(this.kind==='uv')g.setAttribute('lit',new T3.Float32BufferAttribute(this.l,1));g.setIndex(this.i);if(big){g.computeBoundingSphere();bigFirst(g);const drop=function(){this.array=null};for(const k in g.attributes)g.attributes[k].onUpload(drop);g.index.onUpload(drop)}this.p=this.n=this.e=this.i=this.l=this.w=null;const m=new T3.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;return m}
}
const tinted={};
function box(w,h,d,color){const k=[w,h,d,color].join();if(tinted[k])return tinted[k];const g=new T3.BoxGeometry(w,h,d);return tinted[k]=dye(g,color)}
function dye(g,color){const c=new T3.Color(color),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b}g.setAttribute('color',new T3.BufferAttribute(a,3));if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);return g}

const WALLS=['4,1','2,1','6,0','7,0','3,1','2,2','5,1','3,2','5,0','7,2','6,2'],BRIGHT=[[4,1],[2,1],[6,0],[3,1],[1,2],[2,2],[5,1],[5,2],[7,2],[0,1],[3,2],[5,0]],TOWER=[[1,0],[2,0],[5,2],[0,1],[2,1],[5,1],[1,2],[2,0],[1,0],[6,1]];
// what buildings are really made of: brick, render, concrete and stone, in colours you'd find on a street
const lin=h=>{const c=new T3.Color(h);return[c.r,c.g,c.b]},PAL=LAND.pal||{},BRICKS=PAL.brick||[0x86594a,0x74493c,0x9a6148,0x6d4a3b,0xa58d72,0x857c70,0xc9c1b2],RENDER=PAL.render||[0xcbbd9f,0xbfa682,0xb5afa4,0xd6cfc0,0xa3adb0,0xb58c6d,0x909b8b,0xd9c9a4],CONC=PAL.conc||[0x9e9c96,0x8b8c8b,0xb1aa9d,0x787d82],STONE=PAL.stone||[0xb3a791,0x9c9383,0xc4baa8],MIX=PAL.mix||[.5,.82,.92];
function dress(from,tall){const m={},r=rnd(),pal=(l,id)=>[...lin(pick(l)),id],a=tall?(r<.5?pal(CONC,3):r<.75?pal(STONE,8):pal(BRICKS,1)):r<MIX[0]?pal(BRICKS,1):r<MIX[1]?pal(RENDER,2):r<MIX[2]?pal(STONE,8):pal(CONC,3),b=rnd()<.45?a:rnd()<.5?pal(RENDER,2):[a[0]*.72,a[1]*.72,a[2]*.72,a[3]];m._w={};m._top=9;WALLS.forEach((w,i)=>{m[w]=pick(from);m._w[w]=i%3===1?b:a});return m}
function addPlace(type,name,x,z,fx,fz){places.push({type,name,x:x+fx*1.2,z:z+fz*1.2,ready:0,r:2.3,fx,fz,sign:[x-fx*1.93-fz,z-fz*1.93-fx]})}

// footprints straight from the models: the building itself, plus each bench, bin, planter or hydrant standing around it
const SEA=SHORE+64,WATER=-.75;
// stunt ramps: x, z, direction (0 = +z), width, length, height
const ramps=[];for(let s=0;s<4;s++){if(s===2)continue;const a=s*Math.PI/2,c=Math.round(Math.cos(a)),n=Math.round(Math.sin(a)),put=(along,out,h,W,L,H)=>ramps.push({x:along*c+out*n,z:-along*n+out*c,h:h+a,w:W,l:L,H});
  put(0,HALF+17.5,0,5,9,2.3);                          // off the end of the road, into the sea
  if(RJ>=0&&s&1)continue;put(-46,HALF+10,Math.PI/2,4.6,9,2.3);put(-168,HALF+10,-Math.PI/2,4.6,9,2.3);                // one big jump along the seafront
  put(150,HALF+10,Math.PI/2,4.6,8,2);put(150+27,HALF+10,-Math.PI/2,4.6,8,2)} // a gap with a landing ramp
for(const r of ramps){r.s=Math.round(Math.sin(r.h));r.c=Math.round(Math.cos(r.h))}
function rampAt(x,z,pad=0){for(const r of ramps){const dx=x-r.x,dz=z-r.z;if(dx>6||dx<-6||dz>6||dz<-6)continue;const f=dx*r.s+dz*r.c,a=dx*r.c-dz*r.s;if(Math.abs(a)<r.w/2+pad&&Math.abs(f)<r.l/2+pad)return groundY(r.x,r.z)+r.H*cl2(f/r.l+.5)}return -9}
const cl2=v=>v<0?0:v>1?1:v;
// stacked floors leave a slot above every ledge, so a solid core goes inside to stop you seeing daylight through the tower
function core(fb,y0,y1,src){const g=new T3.BoxGeometry(fb[1]-fb[0]-.05,y1-y0,fb[3]-fb[2]-.05).translate((fb[0]+fb[1])/2,(y0+y1)/2,(fb[2]+fb[3])/2),u=g.attributes.uv,q=g.wall=new Float32Array(u.count*4);let c=[.3,.29,.27,3];const best={};if(src.wall)for(let i=0;i<src.wall.length;i+=4)if(src.wall[i+3]>.5&&src.attributes.position.getY(i/4)<1.6){const k=[...src.wall.slice(i,i+4)].join();best[k]=(best[k]||0)+1}const k=Object.keys(best).sort((a,b)=>best[b]-best[a])[0];if(k)c=k.split(',').map(Number);for(let i=0;i<u.count;i++){u.setXY(i,.9,.1);q.set(c,i*4)}g.panes=new Float32Array(u.count);return g}
const SINK=.35,feet={},beach=[];
// what sits on the roofs: chimney pots in London, water tanks and green paint in Seoul
const TANKS={il:[0xf0f0ea,1],ae:[0xf0f0ea,0],in:[0x15171a,0],mm:[0x2a2c30,0],mx:[0x15171a,0],co:[0x15171a,0],ph:[0xb4babd,0],th:[0x2f74c0,0],cn:[0xb4babd,1],tw:[0xc6ccd0,0],hk:[0xb4babd,0],jp:[0xd8d6c8,0]};
function rooftop(vc,rnd,tx,tz,ry,y,q){const c=Math.cos(ry),s=Math.sin(ry),at=(g,u,h,v)=>vc.add(g,tx+(u*c+v*s)*S,y+h,tz+(v*c-u*s)*S,ry),w=q[1]-q[0],d=q[3]-q[2],mx=(q[0]+q[1])/2,mz=(q[2]+q[3])/2;
  if(LANDID==='uk'){const br=[0x8a4a34,0x9a7a52,0x6f4436][Math.floor(rnd()*3)];for(const e of rnd()<.5?[-1,1]:[1]){const u=mx+e*w*.36;at(box(.75,1.7,2.1,br),u,.8,mz);at(box(.95,.16,2.3,0x5a5550),u,1.65,mz);for(let i=-1;i<2;i++)at(potG,u,1.95,mz+i*.6/S)}if(rnd()<.4)at(dye(aerialG,0x9a9ea2),mx,1.1,mz+d*.2)}
  else if(TANKS[LANDID]){const[T,sun]=TANKS[LANDID];at(box(w*S*.86,.04,d*S*.86,[0x9c9890,0x8a8780,0xb0aca2][Math.floor(rnd()*3)]),mx,.02,mz);at(box(2.2,1.9,1.8,0xb9b2a4),mx-w*.26,.95,mz-d*.2);
    for(let i=0,n=1+Math.floor(rnd()*2.6);i<n;i++){const u=mx+w*(.02+i*.15),v=mz+d*(rnd()*.3-.05);at(box(1.3,.4,1.3,0x6b6f72),u,.22,v);at(dye(tankG,T).clone().scale(.72,.8,.72),u,1.06,v)}
    if(sun&&rnd()<.8){const v=mz+d*.24;for(const e of[-1,1]){const p=box(1.7,.07,1.1,0x16305c);p.rotateX(.6);at(p,mx-w*.2+e*.5,.62,v)}}else if(rnd()<.6)for(let i=0;i<2;i++)at(box(.95,.7,.42,0xd2d4d2),mx-w*.05+i*.5,.42,mz-d*.34)}
  else{at(box(w*S*.86,.04,d*S*.86,rnd()<.6?0x5f8f6a:0x8d8f8c),mx,.02,mz);if(rnd()<.75){const T=[0x2f74c0,0xf0b81e,0x2f74c0,0xc9cdd0][Math.floor(rnd()*4)],u=mx+(rnd()-.5)*w*.5,v=mz+(rnd()-.5)*d*.4;at(box(1.6,.5,1.6,0x6b6f72),u,.27,v);at(dye(tankG,T),u,1.3,v)}at(box(2.2,1.9,1.8,0xb9b6ae),mx-w*.26,.95,mz-d*.2)}}
const potG=dye(new T3.CylinderGeometry(.14,.18,.5,8),0xb5623c),tankG=new T3.CylinderGeometry(.78,.78,1.6,14),aerialG=(()=>{const g=[new T3.BoxGeometry(.05,2.2,.05)];for(let i=0;i<4;i++)g.push(new T3.BoxGeometry(1-i*.12,.03,.03).translate(0,.95-i*.2,0));const p=[],n=[],x=[];for(const q of g){const o=p.length/3;p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);for(const i of q.index.array)x.push(i+o)}const r=new T3.BufferGeometry();r.setAttribute('position',new T3.Float32BufferAttribute(p,3));r.setAttribute('normal',new T3.Float32BufferAttribute(n,3));r.setIndex(x);return r})();
function footprint(k){if(feet[k])return feet[k];const body=[9,-9,9,-9],bp=geo('n'+k).attributes.position;for(let i=0;i<bp.count;i++)if(bp.getY(i)<.35){body[0]=Math.min(body[0],bp.getX(i));body[1]=Math.max(body[1],bp.getX(i));body[2]=Math.min(body[2],bp.getZ(i));body[3]=Math.max(body[3],bp.getZ(i))}
  const g=geo('b'+k),q=g.attributes.position,id=new Map(),par=[],of=[];const find=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a};
  for(let i=0;i<q.count;i++){const key=[q.getX(i),q.getY(i),q.getZ(i)].map(v=>Math.round(v*250)).join();if(!id.has(key)){id.set(key,par.length);par.push(par.length)}of.push(id.get(key))}
  const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const a=find(of[ix[i]]);par[find(of[ix[i+1]])]=a;par[find(of[ix[i+2]])]=a}
  const parts={};for(let i=0;i<q.count;i++){const c=find(of[i]),x=q.getX(i),y=q.getY(i),z=q.getZ(i),b=parts[c]||(parts[c]=[9,-9,9,-9,9,-9]);b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],z);b[4]=Math.min(b[4],y);b[5]=Math.max(b[5],y)}
  let out=Object.values(parts).filter(b=>b[5]>.15&&b[4]<.22&&b[5]<.6&&b[1]-b[0]<.9&&b[3]-b[2]<.9&&(b[2]>=body[3]-.03||b[3]<=body[2]+.03||b[0]>=body[1]-.03||b[1]<=body[0]+.03));
  for(let again=true;again;){again=false;for(let i=0;i<out.length&&!again;i++)for(let j=i+1;j<out.length;j++){const a=out[i],b=out[j];if(a[0]<b[1]+.02&&b[0]<a[1]+.02&&a[2]<b[3]+.02&&b[2]<a[3]+.02){out[i]=[0,1,2,3,4,5].map(n=>n%2?Math.max(a[n],b[n]):Math.min(a[n],b[n]));out.splice(j,1);again=true;break}}}
  return feet[k]={body,props:out}}
function solid(b,r,tx,tz,ry,h){const c=Math.round(Math.cos(ry)),s=Math.round(Math.sin(ry)),X=[],Z=[];for(const x of[r[0],r[1]])for(const z of[r[2],r[3]]){X.push(tx+(x*c+z*s)*S);Z.push(tz+(z*c-x*s)*S)}b.boxes.push({x0:Math.min(...X),x1:Math.max(...X),z0:Math.min(...Z),z1:Math.max(...Z),h})}
function buildWorld(scene){
  const flat=(w,d,y,color,x=0,z=0)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,d),flatGround(color));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m};
  const edge=HALF+ROAD;
  const rect=(x0,x1,z0,z1,y,c)=>flat(x1-x0,z1-z0,y,c,(x0+x1)/2,(z0+z1)/2),land=(q,y,c,n=q)=>{if(RJ<0)return rect(-q,q,-n,q,y,c);rect(-q,q,-n,RZ0,y,c);rect(-q,q,RZ1,q,y,c)},SHOREC=LAND.shore||{home:0xf0d296,us:0xaaa69c,uk:0x98948a,kr:0x7f9a55}[LANDID];
  land(SHORE,-.12,SHOREC,HALF+13);land(edge+6,-.05,0xb9b3a8);land(edge,0,0x525155);rect(-SHORE,SHORE,-SHN,-HALF-13,-.05,0x7d9550);
  // sea with a gentle roll
  const sea=makeSea();scene.add(sea);
  const foam=[];
  // the beach runs down under the water
  {const g=new T3.BufferGeometry(),P=[],q=SHORE,o=SHORE+34,y=-.12,b=-.12-34*.16,t=(...v)=>P.push(...v);{const A=[[-q,q],[q,q],[q,-SHN],[-q,-SHN]],B=[[-o,o],[o,o],[o,-SHN-34],[-o,-SHN-34]];for(let s=0;s<4;s++){const e=(s+1)%4;t(A[s][0],y,A[s][1]);t(B[e][0],b,B[e][1]);t(A[e][0],y,A[e][1]);t(A[s][0],y,A[s][1]);t(B[s][0],b,B[s][1]);t(B[e][0],b,B[e][1])}}
    g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.computeVertexNormals();const m=new T3.Mesh(g,flatGround(LANDID==='home'?0xe8c98a:0x8d877a));m.receiveShadow=true;scene.add(m);flat(2600,2600,b-.02,LANDID==='home'?0xcaa968:0x57564c)}
  // stunt ramps
  {const b=new Batch('color'),M4=new T3.Matrix4(),fx=new T3.Matrix4().makeBasis(new T3.Vector3(0,0,1),new T3.Vector3(0,1,0),new T3.Vector3(-1,0,0)),tilt=(g,r,x,f,up)=>{const q=g.clone(),k=Math.atan2(r.H,r.l),y=r.H*(f/r.l+.5);q.applyMatrix4(M4.makeRotationX(-k));q.translate(x,y+up,f);return q};
    for(const r of ramps){const y=groundY(r.x,r.z),sh=new T3.Shape([new T3.Vector2(-r.l/2,0),new T3.Vector2(r.l/2,0),new T3.Vector2(r.l/2,r.H-.05)]),g=dye(new T3.ExtrudeGeometry(sh,{depth:r.w-.5,bevelEnabled:false}).applyMatrix4(fx).translate((r.w-.5)/2,0,0),0x6b6d78),L=Math.hypot(r.l,r.H);
      b.add(g,r.x,y,r.z,r.h);const N2=9;for(let i=0;i<N2;i++)b.add(tilt(box(r.w,.07,L/N2-.05,i%2?0xc98d52:0xb87d46),r,0,-r.l/2+(i+.5)*r.l/N2,-.035),r.x,y,r.z,r.h);
      for(const s of[-1,1])b.add(tilt(box(.16,.16,L,0xf4f0e6),r,s*(r.w/2-.06),0,0),r.x,y,r.z,r.h);
      for(let k=0;k<3;k++)for(const s of[-1,1]){const q=box(1.15,.03,.3,0xff5a3c).clone();q.applyMatrix4(M4.makeRotationY(s*.62));b.add(tilt(q,r,s*.44,-r.l*.28+k*r.l*.26,.02),r.x,y,r.z,r.h)}
      for(let k=0;k<4;k++)b.add(box(r.w/4-.02,.34,.08,k%2?0xf4f0e6:0xff5a3c),r.x+(r.l/2+.02)*r.s+(-r.w/2+(k+.5)*r.w/4)*r.c,y+r.H-.26,r.z+(r.l/2+.02)*r.c-(-r.w/2+(k+.5)*r.w/4)*r.s,r.h);
      // sides and back are solid unless you are already up there
      const n=Math.round(r.w/.5);for(let k=0;k<=n;k++){const a=-r.w/2+k*r.w/n;beach.push({x:r.x+(r.l/2-.2)*r.s+a*r.c,z:r.z+(r.l/2-.2)*r.c-a*r.s,r:.22,h:y+.95})}
      for(let f=-r.l*.2;f<r.l/2;f+=.5)for(const s of[-1,1])beach.push({x:r.x+f*r.s+s*(r.w/2-.1)*r.c,z:r.z+f*r.c-s*(r.w/2-.1)*r.s,r:.12,h:y+Math.max(.5,r.H*(f/r.l+.5)*.5)})}
    for(let i=0;i<ramps.length;i++){const a=ramps[i],c=ramps[i+1];if(a.l!==8||!c||c.l!==8||Math.hypot(a.x-c.x,a.z-c.z)>40)continue;for(let k=0;k<5;k++){const t=.3+k*.1,x=a.x+(c.x-a.x)*t,z=a.z+(c.z-a.z)*t;b.add(box(1.7,1.5,1.9,k%2?0x3d7d86:0xa8553c),x,.72,z,(k*.7)%.3);b.add(box(1.8,.12,2,0x2c2e36),x,1.5,z,(k*.7)%.3);beach.push({x,z,r:1.1,h:1.5})}}
    scene.add(b.mesh(vcMat))}
  // road paint
  {const b=new Batch('color'),W=0xf3efe2,Y=LINEC;
    for(let i=0;i<=N;i++)for(let j=0;j<N;j++){const a=lineAt(i),m=lineAt(j)+STEP/2,dry=j!==RJ;
      for(let k=-3;k<=3;k++){if(dry)b.add(box(.22,.02,3,Y),a,.012,m+k*6);b.add(box(3,.02,.22,Y),m+k*6,.012,a)}
      for(const s of[-1,1])for(let k=-4;k<=4;k++){if(dry)b.add(box(.75,.02,2.6,W),a+k*1.45,.012,m+s*22);b.add(box(2.6,.02,.75,W),m+s*22,.012,a+k*1.45)}}
    const m=b.mesh(vcMat);m.castShadow=false;scene.add(m)}
  const lamps=[];
  // which block is what
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)blocks[i][j].kind='suburb';for(const k in LAND.kinds)for(const[i,j]of LAND.kinds[k])blocks[i][j].kind=k;
  for(const[k,l]of[['park',[[4,4],[2,6],[7,3],[1,1],[8,5],[1,8],[5,9]]],['lot',[[6,6],[3,3],[1,5],[8,1]]],['yard',[[9,0],[9,2],[7,1]]]])for(const[i,j]of l)blocks[i][j].kind=k;for(const k in LAND.marks||{}){const b=blocks[LAND.marks[k][0]][LAND.marks[k][1]];b.kind='mark';b.mark=k;b.hill=['hill','haifa','greatwall','peak','monserrate','terraces'].includes(k)}blocks[5][0].kind='airport';{const b=blocks[6][2];b.kind='mark';b.mark='worship'}if(RJ>=0)for(let i=0;i<N;i++)blocks[i][RJ].kind='river';
  for(const row of blocks)for(const b of row)if(b.kind!=='river')roam.push(b);else b.meshes=[];
  for(const row of blocks)for(const b of row){if(b.kind==='river')continue;
    const uv=new Batch('uv'),rl=new Rails(),vc=new Batch('color'),gr=new Batch('color'),lf=new Trees.Leafy(),{x,z}=b;
    gr.add(box(SLAB*2,.3,SLAB*2,b.kind==='park'?0xcfc6b4:0xaaa69f),x,0,z);
    gr.add(box(SLAB*2+.5,.24,SLAB*2+.5,0xd8d3c8),x,0,z);
    const tree=(tx,tz,kinds,s)=>{const palm=pick(kinds).startsWith('Palm')&&!LAND.trees;lf.add(palm?'palm':'oak',tx,groundY(tx,tz)-.03,tz,rnd()*6,(palm?.76:.86)*s*(.85+rnd()*.35),LAND.blossom&&rnd()<.55);b.posts.push({x:tx,z:tz,r:.4,v:.2,h:2.6})};
    if(b.kind==='park'){
      gr.add(box(40,.1,40,0x5f7a3c),x,.13,z);gr.add(box(4,.12,39.9,0xe4d6b8),x,.134,z);for(const e of[-1,1])gr.add(box(17.95,.12,4,0xe4d6b8),x+e*10.975,.134,z);
      for(let k=0;k<300;k++){const a=(rnd()-.5)*39,c=(rnd()-.5)*39;if(Math.abs(a)<2.4||Math.abs(c)<2.4||a*a+c*c<34)continue;const f=rnd();const ry=rnd()*6,s=.7+rnd()*.6;if(f<.07)vc.add(geo('Flowers'),x+a,.17,z+c,ry,.55*s);else if(f<.15)lf.add('bush',x+a,.17,z+c,ry,1.15*s);else for(let q=0;q<4;q++)lf.add('grass',x+a+Math.sin(ry+q*2.1)*.45*q*.5,.18,z+c+Math.cos(ry+q*2.1)*.45*q*.5,ry+q,s*(1-.1*q))}
      if(b.i===4&&b.j===4&&PARKPIECE[LANDID])PARKPIECE[LANDID](scene,b);else{vc.add(dye(new T3.CylinderGeometry(5,5.3,.9,20),0xd9d2c4),x,.5,z);vc.add(dye(new T3.CylinderGeometry(4.4,4.4,.1,20),0x2b565c),x,.95,z);vc.add(dye(new T3.CylinderGeometry(.5,.9,2.4,10),0xd9d2c4),x,1.5,z);b.posts.push({x,z,r:5.2,v:5.2,h:.95})}
      for(let k=0;k<22;k++){const a=(rnd()-.5)*36,c=(rnd()-.5)*36;if(Math.abs(a)<4||Math.abs(c)<4)continue;tree(x+a,z+c,['CommonTree_1','CommonTree_3','PalmTree_1'],1.5)}
      for(const[a,c,r]of[[3,9,1],[-3,-9,-1],[9,-3,2],[-9,3,0]]){solid(b,[-.23,.23,-.07,.07],x+a,z+c,r*Math.PI/2,.7);{const h=Math.abs(a)===3?-Math.sign(a)*Math.PI/2:c>0?Math.PI:0;Props.add('bench',x+a,.18,z+c,h);seats.push({x:x+a+Math.sin(h)*.25,z:z+c+Math.cos(h)*.25,h,used:null})}}
    }else if(b.kind==='lot'){
      gr.add(box(40,.08,40,0x565963),x,.12,z);
      for(let k=-6;k<=6;k++)for(const s of[-1,1])vc.add(box(.15,.02,5.5,0xf3efe2),x+k*3,.17,z+s*8);
      for(const s of[-1,1])for(let k=0;k<2;k++){Props.add(k?'dump':'dump2',x+s*17,.16,z-12+k*3,-Math.PI/2*s);solid(b,[-.28,.28,-.18,.18],x+s*17,z-12+k*3,Math.PI/2*s,1.8)}
    }else if(b.kind==='mark'||b.kind==='airport'||b.kind==='apt'){SIGHTS[b.mark||b.kind](b,{scene,uv,vc,gr,lf,tree,pick,rnd,lamps});
    }else if(b.kind==='yard'){ // shipping containers, stacked two high in rows, with a gate on every side
      gr.add(box(44,.08,44,0x6a6862),x,.12,z);const COL=[0x9c3b2c,0x2f6d7a,0xb7862f,0x3d5a3f,0x6c7178,0x7b4a2d,0x24466b];
      for(let a=-2;a<=2;a++)for(let c=-1;c<=1;c++){if(!a&&!c||rnd()<.14)continue;const cx=x+a*8.2,cz=z+c*13.6+(a%2?1.4:0),up=rnd()<.45,len=11.2,two=rnd()<.5;
        for(let q=0;q<=(up?1:0);q++)for(const o of q?[0]:two?[-1.25,1.25]:[0]){const col=pick(COL),y=.16+q*2.6,dk=new T3.Color(col).multiplyScalar(.72).getHex();vc.add(box(2.4,2.6,len-.04,col),cx+o,y+1.3,cz);
          // ribs down the sides, a frame of steel along every edge, castings on the corners and doors with bars at one end
          for(let r=-13;r<=13;r++)for(const s of[-1,1])vc.add(box(.05,2.3,.2,col),cx+o+s*1.21,y+1.3,cz+r*.4);for(const s of[-1,1]){for(const h of[.08,2.52])vc.add(box(.1,.16,len,dk),cx+o+s*1.2,y+h,cz);for(const e of[-1,1]){vc.add(box(.14,2.6,.14,dk),cx+o+s*1.17,y+1.3,cz+e*(len/2-.05));for(const h of[.07,2.53])vc.add(box(.19,.14,.19,0x2a2c30),cx+o+s*1.165,y+h,cz+e*(len/2-.07))}}
          for(const e of[-1,1])for(const h of[.08,2.52])vc.add(box(2.3,.16,.1,dk),cx+o,y+h,cz+e*(len/2-.03));for(let r=-5;r<=5;r++)vc.add(box(.1,2.24,.05,col),cx+o+r*.2,y+1.3,cz-len/2+.02);vc.add(box(.03,2.3,.03,0x15171a),cx+o,y+1.3,cz+len/2-.01);for(const u of[-.85,-.3,.3,.85]){vc.add(box(.045,2.3,.045,0xb4b9bf),cx+o+u,y+1.3,cz+len/2+.03);vc.add(box(.2,.05,.05,0xb4b9bf),cx+o+u+.08*Math.sign(-u),y+1.1,cz+len/2+.06)}}
        const wd=two?2.5:1.22;b.boxes.push({x0:cx-wd,x1:cx+wd,z0:cz-len/2,z1:cz+len/2,h:.17+2.55});if(up)b.boxes.push({x0:cx-1.22,x1:cx+1.22,z0:cz-len/2,z1:cz+len/2,h:.17+5.15})}
      for(const s of[-1,1])for(const t of[-1,1]){for(const[w1,d1,px,pz]of[[13,.12,s*14.5,t*22.6],[.12,13,s*22.6,t*14.5]]){ // a sheet-metal fence that goes all the way along and all the way to the ground
        const ax=w1>d1,P=(l,h,t,c,u,y,o)=>vc.add(ax?box(l,h,t,c):box(t,h,l,c),x+px+(ax?u:o),y,z+pz+(ax?o:u)),in0=ax?-t:-s;P(13,.18,.2,0x7c7b76,0,.22,0);P(12.96,1.8,.035,0x5c646e,0,1.2,0);for(let q=0;q<50;q++)P(.12,1.8,.05,q%2?0x5c646e:0x535b65,-6.37+q*.26,1.2,0);for(const h of[.55,1.85])P(13,.07,.06,0x3c4148,0,h,in0*.06);for(let q=0;q<=6;q++){P(.1,2.12,.1,0x3c4148,-6.45+q*2.15,1.2,in0*.07);P(.13,.04,.13,0x2a2d32,-6.45+q*2.15,2.28,in0*.07)}P(13,.06,.1,0x4b5058,0,2.13,0);b.boxes.push({x0:x+px-Math.max(w1,.34)/2,x1:x+px+Math.max(w1,.34)/2,z0:z+pz-Math.max(d1,.34)/2,z1:z+pz+Math.max(d1,.34)/2,h:2.1})}}
      for(const[a,c]of[[-1,-1],[1,1]]){vc.add(box(.3,11,.3,0xb7862f),x+a*20.5,5.6,z+c*20.5);vc.add(box(1.6,.5,.7,0xfff3d0),x+a*20.5,11,z+c*20.5);b.posts.push({x:x+a*20.5,z:z+c*20.5,r:.4,v:.18,h:11})}
    }else{
      const tall=b.kind==='tower',low=b.kind==='suburb'||!!HUT[b.kind];
      if(!low)fillBlock(scene,b,uv,rl,vc,gr,lf,tree,tall);
      else for(let a=0;a<4;a++)for(let c=0;c<4;c++){
        const edgeA=a===0||a===3,edgeC=c===0||c===3,tx=x+(a-1.5)*10,tz=z+(c-1.5)*10;
        if(!edgeA&&!edgeC){gr.add(box(10,.06,10,0x5f7a3c),tx,.132,tz);if(rnd()<.5)tree(tx,tz,['CommonTree_1','CommonTree_3'],1.3);else lf.add('bush',tx,.17,tz,rnd()*6,1.9);continue}
        const ry=edgeC?(c===0?Math.PI:0):(a===0?-Math.PI/2:Math.PI/2),L={'0,1':c===3?2:1,'0,-1':c===0?2:1,'1,0':a===3?2:1,'-1,0':a===0?2:1},shp=shopAt(b.i,b.j,a,c);
        if(shp){buildShop(scene,b,shp);if(!(HSTY[shp.type]&&HSTY[shp.type].solo))putArch(b,uv,rl,vc,tx,tz,ry,5,5,'street',{L,y0:3.98,n:shp.fl?3:1});continue}
        if(rnd()<.22){lf.add('bush',tx-2,.17,tz+1.5,rnd()*6,1.6);lf.add('bush',tx+2.4,.17,tz-1,rnd()*6,1.3);gr.add(box(9.4,.1,9.4,0x5f7a3c),tx,.13,tz);tree(tx,tz,['CommonTree_1','CommonTree_3'],1.35);continue}
        if(HUT[b.kind]){HUT[b.kind](b,tx,tz,ry,{uv,vc,gr,lf,tree,rnd,pick});continue}
        if(LANDID==='us'||LANDID==='uk'){gr.add(box(10,.06,10,0x9a968e),tx,.132,tz);putArch(b,uv,rl,vc,tx,tz,ry,4.98,4.7,'house',{L})}
        else{gr.add(box(10,.06,10,0x5f7a3c),tx,.132,tz);const q=Math.sin(ry),k=Math.cos(ry);gr.add(box(1.6,.04,2.4,0xc9c2b4),tx+q*3.8,.18,tz+k*3.8,ry);putArch(b,uv,rl,vc,tx-q*1.1,tz-k*1.1,ry,3.7,3.1,'house',{L:{'0,1':2,'0,-1':2,'1,0':2,'-1,0':2}});for(const e of[-1,1])lf.add('bush',tx+q*2.7+k*e*2.7,.17,tz+k*2.7-q*e*2.7,rnd()*6,.95+rnd()*.4)}
      }
    }
    // street furniture along the kerb
    for(let s=0;s<4;s++){const c=[1,0,-1,0][s],d=[0,1,0,-1][s];for(const t of[-14,0,14]){const px=x+c*23+d*t,pz=z+d*23+c*t;
      if(t===0){if(b.mark==='gate'&&d>0)continue;{const V=LANDID==='uk';lamps.push(V?[px,pz,c*1.4,d*1.4]:[px+c*1.28,pz+d*1.28]);Props.add(V?'lampV':'lamp',px,.15,pz,Math.atan2(c,d),V?1.5:.968)}b.posts.push({x:px,z:pz,r:.25,v:.12,h:5.4})}
      else if(b.kind==='airport'||streetPiece(b,px,pz,Math.atan2(c,d),vc,rnd))continue;
      else if(rnd()<.62)tree(px,pz,['PalmTree_1','PalmTree_3'],1.35);
      else if(rnd()<.5){Props.add(b.i+b.j&1?'hydrant':'hydrant2',px,.15,pz,Math.atan2(c,d),1.12);b.posts.push({x:px,z:pz,r:.3,v:.2,h:.9})}}}
    {if(b.hk)b.hk.done(scene,surfMat);const M=b.meshes=b.meshes||[];if(uv.i.length)M.push(uv.mesh(cityMat));if(rl.i.length)M.push(rl.mesh());if(vc.i.length)M.push(vc.mesh(vcMat));if(lf.n)M.push(lf.mesh());const m=gr.mesh(groundMat);m.castShadow=false;b.ground=m;scene.add(m);scene.add(...M)}
  }
  // beach palms and umbrellas
  {const b=new Batch('color'),bl=[0,1,2,3].map(()=>new Trees.Leafy());for(let k=0;k<176;k++){const s=k%4,t=(rnd()-.5)*(SHORE*2-26),o=edge+9+rnd()*18,px=s<2?t:(s-2.5)*2*o,pz=s<2?(s-.5)*2*o:t;if(s===0||RJ>=0&&pz>RZ0-6&&pz<RZ1+6||isles.some(q=>Math.hypot(px-q.x,pz-q.z)<(q.r||0)+26))continue;if(ramps.some(q=>Math.abs(px-q.x)<(q.s?16:6)&&Math.abs(pz-q.z)<(q.c?16:6)))continue;beach.push({x:px,z:pz,r:k%3?.4:.15});if(!(k%3)&&LANDID==='home')beach.push({x:px+1.4,z:pz+.45,r:.5},{x:px+1.4,z:pz-.45,r:.5});
      if(k%3||LANDID!=='home'){pick([0,1]);bl[s].add(LAND.trees?'oak':'palm',px,-.12,pz,rnd()*6,.92+rnd()*.45,LAND.blossom&&k%2)}else{const c=pick([0xff5a3c,0x15a3a3,0xffc94a,0xf4f0e6]);b.add(box(.1,2.3,.1,0xf4f0e6),px,1,pz);b.add(dye(new T3.ConeGeometry(1.7,.7,8),c),px,2.3,pz);b.add(box(.9,.12,2,0xfffaf0),px+1.4,.1,pz)}}
    scene.add(b.mesh(vcMat));for(const q of bl)scene.add(q.mesh())}
  // places to visit, always on a pavement
  const at=(i,j,s)=>{const b=blocks[i][j],c=[1,0,-1,0][s],d=[0,1,0,-1][s];return[b.x+c*20.4+d*6,b.z+d*20.4+c*6,c,d]};
  addPlace('fixer','The Fixer',...at(7,5,2));addPlace('fixer','The Fixer',...at(2,4,0));
  for(const[i,j]of[[6,6],[3,3],[1,5],[8,1]])places.push({type:'garage',name:'Respray',x:blocks[i][j].x,z:blocks[i][j].z,ready:0,r:4,big:true});
  if(RJ>=0)buildRiver(scene,lamps);buildField(scene);cityExtras(scene);if(EXTRAS[LANDID])EXTRAS[LANDID](scene);
  {const n=lamps.length,a=new T3.InstancedMesh(new T3.BoxGeometry(.34,.06,.2),bulbMat,n),p=new T3.InstancedMesh(flatQuad,poolMat,n),m=new T3.Matrix4();lamps.forEach(([x,z],i)=>{a.setMatrixAt(i,m.makeTranslation(x,5.36,z));p.setMatrixAt(i,m.makeScale(9,1,9).setPosition(x,.17,z))});a.frustumCulled=p.frustumCulled=false;p.renderOrder=2;scene.add(a,p);lamps.lit=[a,p]}
  return{sea,foam,lamps};
}
// ---- solid things
const inSlab=(x,z)=>{if(Math.abs(x)>HALF||Math.abs(z)>HALF)return false;const b=blocks[blockAt(x)][blockAt(z)];return Math.abs(x-b.x)<SLAB&&Math.abs(z-b.z)<SLAB};
const roam=[],fronts=[]; // blocks people can walk round, and building fronts that can carry a sign
let TUN=null; // the tunnel out to the high country, once it's built
const groundY=(x,z)=>{if(TUN&&z<-316&&z>TUN.z-38&&Math.abs(x-TUN.x)<5.2)return 0;if(x>1500)return x>4500?Bush.y(x,z):x>2200?.19:0;if(z>RZ0&&z<RZ1){const c=Math.abs(x),o=c-SHORE;if(c<HALF+ROAD){const k=bridgeAt(x);if(k>=0)return deckY(z)+(Math.abs(x-lineAt(k))>ROAD?.12:0)}const d=Math.min(z-RZ0,RZ1-z),q=o>0?-.1-Math.min(34,o)*.16:c<HALF+ROAD+6?.15:-.1;return d<4?q:Math.max(Math.min(-3.2,q),q-(d-4)*.5)}
  for(const q of isles)if(q.r?Math.hypot(x-q.x,z-q.z)<q.r:x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)return q.y;
  if(inSlab(x,z)){const b=blocks[blockAt(x)][blockAt(z)];if(b.hill)return.17+hillY(x,z,b);return Math.abs(x-b.x)<20&&Math.abs(z-b.z)<20?(b.kind==='park'?.185:.17):.15}const o=Math.max(Math.abs(x),Math.abs(z));if(z<-HALF-13||o>SHORE){const e=outBy(x,z);return e>0?-.1-Math.min(34,e)*.16:z<-HALF-13?-.03:-.1}return o>HALF+ROAD+6?-.1:0};
// shops that are open to the street right now, and which one somebody is standing in
const ROOMS=[];
function roomOf(o){let c=null;for(const R of ROOMS){const u=o.x-R.x,v=o.z-R.z;if(u>11||u<-11||v>11||v<-11)continue;const a=(u*R.C-v*R.Q)*R.M,b=u*R.Q+v*R.C,F=R.fr;if(R.wg){const[p,q]=R.wg.L(o.x,o.z),E=R.wg.fr;if(q>=4.7&&q<E.face+.5&&p>E.u[0]-.02&&p<E.u[1]+.02){if(o.root)o.rm=R;return R}}
    if(b>=4.7){if(b<F.face+.5&&a>F.u[0]-.02&&a<F.u[1]+.02){if(o.root)o.rm=R;return R}}else if(a<R.hw+.2&&a>-R.hw-.2&&b>R.zb-.2&&(o.root?o.rm===R:!c||R===shopIn))c=R}
  if(o.root&&o.rm&&!c)o.rm=null;return c}
// push a circle out of walls and posts; returns the push normal if it touched
function pushOut(o,r,posts=true,y=-9){
  if(o.x>1500)return Cellar.push(o,r);let hit=null;const rm=ROOMS.length&&r<.7&&y<3.3?roomOf(o):null,b=rm?rm.sp:blocks[blockAt(o.x)][blockAt(o.z)];
  if(rm||Math.abs(o.x-b.x)<SLAB+r+1&&Math.abs(o.z-b.z)<SLAB+r+1){
    for(const q of b.boxes){if(y>q.h-.3||q.y0)continue;const nx=Math.max(q.x0,Math.min(q.x1,o.x)),nz=Math.max(q.z0,Math.min(q.z1,o.z));let dx=o.x-nx,dz=o.z-nz,d=Math.hypot(dx,dz);
      if(d===0){const l=o.x-q.x0,rr=q.x1-o.x,t=o.z-q.z0,bb=q.z1-o.z,m=Math.min(l,rr,t,bb);if(m===l){o.x=q.x0-r;hit={x:-1,z:0}}else if(m===rr){o.x=q.x1+r;hit={x:1,z:0}}else if(m===t){o.z=q.z0-r;hit={x:0,z:-1}}else{o.z=q.z1+r;hit={x:0,z:1}}}
      else if(d<r){dx/=d;dz/=d;o.x=nx+dx*r;o.z=nz+dz*r;hit={x:dx,z:dz}}}
    if(posts)for(const q of b.posts){if(y>q.h-.3)continue;const dx=o.x-q.x,dz=o.z-q.z,d=Math.hypot(dx,dz)||.01;if(d<r+q.r){o.x=q.x+dx/d*(r+q.r);o.z=q.z+dz/d*(r+q.r);hit={x:dx/d,z:dz/d}}}
  }
  if(posts&&Math.max(Math.abs(o.x),Math.abs(o.z))>HALF+ROAD-1)for(const q of beach){if(y>(q.h||9)-.3)continue;const dx=o.x-q.x,dz=o.z-q.z,m=r+q.r;if(dx<m&&dx>-m&&dz<m&&dz>-m){const d=Math.hypot(dx,dz)||.01;if(d<m){o.x=q.x+dx/d*m;o.z=q.z+dz/d*m;hit={x:dx/d,z:dz/d}}}}
  if(o.z<-HALF-2||o.z>SHORE)for(const q of outer){if(y>q.h-.3)continue;const nx=Math.max(q.x0,Math.min(q.x1,o.x)),nz=Math.max(q.z0,Math.min(q.z1,o.z)),dx=o.x-nx,dz=o.z-nz,d=Math.hypot(dx,dz);if(d>=r)continue;if(d){o.x=nx+dx/d*r;o.z=nz+dz/d*r;hit={x:dx/d,z:dz/d}}else{const l=o.x-q.x0,e=q.x1-o.x,t=o.z-q.z0,u=q.z1-o.z,m=Math.min(l,e,t,u);if(m===l){o.x=q.x0-r;hit={x:-1,z:0}}else if(m===e){o.x=q.x1+r;hit={x:1,z:0}}else if(m===t){o.z=q.z0-r;hit={x:0,z:-1}}else{o.z=q.z1+r;hit={x:0,z:1}}}}
  const L=(o.sea?SEA:SHORE)-r,LN=L+AIR;if(Math.abs(o.x)>L){hit={x:-Math.sign(o.x),z:0};o.x=Math.sign(o.x)*L}if(o.z>L){hit={x:0,z:-1};o.z=L}else if(o.z<-LN){hit={x:0,z:1};o.z=-LN}
  return hit;
}
// same, but in 3D: small things can also come to rest on top of a bench, a bin or a low wall
// top of whatever low thing (bench, bin, wall, fountain) is at a spot, or -9
function propTop(x,z,pad=.12){if(x>1500)return -9;let t=-9;const rm=ROOMS.length?roomOf({x,z}):null,b=rm?rm.sp:blocks[blockAt(x)][blockAt(z)];for(const q of b.boxes)if(q.h<2.3&&x>q.x0-pad&&x<q.x1+pad&&z>q.z0-pad&&z<q.z1+pad)t=Math.max(t,q.h);for(const q of b.posts)if(q.h<2.3&&q.v>.2&&Math.hypot(x-q.x,z-q.z)<q.v+pad)t=Math.max(t,q.h);return t}
function pushOut3(o,r){if(o.x>1500)return Cellar.push3(o,r);let hit=null;const rm=ROOMS.length&&o.y<3.5?roomOf(o):null,b=rm?rm.sp:blocks[blockAt(o.x)][blockAt(o.z)];
  if(rm||Math.abs(o.x-b.x)<SLAB+r+1&&Math.abs(o.z-b.z)<SLAB+r+1){for(const q of b.boxes){if(q.y0&&o.y<q.y0-r||o.y>=q.h+r||o.x<q.x0-r||o.x>q.x1+r||o.z<q.z0-r||o.z>q.z1+r)continue;if(q.y0&&o.y<q.y0+.3){o.y=q.y0-r;hit={x:0,y:-1,z:0};continue}const l=o.x-q.x0+r,e=q.x1+r-o.x,t=o.z-q.z0+r,u=q.z1+r-o.z,y=q.h+r-o.y,m=Math.min(l,e,t,u,y);if(m===y){o.y=q.h+r;hit={x:0,y:1,z:0}}else if(m===l){o.x=q.x0-r;hit={x:-1,y:0,z:0}}else if(m===e){o.x=q.x1+r;hit={x:1,y:0,z:0}}else if(m===t){o.z=q.z0-r;hit={x:0,y:0,z:-1}}else{o.z=q.z1+r;hit={x:0,y:0,z:1}}}
    for(const q of b.posts){if(o.y>q.h+r)continue;const dx=o.x-q.x,dz=o.z-q.z,m=q.v+r;if(dx>m||dx<-m||dz>m||dz<-m)continue;const d=Math.hypot(dx,dz)||.01;if(d<m){if(q.v>1&&o.y>q.h-.1){o.y=q.h+r;hit={x:0,y:1,z:0};continue}o.x=q.x+dx/d*m;o.z=q.z+dz/d*m;hit={x:dx/d,y:0,z:dz/d}}}}
  const L=SEA-r;if(Math.abs(o.x)>L){hit={x:-Math.sign(o.x),y:0,z:0};o.x=Math.sign(o.x)*L}if(o.z>L){hit={x:0,y:0,z:-1};o.z=L}else if(o.z<-L-AIR){hit={x:0,y:0,z:1};o.z=-L-AIR}return hit}
function slab(ox,oy,oz,dx,dy,dz,x0,y0,z0,x1,y1,z1){let a=0,b=1e9;for(const[o,d,l,h]of[[ox,dx,x0,x1],[oy,dy,y0,y1],[oz,dz,z0,z1]]){if(Math.abs(d)<1e-7){if(o<l||o>h)return Infinity;continue}let p=(l-o)/d,q=(h-o)/d;if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q);if(a>b)return Infinity}return a}
// distance along a ray to the first wall or the ground
function rayWorld(o,d,max=200,posts=false){if(o.x>1500)return Cellar.ray(o,d,max);let t=d.y<-1e-4?(.02-o.y)/d.y:Infinity;t=Math.min(t,max);const ex=o.x+d.x*t,ez=o.z+d.z*t,i0=blockAt(Math.min(o.x,ex)),i1=blockAt(Math.max(o.x,ex)),j0=blockAt(Math.min(o.z,ez)),j1=blockAt(Math.max(o.z,ez));let RT=null;
  // a line that starts inside a shop, or goes in through its door or window, meets what's in there and not the building round it
  for(const R of ROOMS)if(R.thru(o,d,t)){(RT=RT||[]).push(R);for(const q of R.sp.boxes){if(q.g===2)continue;const k=slab(o.x,o.y,o.z,d.x,d.y,d.z,q.x0,q.y0||0,q.z0,q.x1,q.h,q.z1);if(k<t)t=k}}
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const b=blocks[i][j];if(slab(o.x,o.y,o.z,d.x,d.y,d.z,b.x-24,0,b.z-24,b.x+24,90,b.z+24)>t)continue;for(const q of b.boxes){if(q.g===2||RT&&RT.some(R=>R.hosts.has(q)))continue;const k=slab(o.x,o.y,o.z,d.x,d.y,d.z,q.x0,q.y0||0,q.z0,q.x1,q.h,q.z1);if(k<t)t=k}if(posts)for(const q of b.posts){const x=o.x-q.x,z=o.z-q.z,A=d.x*d.x+d.z*d.z,B=x*d.x+z*d.z,D=B*B-A*(x*x+z*z-q.v*q.v);if(D<0||A<1e-9)continue;const k=(-B-Math.sqrt(D))/A;if(k>0&&k<t&&o.y+d.y*k<q.h)t=k}}
  if(Math.min(o.z,ez)<-HALF||Math.max(o.z,ez)>SHORE)for(const q of outer){const k=slab(o.x,o.y,o.z,d.x,d.y,d.z,q.x0,q.y0||0,q.z0,q.x1,q.h,q.z1);if(k<t)t=k}
  return t}
function clear(a,b,ya=1.4,yb=1.4){const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.5)return true;const dy=yb-ya,m=Math.hypot(l,dy);return rayWorld({x:a.x,y:ya,z:a.z},{x:dx/m,y:dy/m,z:dz/m},m)>=m-.4}

// blocks lost in the haze don't need drawing
let farT=0;function hideFar(p,dt){if((farT-=dt)>0)return;farT=.4;for(const row of blocks)for(const b of row){const on=Math.max(Math.abs(b.x-p.x),Math.abs(b.z-p.z))<(G.fly||G.chute?780:430);if(b.shown!==on){b.shown=on;for(const m of b.meshes)m.visible=on||!!m.far}}}
