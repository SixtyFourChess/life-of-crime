// Shop doors that open themselves. Walk up and the glass slides out of the way; keep walking and you're inside. No buttons.
const Door={d:null,k:0,open:0,last:null,free:0,nag:0,g:null,
  // the way in, seen from the street: a lit room behind the glass, drawn in the doorway so it shifts as you move past
  room(){const u=this.u={uC:{value:new T3.Vector3()},uSeed:{value:.5},uIn:{value:1}},m=new T3.MeshBasicMaterial({color:0xffffff,fog:false});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vQ;uniform vec3 uC;uniform float uSeed,uIn;
float dh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1))+uSeed*57.)*4375.5);}
vec3 dgoods(vec2 p,float k){vec2 c=vec2(.17,.42),i=floor(p/c),f=fract(p/c);float r=dh(i+k);vec3 a=.5+.5*cos(6.283*(r+vec3(0.,.33,.67)));a=mix(a,vec3(.75,.72,.66),.35);float on=step(.08,f.x)*step(f.x,.92)*step(f.y,.45+.4*dh(i+k+9.))*step(.09,f.y);return mix(vec3(.05,.045,.04)+vec3(.34,.27,.2)*step(f.y,.09),a*.62*(.75+.35*f.x),on);}`)
      .replace('#include <map_fragment>',`vec3 o=vQ,r=normalize(vQ-uC);vec3 lo=vec3(-2.7,0.,-6.4),hi=vec3(2.7,2.95,0.);
