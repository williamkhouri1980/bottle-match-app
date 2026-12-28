'use strict';
/* ---------- duelo online ----------
   duel/<id>: convite {a,b,k,st,at}. duel/<id>-a e <id>-b: progresso, cada um gravado só pelo próprio jogador. */
const VS={r:{n:'Rápido',d:'4 e 5 garrafas',r:[44,55,55]},m:{n:'Médio',d:'5 e 6 garrafas',r:[55,66,66]},h:{n:'Difícil',d:'6 e 7 garrafas, com intrusas',r:[67,77,78]}};
const LOST=99999,isId=x=>typeof x==='string'&&/^[a-z0-9]{6,20}$/.test(x);
const cleanD=x=>{x=x||{};return{a:isId(x.a)?x.a:'',b:isId(x.b)?x.b:'',k:Object.hasOwn(VS,x.k)?x.k:'r',st:['wait','on','no'].includes(x.st)?x.st:'',at:num(x.at,1e14),rd:Number.isFinite(x.rd)?x.rd:-1,res:Array.isArray(x.res)?x.res.slice(0,3).map(v=>num(v,LOST)):[],f:num(x.f,9),mv:num(x.mv,9999),left:!!x.left}};
let DD={},online={},D=null,vsK='r',refused=new Set(),pQ=null,pBusy=false,showing='';
const isOn=id=>online[id]&&Math.abs(Date.now()-online[id].at)<1e5;
function beat(){if(db&&fresh&&net==='on'&&me&&!document.hidden)db.doc('on/'+me).set({at:Date.now(),vs:!!(D&&D.ph!=='wait')}).catch(()=>{})}
setInterval(beat,45000);document.addEventListener('visibilitychange',()=>beat());
const nameOf=id=>P(id)?.name||(id===WAIT?'quem receber':'Jogador');
const waiting=()=>Object.entries(DD).filter(([id,x])=>x.st==='wait'&&x.b===me&&x.a!==me&&P(x.a)&&Math.abs(Date.now()-x.at)<45000&&!refused.has(id));
function invites(){const l=me&&(!D||D.ph==='wait')&&waiting()[0],el=$('inv');if(!l){el.hidden=true;showing='';return}
 if(showing===l[0])return;showing=l[0];$('iT').textContent=`${nameOf(l[1].a)} chamou você para um duelo ${VS[l[1].k].n.toLowerCase()}`;el.hidden=false;($('dlg').open?$('dlg'):document.body).append(el);ding(784,0,.6);ding(1047,.15,.8);buzz([60,60,60])}
const vsFail=()=>{D=null;if($('dlg').open)$('dlg').close();toast('Não foi possível falar com o outro jogador. Confira a internet e a permissão de Editor.')};
async function invite(b,k){const back=waiting().find(([,x])=>x.a===b);if(back)return accept(back[0]);
 for(const[id,x]of Object.entries(DD))if(x.a===me&&x.st||id.endsWith('-'+me))db.doc('duel/'+id).delete().catch(()=>{});
 const id='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);D={id,k,opp:b,ph:'wait',hb:Date.now(),born:Date.now()};
 if(G)hero();open_('Chamando '+nameOf(b),`<p style="font-size:18px">Duelo ${VS[k].n.toLowerCase()}, melhor de 3 rodadas.</p><p class="note" style="margin-top:8px">${isOn(b)?'O convite apareceu na tela da outra pessoa. O duelo começa assim que ela aceitar.':'Essa pessoa não está com o jogo aberto. Peça para ela abrir: o convite aparece na hora.'}</p><div class="row"><button data-a="unvs">Cancelar convite</button></div>`,'call');
 try{await db.doc('duel/'+id).set({a:me,b,k,st:'wait',at:Date.now()})}catch{vsFail()}}
async function accept(id){await firmar();const x=DD[id];if(!x)return;if(D)dropInvite();$('inv').hidden=true;showing='';
 try{await db.doc('duel/'+id).update({st:'on'})}catch{return toast('Esse convite não vale mais.')}
 if(G)saveDay();join(id,x.a,x.k)}
