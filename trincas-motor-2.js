// ===== Trincas: regras do jogo, iguais no ecrã e no robô que verificou os níveis =====
// peças: c = 0-5 cor, 6 jóia, 7 bolota; s = 0 normal, 1 risca deitada, 2 risca ao alto, 3 bomba, 4 jóia
const LT=9,NT_=81;
function sorte(s){let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
const mistura=(a,b,c)=>{let h=Math.imul(a^0x9E3779B1,0x85EBCA6B)^Math.imul(b+0x7F4A7C15,0xC2B2AE35)^Math.imul(c+0x165667B1,0x27D4EB2F);h^=h>>>15;h=Math.imul(h,0x2C1B3C6D);h^=h>>>12;h=Math.imul(h,0x297A2D39);return(h^(h>>>15))>>>0};
// ----- formas dos tabuleiros: '1' casa, '0' buraco =====
const FORMAS=[(x,y)=>1,(x,y)=>x>0&&x<8,(x,y)=>y>0&&y<8,(x,y)=>x>0&&x<8&&y>0&&y<8,(x,y)=>!((x===0||x===8)&&(y===0||y===8)),(x,y)=>Math.abs(x-4)+Math.abs(y-4)<7,(x,y)=>Math.abs(x-4)+Math.abs(y-4)<6,
(x,y)=>!(x===4&&y===4),(x,y)=>!((x===3||x===5)&&(y===3||y===5)),(x,y)=>!(x===4&&(y<2||y>6)),(x,y)=>!(y===4&&(x<2||x>6)),(x,y)=>!((x<2||x>6)&&(y<2)),(x,y)=>!((x<2||x>6)&&y>6),(x,y)=>!((x<2||x>6)&&(y<2||y>6)),
(x,y)=>!((x===2||x===6)&&y>2&&y<6),(x,y)=>!((x===0||x===8)&&y>2&&y<6),(x,y)=>!((y===0||y===8)&&x>2&&x<6),(x,y)=>!(x>2&&x<6&&y===4),(x,y)=>!(x===4&&y>2&&y<6),(x,y)=>x+y>1&&8-x+y>1&&x+8-y>1&&16-x-y>1,
(x,y)=>!(x===4&&y%2===1),(x,y)=>!((x===1||x===7)&&(y===1||y===7)),(x,y)=>!((x===2||x===6)&&(y===2||y===6)),(x,y)=>y>1||x>1&&x<7,(x,y)=>y<7||x>1&&x<7,(x,y)=>Math.abs(x-4)<=1+y*.6,(x,y)=>Math.abs(x-4)<=1+(8-y)*.6,(x,y)=>Math.abs(x-4)<=2+Math.abs(y-4)*.6,(x,y)=>Math.abs(y-4)<=2+Math.abs(x-4)*.7,
(x,y)=>x!==4||y>5||y<1,(x,y)=>!(y<3&&x>2&&x<6&&y>0),(x,y)=>!(y>5&&x>2&&x<6&&y<8),(x,y)=>!((x===0||x===8)&&y%3===1),(x,y)=>!((y===0)&&x%2===1),(x,y)=>(x-4)**2+(y-4)**2<21,(x,y)=>(x-4)**2+(y-4)**2<21&&!(x===4&&y===4),(x,y)=>!(x%4===2&&y%4===2),(x,y)=>!((x===4)&&(y===2||y===6))&&!((y===4)&&(x===2||x===6)),
(x,y)=>!(x<3&&y<3&&x+y<3)&&!(x>5&&y>5&&x+y>13),(x,y)=>!(x>5&&y<3&&(8-x)+y<3)&&!(x<3&&y>5&&x+(8-y)<3)];
// ----- receita de um nível: i = 0..2399; [semente, jogadas] vêm da lista verificada =====
const POR_MUNDO=40,TOTAL_N=2400;
const grau=i=>{const p=i%POR_MUNDO;if(i<10)return 0;if(p===39)return 3;if(p%10===9)return 2;if(p%5===0)return 0;return p%7===3&&i>60?2:1};
function receita(i,sem){const r=sorte(mistura(sem,i,77)),w=i/POR_MUNDO|0,p=i%POR_MUNDO,g=grau(i),pr=Math.min(1,i/1400),ri=n=>r()*n|0,L={i,g,sem};
 L.nc=i<14?4:i<50?5:r()<(g>=2?.30:.12)+pr*.18?6:r()<.06?4:5;
 const f=i<6?[1,2,3][i%3]:ri(FORMAS.length),F=FORMAS[f];L.forma=f;const m=new Uint8Array(NT_);for(let y=0;y<9;y++)for(let x=0;x<9;x++)m[y*9+x]=F(x,y)?1:0;
 L.m=m;L.gel=new Uint8Array(NT_);L.cx=new Uint8Array(NT_);L.te=new Uint8Array(NT_);L.bo=new Uint8Array(NT_);L.met=[];L.bol=0;
 // mecânicas disponíveis e escolha das deste nível
 const K=['cor'];if(i>=7)K.push('gel','gel');if(i>=16)K.push('cx','cx');if(i>=26)K.push('bol');if(i>=48)K.push('te');if(i>=88)K.push('bo');
 let q=[K[ri(K.length)]];const novo={7:'gel',16:'cx',26:'bol',48:'te',88:'bo'}[i];if(novo)q=[novo];if(i>=30&&r()<.42+.42*pr+(g>=2?.15:0)&&!novo)q.push(K[ri(K.length)]);if(i>=200&&r()<.12+.3*pr)q.push(K[ri(K.length)]);if(i<7)q=['cor'];q=[...new Set(q)];
 // desenho simétrico de casas
 const sim=(prob,y0,y1)=>{const o=[],modo=ri(3);const fam=ri(7),a=ri(3),b=2+ri(2);for(let y=y0;y<=y1;y++)for(let x=0;x<=4;x++){const d=[(x+y+a)%b===0,y%b===a%b,x%b===a%b,Math.abs(x-4)+Math.abs(y-4)<=2+a,Math.abs(Math.abs(x-4)-Math.abs(y-4))<=(a?1:0),y>=5-a,(x*3+y*5+a)%4<2][fam];if(!d||r()>prob)continue;for(const X of modo===2?[r()<.5?x:8-x]:[x,8-x]){const k=y*9+X;if(m[k])o.push(k)}}return[...new Set(o)]};
 const casas=[];for(let k=0;k<81;k++)if(m[k])casas.push(k);
 if(q.includes('gel')){let o=sim(.95,0,8);if(o.length<12)o=casas.filter(()=>r()<.5);const mx=22+(pr*30|0);while(o.length>mx)o.splice(ri(o.length),1);const dup=i<40?0:Math.min(.65,.12+pr*.5);for(const k of o)L.gel[k]=r()<dup?2:1}
 if(q.includes('cx')){let o=sim(.85,1,8);if(o.length<6)o=casas.filter(k=>k>26&&r()<.25);const mx=Math.min(26,10+(pr*18|0));while(o.length>mx)o.splice(ri(o.length),1);for(const k of o)L.cx[k]=i<40?1:1+(r()<.25+pr*.4?1:0)+(i>300&&r()<.10+pr*.18?1:0)}
 if(q.includes('te')){let o=sim(.8,0,8).filter(k=>!L.cx[k]);const mx=Math.min(24,8+(pr*16|0));while(o.length>mx)o.splice(ri(o.length),1);for(const k of o)L.te[k]=1;if(q.length===1||!q.some(z=>'gel cx bol cor'.includes(z)))q.push('cor')}
 if(q.includes('bo')){const o=casas.filter(k=>k>44&&!L.cx[k]&&!L.te[k]),n=i===88?1+0*ri(3):2+ri(3)+(pr*3|0);for(let j=0;j<n&&o.length;j++)L.bo[o.splice(ri(o.length),1)[0]]=1;if(i===88||!q.some(z=>'gel cx bol cor'.includes(z)))q.push(i===88?'cor':r()<.5?'gel':'cor');if(q.includes('gel')&&!L.gel.some(Boolean))for(const k of casas)if(r()<.3)L.gel[k]=1}
 if(q.includes('bol')){L.bol=2+ri(2)+(pr*2|0);L.met.push(['i',L.bol])}
 if(q.includes('cor')){const n=1+(i>5?1:0)*ri(2)+(g>=2&&i>100?ri(2):0),cs=[];while(cs.length<Math.min(n,3)){const c=ri(L.nc);if(!cs.includes(c))cs.push(c)}const ba=i<4?12+i*2:18+ri(10)+(pr*22|0)+(g>=2?6:0);for(const c of cs)L.met.push([c,Math.max(10,Math.round(ba*(n===1?1.25:n===2?.95:.8)))])}
 const g_=L.gel.reduce((a,b)=>a+(b?1:0),0),c_=L.cx.reduce((a,b)=>a+(b?1:0),0);if(g_)L.met.push(['g',g_]);if(c_&&q.includes('cx'))L.met.push(['b',c_]);if(L.met.length>4)L.met.length=4;
 return L}
// ----- partida =====
function Jogo(L,tent){const S=mistura(L.sem,L.i+1,tent||0),r=sorte(S),J={L,m:L.m,P:new Array(81).fill(null),gel:L.gel.slice(),cx:L.cx.slice(),te:L.te.slice(),bo:L.bo.slice(),pts:0,falta:L.met.map(t=>t[1]),jog:0,casc:0,maxc:0,id:1},ks=new Int32Array(9);
 let bolT=L.bol,boloDest=false;const nc=L.nc;
 const topo=[];for(let x=0;x<9;x++){let t=-1;for(let y=0;y<9;y++)if(J.m[y*9+x]){t=y;break}topo.push(t)}const fundo=[];for(let x=0;x<9;x++){let t=-1;for(let y=8;y>=0;y--)if(J.m[y*9+x]){t=y;break}fundo.push(t)}J.fundo=fundo;
 const cor=x=>mistura(S,x+11,ks[x]++)%nc,nova=(c,s)=>({c,s:s||0,id:J.id++}),naMesa=()=>{let n=0;for(const p of J.P)if(p&&p.c===7)n++;return n};
 const livre=k=>J.m[k]&&!J.cx[k]&&!J.bo[k],move=k=>J.P[k]&&!J.te[k];J.move=move;
 // enche sem trincas feitas
 for(let y=0;y<9;y++)for(let x=0;x<9;x++){const k=y*9+x;if(!livre(k))continue;let c,g=0;do c=r()*nc|0;while(g++<40&&((x>1&&J.P[k-1]&&J.P[k-2]&&J.P[k-1].c===c&&J.P[k-2].c===c)||(y>1&&J.P[k-9]&&J.P[k-18]&&J.P[k-9].c===c&&J.P[k-18].c===c)));J.P[k]=nova(c)}
 if(bolT){const n=Math.min(2,bolT),cs=[];for(let x=0;x<9;x++)if(topo[x]>=0&&fundo[x]-topo[x]>3&&livre(topo[x]*9+x)&&!J.te[topo[x]*9+x])cs.push(x);for(let j=0;j<n&&cs.length;j++){const x=cs.splice(r()*cs.length|0,1)[0];J.P[topo[x]*9+x]=nova(7);bolT--}}
 function grupos(){const P=J.P,H=new Uint8Array(81),V=new Uint8Array(81);let ha=false;
  for(let y=0;y<9;y++)for(let x=0;x<9;){const k=y*9+x,p=P[k];let n=1;if(p&&p.c<6){while(x+n<9&&P[k+n]&&P[k+n].c===p.c)n++;if(n>2){ha=true;for(let j=0;j<n;j++)H[k+j]=n}}x+=n}
  for(let x=0;x<9;x++)for(let y=0;y<9;){const k=y*9+x,p=P[k];let n=1;if(p&&p.c<6){while(y+n<9&&P[k+n*9]&&P[k+n*9].c===p.c)n++;if(n>2){ha=true;for(let j=0;j<n;j++)V[k+j*9]=n}}y+=n}
  if(!ha)return[];const vis=new Uint8Array(81),G=[];for(let s=0;s<81;s++){if(!(H[s]||V[s])||vis[s])continue;const q=[s],o=[],c=P[s].c;vis[s]=1;while(q.length){const k=q.pop();o.push(k);const x=k%9;for(const[z,ok,L_]of[[k-1,x>0,H],[k+1,x<8,H],[k-9,k>8,V],[k+9,k<72,V]])if(ok&&!vis[z]&&L_[k]&&L_[z]&&P[z]&&P[z].c===c){vis[z]=1;q.push(z)}}
   let mh=0,mv=0;for(const k of o){mh=Math.max(mh,H[k]);mv=Math.max(mv,V[k])}G.push({k:o,c,mh,mv,H,V})}return G}
 J.grupos=grupos;
 function area(k,s,o){const x=k%9,y=k/9|0;if(s===1)for(let i=0;i<9;i++)o.push(y*9+i);else if(s===2)for(let i=0;i<9;i++)o.push(i*9+x);else if(s===3)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+a,Y=y+b;if(X>=0&&X<9&&Y>=0&&Y<9)o.push(Y*9+X)}else if(s===5)for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const X=x+a,Y=y+b;if(X>=0&&X<9&&Y>=0&&Y<9)o.push(Y*9+X)}}
 const baixa=(t,n)=>{for(let j=0;j<L.met.length;j++)if(L.met[j][0]===t&&J.falta[j]>0)J.falta[j]=Math.max(0,J.falta[j]-n)};
 // tira peças: "dir" são casas atingidas; "viz" espalha estrago às caixas ao lado (só nas trincas)
 function limpa(dir,viz,cria,ev){const feito=new Uint8Array(81),q=dir.slice(),dn=new Uint8Array(81);let n=0;
  const bate=k=>{if(dn[k])return;dn[k]=1;if(J.cx[k]){J.cx[k]--;ev.push(['cx',k,J.cx[k]]);if(!J.cx[k]){baixa('b',1);J.pts+=100}}else if(J.bo[k]){J.bo[k]=0;boloDest=true;ev.push(['bo',k]);J.pts+=50}};
  while(q.length){const k=q.shift();if(feito[k]||!J.m[k])continue;feito[k]=1;if(J.cx[k]||J.bo[k]){bate(k);continue}const p=J.P[k];
   if(p&&p.c===7)continue;if(J.te[k]){J.te[k]=0;ev.push(['te',k]);J.pts+=50;continue}
   if(p){J.P[k]=null;n++;ev.push(['x',k,p]);if(p.c<6)baixa(p.c,1);if(p.s&&p.s<4){ev.push(['esp',k,p.s,p.c]);area(k,p.s,q)}else if(p.s===4){const c=maisCor();ev.push(['joia',k,c]);for(let z=0;z<81;z++)if(J.P[z]&&J.P[z].c===c)q.push(z)}}
   if(J.gel[k]&&p){J.gel[k]--;ev.push(['gel',k]);if(!J.gel[k])baixa('g',1);J.pts+=50}
   if(viz[k]){const x=k%9;if(x>0)bate(k-1);if(x<8)bate(k+1);if(k>8)bate(k-9);if(k<72)bate(k+9)}}
  J.pts+=n*20*(1+Math.min(9,J.casc));for(const[k,c,s]of cria)if(!J.P[k]&&livre(k)){J.P[k]=nova(c,s);J.pts+=[0,60,60,120,200][s];ev.push(['cria',k,s])}return n}
 function maisCor(){const n=[0,0,0,0,0,0];for(const p of J.P)if(p&&p.c<6)n[p.c]++;let b=0;for(let c=1;c<6;c++)if(n[c]>n[b])b=c;return b}
 // queda: devolve os movimentos para desenhar
 J.cai=()=>{const P=J.P,orig=new Map();let mexeu=true;for(let k=0;k<81;k++)if(P[k])orig.set(P[k].id,[k%9,k/9|0]);const novos=new Int32Array(9);
  while(mexeu){mexeu=false;for(let y=8;y>=0;y--)for(let x=0;x<9;x++){const k=y*9+x;if(!livre(k)||P[k])continue;let j=y-1;while(j>=0&&!J.m[j*9+x])j--;
     if(j<0){let c;if(J.pedeBol&&fundo[x]-topo[x]>3){J.pedeBol=false;bolT--;c=7}else c=cor(x);P[k]=nova(c);novos[x]++;orig.set(P[k].id,[x,topo[x]-novos[x]]);mexeu=true;continue}
     const a=j*9+x;if(P[a]&&!J.te[a]){P[k]=P[a];P[a]=null;mexeu=true;continue}
     if(P[a]||!livre(a)){// tapado por cima: escorrega de lado
      for(const d of(x+y)&1?[-1,1]:[1,-1]){const X=x+d,b=(y-1)*9+X;if(y<1||X<0||X>8||!J.m[b]||!P[b]||J.te[b])continue;const deb=y*9+X;if(J.m[deb]&&livre(deb)&&!P[deb])continue;P[k]=P[b];P[b]=null;mexeu=true;break}}
     else if(!P[a]){let t=j,bl=false;while(t>=0){const q=t*9+x;if(J.m[q]&&(!livre(q)||(P[q]&&J.te[q]))){bl=true;break}t--}
      if(bl){/* espera que a casa de cima encha de lado */}}}}
  const mv=[];for(let k=0;k<81;k++)if(P[k]){const o=orig.get(P[k].id);if(o&&(o[0]!==k%9||o[1]!==(k/9|0)))mv.push([P[k],o[0],o[1],k%9,k/9|0])}return mv};
 // bolotas que chegaram ao fundo
 J.saidas=()=>{const o=[];for(let x=0;x<9;x++){if(fundo[x]<0)continue;const k=fundo[x]*9+x;if(J.P[k]&&J.P[k].c===7){o.push(k);J.P[k]=null;baixa('i',1);J.pts+=1000}}return o};
 function criar(G,pref){const o=[];for(const g of G){let s=0;if(g.mh>4||g.mv>4)s=4;else if(g.mh>2&&g.mv>2)s=3;else if(g.mh===4)s=2;else if(g.mv===4)s=1;if(!s)continue;let k=pref.find(z=>g.k.includes(z)&&!J.te[z]);if(k===undefined){const c=g.k.filter(z=>!J.te[z]&&(s!==3||(g.H[z]&&g.V[z])));k=c.length?c[c.length>>1]:g.k.find(z=>!J.te[z])}if(k!==undefined)o.push([k,s===4?6:g.c,s])}return o}
 // uma onda de trincas; false quando já não há
 J.onda=(pref)=>{const G=grupos();if(!G.length)return null;const ev=[],dir=[],viz=new Uint8Array(81);for(const g of G)for(const k of g.k){dir.push(k);viz[k]=1}limpa(dir,viz,criar(G,pref||[]),ev);J.casc++;J.maxc=Math.max(J.maxc,J.casc);return ev};
 const viz=(a,b)=>{const d=Math.abs(a-b);return d===9||(d===1&&(a/9|0)===(b/9|0))};
 J.combo=(a,b)=>{const p=J.P[a],q=J.P[b];if(!p||!q||p.c===7||q.c===7)return false;return p.s===4||q.s===4||(p.s>0&&q.s>0)};
 J.vale=(a,b)=>{if(!viz(a,b)||!J.m[a]||!J.m[b]||!move(a)||!move(b))return false;if(J.combo(a,b))return true;const P=J.P;if(P[a].c===P[b].c)return false;[P[a],P[b]]=[P[b],P[a]];const r=liga(a)||liga(b);[P[a],P[b]]=[P[b],P[a]];return r};
 function liga(k){const P=J.P,c=P[k].c;if(c>5)return false;const x=k%9;let n=1,z=k;while(z%9>0&&P[z-1]&&P[z-1].c===c){n++;z--}z=k;while(z%9<8&&P[z+1]&&P[z+1].c===c){n++;z++}if(n>2)return true;n=1;z=k;while(z>8&&P[z-9]&&P[z-9].c===c){n++;z-=9}z=k;while(z<72&&P[z+9]&&P[z+9].c===c){n++;z+=9}return n>2}
 J.trocas=()=>{const o=[];for(let k=0;k<81;k++){if(!J.P[k])continue;if(k%9<8&&J.P[k+1]&&J.vale(k,k+1))o.push([k,k+1]);if(k<72&&J.P[k+9]&&J.vale(k,k+9))o.push([k,k+9])}return o};
 // faz a troca; devolve os acontecimentos da combinação especial, se houver
 J.troca=(a,b)=>{const P=J.P,cb=J.combo(a,b);J.casc=0;J.jog++;boloDest=false;[P[a],P[b]]=[P[b],P[a]];if(!cb)return null;const ev=[],p=P[a],q=P[b],dir=[];// p está em a, q em b
  if(p.s===4&&q.s===4){for(let k=0;k<81;k++)dir.push(k);P[a]=P[b]=null;ev.push(['x',a,p],['x',b,q],['tudo',b])}
  else if(p.s===4||q.s===4){const jk=p.s===4?a:b,o=p.s===4?q:p;P[jk]=null;ev.push(['x',jk,p.s===4?p:q],['joia',jk,o.c]);for(let k=0;k<81;k++)if(P[k]&&P[k].c===o.c){if(o.s&&!J.te[k]&&!P[k].s)P[k].s=o.s===3?3:1+(k&1);dir.push(k)}if(J.gel[jk]){J.gel[jk]--;ev.push(['gel',jk]);if(!J.gel[jk])baixa('g',1)}}
  else{const s1=p.s,s2=q.s;p.s=q.s=0;dir.push(a,b);const x=b%9,y=b/9|0;if(s1<3&&s2<3){area(b,1,dir);area(b,2,dir);ev.push(['esp',b,1,q.c],['esp',b,2,q.c])}else if(s1===3&&s2===3){area(b,5,dir);ev.push(['esp',b,5,q.c])}else for(let d=-1;d<2;d++){if(y+d>=0&&y+d<9){area((y+d)*9+x,1,dir);ev.push(['esp',(y+d)*9+x,1,q.c])}if(x+d>=0&&x+d<9){area(y*9+x+d,2,dir);ev.push(['esp',y*9+x+d,2,q.c])}}}
  limpa(dir,new Uint8Array(81),[],ev);J.casc=1;return ev};
 J.martelo=k=>{const ev=[];J.casc=0;boloDest=true;limpa([k],new Uint8Array(81),[],ev);return ev};
 // fim da jogada: o bolor cresce se ninguém lhe tocou, e pede-se nova bolota
 J.fecha=()=>{let ev=null;const B=[];for(let k=0;k<81;k++)if(J.bo[k])B.push(k);if(B.length&&!boloDest){const c=[];for(const k of B){const x=k%9;for(const[z,ok]of[[k-9,k>8],[k-1,x>0],[k+1,x<8],[k+9,k<72]])if(ok&&J.m[z]&&J.P[z]&&!J.te[z]&&!J.cx[z]&&J.P[z].c<6&&!J.P[z].s)c.push(z)}if(c.length){const k=c[r()*c.length|0];J.P[k]=null;J.bo[k]=1;ev=k}}
  if(bolT>0&&naMesa()<2)J.pedeBol=true;return ev};
 J.baralha=()=>{for(let t=0;t<60;t++){const ks=[];for(let k=0;k<81;k++)if(J.P[k]&&!J.te[k]&&J.P[k].c!==7)ks.push(k);const ps=ks.map(k=>J.P[k]);for(let i=ps.length-1;i>0;i--){const j=r()*(i+1)|0;[ps[i],ps[j]]=[ps[j],ps[i]]}ks.forEach((k,i)=>J.P[k]=ps[i]);if(!grupos().length&&J.trocas().length)return true}
  for(let k=0;k<81;k++)if(J.P[k]&&!J.te[k]&&J.P[k].c<6)J.P[k]=nova(r()*nc|0);return !!J.trocas().length};
 J.ganhou=()=>J.falta.every(v=>v===0);J.resolve=()=>{for(let g=0;g<40;g++){J.cai();const s=J.saidas();if(s.length)continue;if(!J.onda())break}};
 for(let t=0;t<30&&!J.trocas().length;t++)J.baralha();
 return J}
