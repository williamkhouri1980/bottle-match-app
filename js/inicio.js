'use strict';
/* ---------- partida inicial ---------- */
function start(d){try{if(!T)throw 0;build3()}catch(e){console.error(e);$('home').querySelector('p').textContent='Este aparelho não conseguiu abrir o 3D. Atualize o navegador ou tente em outro.';for(const b of['bPlay','bDay','bKid','bLv'])$(b).disabled=true;paintHome();return}
 if(d&&d.g&&d.g.cur&&!d.g.over&&d.g.mode!=='vs')run(d.g);else hero();loop();document.fonts?.ready.then(()=>fit())}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({g:G&&!G.over?G:null}));
hot?.ready?hot.ready(start):start(hot?.data);
window.__back=()=>{if($('dlg').open){$('dlg').close();return 1}if(D&&!G)return 1;if(G){$('bBack').click();return 1}return 0};
window.__bm={net:()=>net,max:()=>LV.map(l=>Math.ceil(l.base*1.25)+Math.ceil(l.base*.2)+1),g:()=>G,swap,begin,analyse,render:draw,hi:()=>hi,n:NL,lv:n=>LV[n-1],swapped:()=>busy};
lerDesafios();conectar();verVersao();
