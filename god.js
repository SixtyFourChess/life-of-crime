// God mode, for trying things out. Nothing hurts you, you never tire, and the car you're in doesn't break. The police can still arrest you
const God={on:false,
  label(){for(const k of['god','god0'])$(k).textContent='God mode: '+(this.on?'On':'Off');$('godOn').hidden=!this.on},
  set(on){this.on=on;this.label();try{localStorage.setItem('bountybay-god',on?1:0)}catch(e){}if(on&&player.state!=='dead'){player.heal();Inj.fix();this.step()}},
  step(){const p=player;if(!this.on||p.state==='dead')return;p.hp=Math.max(p.hp,100);p.bleed=0;Kit.st=100;Kit.tired=false}};
{const h0=hurt;hurt=function(p,...a){if(God.on&&p===player&&p.state!=='dead')return;return h0(p,...a)};
  const c0=hurtCar;hurtCar=function(c,...a){if(God.on&&c===G.car)return;return c0(c,...a)};
  // the last word, in case something gets past the rest
  const l0=lose;lose=function(why){if(God.on&&why==='WASTED'&&player.state!=='dead'){player.hp=100;return}return l0(why)};
  const f0=Feed.step;Feed.step=function(dt){f0.call(this,dt);God.step()}}
try{God.on=localStorage.getItem('bountybay-god')==='1'}catch(e){}
God.label();for(const k of['god','god0'])$(k).onclick=()=>God.set(!God.on);

// Infinite money. What you really have sits underneath: spending doesn't touch it, earnings still add to it, and that's what gets saved
const Rich={on:false,INF:999999999,own:G.cash||0,
  label(){for(const k of['rich','rich0'])$(k).textContent='Infinite money: '+(this.on?'On':'Off')},
  set(on){this.on=on;shownCash=G.cash;this.label();try{localStorage.setItem('bountybay-rich',on?1:0)}catch(e){}}};
Object.defineProperty(G,'cash',{configurable:true,enumerable:true,get(){return Rich.on?Rich.INF:Rich.own},set(v){if(!Rich.on)Rich.own=v;else if(v>Rich.INF)Rich.own+=v-Rich.INF}});
Object.defineProperty(G,'real',{configurable:true,get(){return Rich.own}});
try{Rich.on=localStorage.getItem('bountybay-rich')!=='0'}catch(e){}
if(Rich.on)shownCash=G.cash;Rich.label();for(const k of['rich','rich0'])$(k).onclick=()=>Rich.set(!Rich.on);