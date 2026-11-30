/**
 * Tobbyo Academy server: the built pages with security headers, the final exam and certificate API, the private
 * preview login, and (in development) a live-reload channel. No framework; Node's http module only.
 *
 *   node server/server.ts            after `node tools/build.ts`, serves dist/ (DIST overrides)
 *   node tools/dev.ts                development: build, serve, rebuild and reload on every change
 */
import { createServer, type IncomingMessage, type ServerResponse, type Server } from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync, chownSync } from 'node:fs';
import { join, normalize, extname, resolve, sep } from 'node:path';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { gzipSync, brotliCompressSync, constants as zc } from 'node:zlib';
import { RateLimiter } from './rate-limit.ts';
import { createAcademyApi } from './academy.ts';
import { loadExamBanks, type ExamBank } from '../src/academy/exam.ts';

export type Options = {
  root: string; dataDir: string; trustProxy?: boolean; log?: boolean;
  /** private = every page and the API need a login (while tobbyo.com is in private preview). Without a password a private site stays closed. */
  access?: 'public' | 'private'; siteUser?: string | undefined; sitePassword?: string | undefined;
  /** Final exams, keyed by course id. Without them the exam API answers 404. */
  academyBanks?: Map<string, ExamBank>; examStartsPerDay?: number;
  /** Development (tools/dev.ts): pages reload themselves after every rebuild. */
  dev?: boolean;
};
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
  '.wasm': 'application/wasm', '.zip': 'application/zip', '.whl': 'application/zip', '.tar': 'application/x-tar', '.woff': 'font/woff', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.webp': 'image/webp',
};
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.xml', '.txt', '.svg', '.webmanifest']);
const PUBLIC_WHILE_PRIVATE = new Set(['/site.webmanifest', '/favicon.ico', '/favicon.svg', '/favicon-16x16.png', '/favicon-32x32.png', '/apple-touch-icon.png', '/android-chrome-192x192.png', '/android-chrome-512x512.png', '/maskable-icon-512x512.png', '/safari-pinned-tab.svg']);

