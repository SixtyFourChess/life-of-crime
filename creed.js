// What people believe, country by country, in the shares they really are (Pew Research Center, religious composition 2020).
// Most people show nothing of it. Some dress for it, and how many do depends on where you are.
const Creed={
  P:{us:{c:64,i:1.2,n:29.7,b:1.3,h:.9,j:1.7,o:1.2},uk:{c:49.4,i:6.4,n:40.2,b:.5,h:1.7,j:.4,o:1.4},kr:{c:32,i:.3,n:48.3,b:19,h:.1,o:.3},il:{c:1.9,i:14.7,n:4.4,h:.2,j:77,o:1.8},ae:{c:14.3,i:72.9,n:.3,b:.2,h:11.8,o:.5},in:{c:2.2,i:15.2,b:.7,h:79.4,o:2.5},cn:{c:1.8,i:1.8,n:89.6,b:3.7,o:3},tw:{c:5.5,i:.5,n:23.1,b:19.2,o:51.7},hk:{c:18.7,i:.3,n:71.4,b:8.4,h:.3,o:.9},jp:{c:2.2,i:.2,n:57.5,b:37.2,o:2.9},mm:{c:6.1,i:3.3,n:.1,b:89.1,h:.4,o:1},th:{c:1,i:4.5,b:94.4},ph:{c:91.5,i:6.5,o:2},mx:{c:89.2,n:10.6,o:.1},co:{c:86.2,n:9.9,o:3.8}},
  ID:{c:'christian',i:'islam',b:'buddhism',h:'hinduism',j:'judaism'},ISL:['w32','w35','m38','m39','m40'],t:0,q:[],
  get L(){return this.P[LANDID]||this.P.us},
  roll(){const L=this.L;let s=0;for(const k in L)s+=L[k];let r=Math.random()*s;for(const k in L)if((r-=L[k])<=0)return k;return'n'},
  share(id){const L=this.L;let s=0;for(const k in L)s+=L[k];for(const k in this.ID)if(this.ID[k]===id)return(L[k]||0)/s;return .1},
  // [look or null, robe or null]
  dress(k,f){const l=LANDID,r=Math.random(),v=Math.random()*30|0;
    if(k==='i')return f?r<(l==='ae'?.62:.45)?[l==='ae'&&r<.45||r<.05?'w35':'w32']:null:r<(l==='ae'?.5:l==='in'?.25:.1)?[l==='ae'?any(['m39','m40']):'m38']:null;
    if(k==='j')return f?r<(l==='il'?.13:.06)?['w3','scarf',v]:null:l==='il'?r<.08?['m9','hasid',0]:r<.32?[null,'kippah',v]:null:r<.03?['m9','hasid',0]:r<.16?[null,'kippah',v]:null;
    if(k==='h')return f?r<(l==='in'?.45:.12)?['w1','sari',v]:null:r<(l==='in'?.22:.04)?[Math.random()<.5?'m9':'m5','kurta',v]:null;
    if(k==='b'){const m=l==='th'||l==='mm';return!f&&r<(m?.045:.006)?['m9','monk',0]:null}
    if(k==='c')return f&&r<.004?['w3','nun',0]:r<({ph:1,mx:1,co:1}[l]?.14:.06)?[null,'crossOnly',0]:null;
    if(k==='o'&&!f&&(l==='in'?r<.7:(l==='uk'||l==='us')&&r<.3))return[null,'sikh',v];return null},
  // one at a time, and never while you're looking at them
  put(p,d){const[n,k,v]=d;if(n&&!FOLK.man[n])return;if(n&&(p.look!==n||k==='hasid'||k==='kurta'))Folks.wear(p,n,k==='hasid'?{top:0xf4f2ec,bot:0x131418,shoe:0x0c0c0d}:k==='sari'?{top:0xb08a35,bot:0x2a2723}:k==='kurta'?{bot:any([0xe9e2d0,0x8a8172,0x2a2723])}:k==='nun'||k==='monk'?{top:0x17181b,bot:0x17181b}:null);if(k)Robes.put(p,k,k==='sikh'?v%5:k==='kippah'||k==='scarf'?v%4:v%6)},
  // the same few faces for the cut cloth, so nothing has to be sewn while you play
  M:{m:['m1','m5','m9','m2'],w:['w1','w3','w6']},
  step(dt){if((this.t-=dt)>0)return;this.t=G.mode==='play'?.35:.05;
    for(const p of people)if(p.kind==='civ'&&!p.creed&&!p.removed){p.creed=p.clergy?{christian:'c',islam:'i',buddhism:'b',hinduism:'h',judaism:'j'}[Faith.id()]||'o':this.ISL.includes(p.look)?'i':this.roll();if(p.job||p.robe||p.team||p.wk||p.cap||p.held||Folks.fixed.has(p.look))continue;const d=this.dress(p.creed,p.fem);if(d)this.q.push([p,d])}
    for(let i=0;i<this.q.length;i++){const[p,d]=this.q[i];if(p.removed||p.robe||p.job||p.state==='dead'||p.rag){this.q.splice(i--,1);continue}if(d[0]&&!FOLK.man[d[0]])continue;if(G.mode==='play'&&dist(p,pos())<70&&inView(p.x,p.z))continue;this.q.splice(i,1);
      if(d[1]&&!d[0]&&d[1]!=='crossOnly'){const L=this.M[p.fem?'w':'m'].filter(n=>FOLK.man[n]);if(!L.includes(p.look))d[0]=any(L)}
      this.put(p,d);break}},
  say(p){const f=p.creed||(p.creed=this.roll()),l=LANDID;return any({c:['I was raised Christian. Church at Christmas, mostly.','I pray. Quietly. It helps.','My grandmother was the religious one. Some of it stuck.'],i:['I\'m Muslim. I don\'t always make all five prayers, but I try.','Friday prayers, then lunch at my mum\'s. Every week.','I\'m Muslim. Ramadan\'s hard and it\'s my favourite month.'],j:['I\'m Jewish. Friday night dinner is not optional in my family.',l==='il'?'I\'m Jewish. Secular, like half this city. The beach is my synagogue.':'I\'m Jewish. Culturally, mostly. And the food.'],h:['I\'m Hindu. There\'s a little shrine in my kitchen.','Diwali at my parents\' house. You\'ve never seen so many lamps.'],b:['I\'m Buddhist. Not a very calm one.','I go to the temple at New Year, light some incense, mean every word of it.'],n:['Nothing, really. I believe in sleep.','I\'m not religious. Never was. Nobody at home was.','When you\'re dead you\'re dead. So, dessert?'],o:[l==='tw'?'We burn incense for the ancestors. My mum talks to them more than to me.':l==='in'?'I\'m Sikh. Come to the gurdwara some time, they\'ll feed you till you can\'t walk.':'My own thing. It\'s hard to explain.','Bit of everything, honestly.']}[f])}};
