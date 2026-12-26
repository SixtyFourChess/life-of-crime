// Buses, built from flat panels: a double decker for London, single deckers for New York and Seoul.
if(LAND.bus){const two=LAND.bus.deck===2,L=4.2,W=1.2,H=two?4.22:3.02,P=[],Nn=[],U=[],I=[],C=k=>[(k*64+32)/512,32/512];
  // little squares of one colour each: paint, glass, black, headlight, tail light, seat cloth, grey, stripe; then the signs
  const cell={paint:C(0),glass:C(1),dark:C(2),head:C(3),tail:C(4),seat:C(5),grey:C(6),stripe:C(7)},stripe={us:'#1d4f9c',uk:'#8f0d0a',kr:'#e8ecef'}[LANDID]||'#f0ece2';
  const cv=()=>{const c=document.createElement('canvas');c.width=c.height=512;return[c,c.getContext('2d')]},[ca,x]=cv(),[cb,m]=cv();
  x.fillStyle='#fff';x.fillRect(0,0,512,512);m.fillStyle='#000';m.fillRect(0,0,512,512);
  [['#fff','#f00'],['#111','#0f0'],['#0c0d0f','#000'],['#f4f6ff','#00f'],['#b01010','#00005a'],[{us:'#2b5fa8',uk:'#7a1c2a',kr:'#3a7a5a'}[LANDID]||'#3a4a6a','#000'],['#6a6f74','#000'],[stripe,'#000']].forEach(([a,b],i)=>{x.fillStyle=a;x.fillRect(i*64,0,64,64);m.fillStyle=b;m.fillRect(i*64,0,64,64)});
  const T=new T3.CanvasTexture(ca),M=new T3.CanvasTexture(cb),paint=()=>{x.fillStyle='#07080a';x.fillRect(0,64,512,72);x.fillStyle='#ffb52e';x.font='700 54px Barlow,"Black Han Sans","Malgun Gothic","Noto Sans KR",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText({us:'M34  MIDTOWN',uk:'24  CAMDEN TOWN',kr:'143  강남역'}[LANDID]||LAND.bus.t,256,102,480);
    const g=x.createLinearGradient(0,0,512,0);g.addColorStop(0,'#0f2c46');g.addColorStop(1,'#1a9bb0');x.fillStyle=g;x.fillRect(0,140,512,100);x.fillStyle='#ffd35a';x.font='58px Bungee,Arial,sans-serif';x.fillText('FLY VICE AIR',256,194,480);T.needsUpdate=true};paint();
  if(document.fonts)Promise.all([document.fonts.load('58px Bungee'),document.fonts.load('700 54px Barlow')]).then(paint).catch(()=>0);
  T.colorSpace=T3.SRGBColorSpace;T.anisotropy=8;for(const t of[T,M])t.flipY=false;
  const quad=(a,b,c,d,uv)=>{const o=P.length/3,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2],n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],l=Math.hypot(...n)||1;for(const p of[a,b,c,d]){P.push(...p);Nn.push(n[0]/l,n[1]/l,n[2]/l)}
    if(uv.length===2)for(let i=0;i<4;i++)U.push(...uv);else U.push(uv[0],uv[3],uv[2],uv[3],uv[2],uv[1],uv[0],uv[1]);I.push(o,o+1,o+2,o,o+2,o+3)};
  const box=(x0,x1,y0,y1,z0,z1,c)=>{quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],c);quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],c);quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],c);quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],c);quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],c)};
  // the outline seen from above, corners taken off
  const ring=(i)=>[[W-i,-L+.14+i],[W-i,L-.22-i],[W-.22-i,L-i],[-W+.22+i,L-i],[-W+i,L-.22-i],[-W+i,-L+.14+i],[-W+.14+i,-L+i],[W-.14-i,-L+i]];
  const wall=(k,y0,y1,c,i0=0,i1=0,t0=0,t1=1)=>{const a=ring(i0),b=ring(i1),j=(k+1)%8,at=(r,t)=>[lerp(r[k][0],r[j][0],t),lerp(r[k][1],r[j][1],t)],p=at(a,t0),q=at(a,t1),u=at(b,t0),v=at(b,t1);quad([q[0],y0,q[1]],[p[0],y0,p[1]],[u[0],y1,u[1]],[v[0],y1,v[1]],c)};
  const y0=.32,w0=1.12,w1=2.3,all=[0,1,2,3,4,5,6,7],solid=(a,b,c,i0,i1)=>{for(const k of all)wall(k,a,b,c,i0,i1)};
  solid(y0,.5,cell.dark);solid(.5,.98,cell.paint);solid(.98,w0,LANDID==='uk'?cell.paint:cell.stripe);
  const glaze=(a,b,n)=>{for(const k of[1,2,3])wall(k,a,b,cell.glass);for(const k of[5,7])wall(k,a,b,cell.paint);wall(6,a,b,cell.paint,0,0,0,.14);wall(6,a,b,cell.glass,0,0,.14,.86);wall(6,a,b,cell.paint,0,0,.86,1);for(const k of[0,4])for(let i=0;i<n;i++){const e=.045/n*2.2;wall(k,a,b,cell.dark,0,0,i/n,i/n+e);wall(k,a,b,cell.glass,0,0,i/n+e,(i+1)/n-e);wall(k,a,b,cell.dark,0,0,(i+1)/n-e,(i+1)/n)}};
  glaze(w0,w1,6);if(two){solid(w1,2.72,cell.paint);glaze(2.72,3.72,6);solid(3.72,H-.24,cell.paint)}else solid(w1,H-.24,cell.paint);
  solid(H-.24,H-.07,cell.paint,0,.07);solid(H-.07,H,cell.paint,.07,.26);{const r=ring(.26);quad([r[0][0],H,r[1][1]],[r[1][0],H,r[0][1]].map((v,i)=>v),[r[5][0],H,r[5][1]],[r[4][0],H,r[4][1]],cell.paint);quad([W-.48,H,L-.26],[W-.26,H,L-.48],[-W+.26,H,L-.48],[-W+.48,H,L-.26],cell.paint)}
  // floor, stairs of seats, a rail
  quad([-W+.02,.46,L-.3],[W-.02,.46,L-.3],[W-.02,.46,-L+.1],[-W+.02,.46,-L+.1],cell.grey);const rows=(y,z0,z1)=>{for(let z=z0;z<z1;z+=.92)for(const s of[-1,1]){const a=s>0?.3:-1.1,b=s>0?1.1:-.3;box(a,b,y,y+.44,z,z+.44,cell.seat);box(a,b,y+.44,y+.98,z-.05,z+.07,cell.seat)}};rows(.46,-3.7,1.9);
  if(two){box(-W+.03,W-.03,2.4,2.5,-L+.1,L-.5,cell.grey);rows(2.5,-3.7,3.2)}
  // arches, lamps, signs, mirrors, bumpers
  for(const s of[-1,1])for(const z of[2.2,-2.3])for(let i=0;i<14;i++){const f=t=>{const a=t/14*Math.PI*2;return[Math.max(.3,.47+Math.sin(a)*.6),z+Math.cos(a)*.6]},[ya,za]=f(i),[yb,zb]=f(i+1),X=s*(W+.008);s>0?quad([X,yb,zb],[X,ya,za],[X,.47,z],[X,.47,z],cell.dark):quad([X,ya,za],[X,yb,zb],[X,.47,z],[X,.47,z],cell.dark)}
  const front=(a,b,y,yy,c,z=L+.006)=>quad([a,y,z],[b,y,z],[b,yy,z],[a,yy,z],c),rear=(a,b,y,yy,c)=>quad([b,y,-L-.006],[a,y,-L-.006],[a,yy,-L-.006],[b,yy,-L-.006],c);
  for(const s of[-1,1]){const q=[s*.94,s*.62].sort((a,b)=>a-b),r=[s*1.02,s*.84].sort((a,b)=>a-b);front(...q,.62,.84,cell.head);rear(...r,.7,1.02,cell.tail);if(two)rear(...r,2.42,2.58,cell.tail);box(s>0?W+.02:-W-.2,s>0?W+.2:-W-.02,1.72,2.12,L-.12,L-.02,cell.dark)}
  box(-W+.12,W-.12,.34,.52,L-.05,L+.07,cell.dark);box(-W+.1,W-.1,.34,.52,-L-.07,-L+.05,cell.dark);
  const sign=[0,64/512,1,136/512],ad=[0,140/512,1,240/512],sy=two?[2.38,2.66]:[2.38,2.7];front(-.86,.86,...sy,sign);rear(-.6,.6,...sy,sign);
  {const X=W+.007,a=[1.45,-1.55],y=two?[2.36,2.7]:[.55,.95],z=two?[2.2,-2.2]:a;quad([X,y[0],z[0]],[X,y[0],z[1]],[X,y[1],z[1]],[X,y[1],z[0]],ad);quad([-X,y[0],z[1]],[-X,y[0],z[0]],[-X,y[1],z[0]],[-X,y[1],z[1]],ad)}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T3.BufferAttribute(new Float32Array(Nn),3));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array(U),2));g.setIndex(new T3.BufferAttribute(new Uint16Array(I),1));g.computeBoundingBox();g.computeBoundingSphere();
  carGeo.bus=g;carTex.bus={map:T,mask:M};CARS.bus={w:[[W-.05,.47,2.2,.47,.28],[W-.05,.47,-2.3,.47,.28]]};
  RIDES.bus={m:'bus',L,W,top:H,hood:H-.1,cab:[-L+.05,L-.05],h:[22,7,1.5],rim:'D',rr:.27,in:[1.2,1,1,0,.45,3.12],clip:-.3,seat:[-.43*SD,.95,3.1],paint:LAND.bus.paint,bus:two?2:1};
  DOOR.bus={o:[[2.98,.4],[3.9,.4],[3.9,2.24],[2.98,2.24]],x:.85,ix:9,hy:1.25}}