function dropInvite(){if(D&&D.ph==='wait')db.doc('duel/'+D.id).delete().catch(()=>{});D=null}
function join(id,opp,k){sheet='';if($('dlg').open)$('dlg').close();if(G)hero();D={id,k,opp,ph:'ready',rd:0,res:[],seen:Date.now(),oat:0,h0:P(opp)?.vs?.[me]||0};beat();sayP();cover('Duelo com '+nameOf(opp),'','Preparando as garrafas…');duelCheck()}
const cover=(t,n,s2)=>{$('cT').textContent=t;$('cN').textContent=n;$('cS').textContent=s2;$('cd').hidden=false};
function sayP(left){if(!D||D.ph==='wait')return;const h=G&&G.mode==='vs'?G.hist[G.hist.length-1]:null;pQ={p:'duel/'+D.id+'-'+me,d:{p:me,rd:D.rd,res:D.res.slice(),f:h?h.f||0:0,mv:G&&G.mode==='vs'?G.mv:0,at:Date.now(),left:!!left}};D.hb=Date.now();sendP()}
async function sendP(){if(pBusy)return;pBusy=true;while(pQ){const q=pQ;pQ=null;try{await db.doc(q.p).set(q.d)}catch{pQ=pQ||q;await new Promise(r=>setTimeout(r,1500));if(!D){pQ=null}}}pBusy=false}
const oDoc=()=>D&&DD[D.id+'-'+D.opp];
const tally=()=>{const o=oDoc(),w=[0,0];D.res.forEach((v,i)=>{const z=o?.res[i];if(z!=null&&v!==z)w[v<z?0:1]++});return w};
function duelCheck(){if(!D)return;const n=Date.now();
 if(D.ph==='wait'){const x=DD[D.id];if(x&&x.st==='on')return join(D.id,D.opp,D.k);if(x&&x.st==='no'){const who=nameOf(D.opp);dropInvite();$('dlg').close();return toast(who+' não pode jogar agora')}
  const back=waiting().find(([id,y])=>y.a===D.opp&&id<D.id);if(back)return accept(back[0]);
  if(n-D.born>6e5){dropInvite();$('dlg').close();return toast('O convite expirou.')}
  if(n-D.hb>15000){D.hb=n;db.doc('duel/'+D.id).update({at:n}).catch(()=>{})}return}
 if(D.ph==='end')return;const o=oDoc();if(o&&o.at!==D.oat){D.oat=o.at;D.seen=n}
 if(n-D.hb>8000)sayP();
 if(o&&o.left||n-D.seen>40000)return finish(true);
 if(D.ph==='ready'&&o&&o.rd>=D.rd){D.ph='cd';return countdown()}
 if(D.ph!=='play'||!G)return;const z=o?.res[D.rd];paintLive();if(z==null)return;
 if(D.res[D.rd]==null){if(z===LOST||G.el<z||busy)return;D.res[D.rd]=LOST;G.over=true;select(-1);sayP();ding(330,0,.8);domes.forEach((_,i)=>lift(i))}
 D.ph='inter';between()}
async function countdown(){const d=D;for(const k of[3,2,1]){if(D!==d||d.ph!=='cd')return;cover('Rodada '+(d.rd+1)+' de 3',k,'contra '+nameOf(d.opp));ding(k===1?880:660,0,.3);await new Promise(r=>setTimeout(r,850))}
 if(D!==d||d.ph!=='cd')return;$('cd').hidden=true;ding(1320,0,.6);d.ph='play';begin({mode:'vs',id:d.id,rd:d.rd,k:d.k,t0:Date.now()})}
function vsSolved(){G.over=true;G.el=(Date.now()-G.t0)/1000;D.res[D.rd]=Math.round(G.el*100)/100;sayP();[659,784,1047].forEach((f,i)=>ding(f,i*.07,.6,.1));buzz([20,40,20]);domes.forEach((d,i)=>d&&lift(i));if(!calm)party();toast('Pronto em '+clock(G.el)+'! Conferindo o tempo do adversário…');duelCheck()}
async function between(){const d=D,o=oDoc(),a=d.res[d.rd],z=o.res[d.rd];await new Promise(r=>setTimeout(r,1300));if(D!==d||d.ph==='end')return;if($('dlg').open)$('dlg').close();const w=tally();
 if(w[0]>1||w[1]>1||d.rd>1)return finish(false);
 cover(a<z?'Rodada sua!':a>z?nameOf(d.opp)+' levou a rodada':'Rodada empatada',w[0]+' x '+w[1],'A próxima já vai começar');await new Promise(r=>setTimeout(r,3000));if(D!==d||d.ph==='end')return;
 d.rd++;d.ph='ready';sayP();$('cS').textContent='Esperando '+nameOf(d.opp)+'…';duelCheck()}
