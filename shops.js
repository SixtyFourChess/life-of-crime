// Shops you can walk into: a room behind the front door, a clerk at the counter, and stock you walk up to and take off the shelf.
const SHOPS=SHOP_AT.map(([type,i,j,s,style,nm],k)=>{if(RJ>=0&&j===RJ)j=RJ-1;const name=nm||LAND.shops[k],sg=LAND.signs&&LAND.signs[k],jewel=k===4||k===27;const c=[1,0,-1,0][s],d=[0,1,0,-1][s];return{type,style,name:ROOMN[type]||name,sg:ROOMN[type]?(type==='law'?LAND.policeS:undefined):sg,sg2:LAND.loc&&(type==='law'?LAND.loc[5]:jewel?LAND.loc[6]:LAND.loc[['store','food','med','clothes','parts'].indexOf(type)]),k,i,j,c,d,fl:(i*3+j)%2,a:Math.round((c*15+d*5)/10+1.5),b:Math.round((d*15+c*5)/10+1.5),ry:Math.atan2(c,d),jew:jewel}});
const GL=[]; // every pane that can break
const goodsOf=s=>s.jew?JEWELS:s.style?STYLE[s.style].goods:GOODS[s.type];
const shopAt=(i,j,a,c)=>SHOPS.find(s=>s.i===i&&s.j===j&&s.a===a&&s.b===c);
const surfMat=enrich(new T3.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c,shininess:24}),6),paneMat=enrich(new T3.MeshPhongMaterial({color:0x0c1214,transparent:true,opacity:.2,depthWrite:false,specular:0x222222,shininess:90}),7);
class Solid{constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.i=[];this.u=[]}
  geo(g,col,id,x,y,z,ry=0,s=1){const c=new T3.Color(col),P=g.attributes.position,Q=g.attributes.normal,V0=g.attributes.color,b=this.p.length/3,k=Math.cos(ry),q=Math.sin(ry);for(let i=0;i<P.count;i++){const a=P.getX(i)*s,e=P.getZ(i)*s,u=Q.getX(i),w=Q.getZ(i);this.p.push(a*k+e*q+x,P.getY(i)*s+y,e*k-a*q+z);this.n.push(u*k+w*q,Q.getY(i),w*k-u*q);if(V0&&col===null)this.c.push(V0.getX(i),V0.getY(i),V0.getZ(i));else this.c.push(c.r,c.g,c.b);this.m.push(id);const uv=g.attributes.uv;this.u.push(uv?uv.getX(i):.5,uv?uv.getY(i):.5)}if(g.index)for(const i of g.index.array)this.i.push(b+i);else for(let i=0;i<P.count;i++)this.i.push(b+i)}
  box(w,h,d,col,id,x,y,z,ry=0){this.geo(boxG(w,h,d),col,id,x,y,z,ry)}
  mesh(){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T3.Float32BufferAttribute(this.c,3));g.setAttribute('mt',new T3.Float32BufferAttribute(this.m,1));g.setAttribute('sv',new T3.Float32BufferAttribute(this.u,2));g.setIndex(this.i);const m=new T3.Mesh(g,surfMat);m.castShadow=m.receiveShadow=true;return m}}
