'use strict';
/* ---------- desafio montado à mão ----------
   ch/<id>: {a:quem montou, b:quem recebe, sec:ordem, ex:intrusas, msg, at, done:[jogadas,segundos]} */
const WAIT='aguardando';
let CC={},Bd=null,seenC=null;
function lerDesafios(){const m=ls('cc')||{};for(const k in m){const x=cleanC(m[k]);if(x&&!CC[k])CC[k]=x}}
const local=id=>net!=='on'||APP&&!db.has('ch',id),saveCC=()=>{const m={};for(const k in CC)if(local(k))m[k]=CC[k];ls('cc',m)};
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/,''),card=()=>{const p=P(me);return[me,p.name,p.c,total(p)]};
/* no aplicativo abre o compartilhar do Android; no navegador copia */
const send_=(t,ok)=>{if(window.Native)return Native.share(t);if(APP&&navigator.share&&matchMedia('(pointer:coarse)').matches)return navigator.share({text:t}).catch(()=>{});navigator.clipboard.writeText(t).then(()=>toast(ok),()=>toast('Não consegui copiar. Tente de novo.'))};
const friend=([id,name,c,ext])=>{if(!isId(id))throw 0;if(id!==me){const n=clean({name,c,ext});keep(id,P(id)?{...merge(P(id),n),name:n.name,c:n.c}:n)}return id};
let xf=null;
function take(txt){const m=/BM([1CRT])\.([A-Za-z0-9+/]+)/.exec(txt||'');try{const o=JSON.parse(decodeURIComponent(escape(atob(m[2]))));
  if(m[1]==='T'){if(!APP||!db||!isId(o[1])||typeof o[0]!=='string')throw 0;xf=o;return open_('Trazer perfil',`<p style="font-size:18px">Este aparelho passa a usar o mesmo perfil do outro. Os dois vão continuar funcionando com os mesmos pontos.</p>${own.size?'<p class="note" style="margin-top:8px">Os perfis criados aqui continuam no ranking, mas não poderão mais ser alterados por aqui.</p>':''}<div class="row"><button data-a="home">Cancelar</button><button class="go" data-a="adopt">Trazer perfil</button></div>`,'xfer')}
  if(m[1]==='1'){const[id,name,c,ext0,q,dd,wk,sp,lv]=o,ext=lv?undefined:ext0;if(!isId(id))throw 0;const n=clean({name,c,ext,lv,dd,wk,sp,g:q[0],mv:q[1],pr:q[2],wa:q[3],se:q[4]});keep(id,P(id)?merge(P(id),n):n);tab='all';rank();return toast(n.name+' entrou no ranking')}
  if(m[1]==='C')return withMe(()=>{const[id,who_,sec,ex,msg]=o;if(!isId(id))return;if(who_[0]===me){duelList();return toast('Esse desafio é seu: envie para outra pessoa.')}const x=cleanC({a:friend(who_),b:me,sec,ex,msg,at:Date.now(),done:null});if(!x)return toast('Esse código está incompleto.');if(!CC[id])CC[id]=x;saveCC();duelList();toast(CC[id].done?'Você já jogou esse desafio.':'Desafio recebido!')});
  const[id,who_,mv,se]=o;if(!CC[id]||CC[id].a!==me)return toast('Esse resultado é de um desafio que não saiu deste aparelho.');CC[id]={...CC[id],b:friend(who_),done:[num(mv),num(se)]};saveCC();duelList();toast(`${nameOf(CC[id].b)} acertou em ${pl(num(mv),'jogada','jogadas')}`)}
 catch{toast('Esse código não parece completo. Copie a mensagem inteira.')}}