vec3 t3=(mix(lo,hi,step(0.,r))-o)/(r+vec3(1e-5));float t=min(t3.x,min(t3.y,t3.z));vec3 p=o+r*t,col;
vec3 wall=mix(vec3(.62,.58,.5),.5+.4*cos(6.283*(uSeed+vec3(0.,.3,.6))),.22);
if(t==t3.y){if(r.y<0.){vec2 g=fract(p.xz/.6);float j=step(.03,g.x)*step(.03,g.y);col=mix(vec3(.3),vec3(.52,.5,.46)*(.92+.12*dh(floor(p.xz/.6))),j);}else{col=vec3(.62);vec2 g=abs(fract(p.xz/vec2(1.8,1.6))-.5);if(g.x<.33&&g.y<.12)col=vec3(2.1,2.,1.8);}}
else if(t==t3.z)col=p.y>.35&&p.y<2.3&&abs(p.x)<2.2?dgoods(vec2(p.x,p.y-.35),1.):wall;
else col=p.y>.2&&p.y<1.95&&p.z<-1.2&&p.z>-5.2?dgoods(vec2(p.z,p.y-.2),4.):wall;
// a counter across the back
{float tz=(-4.6-o.z)/(r.z-1e-5);vec3 q=o+r*tz;if(tz>0.&&tz<t&&q.y<1.02&&q.x>-1.6&&q.x<1.1){col=q.y>.95?vec3(.6,.55,.48):mix(vec3(.2,.13,.08),vec3(.3,.2,.13),step(.04,fract(q.x/.45)));p=q;}}
float sh=1.05-.055*abs(p.z);sh*=.72+.28*smoothstep(0.,.5,min(p.y,2.95-p.y));diffuseColor.rgb=pow(max(col,0.),vec3(1.45))*sh*uIn;`)};m.customProgramCacheKey=()=>'doorroom';return m},
  make(){const g=this.g=new T3.Group();const rm=this.rm=new T3.Mesh(new T3.PlaneGeometry(1.08,2.3),this.room());rm.position.set(0,1.31,0);rm.geometry.translate(0,1.31,0);rm.position.y=0;g.add(rm);
    const leaf=this.leaf=new T3.Group(),al=new T3.MeshPhongMaterial({color:0x24272b,specular:0x777777,shininess:60}),st=new T3.MeshPhongMaterial({color:0xaeb4ba,specular:0xffffff,shininess:90}),gl=new T3.MeshPhongMaterial({color:0x9fb6b8,specular:0xffffff,shininess:140,transparent:true,opacity:.2,depthWrite:false}),B=(w,h,d,x,y,z,m)=>{const q=new T3.Mesh(new T3.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.receiveShadow=true;leaf.add(q);return q};
    B(.06,2.28,.035,-.51,1.31,0,al);B(.06,2.28,.035,.51,1.31,0,al);B(1.08,.07,.035,0,2.41,0,al);B(1.08,.16,.035,0,.25,0,al);const pane=B(.97,2.06,.008,0,1.35,0,gl);pane.renderOrder=2;this.bar=B(.03,.62,.03,.4,1.2,.05,st);B(.025,.025,.05,.4,1.47,.03,st);B(.025,.025,.05,.4,.93,.03,st);leaf.position.z=.045;g.add(leaf);
    const rail=new T3.Mesh(new T3.BoxGeometry(2.1,.05,.04),al);rail.position.set(0,2.475,.05);this.rail=rail;g.add(rail);g.visible=false;scene.add(g)},
  // everything about a doorway that doesn't change: which way in, how deep, which side the window is
  fit(d){if(d.fit)return d.fit;const s=Math.sin(d.h),c=Math.cos(d.h),w=d.w;let deep=1.27,y=groundY(d.x+s*.4,d.z+c*.4),side=1;if(w){deep=(w[0]-d.x)*s+(w[2]-d.z)*c+.1;y=w[1]-.62;side=Math.sign((w[0]-d.x)*-c+(w[2]-d.z)*s)||1}return d.fit={s,c,deep,y,side,seed:h01(d.n+(d.x|0))}},
  near(){const p=player;let b=null,m=9.5;for(const d of Stock.doors){const x=d.x-p.x,z=d.z-p.z;if(x>9||x<-9||z>9||z<-9)continue;const r=Math.hypot(x,z);if(r<m&&Math.abs((p.y||0)-groundY(d.x,d.z))<1.5){m=r;b=d}}return b},
  // where you are about the door: how far in, and how far to the side
  at(d,o){const f=this.fit(d),x=o.x-d.x,z=o.z-d.z;return[x*f.s+z*f.c,-x*f.c+z*f.s]},
  why(d){const p=player;if(G.mode!=='play'||G.car||p.rag||p.up<1||p.state==='dead'||p.entering||G.entering||G.bike||p.swim||p.air||G.fly||G.chute||p.crawl)return'no';if(G.job&&G.job.mark&&dist(G.job.mark,d)<2)return'no';if(stars())return'They\'ve seen the police lights and locked the door';if(G.held)return'Not with that over your shoulder';if(Store.shut[Store.id(d)]>G.time)return'Closed. There\'s police tape on the door';return''},
  step(dt){if(!this.g)this.make();const p=player;if(Cellar.in||G.mode==='title'||G.car){this.g.visible=false;this.k=this.open=0;this.d=null;if(Cellar.in)this.free=G.time+1.2;return}
    if((this.t=(this.t||0)-dt)<0||!this.d){this.t=.15;const d=this.open>.05&&this.d&&dist(this.d,p)<6?this.d:this.near();if(d!==this.d){this.d=d;this.k=this.open=0;if(d){const f=this.fit(d),g=this.g,k=f.deep-.016;g.position.set(d.x+f.s*k,f.y,d.z+f.c*k);g.rotation.set(0,d.h+Math.PI,0);g.updateMatrixWorld(true);this.iv=g.matrixWorld.clone().invert();this.u.uSeed.value=f.seed;this.bar.position.x=-f.side*.4;this.rail.position.x=f.side*.5}}}
    const d=this.d;this.g.visible=!!d;if(!d)return;const f=this.fit(d),[al,la]=this.at(d,p),r=Math.hypot(al-.4,la),no=this.why(d),leaving=this.last===d&&(this.free>G.time||r<1.5&&!this.back);
    if(this.last===d&&r>1.5)this.back=1;if(this.back&&this.last===d&&r>1.7){this.last=null;this.back=0}
    const want=no===''&&r<2.5?1:0;if(want&&!this.open)Snd.play('dooropen',.45,{x:d.x,z:d.z,rate:1.15});this.open=want;const k0=this.k;this.k=damp(this.k,want,want?6.5:3.5,dt);if(this.k<.004)this.k=0;this.leaf.position.x=f.side*this.k*1.0;this.u.uC.value.copy(cam.position).applyMatrix4(this.iv);this.u.uIn.value=.75+.35*(ENV.uNight.value||0);
    if(no&&no!=='no'&&al>.2&&al<1.2&&Math.abs(la)<.6&&!(this.nag>G.time)){const x=Math.sin(p.h)*f.s+Math.cos(p.h)*f.c;if(x>.6&&p.sp>.4){this.nag=G.time+7;Snd.play('clang',.12,{x:d.x,z:d.z,rate:1.6});toast(no,'crime')}}
    // nobody lines themselves up with a doorway to the inch: drift into the gap as you walk at it
    if(want&&!leaving&&p.sp>.4&&al>-1.3&&al<.7&&Math.abs(la)>.2&&Math.abs(la)<1.05&&Math.sin(p.h)*f.s+Math.cos(p.h)*f.c>.55){const e=Math.sign(la)*Math.min(Math.abs(la)-.18,1.7*dt);p.x+=f.c*e;p.z-=f.s*e}
    this.in=want&&!leaving&&this.k>.45?d:null;
    // through the gap
    if(this.in&&al>Math.min(.95,f.deep-.3)&&Math.abs(la)<.6){this.in=null;this.last=d;this.back=0;Snd.bell&&Snd.bell();Store.go(d)}}};
{// the gap in the wall is only there while the door is open
  const f0=pushOut;pushOut=function(o,r,posts,y){const d=o===player&&Door.in;if(d){const f=Door.fit(d),[a,l]=Door.at(d,o);if(a>-.15&&a<f.deep+.3&&Math.abs(l)<.62){const m=cl(l,-.26,.26);if(a>.25&&m!==l){const e=l-m;o.x+=f.c*e;o.z-=f.s*e;return{x:f.c*Math.sign(e),z:-f.s*Math.sign(e)}}return null}}return f0(o,r,posts,y)}
  const s0=Feed.step;Feed.step=function(dt){s0.call(this,dt);try{Door.step(dt)}catch(e){if(!Door.err){Door.err=1;ERR.push('door '+e.message)}}};
  const l0=Store.leave;Store.leave=function(){const b=Cellar.in&&Cellar.in.back;if(b&&this.sh)Door.last=this.sh.door;Door.back=0;return l0.call(this)}}
// what used to be under the counter at the black market and is really just hardware
STYLE.tech.goods.push({n:'Key cloner',c:900,say:'For your own car. Obviously.',f(){T0().key=1;toast('Opens keyless cars without the noise','good')}},{n:'Tracker jammer',c:380,say:'I don\'t want to know.',f(){T0().jam=1;toast('Stolen cars stop calling the police','good')}});
