// God mode, for trying things out. Nothing hurts you, you never tire, and the car you're in doesn't break and you never run out of money. The police can still arrest you
const God={on:false,
  label(){for(const k of['god','god0'])$(k).textContent='God mode: '+(this.on?'On':'Off');$('godOn').hidden=!this.on},
  set(on){this.on=on;shownCash=G.cash;this.label();try{localStorage.setItem('bountybay-god',on?1:0)}catch(e){}if(on&&player.state!=='dead'){player.heal();Inj.fix();this.step()}},
  step(){const p=player;if(!this.on||p.state==='dead')return;p.hp=Math.max(p.hp,100);p.bleed=0;Kit.st=100;Kit.tired=false}};
{const h0=hurt;hurt=function(p,...a){if(God.on&&p===player&&p.state!=='dead')return;return h0(p,...a)};
  const c0=hurtCar;hurtCar=function(c,...a){if(God.on&&c===G.car)return;return c0(c,...a)};
  // the last word, in case something gets past the rest
  const l0=lose;lose=function(why){if(God.on&&why==='WASTED'&&player.state!=='dead'){player.hp=100;return}return l0(why)};
  const f0=Feed.step;Feed.step=function(dt){f0.call(this,dt);God.step()}}
try{God.on=localStorage.getItem('bountybay-god')==='1'}catch(e){}
God.label();for(const k of['god','god0'])$(k).onclick=()=>God.set(!God.on);

// The money. What you really have sits underneath: spending doesn't touch it, earnings still add to it, and that's what gets saved
{const INF=999999999;let own=G.cash||0;
  Object.defineProperty(G,'cash',{configurable:true,enumerable:true,get(){return God.on?INF:own},set(v){if(!God.on)own=v;else if(v>INF)own+=v-INF}});
  Object.defineProperty(G,'real',{configurable:true,get(){return own}});if(God.on)shownCash=INF}
