// The inside of the car you're driving, seen from the driver's seat. Every sort of vehicle has its own dashboard, wheel and dials,
// the screen shows the real map (or what's behind you when you reverse), and the mirrors are real too. Only ever built for your own car.
const Cockpit={c:null,kit:{},t:0,mt:0,rpm:.2,gear:1,
  // colours: [upper dash, trim strip, lower dash, seats], kind of trim (see KIND), wheel, dials, where the screen goes
  LOOK:{
    hybrid:{up:0x24262a,tr:0x9a9da2,trk:'metal',lo:0x55565a,seat:[.62,.6,.57],wheel:'three',dial:'digital',scr:[0,.985,.262,.158],hub:0x1b1c1f,ln:[.2,.195,.185]},
    hatch:{up:0x1d1e21,tr:0xb4541c,trk:'gloss',lo:0x303236,seat:[.5,.5,.53],wheel:'three',dial:'mono',scr:[0,.975,.2,.125],hub:0x18191b,ln:[.17,.17,.18]},
    suv:{up:0x211b17,tr:0x6b3f1f,trk:'wood',lo:0x8a6a48,seat:[1.05,.78,.52],wheel:'four',dial:'twin',scr:[0,.98,.24,.145],hub:0x241d18,ln:[.27,.245,.21],lk:'leather'},
    pickup:{up:0x2b2d30,tr:0x3b3e42,trk:'plastic',lo:0x6d6a63,seat:[.72,.68,.6],wheel:'four',dial:'twin',scr:[0,.965,.17,.07],lcd:1,hub:0x202225,ln:[.2,.195,.18]},
    amb:{up:0x33363a,tr:0x4a4d52,trk:'plastic',lo:0x7b7e82,seat:[.55,.6,.7],wheel:'four',dial:'twin',scr:[0,.965,.17,.07],lcd:1,hub:0x26282b,ln:[.25,.25,.25],zm:1.02,work:1},
    sport:{up:0x1f2023,tr:0x4a4c52,trk:'carbon',lo:0x2a2a2e,seat:[1,1,1],wheel:'flat',dial:'race',scr:[.36,.965,.2,.125],hub:0x101012,ln:[.15,.15,.155],lk:'suede',mid:1}},
  look(c){return this.LOOK[c.D.m]||null}};
const KIND={plastic:0,gloss:1,wood:2,carbon:3,leather:4,metal:5,suede:6,black:7};

// ------------------------------------------------------------ building: everything goes into one mesh, with what it's made of in the colour's fourth number
class Trim{constructor(){this.p=[];this.n=[];this.c=[]}
  add(g,col,kind='plastic',m){if(g.index)g=g.toNonIndexed();if(m)g.applyMatrix4(m);const P=g.attributes.position.array,N0=g.attributes.normal.array,q=new T3.Color(col),k=(KIND[kind]+.5)/8;for(let i=0;i<P.length;i+=3){this.p.push(P[i],P[i+1],P[i+2]);this.n.push(N0[i],N0[i+1],N0[i+2]);this.c.push(q.r,q.g,q.b,k)}return this}
  at(x,y,z,rx=0,ry=0,rz=0){return new T3.Matrix4().compose(new T3.Vector3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx,ry,rz,'YXZ')),new T3.Vector3(1,1,1))}
  // a box with soft edges, centred
  box(w,h,d,x,y,z,col,kind,rx=0,ry=0,rz=0,r=.008){r=Math.min(r,w/2.2,h/2.2,d/2.2);const b=r*.6,s=rr(w-b*2,h-b*2,Math.max(r,.001)),g=new T3.ExtrudeGeometry(s,{depth:Math.max(.0005,d-b*2),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-(d-b*2)/2);return this.add(g,col,kind,this.at(x,y,z,rx,ry,rz))}
  cyl(r0,r1,h,x,y,z,col,kind,rx=0,ry=0,rz=0,n=18){return this.add(new T3.CylinderGeometry(r0,r1,h,n),col,kind,this.at(x,y,z,rx,ry,rz))}
  ring(r,t,x,y,z,col,kind,rx=0,ry=0,rz=0,arc=Math.PI*2,n=40){return this.add(new T3.TorusGeometry(r,t,10,n,arc),col,kind,this.at(x,y,z,rx,ry,rz))}
  // a surface pulled along x through a list of outlines
  loft(f,xs,col,kind){const R0=xs.map(f),V0=[],I=[],m=R0[0].length;xs.forEach((x,i)=>R0[i].forEach(([z,y])=>V0.push(x,y,z)));for(let i=0;i<xs.length-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;I.push(a,b,c,b,d,c)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(V0,3));g.setIndex(I);g.computeVertexNormals();return this.add(g,col,kind)}
  mesh(){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T3.Float32BufferAttribute(this.c,4));return g}}
// a rounded rectangle, centred
function rr(w,h,r){const s=new T3.Shape(),x=w/2,y=h/2;r=Math.min(r,x*.98,y*.98);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return s}
// a flat rounded panel facing you, with its picture going from edge to edge. u0,u1 which part of the picture; the wrong way round for a mirror
function panel(w,h,r,u0=0,u1=1){const g=new T3.ShapeGeometry(rr(w,h,r),6),P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,lerp(u0,u1,.5-P.getX(i)/w),P.getY(i)/h+.5);g.rotateY(Math.PI);return g}

