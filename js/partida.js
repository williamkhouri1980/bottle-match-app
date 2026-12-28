'use strict';
/* ---------- partida ---------- */
let G=null,sel=-1,busy=false,drag=null,tick;
const hero=()=>{quit();G=null;home=true;paintLive();$('hits').innerHTML='';sel=-1;$('home').hidden=false;$('play').hidden=true;const o=[4,0,2,6,1];setStage(5,5,o,[5,3,7,8,0],true);paintHome()};
const nextLv=()=>{const p=P(me);let n=1;if(p){while(n<=NL&&p.lv[n])n++;if(p.ext&&n<=p.ext[2]){n=p.ext[2]+1;while(n<=NL&&p.lv[n])n++}}return Math.min(n,NL)};
function paintHome(){const p=me&&P(me);$('who').innerHTML=p?`${esc(p.name)}<small>trocar jogador</small>`:'Jogador<small>criar perfil</small>';$('who').style.cssText='';$('bPresa').hidden=!presa();
 const n=nextLv();$('bPlay').textContent=p&&n>1?(p.lv[NL]?'Jogar de novo o nível '+NL:'Continuar no nível '+n):'Jogar';
 const d=p&&p.dd[dkey()];$('dayS').textContent=d?`Feito em ${pl(d[0],'jogada','jogadas')}`:'Igual para todos';const w=p&&p.wk[wkey()];$('wkS').textContent=w?`Feito em ${pl(w[0],'jogada','jogadas')}`:'Mais difícil';$('spS').textContent=p&&p.sp?'Recorde: '+pl(p.sp[0],'fileira','fileiras'):'3 minutos';const k=me?inbox().length:0;$('vsS').innerHTML=k?`<span class="new">${pl(k,'desafio para você','desafios para você')}</span>`:'Um contra o outro'}
function begin(o){let c,r=Math.random,cover=true;
 if(o.mode==='lv')c=LV[o.lv-1];
 else if(o.mode==='day'){c=mk(DAYC[new Date(o.day+'T12:00').getDay()]);r=rngOf('bmm'+o.day)}
 else if(o.mode==='wk'){c=weekOf(o.day);r=rngOf('bmw'+o.day)}
 else if(o.mode==='ch'){const x=CC[o.cid];r=rngOf('bmc'+o.cid);let cur,n=0;do cur=shuf([...x.sec,...x.ex],r);while(hitsOf(cur,x.sec,x.sec.length)&&++n<900);
  return run({el:0,...o,from:x.a,msg:x.msg,s:x.sec.length,t:cur.length,par:parC(x),blind:false,limit:0,adj:0,dist:0,nb:0,tw:0,cover:true,cur,sec:x.sec.slice(),mv:0,pk:[],hist:[],over:false})}
 else if(o.mode==='vs'){c=mk(VS[o.k].r[o.rd]);r=rngOf('bmv'+o.id+o.rd)}
 else if(o.mode==='sp'){o={n:0,tm:0,...o};c={...mk([33,44,44,55][Math.min(3,o.n>>1)]),limit:180}}
 else{const s=Math.min(6,3+Math.floor((o.kid||0)/2));c={s,t:s,par:s};cover=false}
 const{s,t,par,blind=false,limit=0,adj=0,dist=0,nb=0,tw=0,lim=0,dark=0,lock=0,liv=0}=c;
 run({el:0,...o,s,t,par,blind,limit,adj,dist,nb,tw,lim,dark,lock,liv,cover,...dealLv({s,t,tw,lock},r),mv:0,pk:[],hist:[],over:false})}
