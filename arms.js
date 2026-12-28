// The real weapons: scanned ones where there are scans, the rest modelled piece by piece, each with its own photographed surface.
// They arrive a moment after the game does, and take over from the plain ones the first time each is needed.
const Arms={G:{},ok:0,D:null,lit:{value:0},
  load(){const K=window.ARSD;window.ARSD=null;this.D=K;this.ok=1;
    for(const p of[...people,player])if(p.guns)for(const k in p.guns)if(K[k]){const o=p.guns[k],v=o.visible;p.rig.grip.remove(o);const m=p.guns[k]=gunMesh(k);m.visible=v;p.rig.grip.add(m)}
    if(typeof Bag!=='undefined'&&Bag.ic){Bag.ic={};if(Bag.draw)try{Bag.draw()}catch(e){}}},
  get(n){if(this.G[n])return this.G[n];const d=this.D[n],B=unB64(d.b).buffer,V=new DataView(B),v=d.v,p=new Float32Array(v*3),N=new Float32Array(v*3),u=new Float32Array(v*2),s=d.s/32767;
    for(let i=0;i<v;i++){const o=i*14;for(let j=0;j<3;j++){p[i*3+j]=V.getInt16(o+j*2,true)*s;N[i*3+j]=V.getInt8(o+6+j)/127}u[i*2]=V.getUint16(o+10,true)/65535;u[i*2+1]=V.getUint16(o+12,true)/65535}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(N,3));g.setAttribute('uv',new T3.BufferAttribute(u,2));g.setIndex(new T3.BufferAttribute(new Uint16Array(B.slice(v*14,v*14+d.i*2)),1));g.computeBoundingSphere();
    const tx=(b,c)=>{const t=new T3.Texture(),m=new Image();m.onload=()=>{t.image=m;t.needsUpdate=true;this.G[n].w--};m.src='data:image/jpeg;base64,'+b;if(c)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t};
    const m=new T3.MeshPhongMaterial({map:tx(d.c,1),normalMap:tx(d.n,0),specular:0x9a9da3,shininess:46});m.normalScale.set(1,1);
    // the third channel of the normal picture says how polished it is
    m.onBeforeCompile=q=>{q.uniforms.uLit=this.lit;q.fragmentShader='uniform float uLit;\n'+q.fragmentShader.replace('#include <normal_fragment_maps>',T3.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec3 tN = texture2D( normalMap, vNormalMapUv ).xyz; vec3 mapN = vec3( tN.xy * 2.0 - 1.0, 0.0 ); mapN.z = sqrt( max( .02, 1.0 - dot( mapN.xy, mapN.xy ) ) );')).replace('#include <specularmap_fragment>','float specularStrength = pow( texture2D( normalMap, vNormalMapUv ).z, 1.6 ) * 1.5;')
      // a little of the sky in the metal, so it isn't black in the shade
      .replace('#include <opaque_fragment>','{vec3 rn=reflect(-normalize(vViewPosition),normal);float up=dot(rn,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));outgoingLight+=uLit*(diffuseColor.rgb*(.16+.34*max(0.,dot(normal,normalize(vec3(-.35,.6,.7)))))+specularStrength*.22*pow(max(0.,dot(normal,normalize(vec3(-.25,.5,1.)))),24.));outgoingLight+=ambientLightColor*(.05+.16*smoothstep(-.3,.9,up))*specularStrength*(.5+.5*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.));}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'arms1';
    return this.G[n]={g,m,w:2}}};
{const g0=gunMesh;gunMesh=function(n){const m=g0(n);if(Arms.ok&&Arms.D[n]){const a=Arms.get(n);m.geometry=a.g;m.material=a.m;if(!FREE[n]&&!BUILT[n])m.position.set(-.02,.02,0);if(n==='Launcher')m.position.set(.02,.02,0);m.castShadow=true}return m}}
(function w8(){if(window.ARSD)try{Arms.load()}catch(e){ERR.push('arms '+e.message)}else setTimeout(w8,200)})();