// Walk up to whoever is behind the counter, press the shop button, buy what you want.
const Till={s:null,c:null,t:0,cx:null};
const RANK=[0,1,1,3,3,4,4,8.5,10,2,2,5,5,6,6,7,7,9];
// what goes on the list right now: each gun, or its ammo once it's yours
const onShow=s=>{const L=goodsOf(s);if(!L||s.type!=='guns')return L;return L.map((q,i)=>[q,RANK[i]??i]).filter(([q])=>q.own?!(G.own[q.own]&&L.some(z=>z.need===q.own)):q.need?G.own[q.need]:true).sort((a,b)=>a[1]-b[1]).map(q=>q[0])};
// the clerk you could be talking to right now
function clerkNear(){const s=shopIn;if(!s||G.car||player.busy||G.held||G.lift||!goodsOf(s))return null;const c=clerkOf(s);if(!c||c.rag||c.state!=='life'||!c.todo||c.todo.n!=='clerk')return null;const d=dist(c,player),[X,Z]=s.L(player.x,player.z);return d<(s.type==='guns'?3.1:3.3)?c:null}
// can you have it, and if not, why
function deal(q){if(q.own&&G.own[q.own]||q.one&&G.tune[q.one])return['Owned',0];if(q.need&&!G.own[q.need])return['Need the gun',0];if(q.vest&&G.vest>=100)return['Wearing one',0];if(G.cash<q.c)return[money(q.c),0,1];return[money(q.c),1]}
function openTill(){const c=clerkNear();if(!c)return;const s=shopIn;if(s.type==='guns')return openMarket(c);if(Mask.on){c.sayT=0;speak(c,'nomask');shot(c,'shrug');return toast('They won\'t serve you with a mask on','crime')}G.mode='shop';Object.assign(Till,{s,c,t:0});fire=aimHeld=false;aimT=0;for(const k in keys)keys[k]=false;G.sneak=false;G.swing=null;if(document.pointerLockElement)document.exitPointerLock();
  $('shopN').textContent=s.name;$('shop').hidden=false;document.body.classList.add('shopping');$('shopRob').hidden=!(G.wi&&s.type!=='guns');fillTill();c.sayT=0;speak(c,'shop');player.play('nod',1,0,true);Snd.click()}
function fillTill(){const L=$('stock');L.innerHTML='';Till.list=onShow(Till.s);Till.list.forEach((q,i)=>{const b=document.createElement('button');b.innerHTML=`<kbd>${i<9?i+1:i===9?0:''}</kbd><span></span><i></i>`;b.onclick=()=>{buy(i);b.blur()};L.append(b)});stockUp()}
function stockUp(){set('shopCash',money(G.cash));[...$('stock').children].forEach((b,i)=>{const q=Till.list[i],[t,ok,poor]=deal(q);b.children[1].textContent=q.n+(q.med?`  (you have ${G.meds})`:q.need&&G.own[q.need]?`  (you have ${G.ammo[q.need]+G.clip[q.need]})`:'');b.children[2].textContent=t;b.disabled=!ok;b.classList.toggle('poor',!!poor)})}
function buy(i){const s=Till.s,q=s&&Till.list[i];if(G.mode!=='shop'||!q)return;const[,ok,poor]=deal(q);if(!ok){Snd.no();if(poor){shot(Till.c,'shrug');speak(Till.c,'poor')}return}
  G.cash-=q.c;Bag.buy(q);Snd.till();toast(`${q.n}  -${money(q.c)}`,'cash');player.play('use',1.6,.1,true);shot(Till.c,'nod');speak(Till.c,'thanks',.6);save();if(G.mode==='shop'){onShow(s).length!==Till.list.length||onShow(s).some((z,k)=>z!==Till.list[k])?fillTill():stockUp()}}
function closeTill(){if(G.mode!=='shop')return;$('shop').hidden=true;document.body.classList.remove('shopping');Till.s=null;Till.cx=null;G.mode='play';for(const k in keys)keys[k]=false;lock()}
function robTill(){const c=Till.c,s=Till.s;closeTill();if(c&&c.state==='life'&&!c.rag){c.state='hands';c.t=16;speak(c,'gun');aimT=1.2}const P=s&&s.place;if(P&&P.ready<=G.time){if(dist(P,player)<P.r)robPlace(P);else toast('Get closer to the till')}else toast('Till is empty')}
// the world waits, but the two of you don't turn to stone
function shopTick(dt){const c=Till.c,p=player;Till.t+=dt;if(!c)return;p.turn(Math.atan2(c.x-p.x,c.z-p.z),8,dt);c.turn(Math.atan2(p.x-c.x,p.z-c.z),8,dt);p.sp=damp(p.sp,0,12,dt);p.wx=p.wz=0;p.aim=damp(p.aim,0,12,dt);p.guard=0;p.lookY=Math.atan2(c.x-p.x,c.z-p.z);p.lookP=0;c.lookY=Math.atan2(p.x-c.x,p.z-c.z);p.animate(dt);c.animate(dt);Talk.step()}
// over your shoulder, with the clerk off to the side the panel isn't on
function shopCamera(dt){const c=Till.c,p=player,h=Math.atan2(c.x-p.x,c.z-p.z),wide=innerWidth>760,y=p.y+1.72,at=s=>[p.x-Math.sin(h)*.85+Math.cos(h)*.98*s,p.z-Math.cos(h)*.85-Math.sin(h)*.98*s];
  // whichever shoulder has room behind it, so neither the wall nor your own back is in the way
  if(Till.who!==c||!Till.cx){Till.who=c;const room=s=>{const q=at(s),e=V(q[0]-p.x,0,q[1]-p.z),n=e.length();return rayWorld({x:p.x,y,z:p.z},e.divideScalar(n),n+.3)-.25};Till.side=room(1)>=1.1||room(1)>=room(-1)?1:-1}
  const[X,Z]=at(Till.side);const o={x:p.x,y,z:p.z},v=V(X-p.x,0,Z-p.z),l=v.length();v.divideScalar(l);const m=Math.max(.3,Math.min(l,rayWorld(o,v,l+.3)-.25)),q=Till.cx||(Till.cx=cam.position.clone()),k=1-Math.exp(-7*dt);q.x+=(p.x+v.x*m-q.x)*k;q.y+=(y-q.y)*k;q.z+=(p.z+v.z*m-q.z)*k;cam.position.copy(q);
  const tx=c.x,tz=c.z,ty=c.y+(wide?1.4:.95),a=Math.atan2(tx-q.x,tz-q.z)-(wide?.3:0),b=Math.atan2(ty-q.y,Math.hypot(tx-q.x,tz-q.z));yaw+=angd(yaw,a)*k;pitch=lerp(pitch,b,k);const d=V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));cam.lookAt(q.x+d.x,q.y+d.y,q.z+d.z);p.rig.Head.scale.setScalar(1);p.root.visible=true;cam.fov=damp(cam.fov,56,8,dt);cam.updateProjectionMatrix();sunAt(q.x+d.x*22,q.z+d.z*22)}
$('shopX').onclick=closeTill;$('shopRob').onclick=robTill;
