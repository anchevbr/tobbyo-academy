/** Main-thread side of the Python runtime: lazy start, one request at a time, time limit with worker restart. */
export type PyError = { type: string; message: string; line: number | null; text: string; hint: string };
export type RunResult = { output: string; error: PyError | null };
export type GradeResult = RunResult & { passed: boolean; checks: number; failure: string | null };
export type RuntimeState = 'idle' | 'loading' | 'ready' | 'unavailable';

const TIME_LIMIT_MS = 10_000;

export class Runtime {
  state: RuntimeState = 'idle';
  private worker: Worker | null = null;
  private seq = 0;
  private pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: number }>();
  private queue: Promise<unknown> = Promise.resolve();
  private listeners = new Set<(s: RuntimeState, detail?: string) => void>();
  private base: string; private workerUrl: string; private packages: string[];
  /** packages: Pyodide packages the lesson needs (e.g. numpy). They load while Python starts, outside the time limit. */
  constructor(base: string, workerUrl: string, packages: string[] = []) {
    this.base = base; this.workerUrl = workerUrl; this.packages = packages;
    if (!base || !workerUrl) this.state = 'unavailable';
  }

  onState(f: (s: RuntimeState, detail?: string) => void): void { this.listeners.add(f); f(this.state); }
  private set(s: RuntimeState, detail?: string): void { this.state = s; this.listeners.forEach((f) => f(s, detail)); }

  private spawn(): Worker {
    const w = new Worker(`${this.workerUrl}?base=${encodeURIComponent(this.base)}`);
    w.onmessage = (e: MessageEvent<{ id: number; result?: unknown; ready?: boolean; fatal?: string }>) => {
      const p = this.pending.get(e.data.id); if (!p) return;
      this.pending.delete(e.data.id); clearTimeout(p.timer);
      if (e.data.fatal) { p.reject(new Error(e.data.fatal)); return; }
      p.resolve(e.data.ready ? true : e.data.result);
    };
    w.onerror = () => { this.fail('The Python runtime could not start.'); };
    return w;
  }
  private fail(reason: string): void {
    this.set('unavailable', reason);
    for (const [, p] of this.pending) { clearTimeout(p.timer); p.reject(new Error(reason)); }
    this.pending.clear(); this.worker?.terminate(); this.worker = null;
  }
  private send(msg: object, limitMs: number): Promise<unknown> {
    if (!this.worker) this.worker = this.spawn();
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id); this.worker?.terminate(); this.worker = null; // a fresh interpreter for the next run
        this.set('loading', 'Restarting Python after a program that ran too long…');
        void this.warm();
        resolve({ timeout: true });
      }, limitMs);
      this.pending.set(id, { resolve, reject, timer });
      this.worker!.postMessage({ id, ...msg });
    });
  }
  /** Start the interpreter in the background (first call downloads it). */
  warm(): Promise<void> {
    if (this.state === 'unavailable') return Promise.resolve();
    if (this.state === 'ready') return Promise.resolve();
    const names = this.packages.map((p) => (p === 'numpy' ? 'NumPy' : p)).join(', ');
    this.set('loading', this.packages.length ? `Starting Python and loading ${names}. The first time, this downloads them; after that they are cached.` : undefined);
    return this.send({ warm: true, packages: this.packages }, 180_000).then((r) => {
      if ((r as { timeout?: boolean }).timeout) this.fail('Python took too long to start. Check your connection and reload the page.');
      else this.set('ready');
    }, (e: Error) => this.fail(e.message));
  }
  private exec<T>(payload: object): Promise<T> {
    const job = this.queue.then(async () => {
      if (this.state === 'unavailable') throw new Error('unavailable');
      await this.warm();
      if (this.state !== 'ready') throw new Error('unavailable');
      const r = await this.send({ payload }, TIME_LIMIT_MS);
      if ((r as { timeout?: boolean }).timeout) {
        return { output: '', passed: false, checks: 0, failure: null,
          error: { type: 'TimeLimit', message: 'stopped', line: null, text: `Your program ran for more than ${TIME_LIMIT_MS / 1000} seconds and was stopped.`, hint: 'Look for a loop whose condition never becomes False, or a function that never stops calling itself.' } } as T;
      }
      return r as T;
    });
    this.queue = job.catch(() => undefined);
    return job;
  }
  run(code: string, stdin: string[], files: Record<string, string> = {}): Promise<RunResult> { return this.exec<RunResult>({ mode: 'run', code, stdin, files }); }
  grade(code: string, tests: string, stdin: string[], files: Record<string, string> = {}): Promise<GradeResult> { return this.exec<GradeResult>({ mode: 'grade', code, tests, stdin, files }); }
}
