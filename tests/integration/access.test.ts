/** Private preview: while tobbyo.com is private, the Academy needs the same login; without a configured password it stays closed. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { createApp, type Options } from '../../server/server.ts';

async function serve(extra: Partial<Options>): Promise<{ base: string; close: () => Promise<void> }> {
  const app = createApp({ root: new URL('../../dist/', import.meta.url).pathname, dataDir: mkdtempSync(join(tmpdir(), 'tb-acc-')), log: false, ...extra });
  await new Promise<void>((r) => app.listen(0, '127.0.0.1', r));
  return { base: `http://127.0.0.1:${(app.address() as AddressInfo).port}`, close: () => new Promise<void>((r) => app.close(() => r())) };
}
const basic = (u: string, p: string) => ({ authorization: `Basic ${Buffer.from(`${u}:${p}`).toString('base64')}` });

test('private without a password: closed page for everything except the health check', async () => {
  const s = await serve({ access: 'private', siteUser: 'team' });
  const r = await fetch(s.base + '/'); assert.equal(r.status, 503); assert.match(await r.text(), /Opening soon/);
  assert.equal((await fetch(s.base + '/api/academy/exam/start', { method: 'POST' })).status, 503);
  assert.equal((await fetch(s.base + '/healthz')).status, 200);
  await s.close();
});
test('private with a password: login required, correct login opens the site, wrong login is rejected', async () => {
  const s = await serve({ access: 'private', siteUser: 'team', sitePassword: 'correct horse battery' });
  const r = await fetch(s.base + '/'); assert.equal(r.status, 401); assert.match(r.headers.get('www-authenticate')!, /Basic/);
  assert.equal(r.headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.equal((await fetch(s.base + '/', { headers: basic('team', 'wrong') })).status, 401);
  assert.equal((await fetch(s.base + '/', { headers: basic('other', 'correct horse battery') })).status, 401);
  const ok = await fetch(s.base + '/', { headers: basic('team', 'correct horse battery') }); assert.equal(ok.status, 200);
  assert.equal((await fetch(s.base + '/api/academy/exam/start', { method: 'POST' })).status, 401, 'API is protected too');
  assert.equal((await fetch(s.base + '/site.webmanifest')).status, 200, 'manifest is reachable without credentials');
  assert.equal((await fetch(s.base + '/favicon.svg')).status, 200);
  assert.equal((await fetch(s.base + '/sitemap.xml')).status, 401, 'content files stay protected');
  await s.close();
});
test('private: repeated wrong logins are rate limited', async () => {
  const s = await serve({ access: 'private', siteUser: 'team', sitePassword: 'secret-pass-123' });
  let limited = false;
  for (let i = 0; i < 35; i++) { const r = await fetch(s.base + '/', { headers: basic('team', `guess${i}`) }); if (r.status === 429) { limited = true; break; } }
  assert.ok(limited);
  await s.close();
});
test('private: the sign-in form (for browsers without the Basic box) gives a signed cookie; forged or stale cookies and outside redirects do not work', async () => {
  const s = await serve({ access: 'private', siteUser: 'team', sitePassword: 'correct horse battery' });
  const r = await fetch(s.base + '/python-ai/?x=1'); assert.equal(r.status, 401);
  const html = await r.text(); assert.match(html, /<form method="post" action="\/_preview\/login">/); assert.match(html, /name="next" value="\/python-ai\/\?x=1"/);
  assert.match(r.headers.get('content-security-policy')!, /form-action 'self'/);
  // A browser asking for a page gets the form without the Basic challenge (some in-app browsers will not show a page with one).
  const nav = await fetch(s.base + '/python-ai/', { headers: { accept: 'text/html,application/xhtml+xml,*/*;q=0.8' } });
  assert.equal(nav.status, 403); assert.equal(nav.headers.get('www-authenticate'), null); assert.match(await nav.text(), /action="\/_preview\/login"/);
  assert.equal((await fetch(s.base + '/', { headers: { accept: 'text/html', ...basic('team', 'correct horse battery') } })).status, 200, 'Basic still works from a browser');
  const post = (body: Record<string, string>) => fetch(s.base + '/_preview/login', { method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body).toString() });
  const bad = await post({ user: 'team', password: 'wrong', next: '/python-ai/' }); assert.equal(bad.status, 403); assert.equal(bad.headers.get('set-cookie'), null); assert.match(await bad.text(), /role="alert"/);
  const good = await post({ user: 'team', password: 'correct horse battery', next: '/python-ai/?x=1' });
  assert.equal(good.status, 303); assert.equal(good.headers.get('location'), '/python-ai/?x=1');
  const cookie = good.headers.get('set-cookie')!; assert.match(cookie, /^tb_preview=\d+\.[\w-]+; Path=\/; Max-Age=604800; HttpOnly; SameSite=Lax/);
  const jar = cookie.split(';')[0]!;
  assert.equal((await fetch(s.base + '/', { headers: { cookie: jar } })).status, 200, 'the cookie opens the site');
  assert.equal((await fetch(s.base + '/', { headers: { cookie: jar.replace(/.$/, (c) => (c === 'A' ? 'B' : 'A')) } })).status, 401, 'a changed signature does not');
  const exp = Math.floor(Date.now() / 1000) + 3600; assert.equal((await fetch(s.base + '/', { headers: { cookie: `tb_preview=${exp}.${jar.split('.')[1]}` } })).status, 401, 'nor another expiry with the same signature');
  assert.equal((await fetch(s.base + '/', { headers: { cookie: `tb_preview=1000.${jar.split('.')[1]}` } })).status, 401, 'nor an expired one');
  for (const next of ['//evil.example/', 'https://evil.example/', '/\\evil.example']) assert.equal((await post({ user: 'team', password: 'correct horse battery', next })).headers.get('location'), '/', `no redirect away (${next})`);
  await s.close();
  // A new password ends the sessions signed with the old one.
  const s2 = await serve({ access: 'private', siteUser: 'team', sitePassword: 'a different password' });
  assert.equal((await fetch(s2.base + '/', { headers: { cookie: jar } })).status, 401);
  await s2.close();
});
test('private: repeated wrong sign-ins through the form are rate limited', async () => {
  const s = await serve({ access: 'private', siteUser: 'team', sitePassword: 'secret-pass-123' });
  let limited = false;
  for (let i = 0; i < 35; i++) { const r = await fetch(s.base + '/_preview/login', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `user=team&password=guess${i}` }); if (r.status === 429) { limited = true; break; } }
  assert.ok(limited);
  await s.close();
});
test('public: no login', async () => {
  const s = await serve({ access: 'public' });
  assert.equal((await fetch(s.base + '/')).status, 200);
  await s.close();
});
