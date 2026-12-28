// Real voices. Every line belongs to a voice, so the bubble over someone's head is always what you hear.
const VSET={home:{men:['charlie','zac','roger','brendan'],women:['liz','jessica','susan'],guns:'brendan',cop:['cop','cop_b'],swat:'cop_b',files:['voices','voices_sw','voices_cop','voices_call','voices_me','voices_st','voices_kn']},
  us:{men:['us_pauly','us_pauly','roger'],women:['us_cici','jessica','jessica'],guns:'us_pauly',cop:['cop','cop_b'],swat:'cop_b',files:['voices','voices_us','voices_sw','voices_sw_us','voices_cop','voices_call','voices_call_us','voices_me','voices_st','voices_st_us','voices_kn','voices_kn_us'],by:{m18:'us_jamal',m21:'us_jamal',m23:'us_jamal',worker2:'us_jamal',m19:'us_pauly',m22:'us_pauly',m20:'roger',m12:'roger',w16:'us_cici',w9:'us_cici',w17:'jessica',w18:'jessica'}},
  uk:{men:['uk_steve','uk_harry'],women:['uk_lizzie','uk_shanice'],guns:'uk_steve',cop:'uk_cop',files:['voices_uk','voices_sw_uk','voices_call_uk','voices_me','voices_st_uk','voices_kn_uk'],by:{m18:'uk_harry',m24:'uk_harry',m28:'uk_harry',m25:'uk_steve',m26:'uk_steve',m27:'uk_steve',w16:'uk_shanice',w19:'uk_shanice',w22:'uk_shanice',w20:'uk_lizzie',w21:'uk_lizzie',w23:'uk_lizzie'}},
  kr:{men:['kr_junho','kr_sungmin'],women:['kr_yuna','kr_yuna','kr_mrskim'],guns:'kr_sungmin',food:'kr_mrskim',cop:'kr_cop',files:['voices_kr','voices_sw_kr','voices_call_kr','voices_me','voices_st_kr','voices_kn_kr']}}[LANDID]||{men:[LANDID+'_m'],women:[LANDID+'_f'],guns:LANDID+'_m',cop:LANDID+'_cop',one:1,files:['voices_'+LANDID,'voices_call_'+LANDID,'voices_me','voices_st_'+LANDID,'voices_kn_'+LANDID]};
