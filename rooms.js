// Rooms that aren't shops: the police station, the flats and the warehouse you can own, and the back room nobody advertises.
// Every city has one black market, one flat, one warehouse, one penthouse and one police station, in different streets each time.
const ROOMN={law:'Police Station',flat:'Flat',ware:'Warehouse',pent:'Penthouse',guns:'Black Market'},
  ROOMC={law:[0xb4bac0,8,0xc3ccd4,0x8a9096,5],flat:[0x8a5a48,1,0xd6cbb8,0x8a6a4a,4],ware:[0x6b6a66,3,0x8a8b88,0x7c7c78,3],pent:[0x2a2e34,8,0xe6dfd2,0x6b4a30,4]};
const ROOM={
  law({sh,B,wall,g,W,f0}){
    B(4.6,1.02,.7,0x2b4866,0,0,.51,.2);B(4.8,.07,.9,0xd8dce0,11,0,1.05,.2);B(4.6,.16,.02,0xe9edf0,0,0,.72,.57);wall(-2.3,2.3,-.2,.6,1.1);B(.5,.36,.05,0x101418,11,1.1,1.28,.05);B(.44,.3,.02,0x8fd0ff,10,1.1,1.29,.02);B(.34,.03,.24,0xf4f1e6,0,-.8,1.1,.25);
    sh.clerk=[0,-.85];sh.till=[0,1.3];sh.desk=[0,1.3];
    // holding cell, back left
    for(let i=0;i<=20;i++)B(.045,2.5,.045,0x4a4f55,11,-4.75+i*.16,1.27,-1.9);for(const y of[.06,1.25,2.5])B(3.3,.06,.08,0x4a4f55,11,-3.15,y,-1.9);for(let i=0;i<=17;i++)B(.045,2.5,.045,0x4a4f55,11,-1.55,1.27,-4.75+i*.165);for(const y of[.06,1.25,2.5])B(.08,.06,2.9,0x4a4f55,11,-1.55,y,-3.3);wall(-4.82,-1.5,-1.98,-1.82,2.6);wall(-1.63,-1.47,-4.82,-1.9,2.6);B(.6,.1,2.4,0x6b5a42,4,-4.4,.46,-3.4);B(.08,.42,2.3,0x4a4f55,11,-4.6,.22,-3.4);
    // interview table, back right, one lamp over it
    B(1.5,.05,.85,0x8d9298,11,2.7,.76,-3.1);for(const x of[-.6,.6])for(const z of[-.3,.3])B(.06,.74,.06,0x4a4f55,11,2.7+x,.37,-3.1+z);wall(1.95,3.45,-3.55,-2.65,.8);B(.3,.06,.3,0x2a2c30,11,2.7,2.35,-3.1);B(.02,.9,.02,0x2a2c30,0,2.7,2.85,-3.1);B(.22,.03,.22,0xfff2cc,10,2.7,2.31,-3.1);for(const z of[-4.05,-2.15]){B(.44,.05,.44,0x3a4046,11,2.7,.45,z);B(.44,.5,.05,0x3a4046,11,2.7,.75,z+(z<-3?-.22:.22));for(const x of[-.19,.19])B(.04,.45,.4,0x2a2c30,11,2.7+x,.22,z)}sh.seat=[2.7,-4.02,0];
    // notices, a map, a bench by the door
    B(2.6,1.5,.04,0x9a7248,4,0,1.95,-4.76);for(let i=0;i<9;i++)B(.42,.5,.02,[0xf4f1e6,0xe9dcae,0xdfe8ea][i%3],0,-1+(i%5)*.5,1.65+(i>4?.6:0),-4.73,0);B(1.8,1.2,.03,0x86a9b8,0,-4.79,0,0);B(.03,1.3,2,0x8fb3a4,0,-4.78,1.8,1.6);for(let i=0;i<7;i++)B(.034,.03,2,0xf4f1e6,0,-4.775,1.25+i*.18,1.6);
    B(.5,.07,2.6,0x2b4a63,0,4.45,.46,2.4);B(.06,.5,2.6,0x2b4a63,0,4.68,.75,2.4);for(const z of[1.3,3.5])B(.4,.42,.06,0x8d9298,11,4.45,.21,z);wall(4.2,4.8,1.05,3.75,.5);
    for(const x of[-4.3])for(const c of[0x1b3a6b])(B(.05,2.6,.05,0xb8a04a,11,x,1.3,3.9),B(.5,.8,.04,c,2,x+.28,2.1,3.9))},
  flat({sh,B,wall,g,W,f0},posh){const wood=posh?0x3a2a1e:0x6b4a30,sofa=posh?0x3a3f45:0x4a5b70;
    // bed
    B(1.7,.28,2.1,wood,4,-3.75,.2,-3.6);B(1.6,.22,2,0xece6da,2,-3.75,.44,-3.6);B(1.64,.12,1.35,posh?0x22324a:0x7c4a3a,2,-3.75,.53,-3.25);for(const s of[-1,1])B(.6,.14,.36,0xf6f2ea,2,-3.75+s*.4,.6,-4.35);B(1.8,.9,.1,wood,4,-3.75,.6,-4.7);wall(-4.7,-2.85,-4.75,-2.5,.6);B(.45,.5,.45,wood,4,-2.45,.25,-4.45);B(.2,.24,.2,0xffe2b0,10,-2.45,.68,-4.45);sh.bed=[-2.35,-3.1];sh.hatch=[-1.7,1.6];B(1.15,.05,1.15,0x3a2c20,4,-1.7,.03,1.6);B(1.0,.03,1.0,0x5a4632,4,-1.7,.065,1.6);for(const s of[-.3,0,.3])B(.02,.034,1.0,0x2a2018,4,-1.7+s,.066,1.6);B(.18,.03,.05,0x9a9ea2,11,-1.7,.09,2);
    // wardrobe that locks
    B(.62,2.1,1.7,wood,4,-4.45,1.05,-.4);B(.02,1.9,.02,0x1a1c1f,0,-4.13,1.05,-.4);for(const z of[-.5,-.3])B(.03,.2,.03,0xc9ccd0,11,-4.12,1.1,z);wall(-4.82,-4.1,-1.3,.5,2.1);sh.stash=[-3.55,-.4];
    // kitchen along the back
    B(3.6,.9,.62,posh?0xe9e6df:0xb9ad97,posh?8:4,2.9,.45,-4.45);B(3.7,.05,.7,posh?0x1f2226:0x5b5347,11,2.9,.93,-4.43);wall(1.1,4.8,-4.8,-4.1,.95);B(3.6,.7,.34,posh?0xe9e6df:0xb9ad97,posh?8:4,2.9,2.05,-4.6);B(.6,.04,.5,0x15171a,11,2.2,.97,-4.42);B(.55,.03,.4,0xc9ccd0,11,3.3,.965,-4.42);B(.05,.3,.05,0xc9ccd0,11,3.3,1.1,-4.62);B(.75,1.9,.7,0xdfe3e6,11,4.4,.95,-3.5);wall(4,4.8,-3.9,-3.1,1.9);
    // sofa, telly, rug
    B(3,.03,2.3,posh?0x6b2f3a:0x8f7a5c,2,2.2,.03,1);B(.95,.42,2.4,sofa,2,4.15,.24,1);B(.3,.55,2.4,sofa,2,4.55,.62,1);for(const s of[-1,1])B(.95,.5,.26,sofa,2,4.15,.35,1+s*1.25);wall(3.7,4.8,-.35,2.35,.6);B(.7,.36,1.1,wood,4,2.6,.18,1);wall(2.25,2.95,.45,1.55,.38);
    const tw=posh?2.2:1.4;B(.4,.5,tw+.5,wood,4,-4.55,.25,2.6);B(.05,tw*.56,tw,0x0c0d10,11,-4.66,1.2,2.6);B(.02,tw*.5,tw*.94,0x3f6f9a,10,-4.62,1.2,2.6);wall(-4.82,-4.3,1.2,4,.55);
    if(posh){B(.04,1.3,2,0xb8862f,11,4.78,2,-1.4);B(.05,1.15,1.85,0x1f4f5a,0,4.76,2,-1.4);for(let i=0;i<5;i++)B(.055,.8-i*.12,.2,[0xe0b020,0xd96a1e,0xe9e6df,0xb3221e,0x2f7a6a][i],0,4.75,2,-2+i*.3);B(1.9,1.05,.5,0x1f2226,8,-.4,.52,-1.7);B(2.1,.06,.7,0xb8862f,11,-.4,1.08,-1.7);wall(-1.45,.65,-2.05,-1.35,1.1);for(const x of[-1,-.1,.6])B(.08,.3,.08,[0x2f6b3c,0x8a2a22,0xc9a227][(x+1)*1.2|0],11,x,1.26,-1.7)}},
  pent(q){ROOM.flat(q,true)},
  ware({sh,B,wall,g,W,f0,r2}){const box1=(x,z,n,c=0x8a6a42)=>{for(let i=0;i<n;i++){B(1.05,.95,1.05,c,4,x,.48+i*.97,z,(r2()-.5)*.2);B(1.08,.08,1.08,0x5a4630,4,x,.9+i*.97,z)}wall(x-.6,x+.6,z-.6,z+.6,n*.97)};
    for(const[x,z,n]of[[-4.1,-4.1,3],[-2.95,-4.1,2],[-4.1,-2.95,2],[4.1,3.9,2],[4.1,2.75,1]])box1(x,z,n);for(let i=0;i<3;i++){g.geo(new T3.CylinderGeometry(.3,.3,.9,16),[0x2f4f58,0x8a3a2a,0x2f4f58][i],11,...(q=>[q[0],f0+.45,q[1]])(W(-4.35+(i%2)*.1,1.1+i*.72)),0)}wall(-4.7,-3.95,.75,2.9,.9);
    // racking and a bench
    for(const x of[1.5,3,4.6])for(const z of[-4.7,-4.05])B(.07,2.4,.07,0x2b5f8a,11,x,1.2,z);for(const y of[.5,1.25,2])B(3.2,.05,.75,0xb7862f,11,3.05,y,-4.38);for(let i=0;i<9;i++)B(.5,.36,.5,[0x9a7248,0x6b5a2d,0x4c5a35][i%3],4,1.7+(i%5)*.68,.72+(i>4?.75:0),-4.38,r2()*.3);wall(1.4,4.7,-4.8,-3.95,2.3);
    // a chair under a bare bulb
    B(.44,.05,.44,0x6b5a42,4,-.9,.46,-2);B(.44,.55,.05,0x6b5a42,4,-.9,.76,-2.22);for(const x of[-.19,.19])for(const z of[-.19,.19])B(.05,.46,.05,0x4a3a28,4,-.9+x,.23,-2+z);B(.01,.9,.01,0x111214,0,-.9,2.85,-2);B(.1,.14,.1,0xfff0c0,10,-.9,2.36,-2);sh.seat=[-.9,-1.97,0];
    // mattress, and a steel cabinet for whatever you don't want found
    B(1,.2,2,0xbfb7a6,2,-1.5,.12,3.4,1.57);B(.5,.12,.36,0xe4ded0,2,-2.3,.28,3.4);sh.bed=[-1.5,2.3];sh.hatch=[1.8,1.3];B(1.25,.05,1.25,0x3a3d41,11,1.8,.03,1.3);B(1.1,.03,1.1,0x6a6d70,11,1.8,.065,1.3);B(.2,.03,.05,0xc9ccd0,11,1.8,.09,1.75);B(.6,1.95,1.3,0x5c666e,11,4.45,.98,-1.5);B(.02,1.8,.02,0x1a1c1f,0,4.14,.98,-1.5);for(const z of[-1.62,-1.38])B(.03,.22,.03,0xc9ccd0,11,4.13,1.05,z);wall(4.1,4.82,-2.2,-.8,1.95);sh.stash=[3.5,-1.5]}};
