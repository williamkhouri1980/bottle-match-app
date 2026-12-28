'use strict';
/* ---------- jogadores e ranking ---------- */
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('bm.'+k));localStorage.setItem('bm.'+k,JSON.stringify(v))}catch{return null}};
const clean=d=>{d=d&&typeof d==='object'?d:{};const o={name:String(d.name||'Jogador').slice(0,18),c:Math.floor(num(d.c,8)),lv:{},dd:{},wk:{}};
 for(const k in d.lv||{})if(LV[k-1]&&Array.isArray(d.lv[k]))o.lv[k]=[0,1,2,3].map(i=>num(d.lv[k][i]));
 for(const f of['dd','wk'])for(const k of Object.keys(d[f]||{}).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)).sort().slice(-60))if(Array.isArray(d[f][k]))o[f][k]=[num(d[f][k][0]),num(d[f][k][1])];
 if(Array.isArray(d.sp)&&num(d.sp[0]))o.sp=[num(d.sp[0],999),num(d.sp[1])];
 for(const k of['g','mv','pr','wa','se'])o[k]=num(d[k]);
 o.vs={};for(const k in d.vs||{})if(/^[a-z0-9]{6,20}$/.test(k))o.vs[k]=num(d.vs[k],9999);
 if(Array.isArray(d.ext))o.ext=[0,1,2].map(i=>num(d.ext[i]));return o};
const merge=(a,b)=>{const o=clean(a),r=clean(b);for(const k in r.lv)if(!o.lv[k]||r.lv[k][0]>o.lv[k][0])o.lv[k]=r.lv[k];
 o.dd={...o.dd,...r.dd};o.wk={...o.wk,...r.wk};for(const k in r.vs)o.vs[k]=Math.max(o.vs[k]||0,r.vs[k]);if(r.sp&&(!o.sp||r.sp[0]>o.sp[0]||r.sp[0]===o.sp[0]&&r.sp[1]<o.sp[1]))o.sp=r.sp;for(const k of['g','mv','pr','wa','se'])o[k]=Math.max(o[k],r[k]);if(r.ext&&(!o.ext||r.ext[0]>o.ext[0]))o.ext=r.ext;return o};
const total=p=>{let a=[0,0,0];for(const k in p.lv){a[0]+=p.lv[k][0];a[1]+=p.lv[k][1];a[2]++}if(!p.ext)return a;const x=p.ext.slice();for(const k in p.lv)if(+k>p.ext[2]){x[0]+=p.lv[k][0];x[1]+=p.lv[k][1];x[2]++}return x[0]>a[0]?x:a};
let mine={},cloud={},me=ls('me'),db=null,net='wait',fresh=false;const dirty=new Set(ls('dirty')||[]);let sending=false;
{const m=ls('players')||{};for(const k in m)mine[k]=clean(m[k])}
const P=id=>cloud[id]&&mine[id]?merge(mine[id],cloud[id]):mine[id]||cloud[id];
const all=()=>[...new Set([...Object.keys(cloud),...Object.keys(mine)])].map(id=>({id,...P(id)}));
/* no aplicativo cada perfil tem dono: só o celular que o criou (ou que o trouxe por código) pode alterar */
let own=new Set(ls('own')||(me?[me]:[]));
const APP=!!(window.Native||window.FBCFG),locked=id=>APP&&db&&db.owner(id)&&db.owner(id)!==db.uid(),claim=id=>{own.add(id);ls('own',[...own])};
/* o perfil em uso pertence a outro aparelho: os pontos ficam guardados aqui e sobem quando ele for liberado */
const presa=()=>!!me&&!!mine[me]&&locked(me);
/* ao conectar, põe na fila o que este aparelho tem e o ranking ainda não */
let conferido=false;const conferir=()=>{if(conferido||!APP)return;conferido=true;for(const id of own)if(mine[id]&&cloud[id]){const m=merge(mine[id],cloud[id]),c=cloud[id];if(m.g>c.g||total(m)[0]>total(c)[0])dirty.add(id)}};
const keep=(id,p)=>{mine[id]=clean(p);dirty.add(id);ls('players',mine);ls('dirty',[...dirty]);push()};
async function push(){if(!db||!fresh||sending||net==='ro')return;sending=true;
 try{for(const id of[...dirty]){if(!mine[id]||APP&&!own.has(id)){dirty.delete(id);continue}if(locked(id))continue;const d=P(id);dirty.delete(id);
  try{await db.doc('players/'+id).set(d);net='on';if(APP)beat()}catch(e){if(APP&&e&&e.code==='invalid_argument')continue;dirty.add(id);if(e&&e.code==='invalid_argument')net='ro';else setTimeout(push,8000);break}}}
 finally{sending=false;ls('dirty',[...dirty]);refresh()}}
/* quem está jogando agora: um documento por jogador, gravado a cada jogada e apagado ao sair */
let live={},liveQ=null,liveBusy=false,above=null;
const now1=id=>{const l=live[id];return l&&Math.abs(Date.now()-l.at)<3e5?l:null};
async function sendLive(){if(liveBusy||!db||!fresh||net!=='on')return;liveBusy=true;
 try{while(liveQ){const{id,d}=liveQ;liveQ=null;d?await db.doc('live/'+id).set(d):await db.doc('live/'+id).delete()}}catch{}finally{liveBusy=false}}
