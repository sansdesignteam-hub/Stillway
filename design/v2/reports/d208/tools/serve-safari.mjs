// Safari desktop test server (test helper only, nothing of it is in the site).
// Serves dist with HTTP Range, logs every /s06/ request, and with ?s06test injects a script that, once the ring
// is live: waits 6 s at the top, then drives the scroller from S05's last state down through S06 into S07 and
// back up (constant speed, one write per frame), recording per frame: time, gap, u of S06, video.currentTime,
// seeking. The result is POSTed to /__log and written to <outDir>/safari-scrub.json.
// node serve-safari.mjs <root> <port> <outDir>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [root, port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', glb: 'model/gltf-binary', wasm: 'application/wasm', exr: 'application/octet-stream', woff2: 'font/woff2', mp4: 'video/mp4', webmanifest: 'application/manifest+json' };
const inj = `<script>(function(){var q=new URLSearchParams(location.search);if(!q.has('s06test'))return;
var post=function(n,d){return fetch('/__log?name='+n,{method:'POST',body:JSON.stringify(d)});};
var t=setInterval(function(){if(!document.documentElement.classList.contains('ring-live'))return;clearInterval(t);
setTimeout(function(){
 var sc=document.querySelector('[data-scroller]'),e=document.getElementById('details'),vh=document.querySelector('.vh-probe').offsetHeight;
 var top=e.getBoundingClientRect().top+sc.scrollTop, y0=top-0.3*vh, y1=top+(1+4+0.9)*vh, SP=+(q.get('speed')||0.55)*vh/1000;
 var res=function(){return performance.getEntriesByType('resource').filter(function(r){return /\\/s06\\//.test(r.name)}).map(function(r){return [r.name.split('/').pop(),Math.round(r.startTime),r.transferSize]})};
 var atOpen=res(); document.title='S06TEST open '+atOpen.length;
 sc.scrollTo({top:y0,behavior:'instant'});
 setTimeout(function(){
  var v=document.querySelector('[data-d-video]'),frames=[],dir=1,y=y0,last=performance.now(),turn=0;
  document.title='S06TEST run';
  var f=function(n){var dt=n-last;last=n;
   if(turn>0){turn-=dt;}else{y+=dir*SP*dt;if(y>=y1){y=y1;dir=-1;turn=1200;}else if(y<=y0&&dir<0){y=y0;dir=0;}}
   sc.scrollTop=y;
   frames.push([Math.round(n),+dt.toFixed(1),+((sc.scrollTop-top)/vh-1).toFixed(3),v?+v.currentTime.toFixed(3):-1,v&&v.seeking?1:0,v&&v.classList.contains('is-ready')?1:0]);
   if(dir===0&&frames.length>30&&frames[frames.length-30][3]===frames[frames.length-1][3]){post('safari-scrub',{ua:navigator.userAgent,vw:innerWidth,vh:innerHeight,dpr:devicePixelRatio,src:v&&v.currentSrc,av1:v&&v.canPlayType('video/mp4; codecs="av01.0.05M.08"'),atOpen:atOpen,atEnd:res(),frames:frames}).then(function(){document.title='S06TEST done';});return;}
   requestAnimationFrame(f);};
  requestAnimationFrame(f);
 },5000);
},6000);},200);})();</script>`;
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/__log') { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => { fs.writeFileSync(`${out}/${u.searchParams.get('name')}.json`, b); res.writeHead(200); res.end('ok'); }); return; }
  let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  const ext = path.extname(f).slice(1); let buf = fs.readFileSync(f);
  if (/\/s06\//.test(p)) fs.appendFileSync(`${out}/safari-requests.jsonl`, JSON.stringify({ t: new Date().toISOString(), url: p, range: req.headers.range ?? null, browser: /Chrome/.test(req.headers['user-agent'] ?? '') ? 'Chrome' : /Safari/.test(req.headers['user-agent'] ?? '') ? 'Safari' : 'other', fileBytes: buf.length }) + '\n');
  if (ext === 'html') buf = Buffer.from(buf.toString().replace('</body>', inj + '</body>'));
  const h = { 'content-type': types[ext] ?? 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-store' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (m && ext !== 'html') { const a = m[1] === '' ? buf.length - +m[2] : +m[1]; const b = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], buf.length - 1) : buf.length - 1; h['content-range'] = `bytes ${a}-${b}/${buf.length}`; h['content-length'] = b - a + 1; res.writeHead(206, h); return res.end(buf.subarray(a, b + 1)); }
  h['content-length'] = buf.length; res.writeHead(200, h); res.end(buf);
}).listen(+port, () => console.log('serving', root, port));
