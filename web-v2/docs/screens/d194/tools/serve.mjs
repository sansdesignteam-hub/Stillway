import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const [dir, port] = process.argv.slice(2);
const types = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', webp: 'image/webp', avif: 'image/avif', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', wasm: 'application/wasm', glb: 'model/gltf-binary', webmanifest: 'application/manifest+json' };
http.createServer((q, r) => {
  let f = path.join(dir, decodeURIComponent(q.url.split('?')[0]));
  if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    const ext = path.extname(f).slice(1);
    const h = { 'content-type': types[ext] || 'application/octet-stream', 'cache-control': 'public, max-age=0' };
    if (/^(html|css|js|json|svg|webmanifest|wasm)$/.test(ext) && /br/.test(q.headers['accept-encoding'] || '')) { d = zlib.brotliCompressSync(d, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); h['content-encoding'] = 'br'; }
    r.writeHead(200, h); r.end(d);
  });
}).listen(+port);
