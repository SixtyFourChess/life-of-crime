// Ordinary people are not armed, and a weapon in your hand frightens them. What they shout has to match what you're holding.
const Fear={
  // what you're holding: 'gun', 'blade' (anything you'd swing) or null
  held(){const W=WEAPONS[G.wi]||{};return W.clip&&!W.stun||W.nade?'gun':MEL[W.id]||W.stun?'blade':null},
  // nobody shouts knife at a baseball bat
  KNIFE:/knife|\bblade/i,sharp(){return /^(Knife|Machete|Katana)$/.test((WEAPONS[G.wi]||{}).id)},
  // a gun they've seen or just heard
  gun(){return this.held()==='gun'||G.time-(G.bang||-99)<9},
  GUN:/\bgun|\bshoot|\bshot|\barmed|pistol|firearm|bullet/i,
  // somebody ordinary, with nothing to do with any of this
  plain:p=>p.kind==='civ'&&!p.team&&!p.cap&&!p.job&&!armed(p),
  sees:p=>dist(p,player)<16&&!G.car};
SAY.sawblade=['Oh my god, look what he\'s holding!','Stay away from me!','Please don\'t hurt me!','He\'s going to kill somebody!','Run!'];
Object.assign(Vox.loud,{sawblade:40});Object.assign(Vox.PR,{sawblade:4});NEXTBEST.sawblade='run';URGENT.sawblade=1;
{const k0=speak;speak=function(p,k,c=1){
  if(p&&p.kind==='civ'&&!armed(p)){const h=Fear.held();
    if((k==='gun'||k==='sawgun')&&!Fear.gun())k=h?'sawblade':'run';
    // nobody squares up to a machete
    else if(h&&(k==='mad'||k==='bump'||k==='stare'||k==='taunted'||k==='argue'&&p.lookT>0||k==='draw')&&Fear.plain(p)&&Fear.sees(p))k=Math.random()<.5?'beg':h==='gun'?'gun':'sawblade'}
  return k0(p,k,c)}}
// and nobody says they were shot when they weren't
{const v0=Vox.pick;Vox.pick=function(p,k){if(p.kind!=='civ'||Fear.gun()||typeof VOX==='undefined')return v0.call(this,p,k);
  const s=Fear.hush||(Fear.hush=new WeakMap()),v=VOX[this.of(p)],L=v&&v.L,done=[];
  if(L)for(const n of[k,NEXTBEST[k]]){const l=n&&L[n];if(!l)continue;let f=s.get(l);if(!f||f.n!==l.length)s.set(l,f={n:l.length,l:l.filter(q=>!Fear.GUN.test(q[0]))});if(f.l.length<l.length||!Fear.sharp()){done.push([n,l]);const z=Fear.sharp()?f.l:f.l.filter(q=>!Fear.KNIFE.test(q[0]));if(z.length)L[n]=z;else delete L[n]}}
  try{return v0.call(this,p,k)}finally{for(const[n,l]of done)L[n]=l}}}
{const s0=Talk.say;Talk.say=function(p,t,...a){if(p&&p.kind==='civ'&&typeof t==='string'&&!Fear.gun()){for(const k in SAY)if(SAY[k].includes(t)&&Fear.GUN.test(t)&&k!=='draw'){const l=SAY[k].filter(q=>!Fear.GUN.test(q));t=l.length?any(l):'Help!';break}}return s0.call(this,p,t,...a)}}
// they don't fight somebody who is holding a weapon
{const p0=provoke;provoke=function(p,k=1){if(p.kind==='civ'&&p.state!=='fight'&&Fear.held()&&!armed(p)&&!G.duty)return false;return p0(p,k)}}
// already swinging at you when it came out: they think again
{const f0=fists;fists=function(p,dt,d,slow){if(p.kind==='civ'&&Fear.plain(p)&&Fear.held()&&d<14){p.nerveW=(p.nerveW||0)+dt;if(p.nerveW>.35){p.nerveW=0;p.boxing=false;speak(p,Fear.held()==='gun'?'gun':'sawblade');quit(p,false);p.shaky=1;return 0}}else p.nerveW=0;return f0(p,dt,d,slow)}}
