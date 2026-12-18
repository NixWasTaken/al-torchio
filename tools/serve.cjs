// Production-like static server for local Lighthouse runs: brotli/gzip and the cache headers of
// netlify.toml, serving dist/. Usage: node tools/serve.cjs [port]
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const ROOT = path.resolve(__dirname, '../dist');
const PORT = Number(process.argv[2] || 4322);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf', '.yml': 'text/yaml' };
const COMPRESS = /\.(html|css|js|json|svg|xml|txt|yml)$/;

http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return res.end(fs.readFileSync(path.join(ROOT, '404.html'))); }
  const ext = path.extname(file);
  const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
  if (p.startsWith('/_astro/') || p.startsWith('/fonts/')) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  else if (p.startsWith('/video/')) headers['Cache-Control'] = 'public, max-age=2592000';
  else headers['Cache-Control'] = 'public, max-age=0, must-revalidate';
  const stat = fs.statSync(file);
  // byte ranges for video
  if (req.headers.range && /\.(mp4|webm)$/.test(ext)) {
    const [s, e] = req.headers.range.replace('bytes=', '').split('-');
    const start = Number(s), end = e ? Number(e) : stat.size - 1;
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  const enc = req.headers['accept-encoding'] || '';
  if (COMPRESS.test(ext) && /\bbr\b/.test(enc)) { res.writeHead(200, { ...headers, 'Content-Encoding': 'br', Vary: 'Accept-Encoding' }); return fs.createReadStream(file).pipe(zlib.createBrotliCompress()).pipe(res); }
  if (COMPRESS.test(ext) && /gzip/.test(enc)) { res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' }); return fs.createReadStream(file).pipe(zlib.createGzip()).pipe(res); }
  res.writeHead(200, { ...headers, 'Content-Length': stat.size, 'Accept-Ranges': 'bytes' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log('serving dist on', PORT));
