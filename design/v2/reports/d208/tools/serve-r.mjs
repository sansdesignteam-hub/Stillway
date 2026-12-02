// static server like d195/tools/serve.mjs (production-like caching, gzip) plus HTTP Range (video; Safari needs it)
// node serve-r.mjs <root> <port> [log.jsonl] [slowMs for .mp4]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const [root, port, log, slow] = process.argv.slice(2);
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', glb: 'model/gltf-binary', wasm: 'application/wasm', exr: 'application/octet-stream', woff2: 'font/woff2', webmanifest: 'application/manifest+json', mp4: 'video/mp4' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  const ext = path.extname(f).slice(1); const buf = fs.readFileSync(f);
  if (log) fs.appendFileSync(log, JSON.stringify({ t: Date.now(), url: p, range: req.headers.range ?? null, ua: /Chrome/.test(req.headers['user-agent'] ?? '') ? 'chrome' : /Safari/.test(req.headers['user-agent'] ?? '') ? 'safari' : 'other', size: buf.length }) + '\n');
  const h = { 'content-type': types[ext] ?? 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': p.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : ext === 'html' ? 'no-cache' : 'public, max-age=86400' };
  if (/html|js|css|json|svg/.test(ext) && /gzip/.test(req.headers['accept-encoding'] ?? '')) { h['content-encoding'] = 'gzip'; return res.writeHead(200, h), res.end(zlib.gzipSync(buf)); }
  const send = (code, body) => { h['content-length'] = body.length; res.writeHead(code, h); if (ext === 'mp4' && slow) setTimeout(() => res.end(body), +slow); else res.end(body); };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (m) { const a = m[1] === '' ? buf.length - +m[2] : +m[1]; const b = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], buf.length - 1) : buf.length - 1; h['content-range'] = `bytes ${a}-${b}/${buf.length}`; return send(206, buf.subarray(a, b + 1)); }
  send(200, buf);
}).listen(+port, () => console.log('serving', root, port));
