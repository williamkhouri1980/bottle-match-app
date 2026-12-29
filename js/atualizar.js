'use strict';
/* ---------- aviso de versão nova ----------
   versao.json fica no site: "atual" mostra um convite na tela inicial; "minima" obriga a atualizar antes de jogar de novo.
   Nunca interrompe uma partida e, sem internet, não atrapalha. */
const SITE='https://williamkhouri1980.github.io/bottle-match-app/';
let velha=0,novaV=0,vistoV=0;
async function verVersao(){if(!window.VERSAO||Date.now()-vistoV<6e5)return;vistoV=Date.now();
 try{const v=await(await fetch((window.Native?SITE:'')+'versao.json?x='+Date.now(),{cache:'no-store'})).json(),a=num(v.atual,1e6),m=num(v.minima,1e6);novaV=Math.max(a,m);velha=m>window.VERSAO?2:a>window.VERSAO?1:0;$('bNova').hidden=!velha;exigir()}catch{vistoV=0}}
const atualizar=()=>{if(window.Native){Native.baixar?.();return}location.href=location.pathname+'?v='+novaV};
function exigir(){if(velha!==2||!home||G&&!G.over||D||$('dlg').open)return;
 open_('Atualize o jogo',`<p style="font-size:18px">Saiu uma versão obrigatória. Seus pontos estão salvos e continuam depois da atualização.</p>${window.Native?'<p class="note" style="margin-top:10px">Toque em Baixar, abra o arquivo e confirme a instalação. Não desinstale o jogo antes.</p>':''}<div class="row"><button class="go" data-a="nova">${window.Native?'Baixar a versão nova':'Atualizar agora'}</button></div>`,'nova')}
setInterval(()=>{if(velha===2)exigir()},1200);setInterval(verVersao,18e5);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)verVersao()});
