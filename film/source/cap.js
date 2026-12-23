// node cap.js frames <from> <to> <fps> <out.mp4>   |   node cap.js stills <dir> t1 t2 ...
const {chromium}=require('playwright'),{spawn}=require('child_process');
(async()=>{const m=process.argv[2];const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(/error|THREE/i.test(m.text())&&!/favicon|404/.test(m.text()))console.log(m.text().slice(0,900))});
await p.goto('http://127.0.0.1:8000/film/source/film.html');await p.waitForFunction('window.READY',null,{timeout:60000});
const cdp=await p.context().newCDPSession(p);
const shot=async(t)=>{await p.evaluate(t=>{seek(t);return new Promise(r=>requestAnimationFrame(()=>r()))},t);return Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:96,optimizeForSpeed:true})).data,'base64')};
if(m==='stills'){for(const t of process.argv.slice(4))require('fs').writeFileSync(`${process.argv[3]}/${String((+t).toFixed(1)).padStart(5,'0')}.jpg`,await shot(+t))}
else{const [f,to,fps]=process.argv.slice(3,6).map(Number);const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',fps,'-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-crf','17','-threads','1','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-r',fps,process.argv[6]],{stdio:['pipe','inherit','inherit']});
const t0=Date.now();for(let i=f;i<to;i++){const d=await shot(i/fps);if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(f,to,'s/frame',((Date.now()-t0)/1000/(to-f)).toFixed(3))}
await b.close()})()
