// Vehicles: smooth bodies with real glass, paint that mirrors the sky and the street, seats, drivers and working lamps.
const CB={},carTex={},carGeo={};
const dataTex=(b,srgb=true,rep=false)=>{const t=new T3.TextureLoader().load('data:image/webp;base64,'+b);if(srgb)t.colorSpace=T3.SRGBColorSpace;t.flipY=false;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T3.RepeatWrapping;return t};
// the saloon came without windows, only the holes. Walk round the edge of each hole and put a pane in it
function glaze(g,lo,U,V){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,ix=g.index.array,id=new Map(),of=[],P=[],E=new Map(),nx=new Map(),A=[],N=[],I=[];
  for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*500)).join();let q=id.get(k);if(q===undefined){id.set(k,q=P.length);P.push([p.getX(i),p.getY(i),p.getZ(i)])}of.push(q)}
  for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){const a=of[ix[i+j]],b=of[ix[i+(j+1)%3]];if(a===b)continue;const k=a<b?a+'_'+b:b+'_'+a,e=E.get(k);if(e)e.n++;else E.set(k,{a,b,n:1})}
  for(const e of E.values())if(e.n===1)nx.has(e.b)?nx.get(e.b).push(e.a):nx.set(e.b,[e.a]);
  for(const s of nx.keys())while(nx.get(s).length){const L=[s];let c=nx.get(s).pop(),t=0;while(c!==s&&t++<200){L.push(c);const o=nx.get(c);if(!o||!o.length){c=-1;break}c=o.pop()}if(c!==s||L.length<8)continue;
    const Q=L.map(i=>P[i]),m=[0,1,2].map(k=>Q.reduce((a,q)=>a+q[k],0)/Q.length),w=[0,1,2].map(k=>Math.max(...Q.map(q=>q[k]))-Math.min(...Q.map(q=>q[k])));if(m[1]<lo+.2||Math.max(...w)<.5)continue;
    const side=w[0]<.4,T=T3.ShapeUtils.triangulateShape(Q.map(q=>side?new T3.Vector2(q[2],q[1]):new T3.Vector2(q[0],q[2])),[]),a=new T3.Vector3(),b=new T3.Vector3(),f=new T3.Vector3(),z=new T3.Vector3();
    for(const[i,j,k]of T){a.set(Q[j][0]-Q[i][0],Q[j][1]-Q[i][1],Q[j][2]-Q[i][2]);b.set(Q[k][0]-Q[i][0],Q[k][1]-Q[i][1],Q[k][2]-Q[i][2]);z.add(f.crossVectors(a,b))}z.normalize();const fl=side?z.x*m[0]<0:z.y<0;if(fl)z.negate();const o=p.count+A.length/3;
    for(const q of Q){A.push(q[0]-z.x*.006,q[1]-z.y*.006,q[2]-z.z*.006);const bend=side?0:q[0]*.35;f.set(z.x+bend,z.y,z.z).normalize();N.push(f.x*127,f.y*127,f.z*127)}for(const[i,j,k]of T)fl?I.push(o+i,o+k,o+j):I.push(o+i,o+j,o+k)}
  if(!I.length)return;const add=(C,a,b)=>{const r=new C(a.length+b.length);r.set(a);r.set(b,a.length);return r},c=A.length/3,W=new Uint16Array(c*2);for(let i=0;i<c;i++){W[i*2]=U*65535;W[i*2+1]=V*65535}
  g.setAttribute('position',new T3.BufferAttribute(add(Float32Array,p.array,A),3));g.setAttribute('normal',new T3.BufferAttribute(add(Int8Array,n.array,N),3,true));g.setAttribute('uv',new T3.BufferAttribute(add(Uint16Array,uv.array,W),2,true));g.setIndex(new T3.BufferAttribute(add(Uint16Array,ix,I),1))}
function carMesh(k){if(carGeo[k])return carGeo[k];const e=CARS[k],s=atob(e.b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);e.b=null;const n=e.n,g=new T3.BufferGeometry();let o=0;
  const q=new Int16Array(u.buffer,0,n*3),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=q[i]/8000;o=n*6+(n*3%2?2:0);
  const uv=new Uint16Array(u.buffer,o,n*2);o+=n*4;const nr=new Int8Array(u.buffer,o,n*4),nn=new Int8Array(n*3);for(let i=0;i<n;i++)for(let j=0;j<3;j++)nn[i*3+j]=nr[i*4+j];o+=n*4;
  g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(nn,3,true));g.setAttribute('uv',new T3.BufferAttribute(uv,2,true));{const I=new Uint16Array(u.buffer.slice(o,o+e.m*2));if(k==='_inner'&&SD<0){for(let i=0;i<n;i++){p[i*3]*=-1;nn[i*3]*=-1}for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}}g.setIndex(new T3.BufferAttribute(I,1))}if(k==='hybrid')glaze(g,.83,39.5/128,12.5/128);g.computeBoundingBox();g.computeBoundingSphere();return carGeo[k]=g}

