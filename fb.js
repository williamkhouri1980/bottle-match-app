/* Ligação com o Firebase Realtime Database, sem SDK: REST para gravar e um único fluxo de eventos para ler.
   Cada celular tem uma identidade anônima; as regras do banco só deixam alterar o que é dela. */
(()=>{
const C=window.FBCFG;if(!C)return;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem('bm.'+k);v===null?localStorage.removeItem('bm.'+k):localStorage.setItem('bm.'+k,v)}catch{return null}};
let tok=null,exp=0,uid=ls('uid'),rt=ls('rt'),wait=null,tree={},subs=[],es=null,ok=false,last=0,tries=0,timer=0,opening=false;
const fail=c=>({code:c,message:c});
async function post(u,b,form){let r;try{r=await fetch(u+'?key='+C.key,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?new URLSearchParams(b).toString():JSON.stringify(b)})}catch{throw fail('unavailable')}
 const j=await r.json().catch(()=>({}));if(!r.ok)throw{code:r.status===400?'auth':'unavailable',message:j.error?.message||''};return j}
function auth(){if(tok&&Date.now()<exp)return Promise.resolve(tok);return wait=wait||(async()=>{try{
  if(rt)try{const j=await post(C.token,{grant_type:'refresh_token',refresh_token:rt},true);tok=j.id_token;rt=j.refresh_token;uid=j.user_id;exp=Date.now()+j.expires_in*1000-120000}
   catch(e){if(e.code!=='auth'||!/TOKEN_EXPIRED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|USER_DISABLED/.test(e.message))throw fail('unavailable');rt=null}
  if(!rt){const j=await post(C.signup,{returnSecureToken:true});tok=j.idToken;rt=j.refreshToken;uid=j.localId;exp=Date.now()+j.expiresIn*1000-120000}
  ls('rt',rt);ls('uid',uid);return tok}finally{wait=null}})()}
const at=(o,p)=>p.reduce((x,k)=>x==null?undefined:x[k],o);
function put(p,v){if(!p.length){tree=v||{};return}let o=tree;for(const k of p.slice(0,-1))o=o[k]&&typeof o[k]==='object'?o[k]:(o[k]={});const k=p[p.length-1];if(v===null)delete o[k];else o[k]=v;
 if(v===null&&p.length>1&&!Object.keys(at(tree,p.slice(0,-1))||{}).length)put(p.slice(0,-1),null)}
const emit=c=>{for(const s of subs)if(!c||s.c===c){const o=tree[s.c]||{};s.f({metadata:{fromCache:!ok},docs:Object.keys(o).map(id=>({id,exists:true,data:()=>o[id]}))})}};
const split=p=>p.split('/').filter(Boolean);
function onEv(e,patch){last=Date.now();tries=0;let d;try{d=JSON.parse(e.data)}catch{return}if(!d)return;const p=split(d.path);
 if(patch)for(const k in d.data)put([...p,...split(k)],d.data[k]);else put(p,d.data);if(!p.length&&!patch)ok=true;emit(p[0])}
const later=()=>{clearTimeout(timer);if(!document.hidden)timer=setTimeout(open,Math.min(30000,1000*2**tries++))};
const close=()=>{if(es){es.close();es=null}};
async function open(){if(opening)return;opening=true;close();clearTimeout(timer);try{const t=await auth();es=new EventSource(`${C.url}/${C.root}.json?auth=${encodeURIComponent(t)}`);const me=es;last=Date.now();
  es.addEventListener('put',e=>onEv(e));es.addEventListener('patch',e=>onEv(e,true));es.addEventListener('keep-alive',()=>last=Date.now());
  const again=()=>{if(es===me){close();later()}};es.addEventListener('auth_revoked',()=>{tok=null;again()});es.addEventListener('cancel',again);es.onerror=again}catch{later()}finally{opening=false}}
setInterval(()=>{if(!document.hidden&&subs.length&&Date.now()-last>75000){last=Date.now();open()}},15000);
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(subs.length&&(!es||Date.now()-hid>20000))open()});
addEventListener('online',()=>{if(subs.length&&!es){tries=0;open()}});
async function req(m,p,b,again,raiz){const t=await auth();let r;try{r=await fetch(`${C.url}/${raiz?'':C.root+'/'}${p}.json?auth=${encodeURIComponent(t)}`,{method:m,body:b===undefined?undefined:JSON.stringify(b)})}catch{throw fail('unavailable')}
 if(r.ok)return;const x=await r.text();if(!again&&/expired|revoked/i.test(x)){tok=null;return req(m,p,b,true,raiz)}throw fail(r.status===401||r.status===403||r.status===400?'invalid_argument':'unavailable')}
window.fbdb={
 collection:c=>({onSnapshot(f){subs.push({c,f});if(subs.length===1)open();else if(ok)f({metadata:{fromCache:false},docs:Object.entries(tree[c]||{}).map(([id,d])=>({id,data:()=>d}))})}}),
 doc:p=>({async set(d){if(p.startsWith('players/')){await auth();d={...d,uid};delete d.ext}return req('PUT',p,d)},update:d=>req('PATCH',p,d),delete:()=>req('DELETE',p)}),
 uid:()=>uid,owner:id=>tree.players?.[id]?.uid||null,has:(c,id)=>!!tree[c]?.[id],
 /* organizador: a senha é conferida pelas regras do banco e fica gravada só lá, para a identidade deste aparelho */
 admin:{entrar:async s=>{await auth();return req('PUT','adm/'+uid,s,false,true)},soltar:id=>req('DELETE','players/'+id+'/uid')},
 secret:async()=>{await auth();return rt},adopt:t=>{ls('rt',t);ls('uid',null)}};
})();