// the black market is the old gun dealer's layout with the windows boarded up, a job board, and crates that aren't on any invoice
function backRoom({sh,B,wall,g,W,f0,r2}){for(const s of[-1,1])for(let i=0;i<7;i++)B(3.7,.26,.045,[0x6b5438,0x5a452c,0x776044][i%3],4,s*2.95,.78+i*.29,4.99,(r2()-.5)*.012);
  B(.05,1.5,2,0x3a2a1c,4,4.77,1.75,-1.9);B(.04,1.36,1.86,0x9a7248,4,4.75,1.75,-1.9);for(let i=0;i<8;i++){B(.02,.4,.3,[0xf4f1e6,0xe9dcae,0xf0e8da][i%3],0,4.72,1.45+(i%2)*.55,-2.6+(i>>1)*.47,0);B(.03,.04,.04,0xb3221e,0,4.7,1.63+(i%2)*.55,-2.6+(i>>1)*.47)}sh.jobAt=[3.9,-1.6];
  for(const[x,z,c]of[[3.2,-4.2,0x2f8a6a],[4.25,-4.2,0x3f78c8],[4.25,-3.2,0xc94f4a]]){B(.9,.55,.9,0x5a452c,4,x,.28,z);for(let i=0;i<6;i++)B(.22,.09,.26,c,11,x-.26+(i%3)*.26,.59,z-.2+(i>2?.36:0),i)}wall(2.7,4.8,-4.75,-2.7,.6)}