function run(g){G=g;home=false;busy=false;sel=-1;if(!G.hist.length)G.hist.push({a:G.cur.slice(),f:G.cover?fbk(G.cur,G):null});
 if($('dlg').open)$('dlg').close();$('home').hidden=true;$('play').hidden=false;
 $('tN').textContent=G.mode==='lv'?'Nível '+G.lv:{day:'Desafio do dia',wk:'Desafio da semana',sp:'Relâmpago',vs:'Rodada '+(G.rd+1)+' de 3',ch:'Desafio de '+nameOf(G.from)}[G.mode]||'Modo pequenos';
 $('coach').textContent=G.mode==='kid'?'Deixe a fileira de baixo igual à de cima.':G.mode==='day'?'Todos recebem a mesma ordem. Vale a primeira tentativa.':G.mode==='wk'?(ruleText(G)||'Fileira grande.')+' Vale a primeira tentativa.':G.mode==='ch'?(G.msg?'“'+G.msg+'”':`Acerte em até ${pl(G.par,'jogada','jogadas')} e o ponto é seu.`):G.mode==='vs'?'Mesma ordem para os dois. Quem descobrir primeiro leva a rodada.':G.mode==='sp'?'Monte quantas fileiras conseguir em 3 minutos.':G.lv===1?'Toque em duas garrafas para trocá-las. O número diz quantas estão no lugar certo.':G.lv===17?'Há uma garrafa extra na frente. Ela pode ser parte da ordem.':LV[G.lv-1].ci>8?ruleText(LV[G.lv-1]):CH[LV[G.lv-1].ci][1];$('coach').hidden=G.mode==='lv'&&(G.lv-1)%8>0&&LV[G.lv-1].ci<5||G.mode==='sp'&&G.n>0;above=null;paintLive();tell();
 const sp=G.mode==='sp'||G.mode==='vs',one=!!BOARD[G.mode]||G.mode==='vs'||G.mode==='ch';$('bPeek').hidden=!G.cover||sp;$('bHist').hidden=!G.cover||G.nb;$('acts').style.gridTemplateColumns=`repeat(${1+(G.cover&&!sp)+(G.cover&&!G.nb)},minmax(0,1fr))`;$('bRe').disabled=one;$('reS').textContent=one?'só uma chance':sp?'do zero':'nova ordem';
 $('hits').innerHTML=G.cur.map((_,i)=>`<button data-i="${i}"></button>`).join('');paint();setStage(G.s,G.t,G.cur,G.sec,G.cover);
 for(const i of G.pk)lift(i,true);labels();clearInterval(tick);let last=performance.now();
 tick=setInterval(()=>{const n=performance.now(),d=n-last;last=n;if(G&&G.mode==='vs'){if(!G.over){G.el=(Date.now()-G.t0)/1000;hud();duelCheck()}return}if(!G||G.over||document.hidden||!(G.mv||G.pk.length||G.n))return;G.el+=Math.min(d,1000)/1000;hud();if(G.limit&&G.el>=G.limit)lose()},250)}
const labels=()=>[...$('hits').children].forEach((b,i)=>b.setAttribute('aria-label',`${i<G.s?'Posição '+(i+1):'Reserva'}: garrafa ${nm(G.cur[i])}${isLk(i)?', presa':''}${sel===i?', selecionada':''}`));
function hud(){const left=G.limit-G.el;$('tS').textContent=G.mode==='kid'?'':G.lim?`${G.mv} de ${G.lim} jogadas · meta ${G.par}${G.limit?' · '+clock(Math.max(0,left)):''}`:G.mode==='vs'?`${clock(G.el)} · ${pl(G.mv,'jogada','jogadas')}`:G.mode==='sp'?`${pl(G.n,'fileira pronta','fileiras prontas')} · restam ${clock(Math.max(0,left))}`:`${pl(G.mv,'jogada','jogadas')} · meta ${G.par} · ${G.limit?'restam '+clock(Math.max(0,left)):clock(G.el)}`;$('tS').style.fontWeight=G.limit&&left<11||G.lim&&G.lim-G.mv<4?700:400}
function paint(){hud();const h=G.hist[G.hist.length-1],real=hitsOf(G.cur,G.sec,G.s);let f=G.mode==='kid'?real:h.f;const hid=f===null;
 $('fN').textContent=hid?'?':f;$('fT').textContent=hid?'O resultado aparece na próxima troca':G.dist?'de distância até a ordem':`de ${G.s} no lugar certo`;const nd=G.dist?Math.floor(G.s*G.s/2):G.s,on=G.dist?nd-f:f;$('dots').innerHTML=Array.from({length:nd},(_,i)=>`<i class="${!hid&&i<on?'on':''}"></i>`).join('');$('dots').style.gap=nd>12?'3px':'';
 $('bPeek').disabled=G.over||G.pk.length>=G.s-2}
function select(i){if(sel>=0){const m=slots[sel],j=sel;if(m){const y=m.userData.k.position.y;tw(180,k=>m.userData.k.position.y=y*(1-ease(k)))}ring.visible=false;sel=-1}
 if(i>=0){sel=i;const m=slots[i];ring.visible=true;ring.position.copy(pos[i]);ring.position.y+=.04;tw(220,k=>m.userData.k.position.y=.38*back(k));ding(880,0,.25,.05);buzz(8)}need=2;labels()}