window.__take=t=>take(t);
const parC=x=>{const s=x.sec.length,tw=s-new Set(x.sec).size;return tw?(TWP[s*10+tw]||8)+(x.ex.length?2:0):PAR[s*10+s+x.ex.length]||10};
const cleanC=x=>{if(!x||!isId(x.a)||!isId(x.b)||!Array.isArray(x.sec)||x.sec.length<3||x.sec.length>8)return null;const ok=v=>Number.isInteger(v)&&v>=0&&v<9,ex=Array.isArray(x.ex)?x.ex.slice(0,1):[];
 if(![...x.sec,...ex].every(ok)||x.sec.some(v=>x.sec.filter(y=>y===v).length>(x.sec.length<4?1:2)||ex.includes(v)))return null;
 return{a:x.a,b:x.b,sec:x.sec.slice(),ex,msg:String(x.msg||'').slice(0,60),at:num(x.at,1e14),done:Array.isArray(x.done)?[num(x.done[0]),num(x.done[1])]:null}};
const inbox=()=>Object.entries(CC).filter(([,x])=>x.b===me&&!x.done&&P(x.a)).sort((x,y)=>x[1].at-y[1].at);
const ptsC=()=>{const t={};for(const x of Object.values(CC))if(x.done){const[w,l]=x.done[0]<=parC(x)?[x.b,x.a]:[x.a,x.b];(t[w]=t[w]||{})[l]=(t[w][l]||0)+1}return t};
function news(c){const old=CC;if(APP){const m=ls('cc')||{};for(const k in m)if(!c[k]){const x=cleanC(m[k]);if(x)c[k]=x}}CC=c;if(seenC&&me)for(const id in c){const x=c[id];if(x.b===me&&!x.done&&!old[id]){ding(784,0,.6);ding(988,.14,.8);buzz([40,60,40]);toast(nameOf(x.a)+' mandou um desafio para você')}
  else if(x.a===me&&x.done&&old[id]&&!old[id].done){ding(988,0,.7);toast(`${nameOf(x.b)} descobriu sua ordem em ${pl(x.done[0],'jogada','jogadas')}`)}}seenC=true}
const bt=i=>{const p=curve(B[i].p),q=p.map(v=>[v.x*96,-v.y*96]),path=a=>'M'+a.map(v=>v[0].toFixed(1)+' '+v[1].toFixed(1)).join('L')+'L'+a.slice().reverse().map(v=>(-v[0]).toFixed(1)+' '+v[1].toFixed(1)).join('L')+'Z',l=B[i].l,h=B[i].p[B[i].p.length-1][1]*96,lq=q.filter(v=>-v[1]<=B[i].fill*96).map(v=>[v[0]*.92,v[1]]);
 return`<svg class="bt" viewBox="-56 -236 112 238" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="${path(q)}" fill="#ffffff66" stroke="#fff" stroke-width="3"/><path d="${path(lq)}" fill="${B[i].c}"/><path d="M${(-lq[4][0]*.62).toFixed(1)} -${(B[i].fill*84).toFixed(1)}V-14" stroke="#ffffff88" stroke-width="6" stroke-linecap="round"/><rect x="-24" y="${-(l[0]+l[1])/2*96-19}" width="48" height="38" rx="3" fill="#fff8ee"/><g fill="${i===7?'#7a1736':B[i].c}" transform="translate(-13 ${-(l[0]+l[1])/2*96-13}) scale(1.083)"><path d="${B[i].y}"/></g><rect x="-13" y="${-h-20}" width="26" height="24" rx="5" fill="#d99a5a"/></svg>`};
