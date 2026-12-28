'use strict';
/* ---------- níveis ---------- */
const rngOf=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const PAR={33:4,44:5,55:7,66:10,77:13,88:17,34:5,45:7,56:10,57:12,67:13,68:16,78:18,89:22};
const CH=[
 ['Primeira prateleira','Aprenda a ler o número de acertos.',[33,33,44,44,55,55,55,66],{}],
 ['Adega cheia','Mais garrafas, mais possibilidades. Use o caderno.',[66,66,66,77,77,77,88,88],{}],
 ['Garrafas intrusas','Sobram garrafas: algumas não fazem parte da ordem.',[34,45,45,56,57,67,68,78],{}],
 ['Contra o relógio','O tempo é curto. Pense antes de tocar.',[44,55,55,66,66,77,56,67],{clock:1}],
 ['Às cegas','O número de acertos só aparece a cada duas trocas.',[44,55,56,66,67,77,78,89],{blind:1}],
 ['Garrafas gêmeas','Há garrafas repetidas. Gêmeas são iguais: tanto faz qual delas vai em cada lugar.',[[44,4,{tw:1}],[55,6,{tw:1}],[55,5,{tw:2}],[66,8,{tw:1}],[66,7,{tw:2}],[77,11,{tw:1}],[77,10,{tw:2}],[88,13,{tw:2}]],{}],
 ['Só vizinhas','Só dá para trocar garrafas que estão lado a lado.',[[33,4],[44,8],[44,8],[55,13],[55,13],[66,20],[66,20],[77,28]],{adj:1}],
 ['Termômetro','O número é a distância: a soma de quantas casas cada garrafa está longe do lugar. Chegue a zero.',[[44,5],[55,6],[55,6],[66,9],[66,9],[77,11],[77,11],[88,13]],{dist:1}],
 ['De cabeça','O caderno fica fechado. Guarde as tentativas na memória.',[44,55,45,55,56,66,67,77],{nb:1}],
 ['Lenda','Agora as regras se misturam.',[[66,8,{tw:1,clock:1}],[55,13,{adj:1,blind:1}],[67,13,{clock:1}],[77,11,{dist:1,clock:1}],[66,15,{adj:1,dist:1}],[78,18,{nb:1}],[88,13,{tw:2,blind:1}],[89,22,{clock:1,blind:1,nb:1}]],{}],
 ['Jogadas contadas','Você tem um número máximo de jogadas. Acabou, perdeu.',[44,55,55,66,66,77,67,88],{lim:1}],
 ['Luz apagada','As cores sumiram. Guie-se pela forma e pelo símbolo.',[55,66,66,67,77,77,78,88],{dark:1}],
 ['Garrafas presas','Garrafas com cadeado só se mexem depois de 2 acertos.',[55,55,66,66,77,77,88,89],{lock:1}],
 ['Prateleira viva','A cada 4 jogadas, a prateleira troca duas garrafas sozinha.',[44,55,55,66,66,77,77,88],{liv:1}],
 ['Vizinhas no escuro','Só trocas lado a lado, sem as cores.',[44,55,55,55,66,66,66,77],{adj:1,dark:1}],
 ['Gêmeas contadas','Garrafas repetidas e jogadas no limite.',[[55,0,{tw:1}],[55,0,{tw:2}],[66,0,{tw:1}],[66,0,{tw:2}],[77,0,{tw:1}],[77,0,{tw:2}],[88,0,{tw:1}],[88,0,{tw:3}]],{lim:1}],
 ['Termômetro vivo','O número é a distância, e a prateleira se mexe.',[55,55,66,66,66,77,77,88],{dist:1,liv:1}],
 ['Cadeado e relógio','Garrafas presas com o tempo correndo.',[55,66,66,67,77,77,78,88],{lock:1,clock:1}],
 ['Cegas e presas','Resultado a cada duas trocas, com cadeados.',[55,66,66,67,77,77,78,88],{lock:1,blind:1}],
 ['Memória no escuro','Sem caderno e sem cores.',[55,56,66,66,67,77,78,88],{nb:1,dark:1}],
 ['Passo a passo','Só vizinhas, e o número é a distância.',[55,66,66,66,77,77,77,88],{adj:1,dist:1}],
 ['Intrusas contadas','Garrafas a mais e jogadas a menos.',[56,57,67,67,68,78,78,89],{lim:1}],
 ['Relógio vivo','O tempo corre e a prateleira não para.',[55,55,66,66,67,77,77,88],{clock:1,liv:1}],
 ['Tudo junto','Três regras de cada vez.',[[66,0,{lim:1,dark:1,tw:1}],[66,0,{adj:1,dist:1,clock:1}],[67,0,{lock:1,dark:1,blind:1}],[77,0,{liv:1,nb:1,dark:1}],[77,0,{dist:1,lim:1,dark:1}],[78,0,{lock:1,clock:1,nb:1}],[88,0,{tw:2,blind:1,lim:1}],[88,0,{liv:1,lock:1,dark:1}]],{}],
 ['Grão-mestre','As oito fases mais difíceis feitas à mão.',[[77,0,{adj:1,dist:1,dark:1}],[78,0,{lim:1,blind:1,dark:1}],[88,0,{lock:1,liv:1,clock:1}],[88,0,{dist:1,nb:1,lim:1}],[89,0,{lock:1,blind:1,nb:1}],[88,0,{tw:3,dark:1,lim:1,nb:1}],[89,0,{liv:1,dark:1,clock:1}],[89,0,{lock:1,blind:1,dark:1,nb:1,clock:1}]],{}]],NCH=CH.length;