const boxGs={},boxG=(w,h,d)=>boxGs[[w,h,d]]||(boxGs[[w,h,d]]=new T3.BoxGeometry(w,h,d));
// surfaces: 0 plain 1 brick 2 render 3 concrete 4 boards 5 tiles 6 pegboard 7 corrugated 8 stone 9 dark glass 10 lit 11 polished
function buildShop(scene,b,sh,uv){if(HSTY[sh.type])return buildHome(scene,b,sh);const F=sh.fr,V=sh.v=shopV(sh),M=sh.M=F&&Math.abs(F.dxw)>1.2?(F.dxw>0?-1:1):V&&V.mir?-1:1,cx=b.x+(sh.a-1.5)*10,cz=b.z+(sh.b-1.5)*10,C=Math.cos(sh.ry),Q=Math.sin(sh.ry),W=(x,z)=>(x*=M,[cx+x*C+z*Q,cz+z*C-x*Q]),guns=sh.type==='guns',home=HOMES.includes(sh.type),RS=sh.style?STYLE[sh.style].c:ROOMC[sh.type],food=sh.type==='food',med=sh.type==='med',cloth=sh.type==='clothes',parts=sh.type==='parts',jew=sh.jew,f0=.17,g=new Solid(),r2=(()=>{let s=sh.seed?sh.seed%99991+3:sh.i*31+sh.j*7+3;return()=>(s=(s*16807)%2147483647)/2147483647})();
  sh.x=cx;sh.z=cz;sh.W=W;sh.C=C;sh.Q=Q;if(F)F.turn(M);sh.L=(x,z)=>{const u=x-cx,v=z-cz;return[(u*C-v*Q)*M,u*Q+v*C]};sh.boxes=[];const B=(w,h,d,col,id,x,y,z,ry=0)=>{const[X,Z]=W(x,z);g.box(w,h,d,col,id,X,f0+y,Z,sh.ry+ry*M)},wall=(x0,x1,z0,z1,h,y0)=>{if(F&&F.on&&!(z1=F.clip(x0,x1,z0,z1)))return;const[a,c]=W(x0,z0),[e,f]=W(x1,z1);b.boxes.push({x0:Math.min(a,e),x1:Math.max(a,e),z0:Math.min(c,f),z1:Math.max(c,f),h:f0+h,y0:y0?f0+y0:0})};
  const outer=RS?RS[0]:guns?0x5a5148:jew?0x2d3238:pickOf(r2,[0x8a4f3c,0xb9ad97,0x6d5145,0x8d9490]),oid=RS?RS[1]:guns?1:jew?8:pickOf(r2,[1,2,1,2]),inner=V?V.inner:RS?RS[2]:guns?0x8b8478:jew?0x3a3a42:food?0xc7a98a:med?0xe9eeee:cloth?0xcfc3b6:parts?0x7d8288:0xd9d4c8,wid=V?V.iid:guns?6:0,fl=V?V.fl:RS?RS[3]:guns?0x7a5a3c:jew?0x5a4636:cloth?0x8a6a4a:parts?0x6b6e70:food?0xb0a596:0xc9c4ba,fid=V?V.fid:RS?RS[4]:guns||jew||cloth?4:parts?3:5,H=3.35,T=.18;
  // shell
  if(F)streetRoom({sh,F,B,wall,f0,H,inner,wid,fl,fid,V,b,g});else{
  B(10,.06,10,fl,fid,0,-.0,0);B(10,.5,10,0xe6e3dc,0,0,H+.27,0);wall(-5,5,-5,5,sh.fl?15:7.6,H);
  for(const s of[-1,1]){B(T,H,10,outer,oid,s*4.91,H/2,0);B(.02,H,9.6,inner,wid,s*4.81,H/2,0);B(.03,.12,9.6,0x4a4640,11,s*4.795,.07,0);wall(s*4.82-(s<0?.18:0),s*4.82+(s>0?.18:0),-5,5,H+.4)}
  B(10,H,T,outer,oid,0,H/2,-4.91);B(9.6,H,.02,inner,wid,0,H/2,-4.81);wall(-5,5,-5,-4.82,H+.4);
  B(9.64,.012,9.64,V?V.ceil[0]:0xece9e2,V?V.ceil[1]:21,0,H-.004,0);
  // front: low wall, big windows, doorway in the middle
  for(const s of[-1,1]){B(3.85,.62,T,outer,oid,s*3.02,.31,4.88);B(.28,H,T+.06,0x23262a,11,s*1.05,H/2,4.88);B(.3,H,T+.02,outer,oid,s*4.85,H/2,4.88);B(3.6,.09,T+.04,0x23262a,11,s*2.95,.66,4.88);B(.06,1.95,.08,0x23262a,11,s*2.95,1.65,4.88);if(guns)wall(s<0?-5:.92,s<0?-.92:5,4.78,4.98,H+.4);else{const a=s<0?-5:.92,e=s<0?-.92:5;wall(a,e,4.78,4.98,.7);wall(a,e,4.78,4.98,H+.4,2.62);wall(s<0?-5:4.72,s<0?-4.72:5,4.78,4.98,H+.4);wall(s<0?-1.18:.92,s<0?-.92:1.18,4.78,4.98,H+.4);for(const k of[-1,1]){const c=s*2.95+k*.89;wall(c-.89,c+.89,4.78,4.98,H+.4);(sh.gb=sh.gb||[]).push({c,box:b.boxes[b.boxes.length-1]})}}}
  B(10,H-2.62,T,outer,oid,0,(H+2.62)/2,4.88);B(1.86,.1,T+.1,0x23262a,11,0,2.42,4.88);B(1.86,.2,.03,0x0c1214,9,0,2.54,4.95);
  B(10.1,.7,.16,guns?0x1a1b1e:jew?0x14161a:0x2b2e33,11,0,H+.24,5.0);B(10.2,.08,.5,0x3a3d42,11,0,H+.62,5.02);
  // awning over the windows, except the jewellers
  if(!jew&&!guns&&(!RS||sh.style)){const ac=guns?0x3a3f33:pickOf(r2,[0x7c2a26,0x2f4f3f,0x2b4360,0x8a6a2c]);for(const s of[-1,1]){const[X,Z]=W(s*3,5.45),a=new T3.BoxGeometry(3.7,.05,1.05);a.rotateX(.42);g.geo(a,ac,0,X,f0+2.68,Z,sh.ry);B(3.7,.16,.03,ac,0,s*3,2.4,5.93)}}
  }
  // lights in the ceiling
  if(V)shopLights({sh,B,g,W,f0});else for(const x of[-2.6,0,2.6])for(const z of[-3,0,3])B(1.1,.04,.26,0xfff6e6,10,x,H-.02,z);
  if(F)F.keep(g,sh);
  const SH=(x,z,w,d,h,col=0x4a4d52)=>{B(w,.06,d,col,11,x,.08,z);for(let y=.42;y<=h;y+=.42)B(w,.03,d,col,11,x,y,z);for(const a of[-1,1]){if(w<.5||d<.5){const L=w>d;B(L?.035:w,h+.03,L?d:.035,col,11,x+(L?a*w/2:0),h/2,z+(L?0:a*d/2))}else for(const e of[-1,1])B(.045,h+.03,.045,col,11,x+a*(w/2-.02),h/2,z+e*(d/2-.02))}if(w>=.5&&d>=.5){const L=w>d;B(L?w:.02,h,L?.02:d,0xb9bcc0,11,x,h/2+.03,z)}wall(x-w/2,x+w/2,z-d/2,z+d/2,h)};
  let lc=0,ln=0;const LB=(w,h,d,x,y,z)=>{if(ln--<=0){ln=1+r2()*4|0;lc=r2()*16|0}const[X,Z]=W(x,z);g.geo(Stock.lab(w,h,d,med?4:parts?7:guns?7:lc%3,parts||guns?lc%8:lc),0xffffff,19,X,f0+y,Z,sh.ry)};
  const goods=(x0,x1,z,y,dz,n,cols)=>{for(let i=0;i<n;i++){const w=(x1-x0)/n,h=.14+r2()*.17;LB(w*.9,h,dz,x0+(i+.5)*w,y+h/2+.015,z)}},goodsZ=(z0,z1,x,y,dx,n,cols)=>{for(let i=0;i<n;i++){const w=(z1-z0)/n,h=.14+r2()*.17;LB(dx,h,w*.9,x,y+h/2+.015,z0+(i+.5)*w)}};
  const FOOD=med?[0xe9eeee,0xdfe8e4,0x2f8a6a,0xf4f4f0,0x3f78a8,0xe9eeee,0xc94f4a]:[0x8a3327,0xb88f3a,0x3d5f45,0x35536f,0xc9c4b6,0x7a5235,0xa85e30,0x4c3b52,0xb9b9b6,0x2c4a4a,0x6b6f3a],items=sh.items=[],item=(k,mesh,x,y,z,sx,sz,ry=0,tilt=0)=>items.push({k,mesh,p:[x,y,z],s:[sx,sz],ry,tilt});
  if(guns){
    // glass counter along the back, the clerk behind it
    B(6.4,.9,.62,0x4b3524,4,-1,.45,-2.4);B(6.5,.05,.7,0x2a2320,11,-1,.93,-2.4);wall(-4.25,2.25,-2.75,-2.05,.95);sh.clerk=[-.9,-3.5];sh.till=[.95,-2.4];B(.42,.2,.36,0x1b1d20,11,1.5,1.05,-2.4);B(.34,.24,.03,0x8fd0ff,10,1.5,1.28,-2.5);
    // racks of long guns on the wall behind
    B(6.6,.05,.1,0x3a2a1c,4,-1,1.35,-4.74);B(6.6,.05,.1,0x3a2a1c,4,-1,2.35,-4.74);for(let i=0;i<11;i++){const x=-4+i*.6,up=i%2;B(.045,.95,.05,0x17181b,11,x,1.86,-4.7);B(.075,.3,.055,0x5b3a22,4,x,1.42,-4.7);if(up)B(.05,.12,.09,0x17181b,11,x,1.72,-4.68)}
    for(let i=0;i<8;i++)B(.34,.2,.24,i%2?0x4c5a35:0x6b5a2d,0,2.7+(i%4)*.44,.12+(i>3?.22:0),-4.55);
    B(1.9,.8,1.1,0x54412a,4,0,.4,.95);B(1.96,.05,1.16,0x2a2320,11,0,.82,.95);wall(-.98,.98,.37,1.53,.85);for(let i=0;i<5;i++)B(.3,.16,.22,[0x6b5a2d,0x4c5a35,0x7a2a22][i%3],0,-.7+i*.35,.92,.95,r2()*.4);
    B(1.5,1.0,.03,0x20252b,0,3.2,1.9,-4.77);B(.5,.5,.04,0xd8d0c0,0,3.2,1.9,-4.75);B(.3,.3,.045,0x8c1c18,0,3.2,1.9,-4.75);B(.1,.1,.05,0xd8d0c0,0,3.2,1.9,-4.75);
    B(.3,1.1,4.6,0x3d2c1d,4,-4.62,.55,1.9);B(.36,.05,4.7,0x2a2320,11,-4.6,1.12,1.9);wall(-4.82,-4.42,-.45,4.25,1.1);B(.05,.06,4.4,0x3a2a1c,4,-4.77,1.62,1.9);
    B(.4,.75,.4,0x5b4630,4,3.95,.38,-.5);wall(3.75,4.15,-.7,-.3,.75);B(.34,1.5,1.9,0x46494e,11,4.6,.75,2);wall(4.42,4.82,1,3,1.5);goodsZ(1.1,2.9,4.55,1.52,.2,5,[0xe9e6df,0xb8322a,0xe9e6df]);backRoom({sh,B,wall,g,W,f0,r2});
    item(0,'Bat',3.95,.78,-.5,3.1,-.5,.4,1.25);item(1,'Pistol_1',-3.4,.99,-2.38,-3.4,-1.5,.5,1.57);item(2,'ammo1',-2.3,.96,-2.38,-2.3,-1.5);item(7,'Grenade',-.05,1.0,-2.38,-.05,-1.5);
    item(3,'Shotgun_1',-4.7,1.72,.35,-3.75,.35,1.57,0);item(4,'ammo2',-4.6,1.15,1.35,-3.75,1.35,1.57);item(5,'SMG',-4.68,1.74,2.45,-3.75,2.45,1.57,0);item(6,'ammo3',-4.6,1.15,3.45,-3.75,3.45,1.57);item(8,'FirstAidKit',4.5,1.62,2,3.75,2,-1.57)}
  else if(sh.style)STYLE[sh.style].room({sh,B,wall,SH,g,W,f0,r2});
  else if(ROOM[sh.type])ROOM[sh.type]({sh,B,wall,SH,g,W,f0,r2});
  else if(V&&V.lay)FIT2[sh.type]({sh,B,wall,SH,g,W,f0,r2,goods,goodsZ,item,med},V.lay);
  else{
    // counter by the door
    B(.7,.92,3,jew?0x2a2320:V?V.counter:0x9a8f7c,jew?4:0,2.35,.46,2.3);B(.8,.05,3.1,0x33302c,11,2.35,.95,2.3);wall(1.98,2.72,.75,3.85,.97);sh.clerk=[3.5,2.3];sh.till=[1.5,2.5];sh.desk=[1.35,2.4];B(.36,.14,.42,0x1b1d20,11,2.4,1.04,3.35);B(.03,.22,.32,0x1b1d20,11,2.44,1.24,3.35);B(.012,.18,.28,0x2a4a66,10,2.464,1.24,3.35);
    B(.36,2,3,0x4a4d52,11,4.6,1,2.3);if(cloth)for(let y=.9;y<2;y+=.36)for(let i=0;i<8;i++)for(let q=0;q<3+(r2()*3|0);q++)B(.2,.05,.28,pickOf(r2,[0x2b4360,0x7c2a26,0x3d5a3f,0x23262a,0xc9c4b6,0x8a6a2c,0x5b3d5e,0x9a4b32]),2,4.4,y+.03+q*.052,1.08+i*.35);else if(jew)for(let y=.9;y<2;y+=.36)for(let i=0;i<7;i++){const z=1.1+i*.4;B(.2,.03,.3,0xb8a04a,11,4.4,y+.02,z);B(.06,.24,.28,0x1a1220,2,4.46,y+.15,z);const m=pickOf(r2,[0xe8c060,0xdfe6ee,0xe8c060]);for(let q=0;q<3;q++)B(.02,.05,.05,m,11,4.415,y+.08+q*.07,z-.08+q%2*.16);B(.02,.03,.03,pickOf(r2,[0xf4fbff,0xff5a78,0x4aa8ff,0x4ad890]),10,4.405,y+.2,z)}
    else if(food)for(let y=.9;y<1.7;y+=.36)for(let i=0;i<17;i++)B(.12,y>1.2?.09+r2()*.1:.05+(r2()*4|0)*.03,.12,y>1.2?pickOf(r2,[0xf2efe8,0xf2efe8,0xb3261e,0xd8a020]):0xe9e6df,0,4.42,y+.07,1+i*.165);
    else for(let y=.9;y<2;y+=.36)goodsZ(.95,3.65,4.42,y,.16,18,FOOD);
    if(jew){for(const[x,z]of[[-1.6,1.4],[-1.6,-1.6],[1.2,-1.8]]){B(1.9,.86,.8,0x2a2320,4,x,.43,z);B(1.86,.3,.76,0x101c22,9,x,1.02,z);B(1.9,.04,.8,0xb8a04a,11,x,.88,z);B(1.5,.03,.5,0xfff0c8,10,x,1.0,z);wall(x-.98,x+.98,z-.43,z+.43,1.17);for(let i=0;i<6;i++){const jx=x-.7+i*.28,jz=z+(i%2?.12:-.12);B(.12,.05,.12,0x1a1216,0,jx,1.195,jz);B(.03,.03,.03,pickOf(r2,[0xf0c860,0xe8f4ff,0xffb0b8]),10,jx,1.235,jz)}}
      for(let i=0;i<5;i++){B(.9,.9,.05,0x14161a,0,-3.6+i*1.6,1.8,-4.76);B(.4,.4,.06,0xd9b84a,11,-3.6+i*1.6,1.8,-4.74,0)}}
    else if(food){
      // tables, stools, and a lit menu behind the counter
      for(const[x,z]of[[-3.3,2.6],[-3.3,-.2],[-3.3,-3],[-.6,-2.4]]){B(1.1,.05,1.1,0xd8cdb9,11,x,.76,z);B(.1,.74,.1,0x2a2c30,11,x,.38,z);B(.5,.04,.5,0x2a2c30,11,x,.03,z);for(const[a,c]of[[0,.95],[0,-.95]]){g.geo(new T3.CylinderGeometry(.2,.2,.07,14),0x8f2a22,0,...(q=>[q[0],f0+.48,q[1]])(W(x+a,z+c)),sh.ry);B(.07,.46,.07,0x2a2c30,11,x+a,.23,z+c)}wall(x-.55,x+.55,z-.55,z+.55,.8);if(r2()<.7){B(.3,.02,.22,0xe9e6df,0,x+.15,.8,z);B(.12,.07,.12,0xb9823f,0,x+.15,.84,z);B(.06,.14,.06,0xb3261e,0,x-.2,.86,z+.1)}}
      {const[X,Z]=W(4.38,2.3);g.geo(Stock.card(3.1,1.05,19,.5,0,1,.5),0xffffff,20,X,f0+2.55,Z,sh.ry-Math.PI/2*M)}
      B(3.6,.92,.7,0x7a3b2a,4,2.6,.46,-4.2);B(3.7,.05,.8,0xc9ccd0,11,2.6,.95,-4.2);wall(.8,4.4,-4.55,-3.85,.97);for(let i=0;i<4;i++)B(.5,.34,.44,0x8d9298,11,1.2+i*.9,1.14,-4.25);B(3.7,.5,.7,0x8d9298,11,2.6,2.5,-4.3)}
    else if(cloth){
      // rails of clothes and two dressed dummies in the window
      for(const[x,z]of[[-2.9,-2.6],[-2.9,.2],[-.3,-2.6],[-.3,.2]]){B(.05,.05,2.2,0x2a2c30,11,x,1.52,z);for(const e of[-1,1]){B(.05,1.5,.05,0x2a2c30,11,x,.76,z+e*1.08);B(.7,.05,.05,0x2a2c30,11,x,.04,z+e*1.08)}for(let i=0;i<13;i++)B(.46,.74+r2()*.18,.075,pickOf(r2,[0x2b4360,0x7c2a26,0x3d5a3f,0x23262a,0xc9c4b6,0x8a6a2c,0x5b3d5e,0x9a4b32,0x35536f]),2,x,1.1-r2()*.05,z-.94+i*.156);wall(x-.32,x+.32,z-1.15,z+1.15,1.5)}
      for(const s of[-1,1]){const x=s*3.1,z=4.1,c=s>0?0x35536f:0x7c2a26;B(.42,.6,.24,c,2,x,1.28,z);B(.36,.75,.2,0x23262a,2,x,.6,z);B(.12,.12,.12,0xd9d2c4,0,x,1.62,z);g.geo(new T3.SphereGeometry(.12,12,10),0xd9d2c4,0,...(q=>[q[0],f0+1.78,q[1]])(W(x,z)),0);B(.7,.05,.7,0x2a2c30,11,x,.2,z)}
      B(1.4,2.1,.05,0x9fb4b8,9,-4.0,1.2,-4.76);B(1.55,.07,.07,0x8a6a2c,4,-4.0,2.27,-4.74);for(let i=0;i<5;i++)B(.42,.12,.3,pickOf(r2,[0xc9c4b6,0x35536f,0x7c2a26]),2,1.3+i*.62,1.05,-4.5);B(3.4,.98,.5,0x7a5a3c,4,2.5,.49,-4.5);wall(.8,4.2,-4.75,-4.25,1.1)}
    else if(parts){
      // tyres, bottles of nitro, and an engine on a stand
      const cyl=(r,h,c,x,y,z,m=0)=>g.geo(new T3.CylinderGeometry(r,r,h,18),c,m,...(q=>[q[0],f0+y,q[1]])(W(x,z)),0);
      for(const[x,z,n]of[[-4.1,3.2,4],[-4.1,2.3,3],[-3.3,3.2,2]]){for(let i=0;i<n;i++){cyl(.36,.2,0x17181b,x,.11+i*.215,z);cyl(.2,.205,0x8d9298,x,.11+i*.215,z,11)}wall(x-.36,x+.36,z-.36,z+.36,n*.215)}
      for(const x of[-2.6,.3]){SH(x,-2.1,.8,3,1.5);for(let y=.42;y<1.5;y+=.42)for(const s of[-1,1])goodsZ(-3.5,-.7,x+s*.2,y,.28,8,[0xb3261e,0x2b4360,0x23262a,0xc9a227,0x8d9298])}
      for(let i=0;i<6;i++){cyl(.085,.52,0x2f7dc4,-4.5,.3,-3.6+i*.32);cyl(.03,.1,0xc9ccd0,-4.5,.6,-3.6+i*.32,11)}wall(-4.65,-4.35,-3.8,-1.9,.6);
      B(.9,.6,.7,0x6c7178,11,-1.2,.9,1.6);for(const s of[-1,1]){B(.16,.24,.66,0xb3261e,11,-1.2+s*.3,1.28,1.6);B(.06,.6,.6,0x2a2c30,11,-1.2+s*.36,.3,1.6)}wall(-1.7,-.7,1.2,2,1.3);
      SH(1.6,-4.58,5.6,.42,2);for(let y=.42;y<2;y+=.42)goods(-1.1,4.3,-4.5,y,.26,16,[0xb3261e,0x23262a,0xc9a227,0x8d9298])}
    else{
      // two aisles, a wall of fridges, shelves at the back
      for(const x of[-1.55,.75]){SH(x,-1.35,.85,3.9,1.5);for(let y=.42;y<1.5;y+=.42)for(const s of[-1,1])goodsZ(-3.2,.5,x+s*.22,y,.3,14,FOOD)}
      B(.7,2.2,6.2,0xe6e8ea,0,-4.45,1.1,-.8);wall(-4.82,-4.05,-4,2.4,2.2);for(let i=0;i<6;i++){B(.05,1.9,.06,0x8d9298,11,-3.93,1.1,-3.9+i*1.03);B(.02,1.86,.98,0xdfe8ea,2,-4.09,1.1,-3.4+i*1.03);for(let y=.3;y<1.9;y+=.4)B(.12,.02,.98,0xb9c2c6,11,-4.03,y-.01,-3.4+i*1.03)}for(let i=0;i<6;i++)for(let y=.3;y<1.9;y+=.4)for(let k=0;k<9;k++){const[X,Z]=W(-4.02,-3.82+i*1.03+k*.105);g.geo(colaG[(i*4+(y*2.5|0)+(k>>2))%16],0xffffff,19,X,f0+y+.11,Z,sh.ry)};B(.05,.12,6.2,0xf2f6ff,10,-4.08,2.14,-.8);
      SH(1.1,-4.58,6.6,.42,2);for(let y=.42;y<2;y+=.42)goods(-2.1,4.3,-4.5,y,.26,22,FOOD)}
    if(sh.type==='store'&&!jew||med){if(!med)item(0,'pie',2.35,.98,1.25,1.45,1.25);if(!med){item(1,'can',-3.8,1.02,-.3,-3.2,-.3,1.57);B(.3,1.02,.4,0x33302c,11,-3.82,.5,-.3);wall(-3.99,-3.66,-.5,-.1,1)}item(med?0:2,'FirstAidKit',1.1,1.32,-4.3,1.1,-3.55)}}
  if(V)shopTouch({sh,B,g,W,f0,wall});scene.add(sh.mesh=g.mesh());
  // glass: windows that stay, doors that slide
  const pane=(w,h)=>new T3.Mesh(new T3.PlaneGeometry(w,h),paneMat);const hang=(c,w,box)=>{const[X,Z]=W(c,4.88),m=pane(w,1.9);m.position.set(X,f0+1.65,Z);m.rotation.y=sh.ry;m.renderOrder=2;scene.add(m);if(box)GL.push({m,w,h:1.9,x:X,y:f0+1.65,z:Z,ry:sh.ry,b,box,home,sh})};if(guns)for(const s of[-1,1])hang(s*2.95,3.55);else if(F)F.glass(sh,b,pane);else for(const q of sh.gb)hang(q.c,1.745,q.box);
  sh.doors=F?[]:[-1,1].map(s=>{const m=new T3.Group(),p=pane(.9,2.32);p.renderOrder=2;m.add(p);for(const[w,h,x,y]of[[.9,.06,0,1.13],[.9,.1,0,-1.12],[.05,2.32,.43,0],[.05,2.32,-.43,0],[.03,.5,-s*.34,0]]){const q=new T3.Mesh(boxG(w,h,.04),surfBar);q.position.set(x,y,0);m.add(q)}m.rotation.y=sh.ry;scene.add(m);if(!guns){const[X,Z]=W(s*.45,4.93);GL.push({m:p,w:.8,h:2.2,x:X,y:f0+1.18,z:Z,ry:sh.ry,door:1,home,sh})}return{m,s}});sh.open=0;
  [sh.doorX,sh.doorZ]=W(F?F.dx:0,F?F.face+.75:5.7);[sh.inX,sh.inZ]=W(F?F.dx:0,3.7);const[tx,tz]=home?[sh.doorX,sh.doorZ]:W(...(guns?[0,-1.4]:sh.desk));const P0={type:home?'home':sh.type,part:home?'door':undefined,prop:home?sh.type:undefined,name:sh.name,sg:sh.sg,sg2:sh.sg2,x:tx,z:tz,ready:0,r:guns?0:home?1.5:1.7,fx:sh.c,fz:sh.d,sign:guns||home||F?null:W(0,5.12),signY:f0+H+.24,shop:sh};places.push(P0);sh.place=P0;if(guns){const[x,z]=W(...sh.jobAt);places.push({type:'job',name:'Job board',x,z,r:1.15,ready:0,shop:sh,inside:true})}
  if(home)for(const part of['bed','stash','hatch'])if(sh[part]){const[x,z]=W(...(part==='seat'?[sh.seat[0]+(sh.type==='ware'?0:0),sh.seat[1]+1.1]:sh[part]));places.push({type:'home',part,prop:sh.type,name:sh.name,x,z,r:part==='seat'?1.3:1.05,ready:0,shop:sh,inside:true})}
  if(guns||home){const[a,c]=W(-1,4.8),[e,f]=W(1,5);sh.bolt={x0:Math.min(a,e),x1:Math.max(a,e),z0:Math.min(c,f),z1:Math.max(c,f),h:H+.4,y0:0,door:true};sh.boltX=sh.bolt.x0;b.boxes.push(sh.bolt)}
  // the floors above
  return H}