const cabU={uCar:{value:new T3.Vector2(0,1)},uCl:{value:new T3.Vector3(-.36,1.02,.76)},uRf:{value:new T3.Vector3(-1.3,.5,1.46)},uGlow:{value:new T3.Color(.5,.7,1)}};
// is the sun getting to this spot through the glass? The roof, the doors and the pillars are in the way of most of it
const SUNLIT=`float sunIn(vec3 p){vec3 l=vec3(uL.x*uCar.y-uL.z*uCar.x,uL.y,uL.x*uCar.x+uL.z*uCar.y);if(l.y<.02)return 0.;float a=1.;
  float t=(uRf.z-p.y)/l.y;vec3 r=p+l*t;a*=1.-smoothstep(.67,.63,abs(r.x))*smoothstep(uRf.x-.03,uRf.x+.03,r.z)*smoothstep(uRf.y+.03,uRf.y-.03,r.z);
  if(abs(l.x)>.02){t=(.68*sign(l.x)-p.x)/l.x;r=p+l*t;if(t>0.&&r.y<uRf.z){a*=smoothstep(.96,1.,r.y);a*=1.-smoothstep(.05,.03,abs(r.z+.34))*step(.96,r.y);a*=smoothstep(.05,.075,abs((r.z-uRf.y)*.62+(r.y-uRf.z)*.78));}}return a;}`;
const cabMat=carHook(new T3.MeshPhongMaterial({vertexColors:true,specular:0x0a0a0a,shininess:18,side:T3.DoubleSide}),['uniform vec2 uCar;uniform vec3 uCl,uRf,uGlow;'+SUNLIT,`
  float kd=floor(vColor.a*8.);vec3 q=vOP;float gr=vn(q.xz*520.+q.y*410.)*.5+vn(q.xy*610.+q.z*330.)*.5,gl=0.,ro=.4;
  if(kd<.5)diffuseColor.rgb*=.8+.4*gr;
  else if(kd<1.5){gl=.75;ro=.06;}
  else if(kd<2.5){float w=fbm(vec2(q.x*9.,q.y*150.+q.z*120.+fbm(q.xz*7.)*5.));diffuseColor.rgb*=mix(.5,1.45,w);gl=.5;ro=.08;}
  else if(kd<3.5){vec2 g=floor(vec2(q.x+q.z*.5,q.y+q.z*.5)*210.);float a=mod(g.x+g.y,4.)<2.?1.:.45;diffuseColor.rgb*=a*(.8+.5*fract((q.x+q.y)*105.));gl=.6;ro=.05;}
  else if(kd<4.5){float cr=vn(q.xz*170.+q.y*140.)*.6+gr*.4;diffuseColor.rgb*=.74+.5*cr;gl=.12;}
  else if(kd<5.5){diffuseColor.rgb*=.75+.25*vn(vec2(q.x*14.,(q.y+q.z)*900.));gl=.55;ro=.22;}
  else if(kd<6.5)diffuseColor.rgb*=.6+.75*gr;
  else diffuseColor.rgb*=.5;
  // darker the further down it is, and where things meet
  float ao=mix(.38,1.,smoothstep(.45,1.03,q.y))*mix(.8,1.,clamp(nW.y*.5+.6,0.,1.)),sn=sunIn(q);diffuseColor.rgb*=ao*mix(.5,1.25,sn);
  float F=.045+.95*pow(1.-nv,4.);totalEmissiveRadiance+=envR(rf,ro)*F*gl*(.3+.7*ao)*.55+uLc*sn*gl*pow(max(dot(rf,uL),0.),60.)*.25*(1.-uNight);
  float dc=distance(q,uCl);totalEmissiveRadiance+=(diffuseColor.rgb+.008)*uGlow*uNight*1.6*(.5*exp(-dc*dc*20.)+.1*smoothstep(1.,.0,dc));`],cabU,'cabin');
const seatMats={};
// the seats and doors that were already there, in this car's colours and with the same sunlight
function seatMat(c,L){const D=c.D,k=D.m;return seatMats[k]||(seatMats[k]=carHook(new T3.MeshLambertMaterial({map:innerTex,side:T3.DoubleSide}),['uniform float uClip,uCut;uniform vec3 uSeat;uniform vec2 uCar;uniform vec3 uCl,uRf,uGlow;'+SUNLIT,`if(vWN.x>9.||vOP.z<uClip||(vOP.y>uCut&&vOP.z>.22&&(abs(vOP.x)>.56||vOP.z>.72||vOP.y>1.3)))discard;float lm=dot(diffuseColor.rgb,vec3(.333)),st=smoothstep(.62,.58,abs(vOP.x));
  vec3 sc=uSeat*(.035+lm*2.1)*(.82+.3*vn(vOP.xz*160.+vOP.y*140.));diffuseColor.rgb=mix(diffuseColor.rgb*1.9+.012,sc,mix(.55,1.,st)*step(.27,vOP.y));diffuseColor.rgb*=mix(.45,1.,smoothstep(.3,1.05,vOP.y))*mix(.6,1.3,sunIn(vOP));`],Object.assign({uClip:{value:D.clip??-9},uCut:{value:D.cut??9},uSeat:{value:new T3.Vector3(...L.seat)}},cabU),'cabseat'))}