export function createApp(o: Options): Server {
  const root = resolve(o.root);
  const headersCfg = JSON.parse(readFileSync(join(root, 'headers.json'), 'utf8')) as { global: Record<string, string>; immutable: string[]; worker?: { csp: string; paths: string[] } };
  const authLimiter = new RateLimiter(30, 600_000);
  const digest = (v: string) => createHash('sha256').update(v).digest();
  const academy = o.academyBanks?.size ? createAcademyApi({ dataDir: o.dataDir, banks: o.academyBanks, startsPerDay: o.examStartsPerDay, certificateBase: '/certificate/' }) : null;
  if (academy) { academy.cleanup(); setInterval(() => academy.cleanup(), 24 * 3600_000).unref(); }
  const cache = new Map<string, { mtime: number; raw: Buffer; gz?: Buffer; br?: Buffer; etag: string }>();

  /*
   * The private preview's login, the same as tobbyo.com's: the Basic box, or a form for browsers that never show it
   * (in-app browsers, some webviews), then a signed cookie for a week. Its key is the password, so a new password ends
   * every such session. The cookie belongs to this host only, so academy.tobbyo.com asks once on its own.
   */
  const PREVIEW_COOKIE = 'tb_preview'; const PREVIEW_DAYS = 7;
  const previewSig = (exp: number) => createHmac('sha256', `preview:${o.sitePassword ?? ''}`).update(`${o.siteUser ?? ''}:${exp}`).digest('base64url');
  const previewCookie = (req: IncomingMessage): boolean => {
    if (!o.sitePassword) return false;
    const m = /(?:^|;\s*)tb_preview=(\d+)\.([\w-]+)/.exec(String(req.headers.cookie ?? '')); if (!m) return false;
    const exp = Number(m[1]); if (!(exp > Date.now() / 1000)) return false;
    const want = Buffer.from(previewSig(exp)); const got = Buffer.from(m[2]!);
    return want.length === got.length && timingSafeEqual(want, got);
  };
  const credsOk = (user: string, pass: string) => {
    const okUser = timingSafeEqual(digest(user), digest(o.siteUser ?? '')); const okPass = timingSafeEqual(digest(pass), digest(o.sitePassword ?? ''));
    return okUser && okPass;
  };
  const previewPage = (next: string, failed: boolean) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Tobbyo Academy · private preview</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;background:#F4F5F7;color:#14171C}form{box-sizing:border-box;background:#fff;padding:28px;border-radius:14px;box-shadow:0 8px 30px rgb(0 0 0/8%);width:min(340px,calc(100vw - 32px));display:grid;gap:12px}h1{font-size:1.15rem;margin:0 0 4px}label{display:grid;gap:4px;font-size:.9rem}input{font:inherit;padding:10px 12px;border:1px solid #8A919C;border-radius:8px}input:focus-visible,button:focus-visible{outline:3px solid #1F5FD1;outline-offset:2px}button{font:inherit;font-weight:600;padding:11px;border:0;border-radius:8px;background:#14171C;color:#fff;cursor:pointer}p{margin:0;font-size:.9rem}.err{color:#B42318}</style></head>
<body><form method="post" action="/_preview/login"><h1>Tobbyo Academy · private preview</h1><p>Team sign-in. / Σύνδεση για την ομάδα.</p>${failed ? '<p class="err" role="alert">Wrong name or password. / Λάθος όνομα ή κωδικός.</p>' : ''}
<input type="hidden" name="next" value="${next.replace(/[&"<>]/g, (c) => `&#${c.charCodeAt(0)};`)}"><label>Name / Όνομα<input name="user" autocomplete="username" required></label><label>Password / Κωδικός<input name="password" type="password" autocomplete="current-password" required></label><button type="submit">Sign in / Σύνδεση</button></form></body></html>`;
  const safeNext = (v: string | null) => (v && v.startsWith('/') && !v.startsWith('//') && !v.includes('\\') ? v : '/');
  const authorized = (req: IncomingMessage): boolean | null => {
    const h = String(req.headers.authorization ?? '');
    if (!h.startsWith('Basic ')) return previewCookie(req) ? true : null;
    const dec = Buffer.from(h.slice(6), 'base64').toString('utf8'); const i = dec.indexOf(':');
    if (i < 0) return false;
    return credsOk(dec.slice(0, i), dec.slice(i + 1));
  };

  // HSTS and upgrade-insecure-requests only make sense over HTTPS (terminated by the proxy in front of this server).
  const isSecure = (req: IncomingMessage) => (o.trustProxy ? req.headers['x-forwarded-proto'] === 'https' : false);
  const baseHeaders = (req: IncomingMessage, res: ServerResponse) => {
    const secure = isSecure(req);
    for (const [k, v] of Object.entries(headersCfg.global)) {
      if (!secure && k === 'Strict-Transport-Security') continue;
      res.setHeader(k, !secure && k === 'Content-Security-Policy' ? v.replace(/; ?upgrade-insecure-requests/, '') : v);
    }
  };
  const clientIp = (req: IncomingMessage) => (o.trustProxy ? String(req.headers['x-forwarded-for'] ?? '').split(',')[0]!.trim() : '') || req.socket.remoteAddress || 'unknown';
  const ipKeyOf = (req: IncomingMessage) => createHash('sha256').update(`tobbyo:${clientIp(req)}`).digest('hex').slice(0, 16);
  const log = (req: IncomingMessage, status: number, t0: number) => {
    if (o.log === false) return;
    process.stdout.write(JSON.stringify({ t: new Date().toISOString(), m: req.method, p: (req.url ?? '').split('?')[0], s: status, ms: Math.round(performance.now() - t0) }) + '\n');
  };

  function sendFile(req: IncomingMessage, res: ServerResponse, file: string, status = 200): void {
    const st = statSync(file);
    let entry = cache.get(file);
    if (!entry || entry.mtime !== st.mtimeMs) { const raw = readFileSync(file); entry = { mtime: st.mtimeMs, raw, etag: `"${createHash('sha1').update(raw).digest('base64url').slice(0, 16)}"` }; cache.set(file, entry); }
    const ext = extname(file);
    res.setHeader('Content-Type', TYPES[ext] ?? 'application/octet-stream');
    res.setHeader('ETag', entry.etag);
    const rel = file.slice(root.length).replaceAll(sep, '/');
    res.setHeader('Cache-Control', o.dev ? 'no-store' : headersCfg.immutable.some((p) => rel.startsWith(p)) ? 'public, max-age=31536000, immutable' : ext === '.html' ? 'no-cache' : 'public, max-age=3600');
    if (status === 200 && req.headers['if-none-match'] === entry.etag) { res.statusCode = 304; res.end(); return; }
    if (headersCfg.worker && headersCfg.worker.paths.some((p) => rel.startsWith(p))) res.setHeader('Content-Security-Policy', headersCfg.worker.csp);
    let body = entry.raw;
    const ae = String(req.headers['accept-encoding'] ?? '');
    const pre = /\bbr\b/.test(ae) && existsSync(`${file}.br`) ? ['br', `${file}.br`] : /\bgzip\b/.test(ae) && existsSync(`${file}.gz`) ? ['gzip', `${file}.gz`] : null;
    if (pre) { // precompressed at build time (large runtime files): never compress them on the request path
      res.setHeader('Vary', 'Accept-Encoding'); res.setHeader('Content-Encoding', pre[0]!);
      const buf = readFileSync(pre[1]!); res.setHeader('Content-Length', buf.length); res.statusCode = status; res.end(req.method === 'HEAD' ? undefined : buf); return;
    }
    if (COMPRESSIBLE.has(ext) && entry.raw.length > 1024 && entry.raw.length < 4_000_000) {
      res.setHeader('Vary', 'Accept-Encoding');
      if (/\bbr\b/.test(ae)) { entry.br ??= brotliCompressSync(entry.raw, { params: { [zc.BROTLI_PARAM_QUALITY]: 10 } }); body = entry.br; res.setHeader('Content-Encoding', 'br'); }
      else if (/\bgzip\b/.test(ae)) { entry.gz ??= gzipSync(entry.raw, { level: 9 }); body = entry.gz; res.setHeader('Content-Encoding', 'gzip'); }
    }
    res.setHeader('Content-Length', body.length);
    res.statusCode = status;
    res.end(req.method === 'HEAD' ? undefined : body);
  }
  function resolveStatic(path: string): string | null {
    const clean = normalize(path).replaceAll('\\', '/').replace(/^(\.\.(\/|$))+/, '');
    if (clean.split('/').some((seg) => seg.startsWith('.') && seg !== '.well-known')) return null;
    const full = join(root, clean);
    if (!full.startsWith(root)) return null;
    if (existsSync(full) && statSync(full).isFile()) return full;
    if (existsSync(join(full, 'index.html'))) return join(full, 'index.html');
    return null;
  }
  async function readBody(req: IncomingMessage, max = 64 * 1024): Promise<Buffer> {
    const chunks: Buffer[] = []; let size = 0;
    for await (const c of req) { size += (c as Buffer).length; if (size > max) throw Object.assign(new Error('too large'), { status: 413 }); chunks.push(c as Buffer); }
    return Buffer.concat(chunks);
  }
  function json(res: ServerResponse, status: number, data: unknown): void {
    res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(data));
  }

  /* Development: every page keeps a connection open; the dev runner (tools/dev.ts) says when a rebuild finished or failed. */
  const devClients = new Set<ServerResponse>(); let devState = { id: Date.now().toString(36), ok: true, message: '' };
  const devSend = (r: ServerResponse) => r.write(`data: ${JSON.stringify(devState)}\n\n`);
  if (o.dev) process.on('message', (m: { type?: string; message?: string }) => {
    if (m?.type === 'built') devState = { id: Date.now().toString(36), ok: true, message: '' };
    else if (m?.type === 'failed') devState = { ...devState, ok: false, message: String(m.message ?? '').slice(0, 4000) };
    else return;
    for (const r of devClients) devSend(r);
  });

  return createServer(async (req, res) => {
    const t0 = performance.now();
    baseHeaders(req, res);
    let status = 200;
    try {
      const url = new URL(req.url ?? '/', 'http://local');
      let path: string;
      try { path = decodeURIComponent(url.pathname); } catch { status = 400; res.statusCode = 400; res.end('Bad request'); return; }
      if (path === '/healthz') { res.setHeader('Cache-Control', 'no-store'); res.end('ok'); return; }
      if (o.dev && path === '/__dev/reload') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
        res.write('retry: 500\n\n'); devSend(res); devClients.add(res); req.on('close', () => devClients.delete(res)); return;
      }
      // Private preview: every page and the API need the login; with no password set the site stays closed.
      // Browsers request the manifest and icons without credentials; they are public brand files, so they stay reachable.
      if (o.access === 'private' && !PUBLIC_WHILE_PRIVATE.has(path)) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow'); res.setHeader('Cache-Control', 'no-store');
        if (!o.siteUser || !o.sitePassword) {
          status = 503; res.statusCode = 503; res.setHeader('Retry-After', '3600'); res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Tobbyo Academy</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#15171C;color:#F4F0EA;font:16px/1.5 system-ui,sans-serif"><main style="text-align:center"><p style="font:600 2rem/1 system-ui,sans-serif;letter-spacing:.12em;margin:0">TOBBYO ACADEMY</p><p style="color:#B9B6B0">Opening soon.</p></main></body></html>');
          return;
        }
        const limited = () => !authLimiter.hit(createHash('sha256').update(`auth:${clientIp(req)}`).digest('hex')).ok;
        // A page asked for by a browser gets the form alone (403, no Basic challenge); anything else gets the Basic challenge.
        const page = (browser: boolean, next: string, failed: boolean) => {
          const code = browser ? 403 : 401; status = code; res.statusCode = code;
          if (!browser) res.setHeader('WWW-Authenticate', 'Basic realm="Tobbyo preview", charset="UTF-8"');
          res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
          res.end(previewPage(next, failed));
        };
        if (path === '/_preview/login' && req.method === 'POST') {
          let f: URLSearchParams; try { f = new URLSearchParams((await readBody(req)).toString('utf8')); } catch { status = 413; res.statusCode = 413; res.end(); return; }
          const next = safeNext(f.get('next'));
          if (!credsOk(f.get('user') ?? '', f.get('password') ?? '')) {
            if (limited()) { status = 429; res.statusCode = 429; res.setHeader('Retry-After', '600'); res.end('Too many attempts'); return; }
            page(true, next, true); return;
          }
          const exp = Math.floor(Date.now() / 1000) + PREVIEW_DAYS * 86400;
          res.setHeader('Set-Cookie', `${PREVIEW_COOKIE}=${exp}.${previewSig(exp)}; Path=/; Max-Age=${PREVIEW_DAYS * 86400}; HttpOnly; SameSite=Lax${isSecure(req) ? '; Secure' : ''}`);
          status = 303; res.statusCode = 303; res.setHeader('Location', next); res.end(); return;
        }
        const ok = authorized(req);
        if (ok !== true) {
          if (ok === false && limited()) { status = 429; res.statusCode = 429; res.setHeader('Retry-After', '600'); res.end('Too many attempts'); return; }
          page(/\btext\/html\b/.test(String(req.headers.accept ?? '')), safeNext(`${url.pathname}${url.search}`), false); return;
        }
      }
      if (path.startsWith('/api/')) {
        if (path.startsWith('/api/academy/') && academy) status = await academy.handle(req, res, path, ipKeyOf(req));
        else { status = 404; json(res, 404, { ok: false, error: 'not_found' }); }
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') { status = 405; res.statusCode = 405; res.setHeader('Allow', 'GET, HEAD'); res.end(); return; }
      const file = resolveStatic(path);
      if (file) {
        if (!path.endsWith('/') && file.endsWith(`${sep}index.html`) && !path.endsWith('index.html')) { status = 301; res.statusCode = 301; res.setHeader('Location', `${path}/${url.search}`); res.end(); return; }
        sendFile(req, res, file); status = res.statusCode; return;
      }
      // A language's own "not found" page (/el/404.html) for its paths, the English one for the rest.
      const lang = /^\/([a-z]{2})(\/|$)/.exec(path)?.[1];
      const notFound = lang && existsSync(join(root, lang, '404.html')) ? join(root, lang, '404.html') : join(root, '404.html');
      status = 404; sendFile(req, res, notFound, 404);
    } catch (e) {
      status = 500; if (!res.headersSent) { res.statusCode = 500; res.setHeader('Content-Type', 'text/plain'); } res.end('Internal error');
      process.stderr.write(JSON.stringify({ t: new Date().toISOString(), event: 'error', message: (e as Error).message }) + '\n');
    } finally { log(req, status, t0); }
  });
}

