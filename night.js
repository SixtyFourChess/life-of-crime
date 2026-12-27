// After dark. The streets empty out, and somebody is keeping a file on everything you've left lying about.
const isNight=()=>Sky.hour>=21||Sky.hour<5,dayK=()=>cl((Sky.hour-5.5)/2.5,0,1)*cl((22.5-Sky.hour)/3,0,1);
// how full the pavements should be right now, against a normal afternoon
const streetK=()=>lerp(.3*(1-.35*Night.fear()),1.22,dayK());
const NIGHTN=['The Lamplighter','The Quiet One','The Last Bus','The Shadow on Sixth','The Night Clerk','The Streetlight Killer'],HOWN={hands:'bare hands',Knife:'a knife',car:'a car',taken:'nobody knows',Silenced:'a silenced gun'};
const Night={
  rec:()=>LF.night||(LF.night={on:0,k:0,case:0,name:null,how:[],hid:0,best:0}),fear:()=>Math.min(1,(LF.night?LF.night.k:0)/14),
  lone(p){for(const q of people)if(q!==p&&q.kind==='civ'&&q.state!=='dead'&&!q.ko&&!q.cap&&!q.clerk&&dist(q,p)<17)return false;return true},
  // someone on their own, a street or two away
  pick(){const ok=p=>p.kind==='civ'&&!p.job&&!p.clerk&&!p.team&&!p.cap&&!p.ko&&p.state==='walk'&&dist(p,player)>26&&dist(p,player)<100;let L=people.filter(p=>ok(p)&&this.lone(p));if(!L.length){for(let i=0;i<8;i++){const n=spawnCiv();if(n&&dist(n,player)>26&&this.lone(n))return n}L=people.filter(ok)}return L.length?any(L):null},
  // the investigation. It climbs when you're sloppy and cools when you're not
  heatUp(n,why){if(G.nocops&&n>0)return;if(n>0&&Mask.hid())n*=.4;const N=this.rec(),b=N.case;N.case=cl(N.case+n,0,100);if(b<35&&N.case>=35)setTimeout(()=>ping('News',`Police say the ${N.k>1?'killings are':'killing is'} being treated as one case. Don't walk home alone.`),2500);if(b<70&&N.case>=70)setTimeout(()=>ping('News','A detective from out of town has taken over. She says she already has a description.'),2500);if(N.case>=100){N.case=48;setTimeout(()=>{if(G.mode==='down')return;big('THEY KNOW IT\'S YOU','Someone put the pieces together','bad');if(!Cellar.in){crime('Wanted for murder',0,.1);ring(12,'A detective','Wanted for murder')}else ring(8,'A detective','Wanted for murder')},3000)}save()},
  found(p){this.heatUp(7);if(!(this.fT>G.time)){this.fT=G.time+30;toast('Somebody found a body. The case is getting warmer','crime')}},
  unseen(name){},
  hid(taken){const J=G.job;this.rec().hid++;if(J&&J.type==='hunt'){if(J.step<1){J.step=1;J.clean=!J.run&&!stars()}J.hidden=1;if(taken)J.how='taken';setTimeout(()=>{if(G.job===J)endJob(true,taken?'They were never seen again':'No body, no case')},900)}},
  step(dt){const N=LF.night;if(!N)return;N.case=Math.max(0,N.case-dt/55);}};