function finish(wo){const d=D,o=oDoc(),w=tally(),v=wo?1:Math.sign(w[0]-w[1]),nm=esc(nameOf(d.opp));d.ph='end';$('cd').hidden=true;if(G)G.over=true;let my=P(me)?.vs?.[d.opp]||0;
 if(v>0&&P(me)){const q=clean(P(me));q.vs[d.opp]=++my;keep(me,q)}
 if(!G)home=true;if(v>0){if(!calm&&G)party();[523,659,784,1047,1319].forEach((f,i)=>ding(f,i*.1,1,.1))}else ding(330,0,.9);
 const t=x=>x==null?'sem tempo':x===LOST?'não fechou':clock(x);D=null;beat();
 open_(v>0?'Você venceu!':v<0?esc(nameOf(d.opp))+' venceu':'Empate',`<div class="nums" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:12px"><div><b>${w[0]}</b><span>Você</span></div><div><b>${w[1]}</b><span>${nm}</span></div></div>
 ${wo?`<p class="note" style="text-align:center">${nm} saiu do duelo ou perdeu a conexão.</p>`:''}
 <ul class="ins">${d.res.map((x,i)=>`<li>Rodada ${i+1}: você ${t(x)}, ${nm} ${t(o?.res[i])}</li>`).join('')}<li>No histórico entre vocês: <b>você ${my}</b>, <b>${nm} ${d.h0+(v<0?1:0)}</b></li></ul>
 <div class="row"><button data-a="home">Início</button><button class="go" data-vs="${d.opp}" data-k="${d.k}">Revanche</button></div>`,'end');$('dT').textContent=v>0?'Você venceu!':v<0?nameOf(d.opp)+' venceu':'Empate'}
let quitAt=0;function vsQuit(){if(Date.now()-quitAt>3500){quitAt=Date.now();return toast('Toque de novo para desistir do duelo')}sayP(true);D=null;beat();hero()}
function paintVs(el){if(!D)return;const o=oDoc(),w=tally(),cur=o&&o.rd===D.rd,h=G.hist[G.hist.length-1],c=(n,k,f,m,b)=>`<span class="${b?'me':''}"><b>${n} · ${k}</b><small>${f} de ${G.s} · ${pl(m,'troca','trocas')}</small></span>`,was=el.hidden;
 const html=c('Você',w[0],h.f||0,G.mv,1)+c(esc(nameOf(D.opp)),w[1],cur?o.f:0,cur?o.mv:0);if(el.dataset.h!==html||was){el.innerHTML=html;el.dataset.h=html}el.hidden=false;if(was)fit()}
