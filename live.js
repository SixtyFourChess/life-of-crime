// Ties the new life together: one step for everything above, and the X button that does whatever makes sense.
function stepLive(dt){if(G.mode==='down'){return}stepTurf(dt);stepNerve(dt);stepDuty(dt);Loan.step();Rob.step(dt);Bag.step(dt);stepCrew(dt);stepCaps(dt);stepStash();stepBomb(dt);stepEvents(dt);stepGhost(dt);stepStory(dt);stepCalls(dt);stepFun(dt);Night.step(dt);Dates.step(dt);Mind.step(dt);Fit.step(dt);Chat.step(dt);Near.step();Lot.step(dt);Bank.step(dt);Storm.step(dt);Dogs.step(dt);Feed.step(dt);Ride.step(dt);Mask.step(dt);if((boxT-=dt)<0){boxT=1.3;boxed=Cellar.in||G.car||G.fly||G.chute||player.swim?null:wayOut()}
  if(Crew.ride.length&&!G.car&&!G.fly&&!G.entering&&!player.rag&&G.mode==='play')allOut();
  if((stepLive.t=(stepLive.t||0)+dt)>10){stepLive.t=0;const n=incomeOf();if(n&&!(LF.till>=n*45))LF.till=Math.min((LF.till||0)+n/6,n*45)}}
// ---------------------------------------------------------------- X: cuff, tie, lock up, sell, talk
// dropped into a yard with no way out? You can climb over to the street
const PQ=new Int32Array(3400),PS=new Set();let boxed=null,boxT=0;
function wayOut(){const S=N*CN,a=cellOf(player.x),b=cellOf(player.z);if(a<1||b<1||a>=S-1||b>=S-1||shutAt(a,b))return null;PS.clear();let h=0,t=0;PQ[t++]=a*S+b;PS.add(a*S+b);while(h<t){const n=PQ[h++],c=n/S|0,d=n%S;for(let k=0;k<4;k++){const u=c+DU[k],v=d+DV[k],m=u*S+v;if(PS.has(m)||shutAt(u,v))continue;if(t>=3300||u<1||v<1||u>=S-1||v>=S-1)return null;PS.add(m);PQ[t++]=m}}
  const B=blocks[blockAt(player.x)][blockAt(player.z)];let best=null,bd=1e9;for(let q=0;q<48;q++){const e=q*Math.PI/24,x=B.x+cl(Math.sin(e)*34,-24,24),z=B.z+cl(Math.cos(e)*34,-24,24),D=Math.hypot(x-player.x,z-player.z);if(D<bd&&!shut(x,z)&&groundY(x,z)>-.2){bd=D;best={x,z}}}return best}
function overWall(q){fade(1,.35);setTimeout(()=>{player.x=q.x;player.z=q.z;player.y=groundY(q.x,q.z);player.wx=player.wz=0;boxed=null;fade(0,.5);toast('Over the wall')},420)}
function ctxX(){if(G.mode!=='play'||G.car||G.fly||G.chute||player.busy||G.held||G.lift||player.swim)return null;const a=arrestable();if(a)return['cuff them',()=>cuff(a)];{const q=Near.q;if(q&&q.atm&&T0().strap&&!Bank.rope&&Bank.carBy(q.atm))return['hook it to the car',()=>Bank.hook(q.atm)]}
  const c=people.find(p=>p.cap&&p.cap.lead&&!p.rag&&dist(p,player)<3.2&&p.state!=='dead');if(c&&!c.cap.J){if(Cellar.in)return['chain them up',()=>Cellar.chain(c)];if(cellHere())return['take them down to the basement',()=>Cellar.go({prop:shopIn.type})];if(dist(c,player)<1.7&&!(G.job&&c.cap.job===G.job))return['let them go',()=>{untie(c);toast('You let them go')}]}
  {const q=chokeable();if(q)return['choke them out',()=>choke(q)]}{const q=pocketsNear();if(q)return['go through their pockets',()=>frisk(q)]}const t=tieable();if(t)return[LF.ties?`tie them up (${LF.ties} ties)`:'tie them up (no zip ties)',()=>tieUp(t)];const b=buyerNear();if(b&&!G.duty&&!stars())return['offer drugs',()=>pitchTo(b),1];{const s=atSpot();if(s)return s}if(boxed&&!Cellar.in){const q=boxed;return['climb over the wall',()=>overWall(q)]}return null}
function useX(){if(G.car&&Ride.st===2)return Ride.skip();const c=ctxX();if(c)c[1]()}
// who's in the chair in front of you
const seatHeld=()=>Cellar.seat();
function useHome(s){if(s.part==='door')return buyHome(s.prop);if(s.part==='bed')return sleepIt();if(s.part==='stash')return openStash();if(s.part==='hatch')return Cellar.go(s);const p=seatHeld();if(p)grill(p)}
const homeHint=(s,K)=>s.part==='door'?`${K}  buy this ${ROOMN[s.prop].toLowerCase()} for ${money(HPRICE[s.prop])}`:s.part==='bed'?`${K}  sleep, heal and save`:s.part==='stash'?`${K}  open your stash`:s.part==='hatch'?`${K}  ${G.held?'take them down':'go down'} to the basement`:'';
// ---------------------------------------------------------------- start again with nothing, not even a record
function newLife(b){if(!b.sure){b.sure=1;const t=b.textContent;b.textContent='Wipe everything? Tap again';setTimeout(()=>{b.sure=0;b.textContent=t},3500);return}G.wiped=1;try{for(const k of['bountybay2','bountybay1'])localStorage.removeItem(k)}catch(e){}try{window.name=''}catch(e){}location.reload()}
$('fresh').onclick=e=>newLife(e.currentTarget);$('fresh2').onclick=e=>newLife(e.currentTarget);$('fresh').hidden=!(G.best||G.jobs||G.cash||LF.k||LF.c);
function hello(){if(!LF.hi){LF.hi=1;setTimeout(()=>{ping('Mum',`Did you land ok? Eat something. And find a proper job in ${LAND.name}, please. Love you.`,'Work')},2600);setTimeout(()=>{ping('City Police','We\'re recruiting. Clean record required. Apply at the front desk.','Work')},9000);setTimeout(()=>{ping('Unknown number','Guns, drugs, masks. A door with no sign on it. It\'s on your map.','Maps')},16000);save()}}
// everything has arrived
// (nothing may start until the last script has run: this one is only halfway down the list)
addEventListener('DOMContentLoaded',()=>{window.BOOT=true;$('load').hidden=true;$('play').hidden=false;$('restyle').hidden=!Me.known;$('cops0').hidden=$('god0').hidden=false});
