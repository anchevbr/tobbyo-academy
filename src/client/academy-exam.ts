/**
 * Tobbyo Academy: the final exam page and the certificate verification page.
 * The server draws the questions, keeps time and marks the answers; this script only shows them and sends the choices.
 * Saved in this browser: the attempt in progress (tb-academy-exam:<course>) and, after a pass, the one-time code
 * that turns it into a certificate (tb-academy-claim:<course>).
 */
const API = '/api/academy';
const CERT_ID = /^TA-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;

type Question = { n: number; part: number; html: string; options: string[] };
type Attempt = { attempt: string; expiresAt: string; minutes: number; passPercent: number; total: number; parts: { number: number; title: string }[]; questions: Question[] };
type Result = { correct: number; total: number; percent: number; passed: boolean; passPercent: number; parts: { number: number; title: string; correct: number; total: number }[] };
type Saved = { attempt: string; answers: (number | null)[]; expiresAt: string; result?: Result };
type Claim = { claim: string; expiresAt: string; certificate?: string };

const store = {
  get<T>(k: string): T | null { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; } },
  set(k: string, v: unknown): void { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: the exam still works, it just cannot resume */ } },
  del(k: string): void { try { localStorage.removeItem(k); } catch { /* */ } },
};
async function post(path: string, body: unknown): Promise<{ status: number; data: Record<string, unknown> }> {
  try {
    const r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' });
    return { status: r.status, data: (await r.json().catch(() => ({}))) as Record<string, unknown> };
  } catch { return { status: 0, data: {} }; }
}
const el = <T extends HTMLElement = HTMLElement>(root: ParentNode, sel: string) => root.querySelector<T>(sel)!;
const text = (tag: string, cls: string, value: string) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = value; return e; };
const hoursFrom = (seconds: number) => (seconds >= 5400 ? `about ${Math.round(seconds / 3600)} hours` : `about ${Math.max(1, Math.round(seconds / 60))} minutes`);

