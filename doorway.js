// Shop doors that open themselves. Walk up and the glass slides out of the way; keep walking and you're inside. No buttons, no waiting.
const Door={nag:0,
  al:new T3.MeshPhongMaterial({color:0x24272b,specular:0x777777,shininess:60}),st:new T3.MeshPhongMaterial({color:0xaeb4ba,specular:0xffffff,shininess:90}),gm:new T3.MeshPhongMaterial({color:0x9fb6b8,specular:0xffffff,shininess:140,transparent:true,opacity:.2,depthWrite:false}),
  // everything about a doorway that doesn't change: which way in, how deep, which side the window is
  fit(d){if(d.fit)return d.fit;const s=Math.sin(d.h),c=Math.cos(d.h),w=d.w;let deep=1.27,y=groundY(d.x+s*.4,d.z+c*.4),side=1;if(w){deep=(w[0]-d.x)*s+(w[2]-d.z)*c+.1;y=w[1]-.62;side=Math.sign((w[0]-d.x)*-c+(w[2]-d.z)*s)||1}return d.fit={s,c,deep,y,side}},
  // where you are about the door: how far in, and how far to the side
  at(d,o){const f=this.fit(d),x=o.x-d.x,z=o.z-d.z;return[x*f.s+z*f.c,-x*f.c+z*f.s]},
  // the sliding leaf, its rail and handle, and the pane over the top
  hang(sh,d){const f=this.fit(d),g=new T3.Group(),leaf=new T3.Group(),top=sh.fr.top-f.y,B=(w,h,q,x,y,z,m,to=leaf)=>{const e=new T3.Mesh(boxG(w,h,q),m);e.position.set(x,y,z);e.receiveShadow=true;to.add(e);return e},{al,st}=this;
    B(.06,2.28,.035,-.51,1.31,0,al);B(.06,2.28,.035,.51,1.31,0,al);B(1.08,.07,.035,0,2.41,0,al);B(1.08,.16,.035,0,.25,0,al);const pane=new T3.Mesh(new T3.PlaneGeometry(.97,2.06),this.gm);pane.position.y=1.35;pane.renderOrder=2;leaf.add(pane);const h=-f.side*.4;for(const z of[.05,-.05]){B(.03,.62,.03,h,1.2,z,st);B(.025,.025,.05,h,1.47,z*.6,st);B(.025,.025,.05,h,.93,z*.6,st)}leaf.position.z=-.02;g.add(leaf);
    if(top>2.56){const m=new T3.Mesh(new T3.PlaneGeometry(1.08,top-2.5),this.gm);m.position.set(0,(top+2.5)/2,.05);m.renderOrder=2;g.add(m)}
    const k=f.deep-.045;g.position.set(d.x+f.s*k,f.y,d.z+f.c*k);g.rotation.y=d.h+Math.PI;scene.add(g);g.updateMatrixWorld(true);sh.leafs=leaf;sh.kit=g;GL.push({m:pane,w:.97,h:2.06,x:g.position.x,y:f.y+1.35,z:g.position.z,ry:g.rotation.y,door:1,sh});return g},
  step(dt){const p=player;
    for(const R of ROOMS){const d=R.door,f=this.fit(d),taped=R.shut>G.time||Store.shut[R.key]>G.time,near=o=>{const x=o.x-d.x,z=o.z-d.z,a=x*f.s+z*f.c,l=-x*f.c+z*f.s;return a>-.9&&a<f.deep+1.9&&l>-1.15&&l<1.15};let on=!G.car&&near(p)&&!(taped&&p.rm!==R);if(!on)for(const q of people)if(!q.removed&&q.state!=='dead'&&!q.stat&&Math.abs(q.x-d.x)<4&&Math.abs(q.z-d.z)<4&&near(q)&&(q.rm===R||q.state!=='walk')){on=true;break}
      if(on&&R.open<.02){Snd.play('dooropen',.45*Snd.far(d,22),{x:d.x,z:d.z,rate:1.15});if(near(p)&&Snd.bell)Snd.bell()}R.open=damp(R.open,on?1:0,on?7.5:3.5,dt);if(R.open<.004)R.open=0;R.leafs.position.x=f.side*R.open*Math.min(1.02,d.w[3]-.06);const free=R.open>.3;R.lock.x0=free?1e6:R.lockAt[0];R.lock.x1=free?1e6:R.lockAt[1]}
    if(G.car||Cellar.in||p.rag||G.mode!=='play'||!(p.sp>.4))return;
    // nobody lines themselves up with a doorway to the inch: drift into the gap as you walk at it, from either side
    for(const R of ROOMS){const d=R.door,f=this.fit(d),[a,l]=this.at(d,p);if(a<-1.2||a>f.deep+1.3||Math.abs(l)<.12||Math.abs(l)>1.05)continue;const w=(Math.sin(p.h)*f.s+Math.cos(p.h)*f.c)*(a<f.deep?1:-1);if(w<.55&&!(Math.abs(a-f.deep)<.5&&Math.abs(w)>.55))continue;const e=Math.sign(l)*Math.min(Math.abs(l)-.1,1.9*dt);p.x+=f.c*e;p.z-=f.s*e;break}
    // a shop that's shut says so when you try the door
    if(!(this.nag>G.time))for(const d of Stock.doors){if(Math.abs(d.x-p.x)>2||Math.abs(d.z-p.z)>2)continue;const no=!d.w||d.alt||d.plot===null;if(!no&&!(Store.shut[Store.id(d)]>G.time))continue;const f=this.fit(d),[a,l]=this.at(d,p);if(a>.2&&a<1.2&&Math.abs(l)<.6&&Math.sin(p.h)*f.s+Math.cos(p.h)*f.c>.6){this.nag=G.time+7;Snd.play('clang',.12,{x:d.x,z:d.z,rate:1.6});toast(no?d.alt?'This door is locked. The way in is round the corner':'Locked. Nobody in':'Closed. There\'s police tape on the door',no?undefined:'crime')}}}};
{const s0=Feed.step;Feed.step=function(dt){s0.call(this,dt);try{Door.step(dt)}catch(e){if(!Door.err){Door.err=1;ERR.push('door '+e.message)}}}}
// what used to be under the counter at the black market and is really just hardware
STYLE.tech.goods.push({n:'Key cloner',c:900,say:'For your own car. Obviously.',f(){T0().key=1;toast('Opens keyless cars without the noise','good')}},{n:'Tracker jammer',c:380,say:'I don\'t want to know.',f(){T0().jam=1;toast('Stolen cars stop calling the police','good')}});