const HOMES=['flat','ware','pent'];

// ---------------------------------------------------------------- the life you've built. Saved with everything else
const LIFE0=()=>({v:1,k:0,c:0,prod:[0,0,0,0,0,0],stash:{},safe:0,props:{},biz:{},till:0,gang:null,turf:{},hate:{},law:null,caps:[],msgs:[],seen:{},ties:0,calls:0,fired:0,xp:0,story:0,ramp:{},fc:0});
// what gets sold on corners. None of it is good for you
const PROD=[{n:'Weed',u:'bag',b:18,c:0x5f7a3a},{n:'Ecstasy',u:'pill',b:26,c:0xd88ab0},{n:'Cocaine',u:'gram',b:130,c:0xf2f0ea},{n:'Heroin',u:'wrap',b:210,c:0x8a6a4a},{n:'Meth',u:'bag',b:95,c:0xbfe0ea},{n:'Ketamine',u:'vial',b:62,c:0xe6e4dc}],LOAD=Infinity;
const FOLKN={home:['Jack','Cooper','Noah','Hamish','Mia','Ruby','Chloe','Isla'],us:['Marcus','Tyler','Andre','Vince','Kayla','Denise','Brooke','Tasha'],uk:['Callum','Harry','Imran','Dev','Poppy','Amelia','Zara','Gemma'],kr:['Minjun','Jiho','Seojun','Dohyun','Jiwoo','Soyeon','Hana','Yuna'],
  il:['Noam','Eitan','Yossi','Amir','Maya','Tamar','Shira','Layla'],ae:['Omar','Khalid','Rashid','Imran','Mariam','Noura','Aisha','Priya'],in:['Arjun','Rohan','Vikram','Farhan','Ananya','Priya','Meera','Zoya'],cn:['Wei','Hao','Jun','Lei','Mei','Lin','Xiu','Yan'],tw:['Chih-wei','Ming','Kai','Jason','Yi-chun','Ting','Mei-ling','Peggy'],hk:['Ka-ho','Chun','Tony','Alvin','Wing','Suki','Mei','Carmen'],
  jp:['Kenji','Haruto','Daichi','Ren','Yui','Sakura','Aoi','Naoko'],mm:['Aung','Min','Zaw','Kyaw','Thiri','Su','Hnin','May'],th:['Somchai','Anan','Niran','Krit','Mali','Ploy','Nok','Suda'],ph:['Jun','Paolo','Rico','Miguel','Maria','Jasmine','Liza','Grace'],mx:['Diego','Mateo','Luis','Carlos','Sofia','Lucia','Elena','Rosa'],co:['Andres','Felipe','Juan','Camilo','Valentina','Daniela','Laura','Paola']};
