'use strict';
/* ---------- pontuação e leitura da partida ---------- */
function score(g){if(g.mode==='kid')return{};const an=analyse(g),base=g.mode==='lv'?LV[g.lv-1].base:g.par*20,st=g.mv<=g.par?3:g.mv<=g.par*1.5?2:1;
 const pts=Math.round(base*Math.min(1.25,Math.max(.25,g.par/g.mv))+base*.2*Math.max(0,1-g.el/(g.par*8))),p=P(me);let rec=false,old=0,first=true;
 if(p){const q=clean(p);q.g++;q.mv+=g.mv;q.pr+=g.par;q.wa+=an.waste;q.se+=g.el;
  if(g.mode==='lv'){old=q.lv[g.lv]?.[0]||0;rec=pts>old;if(rec)q.lv[g.lv]=[pts,Math.max(st,q.lv[g.lv]?.[1]||0),g.mv,Math.round(g.el)]}
  else if(g.mode==='ch')solvedC(g);
  else{const d=q[BOARD[g.mode][0]];first=!d[g.day];if(first)d[g.day]=[g.mv,Math.round(g.el)];ls(g.mode,null)}keep(me,q)}
 return{an,st,pts,rec,old,first}}
function reading(g,{an}){const t=[],o=an.out.slice(1).filter(x=>!x.hid&&!x.pk&&!x.au&&x.was>1);
 if(o.length){const b=o.reduce((a,x)=>x.was/x.n>a.was/a.n?x:a);t.push(`Sua troca mais valiosa foi a jogada ${b.m}: ela eliminou ${Math.min(99,Math.round((1-b.n/b.was)*100))}% das ordens possíveis.`)}
 if(an.one&&g.mv>an.one.best)t.push(`Na jogada ${an.one.m} só restava uma ordem possível. Dava para fechar em ${an.one.best}; você usou ${g.mv}.`);
 else if(an.one)t.push('Assim que restou uma única ordem possível, você fechou pelo caminho mais curto.');
 if(g.adj);else if(an.waste)t.push(`${an.waste===1?'Uma troca não trouxe':an.waste+' trocas não trouxeram'} informação nova. ${g.nb?'Antes de tocar, relembre as últimas respostas.':'Antes de tocar, veja no caderno se você já sabe a resposta.'}`);
 else t.push('Nenhuma troca foi desperdiçada: todas trouxeram informação.');
 if(g.pk.length)t.push(`Espiar custou ${g.pk.length*3} jogadas do seu total.`);return t}
function result(r){const g=G;
 if(g.mode==='kid')return open_('Muito bem!',`${stars(3,'big')}<p style="text-align:center;font-size:19px;font-weight:500">As duas fileiras ficaram iguais.</p><div class="row"><button data-a="home">Início</button><button class="go" data-a="next">Mais uma</button></div>`,'end');
 const mx=Math.log(r.an.start+1),best=Math.max(...r.an.out.slice(1).map(x=>x.was/x.n));
 const bars=r.an.out.filter(x=>!x.hid).map((x,i)=>`<div class="${i&&x.was/x.n===best?'hot':''}"><span>${i?(x.pk?'Espiou':x.au?'Prateleira':'Jogada '+x.m):'Início'}</span><i style="width:${Math.max(2,Math.log(x.n+(x.n>1?1:0))/mx*100)}%"></i><span>${fmt(x.n)}</span></div>`).join('');
 const nx=g.mode==='lv'&&g.lv<NL,race=!!BOARD[g.mode];
 const ch=g.mode==='ch',ok=g.mv<=g.par,fr=esc(nameOf(g.from));open_(ch?'Você descobriu!':race?'Desafio concluído':r.st===3?'Brilhante!':r.st===2?'Boa dedução!':'Ordem descoberta',`${stars(r.st,'big')}
 <div class="nums"><div><b>${g.mv}</b><span>${g.mv===1?'jogada':'jogadas'}, meta ${g.par}</span></div><div><b>${clock(g.el)}</b><span>tempo</span></div><div><b>${ch?(ok?'+1':'0'):fmt(r.pts)}</b><span>${ch?(ok?'ponto seu':'ponto de '+fr):race?'pontos':r.rec?(r.old?'novo recorde':'pontos'):'recorde '+fmt(r.old)}</span></div></div>
 ${presa()?'<div class="row"><button data-a="presa">Pontos fora do ranking: ver como resolver</button></div>':''}${race&&!r.first?'<p class="note">Vale o resultado da sua primeira tentativa.</p>':''}
 ${ch?`<div class="row"><button data-a="home">Início</button><button class="go" data-mk="${g.from}">Devolver o desafio</button></div>${!local(g.cid)?'':`<div class="row"><button data-res="${g.cid}">Enviar meu resultado</button></div>`}`:`<div class="row"><button data-a="${race?'rank'+g.mode:'again'}">${race?'Ver ranking':'Repetir'}</button><button class="go" data-a="${nx?'next':'home'}">${nx?'Próximo nível':'Início'}</button></div>`}
 <h3>Leitura da partida</h3><ul class="ins">${reading(g,r).map(x=>`<li>${x}</li>`).join('')}</ul>
 <h3>Ordens que ainda eram possíveis</h3><p class="note">Cada resposta do jogo corta a lista. A barra escura marca o maior corte (escala logarítmica).</p><div class="curve">${bars}</div>`,'end')}
const saveDay=()=>{if(G&&(BOARD[G.mode]||G.mode==='ch')&&!G.over&&me)ls(G.mode,{me,g:G})};