/* ---------- the exam ---------- */
function exam(root: HTMLElement): void {
  const course = root.dataset.course!;
  const certBase = root.dataset.certificate ?? '';
  const KEY = `tb-academy-exam:${course}`; const CLAIM = `tb-academy-claim:${course}`;
  const intro = el(root, '[data-exam-intro]'); const run = el(root, '[data-exam-run]'); const resultSection = el(root, '[data-exam-result]');
  const resultTitle = el(root, '[data-exam-result-title]'); const resultBox = el(root, '[data-exam-result-body]');
  const status = el(root, '[data-exam-status]'); const startBtn = el<HTMLButtonElement>(root, '[data-exam-start]');
  const form = el<HTMLFormElement>(root, '[data-exam-form]'); const list = el(root, '[data-exam-questions]');
  const clock = el(root, '[data-exam-clock]'); const answered = el(root, '[data-exam-answered]'); const announce = el(root, '[data-exam-announce]');
  const warning = el(root, '[data-exam-warning]'); const submitBtn = el<HTMLButtonElement>(root, '[data-exam-submit]');
  let current: Saved | null = null; let timer = 0; let sending = false; let confirmBlank = false;

  const show = (which: 'intro' | 'run' | 'result') => { intro.hidden = which !== 'intro'; run.hidden = which !== 'run'; resultSection.hidden = which !== 'result'; };

  function render(a: Attempt, answers: (number | null)[]): void {
    current = { attempt: a.attempt, answers, expiresAt: a.expiresAt };
    store.set(KEY, current);
    list.textContent = '';
    for (const part of a.parts) {
      const qs = a.questions.filter((q) => q.part === part.number);
      if (!qs.length) continue;
      list.append(text('h3', 'exam-part', `Part ${part.number}: ${part.title}`));
      for (const q of qs) {
        const fs = document.createElement('fieldset'); fs.className = 'exam-q'; fs.id = `q${q.n}`; fs.setAttribute('aria-describedby', `q${q.n}-text`);
        fs.append(text('legend', 'exam-qno', `Question ${q.n} of ${a.total}`));
        const body = document.createElement('div'); body.className = 'exam-qtext'; body.id = `q${q.n}-text`; body.innerHTML = q.html; // our own question HTML, from our server
        const opts = document.createElement('div'); opts.className = 'exam-options';
        q.options.forEach((o, j) => {
          const label = document.createElement('label'); label.className = 'exam-option';
          const input = document.createElement('input'); input.type = 'radio'; input.name = `q${q.n}`; input.value = String(j); input.checked = answers[q.n - 1] === j;
          const span = document.createElement('span'); span.innerHTML = o;
          label.append(input, span); opts.append(label);
        });
        fs.append(body, opts); list.append(fs);
      }
    }
    count(); show('run'); tick(); clearInterval(timer); timer = window.setInterval(tick, 1000);
    el<HTMLElement>(run, 'h2').focus?.();
    run.scrollIntoView({ block: 'start' });
  }
  function count(): void {
    if (!current) return;
    const n = current.answers.filter((x) => x !== null).length;
    answered.textContent = `${n} of ${current.answers.length} answered`;
  }
  form.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (!current || t.type !== 'radio') return;
    current.answers[Number(t.name.slice(1)) - 1] = Number(t.value);
    store.set(KEY, current); count(); confirmBlank = false; warning.textContent = ''; submitBtn.textContent = 'Submit my answers';
  });
  const said = new Set<number>();
  function tick(): void {
    if (!current) return;
    const left = Math.max(0, Math.round((Date.parse(current.expiresAt) - Date.now()) / 1000));
    clock.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
    run.classList.toggle('is-ending', left <= 300);
    for (const m of [10, 5, 1]) if (left <= m * 60 && left > m * 60 - 5 && !said.has(m)) { said.add(m); announce.textContent = `${m} minute${m === 1 ? '' : 's'} left.`; }
    if (left === 0) { clearInterval(timer); announce.textContent = 'Time is up. Your answers are being submitted.'; void submit(true); }
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); void submit(false); });
  async function submit(timeUp: boolean): Promise<void> {
    if (!current || sending) return;
    const blank = current.answers.filter((x) => x === null).length;
    if (!timeUp && blank && !confirmBlank) {
      confirmBlank = true;
      warning.textContent = `${blank} question${blank === 1 ? ' is' : 's are'} unanswered and will count as wrong. Select "Submit anyway" to finish, or answer ${blank === 1 ? 'it' : 'them'} first.`;
      submitBtn.textContent = 'Submit anyway';
      return;
    }
    sending = true; submitBtn.disabled = true; warning.textContent = 'Sending your answers…';
    const r = await post('/exam/submit', { attempt: current.attempt, answers: current.answers });
    sending = false; submitBtn.disabled = false;
    if (r.status === 200 || r.status === 409) {
      const result = r.data.result as Result;
      clearInterval(timer);
      store.set(KEY, { ...current, result });
      if (typeof r.data.claim === 'string') store.set(CLAIM, { claim: r.data.claim, expiresAt: String(r.data.claimExpiresAt) } satisfies Claim);
      showResult(result);
    } else if (r.status === 410) {
      clearInterval(timer); store.del(KEY);
      show('intro'); status.textContent = 'The time limit for this attempt has passed, so its answers could not be marked. You can start a new attempt.';
    } else {
      warning.textContent = r.status === 0 ? 'Your answers could not be sent: check your connection and select Submit again. They are saved in this browser.' : 'Something went wrong while marking. Your answers are saved in this browser; please try again.';
    }
  }

  function showResult(r: Result): void {
    resultBox.textContent = '';
    resultTitle.textContent = r.passed ? 'You passed the final exam' : 'Not passed this time';
    resultBox.append(text('p', 'exam-score', `${r.correct} of ${r.total} correct (${r.percent}%). The pass mark is ${r.passPercent}%.`));
    const table = document.createElement('table'); table.className = 'exam-parts';
    table.innerHTML = '<caption class="sr-only">Score by part</caption><thead><tr><th scope="col">Part</th><th scope="col">Correct</th></tr></thead>';
    const tb = document.createElement('tbody');
    for (const p of r.parts) { const tr = document.createElement('tr'); tr.append(text('th', '', `Part ${p.number}: ${p.title}`), text('td', '', `${p.correct} of ${p.total}`)); tr.firstElementChild!.setAttribute('scope', 'row'); tb.append(tr); }
    table.append(tb); resultBox.append(table);
    if (r.passed) certificateStep(); else {
      resultBox.append(text('p', '', 'Revise the parts with the lowest scores, then try again. You can start the exam up to three times in 24 hours.'));
      resultBox.append(againButton());
    }
    show('result'); resultSection.focus(); resultSection.scrollIntoView({ block: 'start' });
  }
  function againButton(): HTMLElement {
    const b = text('button', 'btn btn--secondary', 'Start a new attempt') as HTMLButtonElement; b.type = 'button';
    b.addEventListener('click', () => { store.del(KEY); current = null; show('intro'); void start(); });
    const wrap = document.createElement('div'); wrap.className = 'actions'; wrap.append(b); return wrap;
  }
  function certificateLink(id: string): HTMLElement {
    const p = document.createElement('p'); p.className = 'exam-cert-link';
    const a = document.createElement('a'); a.className = 'btn btn--primary'; a.href = `${certBase}?id=${encodeURIComponent(id)}`; a.textContent = 'View and print your certificate';
    p.append(a); return p;
  }
  function certificateStep(): void {
    const claim = store.get<Claim>(CLAIM);
    if (claim?.certificate) { resultBox.append(text('p', '', `Your certificate ID is ${claim.certificate}.`), certificateLink(claim.certificate)); return; }
    if (!claim || Date.now() > Date.parse(claim.expiresAt)) { resultBox.append(text('p', '', 'The certificate for this pass can no longer be issued from this browser. You can take the exam again to earn one.')); resultBox.append(againButton()); return; }
    const f = document.createElement('form'); f.className = 'exam-cert-form'; f.noValidate = true;
    f.innerHTML = '<h3 class="h3">Your certificate</h3><div class="field"><label for="cert-name">Your name, as it should appear on the certificate</label><input id="cert-name" name="name" required minlength="2" maxlength="80" autocomplete="name"><p class="field-hint" id="cert-name-hint">Check the spelling: a certificate cannot be edited after it is issued.</p><p class="field-error" id="cert-name-error" role="alert"></p></div><button type="submit" class="btn btn--primary">Issue my certificate</button>';
    const input = el<HTMLInputElement>(f, 'input'); input.setAttribute('aria-describedby', 'cert-name-hint cert-name-error');
    const err = el(f, '.field-error');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = input.value.replace(/\s+/g, ' ').trim();
      if (name.length < 2) { err.textContent = 'Enter your name (at least 2 letters).'; input.focus(); return; }
      const btn = el<HTMLButtonElement>(f, 'button'); btn.disabled = true; err.textContent = '';
      const r = await post('/certificate', { claim: claim.claim, name });
      btn.disabled = false;
      const id = typeof r.data.id === 'string' ? r.data.id : '';
      if ((r.status === 201 || r.status === 409) && id) {
        store.set(CLAIM, { ...claim, certificate: id });
        f.replaceWith(text('p', '', `Your certificate has been issued. Its ID is ${id}.`), certificateLink(id));
      } else if (r.status === 422) { err.textContent = 'Use 2 to 80 letters. Spaces, hyphens, apostrophes and full stops are allowed.'; input.focus(); }
      else if (r.status === 410) err.textContent = 'This pass is too old to turn into a certificate. You can take the exam again to earn one.';
      else if (r.status === 429) err.textContent = 'Too many requests. Please wait a few minutes and try again.';
      else err.textContent = r.status === 0 ? 'Could not reach the server: check your connection and try again.' : 'The certificate could not be issued. Please try again later.';
    });
    resultBox.append(f);
  }

  async function start(): Promise<void> {
    startBtn.disabled = true; status.textContent = 'Preparing your questions…';
    const r = await post('/exam/start', { course });
    startBtn.disabled = false;
    if (r.status === 201) { status.textContent = ''; said.clear(); render(r.data as unknown as Attempt, new Array((r.data.total as number) ?? 0).fill(null)); return; }
    if (r.status === 429) status.textContent = `You have started the exam three times in the last 24 hours. You can start again in ${hoursFrom(Number(r.data.retryAfter) || 3600)}.`;
    else status.textContent = r.status === 0 ? 'Could not reach the server: check your connection and try again.' : 'The exam could not be started. Please try again later.';
  }
  startBtn.addEventListener('click', () => { void start(); });

  // Coming back: show the result, or continue the attempt in progress.
  const saved = store.get<Saved>(KEY);
  if (saved?.result) showResult(saved.result);
  else if (saved?.attempt) {
    status.textContent = 'Reopening your attempt…';
    void post('/exam/resume', { attempt: saved.attempt }).then((r) => {
      status.textContent = '';
      if (r.status === 200) render(r.data as unknown as Attempt, saved.answers);
      else if (r.status === 409 && r.data.result) { store.set(KEY, { ...saved, result: r.data.result }); showResult(r.data.result as Result); }
      else { store.del(KEY); status.textContent = r.status === 410 ? 'Your previous attempt ran out of time before it was submitted. You can start a new attempt.' : ''; }
    });
  }
}