/* depois das fases feitas à mão, o jogo inventa outras: cada número gera sempre a mesma combinação de regras */
const COMBO=[{lim:1},{dark:1},{lock:1},{liv:1},{blind:1},{nb:1},{clock:1},{adj:1},{dist:1},{tw:1},{tw:2}];
for(let c=NCH,n=NCH*8+1;c<125;c++){const cs=[];for(let i=0;i<8;i++,n++){const r=rngOf('fase'+n),o={},want=2+(n>400)+(r()<.35);
  while(Object.keys(o).length<want){const z=COMBO[r()*COMBO.length|0],k=Object.keys(z)[0];if(o[k]||k==='adj'&&(o.lock||o.tw)||k==='lock'&&(o.adj||o.dist)||k==='dist'&&(o.tw||o.lock)||k==='tw'&&(o.dist||o.adj)||k==='lim'&&o.clock||k==='clock'&&o.lim)continue;o[k]=z[k]}
  const sz=o.adj?5+(r()*3|0):6+(r()*3|0),ex=!o.adj&&!o.dist&&!o.tw&&r()<.45?1:0;cs.push([sz*10+sz+ex,0,o])}CH.push(['Infinito '+(c-NCH+1),'Regras sorteadas pelo jogo.',cs,{}])}
const RULE={tw:'há garrafas gêmeas',adj:'só vizinhas trocam de lugar',dist:'o número é a distância até a ordem',clock:'o tempo é curto',blind:'o resultado sai a cada duas trocas',nb:'o caderno fica fechado',lim:'as jogadas são contadas',dark:'as cores estão apagadas',lock:'cadeados abrem com 2 acertos',liv:'a prateleira troca duas garrafas a cada 4 jogadas'};
const ruleText=o=>{const t=Object.keys(RULE).filter(k=>o[k]).map(k=>RULE[k]);if(o.t>o.s)t.unshift(o.t-o.s>1?'há garrafas intrusas':'há uma garrafa intrusa');const x=t.length>1?t.slice(0,-1).join(', ')+' e '+t[t.length-1]:t[0]||'';return x&&x[0].toUpperCase()+x.slice(1)+'.'};
const TWP={41:4,42:3,51:6,52:5,61:8,62:7,63:6,71:11,72:10,73:9,81:15,82:13,83:12,84:11},ADJ={3:4,4:8,5:13,6:20,7:28,8:38},DST={3:3,4:5,5:6,6:9,7:11,8:13},ADS={3:3,4:6,5:10,6:15,7:21,8:28};
const base0=(k,z)=>{const s=k/10|0;return z.adj&&z.dist?ADS[s]:z.adj?ADJ[s]:z.dist?DST[s]:z.tw?TWP[s*10+z.tw]:PAR[k]};
const mk=(e,o={})=>{const[k,p,q]=Array.isArray(e)?e:[e],z={...o,...q};const par=Math.ceil((p||base0(k,z))*(z.blind?1.3:1)*(z.liv?1.25:1))+(z.lock?2:0);return{tw:0,...z,s:k/10|0,t:k%10,par,lim:z.lim?Math.ceil(par*1.9):0,blind:!!z.blind,limit:z.clock?Math.max(35,par*7):0}};
const LV=CH.flatMap(([ch,,cs,o],ci)=>cs.map(e=>{const l=mk(e,o);return{...l,ch,ci,base:Math.round(l.par*20*(ci>=NCH?1.75:ci>8?1.5:ci>2?1.25:1))}})),NL=LV.length;
const WEEK=[[78,18],[88,13,{tw:2}],[77,11,{dist:1}],[66,20,{adj:1}],[77,13,{blind:1}],[66,15,{adj:1,dist:1}],[89,22]];
const wkey=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return dkey(d)};
const weekOf=k=>mk(WEEK[Math.round(Date.parse(k+'T12:00Z')/6048e5)%WEEK.length]);
const BOARD={day:['dd',()=>dkey()],wk:['wk',wkey]};
const DAYC=[56,55,66,57,67,77,78];
const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const shuf=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const hitsOf=(a,b,s)=>{let c=0;for(let i=0;i<s;i++)c+=a[i]===b[i];return c};
const fbk=(a,g)=>{if(!g.dist)return hitsOf(a,g.sec,g.s);let d=0;for(let i=0;i<g.s;i++)d+=Math.abs(i-g.sec.indexOf(a[i]));return d};
/* tudo o que define uma partida, menos a tela */
const deal=(s,t,r,tw=0)=>{const ids=shuf([...B.keys()],r).slice(0,t),set=ids.map((x,i)=>i<2*tw&&i%2?ids[i-1]:x),cur=shuf(set.slice(),r);let sec;do sec=shuf(set.slice(),r);while(hitsOf(cur,sec,s));return{cur,sec:sec.slice(0,s)}};

