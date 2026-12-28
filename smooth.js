// Keeping it smooth. Things too small to fill a pixel from where you stand aren't drawn, neither is anybody you couldn't see,
// and the sharpness of the picture gives way a little before the speed does.
const Ease={L:[],seen:new WeakSet(),use:null,t:0,k:0,s:1,ms:16,n:0,q:[],fr:new T3.Frustum(),m:new T3.Matrix4(),sp:new T3.Sphere(new T3.Vector3(),1.5),bx:new T3.Box3(),
  sort(q){const g=q.geometry;if(!g.cut)bigFirst(g);if(!g.boundingBox)g.computeBoundingBox();q.updateMatrixWorld();return{q,g,I:g.index,cut:g.cut,all:g.index.count,b:g.boundingBox.clone().applyMatrix4(q.matrixWorld)}},
  STEP:SLIVER,
  find(){const use=new Map();scene.traverse(q=>{if(q.geometry)use.set(q.geometry,(use.get(q.geometry)||0)+1)});this.q=scene.children.filter(q=>{const g=q.geometry;return q.isMesh&&!q.isInstancedMesh&&!q.isSkinnedMesh&&!q.material.length&&!q.material.transparent&&q.material.type!=='ShaderMaterial'&&g&&g.attributes.position&&!g.attributes.position.isInterleavedBufferAttribute&&!g.groups.length&&g.drawRange.count===Infinity&&use.get(g)===1&&!this.seen.has(g)&&(g.index||g.attributes.position).count>6000&&(g.cut||g.attributes.position.array&&!(g.index&&!g.index.array))})},
  // one at a time, in quiet moments
  prep(){if(this.q.length){const q=this.q.pop();if(q.parent===scene&&!this.seen.has(q.geometry)){this.seen.add(q.geometry);try{this.L.push(this.sort(q))}catch(e){ERR.push('ease '+e.message)}}}},
  detail(){const p=cam.position,z=.0011*Math.tan(cam.fov*Math.PI/360)/.577*(900/Math.max(500,post.h));for(let i=this.L.length;i--;){const e=this.L[i];if(e.q.parent!==scene||e.q.geometry!==e.g||e.g.index!==e.I){e.g.setDrawRange(0,Infinity);this.seen.delete(e.g);this.L.splice(i,1);continue}
    const t=e.b.distanceToPoint(p)*z;let k=-1;while(k<6&&this.STEP[k+1]<=t)k++;e.g.drawRange.count=k<0?e.all:e.cut[k]}},
  sees(x,y,z,r){this.sp.center.set(x,y,z);this.sp.radius=r;return this.fr.intersectsSphere(this.sp)},
  crowd(){this.fr.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const c=cam.position,o=pos(),ring=G.car||G.mode==='phone'||typeof Feed!=='undefined'&&Feed.q?48:20,ly=Math.max(.16,LDIR.y),sx=-LDIR.x/ly*1.7,sz=-LDIR.z/ly*1.7;
    for(const p of people){if(!p.rig||p.removed)continue;const d=Math.min(Math.hypot(p.x-c.x,p.z-c.z),Math.hypot(p.x-o.x,p.z-o.z)),y=(p.root.position.y||0)+1;let on=d<ring||p===G.held||p.rag||p.entering||p.car;if(!on){on=this.sees(p.x,y,p.z,1.7);if(!on&&d<62&&!Sky.night)on=this.sees(p.x+sx*.5,y-.5,p.z+sz*.5,2)||this.sees(p.x+sx,y-1,p.z+sz,2)}
      on=!!on;if(p.offS===!on)continue;p.offS=!on;const m=p.rig.mesh;m.visible=on;if(d>=ring||on)p.root.matrixWorldAutoUpdate=on}
    for(const q of cars){if(q.removed||!q.root)continue;const d=Math.hypot(q.x-c.x,q.z-c.z),on=d<55||this.sees(q.x,(q.root.position.y||0)+1,q.z,6);if(q.offS===!on)continue;q.offS=!on;q.root.matrixWorldAutoUpdate=on}},
  // every kind of surface gets its shader made before you first need it, not while you're running
  warm(){const t=renderer.getRenderTarget();try{renderer.setRenderTarget(gfx?post.main:null);renderer.compile(scene,cam)}catch(e){}renderer.setRenderTarget(t)},
  // how long the graphics card takes, measured, not guessed
  init(){const g=this.gl=renderer.getContext();this.X=g.getExtension('EXT_disjoint_timer_query_webgl2');this.Q=[]},
  poll(){const g=this.gl,X=this.X;while(this.Q.length&&g.getQueryParameter(this.Q[0],g.QUERY_RESULT_AVAILABLE)){const q=this.Q.shift();if(!g.getParameter(X.GPU_DISJOINT_EXT)){const v=g.getQueryParameter(q,g.QUERY_RESULT)/1e6;if(v>0&&v<200)this.ms+=(v-this.ms)*.12}g.deleteQuery(q)}},
  fit(){if(!this.X||gfx<1)return;const w=Math.floor(innerWidth*quality),h=Math.floor(innerHeight*quality),want=this.ms>14.2?this.s*Math.max(.86,Math.sqrt(12.6/this.ms)):this.ms<10.4?this.s*1.07:this.s;const s=cl(want,.6,1);if(Math.abs(s-this.s)<.03&&!(s===1&&this.s<1))return;this.s=s;post.size(Math.floor(w*s),Math.floor(h*s))}};
Ease.init();
{const s0=size;size=function(){s0();if(Ease.s<1)post.size(Math.floor(innerWidth*quality*Ease.s),Math.floor(innerHeight*quality*Ease.s))};
 const d0=draw;draw=function(dt){const E=Ease;E.k++;if(G.mode!=='title'&&G.mode!=='trip'){if(E.k===20||E.k===400)E.warm();if(E.k%600===120)E.find();if(E.k%6===0)E.prep();if(E.k%15===0)E.detail()}cam.updateMatrixWorld();E.crowd();
   // shadows every other frame when it's tight: nobody can tell
   const sm=renderer.shadowMap,au=sm.autoUpdate;if(gfx&&E.ms>11.5&&E.k&1)sm.autoUpdate=false;let q=null;if(E.X&&E.k%4===0&&E.Q.length<4&&!G.manual){q=E.gl.createQuery();E.gl.beginQuery(E.X.TIME_ELAPSED_EXT,q)}
   try{d0(dt)}finally{sm.autoUpdate=au;if(q){E.gl.endQuery(E.X.TIME_ELAPSED_EXT);E.Q.push(q)}}
   if(E.Q.length)E.poll();if(E.k%45===0&&G.mode==='play'&&!document.hidden)E.fit()}}