// Nobody's arm goes through their own stomach. After every pose is worked out, hands and forearms are moved out of the
// trunk and the thighs, and legs that have crossed through each other are pulled apart.
const Apart={P:[...Array(20)].map(()=>new T3.Vector3()),Q:[...Array(20)].map(()=>new T3.Quaternion()),a:new T3.Vector3(),b:new T3.Vector3(),c:new T3.Vector3(),d:new T3.Vector3(),n:0,
  // where every joint is, in the person's own space
  fk(p){const g=p.rig,B=g.b,rs=g.rest,P=this.P,Q=this.Q;Q[0].copy(B[0].quaternion);P[0].copy(g.Hips.position);for(let i=1;i<20;i++){const k=PARENT[i];Q[i].copy(Q[k]).multiply(B[i].quaternion);P[i].set(rs[i][0]-rs[k][0],rs[i][1]-rs[k][1],rs[i][2]-rs[k][2]).applyQuaternion(Q[k]).add(P[k])}},
  // how far a point has to move to be clear of a limb. kx squashes it, because a chest is wider than it is deep
  out(x,A,B,r,kx,to){const ux=B.x-A.x,uy=B.y-A.y,uz=B.z-A.z,L=ux*ux+uy*uy+uz*uz||1e-6,t=cl(((x.x-A.x)*ux+(x.y-A.y)*uy+(x.z-A.z)*uz)/L,0,1),dx=(x.x-A.x-ux*t)*kx,dy=x.y-A.y-uy*t,dz=x.z-A.z-uz*t,l=Math.hypot(dx,dy,dz);if(l>=r)return 0;const f=(r-l)/(l||1e-4);to.x+=dx*f/kx;to.y+=dy*f;to.z+=dz*f+(l<.02?.03:0);return r-l},
  arms(p){const P=this.P,a=this.a,b=this.b,m=this.d,chest=this.c,ms=p.miss;chest.copy(P[2]).lerp(P[3],.75);let done=false;for(const s of[1,-1]){const S=s>0?7:11,E=P[S+1],W=P[S+2],K=[P[14],P[15],P[17],P[18]];b.copy(W);let hit=0;
      for(let it=0;it<3;it++){let h=0;m.set(0,0,0);
        // the hand, a little past the wrist
        a.copy(b).sub(E).normalize().multiplyScalar(.075).add(b);const n=[[a,.032],[b,.034]];for(const[q,r]of n){h=Math.max(h,this.out(q,P[0],P[2],.118+r,.76,m),this.out(q,P[2],chest,.122+r,.76,m));for(let k=0;k<4;k+=2){a.x+=0;const u=this.th||(this.th=new T3.Vector3());u.copy(K[k]).lerp(K[k+1],.25);h=Math.max(h,this.out(q,u,K[k+1],.062+r,1,m))}}
        // half way down the forearm
        a.copy(E).lerp(b,.55);h=Math.max(h,this.out(a,P[0],P[2],.152,.76,m),this.out(a,P[2],chest,.156,.76,m));if(h<.012)break;hit=Math.max(hit,h);b.addScaledVector(m,.75)}
      if(hit>.012){const f=cl((hit-.012)/.02,0,1);a.copy(P[S]).lerp(W,.5);const px=E.x-a.x,py=E.y-a.y,pz=E.z-a.z,L=Math.hypot(px,py,pz)||1;reach(p,s,b,f,px/L+s*.35,py/L,pz/L-.1);done=true}}return done},
  legs(p){const P=this.P,B=p.rig.b,n=this.n0||(this.n0=new T3.Vector3());let w=0;const see=(h,s)=>{if(h>w){w=h;n.copy(this.d).multiplyScalar(s)}};for(const[a,b,c,d,r]of[[15,16,18,19,.094],[14,15,17,18,.12],[15,16,17,18,.11],[14,15,18,19,.11]])for(const f of[.35,.7,1]){const x=this.a.copy(P[a]).lerp(P[b],f);this.d.set(0,0,0);see(this.out(x,P[c],P[d],r,1,this.d),1);x.copy(P[c]).lerp(P[d],f);this.d.set(0,0,0);see(this.out(x,P[a],P[b],r,1,this.d),-1)}
    // stepping sideways one leg goes in front of the other, so they part whichever way they already lie
    if(w>.012){n.y=0;const l=n.length()||1;n.x=n.x/l+.3;n.z/=l;n.normalize();const k=Math.min(.2,w*1.25);B[14].quaternion.premultiply(this.rel(p,n,k));B[17].quaternion.premultiply(this.rel(p,n,-k));return true}},
  // swing a hanging leg toward n, written in the hips' space
  rel(p,n,a){const q=this.r||(this.r=new T3.Quaternion()),h=this.Q[0];qb.setFromAxisAngle(this.b.set(-n.z,0,n.x),a);return q.copy(h).invert().multiply(qb).multiply(h)},
  fix(p){if(p.rag||p.state==='dead'||p.busy||p.swim||p.crawl)return;this.fk(p);const m=MEL[p.gun],two=m&&(p.act&&p.act.sw!==undefined||p.guardW>.3);if(!two&&!(p.up<1))this.arms(p);if(!(p.sitW>.3)&&!(p.up<1))for(let i=0;i<3&&this.legs(p);i++)this.fk(p)}};
{const a0=Person.prototype.animate;Person.prototype.animate=function(dt){const r=a0.call(this,dt);if(this===player||!this.far&&Math.abs(this.x-cam.position.x)+Math.abs(this.z-cam.position.z)<26)Apart.fix(this);return r}}