/** Exam banks for the API. A broken bank switches the exams off (and is logged) instead of stopping the site. */
export function examBanks(dir = join(new URL('..', import.meta.url).pathname, 'courses')): Map<string, ExamBank> {
  try { return loadExamBanks(dir); }
  catch (e) { process.stderr.write(JSON.stringify({ t: new Date().toISOString(), event: 'academy_exam_unavailable', message: (e as Error).message }) + '\n'); return new Map(); }
}

function chownTree(dir: string, uid: number, gid: number): void {
  if (!existsSync(dir)) return;
  chownSync(dir, uid, gid);
  for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) chownTree(p, uid, gid); else chownSync(p, uid, gid); }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const env = process.env;
  const here = new URL('..', import.meta.url).pathname;
  const root = env.DIST ?? join(here, env.BUILD_MODE === 'preview' ? 'dist-preview' : 'dist');
  const dataDir = env.DATA_DIR ?? join(here, 'data');
  const port = Number(env.PORT ?? 8080); const host = env.HOST ?? '127.0.0.1';
  const server = createApp({ root, dataDir, trustProxy: env.TRUST_PROXY === 'true', log: env.LOG !== 'false',
    access: env.SITE_ACCESS === 'private' ? 'private' : 'public', siteUser: env.SITE_USER || undefined, sitePassword: env.SITE_PASSWORD || undefined,
    academyBanks: examBanks(), dev: env.ACADEMY_DEV === '1' });
  server.listen(port, host, () => {
    // When started as root inside a container, hand the data to the unprivileged user and drop to it once the port is bound.
    if (env.RUN_AS_UID && process.getuid?.() === 0) {
      const uid = Number(env.RUN_AS_UID); const gid = Number(env.RUN_AS_GID ?? env.RUN_AS_UID);
      chownTree(join(dataDir, 'academy'), uid, gid); process.setgid!(gid); process.setuid!(uid);
    }
    process.stdout.write(`Tobbyo Academy on http://${host === '0.0.0.0' || host === '127.0.0.1' ? 'localhost' : host}:${port} (root ${root}, uid ${process.getuid?.() ?? '?'})\n`);
    process.send?.({ type: 'listening', port });
  });
  // Open connections (the development reload channel among them) are closed too, so the process ends at once.
  for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => { server.closeAllConnections(); server.close(() => process.exit(0)); });
}