// put the stock out, once the rest of the game knows what it costs
function stockShops(){for(let i=SHOPS.length;i--;)if(!SHOPS[i].W)SHOPS.splice(i,1); // a shop whose plot went to something else
  for(const sh of SHOPS)stockShop(sh)}
function stockShop(sh){{const W=sh.W,items=sh.items,f0=.17,guns=sh.type==='guns',jew=sh.jew;
  // things for sale
  for(const it of items){const G0=new T3.Group(),[X,Z]=W(it.p[0],it.p[2]);G0.position.set(X,f0+it.p[1],Z);G0.rotation.y=sh.ry+it.ry*(sh.M||1);const m=wareMesh(it.mesh);if(it.tilt)m.rotation.x+=it.tilt;G0.add(m);scene.add(G0);it.g=G0;[it.x,it.z]=W(...it.s)}
  if(guns||!jew)for(const it of items){const q=goodsOf(sh)[it.k],m=new T3.Mesh(new T3.PlaneGeometry(.5,.24),priceTag(q)),wallSide=Math.abs(it.p[0])>4.3,[X,Z]=wallSide?W(it.p[0]+(it.p[0]<0?.18:-.18),it.p[2]):W(it.p[0],it.p[2]+.33);m.position.set(X,f0+it.p[1]+(wallSide?(it.p[1]>1.5&&it.p[0]<0?.3:-.02):.125),Z);m.rotation.y=sh.ry+(wallSide?(it.p[0]<0?Math.PI/2:-Math.PI/2)*(sh.M||1):0);if(!wallSide)m.rotation.x=-.25;m.rotation.order='YXZ';if(wallSide&&it.p[1]<1.5){m.position.y=f0+1.0}scene.add(m)}
}}
const colaG=[...Array(16)].map((_,c)=>{const g=new T3.CylinderGeometry(.036,.036,.21,9),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(c+.04+.92*((u.getX(i)*3)%1))/16,(3+.04+.92*(1-u.getY(i)))/8);return g});
const pickOf=(r,a)=>a[Math.floor(r()*a.length)],surfBar=new T3.MeshPhongMaterial({color:0x2a2d31,shininess:70});
function wareMesh(n){if(n==='Pistol_1'||n==='Shotgun_1'){const m=new T3.Mesh(geo(n,n==='Pistol_1'?.21:.23),vcMat);m.castShadow=true;const g=new T3.Group();g.add(m);return g}if(n==='FirstAidKit')return new T3.Mesh(geo(n,.45),vcMat);if(['SMG','Bat','Grenade'].includes(n)){const m=new T3.Mesh(extraGeo(n),vcMat),g=new T3.Group();if(n==='Bat'){m.rotation.x=-1.57;m.rotation.order='XYZ'}g.add(m);return g}
  const b=new Batch('color');if(n==='pie'){b.add(dye(new T3.CylinderGeometry(.09,.075,.05,16),0xb9823f),0,.03,0);b.add(dye(new T3.CylinderGeometry(.08,.08,.02,16),0x9a5f28),0,.06,0);b.add(box(.3,.02,.24,0xe9e6df),0,.005,0)}else if(n==='can'){b.add(dye(new T3.CylinderGeometry(.035,.035,.13,14),0x2c9a4a),.06,.07,0);b.add(dye(new T3.CylinderGeometry(.03,.035,.012,14),0xc9ccd0),.06,.14,0)}else{const c={ammo1:0x9c7a2a,ammo2:0x8f2a22,ammo3:0x3c4c66}[n];for(let i=0;i<3;i++){b.add(box(.17,.075,.11,c),(i%2)*.19-.09,.04+(i>1?.08:0),0,i*.12);b.add(box(.172,.03,.112,0xe6ddc8),(i%2)*.19-.09,.045+(i>1?.08:0),0,i*.12)}}return b.mesh(vcMat)}