/* perfil sem dono só passa a ser deste aparelho quando a pessoa joga: ao terminar uma fase, abrir Duelos ou aceitar um duelo */
async function firmar(){if(!APP||!db||net!=='on'||!me||!P(me)||!own.has(me)||db.owner(me)||dirty.has(me)||sending)return;keep(me,P(me));for(let i=0;i<30&&!db.owner(me);i++)await new Promise(r=>setTimeout(r,100))}
function duelList(){const top=sheet==='duel'?$('body').scrollTop:0,typed=sheet==='duel'&&$('cod')?$('cod').value:'';if(!APP&&(net==='wait'||net==='slow'))return open_('Duelos','<p style="font-size:18px">Conectando com a família…</p>','duel');
 firmar();
 const my=P(me),pt=ptsC(),l=all().filter(p=>p.id!==me).sort((x,y)=>(isOn(y.id)?1:0)-(isOn(x.id)?1:0)||x.name.localeCompare(y.name)),box=inbox(),sent=Object.entries(CC).filter(([,x])=>x.a===me).sort((x,y)=>y[1].at-x[1].at).slice(0,8).map(([id,x])=>[id,{...x,id}]);

 const on=net==='on',code_=`<h3>Recebeu um código?</h3><p class="note">Copie a mensagem inteira do WhatsApp e cole aqui.</p><textarea id="cod" rows="2" autocomplete="off" placeholder="BMC..." style="margin-top:8px"></textarea><div class="row">${window.Native?'<button data-a="paste">Colar</button>':''}<button class="go" data-a="imp">Abrir código</button></div>`;
 open_('Duelos',`${box.length?`<h3 style="margin-top:4px">Desafios para você</h3><ul class="pp">${box.map(([id,x])=>`<li><div class="t">${bdg(P(x.a)?.c||0)}<span><b>${esc(nameOf(x.a))}</b><small>${pl(x.sec.length,'garrafa','garrafas')}${x.ex.length?' e uma intrusa':''} · meta ${parC(x)}</small></span><button class="go" data-play="${id}">Jogar</button></div>${x.msg?`<q>${esc(x.msg)}</q>`:''}</li>`).join('')}</ul>`:''}
 ${on?'':`<h3${box.length?'':' style="margin-top:4px"'}>Desafiar alguém</h3><p class="note">Monte uma ordem secreta e mande o código pelo WhatsApp. A pessoa joga e devolve o resultado.</p><div class="row"><button class="go" data-mk="${WAIT}">Montar desafio</button></div>${code_}${APP?'<h3>Duelo ao vivo</h3><p class="note">Precisa de internet. Assim que a conexão voltar, os jogadores aparecem aqui.</p>':''}`}
 ${on?`<h3${box.length?'':' style="margin-top:4px"'}>Quem você quer desafiar?</h3><p class="note">Monte uma ordem secreta e envie: a pessoa joga quando puder e pode devolver outra. No duelo ao vivo, os dois jogam ao mesmo tempo.</p>
 ${l.length?`<ul class="pp">${l.map(p=>{const w=(my.vs[p.id]||0)+(pt[me]?.[p.id]||0),z=(p.vs[me]||0)+(pt[p.id]?.[me]||0);return`<li><div class="t">${bdg(p.c)}<span><b>${esc(p.name)}</b><small>${isOn(p.id)?online[p.id].vs?'Em um duelo ao vivo':'<i class="on1"></i>Com o jogo aberto':'Fora do jogo'}${w||z?` · você ${w} x ${z}`:''}</small></span></div><div class="row"><button data-vs="${p.id}" data-k="${vsK}">Ao vivo</button><button class="go" data-mk="${p.id}">Montar desafio</button></div></li>`}).join('')}</ul>`:'<p style="padding:14px 0">Ainda não há outro jogador. Convide a família e peça para cada um criar o próprio perfil.</p>'}`:''}
 ${sent.length?`<h3>Desafios que você enviou</h3><ul class="pp">${sent.map(([,x])=>`<li><div class="t"><span class="bdg" style="background:none;padding:0">${bdg(P(x.b)?.c||0)}</span><span><b>${esc(nameOf(x.b))}</b><small>${x.done?`Acertou em ${pl(x.done[0],'jogada','jogadas')}, meta ${parC(x)}: ${x.done[0]<=parC(x)?'ponto de '+esc(nameOf(x.b)):'ponto seu'}`:x.b===WAIT?'Enviado por código. Falta receber o resultado':'Ainda não jogou'}</small></span>${x.b===WAIT&&!x.done?`<button data-again="${x.id}">Reenviar</button>`:''}</div></li>`).join('')}</ul>`:''}
 ${on?`<h3>Dificuldade do duelo ao vivo</h3><div class="tabs" style="margin-top:8px">${Object.keys(VS).map(k=>`<button data-vk="${k}" aria-pressed="${k===vsK}">${VS[k].n}</button>`).join('')}</div><p class="note">${VS[vsK].d}, melhor de 3 rodadas.</p>`:''}`,'duel');if(typed&&$('cod'))$('cod').value=typed;$('body').scrollTop=top}
