'use strict';
const $=i=>document.getElementById(i),T=window.THREE;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const num=(v,m=1e7)=>{v=+v;return Number.isFinite(v)?Math.max(0,Math.min(m,v)):0};
const fmt=n=>Math.round(n).toLocaleString('pt-BR'),clock=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const pl=(n,a,b)=>fmt(n)+' '+(n===1?a:b);