/* ---------- certificate verification ---------- */
function certificate(root: HTMLElement): void {
  const status = el(root, '[data-cert-status]'); const card = el(root, '[data-cert]');
  const input = el<HTMLInputElement>(root, '#cert-id');
  el(root, '[data-cert-print]').addEventListener('click', () => window.print());
  const raw = new URLSearchParams(location.search).get('id');
  if (!raw) return;
  const id = raw.trim().toUpperCase(); input.value = id;
  if (!CERT_ID.test(id)) { status.textContent = 'That is not a valid certificate ID. IDs look like TA-7K3M-Q9XD-2PWA.'; return; }
  status.textContent = 'Checking…';
  void fetch(`${API}/certificate/${encodeURIComponent(id)}`, { headers: { accept: 'application/json' }, credentials: 'same-origin' }).then(async (r) => {
    if (r.status === 404) { status.textContent = `No certificate with the ID ${id} was found. Check the ID and try again.`; return; }
    if (!r.ok) { status.textContent = 'The certificate could not be checked right now. Please try again later.'; return; }
    const c = (await r.json()) as { id: string; name: string; courseTitle: string; issuedAt: string; percent: number; total: number; passPercent: number; minutes: number };
    const date = new Date(c.issuedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    el(card, '[data-cert-name]').textContent = c.name;
    el(card, '[data-cert-course]').textContent = c.courseTitle;
    el(card, '[data-cert-date]').textContent = date;
    el(card, '[data-cert-score]').textContent = `${c.percent}%`;
    el(card, '[data-cert-id]').textContent = c.id;
    el(card, '[data-cert-note]').textContent = `Awarded for passing an unsupervised online exam of ${c.total} questions in ${c.minutes} minutes (pass mark ${c.passPercent}%). This is a certificate of completion from Tobbyo Academy, not an accredited academic qualification.`;
    el(card, '[data-cert-url]').textContent = `${location.host}${location.pathname}?id=${c.id}`;
    status.textContent = `Valid certificate, issued by Tobbyo Academy on ${date}.`;
    status.classList.add('is-valid');
    card.hidden = false;
    document.title = `Certificate ${c.id} · Tobbyo Academy`;
  }).catch(() => { status.textContent = 'Could not reach the server: check your connection and try again.'; });
}

const examRoot = document.querySelector<HTMLElement>('[data-exam]');
if (examRoot) exam(examRoot);
const certRoot = document.querySelector<HTMLElement>('[data-certificate-page]');
if (certRoot) certificate(certRoot);
