// Every shopfront in town has its real room behind it, right there on the street. The door slides, you walk in, and the street is still outside the window.
const SX=2400,JEWELS=[{n:'Silver ring',c:180,say:'Simple. You can\'t go wrong with simple.',f(){LF.gift=Math.max(LF.gift||0,2);toast('Your next date will like this','good')}},{n:'Pearl earrings',c:420,say:'They go with everything.',f(){LF.gift=2;toast('Your next date will love these','good')}},{n:'Gold chain',c:950,say:'Heavy, isn\'t it? That\'s how you know.',f(){addXp(60);toast('People look at you differently','good')}},{n:'Diamond watch',c:4200,say:'Please don\'t wear it on the bus.',f(){addXp(220);LF.watch=1;toast('That says you\'ve arrived','good')}}];
// ---------------------------------------------------------------- the shell of a room that sits inside a building
// F is how the room meets the street: dx door, u the whole opening, w the window, top its height, face the front of the building. All in the room's own metres
const frontOf=(dxw,u,w,top,face)=>({dxw,uw:u,ww:w,top,face,on:0,
  // some rooms are laid out the other way round, so the counter is never behind the door
  turn(M){const f=a=>a.map(v=>v*M).sort((p,q)=>p-q);this.dx=this.dxw*M;this.u=f(this.uw);this.w=f(this.ww);this.lo=this.dx-.68;this.hi=this.dx+.68},
  // nothing stands in the way in: walls of furniture get cut short, or left out
  clip(x0,x1,z0,z1){if(x1<=this.lo||x0>=this.hi||z1<2.3)return z1;return z0<2?2.2:0},
  keep(g,sh){this.on=1;const box=g.box,geo=g.geo,F=this,hit=(X,Z,Y,w,h,d,ry)=>{if(Y-h/2>2.3||h<.05&&Y<.3||w>6&&d>6)return false;if(Math.abs(Math.sin(ry-sh.ry))>.7)[w,d]=[d,w];const[a,b]=sh.L(X,Z);return a+w/2>F.lo&&a-w/2<F.hi&&b+d/2>2.35&&b-d/2<4.5&&!(b<1.6)};
    g.box=function(w,h,d,col,id,x,y,z,ry=0){if(!hit(x,z,y,w,h,d,ry))geo.call(this,boxG(w,h,d),col,id,x,y,z,ry)};g.geo=function(q,col,id,x,y,z,ry=0,s=1){if(!hit(x,z,y,.12,.12,.12,sh.ry))geo.call(this,q,col,id,x,y,z,ry,s)}},
  glass(sh,b,pane){const h=this.top-.17-.47,w=this.w[1]-this.w[0]-.06,[X,Z]=sh.W((this.w[0]+this.w[1])/2,4.75),m=pane(w,h),y=.17+.47+h/2;m.position.set(X,y,Z);m.rotation.y=sh.ry;m.renderOrder=2;scene.add(m);GL.push({m,w,h,x:X,y,z:Z,ry:sh.ry,b,box:sh.gb[0].box,sh})}});
