'use strict';
/* ---------- som ---------- */
let ac,mute=!!ls('mute');
function ding(f,t=0,d=.5,v=.12){if(mute)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();const n=ac.currentTime+t;
 for(const[m,g]of[[1,1],[2.76,.4],[5.4,.16]]){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f*m;a.gain.setValueAtTime(v*g,n);a.gain.exponentialRampToValueAtTime(1e-4,n+d/m**.5);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d)}}catch{}}
const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};
