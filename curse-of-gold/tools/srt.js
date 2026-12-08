const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/user/bloxtales-animation/curse-of-gold/index.html?frame=0&q=360&nosound');
await p.waitForFunction(()=>window.CURSE,null,{timeout:60000});
const L=await p.evaluate(()=>CURSE.LINES.filter(l=>!l.noSub).map(l=>[l.T,l.dur,l.text]));
const f=t=>{const ms=Math.round(t*1000);const h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},${String(ms%1000).padStart(3,'0')}`};
fs.writeFileSync('film.srt',L.map(([t,d,x],i)=>`${i+1}\n${f(t)} --> ${f(t+d+0.3)}\n${x}\n`).join('\n'));console.log(L.length);await b.close();})();
