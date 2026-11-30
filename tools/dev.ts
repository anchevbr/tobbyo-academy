/**
 * Tobbyo Academy on this computer, for development: builds a preview (draft lessons included and marked), serves it on
 * http://localhost:8080 (or the next free port), and after every saved change rebuilds and reloads the open pages.
 * Changes to the server or the shared code also restart the server. Nothing is deployed.
 *
 *   npm run dev                      (or scripts/start.cmd on Windows, scripts/start.command on a Mac)
 *   PORT=8090 npm run dev            another port
 *   OPEN=0 npm run dev               without opening the browser
 *   BUILD_MODE=production npm run dev   only what would be published
 *
 * Its files stay inside the project and are ignored by git: the build in .dev/dist, exam attempts and certificates
 * in .dev/data.
 */
import { fork, spawn, type ChildProcess } from 'node:child_process';
import { watch, mkdirSync, readFileSync, writeFileSync, rmSync, type FSWatcher } from 'node:fs';
import { createServer } from 'node:net';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, '.dev', 'dist'); const DATA = join(ROOT, '.dev', 'data');
const MODE = process.env.BUILD_MODE === 'production' ? 'production' : 'preview';
mkdirSync(DATA, { recursive: true });
const say = (s: string) => process.stdout.write(`[academy] ${s}\n`);

/** The first free port from `from` on (so a second copy, or another program on 8080, is no problem). */
async function freePort(from: number): Promise<number> {
  for (let p = from; p < from + 20; p++) {
    const ok = await new Promise<boolean>((r) => { const s = createServer(); s.once('error', () => r(false)); s.listen(p, '127.0.0.1', () => s.close(() => r(true))); });
    if (ok) return p;
  }
  throw new Error(`no free port between ${from} and ${from + 19}`);
}

/** One build in its own process (so every build sees the code as it is now). Resolves with the error text, or ''. */
function build(): Promise<string> {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [join(ROOT, 'tools', 'build.ts')], { cwd: ROOT, env: { ...process.env, DEV: '1', BUILD_MODE: MODE, BUILD_OUT: DIST, SITE_URL: `http://localhost:${port}` }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = ''; p.stdout.on('data', (d: Buffer) => { out += d; }); p.stderr.on('data', (d: Buffer) => { out += d; });
    p.on('close', (code) => { if (code === 0) { process.stdout.write(out); resolve(''); } else resolve(out.trim() || `build ended with code ${code}`); });
  });
}

let server: ChildProcess | null = null; let port = 0;
function startServer(): Promise<void> {
  return new Promise((resolve) => {
    const child = fork(join(ROOT, 'server', 'server.ts'), [], {
      cwd: ROOT, stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
      env: { ...process.env, DIST, DATA_DIR: DATA, PORT: String(port), HOST: '127.0.0.1', ACADEMY_DEV: '1', LOG: process.env.LOG ?? 'false', SITE_ACCESS: 'public' },
    });
    server = child;
    child.on('message', (m: { type?: string }) => { if (m?.type === 'listening') resolve(); });
    child.on('exit', (code) => { if (server === child) { server = null; if (code) say(`the server stopped (code ${code}): fix the error and save again.`); resolve(); } });
  });
}
function stopServer(): Promise<void> {
  const child = server; if (!child) return Promise.resolve(); server = null;
  return new Promise((resolve) => { child.once('exit', () => resolve()); child.kill('SIGTERM'); setTimeout(() => { child.kill('SIGKILL'); }, 3000).unref(); });
}

/** Opens the browser (once, at the start). */
function openBrowser(url: string): void {
  if (process.env.OPEN === '0' || process.env.CI) return;
  const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  try { spawn(cmd, args as string[], { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); } catch { /* no browser to open: the address is printed */ }
}

/* ------------------------------------------------------------------ watch, rebuild, reload */
// Changes to lessons, pages, styles and the browser code need a rebuild; the server and what it reads need a restart too.
const WATCH = ['courses', 'src', 'server', 'config', 'public', join('tools', 'build.ts')];
const RESTART = [`server${sep}`, `src${sep}academy${sep}exam.ts`, `config${sep}`];
let timer: NodeJS.Timeout | null = null; let busy = false; let again = false; let restart = false; const changed = new Set<string>();
function changedFile(rel: string): void {
  if (/(^|[\\/])\.|~$|\.swp$|\.tmp$/.test(rel)) return; // editors' temporary files
  changed.add(rel);
  if (RESTART.some((r) => rel.startsWith(r) || rel.startsWith(r.replaceAll(sep, '/'))) || /exam\.yaml$/.test(rel)) restart = true;
  if (timer) clearTimeout(timer); timer = setTimeout(() => void cycle(), 150);
}
async function cycle(): Promise<void> {
  if (busy) { again = true; return; }
  busy = true; const files = [...changed]; changed.clear(); const needRestart = restart; restart = false;
  say(`changed: ${files.slice(0, 3).join(', ')}${files.length > 3 ? ` (+${files.length - 3})` : ''}`);
  const err = await build();
  if (err) { say(`the build failed:\n${err}`); server?.send({ type: 'failed', message: err }); }
  else if (needRestart || !server) { await stopServer(); await startServer(); say('the server restarted'); }
  else server.send({ type: 'built' });
  busy = false; if (again) { again = false; await cycle(); }
}

/** One copy per project: a second start (a double click twice) just opens the copy that is already running. */
const RUNNING = join(ROOT, '.dev', 'running.json');
function already(): number | null {
  try {
    const r = JSON.parse(readFileSync(RUNNING, 'utf8')) as { pid: number; port: number };
    process.kill(r.pid, 0); return r.port;
  } catch { return null; }
}

async function main(): Promise<void> {
  const other = already();
  if (other) { const url = `http://localhost:${other}/`; say(`the Academy is already running: ${url}`); openBrowser(url); return; }
  port = await freePort(Number(process.env.PORT ?? 8080));
  writeFileSync(RUNNING, JSON.stringify({ pid: process.pid, port }));
  const err = await build();
  if (err) say(`the first build failed. Fix the error and save; it tries again by itself:\n${err}`);
  else await startServer();
  const watchers: FSWatcher[] = [];
  for (const w of WATCH) {
    const full = join(ROOT, w);
    try { watchers.push(watch(full, { recursive: !w.endsWith('.ts') }, (_e, name) => changedFile(name ? relative(ROOT, join(full, w.endsWith('.ts') ? '' : String(name))) || w : w))); }
    catch (e) { say(`not watching ${w}: ${(e as Error).message}`); }
  }
  const url = `http://localhost:${port}/`;
  say(`ready: ${url}  (${MODE} build · Ctrl+C to stop)`);
  if (!err) openBrowser(url);
  const end = async () => { for (const w of watchers) w.close(); await stopServer(); try { rmSync(RUNNING); } catch { /* already gone */ } process.exit(0); };
  process.on('SIGINT', () => void end()); process.on('SIGTERM', () => void end());
}
void main();