function analyse(g){const all=[],s=g.s,set=g.cur.slice().sort((a,b)=>a-b),fz=(a,h)=>{if(!g.dist)return hitsOf(a,h,s);let d=0;for(let i=0;i<s;i++)d+=Math.abs(i-a.indexOf(h[i]));return d};
 (function rec(a,u){if(a.length===s){all.push(a.slice());return}let was=-1;for(let i=0;i<set.length;i++)if(!(u>>i&1)&&set[i]!==was){was=set[i];a.push(set[i]);rec(a,u|1<<i);a.pop()}})([],0);
 let L=all,out=[],m=0,waste=0,one=null;const start=all.length;
 for(const h of g.hist){const was=L.length;if(h.pk!=null){L=L.filter(a=>a[h.pk]===h.b);m+=3}else{if(h!==g.hist[0]&&!h.au)m++;if(h.f!==null)L=L.filter(a=>fz(a,h.a)===h.f);if(h!==g.hist[0]&&h.f!==null&&!h.au&&L.length===was&&was>1)waste++}
  if(h.a&&L.length===1&&!one&&!g.adj&&!g.liv&&!g.lock&&h!==g.hist[g.hist.length-1]){const c=h.a.slice();let k=0;for(let i=0;i<s;i++)if(c[i]!==g.sec[i]){const j=c.findIndex((v,x)=>v===g.sec[i]&&v!==g.sec[x]);[c[i],c[j]]=[c[j],c[i]];k++}one={m,best:m+k}}
  out.push({m,n:L.length,was,au:!!h.au,pk:h.pk!=null,hid:h.pk==null&&h.f===null})}
 return{start,out,waste,one}}
/* sorteia a partida de uma fase; lk são as posições com cadeado */
const dealLv=(c,r)=>({...deal(c.s,c.t,r,c.tw),lk:c.lock?shuf([...Array(c.s).keys()],r).slice(0,c.s>5?2:1):[]});
/* por que uma troca não vale ('' quando vale) */
const swapNo=(g,a,b)=>a>=g.s&&b>=g.s?'reserva':g.adj&&Math.abs(a-b)!==1?'vizinhas':(g.lk||[]).some(i=>i===a||i===b)?'presa':'';
const opens=g=>!!(g.lk&&g.lk.length)&&hitsOf(g.cur,g.sec,g.s)>=2;
/* trocas que a prateleira viva pode fazer: nunca mexe em cadeado nem resolve pelo jogador; na regra das vizinhas, também só troca vizinhas */
const autoPairs=g=>{const c=[],lk=g.lk||[];for(let i=0;i<g.s;i++)for(let j=i+1;j<g.s;j++){if(lk.includes(i)||lk.includes(j)||g.cur[i]===g.cur[j]||g.adj&&j!==i+1)continue;const z=g.cur.slice();[z[i],z[j]]=[z[j],z[i]];if(hitsOf(z,g.sec,g.s)<g.s)c.push([i,j])}return c};
