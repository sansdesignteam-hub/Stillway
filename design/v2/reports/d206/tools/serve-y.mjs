// local test server for Safari: serves dist and injects a tiny script that jumps the scroller to ?y= once the ring is live
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [root, port] = process.argv.slice(2);
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', glb: 'model/gltf-binary', wasm: 'application/wasm', exr: 'application/octet-stream', woff2: 'font/woff2' };
const inj = `<script>(function(){var q=new URLSearchParams(location.search),id=q.get('s');if(!id)return;var u=+(q.get('u')||0);var t=setInterval(function(){if(document.documentElement.classList.contains('ring-live')){clearInterval(t);setTimeout(function(){var sc=document.querySelector('[data-scroller]'),e=document.getElementById(id),vh=document.querySelector('.vh-probe').offsetHeight;sc.scrollTo({top:e.getBoundingClientRect().top+sc.scrollTop+(Number(e.dataset.tin||0)+u)*vh,behavior:'instant'});document.title='ready '+id+u;},2500);}},200);})();</script>`;
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  const ext = path.extname(f).slice(1); let buf = fs.readFileSync(f);
  if (ext === 'html') buf = Buffer.from(buf.toString().replace('</body>', inj + '</body>'));
  res.writeHead(200, { 'content-type': types[ext] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(buf);
}).listen(+port, () => console.log('serving', root, port));
