// Better furniture. Soft things are soft, wooden things are scanned, and every hatch in the floor is a door you lift.
// a box with rounded edges, for anything stuffed
function Soft(w,h,d,r=.06,puff=0){r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);const g=new T3.BoxGeometry(1,1,1,6,6,6),P=g.attributes.position,N=g.attributes.normal,m=(t,s)=>{const i=Math.round((t+.5)*6),a=s/2;return[-a,-a+r*.3,-a+r,0,a-r,a-r*.3,a][i]},v=new T3.Vector3(),k=new T3.Vector3();for(let i=0;i<P.count;i++){v.set(m(P.getX(i),w),m(P.getY(i),h),m(P.getZ(i),d));const q=(x,s)=>Math.max(-s/2+r,Math.min(s/2-r,x));k.set(q(v.x,w),q(v.y,h),q(v.z,d));v.sub(k);if(v.lengthSq()>1e-9)v.normalize();else v.set(N.getX(i),N.getY(i),N.getZ(i));let y=k.y+v.y*r;if(puff){const e=(1-(2*k.x/w)**2)*(1-(2*k.z/d)**2);y+=Math.sign(y||1)*puff*e}P.setXYZ(i,k.x+v.x*r,y,k.z+v.z*r);N.setXYZ(i,v.x,v.y,v.z)}return g}
const HOMEB=[];
// swaps the furniture maker's tools for better ones. pen() says which mesh the next piece goes into
function fitHome(F,pen,sh){
  const T=sh.type,q90=Math.PI/2,gp=new Solid();sh.fur=[];sh.gp=gp;HOMEB.push(sh);
  const loc=(x,z,r,a,e)=>{const c=[1,0,-1,0][r&3],s=[0,1,0,-1][r&3];return[x+a*c+e*s,z-a*s+e*c]},soft=(x,z,r,w,h,d,c,a,y,e,k=.06,puff=0,ry=0)=>{const[X,Z]=loc(x,z,r,a,e);F.G(Soft(w,h,d,k,puff),c,2,X,y,Z,r*q90+ry)},
    add=(n,x,y,z,r=0,s=1,c,lie)=>sh.fur.push([n,x,y,z,r*q90,s,c,lie]),
    // the plain one until the scan has come down. what() says which scan, or nothing
    sub=(n,what)=>{const f=F[n];F[n]=(...a)=>{const m=what(...a);if(!m)return f(...a);const o=pen(gp);try{f(...a)}finally{pen(o)}for(const q of m)add(...q)}},is=(...k)=>k.includes(T),sh2=(c,k)=>new T3.Color(c).multiplyScalar(k).getHex();
  F.add=add;F.soft=soft;
  F.bed=(x,z,r,c,o={})=>{const q=F.at(x,z,r),w=o.w||1.7,f=o.f??0x6a4a2e,hb=o.hb||.9;q.b(w+.04,.2,2.08,f,4,0,.2,0);for(const s of[-1,1])for(const e of[-1,1])q.b(.08,.12,.08,sh2(f,.7),4,s*(w/2-.08),.06,e*.95);soft(x,z,r,w-.02,.24,2.02,0xeeeae0,0,.41,.01,.07);soft(x,z,r,w+.08,.16,1.42,c,0,.5,.34,.075,.035);soft(x,z,r,w+.06,.09,.3,sh2(c,1.25),0,.57,-.3,.044,.015);for(const s of w>1.2?[-1,1]:[0]){soft(x,z,r,.62,.17,.4,0xf6f3ec,s*w*.24,.6,-.78,.08,.04,s*.05);if(w>1.2)soft(x,z,r,.42,.15,.32,sh2(c,.8),s*w*.2,.66,-.52,.07,.03,s*.12)}soft(x,z,r,w+.1,hb-.1,.1,o.f===undefined?0x6b6258:f,0,(hb+.3)/2,-1.08,.045);q.w(-w/2-.05,w/2+.05,-1.1,1.05,.55)};
  F.sofa=(x,z,r,c,l=2.2)=>{const q=F.at(x,z,r),n=Math.max(2,Math.round(l/.85)),i0=l-.4;soft(x,z,r,l,.26,.86,c,0,.24,0,.05);soft(x,z,r,l-.1,.5,.24,c,0,.6,-.33,.09);for(const s of[-1,1])soft(x,z,r,.22,.42,.88,c,s*(l/2-.11),.42,0,.09);for(let i=0;i<n;i++){const a=(i+.5)*i0/n-i0/2;soft(x,z,r,i0/n-.01,.17,.64,sh2(c,1.1),a,.44,.1,.06,.025);soft(x,z,r,i0/n-.03,.4,.17,sh2(c,1.05),a,.68,-.17,.07,.02)}soft(x,z,r,.42,.36,.13,F.hp2?F.hp2:0xc9b48a,-l/2+.42,.68,.02,.06,.04,.35);for(const s of[-1,1])for(const e of[-1,1])q.b(.05,.11,.05,0x2a2018,4,s*(l/2-.12),.055,e*.34);q.w(-l/2-.1,l/2+.1,-.48,.45,.55)};
  F.chair=(x,z,r,c)=>{const q=F.at(x,z,r);soft(x,z,r,.82,.26,.78,c,0,.24,0,.05);soft(x,z,r,.8,.56,.22,c,0,.62,-.3,.09);for(const s of[-1,1])soft(x,z,r,.18,.4,.8,c,s*.34,.42,0,.08);soft(x,z,r,.52,.17,.6,sh2(c,1.1),0,.44,.08,.06,.025);q.w(-.46,.46,-.44,.4,.5)};
  sub('bed',(x,z,r,c,o={})=>is('mansion','town','cabin')&&(o.w||1.7)>1.2&&[['gbed',x,.03,z,r,[1.18,1,1.02]]]);
  sub('side',(x,z,r=0,f,l=1)=>{const n=is('mansion','town','cabin')?'nstand':is('bunga','beach')?'nstand2':0;return n&&[[n,x,.03,z,r,n==='nstand'?.82:.88],...(l?[['desklamp',x,.6,z,r+.4,1]]:[])]});
  sub('sofa',(x,z,r,c,l=2.2)=>is('cabin')?[['sofa3',x,.03,z,r,Math.max(.8,l/2.74)]]:is('town','mansion')?[['sofav',x,.03,z,r,l/1.72]]:is('bunga')&&[['sofa',x,.03,z,r,1],['pillows',x,.5,z,r,.8]]);
  sub('chair',(x,z,r)=>is('loft','villa')?[['lounge',x,.03,z,r,.9]]:is('cabin')?[['rock',x,.03,z,r,1]]:is('town','mansion')&&[['armv',x,.03,z,r,1]]);
  sub('table',(x,z,w,d,c,n,sc,h=.74)=>{if(is('court')||w<.5)return;const L=n?[[is('mansion','town','beach','bunga')?'wtable2':'wtable2',x,.03,z,0,[w/1.13,h/.8,d/.71],is('beach')?0xe8d8b8:undefined]]:[[is('beach','bunga')?'ctable':is('cabin','town','mansion')?'wtable':'ctable2',x,.03,z,is('beach','bunga','cabin','town','mansion')?0:1,is('beach','bunga')?[w/1.55,h/.52,d/.98]:is('cabin','town','mansion')?[w/1.8,h/.55,d/.67]:[d/.6,h/.39,w/1.2]]];for(let i=0;i<n;i++){const s=i%2?1:-1,a=n>2?(Math.floor(i/2)-(n/2-1)/2)*(w/(n/2)):0;L.push([is('mansion','town')?'chair':'chairw',x+a,.03,z+s*(d/2+.32),s>0?2:0,1])}return L});
  sub('robe',(x,z,r,c,h=2.1)=>is('town','mansion','cabin')?[['gcab',x,.03,z,r,[.93,h/2.36,.56]]]:is('court')&&[['ccab',x,.03,z,r,[1.2,h/2.87,1]]]);
  sub('plant',(x,z,s=1)=>[[s>1.25?'plant1':s>1.05?'plant2':'plant4',x,.03,z,(x*3+z)%4,s>1.25?s*.62:s>1.05?s*.8:s*.9]]);
  sub('crate',(x,z,n=1)=>Array.from({length:n},(_,i)=>['crate1',x,.03+i*.7,z,(i*7+x)%.3,[.98,2,1.9]]));
  {const k=F.kitch;F.kitch=(x,z,r,l,c,tp,id)=>{k(x,z,r,l,c,tp,id);const u=(n,a,e,t=0,s=1)=>{const[X,Z]=loc(x,z,r,a,e);add(n,X,.965,Z,r+t,s)};u('kettle',-l*.2+.14,-.1,.4);u('pot',-l*.2-.14,.11);u('micro',l/2-.3,-.08);if(l>2.6)u('jug',0,-.12)}}
  // the way down: planks on a frame, two strap hinges and a ring to pull
  F.trap=(x,z,m=4)=>{const wd=m===4,a=wd?0x4a3726:0x3f444a,b=wd?0x6b4f36:0x6a7076;for(const s of[-1,1]){F.B(1.3,.075,.11,a,m,x,.05,z+s*.595);F.B(.11,.075,1.08,a,m,x+s*.595,.05,z)}sh.hatch=[x,z];const q=new Solid(),n=wd?6:1;for(let i=0;i<n;i++){const w=1.07/n;q.box(w-(wd?.012:0),.045,1.07,wd?[b,0x5f4630,0x74573c][i%3]:b,m,-.535+w*(i+.5),0,.535)}if(!wd)for(let i=0;i<7;i++)for(let j=0;j<7;j++)q.box(.07,.008,.02,0x7c8288,11,-.42+i*.14,.026,.115+j*.14,(i+j)%2?.78:-.78);
    for(const s of[-.34,.34]){q.box(.07,.014,.62,0x24262a,11,s,.03,.32);q.geo(new T3.CylinderGeometry(.022,.022,.13,8).rotateZ(q90),0x24262a,11,s,.03,.0);for(const e of[.12,.34,.56])q.geo(new T3.SphereGeometry(.014,6,4),0x3a3d42,11,s,.038,e);q.box(.11,.05,.95,0x4a3726,4,s,-.045,.535)}q.box(.15,.008,.13,0x24262a,11,0,.027,.88);q.geo(new T3.TorusGeometry(.052,.009,6,16).rotateX(q90),0x8d9298,11,0,.036,.92);
    const l=q.mesh(),[X,Z]=F.W(x,z-.535);l.position.set(X,.17+.066,Z);l.rotation.order='YXZ';l.rotation.y=sh.ry;scene.add(l);sh.lid=l};
}
// ---------------------------------------------------------------- what you see down an open hatch. It's a flat pane that works out the stairs behind it
const Hole={m:null,get(){if(this.m)return this.m;const M=new T3.ShaderMaterial({uniforms:{uE:{value:1},uC:{value:new T3.Vector3()}},vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vP;uniform vec3 uC;uniform float uE;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec3 o=vec3(vP.x,0.,vP.z),d=normalize(vP-uC);float t=9.,s;vec3 n=vec3(0.),c=vec3(.0),p;const float R=.24,G=.25;
s=((d.x>0.?.53:-.53)-o.x)/(abs(d.x)<1e-4?1e-4:d.x);if(s>0.&&s<t){t=s;p=o+d*s;vec2 b=vec2(p.z*4.,-p.y*12.);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float k=step(.05,f.x)*step(.1,f.y);c=mix(vec3(.2,.19,.17),vec3(.30,.17,.12)*(.75+.5*h(floor(b))),k);n=vec3(1.,0.,0.);}
for(int i=0;i<10;i++){float k=float(i),y=-(k+1.)*R,z0=.53-k*G,z1=z0-G-.03;s=(y-o.y)/min(d.y,-1e-4);p=o+d*s;if(s<t&&p.z<z0&&p.z>z1){t=s;float g=h(vec2(floor(p.z*30.),k));c=vec3(.36,.25,.16)*(.8+.25*g)*mix(.55,1.,smoothstep(z1,z1+.03,p.z));n=vec3(0.,1.,0.);}
float ry=-k*R;s=(z0-o.z)/(abs(d.z)<1e-4?1e-4:d.z);p=o+d*s;if(s>0.&&s<t&&p.y<ry&&p.y>y){t=s;c=vec3(.2,.14,.09);n=vec3(0.,0.,1.);}}
if(t>8.9)c=vec3(.02);else{p=o+d*t;float l=exp(p.y*1.05)*(n.y>.5?1.:.62);c*=l*uE+vec3(.16,.1,.05)*smoothstep(-1.,-2.4,p.y);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const g=new T3.PlaneGeometry(1.08,1.08);g.rotateX(-Math.PI/2);this.m=new T3.Mesh(g,M);this.m.onBeforeRender=(r,s,cam)=>{M.uniforms.uC.value.copy(this.m.worldToLocal(cam.getWorldPosition(new T3.Vector3())))};this.m.visible=false;scene.add(this.m);return this.m},
  put(sh){const m=this.get(),[x,z]=sh.W(...sh.hatch);m.position.set(x,.17+.062,z);m.rotation.y=sh.ry;m.material.uniforms.uE.value=.35+.75*Math.max(0,1-Math.abs(Sky.hour-13)/8);m.visible=true}};
// ---------------------------------------------------------------- what's by the front door, and what people leave about the place
const SEG=[0x77,0x24,0x5d,0x6d,0x2e,0x6b,0x7b,0x25,0x7f,0x6f],HMORE=(F,sh)=>{const T=sh.type,{B,cy,ball,P,add}=F,H=F.H,win=HSTY[T].win,is=(...k)=>k.includes(T);
  // a mat, a letterbox flap, the number in brass
  B(1.5,.025,.62,is('mansion','town')?0x2a2420:0x5a4630,2,0,.03,5.36);B(1.34,.027,.46,is('mansion','town')?0x4a2a24:0x74593c,2,0,.031,5.36);
  {const no=String(2+(sh.i*7+sh.j*13+sh.s*5||17)%97),z=is('cabin')?5.23:5.02,x0=1.28,c=is('studio','box','bunker','loft')?0xe9e9e4:0xc9a227;B(.13*no.length+.08,.26,.02,0x1b1d20,11,x0+.13*(no.length-1)/2,1.72,z);[...no].forEach((d,i)=>{const k=SEG[+d],x=x0+i*.13,s=(b,a,y,w,h)=>k>>b&1&&B(w,h,.014,c,11,x+a,1.72+y,z+.014);s(0,0,.08,.07,.018);s(1,-.033,.042,.018,.085);s(2,.033,.042,.018,.085);s(3,0,0,.07,.018);s(4,-.033,-.042,.018,.085);s(5,.033,-.042,.018,.085);s(6,0,-.08,.07,.018)})}
  // sills and gutters where there were none
  if(is('box','loft','studio','cabin','beach'))for(const[a,e,y0]of win)if(y0>.3)B(e-a+.24,.06,.2,P.trim,4,(a+e)/2,y0-.1,5.04);
  if(is('bunga','cabin','beach','town'))for(const s of[-1,1]){const c=is('cabin')?0x3a2c22:0xe6e4dc;cy(.045,H-.1,c,11,s*4.86,H/2,5.06,10);for(const y of[.35,1.5,H-.35])B(.13,.05,.1,c,11,s*4.86,y,5.03)}
  if(is('bunga','town','cabin'))for(const[a,e,y0]of win){if(e-a<.8)continue;const m=(a+e)/2;if(is('bunga'))continue;add('plb1',m,0,5.36,0,1);for(let i=0;i<7;i++)F.G(leafy(26,.13,.13,.13,.085,11+i*37),[0x3f7a3a,0x4a8a44,0x2f6a34][i%3],0,m-.36+i*.12,.5,5.36);for(let i=0;i<9;i++)ball(.034,[0xe0406a,0xf4f1ea,0xf0c040][i%3],0,m-.36+i*.09,.6+(i%3)*.03,5.36+(i%2?.07:-.06))}
  if(is('beach'))add('patio',-3,0,5.55,0,.95);
  if(is('cabin'))add('rock',-2.1,.07,5.6,0,.95);
  if(is('box','loft'))add('aircon',is('box')?-3.2:3,H-.95,5.16,0,.72);
  if(is('box','bunker','studio'))add('bin',4.25,0,5.4,0,.95);
  if(is('bunga'))add('hose',4.55,.8,5.12,0,.9);
  // odds and ends indoors
  const L={cabin:[['lant',1.35,1.4,-4.45,0,1],['frame2',4.72,1.35,.2,3,.9],['ladder',-4.2,.03,4.2,.5,1]],bunga:[['frame1',-.2,1.45,-4.76,0,1],['bust',4.4,.03,-.2,3,.01]],box:[['fuse',4.72,1.3,-2.2,3,1],['tbox',1.2,.77,-4.4,0,.8],['jerry',4.3,.03,3.3,3,1],['tyre',4.5,.03,4.2,3,1],['schair',1.7,.03,-3.5,2,1]],bunker:[['fuse',-4.72,1.2,-.9,1,1.1],['gas',-4.4,.03,4.2,0,1],['mcrate',3.7,.03,4.25,0,.95],['jerry',2.2,.03,4.45,0,1],['drum',4.4,.03,3,0,1]],studio:[['boombox',-4.4,.03,.6,1,1]],loft:[['darts',4.72,1.55,-1.3,3,1],['frame1',4.72,1.7,.9,3,1.3],['spray',-1.75,.42,2,.4,1]],beach:[['pillows',-4.25,.55,2.2,1,.9],['basket',-1.9,.03,-4.4,0,1]],town:[['gclock',-1.35,.03,-1.55,0,1],['mclock',-4.5,1.42,-.5,1,1],['bust',4.45,.03,-4.4,3,1.6]],mansion:[['gclock',-1.35,.03,-1.35,0,1.05],['bust',-4.5,1.42,-.3,1,1],['candles',-2.5,.46,2.4,.3,.6]],villa:[['encyc',-2.7,.38,2,.3,.7]],court:[['teapot',2.85,.38,1.45,1,1]]}[T]||[];for(const q of L)add(...q)};