Robes.K.sikh=function(S,P,v){this.turban(S,P,[0x1f3a7a,0xd9701e,0x1a1a1e,0x7a1a26,0xe6dcc4][v%5],null,{fat:.042,lo:1.3,tilt:.2,n:5})};
Robes.K.hasid=function(S,P){this.robe(S,P,{hem:.5,pad:.026,flare:.003,gap:.13,sleeve:1,cuff:.97,fold:.005,col:()=>[0x131418]});this.fedora(S,P)};
Object.assign(Robes.U,{sikh:[.95,0,0],hasid:Robes.U.rabbi,kippah:[1.07,0,0],scarf:[1,1,0]});
// they come in with everyone else, so the packs mustn't hand them out evenly
{const out=()=>{for(const n of Creed.ISL)for(let i;(i=CIVS.indexOf(n))>=0;)CIVS.splice(i,1)},a0=Folks.add;Folks.add=function(p){a0.call(this,p);out()};out();
const f0=Feed.step;Feed.step=function(dt){f0.call(this,dt);try{Creed.step(dt)}catch(e){if(!Creed.err){Creed.err=1;ERR.push('creed '+e.message)}}};
// a temple in a country that mostly doesn't believe is a quiet one
const s0=Faith.seat;Faith.seat=function(q,t){if(!(G.job&&G.job.w_f)&&this.crowd.length>=Math.max(1,Math.round((2+4*dayK())*cl(Creed.share(this.id())*1.5,.15,1))))return null;const p=s0.call(this,q,t);if(p){const k=Object.keys(Creed.ID).find(k=>Creed.ID[k]===this.id());p.creed=k||'o'}return p}}