const SNACKS=[{n:'Meat pie',c:8,say:'Careful, it\'s hot.',f(){eat(18)}},{n:'Energy drink',c:6,say:'That stuff will kill you.',f(){eat(8);G.nos=1;Kit.st=100;Kit.tired=false;G.buzz=G.time+30;toast('Full stamina, and it won\'t drop for 30 seconds','good')}},{n:'Bandages',c:40,med:1,say:'Rough day?',f(){G.meds=Math.min(MEDMAX,G.meds+1)}}];
const EATS=[{n:'Burger',c:14,say:'Extra pickles, just how you like it.',f(){eat(35)}},{n:'Chips',c:6,f(){eat(14)}},{n:'Milkshake',c:8,f(){eat(10);Kit.st=100;Kit.tired=false}},{n:'The lot, with everything',c:32,say:'You\'re gonna regret that.',f(){eat(80);Kit.st=100;Kit.tired=false}}],
  PILLS=[{n:'Bandages',c:30,med:1,f(){G.meds=Math.min(MEDMAX,G.meds+1)}},{n:'Painkillers, 60 seconds',c:35,say:'Don\'t take them all at once.',f(){G.numb=G.time+60;player.play('use',1.4,.1,true);toast('Hits hurt half as much for a minute','good')}},{n:'First aid, fixed up now',c:75,f(){player.hp=100;player.heal();toast('Good as new','good')}},{n:'Energy tablets',c:12,f(){Kit.st=100;Kit.tired=false;G.buzz=G.time+45;toast('Full stamina for 45 seconds','good')}}],
  WEAR=[{n:'New outfit',c:60,say:'That\'s so you.',f(){setTimeout(()=>{closeTill();openLook('shop')},250)}},{n:'Cap and shades, 3 minutes',c:140,say:'I never saw you.',f(){G.mask=G.time+180;if(stars()<3)G.heat*=.5;toast('Nobody gets a good look at your face for 3 minutes','good')}}],
  TUNE=[{n:'Nitro refill',c:40,f(){G.nos=1;toast('Boost is full','good')}},{n:'Bigger nitro tank',c:600,one:'tank',say:'Hold on to something.',f(){G.tune.tank=1;G.nos=1}},{n:'Hotter engine',c:900,one:'engine',say:'Don\'t blame me when you crash.',f(){G.tune.engine=1}},{n:'Tougher bodywork',c:750,one:'body',f(){G.tune.body=1}}],
  LOCAL=LAND.goods&&[[EATS,LAND.goods.food],[SNACKS,LAND.goods.store]].forEach(([L,N])=>N.forEach((n,i)=>{L[i].n=n;if(i!==1||L===EATS)delete L[i].say})),
  GOODS={store:SNACKS,food:EATS,med:PILLS,clothes:WEAR,parts:TUNE,get guns(){return STOCK}};
