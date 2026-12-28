// Nobody pays cash for a house. A deposit, then a payment every day, worked out the way a bank does it. Miss three and they come for the keys.
const Loan={
  // deposit, yearly interest, months
  T:{home:[.05,.065,360],biz:[.15,.08,120],est:[.15,.08,120],car:[.1,.08,60]},
  L:()=>LF.loans||(LF.loans=[]),
  dep(k,p){return Math.ceil(p*this.T[k][0]/10)*10},
  day(k,p){const[,y,m]=this.T[k],a=p-this.dep(k,p),r=y/12;return Math.max(1,Math.round(a*r/(1-Math.pow(1+r,-m))/30))},
  no(){return stars()?'The bank won\'t see you while the police are after you':this.L().some(q=>q.miss)?'You\'re behind on a loan already':this.L().length>=5?'Five loans is as many as they\'ll give you':''},
  can(k,p){return G.cash>=p||G.cash>=this.dep(k,p)&&!this.no()},
  find(k,id,land=LANDID){return this.L().find(q=>q.k===k&&q.id===id&&(k==='car'||q.land===land))},
  // take the money for something: in full, or the deposit and sign for the rest. False if neither will do
  pay(k,id,n,p,loan){
    if(!loan){if(G.cash<p)return false;OS.why=n;G.cash-=p;return true}
    const w=this.no(),d=this.dep(k,p);if(w){toast(w,'crime');return false}if(G.cash<d)return false;
    OS.why=`${n}, deposit`;const day=this.day(k,p);G.cash-=d;this.L().push({k,id,n,land:LANDID,left:p-d,day,miss:0});
    setTimeout(()=>toast(`${money(day)} a day from now on. It comes out of your bank first`,'crime'),2600);return true},
  // one line for a list of things to buy
  row(k,id,n,p,f){const d=this.dep(k,p),w=this.no();return{n:'Buy it with a loan',d:w||`${money(d)} now, then ${money(this.day(k,p))} a day`,r:money(d),off:!!w||G.cash<d,f}},
  // selling something that isn't paid off: what's owed goes to the bank first
  owed(k,id){const q=this.find(k,id);return q?Math.ceil(q.left):0},
  drop(k,id){const q=this.find(k,id);if(q)this.L().splice(this.L().indexOf(q),1)},
  settle(q){const c=Math.ceil(q.left);if(G.cash<c)return toast(`You need ${money(c)}`);OS.why=`${q.n}, paid off`;G.cash-=c;this.L().splice(this.L().indexOf(q),1);Snd.cash();toast(`${q.n}: paid off. It's all yours`,'good');save()},
  // out of the bank, then the till, then your pocket
  draw(n){let left=n;const b=Math.min(LF.bank||0,left);if(b){LF.bank-=b;left-=b}const t=Math.min(Math.floor(LF.till||0),left);if(t){LF.till-=t;left-=t}const c=Math.min(G.cash,left);if(c){OS.why='Loan payment';G.cash-=c;left-=c}return n-left},
  due(){
    const L=this.L();if(!L.length)return;let paid=0,bad=null;
    for(const q of[...L]){
      q.left+=q.left*(this.T[q.k]||this.T.home)[1]/360;const want=Math.min(Math.ceil(q.left),q.day*(1+q.miss)),all=(LF.bank||0)+Math.floor(LF.till||0)+G.cash;
      if(all>=want){this.draw(want);paid+=want;q.left-=want;q.miss=0;if(q.left<1){L.splice(L.indexOf(q),1);toast(`${q.n}: last payment made. It's all yours`,'good')}}
      else{q.miss++;if(q.miss>=3&&this.take(q)){L.splice(L.indexOf(q),1);bad=q;big('REPOSSESSED',`You missed three payments. The bank took back ${q.n}.`,'bad')}else if(q.miss<3)bad=q,toast(`You missed a payment on ${q.n}. ${3-q.miss} more and they take it`,'crime')}}
    if(paid&&!bad)toast(`Loan payments: ${money(paid)}`,'crime');save()},
  take(q){
    if(q.k==='home'){if(LF.props[q.land])delete LF.props[q.land][q.id];return true}
    if(q.k==='biz'){if(LF.biz[q.land])delete LF.biz[q.land][q.id];return true}
    if(q.k==='est'){if(LF.est&&LF.est[q.land])delete LF.est[q.land][q.id];if(q.land===LANDID){const e=Estate.L.find(e=>e.id===q.id);if(e)Estate.sign(e)}return true}
    if(LF.mycar&&LF.mycar.lid===q.id){const c=Lot.mine;if(c&&!c.removed){if(G.car===c)return false;c.gone();clean()}Lot.mine=null;LF.mycar=(LF.cars||[]).shift()||null;Lot.once=0;return true}
    LF.cars=(LF.cars||[]).filter(M=>M.lid!==q.id);return true},
  // the clock on the wall, not the one on your computer: a payment every 24 hours of the city's time, sleep and all
  step(){const h=Sky.hour;if(this.h!==undefined){const d=(h-this.h+24)%24;if(d<14&&G.mode!=='title'){LF.loanH=(LF.loanH||0)+d;if(LF.loanH>=24){LF.loanH-=24;if(!this.L().length)LF.loanH=0;this.due()}}}this.h=h},
  card(){const L=this.L();if(!L.length)return[];return[head('Loans'),...L.map(q=>card(row(q.n,q.miss?`${q.miss} missed. ${3-q.miss} more and they take it`:`${money(q.day)} a day`,money(Math.ceil(q.left))),btn(`Pay it off, ${money(Math.ceil(q.left))}`,()=>{this.settle(q);redo()},G.cash<Math.ceil(q.left))))]}};
{const w0=APP.Wallet;APP.Wallet=()=>{const L=w0(),i=L.findIndex(e=>e&&/^H\d$/.test(e.tagName));L.splice(i<0?L.length:i,0,...Loan.card());return L}}