// what each vehicle is: model, half length, half width, roof, bonnet, cabin from and to, top speed, pull, steering, strength
const RIDES={
  hatch:{m:'hatch',L:2.08,W:.88,top:1.6,hood:1.0,cab:[-1.75,.75],h:[29,14,2.6],rim:'A',rr:.235,in:[1,1.02,.98,0,.02,.02],clip:-1.62,seat:[-.36,.52,-.12]},
  sedan:{m:'hybrid',L:2.34,W:.9,top:1.55,hood:.98,cab:[-1.7,1.0],h:[32,14,2.4],rim:'C',rr:.23,in:[1,1,1,0,0,0],seat:[-.36,.5,-.02]},
  taxi:{m:'hybrid',L:2.34,W:.9,top:1.55,hood:.98,cab:[-1.7,1.0],h:[31,13,2.4],rim:'B',rr:.225,in:[1,1,1,0,0,0],seat:[-.36,.5,-.02],paint:0xf0a800,liv:2},
  police:{m:'hybrid',L:2.34,W:.9,top:1.55,hood:.98,cab:[-1.7,1.0],h:[33,15,2.5],rim:'A',rr:.225,in:[1,1,1,0,0,0],seat:[-.36,.5,-.02],paint:0x0a0b0d,liv:1},
  suv:{m:'suv',L:2.4,W:1.0,top:1.98,hood:1.28,cab:[-2.3,.85],h:[29,12,2.2],rim:'F',rr:.26,in:[1.12,1.02,.98,0,.42,-.25],clip:-1.75,seat:[-.4,.92,-.02]},
  policesuv:{m:'suv',L:2.4,W:1.0,top:1.98,hood:1.28,cab:[-2.3,.85],h:[32,14,2.4],rim:'F',rr:.26,in:[1.12,1.02,.98,0,.42,-.25],clip:-1.75,seat:[-.4,.92,-.02],paint:0x0a0b0d,liv:1},
  pickup:{m:'pickup',L:2.74,W:.98,top:1.79,hood:1.2,cab:[-.95,1.0],h:[29,12,2.1],rim:'E',rr:.24,in:[1.08,1.0,.96,0,.27,.12],clip:-1.05,seat:[-.39,.76,.14]},
  ambulance:{m:'amb',L:3.06,W:1.06,top:2.4,hood:1.3,cab:[-3.05,1.7],h:[30,11,1.9],rim:'D',rr:.23,in:[1.04,1.0,.9,0,.33,1.0],clip:-.45,cut:.93,seat:[-.4,.84,1.0],liv:3},
  sport:{m:'sport',L:2.2,W:.98,top:1.15,hood:.78,cab:[-1.2,.9],h:[42,22,2.7],seat:[0,.15,.2]}};
for(const k in RIDES)RIDES[k].seat[0]*=SD;
Object.assign(RIDES.taxi,{paint:(LAND.taxi||[0xf0a800,2])[0],liv:(LAND.taxi||[0xf0a800,2])[1]});if(LAND.police)for(const k of['police','policesuv'])Object.assign(RIDES[k],{paint:LAND.police.col,liv:LAND.police.liv});
RIDES.hunter={...RIDES.suv,paint:0x08080a,h:[34,15,2.4]};
const POLICE=t=>t==='police'||t==='policesuv';
// colours you really see on the road, common ones more often
const PAINTS=[0xe9ebec,0xe9ebec,0xa9adb1,0xa9adb1,0x54585d,0x54585d,0x101114,0x101114,0x14264a,0x7c0f12,0x9c1518,0x24476e,0x1f3b2c,0x8c8270,0x2f6a9a,0xb0521a],SPORTY=[0x9c0f12,0xe8a400,0x101114,0xdfe2e4,0x0f3f8c,0xd4501a,0x2b6b2f];