const Vox={men:VSET.men,women:VSET.women,live:[],hot:[],
  loud:{maskoff:50,sawmask:20,run:60,pain:34,gun:40,mad:32,draw:34,hero:40,jack:40,leg:40,arm:40,beg:22,stop:60,shots:60,chase:55,hit:50,car:60,crash:40,taxi:34,hunter:50,mug:24,yield:30,quit:26,shoot:30,down:40,dry:26,call:26,sawgun:34,carry:44,spooked:20,help:60,gunup:60,blade:50,warn:55,arrive:55,search:48,lost:48,radio:34,copdown:62,arrest:44},
  of(p){if(p.vc)return p.vc;if(p.kind==='gang'||p.kind==='mob'){p.pit=VSET.one?R(.82,1.05):R(.88,1.02);return p.vc=any(this.men)}if(p.kind&&p.kind!=='civ'&&!p.clerk){p.pit=LANDID==='hk'?R(.86,.93):R(.94,1.04);return p.vc=p.kind==='swat'&&VSET.swat||any([].concat(VSET.cop))}p.pit=VSET.one&&!p.fem?R(.9,1.12):R(.94,1.07);const L=p.look||'';if(p.clerk&&VSET[p.clerk.type])return p.vc=VSET[p.clerk.type];if(LANDID==='kr'&&!LAND.civs.includes(L)&&!p.clerk)return p.vc='visitor';if(VSET.by&&VSET.by[L])return p.vc=VSET.by[L];return p.vc=any(p.fem?this.women:p.clerk?this.men.slice(0,3):this.men)},
  // a line of this sort in this person's voice, and not the one they used last
  pick(p,k){if(typeof VOX==='undefined')return null;let v=VOX[this.of(p)],l=null;const cp=p.vc===LANDID+'_cop'&&VOX[LANDID+'_m'];for(const n of[k==='chit'?'hit':k,NEXTBEST[k]]){if(!n)continue;l=v&&v.L[n];if(!l&&cp&&cp.L[n]){v=cp;l=cp.L[n]}if(l)break}if(!l)return null;if(!G.swear){l=l.filter(q=>!q[3]&&!RUDE.test(q[0]));if(!l.length)return null}const t=performance.now(),R0=v.rest||(v.rest=new Map()),keep=Math.floor(l.length*.7),old=l.slice().sort((a,b)=>(R0.get(a)||-1)-(R0.get(b)||-1)),f=old.slice(0,Math.max(1,l.length-keep)),q=any(f);R0.set(q,t+Math.random());return q},
  // One voice at a time, everywhere. Whoever matters most gets the air: someone hurt or a cop giving an order can cut off small talk, never the other way round
  PR:{maskoff:6,cool:4,dwarn:5,dmask:3,nomask:3,sawmask:2,pain:5,arm:5,leg:5,gut:5,jack:5,down:5,mug:5,stop:6,freeze:6,shots:6,arrest:7,gunup:6,beg:4,run:4,hit:4,gun:4,draw:4,shoot:4,car:4,crash:3,chase:4,lost:4,backup:4,search:3,warn:5,arrive:5,blade:6,copdown:6,help:5,sawgun:4,spooked:3,hunter:5,quit:4,hero:4,mad:3,yield:4,call:4,carry:5,dry:3,hey:2,bump:2,shop:3,thanks:3,taxi:3,poor:3,radio:2},
  end:0,pr:0,free(k,d){const t=performance.now(),p=this.PR[k]||1;return Snd.story>t?false:t>this.end+(p>3?120:p>1?500:1500)||p>this.pr&&p>3&&t<this.end&&this.end-t>350},
  play(p,q,k){const c=Snd.ctx;if(!c||!Snd.on)return false;const d=dist(p,pos()),r=this.loud[k]||17;if(d>r||!this.free(k))return false;for(const n of this.live)this.cut(n);this.live.length=0;const id=this.id=(this.id||0)+1;this.pr=this.PR[k]||1;this.end=Snd.talk=performance.now()+1500;
    const go=b=>{if(!Snd.ctx||p.removed||id!==this.id)return;const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter(),t=c.currentTime,rate=(p.pit||1)*(Snd.slow?.62:1);s.buffer=b;s.playbackRate.value=rate;f.type='lowpass';f.frequency.value=lerp(9000,1500,cl(d/r,0,1));const pan=c.createStereoPanner?c.createStereoPanner():null;s.connect(f);f.connect(g);if(pan){g.connect(pan);pan.connect(Snd.out)}else g.connect(Snd.out);
      const n={s,g,pan,p,d,r,end:t+b.duration/rate};p.vn=n;this.end=Snd.talk=performance.now()+b.duration/rate*1000;this.live.push(n);this.place(n,true);s.start()};
    if(q[2]){go(q[2]);return true}const s=atob(q[1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const t0=performance.now();c.decodeAudioData(u.buffer).then(b=>{q[2]=b;this.hot.push(q);if(this.hot.length>70)this.hot.shift()[2]=null;if(performance.now()-t0<900)go(b)}).catch(()=>{});return true},
  place(n,now){const c=Snd.ctx,o=cam.position,x=n.p.x-o.x,z=n.p.z-o.z,l=Math.hypot(x,z)||1,f=cam.getWorldDirection(V()),side=(-x*f.z+z*f.x)/l/(Math.hypot(f.x,f.z)||1),v=1.25*Math.pow(cl(1-l/(n.r+4),0,1),1.5);if(!isFinite(v+side))return;if(now){n.g.gain.value=v;if(n.pan)n.pan.pan.value=cl(side*.8,-1,1)}else{n.g.gain.setTargetAtTime(v,c.currentTime,.05);if(n.pan)n.pan.pan.setTargetAtTime(cl(side*.8,-1,1),c.currentTime,.05)}},
  cut(n){try{const t=Snd.ctx.currentTime;n.g.gain.cancelScheduledValues(t);n.g.gain.setTargetAtTime(0,t,.03);n.s.stop(t+.15)}catch(e){}n.end=0},
  // keep voices glued to whoever is talking; the dead stop mid-word
  step(){const c=Snd.ctx;if(!c)return;for(const n of this.live)if(n.end>c.currentTime){if(n.p.state==='dead'||n.p.removed)this.cut(n);else this.place(n)}}};
const RUDE=/fuck|shit|\bass\b|asshole|dumbass|bastard|bitch|damn|dick|\bpiss|prick|wanker|\bhell\b|bollocks/i,URGENT={pain:1,run:1,hit:1,chit:1,leg:1,arm:1,gut:1,jack:1,stop:1,draw:1,mad:1,gun:1,gunup:1,copdown:1,carry:1,arrest:1,help:1,shots:1},
  // when a voice has no line for something, the closest thing it can say
  NEXTBEST={maskoff:'surrender',cool:'poor',dwarn:'shoot',dmask:'thanks',sawmask:'stare',nomask:'poor',knows:'stop',taser:'stop',surrender:'down',row:'crash',gunup:'shots',blade:'stop',search:'lost',arrive:'radio',warn:'stop',copdown:'hit',carry:'stop',arrest:'bust',help:'run',sawgun:'gun',call:'run'};
function speak(p,k,c=1){if(k==='run'&&Math.random()<.3)k='help';if(Math.random()>=c||p.state==='dead'||p.ko>G.time)return false;if(p.sayT>G.time&&!(URGENT[k]&&p.sayT-G.time<4.5&&!(p.vn&&Snd.ctx&&p.vn.end>Snd.ctx.currentTime+.3)))return false;if(dist(p,pos())>(Vox.loud[k]||17)||Snd.ctx&&Snd.on&&(Vox.PR[k]||1)<4&&!Vox.free(k))return false;const q=Vox.pick(p,k);if(!q){if(SAY[k])Talk.say(p,any(G.swear?SAY[k]:SAY[k].filter(t=>!RUDE.test(t)).concat(SAY[k][0])));return true}
  if(Snd.ctx&&Snd.on&&!Vox.play(p,q,k)&&(Vox.PR[k]||1)<4)return false;p.sayT=0;Talk.say(p,q[0],q[0].includes('\n')?3:2.2);if(!(p.sayT>0))p.sayT=G.time+R(2,3.5);return true}
// a driver yelling out of the window
function yell(c,k){if(c.vt>G.time||dist(c,pos())>40)return;c.vt=G.time+5;const w=c.driver||['m1'],p=c.ghost||(c.ghost={rig:{h:1.6},fem:/^w/.test(w[0]),pit:R(.95,1.06)});p.x=c.x;p.z=c.z;p.y=c.y;p.state='car';p.sayT=0;speak(p,k)}
// what a cop says depends on what is actually going on, and the same sort of thing is never said twice running
function copLine(p){const t=G.time,W=WEAPONS[G.wi]||{},M=MEL[W.id],S=player.sp>5.5||G.car&&G.car.speed>6;
  if(p.kind==='hunter')return['hunter'];if(p.kind==='guard')return null;
  if(G.copDead&&t-G.copDead.t<8&&dist(p,G.copDead)<45)return['copdown','copdown','shots'];
  if(!p.los)return G.hidden>8?['lost','lost','search','radio']:G.hidden>1.5?['search','search','lost','radio']:p.greet?['radio','chase']:['arrive','radio'];
  if(G.bust>.2)return['arrest'];
  if(!p.greet)return G.held?['carry']:!G.car&&W.clip?['gunup']:G.car?['car','stop']:['stop','stop','arrive'];
  if(G.held)return['carry','carry','radio','warn'];
  if(player.rag)return['down'];
  if(t-(G.bang||-99)<2.5&&Math.random()<.6)return['shots','shots','radio'];
  if(G.car)return S?['car','car','chase','radio','warn']:['car','car','stop'];
  if(W.clip||W.nade)return S?['gunup','chase','radio']:['gunup','gunup','warn','stop'];
  if(M&&!S)return['blade','blade','warn'];
  if(S)return['chase','chase','chase','radio','stop'];
  return['stop','warn','mad','radio']}
function copTalk(p,d){if(G.copSay>G.time||p.busy||p.ko>G.time)return;let L=copLine(p);if(!L)return;const f=L.filter(k=>k!==G.copLast);if(f.length)L=f;const k=any(L);p.greet=1;if(speak(p,k)){G.copLast=k;G.copSay=G.time+(k==='copdown'||k==='arrest'?R(2.4,4):R(3.6,7.5))}else G.copSay=G.time+.5}

// each city's voices load on their own, after everything else
for(const f of VSET.files){const s=document.createElement('script');s.async=false;s.src=f+'.js';document.head.append(s)}

// the ruder takes come in their own files and join the voices they belong to
function joinSwears(S){window.VOX=window.VOX||{};for(const k in S)if(VOX[k]||(VOX[k]={f:0,L:{}}))for(const c in S[k])(VOX[k].L[c]=VOX[k].L[c]||[]).push(...S[k][c].filter(q=>!CALM.test(q[0])))}
// recorded before a weapon frightened anybody
const CALM=/walkin[g'] around with that/i;