function streetRoom({sh,F,B,wall,f0,H,inner,wid,fl,fid,V,b}){const T=F.top-f0,si=.47,[w0,w1]=F.w,[u0,u1]=F.u,zi=4.61,DKF=0x23262a,seg=(a,c,y0,y1)=>{if(c-a>.01&&y1-y0>.01)B(c-a,y1-y0,.1,inner,wid,(a+c)/2,(y0+y1)/2,zi)};
  B(9.7,.06,9.62,fl,fid,0,0,-.05);B(9.7,.1,9.6,0xe6e3dc,0,0,H+.07,-.1);B(9.64,.012,9.5,V?V.ceil[0]:0xece9e2,V?V.ceil[1]:21,0,H-.004,-.1);wall(-5,5,-5,4.66,H+.6,H);
  for(const s of[-1,1]){B(.02,H,9.5,inner,wid,s*4.81,H/2,-.06);B(.03,.12,9.4,0x4a4640,11,s*4.795,.07,-.1);wall(s<0?-5:4.82,s<0?-4.82:5,-5,4.66,H+.4)}
  B(9.64,H,.02,inner,wid,0,H/2,-4.81);wall(-5,5,-5,-4.82,H+.4);
  // the inside of the shopfront: solid wall either side, a low one under the window, one over the top
  seg(-4.82,u0,0,H);seg(u1,4.82,0,H);seg(u0,u1,T,H);if(T>H)B(u1-u0,T-H+.06,.1,0x2b2723,11,(u0+u1)/2,(T+H)/2-.02,zi);seg(w0,w1,0,si);B(w1-w0,.05,.26,0xd8d2c4,8,(w0+w1)/2,si+.01,4.6);B(u1-u0,.07,.17,DKF,11,(u0+u1)/2,T-.02,4.66);
  const far=F.dx<(w0+w1)/2?w1:w0,near=far===w1?w0:w1,out=F.dx<(w0+w1)/2?-1:1;B(.06,T-si,.17,DKF,11,far-Math.sign(far-near)*.03,(T+si)/2,4.67);B(.05,T,.04,DKF,11,near,T/2,4.755);B(.05,T,.17,DKF,11,F.dx+out*.565,T/2,4.66);
  if(w1-w0>3.4)B(.05,T-si,.05,DKF,11,(w0+w1)/2,(T+si)/2,4.755);
  wall(-5.6,u0,4.56,F.face,H+.4);wall(u1,5.6,4.56,F.face,H+.4);wall(w0,w1,4.56,4.78,si);wall(u0,u1,4.56,4.78,H+.4,T);wall(w0,w1,4.68,4.78,H+.4);sh.gb=[{box:b.boxes[b.boxes.length-1]}];
  // shut for the night, or taped off
  wall(F.dx-.6,F.dx+.6,4.62,4.78,H+.4);sh.lock=b.boxes[b.boxes.length-1];sh.lockAt=[sh.lock.x0,sh.lock.x1]}