const CAR_GLSL=GLSL_NOISE.replace('i<5','i<3').replace('return s;}','return s*1.107;}')+GLSL_SKY+`varying vec3 vWP;varying vec3 vWN;varying vec3 vOP;varying vec3 vON;uniform float uNight,uWet,uT;uniform vec3 uL,uLc;
  // what a shiny panel sees: sky, a skyline, and the road
  vec3 envR(vec3 r,float ro){vec3 s=skyBase(normalize(vec3(r.x,max(r.y,0.)+.02,r.z)));if(r.y<.5){float a=atan(r.x,r.z)*3.2+vWP.x*.013+vWP.z*.017,id=floor(a),f=fract(a),k=h21(vec2(id,3.)),h=.05+.27*k*smoothstep(0.,.04+ro,f)*smoothstep(1.,.96-ro,f),e=.02+ro*.22;vec3 b=pow(uH*.5+.04,vec3(2.2))*(.45+.8*h21(vec2(id,7.)));if(ro<.1)b+=vec3(1.3,.8,.36)*uNight*step(.62,h21(floor(vec2(a*14.,r.y*46.))))*.5;
      s=mix(s,b,smoothstep(h+e,h-e,r.y));s=mix(s,pow(uH*.34+.03,vec3(2.2))*.8,smoothstep(.03+ro*.2,-.05-ro*.2,r.y));}return s;}`;
