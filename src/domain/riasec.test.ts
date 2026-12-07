import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RIASEC_QUESTIONS,
  RIASEC_PROFILES,
  RIASEC_DISCLAIMER,
  MAX_RAW_SCORE_PER_CATEGORY,
  calculateRiasecResult,
  type RiasecCode,
} from './riasec';

test('RIASEC bank contains exactly 18 questions with 4 options each', () => {
  assert.equal(RIASEC_QUESTIONS.length, 18);
  for (const q of RIASEC_QUESTIONS) {
    assert.equal(q.options.length, 4, `Question ${q.id} should have 4 options`);
    const ids = new Set(q.options.map((o) => o.id));
    assert.equal(ids.size, 4, `Question ${q.id} option IDs must be unique`);
  }
});

test('RIASEC category appearances are balanced across all 18 questions (12 primary options each)', () => {
  const counts: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const q of RIASEC_QUESTIONS) {
    const primaryInQuestion = new Set<RiasecCode>();
    for (const opt of q.options) {
      const entries = Object.entries(opt.weights) as Array<[RiasecCode, number]>;
      assert.equal(entries.length, 1);
      const [code, weight] = entries[0];
      assert.equal(weight, 3);
      assert.equal(primaryInQuestion.has(code), false, `Duplicate category ${code} in Q${q.id}`);
      primaryInQuestion.add(code);
      counts[code] += 1;
    }
  }

  assert.deepEqual(counts, { R: 12, I: 12, A: 12, S: 12, E: 12, C: 12 });
});

test('calculateRiasecResult computes dominant category and 100% score when aligned options are chosen', () => {
  const answers: Record<number, string> = {};
  for (const q of RIASEC_QUESTIONS) {
    const socialOption = q.options.find((o) => o.weights.S === 3);
    answers[q.id] = socialOption ? socialOption.id : q.options[0].id;
  }

  const result = calculateRiasecResult(answers);
  assert.equal(result.dominantCategory.code, 'S');
  assert.equal(result.rawScores.S, MAX_RAW_SCORE_PER_CATEGORY);
  assert.equal(result.scores.S, 100);
  assert.equal(result.ranked.length, 6);
  assert.equal(result.disclaimer, RIASEC_DISCLAIMER);
  assert.ok(RIASEC_PROFILES.S.careerRecommendations.length >= 3);
});

test('calculateRiasecResult rejects incomplete answers', () => {
  assert.throws(() => calculateRiasecResult({ 1: '1a', 2: '2a' }), /18 pertanyaan/);
});
