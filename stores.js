// Every shopfront in town has its real room behind it, right there on the street. The door slides, you walk in, and the street is still outside the window.
const SX=2400,JEWELS=[{n:'Silver ring',c:180,say:'Simple. You can\'t go wrong with simple.',f(){LF.gift=Math.max(LF.gift||0,2);toast('Your next date will like this','good')}},{n:'Pearl earrings',c:420,say:'They go with everything.',f(){LF.gift=2;toast('Your next date will love these','good')}},{n:'Gold chain',c:950,say:'Heavy, isn\'t it? That\'s how you know.',f(){addXp(60);toast('People look at you differently','good')}},{n:'Diamond watch',c:4200,say:'Please don\'t wear it on the bus.',f(){addXp(220);LF.watch=1;toast('That says you\'ve arrived','good')}}];
// ---------------------------------------------------------------- the shell of a room that sits inside a building
// Every room is as wide as its own shopfront and only as deep as the building really has space for, so nothing overlaps next door
// F is how the room meets the street: dx door, u the whole opening, w the window, top its height, face the front of the building. All in the room's own metres
const frontOf=(dxw,u,w,top,face)=>({dxw,uw:u,ww:w,top,face,on:0,
  // some rooms are laid out the other way round, so the counter is never behind the door
  turn(M){const f=a=>a.map(v=>v*M).sort((p,q)=>p-q);this.dx=this.dxw*M;this.u=f(this.uw);this.w=f(this.ww);this.lo=this.dx-.68;this.hi=this.dx+.68},
  glass(sh,b,pane){const h=this.top-.17-.47,w=this.w[1]-this.w[0]-.06,[X,Z]=sh.W((this.w[0]+this.w[1])/2,4.75),m=pane(w,h),y=.17+.47+h/2;m.position.set(X,y,Z);m.rotation.y=sh.ry;m.renderOrder=2;scene.add(m);GL.push({m,w,h,x:X,y,z:Z,ry:sh.ry,b,box:sh.gb[0].box,sh})}});
function streetRoom({sh,F,B,wall,inner,wid,fl,fid,V,b}){const H=sh.H,hw=sh.hw,zb=sh.zb,T=F.top-.17,si=.47,[w0,w1]=F.w,[u0,u1]=F.u,zi=4.61,D=4.66-zb,zc=(4.66+zb)/2,DKF=0x23262a,seg=(a,c,y0,y1)=>{if(c-a>.01&&y1-y0>.01)B(c-a,y1-y0,.1,inner,wid,(a+c)/2,(y0+y1)/2,zi)};
  B(hw*2,.06,D+.14,fl,fid,0,0,zc);B(hw*2,.08,D,0xe6e3dc,0,0,H+.06,zc);B(hw*2,.012,D,V?V.ceil[0]:0xece9e2,V?V.ceil[1]:21,0,H-.004,zc);wall(-hw,hw,zb,4.66,H+.6,H);
  for(const s of[-1,1]){B(.02,H,D,inner,wid,s*(hw-.01),H/2,zc);B(.025,.12,D-.1,0x4a4640,11,s*(hw-.03),.07,zc);wall(s<0?-hw-.15:hw,s<0?-hw:hw+.15,zb-.15,4.66,H+.4)}
  B(hw*2,H,.02,inner,wid,0,H/2,zb+.01);B(hw*2-.1,.12,.025,0x4a4640,11,0,.07,zb+.03);wall(-hw-.15,hw+.15,zb-.15,zb,H+.4);
  // the inside of the shopfront: solid wall either side, a low one under the window, one over the top
  seg(-hw,u0,0,H);seg(u1,hw,0,H);seg(u0,u1,T,H);seg(w0,w1,0,si);B(w1-w0,.05,.2,0xd8d2c4,8,(w0+w1)/2,si+.01,4.6);B(u1-u0,.07,.17,DKF,11,(u0+u1)/2,T-.02,4.66);
  const far=F.dx<(w0+w1)/2?w1:w0,near=far===w1?w0:w1,out=F.dx<(w0+w1)/2?-1:1;B(.06,T-si,.17,DKF,11,far-Math.sign(far-near)*.03,(T+si)/2,4.67);B(.05,T,.04,DKF,11,near,T/2,4.755);B(.05,T,.17,DKF,11,F.dx+out*.565,T/2,4.66);
  if(w1-w0>3.4)B(.05,T-si,.05,DKF,11,(w0+w1)/2,(T+si)/2,4.755);
  // the track the door hangs from runs the whole width of the front
  if(T>2.6)B(u1-u0,.07,.07,DKF,11,(u0+u1)/2,2.5,4.675);
  wall(-hw-.9,u0,4.56,F.face,H+.4);wall(u1,hw+.9,4.56,F.face,H+.4);wall(w0,w1,4.56,4.92,si);wall(u0,u1,4.56,4.78,H+.4,T);wall(w0,w1,4.68,4.78,H+.4);sh.gb=[{box:b.boxes[b.boxes.length-1]}];
  // shut for the night, or taped off
  wall(F.dx-.6,F.dx+.6,4.62,4.78,H+.4);sh.lock=b.boxes[b.boxes.length-1];sh.lockAt=[sh.lock.x0,sh.lock.x1]}