makeWay(Stock.signs());
// a neighbour round the back only shows through our window if its own front really is out there
const outThere=(I,R)=>{const[x,z]=R.W((R.fr.u[0]+R.fr.u[1])/2,4.75);return I.L(x,z)[1]>I.fr.face};
const Store={ready:{},shut:{},t:0,mine:null,navR:null,
  id:d=>LANDID+(d.x|0)+'_'+(d.z|0),
  // where the room goes: behind its own door, slid along until it fits inside the building
  plot(d){if(d.plot)return d.plot;const f=Door.fit(d),b=blocks[blockAt(d.x)][blockAt(d.z)],g=f.deep-.1,la=(x,z)=>-(x-d.x)*f.c+(z-d.z)*f.s,P=(l,a)=>[d.x+f.s*a-f.c*l,d.z+f.c*a+f.s*l],solid=(l,a)=>{const[x,z]=P(l,a);return b.boxes.some(q=>!q.y0&&q.h>3&&x>q.x0-.02&&x<q.x1+.02&&z>q.z0-.02&&z<q.z1+.02)},ok=l=>solid(l,g+.6)&&solid(l,g+3.5)&&solid(l,g+6.5);
    let L=0,R1=0;while(L<9.4&&ok(-L-.1))L+=.1;while(R1<9.4&&ok(R1+.1))R1+=.1;const w=d.w,wc=la(w[0],w[2]),win=[wc-w[3]/2,wc+w[3]/2],u=[Math.min(-.55,win[0]),Math.max(.55,win[1])],lo=-L+5.02,hi=R1-5.02;let C=lo>hi?(lo+hi)/2:cl(0,lo,hi);C=u[1]-u[0]>9.5?(u[0]+u[1])/2:cl(C,u[1]-4.79,u[0]+4.79);
    const at=P(C,g+4.75),hosts=new Set();for(const q of b.boxes)if(!q.y0&&q.h>3){const[x0,z0]=P(C-4.6,g+.5),[x1,z1]=P(C+4.6,g+8.8);if(q.x0<Math.max(x0,x1)&&q.x1>Math.min(x0,x1)&&q.z0<Math.max(z0,z1)&&q.z1>Math.min(z0,z1))hosts.add(q)}
    return d.plot={x:at[0],z:at[1],b,hosts,g,dxw:-C,u:u.map(v=>v-C),w:win.map(v=>v-C),top:w[1]+w[4],face:4.75+g-.75}},
  build(d){const k=d.k,H=HATCH[k],id=this.id(d),f=Door.fit(d),p=this.plot(d),seed=Math.floor(h01(id)*2e9)+11,sp={x:p.x,z:p.z,boxes:[],posts:[]},type=H?{grocery:'store',clothes:'clothes',diner:'food'}[k]:STYLE[k].type,
      sh={type,style:H?undefined:k,name:d.n,k:200+seed%97,i:p.b.i,j:p.b.j,a:1.5,b:1.5,c:-f.s,d:-f.c,ry:d.h+Math.PI,fl:0,seed,key:id,off:1,jew:false,door:d,sp,hosts:p.hosts,fr:frontOf(p.dxw,p.u,p.w,p.top,p.face),open:0};
    const L=[],a0=scene.add,n0=places.length,g0=GL.length;scene.add=function(...o){L.push(...o);return a0.apply(this,o)};let kit;
    try{buildShop(scene,sp,sh);stockShop(sh);kit=Door.hang(sh,d)}finally{scene.add=a0}
    places.length=n0;places.push(sh.place);sh.place.ready=this.ready[id]||0;sh.gl=GL.slice(g0);
    // only ever seen through its own window
    const F=sh.fr,[ax,az]=sh.W(F.u[0]-.02,4.77),[bx,bz]=sh.W(F.u[1]+.02,4.77),X=Math.abs(f.s)>.7,m=sh.mat=surfMat.clone();enrich(m,6);m.po={uPo:{value:X?new T3.Vector4(Math.min(az,bz),Math.max(az,bz),ax,Math.sign(-f.s)):new T3.Vector4(Math.min(ax,bx),Math.max(ax,bx),az,Math.sign(-f.c))},uPt:{value:new T3.Vector3(1,X?0:1,F.top+.03)}};sh.mesh.material=m;sh.mesh.castShadow=false;
    sh.L0=L;const front=new Set([...sh.gl.map(q=>q.m),kit]);sh.bits=L.filter(o=>o!==sh.mesh&&!front.has(o));sh.mates=[];sh.shut=0;d.sh=sh;
    const c1=sh.W(-4.82,-4.85),c2=sh.W(4.82,4.7),e1=sh.W(F.u[0]+.01,4.76),e2=sh.W(F.u[1]-.01,4.62);sh.box=[Math.min(c1[0],c2[0]),Math.max(c1[0],c2[0]),Math.min(c1[1],c2[1]),Math.max(c1[1],c2[1])];sh.cut=[[Math.min(e1[0],e2[0]),.1,Math.min(e1[1],e2[1])],[Math.max(e1[0],e2[0]),F.top+.04,Math.max(e1[1],e2[1])]];
    // does this line start in here, or come in by the door or the window?
    sh.thru=function(o,v,max){const u=o.x-this.x,w=o.z-this.z,a=(u*this.C-w*this.Q)*this.M,b=u*this.Q+w*this.C;if(o.y>4)return false;if(a>-5&&a<5&&b>-5&&b<4.7)return this===player.rm||!ROOMS.some(R=>R!==this&&R===player.rm);const db=v.x*this.Q+v.z*this.C,da=(v.x*this.C-v.z*this.Q)*this.M;if(b>=4.7&&b<F.face+.02)return a>F.u[0]&&a<F.u[1];if(db>-1e-5||b<F.face)return false;const t=(b-F.face)/-db;if(t>max)return false;const A=a+da*t,Y=o.y+v.y*t;return A>F.u[0]&&A<F.u[1]&&Y<F.top};
    ROOMS.push(sh);this.uni();if(Math.random()<.5)this.mate(sh);if(Math.random()<.2)this.mate(sh);return sh},
  // tell the picture where the openings and the rooms are
  uni(){for(let i=0;i<4;i++){const R=ROOMS[i];if(R){ENV.uCA.value[i].set(...R.cut[0]);ENV.uCB.value[i].set(...R.cut[1]);ENV.uRm.value[i].set(...R.box)}else{ENV.uCA.value[i].set(1e6,1e6,1e6);ENV.uCB.value[i].set(-1e6,-1e6,-1e6);ENV.uRm.value[i].set(1e6,-1e6,1e6,-1e6)}}},
  // nobody turns up behind a counter until their face has loaded. After a few seconds, whoever's ready will do
  faced(s){const n=Keep.look(s),t=s.ft||(s.ft=performance.now()),late=performance.now()-t;if(!FOLK.man[n])return late>6000;folkBody(n);const m=folkMat[n],i=m&&m.map&&m.map.image;return late>6000||!!i&&i.complete!==false&&(i.width||i.naturalWidth)>1},
  // somebody else doing their shopping
  mate(s){const[x,z]=s.W(any([-.4,-2.6,.6]),R(-2,2)),p=newCiv(x,z,{state:'life'});p.x=x;p.z=z;p.y=groundY(x,z);p.rm=s;p.b=blocks[s.i][s.j];p.todo={n:'browse',s,t:R(18,60)};s.mates.push(p);return p},
  clear(s){const c=s.staff;this.ready[s.key]=s.place.ready;if(c&&c.state==='dead'||s.shut>G.time){this.shut[s.key]=G.time+240;if(c&&c.state==='dead')Keep.lost(s)}
    for(const p of[...people])if(p!==player&&!p.removed&&!p.cap&&p.rm===s&&s.L(p.x,p.z)[1]<4.7)p.gone();clean();
    let i=ROOMS.indexOf(s);if(i>=0)ROOMS.splice(i,1);i=places.indexOf(s.place);if(i>=0)places.splice(i,1);for(const q of s.gl){const n=GL.indexOf(q);if(n>=0)GL.splice(n,1);if(q.teeth)q.teeth.removeFromParent()}
    for(const o of s.L0){scene.remove(o);if(o.paint){o.material.map.dispose();o.material.dispose()}}s.mesh.geometry.dispose();s.mat.dispose();s.door.sh=null;if(shopIn===s)shopIn=null;if(stepShops.last===s)stepShops.last=null;if(this.navR===s)this.nav(null);if(player.rm===s)player.rm=null;this.uni()},
  // open the shops you're coming up to, close the ones you've left behind
  pick(){const o=pos(),fast=G.car&&G.car.speed>11,off=G.fly||Cellar.in||G.mode==='title'||G.mode==='trip'||G.mode==='trip2',L=[];if(!off)for(const d of Stock.doors){const x=d.x-o.x,z=d.z-o.z;if(x>30||x<-30||z>30||z<-30||!d.w)continue;const r=Math.hypot(x,z);if(d.sh?r>28:r>19||fast||this.shut[this.id(d)]>G.time)continue;if(Math.abs((o.y||0)-groundY(d.x,d.z))>9)continue;L.push([d.sh&&d.sh===player.rm?-9:d.sh?r-4:r,d])}
    L.sort((a,b)=>a[0]-b[0]);const K=new Set(L.slice(0,4).map(q=>q[1]));for(const R of[...ROOMS])if(!K.has(R.door)&&R!==player.rm&&!(G.rob&&shopIn===R))this.clear(R);
    if(ROOMS.length<4)for(const[,d]of L)if(K.has(d)&&!d.sh){try{this.build(d)}catch(e){d.w=null;ERR.push('store '+e.message)}break}
    const n=player.rm||L[0]&&L[0][1].sh||null;if(n!==this.navR)this.nav(n)},
  // people can find their way round inside, and in and out
  nav(R){if(this.old){const g=navs[this.old.k];if(g)for(const[n,v]of this.old.c)g[n]=v;this.old=null}this.navR=R;if(!R)return;const b=blocks[R.i][R.j],k=R.i*N+R.j,g=navOf(R.i,R.j),x0=b.x-STEP/2,z0=b.z-STEP/2,c=[],F=R.fr;for(let u=0;u<CN;u++){const x=x0+(u+.5)*CELL;if(Math.abs(x-R.x)>10)continue;for(let v=0;v<CN;v++){const z=z0+(v+.5)*CELL;if(Math.abs(z-R.z)>10)continue;const[a,e]=R.L(x,z);if(a<-4.75||a>4.75||e<-4.8||e>F.face+1)continue;const way=Math.abs(a-F.dx)<.3&&e>3.2;if(e>4.5&&!way)continue;const n=u*CN+v;let s=0;if(!way)for(const q of R.sp.boxes)if(!q.y0&&q.h>.4&&x>q.x0-.3&&x<q.x1+.3&&z>q.z0-.3&&z<q.z1+.3){s=1;break}c.push([n,g[n]]);g[n]=s}}this.old={k,c}},
  // what you can see: from the street, rooms through their own windows. From inside one, only that one
  see(){if(!ROOMS.length)return;const C=cam.position;let I=null;const at=R=>{const u=C.x-R.x,v=C.z-R.z;return[(u*R.C-v*R.Q)*R.M,u*R.Q+v*R.C]};for(const R of ROOMS){const[a,b]=R.cm=at(R);if(a>-4.95&&a<4.95&&b>-4.95&&b<4.77&&C.y<4&&(!I||R===player.rm))I=R}
    for(const R of ROOMS){const F=R.fr,on=R===I||R.cm[1]>4.7&&(!I||outThere(I,R)),[ca,cb]=R.cm,sees=(x,z,m)=>{if(R===I)return true;const u=x-R.x,v=z-R.z,a=(u*R.C-v*R.Q)*R.M,b=u*R.Q+v*R.C;if(b>4.6)return true;const t=(cb-4.75)/(cb-b),q=ca+(a-ca)*t;return q>F.u[0]-m&&q<F.u[1]+m};R.mesh.visible=R.kit.visible=on;for(const q of R.gl)q.m.visible=on&&!q.off;for(const o of R.bits)o.visible=on&&sees(o.position.x,o.position.z,.15)&&!(o.isGroup&&R.items&&R.items.some(i=>i.g===o&&i.sold));
      for(const p of[R.staff,...R.mates])if(p&&!p.removed&&p.rm===R&&!p.rag&&!(on&&sees(p.x,p.z,.45)))p.root.visible=false}},
  step(dt){if((this.t-=dt)<0){this.t=.2;this.pick()}for(const R of ROOMS)if(R.mates.length)R.mates=R.mates.filter(p=>!p.removed);const s=shopIn;if(s&&s.fr){if(G.mode==='play'||G.mode==='ask'||G.mode==='shop')Keep.air(dt,s);if(!LF.sawStore){LF.sawStore=1;toast('Walk up to whoever is behind the counter to talk and buy')}}}};
{const s0=Feed.step;Feed.step=function(dt){s0.call(this,dt);try{Store.step(dt)}catch(e){if(!Store.er){Store.er=1;ERR.push('stores '+e.message)}}};
  const h0=hideFar;hideFar=function(p,dt){h0(p,dt);Store.see()};
  // no rain in the shop you're in, or the one you're nearest
  const r0=roofOver;roofOver=function(o){if(!Cellar.in&&ROOMS.length){let b=player.rm&&ROOMS.includes(player.rm)?player.rm:null,m=1e9;if(!b)for(const R of ROOMS){const d=Math.hypot(R.x-o.x,R.z-o.z);if(d<m){m=d;b=R}}if(b===player.rm||!SHOPS.some(s=>Math.hypot(s.x-o.x,s.z-o.z)<m))return ENV.uRoof.value.set(...b.box)}return r0(o)}}
// clothes fitting takes over the screen: close whatever conversation was open first
{const c0=closeTill;closeTill=function(){if(G.mode==='ask'&&Ask.keep){Ask.keep=0;shutAsk();return}return c0()}}
