// The look: sky, reflections, ground detail, water, lights and the final image pass.
const SUN=new T3.Vector3(-.62,.52,.58).normalize(),MOON=new T3.Vector3(.5,.62,-.6).normalize(),LDIR=SUN.clone(),gfxTime={value:0},c3=()=>({value:new T3.Vector3(1,1,1)}),f1=(v=0)=>({value:v});
// everything the shaders need to know about the time and the weather
const ENV={uSun:{value:SUN},uMoon:{value:MOON},uL:{value:LDIR},uT:gfxTime,uH:c3(),uM:c3(),uZ:c3(),uG:c3(),uCl:c3(),uCs:c3(),uFog:c3(),uLc:c3(),uNight:f1(),uWet:f1(),uLit:f1(.2),uCov:f1(),uEye:f1(),uRoof:{value:new T3.Vector4(1e6,-1e6,1e6,-1e6)},uNT:{value:null},uLM:{value:null},uLamp:f1(),uBn:c3()};
// one picture of noise that every surface shares: r soft blotches, g big stains, b grit, a hairline cracks. It tiles
ENV.uNT.value=(()=>{const S=512,oct=(f,sd)=>{let s=sd;const g=new Float32Array(f*f),o=new Float32Array(S*S);for(let i=0;i<g.length;i++){s=(s*16807)%2147483647;g[i]=s/2147483647}for(let y=0;y<S;y++){const v=y*f/S,j=v|0,t=v-j,ty=t*t*(3-2*t),a=j*f,b=(j+1)%f*f;for(let x=0;x<S;x++){const u=x*f/S,i=u|0,k=(i+1)%f,q=u-i,tx=q*q*(3-2*q),m=g[a+i]+(g[a+k]-g[a+i])*tx,n=g[b+i]+(g[b+k]-g[b+i])*tx;o[y*S+x]=m+(n-m)*ty}}return o},
  fb=(f,n,sd)=>{const o=new Float32Array(S*S);let a=.5,w=0;for(let k=0;k<n;k++){const q=oct(f<<k,sd+k*977);for(let i=0;i<o.length;i++)o[i]+=q[i]*a;w+=a;a*=.5}for(let i=0;i<o.length;i++)o[i]/=w;return o};
  const r=fb(8,4,11),g=fb(4,6,501),b1=oct(128,77),b2=oct(256,1931),n=fb(3,5,4242),D=new Uint8Array(S*S*4),M=S-1;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,gx=n[y*S+(x+1&M)]-n[y*S+(x-1&M)],gy=n[(y+1&M)*S+x]-n[(y-1&M)*S+x],d=Math.abs(n[i]-.5)/(Math.hypot(gx,gy)*.5+.0015);D[i*4]=r[i]*255;D[i*4+1]=g[i]*255;D[i*4+2]=Math.max(0,Math.min(1,((b1[i]+b2[i])*.5-.5)*1.5+.5))*255;D[i*4+3]=Math.max(0,Math.min(1,1.7-d))*255}
  const t=new T3.DataTexture(D,S,S);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
// the light every street lamp and shop front throws on the ground, painted once onto a map of the town
const LMS=2*(HALF+70);
function lampMap(lamps,shops){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),k=S/LMS,P=v=>(v/LMS+.5)*S;x.fillStyle='#000';x.fillRect(0,0,S,S);x.globalCompositeOperation='lighter';
  const spot=(X,Z,r,R,G,B)=>{const g=x.createRadialGradient(P(X),P(Z),0,P(X),P(Z),r*k);for(let i=0;i<=8;i++){const t=i/8,q=t*r/5,f=Math.sqrt(Math.max(0,1/Math.pow(1+q*q,1.5)-t*.03/Math.max(.1,1))*(1-t*t));g.addColorStop(t,`rgba(${R},${G},${B},${f.toFixed(3)})`)}x.fillStyle=g;x.fillRect(P(X)-r*k,P(Z)-r*k,2*r*k,2*r*k)};
  for(const[a,b]of lamps)spot(a,b,25,215,168,108);for(const s of shops)if(s.doorX!==undefined)spot(s.doorX+(s.c||0)*2,s.doorZ+(s.d||0)*2,7,110,100,84);
  const t=new T3.CanvasTexture(c);t.flipY=false;t.anisotropy=4;ENV.uLM.value=t}
const LAMP_GLSL=`uniform sampler2D uLM;uniform float uLamp;
  vec3 lampL(vec3 p,vec3 n){if(uLamp<.02)return vec3(0.);vec3 l=texture2D(uLM,p.xz/${LMS.toFixed(1)}+.5).rgb;return l*l*uLamp*(.42+.58*clamp(n.y,0.,1.))*(1.-smoothstep(3.5,9.5,p.y))*3.6;}`;
// the nearest place with a roof on it. It doesn't rain in there and the floor stays dry
function roofOver(o){const R=ENV.uRoof.value;if(G.mode!=='title'&&Cellar.in)return R.set(1900,2100,-100,100);let b=null,m=45;for(const s of SHOPS){const d=Math.abs(s.x-o.x)+Math.abs(s.z-o.z);if(d<m){m=d;b=s}}b?R.set(b.x-5,b.x+5,b.z-5,b.z+5):R.set(1e6,-1e6,1e6,-1e6)}
const roofed=(x,z)=>{const R=ENV.uRoof.value;return x>R.x&&x<R.y&&z>R.z&&z<R.w};
const GLSL_NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const GLSL_SKY=`
uniform vec3 uSun,uH,uM,uZ,uG;
vec3 skyBase(vec3 v){float h=clamp(v.y,0.,1.);vec3 c=mix(uH,uM,smoothstep(0.,.13,h));c=mix(c,uZ,smoothstep(.08,.55,h));c+=uG*pow(max(dot(v,uSun),0.),12.);return pow(c,vec3(2.2))*1.45;}`;
function makeSky(){const m=new T3.Mesh(new T3.SphereGeometry(800,32,16),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:ENV,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:GLSL_NOISE+GLSL_SKY+`varying vec3 d;uniform float uT,uNight,uCov;uniform vec3 uMoon,uCl,uCs;void main(){vec3 v=normalize(d);vec3 c=skyBase(v);float s=max(dot(v,uSun),0.),up=smoothstep(-.06,.02,uSun.y);
    if(uNight>.02&&v.y>0.){vec3 q=v*170.,f=floor(q);float h=fract(sin(dot(f,vec3(12.9898,78.233,45.164)))*43758.5453);float st=smoothstep(.9972,1.,h)*smoothstep(.55,.1,length(fract(q)-.5));c+=vec3(.9,.95,1.1)*st*(1.4+.8*sin(uT*2.+h*900.))*uNight*smoothstep(.02,.22,v.y)*(1.-uCov);
      float md=dot(v,uMoon);c+=vec3(.95,.97,1.05)*smoothstep(.99925,.99945,md)*(1.7+1.3*fbm(v.xy*55.))*uNight*(1.-uCov*.8)+vec3(.16,.2,.34)*pow(max(md,0.),60.)*uNight;}
    if(v.y>.015){vec2 p=v.xz/(v.y+.12)*1.15+uT*.004;float n=fbm(p),n2=fbm(p*2.1+n*1.4);float k=smoothstep(.47-.3*uCov,.78-.22*uCov,n*.65+n2*.45)*smoothstep(.015,.16,v.y);float lit=clamp(fbm(p+uSun.xz*.22)-n,-.3,.3)*1.7+.5;vec3 cl=mix(uCl,uCs,clamp(lit+uCov*.25,0.,1.));cl+=uG*1.1*pow(s,10.);c=mix(c,pow(cl,vec3(2.2))*1.4,k*(.8+.18*uCov));}
    c+=vec3(1.,.8,.5)*(smoothstep(.9982,.9991,s)*6.+pow(s,320.)*1.1)*up*(1.-uCov*.95);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`}));m.name='sky';m.frustumCulled=false;return m}
const SURF_GLSL=`
  // 0 plain 1 brick 2 render 3 concrete 4 boards 5 tiles 6 pegboard 7 corrugated 8 stone 9 dark glass 10 lit 11 polished
  void surf(float id,vec3 p,vec3 n,inout vec3 c,inout float gl){vec2 u=abs(n.y)>.7?p.xz:abs(n.x)>abs(n.z)?p.zy:p.xy;float fw=fwidth(u.x)+fwidth(u.y),d=length(p-cameraPosition),nr=clamp(1.-d/70.,0.,1.);gl=0.;if(photo(id,u,p,n,c,gl))return;
    if(id<.5){c*=.94+.1*fbm(u*3.);}
    else if(id<1.5){vec2 s=vec2(.24,.08),q=u/s;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),b=floor(q),e=min(f,1.-f)*s;float m=smoothstep(.0025,.0105+fw*.4,min(e.x,e.y)),k=clamp(1.2-fw*11.,0.,1.),v=h21(b);vec3 br=c*(.74+.46*v);br=mix(br,br*vec3(1.12,.86,.76),step(.78,h21(b+7.)));vec3 mo=mix(vec3(.4,.385,.36),c,.35)*.95;c=mix(c*.95,mix(mo,br,m),k);c*=.84+.3*fbm(u*.55);bH=(m*.007+v*.002+.003*texture2D(uNT,u*1.7).b)*k;}
    else if(id<2.5){c*=.9+.2*fbm(u*1.9);c*=.96+.08*h21(floor(u*90.))*nr;c*=1.-.2*smoothstep(.5,.85,fbm(vec2(u.x*2.4,u.y*.16)+9.));vec4 q=texture2D(uNT,u*.8);bH=q.b*.0022+q.r*.007;float cr=texture2D(uNT,u*.62+.4).a*smoothstep(.57,.68,texture2D(uNT,u*.053+.2).g)*nr;c*=1.-.28*cr;bH-=cr*.0012;}
    else if(id<3.5){vec2 s=vec2(1.65,1.1),q=u/s,f=fract(q);vec2 e=min(f,1.-f)*s;c*=.9+.16*h21(floor(q));c*=1.-.45*(1.-smoothstep(.008,.02+fw,min(e.x,e.y)))*nr;c*=.82+.3*fbm(u*.7);c*=1.-.22*smoothstep(.5,.8,fbm(vec2(u.x*1.7,u.y*.13)+3.));bH=.006*smoothstep(.0,.025,min(e.x,e.y))+.002*texture2D(uNT,u*1.1).b;}
    else if(id<4.5){float w=.135,b=floor(u.x/w),f=fract(u.x/w);float g=fbm(vec2(u.x*38.,u.y*1.7+b*9.));c*=(.62+.5*g)*(.82+.3*h21(vec2(b,floor(u.y/2.3+h21(vec2(b,1.))*3.))));c*=1.-.6*(1.-smoothstep(.0,.035+fw*4.,min(f,1.-f)))*nr;gl=.35;bH=g*.003+.004*smoothstep(0.,.06,min(f,1.-f));}
    else if(id<5.5){vec2 q=u/.45,f=fract(q);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));c*=.92+.13*h21(floor(q));c*=1.-.3*(1.-smoothstep(.006,.016+fw*2.,e))*nr;c*=.93+.12*fbm(u*1.3);gl=.5;}
    else if(id<6.5){vec2 f=fract(u/.05)-.5;c*=.95+.08*fbm(u*2.);c*=1.-.62*smoothstep(.17,.11,length(f))*clamp(1.-fw*26.,0.,1.);}
    else if(id<7.5){c*=.82+.22*sin(u.x*70.)*clamp(1.-fw*12.,0.,1.);gl=.3;}
    else if(id<8.5){vec2 s=vec2(.92,.46),q=u/s;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),e=min(f,1.-f)*s;c*=.84+.28*h21(floor(q));c*=1.-.5*(1.-smoothstep(.006,.022+fw,min(e.x,e.y)))*nr;c*=.86+.26*fbm(u*2.1);gl=.12;bH=.012*smoothstep(.0,.03,min(e.x,e.y))+.004*texture2D(uNT,u*.9).r+.002*texture2D(uNT,u*1.6).b;}
    else if(id<9.5)gl=1.;else if(id>10.5&&id<11.5){gl=.16;c*=.95+.08*fbm(u*2.);}}`;