makeWay(Stock.signs());
// a neighbour round the back only shows through our window if its own front really is out there
const outThere=(I,R)=>{const[x,z]=R.W((R.fr.u[0]+R.fr.u[1])/2,4.75);return I.L(x,z)[1]>I.fr.face};
const Store={ready:{},shut:{},t:0,mine:null,navR:null,MAX:6,
  // a corner shop has a front on each street. It's one shop: same number, same person behind the counter, whichever door you use
  id(d){const q=this.root(d);return LANDID+(q.x|0)+'_'+(q.z|0)},
  root(d){if(d.rt!==undefined&&d.rk===d.k)return d.rt;d.rk=d.k;let b=null,m=1e9;if(d.alt&&d.alt.k===d.k)for(const q of Stock.doors)if(q.alt===d.alt){const e=dist(q,d.alt);if(e<m){m=e;b=q}}return d.rt=b===d?d.alt:d},
  // a house built hard up against a shopfront: nobody can see it or get to it, so it doesn't get a room
  buried(d){const f=Door.fit(d),b=blocks[blockAt(d.x)][blockAt(d.z)];for(let a=-1.1;a<0;a+=.08){const x=d.x+f.s*a,z=d.z+f.c*a;if(b.boxes.some(q=>!q.y0&&q.h>2.3&&x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1))return true}return false},
  // rooms round a corner want the same bit of the building, so of any that overlap only the one you're nearest is live. The rest are there to look at through their own windows
  GH:[],
  other(d,same){return this.plot(d)&&d.plot.vs.find(q=>q.sh&&!q.sh.dim&&(!same||this.root(q)===this.root(d)))||null},
  // one shopfront, and how far back its room could go before it came out of the building
  size(d){const f=Door.fit(d),b=blocks[blockAt(d.x)][blockAt(d.z)],g=f.deep-.1,la=(x,z)=>-(x-d.x)*f.c+(z-d.z)*f.s,P=(l,a)=>[d.x+f.s*a-f.c*l,d.z+f.c*a+f.s*l],w=d.w,wc=la(w[0],w[2]),win=[wc-w[3]/2,wc+w[3]/2],u=[Math.min(-.55,win[0]),Math.max(.55,win[1])],C=(u[0]+u[1])/2,hw=(u[1]-u[0])/2+.1,big=b.boxes.filter(q=>!q.y0&&q.h>3),inn=(q,[x,z],m=.02)=>x>q.x0-m&&x<q.x1+m&&z>q.z0-m&&z<q.z1+m,home=big.filter(q=>inn(q,P(C,g+.9))),solid=a=>[-1,0,1].every(s=>home.some(q=>inn(q,P(C+s*(hw+.04),a))));
    let max=1;while(max<Math.min(9.4,3.4+hw*2.6)&&solid(g+max+.36))max+=.25;const rect=D=>{const[x0,z0]=P(C-hw-.05,g+.1),[x1,z1]=P(C+hw+.05,g+D+.1);return[Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)]};return{d,b,g,P,u,win,C,hw,max,rect,big,D:Math.min(3.4,max)}},
  // the whole block works out its floor plan together: everybody starts small, then grows a step at a time until they'd hit something
  plot(d){if(d.plot!==undefined)return d.plot;const i=blockAt(d.x),j=blockAt(d.z),L=[],hit=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2];for(const q of Stock.doors)if(blockAt(q.x)===i&&blockAt(q.z)===j){q.plot=null;if(q.w&&!q.alt){const s=this.size(q);s.r=s.rect(s.D);if(s.max>=3.2&&!L.some(o=>hit(o.r,s.r)))L.push(s)}}
    for(let go=1;go;){go=0;for(const s of L){if(s.stop)continue;const D=s.D+.25,r=s.rect(D);if(D>s.max||L.some(o=>o!==s&&hit(o.r,r))){s.stop=1;continue}s.D=D;s.r=r;go=1}}
    // then everything round the corners, which may share space with the rooms on the next street but not take any more than it has to
    for(const q of Stock.doors)if(q.w&&q.alt&&blockAt(q.x)===i&&blockAt(q.z)===j&&!this.buried(q)){const s=this.size(q);s.r=s.rect(s.D);if(s.max<3.2||L.some(o=>hit(o.r,s.r)&&Math.abs(angd(o.d.h,q.h))<.5))continue;const F=L.filter(o=>!hit(o.r,s.r)),bad=r=>F.some(o=>hit(o.r,r));while(s.D+.25<=s.max&&!bad(s.rect(s.D+.25)))s.D+=.25;s.r=s.rect(s.D);L.push(s)}
    for(const s of L){const{d:q,b,g,P,u,win,C,hw,D,r,big}=s,at=P(C,g+4.75),hosts=new Set(big.filter(o=>hit([o.x0,o.x1,o.z0,o.z1],r)));q.plot={x:at[0],z:at[1],b,hosts,g,dxw:-C,u:u.map(v=>v-C),w:win.map(v=>v-C),top:q.w[1]+q.w[4],face:4.75+g-.75,hw,D,vs:L.filter(o=>o!==s&&hit(o.r,r)).map(o=>o.d)}}
    return d.plot},
  build(d){const k=d.k,H=HATCH[k],id=this.id(d),f=Door.fit(d),p=this.plot(d),seed=Math.floor(h01(id)*2e9)+11,sp={x:p.x,z:p.z,boxes:[],posts:[]},type=H?{grocery:'store',clothes:'clothes',diner:'food'}[k]:STYLE[k].type,
      sh={type,style:H?undefined:k,name:d.n,k:200+seed%97,i:p.b.i,j:p.b.j,a:1.5,b:1.5,c:-f.s,d:-f.c,ry:d.h+Math.PI,fl:0,seed,key:id,off:1,jew:false,door:d,sp,hosts:p.hosts,fr:frontOf(p.dxw,p.u,p.w,p.top,p.face),open:0,hw:p.hw,zb:4.75-p.D,H:cl(p.top-.17+.2,2.9,4.2)};
    const L=[],a0=scene.add,n0=places.length,g0=GL.length;scene.add=function(...o){L.push(...o);return a0.apply(this,o)};let kit;
    try{buildShop(scene,sp,sh);stockShop(sh);kit=Door.hang(sh,d)}finally{scene.add=a0}
    places.length=n0;places.push(sh.place);sh.place.ready=this.ready[id]||0;sh.gl=GL.slice(g0);
    // only ever seen through its own window
    const F=sh.fr,[ax,az]=sh.W(F.u[0]-.02,4.77),[bx,bz]=sh.W(F.u[1]+.02,4.77),X=Math.abs(f.s)>.7,m=sh.mat=surfMat.clone();enrich(m,6);m.po={uPo:{value:X?new T3.Vector4(Math.min(az,bz),Math.max(az,bz),ax,Math.sign(-f.s)):new T3.Vector4(Math.min(ax,bx),Math.max(ax,bx),az,Math.sign(-f.c))},uPt:{value:new T3.Vector3(1,X?0:1,F.top+.03)}};sh.mesh.material=m;sh.mesh.castShadow=false;
    sh.L0=L;const front=new Set([...sh.gl.map(q=>q.m),kit]);sh.bits=L.filter(o=>o!==sh.mesh&&!front.has(o));sh.mates=[];sh.shut=0;d.sh=sh;
    const c1=sh.W(-sh.hw-.02,sh.zb-.04),c2=sh.W(sh.hw+.02,4.7),e1=sh.W(F.u[0]+.01,4.76),e2=sh.W(F.u[1]-.01,4.62);sh.box=[Math.min(c1[0],c2[0]),Math.max(c1[0],c2[0]),Math.min(c1[1],c2[1]),Math.max(c1[1],c2[1])];sh.cut=[[Math.min(e1[0],e2[0]),.1,Math.min(e1[1],e2[1])],[Math.max(e1[0],e2[0]),F.top+.04,Math.max(e1[1],e2[1])]];
    // does this line start in here, or come in by the door or the window?
    sh.thru=function(o,v,max){const u=o.x-this.x,w=o.z-this.z,a=(u*this.C-w*this.Q)*this.M,b=u*this.Q+w*this.C;if(o.y>this.H+.2)return false;if(a>-this.hw-.1&&a<this.hw+.1&&b>this.zb-.1&&b<4.7)return this===player.rm||!ROOMS.some(R=>R!==this&&R===player.rm);const db=v.x*this.Q+v.z*this.C,da=(v.x*this.C-v.z*this.Q)*this.M;if(b>=4.7&&b<F.face+.02)return a>F.u[0]&&a<F.u[1];if(db>-1e-5||b<F.face)return false;const t=(b-F.face)/-db;if(t>max)return false;const A=a+da*t,Y=o.y+v.y*t;return A>F.u[0]&&A<F.u[1]&&Y<F.top};
    ROOMS.push(sh);this.uni();if(Math.random()<.5)this.mate(sh);if(Math.random()<.2)this.mate(sh);return sh},
  // tell the picture where the openings and the rooms are
  uni(){for(let i=0;i<6;i++){const R=ROOMS[i]||this.GH[i-ROOMS.length];if(R){ENV.uCA.value[i].set(...R.cut[0]);ENV.uCB.value[i].set(...R.cut[1]);ENV.uRm.value[i].set(...R.box)}else{ENV.uCA.value[i].set(1e6,1e6,1e6);ENV.uCB.value[i].set(-1e6,-1e6,-1e6);ENV.uRm.value[i].set(1e6,-1e6,1e6,-1e6)}}},
  // nobody turns up behind a counter until their face has loaded. After a few seconds, whoever's ready will do
  faced(s){const n=Keep.look(s),t=s.ft||(s.ft=performance.now()),late=performance.now()-t;if(!FOLK.man[n])return late>6000;folkBody(n);const m=folkMat[n],i=m&&m.map&&m.map.image;return late>6000||!!i&&i.complete!==false&&(i.width||i.naturalWidth)>1},
  // somebody else doing their shopping
  mate(s){const[x,z]=s.W(...any(s.spots)),p=newCiv(x,z,{state:'life'});p.x=x;p.z=z;p.y=groundY(x,z);p.rm=s;p.b=blocks[s.i][s.j];p.todo={n:'browse',s,t:R(18,60)};s.mates.push(p);return p},
  dim(s,on){let i;if(on){for(const p of[...people])if(p!==player&&!p.removed&&!p.cap&&p.rm===s&&s.L(p.x,p.z)[1]<4.7)p.gone();clean();s.staff=null;s.mates=[];s.ft=0;this.ready[s.key]=s.place.ready;i=ROOMS.indexOf(s);if(i>=0)ROOMS.splice(i,1);i=places.indexOf(s.place);if(i>=0)places.splice(i,1);if(shopIn===s)shopIn=null;if(stepShops.last===s)stepShops.last=null;if(this.navR===s)this.nav(null);s.open=0;s.leafs.position.x=0;this.GH.push(s)}else{i=this.GH.indexOf(s);if(i>=0)this.GH.splice(i,1);s.place.ready=this.ready[s.key]||0;ROOMS.push(s);places.push(s.place)}s.dim=on;this.uni()},
  clear(s){const c=s.staff;this.ready[s.key]=s.place.ready;if(c&&c.state==='dead'||s.shut>G.time){this.shut[s.key]=G.time+240;if(c&&c.state==='dead')Keep.lost(s)}
    for(const p of[...people])if(p!==player&&!p.removed&&!p.cap&&p.rm===s&&s.L(p.x,p.z)[1]<4.7)p.gone();clean();
    let i=ROOMS.indexOf(s);if(i>=0)ROOMS.splice(i,1);i=this.GH.indexOf(s);if(i>=0)this.GH.splice(i,1);i=places.indexOf(s.place);if(i>=0)places.splice(i,1);for(const q of s.gl){const n=GL.indexOf(q);if(n>=0)GL.splice(n,1);if(q.teeth)q.teeth.removeFromParent()}
    for(const o of s.L0){scene.remove(o);if(o.paint){o.material.map.dispose();o.material.dispose()}}s.mesh.geometry.dispose();s.mat.dispose();s.door.sh=null;if(shopIn===s)shopIn=null;if(stepShops.last===s)stepShops.last=null;if(this.navR===s)this.nav(null);if(player.rm===s)player.rm=null;this.uni()},
  // open the shops you're coming up to, close the ones you've left behind
  pick(){Refit.pick();const o=pos(),fast=G.car&&G.car.speed>11,off=G.fly||Cellar.in||G.mode==='title'||G.mode==='trip'||G.mode==='trip2',L=[];if(!off)for(const d of Stock.doors){const x=d.x-o.x,z=d.z-o.z;if(x>30||x<-30||z>30||z<-30||!d.w||this.plot(d)===null)continue;const r=Math.hypot(x,z);if(d.sh?r>28:r>19||fast||this.shut[this.id(d)]>G.time)continue;if(Math.abs((o.y||0)-groundY(d.x,d.z))>9)continue;L.push([d.sh&&(d.sh===player.rm||G.rob&&shopIn===d.sh)?-9:d.sh?r-4:r,d])}
    L.sort((a,b)=>a[0]-b[0]);if(!Depot.ready())L.length=0;
    // which of the rooms that overlap is live: the nearest, with a little give so it doesn't flicker as you cross a corner
    const live=new Set(),isLive=d=>live.has(d);for(const[,d]of L.map(([r,d])=>[r-(d.sh&&!d.sh.dim?r<-8?99:1:0)+(d.sh?4:0),d]).sort((a,b)=>a[0]-b[0]))if(!d.plot.vs.some(isLive))live.add(d);for(const q of L)if(!isLive(q[1]))q[0]+=4;L.sort((a,b)=>a[0]-b[0]);const K=new Set(L.slice(0,this.MAX).map(q=>q[1]));for(const R of[...ROOMS,...this.GH])if(!K.has(R.door)&&R!==player.rm&&!(G.rob&&shopIn===R))this.clear(R);
    for(const R of[...ROOMS])if(K.has(R.door)&&!isLive(R.door)&&R!==player.rm){if(R.shut>G.time||R.staff&&(R.staff.state==='dead'||R.staff.rag))this.clear(R);else this.dim(R,1)}
    for(const R of[...this.GH])if(isLive(R.door)&&!this.other(R.door))this.dim(R,0);
    if(ROOMS.length+this.GH.length<this.MAX)for(const[,d]of L)if(K.has(d)&&!d.sh){try{const h=!isLive(d)||this.other(d);this.build(d);if(h)this.dim(d.sh,1)}catch(e){d.w=null;ERR.push('store '+e.message)}break}
    const m=L.find(q=>q[1].sh&&!q[1].sh.dim),n=player.rm||m&&m[1].sh||null;if(n!==this.navR)this.nav(n)},
  // people can find their way round inside, and in and out
  nav(R){if(this.old){const g=navs[this.old.k];if(g)for(const[n,v]of this.old.c)g[n]=v;this.old=null}this.navR=R;if(!R)return;const b=blocks[R.i][R.j],k=R.i*N+R.j,g=navOf(R.i,R.j),x0=b.x-STEP/2,z0=b.z-STEP/2,c=[],F=R.fr;for(let u=0;u<CN;u++){const x=x0+(u+.5)*CELL;if(Math.abs(x-R.x)>10)continue;for(let v=0;v<CN;v++){const z=z0+(v+.5)*CELL;if(Math.abs(z-R.z)>10)continue;const[a,e]=R.L(x,z);if(a<-R.hw+.05||a>R.hw-.05||e<R.zb+.05||e>F.face+1)continue;const way=Math.abs(a-F.dx)<.3&&e>3.2;if(e>4.5&&!way)continue;const n=u*CN+v;let s=0;if(!way)for(const q of R.sp.boxes)if(!q.y0&&q.h>.4&&x>q.x0-.3&&x<q.x1+.3&&z>q.z0-.3&&z<q.z1+.3){s=1;break}c.push([n,g[n]]);g[n]=s}}this.old={k,c}},
  // what you can see: from the street, rooms through their own windows. From inside one, only that one
  see(){const ALL=this.GH.length?[...ROOMS,...this.GH]:ROOMS;if(!ALL.length)return;const C=cam.position;let I=null;const at=R=>{const u=C.x-R.x,v=C.z-R.z;return[(u*R.C-v*R.Q)*R.M,u*R.Q+v*R.C]};for(const R of ROOMS){const[a,b]=R.cm=at(R);if(a>-R.hw-.1&&a<R.hw+.1&&b>R.zb-.1&&b<4.77&&C.y<R.H+.2&&(!I||R===player.rm))I=R}
    for(const R of ALL){const F=R.fr;if(R.dim)R.cm=at(R);const on=R===I||R.cm[1]>4.7&&(!I||outThere(I,R)),[ca,cb]=R.cm,sees=(x,z,m)=>{if(R===I)return true;const u=x-R.x,v=z-R.z,a=(u*R.C-v*R.Q)*R.M,b=u*R.Q+v*R.C;if(b>4.6)return true;const t=(cb-4.75)/(cb-b),q=ca+(a-ca)*t;return q>F.u[0]-m&&q<F.u[1]+m};R.mesh.visible=R.kit.visible=on;for(const q of R.gl)q.m.visible=on&&!q.off;for(const o of R.bits)o.visible=on&&sees(o.position.x,o.position.z,.15)&&!(o.isGroup&&R.items&&R.items.some(i=>i.g===o&&i.sold))}},
  step(dt){if((this.t-=dt)<0){this.t=.2;this.pick()}for(const R of ROOMS)if(R.mates.length)R.mates=R.mates.filter(p=>!p.removed);const s=shopIn;if(s&&s.fr){if(G.mode==='play'||G.mode==='ask'||G.mode==='shop')Keep.air(dt,s);if(!LF.sawStore){LF.sawStore=1;toast('Walk up to whoever is behind the counter to talk and buy')}}}};
{const s0=Feed.step;Feed.step=function(dt){s0.call(this,dt);try{Store.step(dt)}catch(e){if(!Store.er){Store.er=1;ERR.push('stores '+e.message)}}};
  const h0=hideFar;hideFar=function(p,dt){h0(p,dt);Store.see()};
  // no rain in the shop you're in, or the one you're nearest
  const r0=roofOver;roofOver=function(o){if(!Cellar.in&&ROOMS.length){let b=player.rm&&ROOMS.includes(player.rm)?player.rm:null,m=1e9;if(!b)for(const R of ROOMS){const d=Math.hypot(R.x-o.x,R.z-o.z);if(d<m){m=d;b=R}}if(b===player.rm||!SHOPS.some(s=>Math.hypot(s.x-o.x,s.z-o.z)<m))return ENV.uRoof.value.set(...b.box)}return r0(o)}}
// clothes fitting takes over the screen: close whatever conversation was open first
{const c0=closeTill;closeTill=function(){if(G.mode==='ask'&&Ask.keep){Ask.keep=0;shutAsk();return}return c0()}}