function tap(i){if(busy||!G||G.over)return;if(sel<0)select(i);else if(sel===i)select(-1);else swap(sel,i)}
const isLk=i=>!!(G.lk&&G.lk.includes(i));
const fly=(m,p,q,z,ya=0)=>tw(420,k=>{const e=k<.5?2*k*k:1-2*(1-k)**2,s=Math.sin(Math.PI*k);m.position.lerpVectors(p,q,e);m.position.y+=s*(z>0?.55:.18);m.position.z+=s*z;m.rotation.z=-s*.12*Math.sign(q.x-p.x);m.userData.k.position.y=ya*(1-e)});
function unlock(){if(!opens(G))return;for(const i of G.lk){const l=slots[i].userData.lk;if(l)tw(500,k=>{l.scale.setScalar(1-k);l.position.y=k*.7;if(k===1)l.visible=false})}G.lk=[];ding(1175,.1,.7);ding(1568,.22,.9);toast('Os cadeados abriram!')}
/* prateleira viva: uma troca que o jogador não escolheu */
async function autoSwap(g){const c=autoPairs(G);
 if(!c.length)return;await new Promise(r=>setTimeout(r,calm?0:260));if(G!==g)return;const[a,b]=c[Math.random()*c.length|0],A=slots[a],Z=slots[b];[G.cur[a],G.cur[b]]=[G.cur[b],G.cur[a]];slots[a]=Z;slots[b]=A;ding(440,0,.5,.08);ding(415,.12,.6,.08);
 await Promise.all([fly(A,pos[a].clone(),pos[b],.95),fly(Z,pos[b].clone(),pos[a],-.45)]);if(G!==g)return;A.rotation.z=Z.rotation.z=0;G.hist.push({a:G.cur.slice(),f:fbk(G.cur,G),au:1});toast('A prateleira trocou duas garrafas')}
async function swap(a,b){const no={reserva:'As duas estão na reserva: troque uma delas com a fileira.',vizinhas:'Aqui só dá para trocar garrafas vizinhas.',presa:'Essa garrafa está presa. O cadeado abre com 2 acertos.'}[swapNo(G,a,b)];
 if(no){const m=slots[a],f=m.position.clone();tw(220,k=>m.position.lerpVectors(f,pos[a],ease(k)));select(-1);return toast(no)}
 const g=G;busy=true;const A=slots[a],Z=slots[b],pa=A.position.clone(),pz=Z.position.clone(),ya=A.userData.k.position.y;ring.visible=false;sel=-1;
 [G.cur[a],G.cur[b]]=[G.cur[b],G.cur[a]];slots[a]=Z;slots[b]=A;A.userData.by=pos[b].y;Z.userData.by=pos[a].y;G.mv++;const f=fbk(G.cur,G),win=hitsOf(G.cur,G.sec,G.s)===G.s;
 G.hist.push({a:G.cur.slice(),f:G.mode==='kid'?null:G.blind&&G.mv%2&&!win?null:f});hud();
 await Promise.all([fly(A,pa,pos[b],.95,ya),fly(Z,pz,pos[a],-.45)]);if(G!==g)return;A.rotation.z=Z.rotation.z=0;if(!win){unlock();if(G.liv&&G.mv%4===0){await autoSwap(g);if(G!==g)return}}
 ding(620+Math.random()*60,0,.35);ding(760,.05,.3,.07);buzz(14);busy=false;paint();labels();saveDay();tell();
 const h=G.hist[G.hist.length-1].f;if(h!==null&&G.hist.length>2&&!win){const prev=[...G.hist].slice(0,-1).reverse().find(x=>x.f!=null)?.f||0;const up=G.dist?prev-h:h-prev;if(up>0)ding(1175,.12,.5,.08);else if(up<0)ding(330,.12,.4,.07)}
 if(win)victory();else if(G.lim&&G.mv>=G.lim)lose()}
function lift(i,now){const d=domes[i];secretM[i].visible=true;if(!d)return;const y=d.position.y;domes[i]=null;if(now){d.visible=d.userData.z.visible=false;need=2;return}
 return tw(900,k=>{const e=k*k;d.position.y=y+e*9;d.userData.z.position.y=y-e*9;d.userData.z.visible=k<.4;d.rotation.y=k*3;if(k===1)d.visible=false})}
