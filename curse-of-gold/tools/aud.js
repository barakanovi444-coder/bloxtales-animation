const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const ROOT='/home/user/bloxtales-animation/curse-of-gold';const SR=48000,TAIL=4;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://film.local/**',r=>{const f=path.join(ROOT,new URL(r.request().url()).pathname);
   const ct={'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg','.mp3':'audio/mpeg'}[path.extname(f)]||'application/octet-stream';
   r.fulfill({status:200,contentType:ct,body:fs.readFileSync(f)});});
 await p.goto('http://film.local/index.html?frame=0&q=360&nosound&voices=0');
 await p.waitForFunction(()=>window.FRAME_READY,null,{timeout:120000});
 const TOTAL=await p.evaluate(()=>CURSE.TOTAL);const N=Math.ceil((TOTAL+TAIL)*SR);
 const mix=[new Float32Array(N),new Float32Array(N)];
 const nsc=await p.evaluate(()=>CURSE.SCENES.length);
 for(let i=0;i<nsc;i++){
  const t0=Date.now();
  const r=await p.evaluate(async([i,SR,TAIL])=>{
   const sc=CURSE.SCENES[i],T0=sc.start,T1=sc.start+sc.dur;
   const eng=CURSE.sound; const ev=eng.events; // render range plus tail: events only within [T0,T1)
   const oc0=OfflineAudioContext; let ocRef=null;
   window.OfflineAudioContext=function(c,len,sr){const o=new oc0(c,Math.ceil((T1-T0+TAIL)*sr),sr);ocRef=o;return o;};
   const voAb=await (await fetch(VO_FILE)).arrayBuffer();
   const prom=(()=>{ // reproduce renderRange but keep T1 for event/bed cut, and add voice
     const pr=eng.renderRange.bind(eng);
     // patch startRendering to add voice before rendering
     return pr;})();
   // build graph via renderRange but intercept startRendering
   const origStart=oc0.prototype.startRendering; let voBuf=null;
   oc0.prototype.startRendering=function(){ oc0.prototype.startRendering=origStart; return (async()=>{
       voBuf=await this.decodeAudioData(voAb.slice(0));
       const g=this.createGain(); g.gain.value=1.15; g.connect(this.destination);
       for(const L of CURSE.LINES){ if(!L.clip||L.T<T0||L.T>=T1) continue; const s=this.createBufferSource(); s.buffer=voBuf; s.connect(g); s.start(L.T-T0,L.clip[0],L.clip[1]-L.clip[0]); }
       return origStart.call(this);})(); };
   const buf=await eng.renderRange(T0,T1,SR,CURSE.LINES);
   window.OfflineAudioContext=oc0;
   const enc=ch=>{const d=buf.getChannelData(ch),u=new Uint8Array(d.buffer.slice(0));let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode.apply(null,u.subarray(k,k+32768));return btoa(s);};
   return {T0,len:buf.length,L:enc(0),R:enc(1)};
  },[i,SR,TAIL]);
  const off=Math.round(r.T0*SR);
  [r.L,r.R].forEach((s,c)=>{const f=new Float32Array(Buffer.from(s,'base64').buffer.slice(0));const m=mix[c];for(let k=0;k<f.length&&off+k<N;k++)m[off+k]+=f[k];});
  console.log('scene',i+1,((Date.now()-t0)/1000).toFixed(1)+'s');
 }
 // write 16-bit WAV (trim to TOTAL)
 const n=Math.ceil(TOTAL*SR);let pk=0;for(const m of mix)for(let k=0;k<n;k++)pk=Math.max(pk,Math.abs(m[k]));
 const g=pk>0.98?0.98/pk:1;const out=Buffer.alloc(44+n*4);
 out.write('RIFF',0);out.writeUInt32LE(36+n*4,4);out.write('WAVEfmt ',8);out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(2,22);out.writeUInt32LE(SR,24);out.writeUInt32LE(SR*4,28);out.writeUInt16LE(4,32);out.writeUInt16LE(16,34);out.write('data',36);out.writeUInt32LE(n*4,40);
 for(let k=0;k<n;k++)for(let c=0;c<2;c++)out.writeInt16LE(Math.round(Math.max(-1,Math.min(1,mix[c][k]*g))*32767),44+(k*2+c)*2);
 fs.writeFileSync('film.wav',out);console.log('peak',pk.toFixed(3),'gain',g.toFixed(3),errs);await b.close();})();
