// Where a sound happens matters as much as what it is: echoes off the buildings, walls in the way, and the time it takes to reach you.
const Space={t:0,wall:0,tall:0,deafT:0,k:0,
  // how much of each sound the street throws back
  E:{pistol:1,revolver:1,smg:.8,rifle:1.1,sniper:1.3,shotgun:1.1,boom:1.2,boom2:1,crash:.7,debris:.45,glassbig:.55,glass:.4,horn:.6,yell:.6,oof:.3,bark:.6,carshut:.35,caropen:.2,clang:.4,scrape:.35,thunder:.9,church:.7,whoop:.6,skid:.3,step:.1,stepin:.16,punch:.12,fall:.2,wail:.34,yelp:.34,hilo:.34,heli:.12,rev:.4},
  GUN:/^(pistol|revolver|smg|rifle|sniper|shotgun)$/,FARS:/^(pistol|revolver|smg|rifle|sniper|shotgun|boom|boom2|crash|glassbig|debris)$/,
  // an echo made from scratch: a few hard slaps from the walls, then a wash that gets duller as it dies
  ir(c,len,slaps,dull,wash){const n=Math.floor(c.sampleRate*len),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const t=i/c.sampleRate,q=Math.exp(-t*6.9/len),a=cl(dull*Math.exp(-t*2.2/len),.015,1);y+=((Math.random()*2-1)-y)*a;d[i]=y*q*wash*cl(t/.03,0,1)/Math.sqrt(a)}
      for(const[t0,g]of slaps){const s=Math.floor((t0+(ch?.0043:0)*Math.sin(t0*91))*c.sampleRate),w=Math.floor(c.sampleRate*.007);let z=0;for(let i=0;i<w&&s+i<n;i++){z+=((Math.random()*2-1)-z)*.45;d[s+i]+=z*g*(1-i/w)*(ch===Math.round(t0*100)%2?1:.55)}}}return b},
  init(S){const c=S.ctx;this.S=S;const mk=(b,hp)=>{const i=c.createGain(),v=c.createConvolver(),h=c.createBiquadFilter(),o=c.createGain();h.type='highpass';h.frequency.value=hp;v.buffer=b;i.connect(h);h.connect(v);v.connect(o);o.connect(S.wf);o.gain.value=0;return{i,o}};
    this.street=mk(this.ir(c,2.1,[[.055,1.5],[.092,1.1],[.143,1.2],[.21,.8],[.31,.6],[.46,.35]],.5,.34),140);this.room=mk(this.ir(c,.42,[[.008,1.2],[.013,1],[.021,.9],[.034,.6]],.75,.5),90)},
  // every loud thing also goes into the echo
  send(k,g){const e=this.E[k];if(!this.street||!e)return;const c=this.S.ctx,q=c.createGain();q.gain.value=e;g.connect(q);q.connect(this.street.i);q.connect(this.room.i)},
  hid(x,z){const E=this.S.ear;if(G.fly||Math.hypot(x-E.x,z-E.z)<5)return false;return!clear({x:E.x,z:E.z},{x,z},Math.max(1.2,E.y),1.6)},
  late(k,d){return this.FARS.test(k)&&d>20?Math.min(1.2,d/343):0},
  step(dt){const S=this.S;if(!S||!this.street)return;if((this.t-=dt)<0){this.t=.4;const E=S.ear,o={x:E.x,y:Math.max(1.5,E.y),z:E.z};let n=0,h=0;if(E.x<1500&&E.y<60)for(let i=0;i<8;i++){const a=i*.7854,d=rayWorld(o,{x:Math.sin(a),y:0,z:Math.cos(a)},45);if(d<44){n+=1-d/60;if(rayWorld({x:o.x,y:16,z:o.z},{x:Math.sin(a),y:0,z:Math.cos(a)},45)<44)h++}}this.wall=n/8;this.tall=h/8}
    const t=S.ctx.currentTime,inn=typeof shopIn!=='undefined'&&shopIn||typeof Cellar!=='undefined'&&Cellar.in&&Cellar.in.k!=='bush',veh=G.car&&G.view===2;this.k=damp(this.k,.1+.62*this.wall+.3*this.tall,2,dt);this.street.o.gain.setTargetAtTime(inn?.1:veh?.25:G.fly?.1:this.k*1.45,t,.2);this.room.o.gain.setTargetAtTime(inn?(Cellar.in?2.6:1.7):veh?.5:0,t,.1);
    this.deafT=Math.max(0,this.deafT-dt)},
  // a blast close by: everything goes dull and your ears ring
  ringing(v){const S=this.S,c=S&&S.ctx;if(!c||!S.on||this.deafT>1)return;this.deafT=1.2+v*1.6;const t=c.currentTime,g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.028*v,t+.05);g.gain.exponentialRampToValueAtTime(.0004,t+3.4);g.connect(S.out);for(const f of[3820,5630]){const o=c.createOscillator();o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+3.5)}},
  // brass on the pavement
  shell(k){const S=this.S,big=k==='shotgun';for(let i=0;i<(big?2:3);i++)S.play('clang',(big?.075:.05)*(1-i*.26),{at:(big?.62:.42)+i*R(.07,.13),rate:big?R(1.5,1.8):R(3,3.8),len:.16,quiet:1})},
  // one that goes past your head
  whip(p,d){const S=this.S;if(!S||!S.ctx||d<5||G.car&&G.view!==2)return;const x=player.x+(player.x-p.x)/d*2,z=player.z+(player.z-p.z)/d*2;S.play('lever',.3,{x,z,rate:R(3.2,3.9),len:.05});S.play('swoop',.32,{x,z,rate:R(2.5,3.2),at:.012,len:.22})}};
{const n0=npcShoot;npcShoot=function(p,o,d){const h=player.hp,r=n0(p,o,d);if(player.hp>=h&&d<70&&Math.random()<.75)Space.whip(p,d);return r};
const b0=Snd.boom;Snd.boom=function(v=1){b0.call(this,v);if(v>.72)Space.ringing(cl((v-.72)/.28,.25,1))}}