function peek(){if(busy||G.over)return;const c=[];for(let i=0;i<G.s;i++)if(!G.pk.includes(i)&&G.cur[i]!==G.sec[i])c.push(i);if(!c.length)return;
 const i=c[Math.random()*c.length|0];select(-1);G.pk.push(i);G.mv+=3;G.hist.push({pk:i,b:G.sec[i],f:G.hist[G.hist.length-1].f});ding(990,0,.8);ding(1320,.12,.8);lift(i);paint();saveDay();tell();toast(`Posição ${i+1}: garrafa ${nm(G.sec[i])}`);if(G.lim&&G.mv>=G.lim)lose()}
function party(){conf.visible=true;const o=new T.Object3D();confV=Array.from({length:130},()=>({x:(Math.random()-.5)*2,y:V+1,z:1,vx:(Math.random()-.5)*7,vy:3+Math.random()*7,vz:Math.random()*3,r:Math.random()*6,w:3+Math.random()*7}));
 tw(3000,k=>{const t=k*3;confV.forEach((p,i)=>{o.position.set(p.x+p.vx*t*(1-t*.12),p.y+p.vy*t-4.2*t*t,p.z+p.vz*t);o.rotation.set(p.r+p.w*t,p.r*2+p.w*t*.7,p.w*t*.4);o.updateMatrix();conf.setMatrixAt(i,o.matrix)});conf.instanceMatrix.needsUpdate=true;if(k===1)conf.visible=false})}
async function victory(){const g=G;if(g.mode==='vs')return vsSolved();if(g.mode==='sp'){g.over=true;g.n++;g.tm+=g.mv;tell();hud();[659,784,1047].forEach((f,i)=>ding(f,i*.07,.6,.1));buzz([15,30,15]);domes.forEach((d,i)=>d&&lift(i));await new Promise(r=>setTimeout(r,calm?200:750));if(G===g)begin({mode:'sp',n:g.n,tm:g.tm,el:g.el});return}
 G.over=true;tell();$('bPeek').disabled=true;const res=score(g);if(!calm)party();buzz([20,40,20,40,60]);
 [523,659,784,1047,1319].forEach((f,i)=>ding(f,i*.1,1,.1));
 domes.forEach((d,i)=>d&&setTimeout(()=>G===g&&lift(i),calm?0:i*90));
 slots.slice(0,g.s).forEach((m,i)=>tw(520,k=>{m.position.y=pos[i].y+Math.sin(Math.PI*k)*.5;m.rotation.y=ease(k)*Math.PI*2},300+i*80));
 await new Promise(r=>setTimeout(r,calm?300:2000));if(G===g)result(res)}
function sprintEnd(){const g=G;G.over=true;liveQ=me?{id:me,d:null}:null;sendLive();select(-1);ding(523,0,.9);ding(392,.18,1);const p=me&&P(me);let rec=false,old=p&&p.sp?p.sp[0]:0;
 if(p&&g.n){const q=clean(p);if(!q.sp||g.n>q.sp[0]||g.n===q.sp[0]&&g.tm<q.sp[1]){rec=g.n>old;q.sp=[g.n,g.tm];keep(me,q)}}
 open_(rec?'Novo recorde!':'Tempo!',`<div class="nums" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:12px"><div><b>${g.n}</b><span>${g.n===1?'fileira pronta':'fileiras prontas'}</span></div><div><b>${Math.max(old,g.n)}</b><span>seu recorde</span></div></div>
 ${g.n?`<ul class="ins"><li>Você gastou em média ${(g.tm/g.n).toFixed(1).replace('.',',')} trocas e ${Math.round(180/g.n)} segundos por fileira.</li></ul>`:''}<div class="row"><button data-a="ranksp">Ver ranking</button><button class="go" data-a="again">De novo</button></div>`,'end')}
function lose(){if(G.mode==='sp')return sprintEnd();G.over=true;tell();select(-1);ding(260,0,.9);ding(196,.2,1);domes.forEach((_,i)=>lift(i));
 const out=G.lim&&G.mv>=G.lim;open_(out?'Acabaram as jogadas':'Tempo esgotado',`<p>A ordem certa era:</p><div class="hs" style="margin-top:10px"><div>${G.sec.map(v=>bdg(v,!!G.dark)).join('')}</div></div><p class="note" style="margin-top:12px">${out?'Consulte o caderno antes de cada troca: uma jogada que não traz informação nova custa caro aqui.':'Com o relógio correndo, use as primeiras trocas para descobrir uma posição de cada vez e só depois acelere.'}</p><div class="row"><button data-a="home">Início</button><button class="go" data-a="again">Tentar de novo</button></div>`,'end')}