function eat(n){Fit.eat(n);player.hp=Math.min(100,player.hp+n);player.play('use',1.4,.1,true)}
const tags={};function priceTag(q){if(tags[q.n])return tags[q.n];const c=document.createElement('canvas');c.width=256;c.height=122;const x=c.getContext('2d');x.fillStyle='#f4efe2';x.fillRect(0,0,256,122);x.fillStyle='#b3261e';x.fillRect(0,0,256,10);x.textAlign='center';x.fillStyle='#17181b';let s=30;do{x.font=`600 ${s}px Barlow,Arial,sans-serif`;s-=2}while(x.measureText(q.n).width>238);x.fillText(q.n,128,46);x.font='800 52px Barlow,Arial,sans-serif';x.fillStyle='#b3261e';x.fillText(money(q.c),128,102);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return tags[q.n]=new T3.MeshLambertMaterial({map:t,color:0xb4b0a8})}

const clerkLook=s=>typeof Folks!=='undefined'&&Folks.clerk(s)||shopLook(s),shopLook=s=>s.type==='law'?any(COPS)[0]:LAND.pack==='kr'?(s.type==='guns'?'m17':s.type==='med'?'w15':s.type==='food'?any(['w14','w14','m14']):any(['w9','w10','m14','w12','m13','w11'])):s.type==='guns'?({us:'m19',uk:'m25'}[LANDID]||'m6'):any({us:['w16','m20','w17','m18','w3','m22'],uk:['w19','m24','w20','m26','w21','m27']}[LAND.pack==='uk'||LAND.pack==='us'?LAND.pack:0]||['w3','m3','m9','w6','w2','m5']);
// ---------------------------------------------------------------- inside
const inShop=(s,x,z,m=0)=>{const[a,b]=s.L(x,z);return Math.abs(a)<4.85+m&&b>-4.9&&b<4.9+m};
let shopIn=null,shopLit=0;
function stepShops(dt){const o=pos();let inside=null;if(tick0%20===3){for(const q of GL)if(!q.off&&q.m)q.m.visible=Math.hypot(q.x-o.x,q.z-o.z)<110;for(const s of SHOPS){if(s.fr)continue;const v=Math.hypot(s.x-o.x,s.z-o.z)<75;if(s.near!==v){s.near=v;for(const q of s.doors||[])q.m.visible=v;for(const it of s.items||[])if(it.g&&s.type!=='guns')it.g.visible=v}}}for(const s of ROOMS.length?[...SHOPS,...ROOMS]:SHOPS){const d=Math.hypot(s.x-o.x,s.z-o.z);
    // doors
    if(!s.fr&&(d<50||s.open>.01||!s.hung)){s.hung=1;let near=false;if(Math.hypot(player.x-s.x,player.z-s.z)<9||d<50)for(const p of[player,...people]){if(p===player&&G.car||p.removed)continue;const[a,b]=s.L(p.x,p.z);if(Math.abs(a)<1.7&&Math.abs(b-4.88)<2){near=true;break}}if(s.bolt){const L=near&&typeof shutOut==='function'&&!s.L(player.x,player.z).some((v,i)=>i&&v<4.7)&&shutOut(s);if(L)near=false;const o=s.open>.45||!L&&near,w=s.boltW||(s.boltW=s.bolt.x1-s.bolt.x0);s.bolt.x0=o?1e6:s.boltX;s.bolt.x1=s.bolt.x0+w}const was=s.open;s.open=damp(s.open,near?1:0,near?7:4,dt);if(near&&was<.1&&s.open>=.1&&d<14)s.leaf?Snd.play('dooropen',.7):Snd.bell();for(const q of s.doors){const[X,Z]=s.W(q.s*(.45+s.open*.88),4.93);q.m.position.set(X,.17+1.18,Z)}for(const q of s.leaf||[])q.m.rotation.y=s.ry-q.s*Math.min(1,s.open*1.1)*1.62}
    if(!G.car&&inShop(s,player.x,player.z)&&(!s.fr||player.rm===s))inside=s;
    // staff clock on when you get close
    if(d<62&&s.clerk&&!s.staff&&!(s.shut>G.time)&&(!s.fr||Store.faced(s))){const[X,Z]=s.W(...s.clerk),p=new Person(scene,'civ',[Keep.look(s)],X,Z);Object.assign(p,{b:blocks[s.i][s.j],job:true,state:'life',todo:{n:'clerk',s},h:clerkH(s),brave:false,cash:R(40,120)|0,clerk:s});s.staff=p;people.push(p);if(s.fr)p.rm=s;Keep.meet(s,p);
      if(s.type!=='law'&&!s.fr&&Math.random()<.6&&d>16){const it=s.type==='guns'?[-2+R(3),2.8]:s.jew?[R(-3.4,0),.2]:[any([-.4,-2.75]),R(-3,0)],[x,z]=s.W(...it),q=newCiv(x,z,{state:'life'});q.b=blocks[s.i][s.j];q.todo={n:'browse',s,t:R(20,60)}}}
    if(s.staff){if(s.staff.removed){if(s.staff.state==='dead'){s.shut=G.time+90;Keep.lost(s)}s.staff=null}else if(d>85&&!s.staff.rag){s.staff.gone();s.staff=null}}}
  if(inside!==shopIn){if(inside&&inside.staff&&inside.staff.state==='life'){const c=inside.staff;setTimeout(()=>{if(shopIn===inside&&c.state==='life'){const no=Mask.on&&inside.type!=='guns';speak(c,no?'nomask':'shop');shot(c,no?'shrug':'nod')}},700)}shopIn=inside}
  shopLit=damp(shopLit,inside?1:0,3,dt);
  if(shopLit>.01){const s=inside||stepShops.last;if(s){stepShops.last=s;const L=Sky.lamps;for(const[i,x,z]of[[0,-1.6,-2],[1,1.6,1.6]])if(L[i]){const[X,Z]=s.W(x,z);if(shopLit>.4){L[i].position.set(X,2.95,Z);L[i].intensity=13*shopLit;L[i].color.setHex(s.v?s.v.tone:0xfff0dc)}}}}
  G.wares=null;if(inside&&!player.busy&&!G.held){let r=1.25;for(const it of inside.items){const d=Math.hypot(it.x-player.x,it.z-player.z);if(d<r){r=d;G.wares={s:inside,it,q:goodsOf(inside)[it.k]}}}const c=inside.staff,P=inside.place;if(G.wares&&inside.type!=='guns'&&P.ready<=G.time&&(!c||c.state!=='life')&&Math.hypot(P.x-player.x,P.z-player.z)<P.r)G.wares=null}
  // things you already own, and what's in your hands, come off the wall
  if(inside&&inside.type==='guns')for(const it of inside.items){const q=STOCK[it.k];it.g.visible=!(q.own&&G.own[q.own])}}
