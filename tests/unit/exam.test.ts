/** The final exam engine: drawing attempts, hiding answers, grading and certificate names. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadExamBank, drawExam, publicQuestions, gradeExam, cleanName, type Drawn } from '../../src/academy/exam.ts';

const bank = loadExamBank(new URL('../../courses/python-ai/', import.meta.url).pathname)!;
/** A small deterministic random source, so draws can be compared. */
const seeded = (seed: number) => (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
const correctAnswers = (drawn: Drawn[]) => drawn.map((d) => d.order.indexOf(bank.questions.get(d.id)!.answer));

test('the bank loads with the published rules', () => {
  assert.equal(bank.total, 40); assert.equal(bank.minutes, 60); assert.equal(bank.passPercent, 70);
  assert.deepEqual(bank.parts.map((p) => p.draw), [13, 13, 14]);
  assert.ok(bank.questions.size >= 120);
});

test('an attempt draws the right number per part, spread across every module, in course order', () => {
  for (let s = 1; s <= 25; s++) {
    const drawn = drawExam(bank, seeded(s));
    assert.equal(drawn.length, 40);
    assert.equal(new Set(drawn.map((d) => d.id)).size, 40, 'no question twice');
    for (const p of bank.parts) {
      const qs = drawn.map((d) => bank.questions.get(d.id)!).filter((q) => q.part === p.number);
      assert.equal(qs.length, p.draw);
      for (const m of p.modules) assert.ok(qs.filter((q) => q.module === m).length >= 2, `part ${p.number} covers ${m}`);
      const idx = qs.map((q) => p.modules.indexOf(q.module));
      assert.deepEqual(idx, [...idx].sort((a, b) => a - b), 'questions follow the course order');
    }
    for (const d of drawn) assert.deepEqual([...d.order].sort(), [...bank.questions.get(d.id)!.options.keys()], 'options are a permutation');
  }
  assert.notDeepEqual(drawExam(bank, seeded(1)).map((d) => d.id), drawExam(bank, seeded(2)).map((d) => d.id), 'attempts differ');
});

test('what the learner receives contains no ids and no answers', () => {
  const drawn = drawExam(bank, seeded(7));
  const pub = publicQuestions(bank, drawn);
  const json = JSON.stringify(pub);
  assert.doesNotMatch(json, /"answer"|"id"|"module"|"check"/);
  for (const d of drawn) assert.ok(!json.includes(`"${d.id}"`));
  assert.equal(pub[0]!.n, 1); assert.equal(pub[39]!.n, 40);
  // options are shown in the drawn order
  const q = bank.questions.get(drawn[0]!.id)!;
  assert.deepEqual(pub[0]!.options, drawn[0]!.order.map((k) => q.options[k]));
});

test('grading maps the shown options back, scores each part and applies the pass mark exactly', () => {
  const drawn = drawExam(bank, seeded(3));
  const right = correctAnswers(drawn);
  const all = gradeExam(bank, drawn, right);
  assert.equal(all.correct, 40); assert.equal(all.percent, 100); assert.ok(all.passed);
  assert.deepEqual(all.parts.map((p) => [p.correct, p.total]), [[13, 13], [13, 13], [14, 14]]);
  const wrong = (k: number) => right.map((a, i) => (i < k ? (a + 1) % drawn[i]!.order.length : a));
  assert.equal(gradeExam(bank, drawn, wrong(12)).correct, 28); assert.ok(gradeExam(bank, drawn, wrong(12)).passed, '28 of 40 is exactly 70%');
  assert.equal(gradeExam(bank, drawn, wrong(13)).passed, false, '27 of 40 fails');
  const blank = gradeExam(bank, drawn, right.map(() => null));
  assert.equal(blank.correct, 0); assert.equal(blank.passed, false);
});

test('certificate names are tidied and checked', () => {
  assert.equal(cleanName('  Ana   María  Pérez '), 'Ana María Pérez');
  assert.equal(cleanName("Seán O'Brien-Smith"), "Seán O'Brien-Smith");
  assert.equal(cleanName('Γιώργος Παπαδόπουλος'), 'Γιώργος Παπαδόπουλος');
  assert.equal(cleanName('J. R. Tolkien'), 'J. R. Tolkien');
  for (const bad of ['', 'A', '<script>', 'Ana\u0000', 'x'.repeat(81), 'Robert"); DROP', '42', null, 7]) assert.equal(cleanName(bad), null, String(bad));
});
