// Local artifact QA only. Production is served by Netlify.
import http from 'node:http';
import path from 'node:path';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = path.resolve(process.env.QA_DIST || fileURLToPath(new URL('../dist/', import.meta.url)));
const port = Number(process.env.PORT || 52765);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.gif': 'image/gif', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const rules = (await readFile(path.join(root, '_redirects'), 'utf8')).split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split(/\s+/));
const headerGroups = [];
for (const line of (await readFile(path.join(root, '_headers'), 'utf8')).split('\n')) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  if (line.startsWith('/')) headerGroups.push({ route: line.trim(), values: {} });
  else if (line.trim()) { const split = line.indexOf(':'); headerGroups.at(-1).values[line.slice(0, split).trim()] = line.slice(split + 1).trim(); }
}
const matches = (pattern, pathname) => pattern.endsWith('*') ? pathname.startsWith(pattern.slice(0, -1)) : pathname.replace(/\/$/, '') === pattern.replace(/\/$/, '');
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    for (const group of headerGroups) if (matches(group.route, pathname)) for (const [name, value] of Object.entries(group.values)) {
      // This server binds only to 127.0.0.1 over HTTP. Safari otherwise upgrades
      // local assets to nonexistent HTTPS. Production _headers stay intact.
      if (name.toLowerCase() === 'strict-transport-security') continue;
      res.setHeader(name, name.toLowerCase() === 'content-security-policy' ? value.replace(/;?\s*upgrade-insecure-requests/g, '') : value);
    }
    const redirect = rules.find(([from, , code]) => code.startsWith('3') && matches(from, pathname));
    if (redirect) {
      const [from, to, code] = redirect;
      const destination = from.endsWith('*') ? to.replace(':splat', pathname.slice(from.length - 1)) : to;
      res.writeHead(parseInt(code, 10), { Location: destination }); res.end(); return;
    }
    let file = path.resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    let status = 200;
    try { if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html'); await stat(file); }
    catch { file = path.join(root, '404.html'); status = 404; }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    let body = await readFile(file);
    if (/\.(mp4|jpg|jpeg|png)$/.test(file)) res.setHeader('Accept-Ranges', 'bytes');
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (range) {
      const start = Number(range[1]);
      const end = Math.min(range[2] ? Number(range[2]) : body.length - 1, body.length - 1);
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${body.length}` }); res.end(); return; }
      res.setHeader('Content-Range', `bytes ${start}-${end}/${body.length}`);
      body = body.subarray(start, end + 1);
      res.setHeader('Content-Length', body.length);
      res.writeHead(206); res.end(req.method === 'HEAD' ? undefined : body); return;
    }
    if (/\.(html|css|js|json|xml|txt|svg)$/.test(file) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      body = gzipSync(body); res.setHeader('Content-Encoding', 'gzip'); res.setHeader('Vary', 'Accept-Encoding');
    }
    res.writeHead(status); res.end(req.method === 'HEAD' ? undefined : body);
  } catch { res.writeHead(400); res.end('Invalid request'); }
});
server.on('error', error => { console.error(error); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => console.log(`Legacy Music Group local QA: http://127.0.0.1:${port} from ${root}`));
