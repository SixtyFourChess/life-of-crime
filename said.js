// Conversations out loud. A line that has been recorded is spoken by somebody who sounds right for whoever is saying it, and each voice only downloads once the city is up and running.
const Said={V:{susan:{},jessica:{},charlie:{},roger:{}},got:{},deep:0,
  load(v){if(this.got[v])return;this.got[v]=1;const s=document.createElement('script');s.async=true;s.src='said_'+v+'.js';document.head.append(s)},
  add(v,m){const o=this.V[v]||(this.V[v]={});for(const k in m)o[k]=[k,m[k]]},
  who(p,t){const V=this.V,own=p!==player&&p.vc;if(own&&V[own]&&V[own][t])return own;const L=p===player?Object.keys(V):p.fem?['susan','jessica']:['charlie','roger'];let v=p!==player&&p.sv;if(!v||!V[v]){v=any(L);if(p!==player)p.sv=v}if(!V[v][t])v=L.find(k=>V[k][t]);if(v&&p!==player&&!p.vc&&(LANDID==='home'||LANDID==='us')&&(!p.kind||p.kind==='civ'))p.vc=v;return v},
  talk(p,x){const t=(''+x).replace(/^"|"$/g,'').trim();if(!p||p.state==='dead'||dist(p,pos())>17)return;let v=this.who(p,t),k=t;if(!v&&t.includes('. ')){k=t.slice(t.indexOf('. ')+2);v=this.who(p,k)}if(!v)return;const q=this.V[v][k];if(p===player||p.pit===undefined)p.pit=R(.96,1.04);Vox.play(p,q,'chatline')}};
Object.assign(Vox.PR,{chatline:5});Vox.loud.chatline=18;
{const s0=Talk.say;Talk.say=function(p,x,s){const r=s0.apply(this,arguments);if(!Said.deep)Said.talk(p,x);return r};
  const k0=speak;speak=function(){Said.deep++;try{return k0.apply(this,arguments)}finally{Said.deep--}}}
{let i=0;const L=['susan','charlie','jessica','roger'],n=()=>{if(i<4){if(G.mode==='play')Said.load(L[i++]);setTimeout(n,5000)}};setTimeout(n,6000)}