const carHook=(mat,frag,un={},key)=>{const bent=key==='carbody'||key==='carglass';mat.onBeforeCompile=s=>{Object.assign(s.uniforms,ENV,un);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;varying vec3 vOP;varying vec3 vON;'+(bent?'\nattribute vec3 aO;uniform vec4 uDm;':'')).replace('#include <fog_vertex>','#include <fog_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);vOP='+(bent?'uDm.x>.5?aO:':'')+'position;vON=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+CAR_GLSL+LAMP_GLSL+frag[0]).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 nW=normalize(vWN);bool back=!gl_FrontFacing;if(back)nW=-nW;vec3 vW=normalize(vWP-cameraPosition);float nv=clamp(dot(-vW,nW),0.,1.);vec3 rf=reflect(vW,nW);'+frag[1]+'\ntotalEmissiveRadiance+=diffuseColor.rgb*lampL(vWP,nW);}')};mat.customProgramCacheKey=()=>key;return mat};
const BODY_F=['uniform sampler2D uMask,uDecal;uniform vec4 uMo;uniform vec3 uS2;uniform vec3 uPaint;uniform vec4 uSt;uniform float uLiv;uniform vec4 uDm,uRg,uBk,uHt[6],uSc[2];uniform vec3 uRh;uniform vec2 uGc;uniform float uPc,uHn;uniform vec3 uLn;',`
  // panels that have come loose are drawn on their own, so leave their place empty here
  if(uDm.y+uDm.z+uDm.w+uPc>.5){float ny=abs(normalize(cross(dFdx(vOP),dFdy(vOP))).y),rg=vOP.z>uRg.x&&vOP.y<uRg.y?1.:vOP.z<uRh.z&&vOP.y<uRg.y?2.:vOP.z>uRg.z&&vOP.z<uRg.w&&abs(vOP.x)<uRh.x&&vOP.y>uRh.y&&ny>.4?3.:0.;
    if(uPc>.5){if(abs(rg-uPc)>.5)discard;}else if(rg>.5&&(rg<1.5?uDm.y:rg<2.5?uDm.z:uDm.w)>.5)discard;}
  vec4 mk=texture2D(uMask,vMapUv);bool gls=mk.g>.5;
  if(gls){
    #ifdef GLASS
      diffuseColor.rgb=vec3(.01,.014,.015);float F=.07+.93*pow(1.-nv,4.);totalEmissiveRadiance+=envR(rf,.0)*F*.95+uLc*pow(max(dot(rf,uL),0.),400.)*.9*(1.-.8*uNight);diffuseColor.a=clamp(.46+F*.6,0.,.94);if(uMo.z>.01)diffuseColor.a=max(diffuseColor.a,mix(.46,.985,uMo.z));
      float cz=vOP.z>0.?uGc.x:uGc.y;if(cz>.01&&abs(vON.z)>.2){vec2 q=vOP.xy*vec2(13.,15.),ip=floor(q),fp=fract(q);float d1=9.,d2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),k=ip+o;float d=length(o+vec2(h21(k),h21(k+7.3))-fp);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}float ln=(1.-smoothstep(.0,.07,d2-d1))*smoothstep(1.-cz,1.25-cz,fbm(vOP.xy*2.3+3.)*1.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.7,.7),ln*.8);diffuseColor.a=max(diffuseColor.a,ln*.75);}
    #else
      if(uSt.w<.5)discard;diffuseColor.rgb=vec3(.012,.015,.017);float F=.09+.9*pow(1.-nv,4.);totalEmissiveRadiance+=envR(rf,.02)*F;
    #endif
  }
  #ifdef GLASS
    else discard;
  #else
  else if(back){diffuseColor.rgb=vec3(.022)+uLn*(.75+.4*vn(vOP.xz*420.+vOP.y*390.));if(uLn.x>0.&&vOP.z>uRg.z+.35)diffuseColor.rgb=vec3(0.);}
  else{float pm=mk.r;vec3 pc=uPaint;float lum=dot(diffuseColor.rgb,vec3(.333));
    if(uLiv>.5){bool sd=abs(vON.x)>.45;
      if(uLiv>3.5){pc=vec3(.86);if(sd&&uLiv<4.5){float yy=(vOP.y-.46)/.15;if(yy>0.&&yy<2.&&abs(vOP.z)<2.05){float ck=mod(floor(yy)+floor(vOP.z/.36+50.),2.);diffuseColor.rgb=mix(vec3(.02,.07,.5),vec3(.8,.9,.03),ck);pm=0.;}}else if(sd){if(vOP.y>.5&&vOP.y<.6||vOP.y>.88&&vOP.y<.93){pc=vec3(${(LAND.police?.stripe||[.03,.09,.34]).map(v=>v.toFixed(3))});}}
        if(sd&&abs(vOP.z)<.86&&vOP.y>.62&&vOP.y<.86&&uLiv>4.5){vec2 q=vec2(.5-vOP.z*sign(vON.x)/1.72,(.86-vOP.y)/.24*.5);vec4 d=texture2D(uDecal,q);diffuseColor.rgb=mix(diffuseColor.rgb,d.rgb,d.a);pm*=1.-d.a;}}
      else if(uLiv<1.5){if((vOP.z>-.92&&vOP.z<.98&&sd)||(vON.y>.6&&vOP.y>1.3))pc=vec3(.86);
        if(sd&&abs(vOP.z)<.86&&vOP.y>.62&&vOP.y<.86){vec2 q=vec2(.5-vOP.z*sign(vON.x)/1.72,(.86-vOP.y)/.24*.5);vec4 d=texture2D(uDecal,q);diffuseColor.rgb=mix(diffuseColor.rgb,d.rgb,d.a);pm*=1.-d.a;}}
      else if(uLiv<2.5&&sd&&vOP.z>-1.05&&vOP.z<1.05&&vOP.y>.6&&vOP.y<.84){float yy=(vOP.y-.6)/.08;if(yy<2.&&abs(vOP.z)<1.05){float ck=mod(floor(yy)+floor(vOP.z*12.5+100.),2.);pc=mix(vec3(.02),vec3(.85),ck);}}}
    if(uMo.x>.5){float ax=abs(vOP.x),sd2=abs(vON.x);bool on=uMo.x<1.5?ax>.065&&ax<.235&&sd2<.62:uMo.x<2.5?ax<.21&&sd2<.62:uMo.x<3.5?sd2>.45&&(vOP.y>.5&&vOP.y<.6||vOP.y>.625&&vOP.y<.645):uMo.x<4.5?vOP.y<.62:uMo.x<5.5?vON.y>.45&&vOP.y>1.12:vOP.z>uRg.z-.05&&vOP.y>.62&&sd2<.7;if(on)pc=uS2;}
    if(uMo.y>2.5)pc=mix(pc,pc.gbr*1.15+.03,pow(1.-nv,1.6)*.75);else if(uMo.y>.5&&uMo.y<1.5)pc*=.92+.3*h21(floor(vOP.xz*260.)+floor(vOP.y*260.));
    vec3 base=mix(diffuseColor.rgb,pc*lum*1.02,pm);
    if(uLiv<-1.5){float hi=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),lo=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));float sa=smoothstep(.06,.16,hi-lo),wh=max(sa,smoothstep(.5,.72,lo));base=mix(base,pc*mix(min(1.,lo*1.08),.97,sa),wh);pm=max(pm,wh);}
    if(uLiv<0.&&uLiv>-1.5&&abs(vOP.x)<.78&&vOP.y<.815&&vOP.z>-.7&&vOP.z<1.2){base=vec3(.03,.031,.034)*(.7+.5*fbm(vOP.xz*60.));pm=0.;lum=0.;}float dirt=fbm(vOP.zy*vec2(2.6,5.)+vOP.x*3.);base*=1.-.3*smoothstep(.75,.2,vOP.y)*dirt;
    float bare=0.,dm=0.;if(uHn>.5)for(int i=0;i<6;i++){float w=uHt[i].w,r=.28+.55*w;dm=max(dm,w*smoothstep(r,r*.15,distance(vOP,uHt[i].xyz)));}
    {vec4 q=vOP.x>0.?uSc[0]:uSc[1];if(q.w>.01&&abs(vON.x)>.35){float b=smoothstep(q.x-.1,q.x+.15,vOP.z)*smoothstep(q.y+.1,q.y-.15,vOP.z)*smoothstep(.3,.08,abs(vOP.y-q.z));bare=b*smoothstep(.72-.3*q.w,.8-.3*q.w,vn(vec2(vOP.z*1.4,vOP.y*85.))*.7+vn(vec2(vOP.z*.6,vOP.y*19.))*.3);dm=max(dm,b*q.w*.3);}}
    if(dm>.01){float n=fbm(vOP.zy*7.+vOP.x*5.);vec2 g=vec2(vOP.z+vOP.x,vOP.y);bare=max(bare,max(smoothstep(.6,.66,dm*.36+fbm(vOP.zy*vec2(9.,13.)+vOP.x*6.)*.62)*.9,smoothstep(.64,.74,vn(vec2(dot(g,vec2(.85,.52))*5.,dot(g,vec2(-.52,.85))*95.)))*smoothstep(.12,.5,dm)*.75));
      vec3 mt=mix(vec3(.07,.06,.055),vec3(.4,.39,.38),smoothstep(.3,.62,fbm(vOP.zy*26.+vOP.x*9.)));base=mix(base,mt,bare*mix(.3,1.,pm));base*=1.-.4*dm*(.4+n);}
    float bk=mk.b>.04?(vOP.z>0.?(vOP.x>0.?uBk.x:uBk.y):(vOP.x>0.?uBk.z:uBk.w)):0.;if(bk>.5)base=vec3(.02)+vec3(.34)*smoothstep(.7,.76,vn(vOP.xy*vec2(38.,52.)+vOP.z*20.));
    float sh=clamp(max(pm,smoothstep(.55,.9,lum)*.5),0.,1.)*(1.-.85*max(bare,dm*.45))*(1.-bk),wet=uWet*.5;if(uMo.y>1.5&&uMo.y<2.5)sh*=mix(1.,.16,pm);
    float F=(.045+.8*pow(1.-nv,5.))*(.25+.75*sh)+wet*.05;
    totalEmissiveRadiance+=envR(rf,mix(.35,.14,sh))*F+base*envR(rf,.8)*.26*sh+uLc*(pow(max(dot(rf,uL),0.),260.)*.8*sh+pow(max(dot(rf,uL),0.),22.)*.05*sh)*(1.-.85*uNight);
    diffuseColor.rgb=base*(1.-.18*sh);
    float hd=max(mk.b-.5,0.)*2.,tl=mk.b>.04&&mk.b<=.5?mk.b*2.:0.;hd*=(1.-bk)*step(uLn.x,0.);tl*=1.-bk;if(uSt.x>0.||uSt.y>0.)totalEmissiveRadiance+=vec3(2.6,2.35,1.9)*hd*uSt.x*(.3+1.05*uNight)+vec3(1.,.035,.02)*tl*(uSt.x*(.25+1.1*uNight)+uSt.y*3.4);}
  #endif
`];
const tag=(txt,w,h,paint)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');paint(x,w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.flipY=false;t.anisotropy=4;return t};
const policeTex=tag('',512,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='900 60px Arial Narrow,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#0b1a3a';let f=60;const t=(LAND.police||{}).t||'POLICE';x.font=`900 ${f}px "Arial Narrow","Malgun Gothic","Apple SD Gothic Neo",Arial,sans-serif`;x.fillText(t,w/2,h/4+2)});
const taxiTex=tag('',256,64,(x,w,h)=>{x.fillStyle='#ffd23a';x.fillRect(0,0,w,h);x.font='900 50px Arial Narrow,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#111';x.fillText('TAXI',w/2,h/2+3)});taxiTex.flipY=true;
function carMats(R,paint){const e=CARS[R.m],T=carTex[R.m]||(carTex[R.m]={map:dataTex(e.tex),mask:dataTex(e.mask,false)}),u={uMask:{value:T.mask},uMo:{value:new T3.Vector4(0,0,0,0)},uS2:{value:new T3.Color(0xf0f0ea)},uDecal:{value:policeTex},uPaint:{value:new T3.Color(paint)},uSt:{value:new T3.Vector4(0,0,0,0)},uLiv:{value:R.liv||((R.fam||R.m)==='sport'?-1:0)},uDm:{value:new T3.Vector4(0,0,0,0)},uPc:{value:0},uHn:{value:0},uLn:{value:new T3.Vector3()},uBk:{value:new T3.Vector4(0,0,0,0)},uGc:{value:new T3.Vector2(0,0)},uHt:{value:[0,0,0,0,0,0].map(()=>new T3.Vector4(0,0,0,0))},uSc:{value:[0,0].map(()=>new T3.Vector4(0,0,0,0))},
    // where the bumpers and the bonnet end: front bumper from, bumper top, bonnet from and to; bonnet half width, bonnet lowest, back bumper from
    uRg:{value:new T3.Vector4(e.w[0][2]+e.w[0][3]+.07,R.hood*.62,R.cab[1]+.08,R.L-.3)},uRh:{value:new T3.Vector3(R.W-.2,R.hood*.62,e.w[1][2]-e.w[1][3]-.07)}};e.tex=e.mask=null;
  const body=carHook(new T3.MeshPhongMaterial({map:T.map,specular:0x0a0a0a,shininess:30,side:T3.DoubleSide}),BODY_F,u,'carbody'),glass=carHook(new T3.MeshPhongMaterial({map:T.map,specular:0x000000,transparent:true,depthWrite:false}),BODY_F,u,'carglass');glass.defines={GLASS:1};
  return{body,glass,u}}
const wheelTex=dataTex(CARS._wheels),WHEEL_F=['',`float lm=dot(diffuseColor.rgb,vec3(.333)),mt=smoothstep(.04,.3,lm);totalEmissiveRadiance+=diffuseColor.rgb*envR(rf,.3)*mt*.7+envR(rf,.1)*mt*(.03+.4*pow(1.-nv,4.));diffuseColor.rgb*=1.-.35*uWet*(1.-mt);`],wheelMat2=carHook(new T3.MeshPhongMaterial({map:wheelTex,specular:0x111111,shininess:40}),WHEEL_F,{},'carwheel');
const innerMats={},innerTex=dataTex(CARS._inner.tex);
function innerMat(clip,cut=9){const k='i'+clip+cut;return innerMats[k]||(innerMats[k]=carHook(new T3.MeshLambertMaterial({map:innerTex,side:T3.DoubleSide}),['uniform float uClip,uCut;','if(vWN.x>9.||vOP.z<uClip||(vOP.y>uCut&&vOP.z>.22&&(abs(vOP.x)>.56||vOP.z>.72||vOP.y>1.3)))discard;diffuseColor.rgb*=1.15;'],{uClip:{value:clip},uCut:{value:cut}},'carinner'))}
// a wheel turned on a lathe: tyre with tread, sidewall, lip, and the rim face set back inside it
function wheelGeo(R,w,rr,k){const key='wh'+R+k;if(geoCache[key])return geoCache[key];if(k==='S')return geoCache[key]=carMesh('_wheelS');
  const N1=30,P=[],U=[],I=[],Nn=[],tile={A:[0,0],B:[1,0],C:[2,0],D:[0,1],E:[1,1],F:[2,1]}[k],rub=[.95,.03],met=[.81,.03],h=w/2;
  const prof=[[-h*.7,0,rub],[-h*.72,rr*.96,rub],[-h*.94,rr*1.03,rub],[-h,(rr+R)/2,rub],[-h*.92,R*.965,rub],[-h*.74,R,'t0'],[h*.74,R,'t1'],[h*.92,R*.965,rub],[h,(rr+R)/2,rub],[h*.95,rr*1.04,rub],[h*.93,rr,met],[h*.8,rr*.985,met],[h*.72,rr*.95,'r'],[h*.66,0,'r']];
  for(let s=0;s<prof.length-1;s++){const a=prof[s],b=prof[s+1],tread=a[2]==='t0',face=b[2]==='r'&&a[2]==='r',A=a[0],B=b[0],nx=-(b[1]-a[1]),nr=b[0]-a[0],nl=Math.hypot(nx,nr)||1;
    for(let i=0;i<N1;i++){const n0=P.length/3;for(const[e,j]of[[a,i],[b,i],[b,i+1],[a,i+1]]){const t=j/N1*Math.PI*2,c=Math.cos(t),q=Math.sin(t);P.push(e[0],e[1]*c,e[1]*q);Nn.push(nx/nl,nr/nl*c,nr/nl*q);
        if(tread)U.push(e===a?.752:.998,.502+.496*(((i%6)+(j-i))/6));else if(face)U.push((tile[0]*256+128+q*e[1]/rr*127)/1024,(tile[1]*256+128-c*e[1]/rr*127)/512);else{const m=typeof e[2]==='string'?(e[2]==='r'?met:rub):e[2];U.push(...m)}}I.push(n0,n0+2,n0+1,n0,n0+3,n0+2)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setIndex(I);return geoCache[key]=g}
// somebody at the wheel: a person posed once and frozen, so traffic stays cheap
// how they sit: 0 driving, 1 along for the ride, 2 slumped over the wheel
const SEATED=[[[0,-.2,0,0],[1,.06,0,0],[2,.05,0,0],[4,.1,0,0],[5,.08,0,0],[14,-1.28,0,.12],[17,-1.32,0,-.1],[15,1.12,0,0],[18,.98,0,0],[16,.1,0,0],[19,.3,0,0],[7,.35,-1.25,-.62],[8,0,-.75,.1],[11,.35,1.25,.62],[12,0,.75,-.1]],
  [[0,-.24,0,0],[1,.08,0,0],[2,.05,0,0],[4,.1,0,0],[5,.08,.12,0],[14,-1.24,0,.1],[17,-1.28,0,-.12],[15,1.1,0,0],[18,1.14,0,0],[16,.1,0,0],[19,.1,0,0],[7,.2,-.42,-1.22],[8,0,-1.0,0],[11,.2,.42,1.22],[12,0,1.05,0]],
  [[0,-.1,0,0],[1,.3,0,.05],[2,.34,.05,.06],[3,.16,0,0],[4,.42,.1,.1],[5,.4,.25,.12],[14,-1.28,0,.16],[17,-1.32,0,-.16],[15,1.12,0,0],[18,.98,0,0],[16,.25,0,0],[19,.3,0,0],[7,.1,-.5,-1.28],[8,0,-.35,0],[11,.1,.35,1.34],[12,0,.3,0]]];
const seatedQ=SEATED.map(L=>{const Q=[...Array(20)].map(()=>new T3.Quaternion());for(const[i,x,y,z]of L)Q[i].setFromEuler(new T3.Euler(x,y,z));return Q});
const sitters={};function sitter(name,mode=0){const key=name+mode;if(sitters[key])return sitters[key];const r=makePerson(name),g=r.rig,B=g.b;seatedQ[mode].forEach((q,i)=>B[i].quaternion.copy(q));
  B[0].position.set(0,0,0);r.updateMatrixWorld(true);g.mesh.skeleton.update();const s=g.mesh.geometry,p=s.attributes.position,q=new Float32Array(p.count*3),v=new T3.Vector3(),out=new T3.BufferGeometry();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);g.mesh.applyBoneTransform(i,v);q[i*3]=v.x;q[i*3+1]=v.y;q[i*3+2]=v.z}
  out.setAttribute('position',new T3.BufferAttribute(q,3));out.setAttribute('uv',s.attributes.uv);out.setIndex(s.index);out.computeVertexNormals();out.computeBoundingSphere();{let t=-9;for(let i=1;i<q.length;i+=3)t=Math.max(t,q[i]);let n=0,x=0,z=0;for(let i=0;i<q.length;i+=3)if(q[i+1]>t-.2){n++;x+=q[i];z+=q[i+2]}out.head=[x/n,t-.13,z/n]}g.mesh.skeleton.dispose();return sitters[key]=[out,mode?sitter(name)[1]:enrich(new T3.MeshPhongMaterial({map:g.mesh.material.map,specular:0x1c1a18,shininess:14,alphaTest:.42}),5)]}
let mySitter=()=>sitter('player');