// the old cabin without its dashboard and wheel, which are ours now
// (it also comes with holes cut for open doors, so remember which one each was made from)
const shells=new Map(),shellOf=new Map();function cabinShell(g,holes){let s=shells.get(g);if(s)return s;const P=g.attributes.position.array,I=g.index?g.index.array:Array.from({length:P.length/3},(_,i)=>i),O=[];for(let t=0;t<I.length;t+=3){let x=0,y=0,z=0,w=0;for(let j=0;j<3;j++){const i=I[t+j]*3;w=Math.max(w,Math.abs(P[i]));x+=Math.abs(P[i])/3;y+=P[i+1]/3;z+=P[i+2]/3}if(holes&&w>.6&&z>-.85||z>.56&&y>.56||z>.64&&x<.6&&y>.29||x<.125&&z>-.02&&y>.3||z>-.12&&y>1)continue;O.push(I[t],I[t+1],I[t+2])}s=new T3.BufferGeometry();for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);s.setIndex(O);if(!g.boundingSphere)g.computeBoundingSphere();s.boundingSphere=g.boundingSphere;shells.set(g,s);shellOf.set(s,g);return s}

const WHC=[.976,.65];
Object.assign(Cockpit,{
  // d: which side the driver is on, dx: how far over
  dash(k,extra){const L=this.LOOK[k],T=new Trim(),d=-SD,dx=L.mid?0:.364*d,zm=L.zm||1.38,W=L.mid?.78:.665,xs=[];for(let i=0;i<=26;i++)xs.push(lerp(-W,W,i/26));
    // it bows gently away from you towards the doors
    const bow=x=>.035*Math.pow(Math.abs(x)/W,2),end=x=>zm-.3*Math.pow(Math.abs(x)/W,3)*(zm>1.1?1:.2),F=.79,up=L.lk||'plastic';
    T.loft(x=>{const b=bow(x),e=Math.max(end(x),.95);return[[e,1.0],[lerp(e,.9,.4),1.034],[.93+b,1.04],[.87+b,1.034],[.825+b,1.015],[F+.012+b,.99],[F+b,.962]]},xs,L.up,up);
    T.loft(x=>{const b=bow(x);return[[F+b,.962],[F+.012+b,.958],[F+.012+b,.914],[F-.002+b,.91]]},xs,L.tr,L.trk);
    T.loft(x=>{const b=bow(x);return[[F-.002+b,.91],[F-.012+b,.895],[F-.012+b,.83],[F+.012+b,.76],[F+.07+b,.67],[F+.17+b,.58],[F+.3+b,.5]]},xs,L.lo,up);
    // hood over the dials
    {const o=new T3.Shape(),w=.2,y0=-.075,y1=.082;o.moveTo(-w,y0);o.lineTo(-w,y1-.05);o.quadraticCurveTo(-w,y1,-w+.07,y1);o.lineTo(w-.07,y1);o.quadraticCurveTo(w,y1,w,y1-.05);o.lineTo(w,y0);o.closePath();const h=new T3.Path(),i=.012;h.moveTo(-w+i,y0+i);h.lineTo(-w+i,y1-.05);h.quadraticCurveTo(-w+i,y1-i,-w+.07,y1-i);h.lineTo(w-.07,y1-i);h.quadraticCurveTo(w-i,y1-i,w-i,y1-.05);h.lineTo(w-i,y0+i);h.closePath();o.holes.push(h);
      T.add(new T3.ExtrudeGeometry(o,{depth:.07,bevelEnabled:true,bevelThickness:.004,bevelSize:.003,bevelSegments:2,curveSegments:8}),L.up,up,T.at(dx,1.018+(L.mid?.06:0),L.mid?.79:.792));T.box(.39,.15,.01,dx,1.015+(L.mid?.06:0),L.mid?.855:.815,0x050506,'black',L.mid?.3:0)}
    // the screen's surround
    const[sx,sy,sw,sh]=L.scr,SX=L.mid?sx*-d:sx,yw=this.turn(SX,dx);T.box(sw+.022,sh+.022,.02,SX,sy,.787,0x0a0a0b,'gloss',.2,yw,0,.014);if(L.lcd)for(let i=0;i<6;i++)T.box(.022,.012,.012,SX-.07+i*.028,sy-sh/2-.022,.783,0x17181a,'plastic',.2,yw,0,.004);
    // air vents: a dark slot with blades
    const vent=(x,y,w,h,n=4)=>{const z=F-.014+bow(x);T.box(w,h,.012,x,y,z,0x0b0b0c,'black',0,0,0,.01);T.box(w+.01,.004,.016,x,y+h/2+.002,z,0x8d9094,'metal');T.box(w+.01,.004,.016,x,y-h/2-.002,z,0x8d9094,'metal');for(let i=0;i<n;i++)T.box(w*.94,.0035,.016,x,y-h/2+h*(i+.6)/n,z-.006,0x222427,'plastic',.35);T.box(.008,h*.8,.012,x+w*.12,y,z-.014,0x34373b,'plastic')};
    const cx=L.mid?-SX:0;vent(cx-.058,.862,.104,.046);vent(cx+.058,.862,.104,.046);vent(-W+.085,.868,.095,.05);vent(W-.085,.868,.095,.05);
    // heating: three knobs and a row of buttons
    for(const i of[-1,0,1]){const x=cx+i*.066;T.cyl(.021,.023,.02,x,.79,F-.012,0x18191b,'plastic',Math.PI/2);T.cyl(.017,.017,.005,x,.79,F-.024,0x7d8186,'metal',Math.PI/2);T.box(.003,.014,.003,x,.796,F-.028,0xe8e8e8,'plastic')}
    for(let i=0;i<7;i++)T.box(.019,.011,.008,cx-.075+i*.025,.824,F-.014,i===3?0xa01512:0x1c1d20,'plastic',0,0,0,.003);
    // glovebox: just the gap round the lid, and its catch
    if(!L.mid){const gx=.37*-d,z=F-.006;T.box(.36,.003,.012,gx,.885,z+.004,0x050505,'black');for(const s of[-1,1])T.box(.003,.13,.012,gx+s*.18,.822,z+.004,0x050505,'black');T.box(.05,.012,.012,gx,.868,z-.006,0x2a2c2f,'gloss')}
    // down to the gear lever
    if(!L.mid){T.loft(x=>[[F-.008,.772],[F-.02,.72],[.68,.63],[.58,.575],[.3,.56],[.0,.565],[-.02,.5]],[-.108,-.1,-.05,0,.05,.1,.108],L.lo,up);T.box(.15,.006,.3,0,.571,.42,L.trk==='plastic'?0x1a1b1d:L.tr,L.trk==='plastic'?'gloss':L.trk);
      for(const z of[.17,.075]){T.ring(.036,.004,0,.567,z,0x85888c,'metal',Math.PI/2);T.cyl(.034,.034,.003,0,.567,z,0x030303,'black')}if(!L.work){T.cyl(.031,.024,.085,0,.605,.17,0xf0ece2,'plastic');T.cyl(.033,.033,.01,0,.65,.17,0x3a2a20,'plastic');T.cyl(.0305,.027,.035,0,.607,.17,0x6d4a2c,'plastic')}
      T.cyl(.03,.045,.03,0,.585,.44,0x141416,'leather');T.cyl(.006,.007,.1,0,.63,.435,0x9a9da0,'metal',-.12);T.add(new T3.SphereGeometry(.024,16,12),L.hub,L.wheel==='four'?'gloss':'leather',T.at(0,.69,.428));T.box(.02,.022,.15,.075*d,.6,.24,0x17181a,'leather',.22)}
    // steering column, stalks, start button
    T.box(.1,.085,.16,dx,.955,.755,L.hub,'plastic',.25,0,0,.025);for(const s of[-1,1]){T.cyl(.0055,.0065,.13,dx+s*.105,.985,.715,0x1a1b1d,'plastic',0,0,s*1.35);T.box(.03,.016,.012,dx+s*.165,.998,.715,0x232528,'plastic',0,0,s*-.2)}
    T.cyl(.014,.014,.008,dx-d*.2,.885,F-.016,0x9a1a14,'gloss',Math.PI/2);T.ring(.0155,.002,dx-d*.2,.885,F-.02,0x9a9da0,'metal');
    // pedals
    for(const[x,w,y]of[[.075,.045,.4],[-.015,.075,.43]])T.box(w,.09,.012,dx+x*SD*-1*d,y,.86,0x26282a,'plastic',-.5);
    if(L.work||extra==='cop'){// a working vehicle: switch box and radio handset on a curly lead
      T.box(.19,.07,.05,cx,.745,F-.05,0x151618,'plastic',.12);for(let i=0;i<6;i++)T.box(.02,.022,.01,cx-.07+i*.028,.752,F-.08,[0xb01a12,0xb01a12,0x1a3fb0,0x4a4d50,0x4a4d50,0xc9a020][i],'plastic',.12,0,0,.003);
      T.box(.045,.075,.028,cx+.135,.81,F-.036,0x101112,'plastic',0,0,.05,.01);for(let i=0;i<9;i++)T.ring(.008,.002,cx+.135-.004*i,.765-i*.012,F-.032,0x0c0c0d,'plastic',1.3,0,0,Math.PI*2,10)}
    if(extra==='cop'){const x=.17*-d,rx=.75;T.box(.27,.012,.2,x,.79,.56,0x1a1b1d,'plastic',.12,-.35*-d);T.box(.24,.004,.13,x,.8,.55,0x35383b,'plastic',.12,-.35*-d);T.box(.27,.18,.012,x,.89,.665,0x141517,'plastic',.3,-.35*-d);T.cyl(.012,.018,.2,x,.68,.6,0x2a2c2f,'metal')}
    if(extra==='cab'){T.box(.15,.055,.05,cx,1.065,.86,0x121315,'plastic',.15);T.box(.1,.125,.006,.36*-d,.99,F-.012,0xd8d4c6,'plastic',.1);T.box(.03,.04,.004,.36*-d-.022,1.005,F-.017,0x6f5a4a,'plastic',.1);for(let i=0;i<4;i++)T.box(.035,.004,.003,.36*-d+.02,1.02-i*.012,F-.017,0x333333,'plastic',.1)}
    return T.mesh()},
  // turn something on the dash a little towards the driver
  turn(x,dx){return cl((x-dx)*.42,-.22,.22)},
  wheel(k){const L=this.LOOK[k],T=new Trim(),R0=.178,rim=L.lk==='suede'?'suede':'leather',C=L.hub,flat=L.wheel==='flat',M='metal';// drawn flat, facing -z, then tipped back like the real one
    if(flat){const a=-Math.PI/2+.62,b=Math.PI*1.5-.62;T.ring(R0,.0165,0,0,0,C,rim,0,0,a,b-a,44);const x=Math.cos(a)*R0,y=Math.sin(a)*R0;T.cyl(.0165,.0165,x*2,0,y,0,C,rim,0,0,Math.PI/2);T.box(.012,.0345,.0345,0,R0,0,0xc01a14,'suede')}else T.ring(R0,.0155,0,0,0,C,rim,0,0,0,Math.PI*2,48);
    T.box(.115,flat?.075:.1,.045,0,-.004,-.008,C,'plastic',0,0,0,.03);T.cyl(.021,.021,.004,0,.002,-.033,0xb9bcc0,M,Math.PI/2);T.ring(.017,.0022,0,.002,-.036,C,'gloss');
    for(const s of[-1,1]){T.box(.13,.03,.014,s*.108,.004,0,flat?0x2a2b2e:0x8b8e93,flat?'carbon':M,0,0,s*-.05,.008);T.box(.05,.024,.016,s*.082,.004,-.008,0x131416,'gloss',0,0,0,.006);for(let i=0;i<3;i++)T.box(.01,.012,.004,s*(.067+i*.015),.004,-.018,0x4b4e52,'plastic',0,0,0,.002);if(flat)T.box(.03,.075,.006,s*.108,.045,.022,0x9ea1a5,M,0,0,s*-.15,.008)}
    if(L.wheel==='four')for(const s of[-1,1])T.box(.022,.12,.013,s*.052,-.105,0,0x3b3d41,'plastic',0,0,s*.32,.006);else T.box(flat?.02:.034,.13,.013,0,flat?-.085:-.108,0,flat?0x2a2b2e:0x8b8e93,flat?'carbon':M,0,0,0,.006);
    return T.mesh()},
  // the dangly thing on the mirror
  charm(n){const T=new Trim();T.cyl(.0008,.0008,.075,0,-.037,0,0xd8d0c0,'plastic');if(n===0){for(const[w,y]of[[.05,-.115],[.042,-.1],[.03,-.086]])T.add(new T3.ConeGeometry(w/2,.03,3),0x1f6a34,'plastic',T.at(0,y+.01,0));T.box(.008,.014,.004,0,-.138,0,0x5a3a22,'plastic')}
    else if(n===1)for(const s of[-1,1]){T.box(.026,.026,.026,s*.014,-.09-s*.01,0,0xf2f0ea,'plastic',.4*s,.6,.3,.005);T.box(.006,.006,.028,s*.014,-.09-s*.01,0,0x111111,'black',.4*s,.6,.3)}
    else for(let i=0;i<9;i++)T.add(new T3.SphereGeometry(.0065,8,6),i===8?0xb08a3a:0x5a2a1a,'gloss',T.at(Math.sin(i/9*6.28)*.016,-.09-Math.cos(i/9*6.28)*.03,0));return T.mesh()},

  // ------------------------------------------------------------ putting it in the car
  canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T3.LinearFilter;return{c,x:c.getContext('2d'),t}},
  init(){if(this.rt)return;this.dial=this.canvas(768,264);this.nav=this.canvas(512,308);this.rt=new T3.WebGLRenderTarget(576,200,{type:T3.HalfFloatType,generateMipmaps:false});this.cam=new T3.PerspectiveCamera(38,576/200,.3,130);const B=o=>new T3.MeshBasicMaterial(Object.assign({fog:false},o));
    this.mDial=B({map:this.dial.t});this.mNav=B({map:this.nav.t});this.mBack=B({map:this.rt.texture});this.mMir=B({map:this.rt.texture});this.mMir.color.setRGB(.86,.9,.92)},
  // where the glass goes in the housing of each door mirror: across from and to, up from and to, how far forward at the inner and outer edge
  MIR:{hatch:[.89,1.09,.985,1.125,.6,.54],hybrid:[.795,.985,.965,1.08,.785,.745],suv:[1.01,1.21,1.44,1.565,.76,.758],pickup:[.96,1.185,1.21,1.4,.862,.8],sport:[.99,1.13,.92,1.005,.35,.215],amb:[1.075,1.205,1.25,1.51,1.34,1.305]},
  make(c){this.init();const L=this.look(c),k=c.D.m,ex=c.type==='police'?'cop':c.type==='taxi'?'cab':'',K=this.kit[k+ex]||(this.kit[k+ex]={dash:this.dash(k,ex),wheel:this.kit[k]?.wheel||this.wheel(k)}),g=new T3.Group(),d=-SD,dx=L.mid?0:.364*d,q=c.D.in;
    if(q){g.scale.set(q[0],q[1],q[2]);g.position.set(q[3],q[4],q[5])}else g.position.set(c.D.seat[0],c.D.seat[1]+.5-WHC[0],c.D.seat[2]+.62-WHC[1]);
    const add=(geo,m,x=0,y=0,z=0,rx=0,ry=0,p=g)=>{const o=new T3.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,0,'YXZ');p.add(o);return o};add(K.dash,cabMat);
    const o={g,L};o.w=new T3.Group();o.w.position.set(dx,WHC[0],WHC[1]);o.wt=new T3.Group();o.wt.rotation.x=-.254;o.w.add(o.wt);o.sp=add(K.wheel,cabMat,0,0,0,0,0,o.wt);g.add(o.w);
    add(panel(.352,.121,.03,1,0),this.mDial,dx,L.mid?1.088:1.021,L.mid?.82:.8,L.mid?.45:.3);const[sx,sy,sw,sh]=L.scr,SX=L.mid?sx*-d:sx,yw=this.turn(SX,dx);o.scr=add(panel(sw,sh,.006,1,0),this.mNav,SX,sy,.7755,.2,yw);o.bk=add(panel(sw,sh,.006),this.mBack,SX,sy,.7755,.2,yw);o.bk.visible=false;
    // mirror on the windscreen, turned to the driver
    const mz=c.D.mirz||(k==='sport'?.56:.5),my=L.mid?1.44:1.375,mx=0,T=new Trim();T.box(.25,.072,.022,0,0,.012,0x0d0d0e,'gloss',0,0,0,.02);T.cyl(.006,.006,.09,0,.05,.03,0x0d0d0e,'plastic',.5);const m=o.mir=new T3.Group();m.position.set(mx,my,mz);m.rotation.set(L.mid?-.05:.05,(mx-dx)*.72,0,'YXZ');g.add(m);m.add(new T3.Mesh(T.mesh(),cabMat));add(panel(.236,.058,.018,.27,.73),this.mMir,0,0,-.0015,0,0,m);
    if(!L.work&&!ex.includes('cop')){const n=ex==='cab'?0:(c.cid*7)%5;if(n<3&&!L.mid){o.ch=new T3.Mesh(this.kit['c'+n]||(this.kit['c'+n]=this.charm(n)),cabMat);o.ch.position.set(mx,my-.035,mz+.012);g.add(o.ch);o.cx=o.cz=o.vx=o.vz=0}}
    c.tilt.add(g);
    // glass in the door mirrors goes on the car itself
    o.side=[];const S=this.MIR[k];if(S){const w=S[1]-S[0]-.022,h=S[3]-S[2]-.02,a=Math.atan2(S[4]-S[5],S[1]-S[0]);for(const s of[-1,1]){const f=s<0?[0,.36]:[.64,1];o.side.push(add(panel(w,h,Math.min(w,h)*.24,f[0],f[1]),this.mMir,s*(S[0]+S[1])/2,(S[2]+S[3])/2,(S[4]+S[5])/2-.012,0,s*a,c.tilt))}}
    return c.pit=o},
  on(c){const L=this.look(c);if(!L)return false;const o=c.pit||this.make(c);this.c=c;o.g.visible=true;for(const s of o.side)s.visible=true;if(c.whl)c.whl.visible=false;if(c.rim)c.rim.visible=false;c.mt.u.uLn.value.set(...L.ln);if(c.inner){o.im=c.inner.material;c.inner.material=seatMat(c,L)}
    const q=c.D.in||[1,1,1,0,0,0];cabU.uRf.value.set(-1.3,c.D.m==='amb'?.62:.42,((c.top-.09)-q[4])/q[1]);cabU.uCl.value.set(o.w.position.x,1.02,.76);cabU.uGlow.value.set(L.dial==='race'?0xff5a3a:L.dial==='twin'?0xffb26a:0x9cc4ff);this.t=this.mt=0;return true},
  off(){const c=this.c,o=c&&c.pit;this.c=null;if(!o)return;o.g.visible=false;for(const s of o.side)s.visible=false;if(c.whl)c.whl.visible=true;if(c.rim)c.rim.visible=true;c.mt.u.uLn.value.set(0,0,0);if(c.inner){if(o.im)c.inner.material=o.im;const g=shellOf.get(c.inner.geometry);if(g)c.inner.geometry=g}},

  // ------------------------------------------------------------ every frame, once the camera knows where it is
  step(dt){const c=G.fpCar&&G.car&&!G.car.dead&&!G.car.removed?G.car:null;if(c!==this.c){this.off();if(c&&!this.on(c))return}if(!c)return;const o=c.pit,n=ENV.uNight.value;cabU.uCar.value.set(Math.sin(c.h),Math.cos(c.h));if(c.whl)c.whl.visible=false;if(c.inner&&!shellOf.has(c.inner.geometry))c.inner.geometry=cabinShell(c.inner.geometry,!!c.cut);if(c.cut&&c.doors)for(const h of c.doors)if(h.i&&!shellOf.has(h.i.geometry)){h.i.geometry=cabinShell(h.i.geometry);h.i.material=c.inner.material}
    o.sp.rotation.z=cl(-c.steer*.7,-.5,.5);
    // screens don't dazzle you at night
    const b=lerp(1.15,.42,n),e=(c.gas??1)>0||c.speed>.5;this.mDial.color.setScalar(e?b:.03);this.mNav.color.setScalar(e?b*.9:.02);
    if(o.ch){const H=G.fpH||{a:0,w:0};o.vx+=(-H.w*.1-o.cx*95-o.vx*2.1)*dt*1;o.vz+=(H.a*.1-o.cz*95-o.vz*2.1)*dt;o.cx=cl(o.cx+o.vx*dt*6,-.7,.7);o.cz=cl(o.cz+o.vz*dt*6,-.7,.7);o.ch.rotation.set(o.cz*4,0,o.cx*4)}
    // revs: up through the gears
    const v=Math.abs(c.fwd),top=c.max||30,N0=6,st=top/N0*1.05;let g=cl(this.gear,1,N0);if(v>st*g*.96+1&&g<N0)g++;else if(v<st*(g-1)*.72&&g>1)g--;this.gear=g;const k=ctl(),th=k.f>0&&G.mode==='play',want=v<.6?(th?.34:.12):cl(.16+.74*v/(st*g+1)+(th?.05:-.03),.12,.97);this.rpm=damp(this.rpm,c.hp<=0?0:want,g!==this.g0?14:7,dt);this.g0=g;
    if((this.t-=dt)<0){this.t=.05;this.dials(c,o.L);if((this.nk=(this.nk||0)+1)%3===0&&!this.rev)this.screen(c,o.L)}
    const rv=c.fwd<-.4&&!o.L.lcd;this.rev=rv;o.scr.visible=!rv;o.bk.visible=rv},
  // what's behind you. Drawn small, every other frame, and not at all when you can't see a mirror
  mirror(dt){const c=this.c;if(!c||!gfx||!this.rt)return;this.mt++;const every=this.slow||2;if(this.mt%every&&this.mt>1)return;const C=this.cam,s=Math.sin(c.h),k=Math.cos(c.h),y=c.y+Math.min(1.5,c.top-.12),b=c.L+.12;C.position.set(c.x-s*b,y,c.z-k*b);C.rotation.set(0,0,0);C.lookAt(c.x-s*(b+10),y-.55-Math.sin(c.pitch||0)*8,c.z-k*(b+10));C.updateMatrixWorld();
    const sh=renderer.shadowMap.autoUpdate,nu=renderer.shadowMap.needsUpdate,tm=renderer.toneMapping,hid=[];renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.toneMapping=T3.NoToneMapping;c.root.visible=false;if(player.root.visible){hid.push(player.root);player.root.visible=false}for(const o of scene.children)if(o.name==='sky'){this.sky=o;hid.sky=o.position.clone();o.position.copy(C.position)}
    renderer.setRenderTarget(this.rt);renderer.clear();renderer.render(scene,C);renderer.setRenderTarget(null);c.root.visible=true;for(const h of hid)h.visible=true;if(hid.sky)this.sky.position.copy(hid.sky);renderer.shadowMap.autoUpdate=sh;renderer.shadowMap.needsUpdate=nu;renderer.toneMapping=tm},

  // ------------------------------------------------------------ the dials
  dials(c,L){const{x,t}=this.dial,W=768,H=264,kmh=Math.round(c.speed*3.6),R0=this.rpm,gas=c.gas??.5,rev=c.fwd<-.4,gr=rev?'R':c.speed<.4&&!(ctl().f>0)?'P':'D',hot=cl(1-(c.hp-20)/60,0,1),blink=performance.now()%700<420;x.fillStyle='#050608';x.fillRect(0,0,W,H);x.textAlign='center';x.textBaseline='middle';
    const F=(s,w=700)=>x.font=`${w} ${s}px Barlow,Arial,sans-serif`,top=Math.ceil((c.max*3.6*1.15)/20)*20;
    const dial=(cx,cy,r,f,max,step,lab,red,sub)=>{const a0=Math.PI*.78,a1=Math.PI*2.22,A=v=>lerp(a0,a1,v/max);let q=x.createRadialGradient(cx,cy,r*.2,cx,cy,r);q.addColorStop(0,'#15171b');q.addColorStop(1,'#08090b');x.fillStyle=q;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle='#8b8f95';x.lineWidth=3;x.stroke();if(red){x.strokeStyle='#d3221a';x.lineWidth=7;x.beginPath();x.arc(cx,cy,r*.9,A(red),a1);x.stroke()}
      for(let v=0;v<=max+.001;v+=step/2){const a=A(v),big=Math.round(v/step*2)%2===0,s=Math.sin(a),k=Math.cos(a);x.strokeStyle=red&&v>=red?'#ff5548':'#eef0f2';x.lineWidth=big?4:2;x.beginPath();x.moveTo(cx+k*r*.93,cy+s*r*.93);x.lineTo(cx+k*r*(big?.8:.86),cy+s*r*(big?.8:.86));x.stroke();if(big){x.fillStyle='#eef0f2';F(r*.17);x.fillText(Math.round(v),cx+k*r*.65,cy+s*r*.65)}}
      x.fillStyle='#8f959c';F(r*.13,600);x.fillText(lab,cx,cy+r*.36);if(sub){x.fillStyle='#fff';F(r*.24);x.fillText(sub,cx,cy+r*.66)}const a=A(cl(f,0,max));x.strokeStyle='#ff4a26';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(cx-Math.cos(a)*r*.14,cy-Math.sin(a)*r*.14);x.lineTo(cx+Math.cos(a)*r*.82,cy+Math.sin(a)*r*.82);x.stroke();x.fillStyle='#1c1e22';x.beginPath();x.arc(cx,cy,r*.13,0,7);x.fill();x.lineCap='butt'};
    const bar=(X,Y,w,v,a,b,low)=>{x.fillStyle='#8f959c';F(19,600);x.textAlign='left';x.fillText(a,X,Y-17);x.textAlign='right';x.fillText(b,X+w,Y-17);x.textAlign='center';for(let i=0;i<10;i++){x.fillStyle=i/10<v?low?'#ff4a36':'#dfe6ee':'#23272d';x.fillRect(X+i*w/10+1,Y,w/10-3,11)}};
    const lamps=(X,Y,s=1)=>{const T=[[c.hp<45,'#ffae1c','ENGINE'],[gas<.12&&(blink||gas<=0),'#ffae1c','FUEL'],[ctl().jump&&G.mode==='play','#ff3a2a','BRAKE'],[c.dA&&(c.dA[0]>.05||c.dA[1]>.05),'#ff3a2a','DOOR'],[c.bent>.15,'#ffae1c','TYRE'],[hot>.85,'#ff3a2a','TEMP']].filter(q=>q[0]).slice(0,3);T.forEach((q,i)=>{const px=X+(i-(T.length-1)/2)*92*s;x.strokeStyle=q[1];x.lineWidth=2.5;x.beginPath();x.roundRect(px-42*s,Y-13*s,84*s,26*s,6);x.stroke();x.fillStyle=q[1];F(19*s);x.fillText(q[2],px,Y+1)})};
    if(L.dial==='twin'){dial(168,132,122,R0*7,7,1,'x1000 rpm',5.8);dial(600,132,122,kmh,top,20,'km/h');bar(312,64,144,gas,'E','F',gas<.12);bar(312,118,144,.25+hot*.75,'C','H',hot>.85);x.fillStyle='#fff';F(50);x.fillText(gr,384,176);lamps(384,234,.82)}
    else if(L.dial==='mono'){dial(384,134,126,kmh,top,20,'km/h',0,gr);x.fillStyle='#eef2f6';F(24,600);x.fillText('REVS',120,44);for(let i=0;i<14;i++){x.fillStyle=i/14<R0?i>10?'#ff4a36':'#ff9a3c':'#1e2126';x.fillRect(32+i*13,190-i*8,10,20+i*8)}bar(560,82,170,gas,'E','F',gas<.12);bar(560,146,170,.25+hot*.75,'C','H',hot>.85);lamps(642,216,.8)}
    else if(L.dial==='race'){for(let i=0;i<40;i++){const u=i/40;x.fillStyle=u<R0?u>.85?'#ff2a1e':u>.65?'#ffb01c':'#5ef08a':'#191b1f';x.fillRect(30+i*17.8,22,14,34+Math.pow(u,2)*16)}x.fillStyle='#fff';F(84,800);x.fillText(gr==='D'?this.gear:gr,320,116);F(84,700);x.fillText(kmh,150,116);x.fillStyle='#8f959c';F(24,600);x.fillText('km/h',150,170);x.fillText('GEAR',320,170);bar(560,118,168,gas,'E','F',gas<.12);bar(560,176,168,.25+hot*.75,'C','H',hot>.85);lamps(384,238,.8)}
    else{const q=x.createLinearGradient(0,0,W,0);q.addColorStop(0,'#0b1830');q.addColorStop(.5,'#070b12');q.addColorStop(1,'#0b1830');x.fillStyle=q;x.fillRect(0,0,W,H);x.fillStyle='#fff';F(122,700);x.fillText(kmh,384,122);x.fillStyle='#8fb0d8';F(26,600);x.fillText('km/h',384,194);const arc=(cx,v,l,cA)=>{x.lineWidth=16;x.strokeStyle='#1a2536';x.beginPath();x.arc(cx,136,88,Math.PI*.8,Math.PI*2.2);x.stroke();x.strokeStyle=cA;x.beginPath();x.arc(cx,136,88,Math.PI*.8,Math.PI*(.8+1.4*cl(v,.01,1)));x.stroke();x.fillStyle='#fff';F(44);x.fillText(l[0],cx,130);x.fillStyle='#8fb0d8';F(20,600);x.fillText(l[1],cx,172)};arc(130,R0,[gr,'POWER'],R0>.85?'#ff5a3a':'#4aa8ff');arc(638,gas,[Math.ceil(gas*100)+'%','FUEL'],gas<.12?'#ff4a36':'#54e08a');lamps(384,234,.86)}
    t.needsUpdate=true},
  // the screen in the middle: your real map, the time and which way you're facing
  screen(c,L){const{x,t}=this.nav,W=512,H=308;x.textBaseline='middle';const F=(s,w=600)=>x.font=`${w} ${s}px Barlow,Arial,sans-serif`,dir=['N','NW','W','SW','S','SE','E','NE'][((Math.round(c.h/(Math.PI/4))%8)+8)%8];
    if(L.lcd){x.fillStyle=ENV.uNight.value>.5?'#3a1f06':'#8ea06a';x.fillRect(0,0,W,H);x.fillStyle=ENV.uNight.value>.5?'#ffab3c':'#141a0c';x.textAlign='center';F(150,700);x.fillText(clock(),W/2,H*.44);F(54);x.fillText('HEADING  '+dir,W/2,H*.85);t.needsUpdate=true;return}
    x.fillStyle='#0a0d12';x.fillRect(0,0,W,H);try{const m=map.width;x.drawImage(map,m*.12,m*.13,m*.76,m*.76*H/(W-116),0,0,W-116,H)}catch(e){}
    x.fillStyle='#10151d';x.fillRect(W-116,0,116,H);x.textAlign='center';x.fillStyle='#fff';F(35,700);x.fillText(clock(),W-58,40);x.fillStyle='#6f8199';F(20);x.fillText('HEADING',W-58,92);x.fillStyle='#fff';F(42,700);x.fillText(dir,W-58,126);x.fillStyle='#6f8199';F(20);x.fillText('RANGE',W-58,180);x.fillStyle=(c.gas??1)<.12?'#ff5a4a':'#fff';F(33,700);x.fillText(Math.round((c.gas??1)*520)+' km',W-58,212);x.fillStyle='#6f8199';F(20);x.fillText(Sky.rain>.2?'RAIN':ENV.uNight.value>.5?'CLEAR':'SUNNY',W-58,270);t.needsUpdate=true}});
{const u0=updateCamera;updateCamera=function(dt){const r=u0(dt);Cockpit.step(dt);return r};const d0=draw;draw=function(dt){Cockpit.mirror(dt);return d0(dt)};const g0=Car.prototype.gone;Car.prototype.gone=function(){if(Cockpit.c===this)Cockpit.off();return g0.call(this)}}