const nameOf=p=>p.nm||(p.nm=any(FOLKN[LANDID].slice(p.fem?4:0,p.fem?8:4)));

// the two corners where the bosses stand, with their colours on the wall
function addSpots(scene){for(const[t,i,j,s]of[['a',2,6,0],['b',8,3,2]]){const b=blocks[i][j],c=[1,0,-1,0][s],d=[0,1,0,-1][s],park=b.kind==='park',x=b.x+c*21.3-d*5,z=b.z+d*21.3-c*5;places.push({type:'boss',team:t,name:CREWS[t==='a'?0:1][0],x,z,ready:0,r:2.7,fx:c,fz:d,quiet:true});
  const g=new Batch('color'),col=CREWS[t==='a'?0:1][1],P=(o,k)=>[b.x+c*o+d*k,b.z+d*o+c*k],put=(w,h,q,cl,o,y,k,r=0)=>{const[X,Z]=P(o,k);g.add(box(w,h,q,cl),X,y,Z,Math.atan2(c,d)+r)};
  put(.95,.9,.95,0x7a5c3a,20.9,.62,-8.6,.2);put(.8,.75,.8,0x6b5030,20.9,1.45,-8.5,.6);put(.95,.9,.95,0x7a5c3a,21,.62,-7.5,-.1);put(2,.42,.8,0x3a3f45,21,.38,-2.2);put(2,.55,.2,0x3a3f45,20.7,.8,-2.2);for(const e of[-1,1])put(.2,.6,.8,0x3a3f45,21,.45,-2.2+e*1.0);
  {const[X,Z]=P(23.1,-6.4);g.add(dye(new T3.CylinderGeometry(.3,.28,.9,14),0x4a2f22),X,.6,Z);g.add(dye(new T3.CylinderGeometry(.24,.24,.04,14),0xff8a3a),X,1.04,Z);b.posts.push({x:X,z:Z,r:.38,v:.3,h:1.05})}
  for(const k of[-8.5,-7.5]){const[X,Z]=P(20.95,k);b.posts.push({x:X,z:Z,r:.6,v:.5,h:1.1})}{const[X,Z]=P(20.9,-2.2);b.boxes.push({x0:X-(c?.5:1.1),x1:X+(c?.5:1.1),z0:Z-(c?1.1:.5),z1:Z+(c?1.1:.5),h:.62})}
  const m=g.mesh(vcMat);scene.add(m);const q=board2(3.4,1.5,512,226,(y,w,h)=>{y.fillStyle='#'+col.toString(16).padStart(6,'0');y.fillRect(0,0,w,h);y.fillStyle='#0006';y.fillRect(0,h-22,w,22);y.fillStyle='#fff';y.textAlign='center';y.textBaseline='middle';const T=CREWS[t==='a'?0:1][0].toUpperCase().split(' '),L=T.length>2?[T.slice(0,2).join(' '),T.slice(2).join(' ')]:T;L.forEach((v,n)=>{let f=78;do{y.font=`400 ${f}px Bungee,Impact,sans-serif`;f-=4}while(y.measureText(v).width>w-50);y.fillText(v,w/2,h/2-8+(n-(L.length-1)/2)*80)})},false);const[X,Z]=P(park?19.7:20.28,-5);q.position.set(X,park?2.55:3.1,Z);q.rotation.y=Math.atan2(c,d);scene.add(q);if(park){const p=new Batch('color');for(const e of[-1.6,1.6]){const[U,W]=P(19.62,-5+e);p.add(box(.1,3.3,.1,0x33363b),U,1.7,W)}scene.add(p.mesh(vcMat))}}}