const clerkH=s=>s.ry+(s.ch??(s.type==='guns'||s.type==='law'?0:-Math.PI/2))*(s.M||1);
function clerkOf(s){return s.staff&&!s.staff.removed&&s.staff.state!=='dead'?s.staff:null}
function takeWare(){const{s,it,q}=G.wares,c=clerkOf(s),turn=()=>{player.h=Math.atan2(it.g.position.x-player.x,it.g.position.z-player.z);player.play('use',1.5,.1,true)};if(q.own&&G.own[q.own])return toast('You already have one');if(q.need&&!G.own[q.need])return Talk.say(c||player,'No gun, no ammo.');
  if(!c||c.rag||c.state==='hands'||c.state==='cower'){turn();q.f();Snd.click();toast(`Took ${q.n.toLowerCase()}`,'good');save();return crime('Looting',250,1)}
  if(c.state!=='life')return toast('Nobody is going to serve you right now');if(G.cash<q.c){Snd.click();shot(c,'shrug');return speak(c,'poor')}
  turn();G.cash-=q.c;q.f();Snd.cash();toast(`${q.n}  -${money(q.c)}`,'cash');setTimeout(()=>{if(c.state==='life'){shot(c,'nod');speak(c,'thanks')}},350);save()}
// the person behind the counter
function clerkLife(p,dt,d){const t=p.todo,s=t.s,[X,Z]=s.W(...s.clerk),far=Math.hypot(X-p.x,Z-p.z);if(far>.45){p.loop=null;walkTo(p,X,Z,1.3,dt);return}p.sp=damp(p.sp,0,9,dt);const here=shopIn===s;p.turn(here?faceTo(p,player.x,player.z):clerkH(s),5,dt);p.loop=here?'wait':'work';if(s.type==='guns')return dealerLife(p,dt,here);
  // point a gun at them and it goes one of two ways
  if(here&&G.wi&&aimT>.4&&Math.cos(angd(yaw,Math.atan2(p.x-player.x,p.z-player.z)))>.9){t.th=(t.th||0)+dt;if(t.th>.35){p.state='hands';p.t=14;speak(p,'gun')}}}
function armClerk(p){tidy(p);p.kind='guard';p.wep='Shotgun_1';p.hp=Math.max(p.hp,120);p.alert=true;p.state='hunt';p.react=.7;p.strafe=1;p.st=2;p.job=true;p.sayT=0;speak(p,'shoot');Snd.click()}