const gaps=()=>{for(let i=0;i<Bd.n;i++)if(Bd.sl[i]==null)return i;return-1};
const codeC=id=>{const x=CC[id];return`${P(me).name} montou uma ordem secreta de ${x.sec.length} garrafas para você no Bottle Match Master.${x.msg?' “'+x.msg+'”':''}\nCopie esta mensagem inteira e cole em Duelos.\nBMC.${enc([id,card(),x.sec,x.ex,x.msg])}`};
function build(){if($('msg'))Bd.msg=$('msg').value;const y=sheet==='build'?$('body').scrollTop:0,g=gaps();
 open_(Bd.to===WAIT?'Montar desafio':'Desafio para '+nameOf(Bd.to),`<p class="note">Toque nas garrafas para montar a ordem secreta. Se a pessoa acertar dentro da meta, o ponto é dela; se passar, o ponto é seu.</p>
 <div class="tabs" style="margin-top:12px" role="group" aria-label="Quantidade de garrafas">${[3,4,5,6,7,8].map(n=>`<button data-n="${n}" aria-pressed="${n===Bd.n}" aria-label="${n} garrafas">${n}</button>`).join('')}</div>
 <div class="shelf">${Array.from({length:Bd.n},(_,i)=>Bd.sl[i]==null?`<button class="e ${i===g?'nx':''}" disabled style="opacity:1" aria-label="Posição ${i+1} vazia">${i+1}</button>`:`<button data-out="${i}" aria-label="Tirar garrafa ${B[Bd.sl[i]].n} da posição ${i+1}">${bt(Bd.sl[i])}</button>`).join('')}</div>
 <div class="pal">${B.map((b,i)=>`<button data-b="${i}" aria-label="Colocar garrafa ${b.n}">${bt(i)}</button>`).join('')}<button data-a="mix" style="font-size:14px">Sortear</button></div>
 <label>Garrafa intrusa</label><div class="tabs"><button data-ex="0" aria-pressed="${!Bd.ex}">Sem intrusa</button><button data-ex="1" aria-pressed="${Bd.ex}">Uma a mais para confundir</button></div>
 <label for="msg">Recado (opcional)</label><input id="msg" maxlength="60" autocomplete="off" value="${esc(Bd.msg)}" placeholder="Duvido você acertar essa">
 <div class="row"><button class="go" data-a="send" ${g<0?'':'disabled'}>${g<0?'Enviar desafio':'Faltam '+(Bd.n-Bd.sl.filter(x=>x!=null).length)+' garrafas'}</button></div>`,'build');$('body').scrollTop=y}
async function sendC(b){Bd.msg=$('msg').value.trim();b.disabled=true;const sec=Bd.sl.slice(0,Bd.n),free=shuf([...B.keys()].filter(i=>!sec.includes(i)),Math.random),to=net==='on'?Bd.to:WAIT;
 if(net!=='on'){const id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);CC[id]={a:me,b:WAIT,sec,ex:Bd.ex?free.slice(0,1):[],msg:Bd.msg,at:Date.now(),done:null};Bd=null;saveCC();duelList();return send_(codeC(id),'Desafio copiado. Cole no WhatsApp de quem vai jogar.')}
 try{await db.doc('ch/c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set({a:me,b:to,sec,ex:Bd.ex?free.slice(0,1):[],msg:Bd.msg,at:Date.now(),done:null});Bd=null;ding(784,0,.5);ding(1175,.1,.8);duelList();toast('Desafio enviado para '+nameOf(to))}
 catch{b.disabled=false;toast('Não consegui enviar. Confira a internet e tente de novo.')}}
function playC(id){const s0=ls('ch');if(!CC[id])return;s0&&s0.me===me&&s0.g.cid===id&&!s0.g.over?run(s0.g):begin({mode:'ch',cid:id})}
async function solvedC(g){const done=[g.mv,Math.round(g.el)];if(CC[g.cid])CC[g.cid]={...CC[g.cid],done};ls('ch',null);if(local(g.cid))return saveCC();
 for(let i=0;i<5;i++){try{await db.doc('ch/'+g.cid).update({done});return}catch{await new Promise(r=>setTimeout(r,2500))}}toast('O resultado do desafio não foi enviado. Confira a internet.')}
setInterval(()=>{if(D&&D.ph!=='play')duelCheck();invites()},1000);
$('iOk').onclick=()=>{const id=showing;if(id)accept(id)};$('iNo').onclick=()=>{const id=showing;refused.add(id);db.doc('duel/'+id).update({st:'no'}).catch(()=>{});invites()};
