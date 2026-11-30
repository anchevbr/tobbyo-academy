/// <reference lib="webworker" />
/**
 * Runs learner code with Pyodide, off the main thread. The page terminates and recreates this worker when a
 * program runs too long, so an infinite loop never freezes the tab. Protocol: {id, payload} → {id, result}.
 */
import HARNESS from '../academy/harness.py';

type Py = { runPython(code: string): unknown; globals: { set(k: string, v: unknown): void }; loadPackage(p: string[]): Promise<unknown> };
declare function importScripts(...urls: string[]): void;
declare function loadPyodide(o: { indexURL: string }): Promise<Py>;

const ctx = self as unknown as DedicatedWorkerGlobalScope;
const base = new URL(ctx.location.href).searchParams.get('base') ?? '';
let ready: Promise<Py> | null = null;
const loaded = new Set<string>();

function boot(): Promise<Py> {
  ready ??= (async () => {
    importScripts(`${base}pyodide.js`);
    const py = await loadPyodide({ indexURL: base });
    py.runPython(HARNESS);
    return py;
  })();
  return ready;
}

ctx.onmessage = async (e: MessageEvent<{ id: number; payload?: Record<string, unknown>; warm?: boolean; packages?: string[] }>) => {
  const { id, payload, warm, packages } = e.data;
  try {
    const py = await boot();
    if (warm) {
      // Packages load here, during start-up, so their download never counts against a program's time limit.
      const pkgs = (packages ?? []).filter((p) => !loaded.has(p));
      if (pkgs.length) {
        await py.loadPackage(pkgs);
        // loadPackage reports a failed download on the console instead of throwing, so confirm each one imports.
        const missing = JSON.parse(py.runPython(`import importlib.util as _u, json as _j\n_j.dumps([n for n in ${JSON.stringify(pkgs)} if _u.find_spec(n) is None])`) as string) as string[];
        if (missing.length) throw new Error(`This lesson needs ${missing.join(', ')}, which could not be loaded. Check your connection and reload the page.`);
        pkgs.forEach((p) => loaded.add(p));
      }
      ctx.postMessage({ id, ready: true }); return;
    }
    py.globals.set('_tobbyo_payload', JSON.stringify(payload));
    const out = py.runPython('_tobbyo_entry(_tobbyo_payload)') as string;
    ctx.postMessage({ id, result: JSON.parse(out) });
  } catch (err) {
    ctx.postMessage({ id, fatal: String((err as Error)?.message ?? err) });
  }
};