// a window you can look into: frame, curtains or blinds, and a room behind the glass that moves as you do
const PANE_GLSL=`
  vec3 cityRef(vec3 r,float s){r.y=abs(r.y);vec3 sk=skyBase(normalize(r+vec3(0.,.03,0.)));float a=atan(r.x,r.z)*9.,h=.1+.3*h21(vec2(floor(a),floor(s*7.)));float b=smoothstep(h+.02,h-.02,r.y);return mix(sk,vec3(.17,.165,.16)*(.35+.65*(1.-uNight))*(.7+.5*h21(vec2(floor(a),3.))),b*.8);}
  vec3 pane(vec2 q,vec2 wh,float md,float s0,vec3 fc,vec3 n,vec3 v,bool lit,inout vec3 dif){float s=floor(s0*2048.+.5)/2048.;
    vec2 m=q*wh,fw=fwidth(m);float aa=max(fw.x,fw.y)*1.1+.002,s1=fract(s*91.7),s2=fract(s*47.3),s3=fract(s*13.1),ds=length(vWP-cameraPosition),e=min(min(m.x,wh.x-m.x),min(m.y,wh.y-m.y))-(md>22.5&&md<23.5?.03:md>24.5&&md<25.5?.05:.06);
    if(md<20.5)e=min(e,abs(m.y-wh.y*.5)-.028);else if(md<21.5)e=min(e,min(abs(m.x-wh.x*.5)-.035,abs(m.y-wh.y*.72)-.022));else if(md<22.5)e=min(e,abs(m.x-wh.x*.5)-.035);else if(md>23.5&&md<24.5){vec2 g=(.5-abs(fract(q*vec2(3.,4.))-.5))/vec2(3.,4.)*wh;e=min(e,min(g.x,g.y)-.013);}else if(md>24.5&&md<25.5)e=min(e,abs(m.x-wh.x*.5)-(wh.x>2.?.03:-9.));else if(md>25.5&&md<26.5)e=min(e,abs(m.x-wh.x*.5)-.045);
    float fr=1.-smoothstep(0.,aa,e);
    if(md>27.5&&md<28.5){float l=fract(m.y/.07);dif=fc*(.55+.5*l)*(1.-.4*(1.-smoothstep(0.,.02+aa,abs(m.x-wh.x*.5)-.01)));dif=mix(dif,fc*.9,step(e,.03));return vec3(0.);}
    if(md>28.5){vec2 g=(.5-abs(fract(q*vec2(8.,6.))-.5))/vec2(8.,6.)*wh;float k=1.-smoothstep(0.,aa,min(g.x,g.y)-.012);k=max(k,1.-smoothstep(0.,aa,abs(m.x-wh.x*.5)-.03));dif=mix(vec3(.72,.7,.62)*(.85+.2*h21(floor(q*vec2(8.,6.))+s)),fc,max(k,fr));return lit?vec3(.9,.55,.25)*.5*(1.-k)*uNight:vec3(0.);}
    if(md>26.5){dif=mix(fc*.9,vec3(.03),smoothstep(0.,aa,min(min(m.x-.14,.96-m.x),min(m.y-1.,2.05-m.y))));return cityRef(reflect(v,n),s)*.12*(1.-fr);}
    vec3 T=normalize(cross(vec3(0.,1.,0.),n)),d=vec3(dot(v,T),v.y,max(-dot(v,n),.03));bool shop=md>24.5&&md<25.5;
    vec3 inn=vec3(.045,.045,.05);
    if(ds<85.&&md<22.5||shop&&ds<70.||md>23.5&&ds<85.){float X=shop?1.6:.9,Z=shop?3.6:2.6+s1*1.6;vec2 lo=vec2(-X,md>25.5?-.05:shop?-.45:-.95),hi=wh+vec2(X,shop?.5:.5);
      float tx=((d.x>0.?hi.x:lo.x)-m.x)/(abs(d.x)<1e-3?(d.x<0.?-1e-3:1e-3):d.x),ty=((d.y>0.?hi.y:lo.y)-m.y)/(abs(d.y)<1e-3?(d.y<0.?-1e-3:1e-3):d.y),tz=Z/d.z,t=min(min(tx,ty),tz);vec3 h=vec3(m,0.)+d*t;
      vec3 b=mix(vec3(.62,.55,.45),vec3(.42,.5,.55),step(.6,s2));if(s3>.8)b=vec3(.6,.36,.3);
      if(t==ty)b=d.y>0.?vec3(.74):mix(vec3(.3,.2,.13),vec3(.42,.4,.37),step(.5,s3));
      else if(shop){vec2 k=vec2(t==tz?h.x:h.z,h.y+.45);float ty2=fract(s*5.3);vec3 pc=.5+.45*cos(6.28*(s2+vec3(0.,.33,.67)));pc=mix(vec3(dot(pc,vec3(.33))),pc,.45);
        if(ty2<.45){float r=fract(k.y/.46),ok=step(k.y,2.1)*step(.1,k.y);vec2 c=vec2(floor(k.x/.17),floor(k.y/.46));float hh=h21(c+floor(s*97.));vec3 g=mix(vec3(.62,.58,.5),.5+.45*cos(6.28*(h21(vec2(floor(k.x/.7),c.y)+floor(s*53.))+vec3(0.,.33,.67))),.42)*(.45+.6*hh);b=mix(b,mix(vec3(.17,.15,.13),g,step(r,.45+.4*hh)*step(.08,fract(k.x/.17))),ok);}
        else if(ty2<.7){float rk=step(.75,k.y)*step(k.y,1.75),x=k.x/.09,hh=h21(vec2(floor(x),floor(s*61.)));b=mix(b,mix(pc,vec3(.75,.72,.68),step(.55,hh))*(.4+.6*hh)*(.75+.25*sin(fract(x)*3.14)),rk*step(fract(k.x/1.6),.82));b=mix(b,vec3(.12),step(abs(k.y-1.8),.02));}
        else{b=mix(b,mix(vec3(.3,.2,.13),pc*.5,.4),step(k.y,1.05)*(t==tz?1.:0.));vec2 m2=(fract(vec2(k.x/1.05,1.))-.5);b=mix(b,vec3(.07,.085,.075)+vec3(.42,.4,.34)*step(.3,fract(k.y*9.))*step(fract(k.y*9.),.62)*step(h21(vec2(floor(k.x*2.8),floor(k.y*9.))),.8)*step(h21(floor(vec2(k.x*34.,k.y*9.))),.8),step(1.6,k.y)*step(k.y,2.35)*(t==tz?1.:0.)*step(abs(m2.x),.42));}}
      else{b*=t==tz?1.:.8;if(t==tz){vec2 k=(h.xy-vec2(.2+s1*.6,.35+s2*.3))/vec2(.5+s3*.5,.45);if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.)b=mix(vec3(.16,.12,.1),.4+.4*cos(6.28*(s1+vec3(0.,.3,.6))),step(.08,min(min(k.x,1.-k.x),min(k.y,1.-k.y))));if(h.y<-.05&&h.y>-1.&&h.x>s2*wh.x-.4&&h.x<s2*wh.x+1.)b*=vec3(.35,.3,.3);}}
      vec3 L=vec3(wh.x*.5,hi.y-.25,Z*.45)-h;float fall=1./(.55+.32*dot(L,L));
      vec3 warm=fract(s*37.7)<.2?vec3(.75,.95,1.25):vec3(1.35,.86,.45);
      inn=b*(.05+.13*exp(-h.z*.5))*(1.-uNight*.93);if(lit)inn+=b*warm*fall*(.55+.95*uNight);if(shop)inn+=b*vec3(1.05,.98,.85)*fall*(s2<.8?.75:.1);}
    else if(lit)inn+=(fract(s*37.7)<.2?vec3(.55,.8,1.2):vec3(1.3,.78,.36))*(.25+.55*uNight);
    float cv=0.;vec3 cc=vec3(0.);
    if(!shop&&md<26.6&&(md<22.5||md>23.5)){float cw=s1<.3?0.:.1+.24*s2;if(q.x<cw||q.x>1.-cw){float f=.72+.28*sin(m.x*62.+s*40.);cv=1.;cc=mix(vec3(.78,.74,.66),.45+.3*cos(6.28*(s3+vec3(0.,.33,.67))),step(.72,s2))*f;}
      if(s3>.66&&q.y>1.-s2*.95){float l=fract(m.y/.05);cv=1.;cc=vec3(.74,.73,.7)*(.68+.32*smoothstep(.0,.35,l)*mix(1.,.8,step(.8,l)));}
      inn=mix(inn,cc*((.2*(1.-uNight*.94))+(lit?.5*(.4+.6*uNight):0.)*vec3(1.25,.85,.5)),cv);}
    vec3 cr=cityRef(reflect(v,normalize(n+T*(s1-.5)*.02+vec3(0.,(s2-.5)*.02,0.))),s);cr=mix(vec3(dot(cr,vec3(.33))),cr,.62);float f=clamp(.06+.94*pow(1.-clamp(dot(-v,n),0.,1.),3.2),0.,1.)*(shop?.7:1.)*(1.-cv*.25);if(md>22.5&&md<23.5)f=max(f,.42);
    vec3 g=inn*(1.-f)+cr*f*.85+uLc*pow(max(dot(reflect(v,n),uL),0.),240.)*3.*(1.-uNight);
    dif=mix(vec3(.01),fc,fr);return g*(1.-fr);}
  // rain runs down a wall and leaves its marks, and the street splashes back up
  vec3 grime(vec3 c,vec3 n){if(abs(n.y)>.5)return c;float u=dot(vWP.xz,normalize(vec2(n.z,-n.x)+1e-5)),y=vWP.y;float s=smoothstep(.5,.72,texture2D(uNT,vec2(u*.33,y*.018+.2)).g)*(.55+.6*texture2D(uNT,vec2(u*1.4,y*.05)).r);c*=1.-.34*s;float b=(1.-smoothstep(.05,.95,y+(texture2D(uNT,vec2(u*.3,.1)).g-.5)*1.3));return mix(c,c*vec3(.56,.52,.44),b*.75);}
  // the newer wall finishes
  void surf2(float id,vec3 p,vec3 n,inout vec3 c,inout vec3 em){vec2 u=abs(n.y)>.7?p.xz:vec2(dot(p.xz,normalize(vec2(n.z,-n.x)+1e-5)),p.y);float fw=fwidth(u.x)+fwidth(u.y),d=length(p-cameraPosition),nr=clamp(1.-d/60.,0.,1.),g0=0.;if(photo(id,u,p,n,c,g0))return;
    if(id<30.5){vec2 s=vec2(.21,.075),q=u/s;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),e=min(f,1.-f)*s;float k=clamp(1.2-fw*14.,0.,1.);c*=mix(1.,.9+.16*h21(floor(q)),k);c=mix(c,c*.72+.04,(1.-smoothstep(.002,.007+fw*.4,min(e.x,e.y)))*k);c*=.9+.16*fbm(u*.6);c*=1.-.18*smoothstep(.5,.85,fbm(vec2(u.x*1.9,u.y*.14)+5.));bH=.005*smoothstep(0.,.008,min(e.x,e.y))*k;}
    else if(id<31.5){float a=fract(u.x/.23),r=p.y/max(.2,sqrt(max(1.-n.y*n.y,.02)))/.34,b=fract(r);c*=(.55+.6*sin(a*3.1416))*(.78+.3*b)*(.82+.32*h21(vec2(floor(u.x/.23),floor(r))));c*=.86+.26*fbm(p.xz*.9);bH=sin(a*3.1416)*.02*nr;}
    else if(id<32.5){float b=fract(u.y/.17);c*=(.8+.25*b)*(.9+.16*h21(vec2(floor(u.y/.17),floor(u.x/2.4))));c*=1.-.5*(1.-smoothstep(.0,.06+fw*4.,b))*nr;c*=.9+.18*fbm(vec2(u.x*2.,u.y*22.));bH=-b*.012*nr;}
    else if(id<33.5){float r=p.y/.2,k=mod(floor(r),2.)*.5,b=fract(r);vec2 t=vec2(floor(u.x/.28+k),floor(r));c*=(.8+.34*h21(t))*(.8+.26*b)*(1.-.4*(1.-smoothstep(0.,.05+fw*3.,.5-abs(fract(u.x/.28+k)-.5)))*nr);}
    else if(id<34.5){em+=c*(.3+2.6*uNight);c*=.5;}
    else{float b=fract(u.y/.11);c*=.78+.3*sin(b*3.1416);c*=.88+.2*fbm(u*vec2(3.,.5));c*=1.-.2*smoothstep(.6,.8,fbm(u*1.3+4.));}}
`;
const NEWWALL=`if(vWall.a>19.5){
  if(vWall.a<29.5){float md=floor(vWall.a+.5);vec2 q=vec2(vMapUv.x*4.,(vMapUv.y-.75)*4.),wh=md<20.5?vec2(1.05,1.8):md<21.5?vec2(1.3,1.6):md<22.5?vec2(1.8,1.45):md<23.5?vec2(1.5,3.):md<24.5?vec2(1.5,2.):md<25.5?vec2(3.1,2.5):md<26.5?vec2(1.9,2.35):md<27.5?vec2(1.1,2.3):md<28.5?vec2(1.1,1.8):vec2(2.,1.6);
    totalEmissiveRadiance+=pane(clamp(q,0.,1.),wh,md,vLit,vWall.rgb,nW,vW,vLit<uLit,diffuseColor.rgb);}
  else if(vWall.a<39.5){vec3 c=vWall.rgb;surf2(vWall.a,vWP,nW,c,totalEmissiveRadiance);c*=mix(.76,1.,smoothstep(.1,1.9,vWP.y));if(vWall.a<30.5||vWall.a>34.5)c=grime(c,nW);diffuseColor.rgb=c;}
  else{float L=floor(vLit+.5),nx=mod(L,64.),ny=mod(floor(L/64.),128.),sd=floor(L/8192.);vec2 g=vMapUv*vec2(nx,ny),c=floor(min(g,vec2(nx,ny)-.001)),f=g-c;float s=h21(c*1.37+sd*3.1)*.98+.01;
    if(vWall.a<40.5){float sp=step(f.y,.2);vec3 T=normalize(cross(vec3(0.,1.,0.),nW)),n2=normalize(nW+T*(h21(c+sd)-.5)*.035+vec3(0.,(h21(c+sd+5.)-.5)*.03,0.));float ds=length(vWP-cameraPosition),fr=.3+.7*pow(1.-clamp(dot(-vW,n2),0.,1.),2.4);vec3 rf=cityRef(reflect(vW,n2),sd);rf=mix(vec3(dot(rf,vec3(.33))),rf,.5)*mix(vec3(1.),vWall.rgb*2.6,.62)*fr;vec2 w=fwidth(g);float mu=max(1.-smoothstep(.018,.018+w.x,min(f.x,1.-f.x)),1.-smoothstep(.01,.01+w.y,min(abs(f.y-.2),min(f.y,1.-f.y))));
      vec3 dif=vec3(.01),e=vec3(0.);if(sp<.5&&ds<70.){vec3 dd=vec3(.02);e=pane(vec2(f.x,(f.y-.2)/.8),vec2(1.5,2.9),23.,s,vec3(.1),n2,vW,s<uLit*.8,dd)*.8*mix(vec3(1.),vWall.rgb*2.6,.5);}else{e=rf;if(sp<.5&&s<uLit*.8)e+=(fract(s*37.7)<.45?vec3(.75,.95,1.15):vec3(1.25,.85,.45))*(.12+.55*uNight);if(sp>.5)e*=.55;}
      dif=mix(dif,vWall.rgb*.55,mu*.9);e*=1.-mu*.8;diffuseColor.rgb=dif;totalEmissiveRadiance+=e;}
    else{float k=fract(vWall.a);vec2 a=vec2(.22,.27),b=vec2(.78,.76),h=(f-a)/(b-a);vec3 col=vWall.rgb;float gl;
      if(h.x>0.&&h.x<1.&&h.y>0.&&h.y<1.){vec3 d2=vec3(0.);vec3 e=pane(h,vec2(1.4,1.5),22.,s,vec3(.62,.62,.6),nW,vW,s<uLit,d2);float sh=1.-.55*smoothstep(.86,1.,h.y)*(1.-uNight);diffuseColor.rgb=d2;totalEmissiveRadiance+=e*sh;}
      else{if(k<.1)surf(2.,vWP,nW,col,gl);else if(k<.3)surf(1.,vWP,nW,col,gl);else surf2(30.,vWP,nW,col,totalEmissiveRadiance);if(h.x>-.06&&h.x<1.06&&h.y>-.12&&h.y<=0.)col=mix(col*1.25,vec3(.7),.3);if(h.x>0.&&h.x<1.&&h.y<-.12&&h.y>-.3)col*=.8;diffuseColor.rgb=col;}}}
}`;
const RAIL_GLSL=`{float t8=floor(vMt+.5);vec2 u=vSv;float w=fwidth(u.x)+fwidth(u.y),dz=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y*.5)*0.,4.)/4.+.1;bool cut=false;
  if(t8<1.5)cut=w>.07?dz>.3:abs(fract(u.x/.125)-.5)*.125>.011+w*.35&&abs(u.y-.1)>.018;
  else if(t8<2.5){vec2 c=(fract(u/vec2(.3,.45))-.5)*vec2(.3,.45);float r=abs(length(c)-.115);cut=w>.07?dz>.4:min(min(r,abs(c.x)),.15-abs(c.x))>.011+w*.35&&abs(u.y-.08)>.02;}
  else if(t8<3.5)cut=w>.07?dz>.25:abs(fract(u.x/.115)-.5)*.115>.009+w*.3&&abs(fract(u.y/.4)-.5)*.4>.013+w*.3;
  else if(t8>5.5&&t8<6.5){vec2 c=vec2(u.x+u.y,u.x-u.y)/.12;vec2 e=abs(fract(c)-.5);cut=w>.06?dz>.55:min(e.x,e.y)>.17;}
  if(cut)discard;
  if(t8>4.5&&t8<5.5){vec3 r=reflect(vW,nW);r.y=abs(r.y);totalEmissiveRadiance+=skyBase(normalize(r))*(.16+.6*pow(1.-abs(dot(vW,nW)),3.));diffuseColor.rgb*=.55;}
  if(t8>6.5){diffuseColor.rgb*=.8+.25*sin(u.x*26.+vWP.x*9.);}
}`;
// adds world-space surface detail to a standard material. kind: 1 city models, 2 cars, 3 painted models and people, 4 ground
function enrich(mat,kind){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,ENV);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;'+(kind===1?'attribute float lit;varying float vLit;':'')+(kind===6||kind===8?'attribute float mt;attribute vec2 sv;varying float vMt;varying vec2 vSv;':'')+(kind===1?'attribute vec4 wall;varying vec4 vWall;':'')+(kind===9?'attribute vec2 pu;attribute vec4 pl;varying vec2 vPu;varying vec4 vPl;':'')+(kind===5?'varying float vArm;\n#ifdef USE_SKINNING\nattribute vec4 fist;\n#endif\n':'')).replace('#include <skinning_vertex>',kind===5?'#ifdef USE_SKINNING\nif(abs(fist.x)+abs(fist.y)+abs(fist.z)>.004){mat4 hb=getBoneMatrix(position.x>0.?9.:13.);transformed+=fist.xyz*.12*clamp((length(hb[0].xyz)-1.)*25.,0.,1.);}\n#endif\n#include <skinning_vertex>':'#include <skinning_vertex>').replace('#include <fog_vertex>','#include <fog_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);'+(kind===1?'vLit=lit;vWall=wall;':'')+(kind===9?'vPu=pu;vPl=pl;':'')+(kind===6||kind===8?'vMt=mt;vSv=sv;':'')+(kind===5?'vArm=0.;\n#ifdef USE_SKINNING\nvec4 aq=step(7.5,skinIndex)*step(skinIndex,vec4(9.5))+step(11.5,skinIndex)*step(skinIndex,vec4(13.5));vArm=dot(skinWeight,aq);\n#endif\n':''));
  const head=GLSL_NOISE.slice(0,GLSL_NOISE.indexOf('float fbm'))+'uniform sampler2D uNT;\n#define fbm(p) texture2D(uNT,(p)*.125).r\n'+LAMP_GLSL+GLSL_SKY+PHOTO_GLSL+(kind===9?'uniform sampler2DArray uPP;varying vec2 vPu;varying vec4 vPl;':'')+`uniform vec3 uBn;varying vec3 vWP;varying vec3 vWN;uniform float uNight,uWet,uLit,uT;uniform vec4 uRoof;uniform vec3 uL,uLc;${kind===1?'varying float vLit;varying vec4 vWall;':''}${kind===6||kind===8?'varying float vMt;varying vec2 vSv;':''}${kind===5?'varying float vArm;uniform float uEye;':''}
    vec3 wetLook(inout vec3 c,vec3 n,vec3 v,vec2 p){if(uWet<.01||p.x>uRoof.x&&p.x<uRoof.y&&p.y>uRoof.z&&p.y<uRoof.w)return vec3(0.);float pd=smoothstep(.46,.6,fbm(p*.19+3.));c*=1.-.42*uWet;vec2 rp=vec2(vn(p*9.+uT*5.),vn(p*9.-uT*5.+4.))-.5;vec3 r=reflect(v,normalize(n+vec3(rp.x,0.,rp.y)*(.04+.1*(1.-pd))));r.y=abs(r.y);float f=.04+.42*pow(1.-clamp(-v.y,0.,1.),4.);vec3 sk=skyBase(r);sk*=.5/(.5+dot(sk,vec3(.33)));return sk*f*(.2+.8*pd)*uWet;}
    float near(float d){return clamp(1.-length(vWP-cameraPosition)/d,0.,1.);}
    vec3 bumpN(vec3 sp,vec3 N,float h,float fd){vec3 a=dFdx(sp),b=dFdy(sp),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1)*fd;vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}
    float bH=0.; // how far the surface stands out, in metres
    vec3 paving(vec3 c,vec2 p,float s){if(uPhK>.5){vec4 T=ph(8,p,1.8),a=texture2D(uNT,p*.9),b=texture2D(uNT,p*.071+.3);c=onto(c,T.rgb,8,1.,.35);c*=(.84+.32*fbm(p*.4))*(.46+.32*b.g);float k=near(38.);c*=1.-.2*k*smoothstep(.56,.74,fbm(p*.62+11.));vec2 q=p*2.6,f=floor(q);float gh=h21(f+3.);c*=1.-.4*near(20.)*step(.965,gh)*smoothstep(.09,.05,length(fract(q)-.3-.4*vec2(fract(gh*57.),fract(gh*91.))));float cr=texture2D(uNT,p*.31).a*smoothstep(.58,.64,texture2D(uNT,p*.047+.6).g)*k;c*=1.-.28*cr;c=mix(c,c*vec3(.62,.6,.56),.7*smoothstep(.58,.72,texture2D(uNT,p*.13+.7).g));bH=(T.a-.5)*.014+a.b*.0008-cr*.003;return c;}vec2 g=abs(fract(p/s)-.5);float w=fwidth(p.x/s)+fwidth(p.y/s);float l=smoothstep(.5-.016-w,.5-.004,max(g.x,g.y))*near(60.);float t=h21(floor(p/s));c*=.86+.24*t*near(80.);c*=.94+.12*fbm(p*1.7);float k=near(38.);c*=1.-.2*k*smoothstep(.56,.74,fbm(p*.62+11.));vec2 q=p*2.6,f=floor(q);float gh=h21(f+3.);c*=1.-.4*near(20.)*step(.955,gh)*smoothstep(.11,.07,length(fract(q)-.3-.4*vec2(fract(gh*57.),fract(gh*91.))));vec4 a=texture2D(uNT,p*.9),b=texture2D(uNT,p*.071+.3);float cr=texture2D(uNT,p*.31+.17*t).a*smoothstep(.56,.62,texture2D(uNT,p*.047+.6).g)*k;c*=1.-.5*cr;
      c*=(.84+.32*a.b)*(.74+.5*b.g);c=mix(c,c*vec3(.62,.6,.56),.75*smoothstep(.58,.72,texture2D(uNT,p*.13+.7).g)); // spills and damp
      bH=a.b*.0022+t*.002-.007*smoothstep(.47,.496,max(g.x,g.y))-cr*.004;return c*(1.-.5*l);}
    // a road people have driven on for years: tyre tracks, oil down the middle of the lane, patches, cracks, covers and a dirty gutter
    vec3 asphalt(vec3 c,vec2 p){vec4 a=texture2D(uNT,p*1.1),b=texture2D(uNT,p*.057+.3),d=texture2D(uNT,p*.23+.1);vec2 r=mod(p+341.,62.)-31.;bool X=abs(r.x)<7.05,Z=abs(r.y)<7.05;float u=X?r.x:Z?r.y:99.,v=X?p.y:p.x,n=near(60.),L=abs(u),h=a.b*.0024;
      c=mix(vec3(dot(c,vec3(.33))),c,.6);c*=(.62+.7*b.g)*(.88+.22*d.r);if(uPhK>.5){vec4 T=ph(7,p,2.1),Q=ph(7,p.yx+.31,5.7);c=onto(c,T.rgb,7,1.,.25);c=onto(c,Q.rgb,7,.8,.0);c*=.86+.26*a.b;h=(T.a-.5)*.009+a.b*.0012;}else{c*=.72+.56*a.b;c+=.035*step(.86,a.b)*near(14.);}
      if(X||Z){float e=abs(L-2.9),tr=1.-smoothstep(.12,.62,abs(e-.8));bool J=X&&Z;if(!J){c*=1.-.2*tr;h*=1.-.5*tr;float o=(1.-smoothstep(.05,.62,e))*smoothstep(.4,.66,texture2D(uNT,vec2(u*.11,v*.031)).g);c*=1.-.45*o;}
        float k=floor(v/9.),s=h21(vec2(k,floor((X?p.x:p.y)/62.+.5)+(X?0.:40.)));if(s<.42&&!J){vec2 q=abs(vec2(u-(s*24.-5.),v-(k+.5)*9.))-vec2(.7+s*2.2,1.1+fract(s*37.)*2.6);float m=max(q.x,q.y)+(a.r-.5)*.05;c*=mix(1.,.68+.3*fract(s*91.),1.-smoothstep(-.01,.02,m));float t=1.-smoothstep(.02,.055,abs(m));c*=1.-.6*t;h+=.004*(1.-smoothstep(-.02,.02,m))+.003*t;}
        vec2 q=vec2(L-1.35,mod(v+7.,31.)-15.5);float l=length(q);if(!J&&u>0.&&l<.42){float ri=smoothstep(.33,.35,l),w=smoothstep(.2,.4,abs(fract(q.x*11.)-.5))*smoothstep(.2,.4,abs(fract(q.y*11.)-.5));c=mix(vec3(.05,.048,.045)*(.6+1.1*w),vec3(.03),smoothstep(.0,.02,.02-abs(l-.34)))*(.8+.5*d.r);c=mix(c,vec3(.045),ri);h=w*.004*(1.-ri);}
        float gt=smoothstep(5.7,6.95,L)*(.45+.9*b.r);c=mix(c,vec3(.052,.046,.038)*(.7+.7*a.b),clamp(gt*.7,0.,.8));}
      float cr=texture2D(uNT,p*.27).a*smoothstep(.53,.6,texture2D(uNT,p*.031+.5).g)*n;c*=1.-(uPhK>.5?.34:.62)*cr;h-=cr*.005;c*=1.-.2*smoothstep(.6,.76,texture2D(uNT,p*.16+.45).g);bH=h;return c;}
    vec3 grass(vec3 c,vec2 p){float a=fbm(p*.35),b=fbm(p*3.2),d=texture2D(uNT,p*1.3).b;bH=d*.012+b*.03;c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.8)*vec3(.74,.70,.78);c*=.68+.5*a+.28*b;if(uPhK>.5){vec4 T=ph(9,p,2.),Q=ph(9,p.yx+.4,6.3);c=onto(c,T.rgb,9,.95,.32);c=onto(c,Q.rgb,9,.5,.1);bH=(T.a-.5)*.03;}c=mix(c,c*vec3(1.25,1.1,.6),smoothstep(.5,.75,fbm(p*.16+4.))*.45);return c*(.88+.24*d*near(30.))*(.88+.24*vn(p*vec2(70.,24.)));}
    vec3 sand(vec3 c,vec2 p){if(uPhK>.5){vec4 T=ph(10,p,7.);c=onto(c,T.rgb,10,.8,.05);bH=(T.a-.5)*.03;}float r=sin(p.x*3.+fbm(p*.8)*9.)*.5+.5;return c*(.9+.13*fbm(p*.6)+.06*r*near(50.)+.06*h21(floor(p*30.))*near(25.));}`+(kind===1||kind===6?PHOTO_SURF+SURF_GLSL:'')+(kind===1?PANE_GLSL:'');
  let body='vec3 nW=normalize(vWN);vec3 vW=normalize(vWP-cameraPosition);';if(kind===8)body+=RAIL_GLSL;if(kind===1)body+='{float l=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,.52)*.86;}';
  if(kind===1)body+=NEWWALL;
  // the paint on the road wears through to the tar
  if(kind===3)body+=`
    #ifndef USE_SKINNING
      if(nW.y>.9&&vWP.y>.012&&vWP.y<.0245){vec2 p=vWP.xz,r=abs(mod(p+341.,62.)-31.);if(min(r.x,r.y)<7.){vec4 a=texture2D(uNT,p*1.1);float w=fbm(p*2.1)*.55+a.b*.45-.16*texture2D(uNT,p*.27).a;if(w<.375+.05*smoothstep(.4,.6,texture2D(uNT,p*.05).g))discard;diffuseColor.rgb*=.5+.5*smoothstep(.37,.62,w);}}
    #endif
`;
  if(kind===1||kind===2)body+=`
    vec2 cell=floor(vMapUv*vec2(8.,4.));bool glass=${kind===1?'vWall.a<19.5&&':''}cell.y>2.5&&cell.x<1.5;
    if(glass){vec3 r=reflect(vW,nW);r.y=abs(r.y)*.9+.04;float f=.2+.75*pow(1.-clamp(dot(-vW,nW),0.,1.),2.2);vec3 sk=skyBase(normalize(r));totalEmissiveRadiance+=sk*f*${kind===2?'.62':'.8'};diffuseColor.rgb*=1.-f*.8;${kind===1?'if(vLit>.001&&vLit<uLit){float wq=fract(vLit*37.7);totalEmissiveRadiance+=(wq<.16?vec3(.55,.8,1.25):vec3(1.45,.84,.36))*(.45+.55*wq)*(.6+.75*uNight);diffuseColor.rgb*=.4;}':''}}`;
  if(kind===1)body+=`else if(vWall.a>.5&&vWall.a<19.5){vec3 c=vWall.rgb;float gl;surf(vWall.a,vWP,nW,c,gl);c*=mix(.74,1.,smoothstep(.1,1.9,vWP.y+fbm(vec2(vWP.x+vWP.z,1.)*1.3)*.7));c=grime(c,nW);diffuseColor.rgb=c;}else if(vWall.a>19.5){}else if(nW.y>.9&&vWP.y<.4){diffuseColor.rgb=paving(diffuseColor.rgb*1.25,vWP.xz,1.25);totalEmissiveRadiance+=wetLook(diffuseColor.rgb,nW,vW,vWP.xz);}else if(abs(nW.y)<.3){float a=fbm(vec2(vWP.x+vWP.z,vWP.y)*.9);diffuseColor.rgb*=.9+.2*a;diffuseColor.rgb*=mix(.72,1.,smoothstep(.1,2.2,vWP.y));float br=near(40.);vec2 q=vec2((vWP.x*abs(nW.z)+vWP.z*abs(nW.x))/.5,vWP.y/.2);q.x+=.5*mod(floor(q.y),2.);vec2 e=abs(fract(q)-.5);diffuseColor.rgb*=1.-.13*br*smoothstep(.40,.48,max(e.x*.96,e.y*.94));}`;
  if(kind===2)body+=`else{float f=.05+.45*pow(1.-clamp(dot(-vW,nW),0.,1.),3.);vec3 r=reflect(vW,nW);float lum=dot(diffuseColor.rgb,vec3(.33));r.y=abs(r.y);vec3 rn=normalize(r);totalEmissiveRadiance+=skyBase(rn)*f*(.12+smoothstep(.02,.15,lum)*.75)+uLc*(pow(max(dot(rn,uL),0.),70.)*.5)*(1.-.8*uNight);}`;
  if(kind===9)body+=`vec4 T=vPl.a>200.?vec4(.03,.03,.033,.5):texture(uPP,vec3(vPu.x,1.-vPu.y,floor(vPl.a+.5)));diffuseColor.rgb=T.rgb*pow(vPl.rgb/255.,vec3(2.2))*(1.-.35*uWet);vec3 rr=reflect(vW,nW);rr.y=abs(rr.y);float sm=1.-T.a*(1.-.5*uWet);totalEmissiveRadiance+=skyBase(normalize(rr))*sm*sm*(.05+.5*pow(1.-clamp(dot(-vW,nW),0.,1.),4.));`;
  if(kind===3)body+=`
    #ifdef USE_SKINNING
      float rim=pow(1.-clamp(dot(-vW,nW),0.,1.),3.);totalEmissiveRadiance+=(diffuseColor.rgb*.6+.05)*rim*mix(vec3(1.,.72,.52),vec3(.3,.38,.7),uNight)*(.35+.65*clamp(dot(nW,uL)+.4,0.,1.));
    #else
      diffuseColor.rgb*=.9+.2*fbm(vWP.xz*1.3+vWP.y);
    #endif
`;
  // skin and cloth: a soft edge light instead of the cartoon rim, and a little sky colour from above
  if(kind===5)body+=`if(uEye>0.&&vArm<.5&&distance(vWP.xz,cameraPosition.xz)<.6&&(distance(vWP,cameraPosition)<uEye||abs(vWP.y-cameraPosition.y)<.235))discard;`+`float e5=pow(1.-clamp(dot(-vW,nW),0.,1.),4.);totalEmissiveRadiance+=(diffuseColor.rgb*.35+.015)*e5*mix(vec3(1.,.86,.74),vec3(.26,.34,.6),uNight)*(.3+.7*clamp(dot(nW,uL)+.35,0.,1.));diffuseColor.rgb*=.93+.09*nW.y;diffuseColor.rgb*=1.-.22*uWet;`;
  if(kind===4)body+=`
    if(nW.y>.5){vec3 c=diffuseColor.rgb;float gk=(c.g-max(c.r,c.b))*2.4;vec2 p=vWP.xz;float o=max(abs(p.x),abs(p.y));
      if(gk>.04)c=grass(c,p);else if(vWP.y<-.03&&o>${(HALF+13).toFixed(1)})c=sand(c,p);else if(vWP.y<.02&&vWP.y>-.03)c=asphalt(c,p);else if(vWP.y<-.03)c=paving(c,p,2.);else if(c.r-c.b<.02)c=asphalt(c*1.1,p);else c=paving(c,p,1.5);vec3 wl=wetLook(c,nW,vW,p);if(gk>.04||(vWP.y<-.03&&o>${(HALF+13).toFixed(1)}))wl*=.12;totalEmissiveRadiance+=wl;diffuseColor.rgb=c;}`;
  if(kind===6)body+=`float gl=0.;vec3 c0=diffuseColor.rgb;if(vMt>11.5&&vMt<12.5){vec2 q=vSv;float s=h21(floor(vWP.xz*9.)+floor(vWP.y*3.)),b=step(.24,q.y)*step(q.y,.7),t=step(.45,fract(q.y*11.))*step(h21(floor(vec2(q.x*17.,q.y*11.))+floor(c0.rg*50.)),.55)*step(.14,q.x)*step(q.x,.86);diffuseColor.rgb=mix(c0*(.85+.3*q.y),mix(vec3(.72,.7,.65),c0*1.6+.1,step(.5,s)),b);diffuseColor.rgb=mix(diffuseColor.rgb,c0*.3,b*t*.8*clamp(1.-length(vWP-cameraPosition)/14.,0.,1.));diffuseColor.rgb*=mix(1.,.6,step(.93,q.y));}surf(vMt<12.5?vMt:vMt<13.5?8.:vMt<14.5?2.:vMt<17.5?9.:0.,vWP,nW,diffuseColor.rgb,gl);
    // towers: rows of windows, some of them lit once it's dark
    if(vMt>12.5&&vMt<15.5&&abs(nW.y)<.6){vec2 tn=normalize(vec2(-nW.z,nW.x)+1e-5),q=vec2(dot(vWP.xz,tn),vWP.y)/vSv,c=floor(q),f=fract(q),w2=fwidth(q);float fw=max(w2.x,w2.y),w,av,sp=0.;
      if(vMt<13.5){w=smoothstep(.27-w2.x,.27+w2.x,f.x)*(1.-smoothstep(.73-w2.x,.73+w2.x,f.x))*smoothstep(.2-w2.y,.2+w2.y,f.y)*(1.-smoothstep(.76-w2.y,.76+w2.y,f.y));av=.26;}
      else if(vMt<14.5){float col=smoothstep(.24-w2.x,.24+w2.x,f.x)*(1.-smoothstep(.76-w2.x,.76+w2.x,f.x));w=col*smoothstep(.3-w2.y,.3+w2.y,f.y);sp=col*(1.-w);av=.36;}
      else{w=smoothstep(.03-w2.x,.03+w2.x,f.x)*(1.-smoothstep(.97-w2.x,.97+w2.x,f.x))*smoothstep(.1-w2.y,.1+w2.y,f.y);av=.84;}
      float far=clamp(fw*1.5-.35,0.,1.);w=mix(w,av,far);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45,sp*(1.-far));
      vec3 rg=reflect(vW,nW);rg.y=abs(rg.y)*.9+.04;float fg=vMt>14.5?.34+.6*pow(1.-clamp(dot(-vW,nW),0.,1.),3.):.16+.6*pow(1.-clamp(dot(-vW,nW),0.,1.),3.);vec3 gc=vMt>14.5?c0*.1:vec3(.03,.036,.042),sk=skyBase(normalize(rg));if(vMt<14.5)sk=mix(vec3(dot(sk,vec3(.33))),sk,.45)*.62;
      diffuseColor.rgb=mix(diffuseColor.rgb,gc,w);totalEmissiveRadiance+=sk*fg*w*(vMt>14.5?mix(vec3(1.),c0*1.5+.25,.55):vec3(1.));gl*=1.-w;
      float hh=h21(c+floor(nW.xz*3.+.5)*17.+3.),on=mix(step(hh,uLit*.85),uLit*.8,far);totalEmissiveRadiance+=(h21(c+9.)<.2?vec3(.6,.8,1.15):vec3(1.4,.86,.42))*w*on*(.25+.55*h21(c+4.))*(.35+.8*uNight);}
    if(vMt>17.5&&vMt<18.5){diffuseColor.rgb*=.82+.3*fbm(vWP.xz*.23)+.14*fbm(vWP.xz*1.6+7.);diffuseColor.rgb*=.9+.2*mix(.5,h21(floor(vWP.xz*26.)),clamp(1.-length(vWP-cameraPosition)/45.,0.,1.));gl=.12;}
    if(vMt>15.5&&vMt<16.5)totalEmissiveRadiance+=c0*(.12+1.5*uNight);
    if(vMt>16.5&&vMt<17.5){vec2 q=vSv;float t=floor(uT*.35+c0.r*9.+c0.g*5.),h=h21(vec2(t,c0.b*7.+1.));vec3 a=.5+.5*cos(6.28*(h+vec3(0.,.33,.67))),b=.5+.5*cos(6.28*(h+.42+vec3(0.,.33,.67)));vec2 p=q-.5;float k=h<.33?smoothstep(.3,.29,length(p*vec2(1.,1.2)-vec2(.12*sin(uT),.05))):h<.66?step(.5,fract((q.x+q.y)*4.-uT*.4)):smoothstep(.02,.0,abs(q.y-.3-.2*sin(q.x*9.+uT*2.))-.09);vec3 s=mix(a,b,k);s=mix(s,vec3(1.),step(.8,q.y)*step(.1,q.x)*step(q.x,.1+.7*fract(uT*.23+h))*step(.3,fract(q.y*9.)));
      float px=clamp(1.-fwidth(q.x)*90.,0.,1.);s*=mix(1.,.72+.56*step(.3,fract(q.x*90.))*step(.3,fract(q.y*90.)),px);s*=smoothstep(0.,.02,fract(uT*.35+c0.r*9.+c0.g*5.));diffuseColor.rgb=vec3(.02);totalEmissiveRadiance+=s*(.62+.75*uNight);}
    if(vMt>9.5&&vMt<10.5){totalEmissiveRadiance+=c0*2.1;}vec3 rr=reflect(vW,nW);rr.y=abs(rr.y);float fr=pow(1.-clamp(dot(-vW,nW),0.,1.),4.);vec3 sk=skyBase(rr);totalEmissiveRadiance+=mix(sk,vec3(dot(sk,vec3(.33))),.6)*gl*(.03+.5*fr);if(vMt>8.5&&vMt<9.5)diffuseColor.rgb*=.6;`;
  if(kind===7)body+=`vec3 rr=reflect(vW,nW);rr.y=abs(rr.y);float fr=.06+.94*pow(1.-abs(dot(vW,nW)),4.);totalEmissiveRadiance+=skyBase(rr)*fr*.8;diffuseColor.a=clamp(.14+fr*.75,0.,.9);`;
  // sun bounced back up off the street, and every lamp in town
  if(kind!==7)body+=`totalEmissiveRadiance+=diffuseColor.rgb*(lampL(vWP,nW)*(vWP.x>uRoof.x&&vWP.x<uRoof.y&&vWP.z>uRoof.z&&vWP.z<uRoof.w?0.:1.)${kind===6?'':'+uBn*(.5-.5*nW.y)*exp(-max(vWP.y,0.)*.13)'});`;
  if(kind===1||kind===4||kind===6)body+=`if(bH!=0.){float bf=near(34.);if(bf>0.)normal=bumpN(-vViewPosition,normal,bH*bf,gl_FrontFacing?1.:-1.);}`;
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+head).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{'+body+'}')};
  mat.customProgramCacheKey=()=>'gfx'+kind;return mat}

