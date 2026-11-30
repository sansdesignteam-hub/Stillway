// static server with production-like caching (hashed assets immutable, the rest revalidated) and gzip
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const [root, port] = process.argv.slice(2);
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', glb: 'model/gltf-binary', wasm: 'application/wasm', exr: 'application/octet-stream', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  const ext = path.extname(f).slice(1); const buf = fs.readFileSync(f);
  const h = { 'content-type': types[ext] ?? 'application/octet-stream', 'cache-control': p.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : ext === 'html' ? 'no-cache' : 'public, max-age=86400' };
  if (/html|js|css|json|svg/.test(ext) && /gzip/.test(req.headers['accept-encoding'] ?? '')) { h['content-encoding'] = 'gzip'; return res.writeHead(200, h), res.end(zlib.gzipSync(buf)); }
  res.writeHead(200, h); res.end(buf);
}).listen(+port, () => console.log('serving', root, port));
