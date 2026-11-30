import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { resolvePackages, vendorPackages, type Lock } from '../../tools/pyodide-packages.ts';

const body = (s: string) => Buffer.from(s);
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex');
const files: Record<string, Buffer> = { 'numpy-2.4.6.whl': body('numpy wheel'), 'dep-1.0.whl': body('dep wheel') };
const lock: Lock = { packages: {
  numpy: { name: 'numpy', version: '2.4.6', file_name: 'numpy-2.4.6.whl', sha256: sha(files['numpy-2.4.6.whl']!), depends: ['dep'] },
  dep: { name: 'dep', version: '1.0', file_name: 'dep-1.0.whl', sha256: sha(files['dep-1.0.whl']!), depends: [] },
} };
function fakeFetch(served: Record<string, Buffer>, calls: string[]) {
  return async (url: string) => {
    calls.push(url); const name = url.split('/').pop()!; const b = served[name];
    return { ok: !!b, status: b ? 200 : 404, arrayBuffer: async () => (b ?? Buffer.alloc(0)).buffer.slice((b ?? Buffer.alloc(0)).byteOffset, (b ?? Buffer.alloc(0)).byteOffset + (b ?? Buffer.alloc(0)).length) as ArrayBuffer };
  };
}

test('resolves requested packages and their dependencies', () => {
  assert.deepEqual(resolvePackages(lock, ['numpy']).map((p) => p.name).sort(), ['dep', 'numpy']);
  assert.throws(() => resolvePackages(lock, ['pandas']), /not in pyodide-lock.json: pandas/);
});

test('downloads from the release URL, verifies sha256, caches, then reuses the cache', async () => {
  const cacheDir = mkdtempSync(join(tmpdir(), 'pp-')); const calls: string[] = [];
  const r1 = await vendorPackages({ lock, names: ['numpy'], version: '314.0.8', cacheDir, fetchImpl: fakeFetch(files, calls) });
  assert.deepEqual(r1.problems, []);
  assert.deepEqual(r1.files.map((f) => [f.file, f.cached]).sort(), [['dep-1.0.whl', false], ['numpy-2.4.6.whl', false]]);
  assert.ok(calls.every((u) => u.startsWith('https://cdn.jsdelivr.net/pyodide/v314.0.8/full/')));
  assert.ok(existsSync(join(cacheDir, '314.0.8', 'numpy-2.4.6.whl')));
  const calls2: string[] = [];
  const r2 = await vendorPackages({ lock, names: ['numpy'], version: '314.0.8', cacheDir, fetchImpl: fakeFetch({}, calls2) });
  assert.equal(calls2.length, 0, 'served from the cache'); assert.ok(r2.files.every((f) => f.cached));
});

test('rejects a wheel whose sha256 does not match, and replaces a corrupted cache entry', async () => {
  const cacheDir = mkdtempSync(join(tmpdir(), 'pp-'));
  const bad = await vendorPackages({ lock, names: ['dep'], version: '1', cacheDir, fetchImpl: fakeFetch({ 'dep-1.0.whl': body('tampered') }, []) });
  assert.equal(bad.files.length, 0); assert.match(bad.problems[0]!, /sha256 mismatch/);
  writeFileSync(join(cacheDir, '1', 'dep-1.0.whl'), 'corrupted');
  const good = await vendorPackages({ lock, names: ['dep'], version: '1', cacheDir, fetchImpl: fakeFetch(files, []) });
  assert.deepEqual(good.problems, []); assert.equal(good.files[0]!.cached, false);
});

test('a failed download is reported, not thrown', async () => {
  const r = await vendorPackages({ lock, names: ['numpy'], version: '1', cacheDir: mkdtempSync(join(tmpdir(), 'pp-')), fetchImpl: fakeFetch({}, []) });
  assert.equal(r.files.length, 0); assert.equal(r.problems.length, 2); assert.match(r.problems[0]!, /HTTP 404/);
});