// ----- robô: joga como uma pessoa atenta, sem ver o futuro =====
function robo(J,r,esperto){const T=J.trocas();if(!T.length)return null;const nec={};J.L.met.forEach((t,j)=>{if(J.falta[j]>0)nec[t[0]]=1});let b=-1e9,m=T[0];const P=J.P;const bx=[];for(let k=0;k<81;k++)if(P[k]&&P[k].c===7)bx.push(k);
 for(const[a,z]of T){let v=r()*(esperto?5:14);if(J.combo(a,z))v+=P[a].s===4&&P[z].s===4?80:P[a].s===4||P[z].s===4?42:36;else{[P[a],P[z]]=[P[z],P[a]];const G=J.grupos();for(const g of G){let s=0;if(g.mh>4||g.mv>4)s=34;else if(g.mh>2&&g.mv>2)s=20;else if(g.mh===4||g.mv===4)s=15;v+=s;const cas=[];for(const k of g.k){const p=P[k];cas.push(k);if(p.s===1)for(let i=0;i<9;i++)cas.push((k/9|0)*9+i);else if(p.s===2)for(let i=0;i<9;i++)cas.push(i*9+k%9);else if(p.s===3)for(const d of[-10,-9,-8,-1,1,8,9,10])if(k+d>=0&&k+d<81)cas.push(k+d);const x=k%9;for(const[q,ok]of[[k-1,x>0],[k+1,x<8],[k-9,k>8],[k+9,k<72]])if(ok){if(J.cx[q])v+=nec.b?7:2;if(J.bo[q])v+=6}}
     for(const k of cas){if(!J.m[k])continue;v+=.6+(k/9|0)*.18;if(J.te[k])v+=4;if(P[k]&&nec[P[k].c])v+=2.6;if(J.gel[k])v+=nec.g?5:0;if(J.cx[k])v+=4;for(const q of bx)if(q%9===k%9&&k>q)v+=5}}
    for(const k of[a,z])if(P[k].c===7){const d=J.fundo[k%9]-(k/9|0);v+=8-d}[P[a],P[z]]=[P[z],P[a]]}
  if(v>b){b=v;m=[a,z]}}return m}
function joga(J,r,max,esperto){while(J.jog<max){let t=robo(J,r,esperto);if(!t){if(!J.baralha())return 999;t=robo(J,r,esperto);if(!t)return 999}J.troca(t[0],t[1]);J.resolve();if(J.ganhou())return J.jog;if(J.fecha()!==null)J.resolve();if(J.pedeBol)J.resolve();if(J.ganhou())return J.jog}return 999}