function makeSea(){const m=new T3.Mesh(new T3.PlaneGeometry(2600,2600),new T3.ShaderMaterial({uniforms:ENV,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:GLSL_NOISE+GLSL_SKY+`varying vec3 w;uniform float uT,uNight;uniform vec3 uFog,uL,uLc;float H(vec2 p){return fbm(p*.16+uT*.05)*1.5+fbm(p*.55-uT*.11)*.55+vn(p*1.7+uT*.3)*.13;}
  void main(){vec2 p=w.xz;float dist=length(w-cameraPosition),fade=1./(1.+dist*.012);float e=.35+dist*.004;float h=H(p);vec3 n=normalize(vec3((h-H(p+vec2(e,0.)))*fade*1.1/e*.6,1.,(h-H(p+vec2(0.,e)))*fade*1.1/e*.6));vec3 v=normalize(w-cameraPosition),r=reflect(v,n);r.y=abs(r.y)+.02;float f=.04+.96*pow(1.-max(dot(-v,n),0.),5.);
    float o=max(max(abs(p.x)-${(SHORE+5).toFixed(1)},p.y-${(SHORE+5).toFixed(1)}),-p.y-${(SHN+5).toFixed(1)});${RJ<0?'':`o=max(o,min(${((RZ1-RZ0)/2-6).toFixed(1)}-abs(p.y-${((RZ0+RZ1)/2).toFixed(1)}),14.));`}vec3 deep=mix(${LANDID==='home'?'vec3(.07,.55,.56),vec3(.02,.2,.32)':LANDID==='uk'?'vec3(.16,.2,.16),vec3(.05,.1,.12)':'vec3(.07,.25,.26),vec3(.02,.13,.2)'},smoothstep(0.,60.,o))*mix(1.,.14,uNight);vec3 c=mix(deep,skyBase(normalize(r)),clamp(f,0.,.85));c+=uLc*pow(max(dot(normalize(r),uL),0.),180.)*1.1;
    float wv=sin(o*.75-uT*1.1+fbm(p*.12)*7.);c=mix(c,vec3(.95,.97,.94),smoothstep(.72,.98,wv)*smoothstep(13.,1.,o)*smoothstep(.35,.6,fbm(p*.9+uT*.1))*.85*mix(1.,.35,uNight));
    c=mix(c,uFog,smoothstep(120.,520.,dist)*.85);float al=smoothstep(-2.,9.,o)*.55+.42;gl_FragColor=vec4(c,clamp(al,0.,1.));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,transparent:true}));m.renderOrder=-1;m.rotation.x=-Math.PI/2;m.position.y=-.75;return m}

// ---------------------------------------------------------------- small glowing things
const hot=(r,g,b)=>{const m=new T3.MeshBasicMaterial();m.color.setRGB(r,g,b);return m},headMat=hot(2.4,2.1,1.55),tailMat=hot(.75,.04,.03),brakeMat=hot(3.4,.18,.1),bulbMat=hot(3,2,1.05);
function radial(stops,size=128){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),g=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);for(const[o,s]of stops)g.addColorStop(o,s);x.fillStyle=g;x.fillRect(0,0,size,size);return new T3.CanvasTexture(c)}
const glowTex=radial([[0,'rgba(255,255,255,1)'],[.3,'rgba(255,255,255,.35)'],[1,'rgba(255,255,255,0)']]);
const poolMat=new T3.MeshBasicMaterial({map:glowTex,color:0xffb868,transparent:true,opacity:.3,blending:T3.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),beamMat=poolMat.clone();beamMat.opacity=.2;beamMat.color.set(0xffe2b0);
const flatQuad=(()=>{const g=new T3.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);return g})(),lampBox=new T3.BoxGeometry(.3,.13,.05);
const flashMat=new T3.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);const g=x.createRadialGradient(0,0,0,0,0,62);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(.25,'rgba(255,220,120,.95)');g.addColorStop(1,'rgba(255,120,20,0)');x.fillStyle=g;x.beginPath();for(let i=0;i<14;i++){const r=i%2?15:42+((i*37)%20),a=i/14*Math.PI*2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();return new T3.CanvasTexture(c)})(),transparent:true,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide,fog:false});flashMat.color.setRGB(2,1.5,.95);

// ---------------------------------------------------------------- final image: contact shadows, glow, tone, edges
class Post{
  constructor(r){this.r=r;this.cam=new T3.OrthographicCamera(-1,1,1,-1,0,1);this.quad=new T3.Mesh(new T3.PlaneGeometry(2,2));this.sc=new T3.Scene();this.sc.add(this.quad);this.quad.frustumCulled=false;
    const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(fs,u,extra)=>new T3.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,...extra});
    const rt=()=>new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType,depthBuffer:false});
    this.main=new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType,samples:4});this.main.depthTexture=new T3.DepthTexture(4,4,T3.UnsignedIntType);
    this.ao=rt();this.ao2=rt();this.b=[rt(),rt(),rt(),rt()];
    this.mAO=mk(`varying vec2 v;uniform highp sampler2D tD;uniform mat4 iP,P;uniform vec2 px;
      vec3 at(vec2 u){u=(floor(u/px)+.5)*px;float d=texture2D(tD,u).x;vec4 q=iP*vec4(vec3(u,d)*2.-1.,1.);return q.xyz/q.w;}
      void main(){float d0=texture2D(tD,v).x;if(d0>.99995){gl_FragColor=vec4(1.);return;}vec3 p=at(v);vec2 e=px*2.;vec3 l=p-at(v-vec2(e.x,0.)),rr=at(v+vec2(e.x,0.))-p,b=p-at(v-vec2(0.,e.y)),t=at(v+vec2(0.,e.y))-p;vec3 dx=abs(l.z)<abs(rr.z)?l:rr,dy=abs(b.z)<abs(t.z)?b:t;vec3 n=normalize(cross(dx,dy));
        float R0=.7,s=0.,w=.001;float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;float sr=min(R0*P[1][1]*.5/max(.3,-p.z),.16);
        for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,a=ph+float(i)*2.39996;vec2 u=v+vec2(cos(a)*P[0][0]/P[1][1],sin(a))*sr*k;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;w+=1.;vec3 q=at(u)-p;float l2=dot(q,q),l=sqrt(l2);float c=max(0.,dot(q,n)/(l+1e-4)-.12);s+=c*smoothstep(R0*1.6,R0*.35,l);}
        float o=1.-clamp(s/w*1.75,0.,.85);gl_FragColor=vec4(mix(o,1.,smoothstep(45.,110.,-p.z)),-p.z,0.,1.);}`,{tD:{value:this.main.depthTexture},iP:{value:new T3.Matrix4()},P:{value:new T3.Matrix4()},px:{value:new T3.Vector2()}});
    this.mAB=mk(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,v).xy;float s=c.x,w=1.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){if(i==0&&j==0)continue;vec2 q=texture2D(t,v+vec2(i,j)*px).xy;float k=max(0.,1.-abs(q.y-c.y)/(.12+c.y*.02));s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`,{t:{value:null},px:{value:new T3.Vector2()}});
    this.mBr=mk(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*px;vec3 c=texture2D(t,v+o).rgb;c=c.r+c.g+c.b<1e5?min(c,vec3(8.)):vec3(0.);float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(1.05,1.9,l);}gl_FragColor=vec4(s*.25,1.);}`,{t:{value:null},px:{value:new T3.Vector2()}});
    this.mBl=mk(`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 s=texture2D(t,v).rgb*.196;s+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.297;s+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0945;s+=(texture2D(t,v+d*5.2).rgb+texture2D(t,v-d*5.2).rgb)*.0105;gl_FragColor=vec4(s,1.);}`,{t:{value:null},d:{value:new T3.Vector2()}});
    this.mOut=mk(`varying vec2 v;uniform sampler2D t,tA,b1,b2,tS,tG;uniform highp sampler2D tD;uniform mat4 iP,W;uniform vec3 gc,uFog,uL,uLc,cp;uniform float useAO,useSS,slow,dead,spd,hz,uT,uNight;void main(){vec3 c=texture2D(t,v).rgb;if(spd>.01){vec2 d=(v-vec2(.5,.52));float k=smoothstep(.16,.62,length(d))*spd*.085;for(int i=1;i<=6;i++)c+=texture2D(t,v-d*k*float(i)/6.).rgb;c/=7.;}float a=mix(1.,texture2D(tA,v).x,useAO);c*=mix(vec3(a),vec3(1.),vec3(.12,.05,0.)*(1.-a));if(useSS>.5)c+=texture2D(tS,v).rgb;
        // the air between you and the far end of the street, brighter towards the sun
        float dz=texture2D(tD,v).x;if(dz<.99999&&hz>0.){vec4 q=iP*vec4(vec3(v,dz)*2.-1.,1.);vec3 p=mat3(W)*(q.xyz/q.w);float ds=length(p),up=max(0.,(cp.y+p.y*.5));float f=(1.-exp(-max(0.,ds-6.)*hz))*exp(-up*.012);vec3 hc=uFog*.92+uLc*(1.-uNight)*.16*pow(max(dot(p/ds,uL),0.),6.);c=mix(c,hc,min(f,.8));}
        c+=gc*texture2D(tG,v).r;c+=texture2D(b1,v).rgb*.55+texture2D(b2,v).rgb*.75;
        float l=dot(c,vec3(.25,.6,.15));c=mix(vec3(l),c,1.12-.42*slow-.85*dead);{float g=l/(l+.35);c*=mix(vec3(.9,.97,1.09),vec3(1.05,1.,.94),smoothstep(.1,.75,g))*(.86+.24*smoothstep(.05,.6,g));}c=mix(c,c*vec3(.86,.95,1.14),slow*.6);vec2 q=v-.5;c*=1.-dot(q,q)*(.5+.75*slow+.6*dead);gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(uT*24.)*vec2(5.3,3.1),vec2(.06711056,.00583715))))-.5)*(.016+.012*uNight);
      }`,{tD:{value:this.main.depthTexture},iP:{value:new T3.Matrix4()},W:{value:new T3.Matrix4()},cp:{value:new T3.Vector3()},hz:{value:0},uFog:ENV.uFog,uL:ENV.uL,uLc:ENV.uLc,uT:gfxTime,uNight:ENV.uNight,t:{value:this.main.texture},tA:{value:this.ao2.texture},b1:{value:this.b[1].texture},b2:{value:this.b[3].texture},tS:{value:this.ss2?this.ss2.texture:null},tG:{value:null},gc:{value:new T3.Vector3()},useSS:{value:0},useAO:{value:1},slow:{value:0},dead:{value:0},spd:{value:0}});
    // wet streets hold the shop signs and the headlights: march each ray through what's already on screen
    this.ss=rt();this.ss2=rt();this.gr=rt();
    this.mSS=mk(GLSL_NOISE+`varying vec2 v;uniform highp sampler2D tD;uniform sampler2D tC;uniform mat4 iP,P,W;uniform vec2 px;uniform vec4 uRoof;uniform float uT,uWet;
      vec3 at(vec2 u){float d=texture2D(tD,u).x;vec4 q=iP*vec4(vec3(u,d)*2.-1.,1.);return q.xyz/q.w;}
      void main(){gl_FragColor=vec4(0.,0.,0.,1.);float d0=texture2D(tD,v).x;if(d0>.9999)return;vec3 p=at(v);if(-p.z>90.)return;vec3 w=(W*vec4(p,1.)).xyz;if(w.y>.45||w.y<-.4||w.x>uRoof.x&&w.x<uRoof.y&&w.z>uRoof.z&&w.z<uRoof.w)return;vec2 e=px*2.;vec3 a=at(v+vec2(e.x,0.)),b=at(v+vec2(0.,e.y)),a2=at(v-vec2(e.x,0.)),b2=at(v-vec2(0.,e.y));vec3 dx=abs(a.z-p.z)<abs(p.z-a2.z)?a-p:p-a2,dy=abs(b.z-p.z)<abs(p.z-b2.z)?b-p:p-b2;vec3 n=normalize(cross(dx,dy)),nw=mat3(W)*n;if(nw.y<.94)return;
        float pd=smoothstep(.44,.6,fbm(w.xz*.19+3.)),rk=.012+.05*(1.-pd);vec2 rp=(vec2(vn(w.xz*9.+uT*5.),vn(w.xz*9.-uT*5.+4.))-.5)*rk*2.2;vec3 nn=normalize(vec3(rp.x,1.,rp.y));vec3 vw=normalize(mat3(W)*p),rw=reflect(vw,nn);rw.y=abs(rw.y)+.004;vec3 r=normalize(transpose(mat3(W))*rw);
        float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),t=.12+.2*j,st=.24;vec3 c=vec3(0.);float hit=0.;for(int i=0;i<26;i++){vec3 q=p+r*t;vec4 s=P*vec4(q,1.);if(s.w<.05)break;vec2 u=s.xy/s.w*.5+.5;if(u.x<0.||u.x>1.||u.y>1.||u.y<0.)break;vec3 k=at(u);float df=k.z-q.z;if(df>.02&&df<.35+st*1.6){vec2 m=abs(u-.5)*2.;hit=(1.-smoothstep(.75,1.,max(m.x,m.y)))*(1.-smoothstep(24.,44.,t));c=min(texture2D(tC,u).rgb,vec3(5.));break;}t+=st;st*=1.17;}
        float f=.07+.95*pow(1.-clamp(-vw.y,0.,1.),2.6);gl_FragColor=vec4(c*hit*f*(.34+.66*pd)*uWet,1.);}`,{tD:{value:this.main.depthTexture},tC:{value:this.main.texture},iP:{value:new T3.Matrix4()},P:{value:new T3.Matrix4()},W:{value:new T3.Matrix4()},px:{value:new T3.Vector2()},uT:gfxTime,uWet:ENV.uWet,uRoof:ENV.uRoof});
    this.mSB=mk(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);float w=0.;for(int j=-3;j<=3;j++)for(int i=-1;i<=1;i++){float k=exp(-float(j*j)*.16-float(i*i)*.7);s+=texture2D(t,v+vec2(i,j)*px).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{t:{value:this.ss.texture},px:{value:new T3.Vector2()}});
    // low sun between the buildings
    this.mGR=mk(`varying vec2 v;uniform highp sampler2D tD;uniform vec2 s;uniform float k,asp;void main(){vec2 d=(s-v)*.92/28.;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),a=0.,w=1.,n=0.;vec2 u=v+d*j;for(int i=0;i<28;i++){vec2 q=(u-s)*vec2(asp,1.);a+=step(.99997,texture2D(tD,clamp(u,vec2(.001),vec2(.999))).x)*w*exp(-dot(q,q)*5.);n+=w;w*=.966;u+=d;}gl_FragColor=vec4(vec3(a/n*k),1.);}`,{tD:{value:this.main.depthTexture},s:{value:new T3.Vector2()},k:{value:0},asp:{value:1}});
    this.sv=new T3.Vector3();this.useAO=true}
  size(w,h){this.w=w;this.h=h;this.main.setSize(w,h);const a=Math.ceil(w/2),b=Math.ceil(h/2);this.ao.setSize(a,b);this.ao2.setSize(a,b);this.ss.setSize(a,b);this.ss2.setSize(a,b);this.gr.setSize(Math.ceil(w/4),Math.ceil(h/4));this.b.forEach((t,i)=>t.setSize(Math.max(2,w>>(i<2?2:4)),Math.max(2,h>>(i<2?2:4))))}
  pass(m,to){this.quad.material=m;this.r.setRenderTarget(to);this.r.render(this.sc,this.cam)}
  render(scene,cam){const r=this.r,sh=r.shadowMap.autoUpdate;r.setRenderTarget(this.main);r.render(scene,cam);r.shadowMap.autoUpdate=false;
    if(this.useAO){const u=this.mAO.uniforms;u.iP.value.copy(cam.projectionMatrixInverse);u.P.value.copy(cam.projectionMatrix);u.px.value.set(1/this.w,1/this.h);this.pass(this.mAO,this.ao);this.mAB.uniforms.t.value=this.ao.texture;this.mAB.uniforms.px.value.set(2/this.w,2/this.h);this.pass(this.mAB,this.ao2)}
    const O=this.mOut.uniforms,ssr=this.useAO&&ENV.uWet.value>.06;O.useSS.value=ssr?1:0;if(ssr){const u=this.mSS.uniforms;u.iP.value.copy(cam.projectionMatrixInverse);u.P.value.copy(cam.projectionMatrix);u.W.value.copy(cam.matrixWorld);u.px.value.set(1/this.w,1/this.h);this.pass(this.mSS,this.ss);this.mSB.uniforms.px.value.set(2/this.w,2/this.h);this.pass(this.mSB,this.ss2);O.tS.value=this.ss2.texture}
    {const s=this.sv.copy(ENV.uSun.value).multiplyScalar(400).add(cam.position).project(cam),F=cam.matrixWorld.elements,L=ENV.uSun.value,f=-(F[8]*L.x+F[9]*L.y+F[10]*L.z),k=f>.12&&L.y>-.03?Math.min(1,(f-.12)*1.6)*(1-ENV.uCov.value)*(1-Math.min(1,ENV.uNight.value*2.2))*(.42+.75*Math.max(0,1-L.y*1.7)):0;O.gc.value.set(0,0,0);if(k>.02){const u=this.mGR.uniforms;u.s.value.set(s.x*.5+.5,s.y*.5+.5);u.k.value=k;u.asp.value=this.w/this.h;this.pass(this.mGR,this.gr);O.gc.value.copy(ENV.uLc.value).multiplyScalar(.2)}O.tG.value=this.gr.texture}
    const B=this.b;this.mBr.uniforms.t.value=this.main.texture;this.mBr.uniforms.px.value.set(1.5/this.w,1.5/this.h);this.pass(this.mBr,B[0]);
    const blur=(a,b)=>{this.mBl.uniforms.t.value=a.texture;this.mBl.uniforms.d.value.set(1/a.width,0);this.pass(this.mBl,b);this.mBl.uniforms.t.value=b.texture;this.mBl.uniforms.d.value.set(0,1/a.height);this.pass(this.mBl,a)};
    blur(B[0],B[1]);this.mBl.uniforms.t.value=B[0].texture;this.mBl.uniforms.d.value.set(1/B[0].width,0);this.pass(this.mBl,B[2]);blur(B[2],B[3]);blur(B[2],B[3]);this.mOut.uniforms.b1.value=B[0].texture;this.mOut.uniforms.b2.value=B[2].texture;
    O.iP.value.copy(cam.projectionMatrixInverse);O.W.value.copy(cam.matrixWorld);O.cp.value.copy(cam.position);O.hz.value=typeof Cellar!=='undefined'&&Cellar.in?0:.0013+.005*ENV.uCov.value;this.mOut.uniforms.useAO.value=this.useAO?1:0;this.pass(this.mOut,null);r.shadowMap.autoUpdate=sh}
}

// one broken pixel must never spread into a glow: anything that isn't a real colour is painted dark
T3.ShaderChunk.opaque_fragment+='\nif(isnan(gl_FragColor.r+gl_FragColor.g+gl_FragColor.b)||gl_FragColor.r+gl_FragColor.g+gl_FragColor.b>3000.)gl_FragColor=vec4(vec3(.02),1.);';
enrich(cityMat,1);enrich(vcMat,3);const railMat=enrich(new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide}),8);
const carMat=enrich(new T3.MeshPhongMaterial({map:cityTex,specular:0x5c534a,shininess:60}),2),wetMats=[],glossy=m=>{wetMats.push(m);return m},groundMat=glossy(enrich(new T3.MeshPhongMaterial({vertexColors:true,specular:0,shininess:48}),4)),flatGround=color=>glossy(enrich(new T3.MeshPhongMaterial({color,specular:0,shininess:48}),4));

// ---------------------------------------------------------------- time of day
// hour, horizon, middle, top, glow, cloud light, cloud shade, light colour, power, ambient top, ambient bottom, power, night
const SKYT=[[0,'#1d2348','#11152f','#070a1c','#000000','#2b3259','#151932','#93abff',.95,'#7485c8','#46425f',1.6,1],[4.7,'#2c2850','#171a3c','#0a0e24','#0a0408','#38345e','#1c1c3a','#93abff',.8,'#7485c8','#46425f',1.6,1],[5.9,'#f0a088','#a06a95','#37456f','#402010','#e8a090','#6a5878','#ffb080',.9,'#a9a6d0','#8a6a68',1.4,.55],[7.4,'#ffdcb4','#a9cbe8','#5b8fcd','#3a2410','#fff0dc','#a8a4b8','#ffd9a8',3,'#cfe0ff','#b89a80',1.95,.03],[12,'#d3eaf6','#93c6ee','#4289d6','#1c1810','#ffffff','#bccada','#fff3dc',3.7,'#dbe9ff','#bcac94',2.1,0],[16,'#f4e0c0','#a6c8e4','#4b8ad0','#2a1e10','#fff4e4','#b4b4c8','#ffe6b8',3.6,'#d2e2ff','#c4a888',2.1,0],[18,'#ffb87a','#f78578','#5487d1','#422811','#ffc49a','#8f6b99','#ffcf98',3.5,'#c4d6ff','#d0a07c',2.05,.06],[19.1,'#ee7a5c','#9a5080','#34427e','#46200c','#e88a78','#574a7c','#ff9c6c',2,'#a4a6dc','#90686c',1.75,.45],[20.4,'#46396c','#262150','#0e1232','#0a0408','#4a4274','#201e40','#93abff',.7,'#7a88cc','#4a4466',1.6,.94],[24,'#1d2348','#11152f','#070a1c','#000000','#2b3259','#151932','#93abff',.95,'#7485c8','#46425f',1.6,1]].map(r=>r.map((v,i)=>typeof v==='string'?new T3.Color().setHex(parseInt(v.slice(1),16),T3.LinearSRGBColorSpace):v));
const envC=new T3.Color(),envD=new T3.Color(),GREY=new T3.Color().setHex(0x7d8793,T3.LinearSRGBColorSpace);
// lights: the sun or moon, the sky, four lamps that follow the camera, headlights and a searchlight
function applyTime(hour,rain,L){hour=((hour%24)+24)%24;let i=0;while(SKYT[i+1][0]<hour)i++;const a=SKYT[i],b=SKYT[i+1],k=(hour-a[0])/(b[0]-a[0]),col=n=>envC.copy(a[n]).lerp(b[n],k),num=n=>a[n]+(b[n]-a[n])*k,night=num(12),v=(u,c)=>u.value.set(c.r,c.g,c.b);
  const gloom=c=>{const l=(c.r+c.g+c.b)/3;envD.copy(GREY).multiplyScalar(l*1.35);return c.lerp(envD,rain*.78)};
  v(ENV.uH,gloom(col(1)));ENV.uFog.value.set(Math.pow(ENV.uH.value.x,2.2)*1.35,Math.pow(ENV.uH.value.y,2.2)*1.35,Math.pow(ENV.uH.value.z,2.2)*1.35);v(ENV.uM,gloom(col(2)));v(ENV.uZ,gloom(col(3)));v(ENV.uG,col(4).multiplyScalar(1-rain));v(ENV.uCl,gloom(col(5)));v(ENV.uCs,gloom(col(6)));
  ENV.uNight.value=night;ENV.uCov.value=rain;ENV.uLit.value=.05+.17*Math.min(1,night*6)+.3*night+.08*rain;
  // the sun climbs and sets; the moon takes over the shadows once it is down
  const el=1.08*Math.sin(Math.PI*(hour-5.4)/14.4),az=-.82+(18-hour)*.17,up=hour>5.6&&hour<19.75;SUN.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));if(!up)SUN.y=Math.min(SUN.y,-.15);SUN.normalize();
  const swap=Math.min(1,Math.min(Math.abs(hour-5.6),Math.abs(hour-19.75))/.45);LDIR.copy(up?SUN:MOON);LDIR.y=Math.max(LDIR.y,.26);LDIR.normalize();
  L.sun.color.copy(col(7)).convertSRGBToLinear();L.sun.intensity=num(8)*1.25*swap*(1-.72*rain);ENV.uLc.value.set(L.sun.color.r,L.sun.color.g,L.sun.color.b).multiplyScalar(L.sun.intensity);
  L.hemi.color.copy(gloom(col(9))).convertSRGBToLinear();L.hemi.groundColor.copy(gloom(col(10))).convertSRGBToLinear();L.hemi.intensity=num(11)*(1-.12*rain)*(.68+.24*night);ENV.uBn.value.copy(ENV.uLc.value).multiplyScalar(.1*Math.max(0,LDIR.y)*(1-night));
  L.fog.color.setRGB(ENV.uFog.value.x,ENV.uFog.value.y,ENV.uFog.value.z);{const hi=typeof G!=='undefined'&&(G.fly?cl((G.fly.y-4)/45,0,1):G.chute?cl(player.y/70,0,1):0);L.fog.near=110-70*rain+hi*200;L.fog.far=430-150*rain+hi*440}
  const lamp=Math.max(night,rain*.5);ENV.uLamp.value=lamp;poolMat.opacity=.02+.16*lamp;beamMat.opacity=.03+.36*lamp;bulbMat.color.setRGB(3,2,1.05).multiplyScalar(.4+1.1*lamp);headMat.color.setRGB(2.4,2.1,1.55).multiplyScalar(.45+1.1*lamp);for(const m of wetMats)m.specular.setScalar(.03+.47*ENV.uWet.value);return lamp}

// ---------------------------------------------------------------- rain: streaks in a box that travels with the camera
const RW=[{value:0},{value:new T3.Vector2()}];
function makeRain(){const n=1500,p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const x=Math.random()*30,y=Math.random()*13,z=Math.random()*30;for(let k=0;k<2;k++){p.set([x,y,z],(i*2+k)*3);e[i*2+k]=k}}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('e',new T3.BufferAttribute(e,1));
  const m=new T3.LineSegments(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:gfxTime,k:f1(),c:c3(),uWind:RW[0],uWo:RW[1],uRoof:ENV.uRoof},vertexShader:'attribute float e;uniform vec4 uRoof;uniform float uT,uWind;uniform vec2 uWo;varying float a;void main(){vec3 q=position;q.y=mod(q.y-uT*(17.+fract(q.x*7.)*5.),13.);q.xz=mod(q.xz-cameraPosition.xz-uT*vec2(1.6,.7)-uWo,30.)-15.;q+=vec3(cameraPosition.x,cameraPosition.y-5.,cameraPosition.z);q+=e*vec3(-.05-.4*uWind,.62,-.02-.16*uWind);a=1.-e;gl_Position=q.x>uRoof.x&&q.x<uRoof.y&&q.z>uRoof.z&&q.z<uRoof.w&&q.y<3.7?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}',fragmentShader:'uniform float k;uniform vec3 c;varying float a;void main(){gl_FragColor=vec4(c,k*(.16+.3*a));}'}));m.frustumCulled=false;m.renderOrder=5;m.visible=false;return m}

// ---------------------------------------------------------------- tyre marks
const MARKS=640,markM=new T3.InstancedMesh(flatQuad,new T3.MeshBasicMaterial({color:0x08080a,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),MARKS);markM.frustumCulled=false;markM.count=0;markM.renderOrder=1;let markN=0;const mkM=new T3.Matrix4(),mkQ=new T3.Quaternion(),mkS=new T3.Vector3(),mkP=new T3.Vector3(),YUP=new T3.Vector3(0,1,0);
function tyreMark(ax,az,bx,bz,w=.2){const l=Math.hypot(bx-ax,bz-az);if(l<.05||l>2.5)return;const x=(ax+bx)/2,z=(az+bz)/2;mkM.compose(mkP.set(x,groundY(x,z)+.016,z),mkQ.setFromAxisAngle(YUP,Math.atan2(bx-ax,bz-az)),mkS.set(w,1,l+.06));markM.setMatrixAt(markN++%MARKS,mkM);markM.count=Math.min(markN,MARKS);markM.instanceMatrix.needsUpdate=true}

// ---------------------------------------------------------------- soft smoke and fire
const SOFTN=420,softG=new T3.InstancedBufferGeometry();{const q=new T3.PlaneGeometry(2,2);softG.index=q.index;softG.setAttribute('position',q.attributes.position);softG.setAttribute('uv',q.attributes.uv);softG.setAttribute('iP',new T3.InstancedBufferAttribute(new Float32Array(SOFTN*4),4));softG.setAttribute('iC',new T3.InstancedBufferAttribute(new Float32Array(SOFTN*4),4));softG.setAttribute('iS',new T3.InstancedBufferAttribute(new Float32Array(SOFTN*2),2));softG.instanceCount=0}
const softM=new T3.Mesh(softG,new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,blendEquation:T3.AddEquation,uniforms:{uAmb:c3()},vertexShader:'attribute vec4 iP,iC;attribute vec2 iS;varying vec2 v;varying vec4 c;varying vec2 s;void main(){v=uv*2.-1.;c=iC;s=iS;float a=iS.x*6.28,k=cos(a),q=sin(a);vec4 m=viewMatrix*vec4(iP.xyz,1.);m.xy+=mat2(k,q,-q,k)*position.xy*iP.w;m.z+=iP.w*.35;gl_Position=projectionMatrix*m;}',
  fragmentShader:GLSL_NOISE+'varying vec2 v;varying vec4 c;varying vec2 s;uniform vec3 uAmb;void main(){float r=length(v);if(r>1.)discard;float n=fbm(v*1.9+s.x*47.);float a=smoothstep(1.,.15,r+(n-.5)*.75)*c.a;if(a<.004)discard;vec3 smoke=c.rgb*uAmb*(.78+.5*n+.22*v.y);vec3 fire=c.rgb*s.y*(.45+1.1*n)*(1.25-r*.8);float hot=clamp(s.y,0.,1.);gl_FragColor=vec4(mix(smoke,fire,hot)*a,a*(1.-hot*.72));}'}));softM.frustumCulled=false;softM.renderOrder=4;
function drawSoft(list){const P=softG.attributes.iP.array,C=softG.attributes.iC.array,Sd=softG.attributes.iS.array,c=new T3.Color();let n=0;for(let i=Math.max(0,list.length-SOFTN);i<list.length;i++){const p=list[i],k=p.life/p.max,o=n*4;P[o]=p.x;P[o+1]=Math.max(p.y,p.size*1.3+.02);P[o+2]=p.z;P[o+3]=p.size*(p.hot?1.5:1.7);c.set(p.color);if(p.hot){c.g*=.25+.75*k;c.b*=k*k}C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b;C[o+3]=Math.min(1,k*1.6)*Math.min(1,(1-k)*9+.25)*(p.hot?.95:.62);Sd[n*2]=p.sd;Sd[n*2+1]=p.hot?p.hot*(.25+.75*k):0;n++}softG.instanceCount=n;for(const a of['iP','iC','iS'])softG.attributes[a].needsUpdate=true}
