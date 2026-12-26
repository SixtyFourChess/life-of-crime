// Taxis: somebody else at the wheel, following the line on the map while you sit back.
const nearLine=v=>{let b=0,d=1e9;for(let i=0;i<=N;i++){const e=Math.abs(lineAt(i)-v);if(e<d){d=e;b=lineAt(i)}}return b};
const Cab={pass:false,cabbie:null,wh:null,
  // a voice for whoever is in the seat next to you
  ghost(r){const g=this.g||(this.g={rig:{h:1.6},state:'car',pit:1,ghost:1});g.fem=/^w/.test(r.lk[0]);g.vc=MEV(g);g.x=G.car.x;g.z=G.car.z;g.y=G.car.y;g.sayT=0;return g},
  wheel(c,dt){if(G.wantOut)return{f:0,s:0,jump:true};const a=this.wh||(this.wh={dev:0,ft:0,rev:0,stuck:0}),S=stars();
    // follow the line on the map, run from the cops, or just cruise
    let T=null,n=null;if(Gps.path&&Gps.path.length>1){const L=Gps.path;let i=1;while(i<L.length-1&&dist(c,L[i])<11)i++;T=L[i];n=L[i+1]||null;a.road=null}
    else{if(!a.road||dist(c,a.road)<13||a.roadT<G.time){a.roadT=G.time+22;const L=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const q=nodeP(i,j),d=dist(q,c);if(d>25&&d<STEP*1.35&&Math.min(Math.abs(q.x-c.x),Math.abs(q.z-c.z))<16)L.push([q,(S&&Heat.z?dist(q,Heat.z):0)-Math.abs(angd(c.h,Math.atan2(q.x-c.x,q.z-c.z)))*22+R(18)])}L.sort((p,q)=>q[1]-p[1]);a.road=L.length?L[0][0]:nodeP(5,5)}T=a.road}
    // never cut across a block: get to the corner first
    if(Math.abs(T.x-c.x)>13&&Math.abs(T.z-c.z)>13){let X=0,Z=0,bx=1e9,bz=1e9;for(let i=0;i<=N;i++){const e=Math.abs(lineAt(i)-c.x),f=Math.abs(lineAt(i)-c.z);if(e<bx){bx=e;X=lineAt(i)}if(f<bz){bz=f;Z=lineAt(i)}}const q=n||T,on=bx<9&&bz<9?Math.abs(Math.sin(c.h))<.7?0:1:bx<bz?0:1;n={x:T.x,z:T.z};T=on?{x:Math.abs(T.x-c.x)<STEP*.6&&!Gps.path?T.x:nearLine(T.x),z:Z}:{x:X,z:nearLine(T.z)}}
    const l=dist(c,T),end=!n&&Gps.path,v=c.speed,f=c.fwd;let vmax=S?30:G.job&&G.job.t!==null?26:17;if(end)vmax=Math.min(vmax,Math.sqrt(2*7*Math.max(0,l-5)));else{const h1=Math.atan2(T.x-c.x,T.z-c.z),h2=n?Math.atan2(n.x-T.x,n.z-T.z):h1;if(Math.abs(angd(h1,h2))>.6)vmax=Math.min(vmax,Math.sqrt(75+2*9*Math.max(0,l-13)))}
    // keep to the right-hand side of the road
    const w0=Math.atan2(T.x-c.x,T.z-c.z),side=l>24?-2.6*SD:0,tx=T.x-Math.cos(w0)*side,tz=T.z+Math.sin(w0)*side,want=Math.atan2(tx-c.x,tz-c.z),D=7+v*.85;if((a.ft-=dt)<0){a.ft=.08;let best=-1e9;for(const e of[0,.14,-.14,.3,-.3,.55,-.55,.9,-.9]){const m=feel(c,c.h+cl(angd(c.h,want),-1.1,1.1)+e,D),s=Math.min(m,D)-Math.abs(e)*4.4;if(s>best){best=s;a.dev=e;a.room=m}if(!e&&m>=D)break}}
    if((a.room??99)<D*.75)vmax=Math.min(vmax,4+(a.room||0)*.9);const t=angd(c.h,want+a.dev);if(end&&l<6)return{f:f>1?-1:0,s:0,jump:f<=1};if(a.rev>0){a.rev-=dt;return{f:-1,s:Math.sign(t||1),jump:false}}
    if((a.pt=(a.pt||0)+dt)>1.1){const m=a.px===undefined?9:Math.hypot(c.x-a.px,c.z-a.pz);a.pt=0;a.px=c.x;a.pz=c.z;if(m<1.3&&vmax>2.5){a.rev=R(.9,1.6);a.dev=0}}const over=f>vmax+1;return{f:over?(f>vmax+4?-1:0):1,s:-cl(t*2.4,-1,1),jump:Math.abs(t)>1.3&&f>12}}};
