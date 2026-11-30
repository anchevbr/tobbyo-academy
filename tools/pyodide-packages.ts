/**
 * Self-hosts the Pyodide packages that Academy lessons need (for example numpy), next to the interpreter in
 * dist/pyodide/<version>/. The npm `pyodide` package contains only the core; packages are published with each
 * release on the Pyodide CDN. At build time each wheel is downloaded once, checked against the sha256 in
 * pyodide-lock.json, and cached, so learners' browsers only ever talk to our own origin.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type LockPackage = { name: string; version: string; file_name: string; sha256: string; depends: string[] };
export type Lock = { packages: Record<string, LockPackage> };
export type VendorResult = { files: { name: string; version: string; file: string; bytes: Buffer; cached: boolean }[]; problems: string[] };

/** The packages to fetch: the requested ones and, recursively, everything they depend on. */
export function resolvePackages(lock: Lock, names: string[]): LockPackage[] {
  const out = new Map<string, LockPackage>(); const problems: string[] = [];
  const visit = (n: string) => {
    const key = n.toLowerCase();
    if (out.has(key)) return;
    const p = lock.packages[key] ?? Object.values(lock.packages).find((x) => x.name.toLowerCase() === key);
    if (!p) { problems.push(n); return; }
    out.set(key, p); p.depends.forEach(visit);
  };
  names.forEach(visit);
  if (problems.length) throw new Error(`not in pyodide-lock.json: ${problems.join(', ')}`);
  return [...out.values()];
}

const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex');

export async function vendorPackages(o: {
  lock: Lock; names: string[]; version: string; cacheDir: string;
  baseUrl?: string; fetchImpl?: (url: string) => Promise<{ ok: boolean; status: number; arrayBuffer(): Promise<ArrayBuffer> }>;
}): Promise<VendorResult> {
  const base = o.baseUrl ?? `https://cdn.jsdelivr.net/pyodide/v${o.version}/full/`;
  const get = o.fetchImpl ?? ((u: string) => fetch(u));
  const result: VendorResult = { files: [], problems: [] };
  let wanted: LockPackage[];
  try { wanted = resolvePackages(o.lock, o.names); } catch (e) { result.problems.push((e as Error).message); return result; }
  const dir = join(o.cacheDir, o.version); mkdirSync(dir, { recursive: true });
  for (const p of wanted) {
    const cachePath = join(dir, p.file_name);
    if (existsSync(cachePath)) {
      const bytes = readFileSync(cachePath);
      if (sha256(bytes) === p.sha256) { result.files.push({ name: p.name, version: p.version, file: p.file_name, bytes, cached: true }); continue; }
    }
    try {
      const res = await get(base + p.file_name);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const bytes = Buffer.from(await res.arrayBuffer());
      const got = sha256(bytes);
      if (got !== p.sha256) throw new Error(`sha256 mismatch (expected ${p.sha256}, got ${got})`);
      writeFileSync(cachePath, bytes);
      result.files.push({ name: p.name, version: p.version, file: p.file_name, bytes, cached: false });
    } catch (e) {
      result.problems.push(`${p.name} (${p.file_name}): ${(e as Error).message}`);
    }
  }
  return result;
}
