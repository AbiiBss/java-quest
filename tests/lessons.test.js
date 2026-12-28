import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, getExerciseById } from '../js/data/lessons.js';

const VALID_TYPES = new Set(['output', 'bug', 'fill']);

test('curriculum has 12 unique lessons', () => {
  assert.equal(LESSONS.length, 12);
  const ids = new Set(LESSONS.map((l) => l.id));
  assert.equal(ids.size, 12);
});

test('every lesson has theory, example code, and 3 valid exercises', () => {
  const exerciseIds = new Set();

  for (const lesson of LESSONS) {
    assert.ok(lesson.title.length > 0);
    assert.ok(lesson.summary.length > 0);
    assert.ok(Array.isArray(lesson.keyPoints) && lesson.keyPoints.length >= 2);
    assert.ok(lesson.example.code.length > 0);
    assert.equal(lesson.exercises.length, 3);

    for (const ex of lesson.exercises) {
      assert.ok(!exerciseIds.has(ex.id), `duplicate exercise id: ${ex.id}`);
      exerciseIds.add(ex.id);
      assert.ok(VALID_TYPES.has(ex.type), `invalid type: ${ex.type}`);
      assert.ok(ex.prompt.length > 0);
      assert.ok(ex.code.length > 0);
      assert.ok(Array.isArray(ex.options) && ex.options.length === 4);
      assert.ok(ex.answerIndex >= 0 && ex.answerIndex < ex.options.length);
      assert.ok(ex.explanation.length > 0);
      assert.ok(ex.xp > 0);
    }
  }
});

test('getExerciseById locates an exercise and its parent lesson', () => {
  const first = LESSONS[0].exercises[0];
  const found = getExerciseById(first.id);
  assert.ok(found);
  assert.equal(found.lesson.id, LESSONS[0].id);
  assert.equal(found.exercise.id, first.id);
  assert.equal(getExerciseById('does-not-exist'), null);
});
