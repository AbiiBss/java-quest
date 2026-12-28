import test from 'node:test';
import assert from 'node:assert/strict';
import { pickExamQuestions, formatTimer, summarizeExamResults } from '../js/core/exam.js';
import { t, localizeLesson, localizeExercise } from '../js/core/i18n.js';
import { LESSONS, getAllExercises } from '../js/data/lessons.js';

test('pickExamQuestions returns requested unique subset', () => {
  const all = getAllExercises();
  const picked = pickExamQuestions(all, 10, () => 0.42);
  assert.equal(picked.length, 10);
  const ids = new Set(picked.map((item) => item.exercise.id));
  assert.equal(ids.size, 10);
});

test('formatTimer formats mm:ss cleanly', () => {
  assert.equal(formatTimer(300), '05:00');
  assert.equal(formatTimer(65), '01:05');
  assert.equal(formatTimer(-5), '00:00');
});

test('summarizeExamResults computes accuracy and lesson breakdown', () => {
  const q1 = { lesson: LESSONS[0], exercise: LESSONS[0].exercises[0] };
  const q2 = { lesson: LESSONS[1], exercise: LESSONS[1].exercises[0] };
  const answers = [q1.exercise.answerIndex, (q2.exercise.answerIndex + 1) % 4];
  const summary = summarizeExamResults([q1, q2], answers);

  assert.equal(summary.correct, 1);
  assert.equal(summary.total, 2);
  assert.equal(summary.accuracy, 50);
  assert.deepEqual(summary.missedIds, [q2.exercise.id]);
  assert.equal(summary.breakdown.length, 2);
});

test('i18n translates UI labels and localizes lessons to Russian', () => {
  assert.equal(t('en', 'exam'), 'Exam');
  assert.equal(t('ru', 'exam'), 'Экзамен');

  const ruLesson = localizeLesson(LESSONS[0], 'ru');
  assert.notEqual(ruLesson.title, LESSONS[0].title);
  assert.equal(ruLesson.example.code, LESSONS[0].example.code);

  const ruEx = localizeExercise(LESSONS[0].exercises[0], 'ru');
  assert.notEqual(ruEx.prompt, LESSONS[0].exercises[0].prompt);
});