const tell=()=>{if(G&&G.mode==='vs')return sayP();if(!me||!G||G.mode==='kid')return;const h=G.hist[G.hist.length-1];liveQ={id:me,d:G.over&&G.mode!=='sp'?null:{m:G.mode,lv:G.mode==='sp'?G.n:G.lv||0,mv:G.mv,f:h.f===null||G.dist?-1:h.f,s:G.s,at:Date.now()}};sendLive()};
const quit=()=>{if(me&&G&&!G.over&&G.mode!=='kid'&&G.mode!=='vs'){liveQ={id:me,d:null};sendLive()}};
const doing=l=>({day:'desafio do dia',wk:'desafio da semana',ch:'desafio recebido',sp:'relâmpago, '+l.lv+' feitas'}[l.m]||'nível '+l.lv)+(l.f<0?'':`, ${l.f} de ${l.s} certas`);
const cmp=(a,b)=>a[0]-b[0]||a[1]-b[1];
const byRace=(m)=>{const[f,k]=BOARD[m],t=k();return all().filter(p=>p[f][t]).sort((x,y)=>cmp(x[f][t],y[f][t])).map(p=>({...p,r:p[f][t]}))};
const bySprint=()=>all().filter(p=>p.sp).sort((x,y)=>y.sp[0]-x.sp[0]||x.sp[1]-y.sp[1]);
function board(){const m=G.mode,done=BOARD[m]?byRace(m).map(p=>({...p,v:pl(p.r[0],'jogada','jogadas')})):m==='sp'?bySprint().map(p=>({...p,v:pl(p.sp[0],'fileira','fileiras')})):null;
 if(done){const has=new Set(done.map(p=>p.id));return done.concat(all().filter(p=>!has.has(p.id)&&(p.id===me||now1(p.id)?.m===m)).map(p=>({...p,v:'em jogo'})))}
 return all().map(p=>({...p,z:total(p)[0]})).filter(p=>p.z||p.id===me||now1(p.id)).sort((x,y)=>y.z-x.z).map(p=>({...p,v:fmt(p.z)+' pts'}))}
function paintLive(){const el=$('live');if(!G||home||G.mode==='kid'||!me){el.hidden=true;above=null;return}
 if(G.mode==='vs')return paintVs(el);
 const L=board(),i=L.findIndex(p=>p.id===me),a=Math.max(0,Math.min(i-1,L.length-3)),was=el.hidden;
 el.innerHTML=L.slice(a,a+3).map((p,k)=>{const l=p.id!==me&&now1(p.id);return`<span class="${p.id===me?'me':''}"><b>${a+k+1}º ${p.id===me?'Você':esc(p.name)}</b><small>${l?'<i class="on1"></i>':''}${p.v}${l&&l.f>=0?` · ${l.f}/${l.s}`:''}</small></span>`}).join('');
 el.hidden=false;if(was)fit();
 const up=new Set(L.slice(0,i).map(p=>p.id));if(above&&above.k===G.mode)for(const p of L.slice(0,i))if(!above.up.has(p.id)&&!G.over){toast(p.name+' passou você no ranking');break}
 above={k:G.mode,up}}
setInterval(()=>{if(!document.hidden)refresh()},30000);
addEventListener('pagehide',()=>quit());
const refresh=()=>{paintHome();paintLive();if($('dlg').open&&sheet==='rank')rank();if($('dlg').open&&sheet==='duel')duelList()};
async function conectar(){if(APP)db=window.fbdb||null;else try{db=await window.claude?.use?.('db')||null}catch{}
 if(!db){net='off';return refresh()}
 const slow=setTimeout(()=>{if(!fresh){net='slow';refresh()}},10000);
 db.collection('on').onSnapshot(s=>{const c={};for(const d of s.docs){const x=d.data()||{};c[d.id]={at:num(x.at,1e14),vs:!!x.vs}}online=c;refresh()},()=>{});
 db.collection('duel').onSnapshot(s=>{const c={};for(const d of s.docs)c[d.id]=cleanD(d.data());DD=c;duelCheck();invites()},()=>{});
 db.collection('ch').onSnapshot(s=>{const c={};for(const d of s.docs){const x=cleanC(d.data());if(x)c[d.id]=x}news(c);refresh()},()=>{});
 db.collection('live').onSnapshot(s=>{const c={};for(const d of s.docs){const x=d.data()||{};c[d.id]={m:['day','wk','sp','ch'].includes(x.m)?x.m:'lv',lv:num(x.lv,1000),mv:num(x.mv),f:x.f<0?-1:num(x.f,9),s:num(x.s,9),at:num(x.at,1e14)}}live=c;refresh()},()=>{});
 db.collection('players').onSnapshot(s=>{const c={};for(const d of s.docs)c[d.id]=clean(d.data());cloud=c;
  if(!s.metadata.fromCache){clearTimeout(slow);fresh=true;if(net!=='ro')net='on';conferir();push();sendLive();beat()}refresh()},()=>{clearTimeout(slow);net='off';refresh()})}
