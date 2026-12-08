// usage: node vid.js f0 f1 out.mp4   (fps 24)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
const ROOT='/home/user/bloxtales-animation/curse-of-gold';const FPS=24;
const [f0,f1,out]=[+process.argv[2],+process.argv[3],process.argv[4]];
(async()=>{
 const b=await chromium.launch();const p=await b.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://film.local/**',r=>{const f=path.join(ROOT,new URL(r.request().url()).pathname);
   const ext=path.extname(f);const ct={'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg','.mp3':'audio/mpeg'}[ext]||'application/octet-stream';
   r.fulfill({status:200,contentType:ct,body:fs.readFileSync(f)});});
 await p.goto('http://film.local/index.html?frame=0&q=1080&nosound&voices=0');
 await p.waitForFunction(()=>window.FRAME_READY,null,{timeout:120000});
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','24','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
 const t0=Date.now();
 for(let f=f0;f<f1;f++){
   const d=await p.evaluate(async t=>{CURSE.renderFrame(t);const c=document.getElementById('c');
     const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',0.93));const ab=await bl.arrayBuffer();
     let s='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);},f/FPS);
   const buf=Buffer.from(d,'base64'); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
   if((f-f0)%240===0) console.log(out,f,((Date.now()-t0)/(f-f0+1)).toFixed(0)+'ms/frame');
 }
 ff.stdin.end(); await new Promise(r=>ff.on('close',r));
 console.log('done',out,errs);await b.close();})();
